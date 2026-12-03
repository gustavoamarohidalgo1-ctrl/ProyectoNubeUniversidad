import concurrent.futures
import datetime
import hmac
import http.client
import json
import logging
import os
import socket
import struct
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

logging.basicConfig(level=logging.INFO, format="%(asctime)s [ai-sre] %(levelname)s %(message)s")
log = logging.getLogger("ai-sre")

OPENAI_API_KEY = os.environ.get("OPENAI_API_KEY", "").strip()
OPENAI_MODEL = os.environ.get("OPENAI_MODEL", "gpt-6.2-astra").strip() or "gpt-6.2-astra"
OPENAI_SERVICE_TIER = os.environ.get("OPENAI_SERVICE_TIER", "ultrafast").strip() or "ultrafast"
OPENAI_API_BASE = os.environ.get("OPENAI_API_BASE", "https://api.openai.com/v1").rstrip("/")
PROMETHEUS_URL = os.environ.get("PROMETHEUS_URL", "http://cineplanet-prometheus:9090").rstrip("/")
ALERTMANAGER_URL = os.environ.get("ALERTMANAGER_URL", "http://cineplanet-alertmanager:9093").rstrip("/")
API_HEALTH_URL = os.environ.get("API_HEALTH_URL", "http://cineplanet-api:8000/health").strip()
DOCKER_SOCKET_PATH = os.environ.get("DOCKER_SOCKET_PATH", "/var/run/docker.sock").strip()
HISTORY_FILE = os.environ.get("HISTORY_FILE", "/data/remediation_history.json").strip()
LIMA_TZ = datetime.timezone(datetime.timedelta(hours=-5))

SRE_OPERATOR_TOKEN = os.environ.get("SRE_OPERATOR_TOKEN", "").strip()
HISTORY_LOCK = threading.Lock()

# Strict whitelist of safe, bounded remediation actions.
# NEVER allows arbitrary shell commands or container creation/deletion.
SAFE_ACTIONS: dict[str, dict] = {
    "restart_pagos": {
        "id": "restart_pagos",
        "label": "Reiniciar Pasarela de Pagos",
        "description": "Reinicia limpiamente el contenedor cineplanet-pagos y verifica su recuperación en vivo.",
        "target": "cineplanet-pagos",
        "risk": "bajo",
        "category": "servicio",
    },
    "restart_api": {
        "id": "restart_api",
        "label": "Reiniciar API de Compras",
        "description": "Reinicia cineplanet-api para recuperar conexiones y validar HTTP 200 /health.",
        "target": "cineplanet-api",
        "risk": "bajo",
        "category": "servicio",
    },
    "restart_stack_compras": {
        "id": "restart_stack_compras",
        "label": "Reiniciar Flujo de Compras (Pagos + API)",
        "description": "Reinicia en orden seguro cineplanet-pagos y cineplanet-api ante fallos 5xx sostenidos.",
        "target": "cineplanet-pagos, cineplanet-api",
        "risk": "medio",
        "category": "servicio",
    },
    "restart_web": {
        "id": "restart_web",
        "label": "Reiniciar Portal Web Cineplanet",
        "description": "Reinicia el contenedor cineplanet-web (Nginx/React) del portal comercial.",
        "target": "cineplanet-web",
        "risk": "bajo",
        "category": "servicio",
    },
    "reload_prometheus": {
        "id": "reload_prometheus",
        "label": "Recargar Reglas de Prometheus",
        "description": "Recarga en caliente la configuración y reglas de vigilancia sin reiniciar Prometheus.",
        "target": "cineplanet-prometheus",
        "risk": "bajo",
        "category": "observabilidad",
    },
    "prune_docker_unused": {
        "id": "prune_docker_unused",
        "label": "Liberar Espacio Docker sin Uso",
        "description": "Elimina únicamente contenedores detenidos e imágenes huérfanas para aliviar disco.",
        "target": "Docker Engine (Azure VM)",
        "risk": "bajo",
        "category": "infraestructura",
    },
    "stop_pagos": {
        "id": "stop_pagos",
        "label": "Detener Pasarela de Pagos",
        "description": "Detiene el contenedor cineplanet-pagos (solo cuando el usuario lo solicita explícitamente; activará la alerta P1).",
        "target": "cineplanet-pagos",
        "risk": "medio",
        "category": "control",
    },
    "stop_api": {
        "id": "stop_api",
        "label": "Detener API de Compras",
        "description": "Detiene el contenedor cineplanet-api (solo cuando el usuario lo solicita explícitamente; activará la alerta P1).",
        "target": "cineplanet-api",
        "risk": "medio",
        "category": "control",
    },
}

MANAGED_CONTAINERS = [
    "cineplanet-api",
    "cineplanet-pagos",
    "cineplanet-web",
    "cineplanet-monitor",
    "cineplanet-prometheus",
    "cineplanet-alertmanager",
    "cineplanet-acs-mailer",
    "cineplanet-grafana",
]


def now_lima_str() -> str:
    return datetime.datetime.now(LIMA_TZ).strftime("%d/%m/%Y %I:%M:%S %p")


# ---------------------------------------------------------------------------
# Minimal UNIX-socket HTTP client for Docker Engine API (zero dependencies)
# ---------------------------------------------------------------------------
class UnixHTTPConnection(http.client.HTTPConnection):
    def __init__(self, socket_path: str, timeout: float = 15.0):
        super().__init__("localhost", timeout=timeout)
        self._socket_path = socket_path

    def connect(self) -> None:
        sock = socket.socket(socket.AF_UNIX, socket.SOCK_STREAM)
        sock.settimeout(self.timeout)
        sock.connect(self._socket_path)
        self.sock = sock


def docker_request(method: str, path: str, timeout: float = 20.0) -> tuple[int, bytes]:
    if not os.path.exists(DOCKER_SOCKET_PATH):
        raise RuntimeError(f"Socket Docker no disponible en {DOCKER_SOCKET_PATH}")
    conn = UnixHTTPConnection(DOCKER_SOCKET_PATH, timeout=timeout)
    try:
        conn.request(method, path, headers={"Host": "docker"})
        resp = conn.getresponse()
        data = resp.read()
        return resp.status, data
    finally:
        conn.close()


def parse_docker_log_stream(raw: bytes) -> str:
    """Decode Docker multiplexed stdout/stderr frames cleanly (fallback to raw UTF-8)."""
    if not raw:
        return ""
    lines: list[str] = []
    pos = 0
    total = len(raw)
    multiplexed = total >= 8 and raw[0] in (1, 2) and raw[1:4] == b"\x00\x00\x00"
    if multiplexed:
        while pos + 8 <= total:
            frame_len = struct.unpack(">I", raw[pos + 4 : pos + 8])[0]
            pos += 8
            if pos + frame_len > total:
                chunk = raw[pos:].decode("utf-8", errors="replace")
                lines.append(chunk)
                break
            chunk = raw[pos : pos + frame_len].decode("utf-8", errors="replace")
            pos += frame_len
            for line in chunk.splitlines():
                if line.strip():
                    lines.append(line.strip())
        return "\n".join(lines[-40:])
    text = raw.decode("utf-8", errors="replace")
    clean = [ln.strip() for ln in text.splitlines() if ln.strip()]
    return "\n".join(clean[-40:])


def get_containers_snapshot() -> list[dict]:
    try:
        status, data = docker_request("GET", "/containers/json?all=1", timeout=8.0)
        if status != 200:
            return []
        items = json.loads(data.decode("utf-8"))
        out = []
        for c in items:
            names = [n.lstrip("/") for n in (c.get("Names") or [])]
            name = names[0] if names else (c.get("Id") or "")[:12]
            if not name.startswith("cineplanet-"):
                continue
            out.append(
                {
                    "name": name,
                    "state": c.get("State", "unknown"),
                    "status": c.get("Status", ""),
                    "image": c.get("Image", ""),
                }
            )
        order = {n: i for i, n in enumerate(MANAGED_CONTAINERS)}
        out.sort(key=lambda x: (order.get(x["name"], 99), x["name"]))
        return out
    except Exception as exc:
        log.warning("Docker list error: %s", exc)
        return []


def get_container_logs(name: str, tail: int = 35) -> str:
    if name not in MANAGED_CONTAINERS:
        return ""
    try:
        status, data = docker_request(
            "GET",
            f"/containers/{urllib.parse.quote(name)}/logs?stdout=1&stderr=1&tail={tail}",
            timeout=8.0,
        )
        if status != 200:
            return f"(HTTP {status} al leer logs de {name})"
        return parse_docker_log_stream(data)
    except Exception as exc:
        return f"(Error leyendo logs de {name}: {exc})"


# ---------------------------------------------------------------------------
# Live Prometheus & Alertmanager telemetry collectors
# ---------------------------------------------------------------------------
def http_get_json(url: str, timeout: float = 6.0) -> dict | list | None:
    try:
        req = urllib.request.Request(url, headers={"Accept": "application/json"})
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except Exception as exc:
        log.debug("GET %s failed: %s", url, exc)
        return None


def prom_scalar(expr: str) -> float | None:
    q = urllib.parse.urlencode({"query": expr})
    res = http_get_json(f"{PROMETHEUS_URL}/api/v1/query?{q}", timeout=5.0)
    if not isinstance(res, dict) or res.get("status") != "success":
        return None
    results = (res.get("data") or {}).get("result") or []
    if not results:
        return None
    try:
        val = float(results[0]["value"][1])
        if val != val or val in (float("inf"), float("-inf")):
            return None
        return round(val, 4)
    except Exception:
        return None


def collect_live_telemetry(focus_alert: str = "") -> dict:
    # Gather all Prometheus, Alertmanager, API health, and Docker signals in parallel for minimal latency
    with concurrent.futures.ThreadPoolExecutor(max_workers=10) as ex:
        f_err = ex.submit(
            prom_scalar,
            '(sum(rate(cineplanet_http_requests_total{status_code=~"5.."}[5m])) / '
            'clamp_min(sum(rate(cineplanet_http_requests_total[5m])), 0.001)) * 100',
        )
        f_p95 = ex.submit(
            prom_scalar,
            "histogram_quantile(0.95, sum by (le) (rate(cineplanet_http_request_duration_seconds_bucket[5m])))",
        )
        f_avail = ex.submit(
            prom_scalar,
            '(1 - (sum(rate(cineplanet_http_requests_total{status_code=~"5.."}[5m])) / '
            'clamp_min(sum(rate(cineplanet_http_requests_total[5m])), 0.001))) * 100',
        )
        f_rpm = ex.submit(prom_scalar, "sum(rate(cineplanet_http_requests_total[5m])) * 60")
        f_cpu = ex.submit(prom_scalar, '100 - (avg(rate(node_cpu_seconds_total{mode="idle"}[5m])) * 100)')
        f_ram = ex.submit(prom_scalar, "(1 - (node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes)) * 100")
        f_disk = ex.submit(prom_scalar, "max(rate(node_disk_io_time_seconds_total[5m])) * 100")
        f_up = ex.submit(prom_scalar, 'sum(up{job=~"cineplanet-api|cineplanet-pagos"})')
        f_func = ex.submit(
            prom_scalar,
            'sum(increase(cineplanet_eventos_funcionales_total{resultado_funcional="fallo_confirmacion"}[5m]))',
        )
        f_am = ex.submit(http_get_json, f"{ALERTMANAGER_URL}/api/v2/alerts?active=true", 4.0)
        f_rules = ex.submit(http_get_json, f"{PROMETHEUS_URL}/api/v1/rules?type=alert", 4.0)
        f_health = ex.submit(http_get_json, API_HEALTH_URL, 3.0)
        f_conts = ex.submit(get_containers_snapshot)
        f_logs_api = ex.submit(get_container_logs, "cineplanet-api", 25)
        f_logs_pagos = ex.submit(get_container_logs, "cineplanet-pagos", 20)
        f_compras = ex.submit(
            http_get_json,
            f"{PROMETHEUS_URL}/api/v1/query?"
            + urllib.parse.urlencode({"query": "sum by (canal, complejo_destino) (cineplanet_canal_compras_total)"}),
            4.0,
        )

        err_5xx = f_err.result()
        p95_sec = f_p95.result()
        avail_pct = f_avail.result()
        req_rpm = f_rpm.result()
        cpu_pct = f_cpu.result()
        ram_pct = f_ram.result()
        disk_io_pct = f_disk.result()
        critical_up = f_up.result()
        func_fail_5m = f_func.result()
        am_raw = f_am.result()
        rules_raw = f_rules.result()
        api_health = f_health.result()
        containers = f_conts.result()
        logs_api = f_logs_api.result()
        logs_pagos = f_logs_pagos.result()
        compras_res = f_compras.result()

    # Active Alertmanager alerts
    active_alerts = []
    if isinstance(am_raw, list):
        for a in am_raw:
            lbl = a.get("labels") or {}
            ann = a.get("annotations") or {}
            active_alerts.append(
                {
                    "alertname": lbl.get("alertname", ""),
                    "severidad": lbl.get("severidad", ""),
                    "estado": (a.get("status") or {}).get("state", ""),
                    "titulo": ann.get("titulo", ""),
                    "resumen": ann.get("resumen", ""),
                    "startsAt": a.get("startsAt", ""),
                }
            )

    # Firing / pending Prometheus rules
    firing_rules = []
    if isinstance(rules_raw, dict) and rules_raw.get("status") == "success":
        for g in (rules_raw.get("data") or {}).get("groups") or []:
            for r in g.get("rules") or []:
                if r.get("state") in ("firing", "pending"):
                    firing_rules.append(
                        {
                            "name": r.get("name"),
                            "state": r.get("state"),
                            "severidad": (r.get("labels") or {}).get("severidad", ""),
                            "titulo": (r.get("annotations") or {}).get("titulo", ""),
                        }
                    )

    # Also gather real business purchases by cinema & channel (exact metric used in monitoringApi.ts)
    canal_map = {"web": "Web", "ios": "iPhone", "android": "Android"}
    compras_resumen = []
    total_compras = 0
    if isinstance(compras_res, dict) and compras_res.get("status") == "success":
        for item in (compras_res.get("data") or {}).get("result") or []:
            metric = item.get("metric") or {}
            try:
                val = int(round(float(item["value"][1])))
            except Exception:
                val = 0
            if val > 0:
                total_compras += val
                raw_cine = metric.get("complejo_destino", "").replace("CP-", "Cineplanet ").replace("-Lima", "")
                raw_canal = (metric.get("canal") or "").lower()
                compras_resumen.append(
                    {"cine": raw_cine, "canal": canal_map.get(raw_canal, raw_canal), "compras": val}
                )
    compras_resumen.sort(key=lambda x: x["compras"], reverse=True)

    return {
        "captured_at_lima": now_lima_str(),
        "focus_alert": focus_alert,
        "metrics": {
            "errores_5xx_pct": round(err_5xx, 2) if err_5xx is not None else 0.0,
            "latencia_p95_ms": round(p95_sec * 1000, 1) if p95_sec is not None else None,
            "disponibilidad_5m_pct": round(avail_pct, 2) if avail_pct is not None else 100.0,
            "trafico_rpm": round(req_rpm, 1) if req_rpm is not None else 0.0,
            "cpu_host_pct": round(cpu_pct, 1) if cpu_pct is not None else None,
            "ram_host_pct": round(ram_pct, 1) if ram_pct is not None else None,
            "disco_io_pct": round(disk_io_pct, 2) if disk_io_pct is not None else None,
            "servicios_criticos_up": int(critical_up) if critical_up is not None else None,
            "fallos_funcionales_5m": round(func_fail_5m, 0) if func_fail_5m is not None else 0,
            "total_compras_reales": total_compras,
        },
        "compras_por_cine_canal": compras_resumen[:12],
        "api_health": api_health,
        "active_alerts": active_alerts,
        "firing_rules": firing_rules,
        "containers": containers,
        "logs": {
            "cineplanet-api": logs_api[-1800:],
            "cineplanet-pagos": logs_pagos[-1500:],
        },
    }


# ---------------------------------------------------------------------------
# History persistence (diagnoses + approved remediations)
# ---------------------------------------------------------------------------
def load_history() -> list[dict]:
    with HISTORY_LOCK:
        try:
            if os.path.exists(HISTORY_FILE):
                with open(HISTORY_FILE, "r", encoding="utf-8") as f:
                    data = json.load(f)
                    if isinstance(data, list):
                        return data
        except Exception:
            pass
        return []


def append_history(entry: dict) -> None:
    with HISTORY_LOCK:
        items = []
        try:
            if os.path.exists(HISTORY_FILE):
                with open(HISTORY_FILE, "r", encoding="utf-8") as f:
                    loaded = json.load(f)
                    if isinstance(loaded, list):
                        items = loaded
        except Exception:
            items = []
        items.insert(0, entry)
        items = items[:30]
        try:
            os.makedirs(os.path.dirname(HISTORY_FILE), exist_ok=True)
            with open(HISTORY_FILE, "w", encoding="utf-8") as f:
                json.dump(items, f, ensure_ascii=False, indent=2)
        except Exception as exc:
            log.warning("Could not persist history: %s", exc)


# ---------------------------------------------------------------------------
# GPT-6.2 Astra Responses API structured SRE diagnosis
# ---------------------------------------------------------------------------
DIAGNOSIS_JSON_SCHEMA = {
    "type": "object",
    "additionalProperties": False,
    "properties": {
        "estado_general": {
            "type": "string",
            "enum": ["saludable", "advertencia", "critico"],
        },
        "titulo_diagnostico": {"type": "string"},
        "resumen_ejecutivo": {"type": "string"},
        "causa_raiz": {"type": "string"},
        "impacto_negocio": {"type": "string"},
        "evidencias_clave": {
            "type": "array",
            "items": {"type": "string"},
        },
        "acciones_recomendadas": {
            "type": "array",
            "items": {
                "type": "object",
                "additionalProperties": False,
                "properties": {
                    "action_id": {
                        "type": "string",
                        "enum": list(SAFE_ACTIONS.keys()),
                    },
                    "titulo": {"type": "string"},
                    "razon": {"type": "string"},
                    "riesgo": {"type": "string", "enum": ["bajo", "medio"]},
                    "prioridad": {"type": "integer"},
                },
                "required": ["action_id", "titulo", "razon", "riesgo", "prioridad"],
            },
        },
        "pasos_verificacion": {
            "type": "array",
            "items": {"type": "string"},
        },
    },
    "required": [
        "estado_general",
        "titulo_diagnostico",
        "resumen_ejecutivo",
        "causa_raiz",
        "impacto_negocio",
        "evidencias_clave",
        "acciones_recomendadas",
        "pasos_verificacion",
    ],
}

SYSTEM_INSTRUCTIONS = """Eres el Copiloto SRE oficial del Centro de Monitoreo de Cineplanet Lima en Microsoft Azure.
Analizas métricas reales en vivo de Prometheus, alertas de Alertmanager, estado de contenedores Docker y logs reales de `cineplanet-api` y `cineplanet-pagos`.

Reglas estrictas:
1. Responde SIEMPRE en español claro, directo y ejecutivo (sin relleno).
2. Basa tu diagnóstico exclusivamente en los datos reales proporcionados en el JSON de telemetría. Cita cifras reales (CPU %, RAM %, errores 5xx %, latencia P95 ms, estados de contenedores o líneas relevantes de logs).
3. Si todos los servicios están saludables (0 alertas activas, 0% errores 5xx, contenedores Up/healthy, CPU y RAM holgados), indícalo con honestidad (`estado_general: "saludable"`) y devuelve `acciones_recomendadas: []` (NO inventes reinicios innecesarios si todo está sano, salvo que el usuario pida explícitamente una acción preventiva como recargar Prometheus o limpiar espacio Docker).
4. Si detectas fallas reales, alertas activas, errores en logs, contenedor caído o alta latencia/recursos, recomienda SOLO las acciones más apropiadas del catálogo permitido `SAFE_ACTIONS`, ordenadas por prioridad (1 = primero).
5. Nunca inventes nombres de contenedores ni comandos fuera de la plataforma Cineplanet Lima."""


def extract_response_text(resp_obj: dict) -> str:
    if isinstance(resp_obj.get("output_text"), str) and resp_obj["output_text"].strip():
        return resp_obj["output_text"]
    chunks = []
    for item in resp_obj.get("output") or []:
        if item.get("type") == "message":
            for part in item.get("content") or []:
                if part.get("type") == "output_text" and isinstance(part.get("text"), str):
                    chunks.append(part["text"])
    return "".join(chunks).strip()


def run_astra_diagnosis(question: str = "", focus_alert: str = "", reasoning_effort: str = "low") -> dict:
    if not OPENAI_API_KEY:
        raise RuntimeError("OPENAI_API_KEY no está configurada en el servidor Azure.")

    effort = reasoning_effort if reasoning_effort in ("low", "medium", "high") else "low"
    t0 = time.monotonic()
    telemetry = collect_live_telemetry(focus_alert=focus_alert)

    user_prompt = question.strip() if question.strip() else (
        f"Realiza un diagnóstico SRE detallado enfocado en la alerta '{focus_alert}'."
        if focus_alert
        else "Realiza un diagnóstico SRE integral del estado actual de Cineplanet Lima con base en las métricas, alertas y logs en vivo."
    )

    payload_for_model = {
        "consulta_operador": user_prompt,
        "catalogo_acciones_seguras": list(SAFE_ACTIONS.values()),
        "telemetria_en_vivo": telemetry,
    }

    req_body = {
        "model": OPENAI_MODEL,
        "service_tier": OPENAI_SERVICE_TIER,
        "reasoning": {"effort": effort},
        "instructions": SYSTEM_INSTRUCTIONS,
        "input": [
            {
                "role": "user",
                "content": json.dumps(payload_for_model, ensure_ascii=False),
            }
        ],
        "text": {
            "format": {
                "type": "json_schema",
                "name": "cineplanet_sre_diagnosis",
                "strict": True,
                "schema": DIAGNOSIS_JSON_SCHEMA,
            }
        },
        "max_output_tokens": 1400,
        "store": False,
    }

    req = urllib.request.Request(
        f"{OPENAI_API_BASE}/responses",
        data=json.dumps(req_body).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {OPENAI_API_KEY}",
            "Content-Type": "application/json",
        },
        method="POST",
    )

    with urllib.request.urlopen(req, timeout=75) as resp:
        raw_resp = json.loads(resp.read().decode("utf-8"))

    raw_text = extract_response_text(raw_resp)
    if not raw_text:
        raise RuntimeError("GPT-6.2 Astra devolvió una respuesta vacía.")

    parsed = json.loads(raw_text)
    duration_ms = int((time.monotonic() - t0) * 1000)
    usage = raw_resp.get("usage") or {}

    result = {
        **parsed,
        "modelo": raw_resp.get("model") or OPENAI_MODEL,
        "reasoning_effort": effort,
        "duracion_ms": duration_ms,
        "tokens": {
            "input": usage.get("input_tokens", 0),
            "output": usage.get("output_tokens", 0),
            "total": usage.get("total_tokens", 0),
        },
        "timestamp_lima": now_lima_str(),
        "consulta": user_prompt,
        "telemetria_usada": {
            "alertas_activas": len(telemetry["active_alerts"]),
            "reglas_en_alerta": len(telemetry["firing_rules"]),
            **telemetry["metrics"],
            "contenedores": telemetry["containers"],
        },
    }

    append_history(
        {
            "id": f"diag-{int(time.time() * 1000)}",
            "type": "diagnosis",
            "timestamp_lima": result["timestamp_lima"],
            "title": result["titulo_diagnostico"],
            "estado": result["estado_general"],
            "detail": result["resumen_ejecutivo"],
            "modelo": result["modelo"],
            "duracion_ms": duration_ms,
            "recommended_count": len(result.get("acciones_recomendadas") or []),
        }
    )
    return result


# ---------------------------------------------------------------------------
# Natural Conversational Chat Mode (friendly, non-technical mini-agent)
# ---------------------------------------------------------------------------
CHAT_JSON_SCHEMA = {
    "type": "object",
    "additionalProperties": False,
    "properties": {
        "reply": {"type": "string"},
        "quick_replies": {
            "type": "array",
            "items": {"type": "string"},
        },
        "suggested_action": {
            "anyOf": [
                {"type": "null"},
                {
                    "type": "object",
                    "additionalProperties": False,
                    "properties": {
                        "action_id": {
                            "type": "string",
                            "enum": list(SAFE_ACTIONS.keys()),
                        },
                        "label": {"type": "string"},
                        "reason": {"type": "string"},
                    },
                    "required": ["action_id", "label", "reason"],
                },
            ]
        },
    },
    "required": ["reply", "quick_replies", "suggested_action"],
}

CHAT_SYSTEM_INSTRUCTIONS = """Eres el asistente virtual amigable de Cineplanet Lima dentro del panel de monitoreo.
Conversas de forma cálida, natural, clara y breve en español (como un compañero atento que vigila la plataforma contigo).

Reglas de estilo y conversación:
1. Habla sencillo y humano: evita jerga técnica pesada, códigos de log crudos, nombres de contenedores innecesarios o tecnicismos de SRE salvo que el usuario te los pregunte explícitamente.
2. Mantén tus respuestas cortas y fáciles de leer (máximo 2 a 4 líneas o un pequeño resumen claro), usando datos reales en vivo del contexto (ventas por cine/canal, velocidad de atención, alertas activas, salud del servidor).
3. Si el usuario comparte una imagen o captura de pantalla (por ejemplo una gráfica, una alerta, un correo o un error), obsérvala con atención y explícale de forma clara y sencilla qué significa, qué está viendo y si debe hacer algo al respecto.
4. Dale conversación al usuario de forma natural: termina muchas veces con una pregunta breve y útil para seguir ayudándolo, y ofrece siempre 2 o 3 opciones cortas en `quick_replies` (de máximo 4-5 palabras cada una, ej. "¿Cómo van las ventas?", "Revisar pagos", "¿Alguna alerta hoy?").
5. Si todo está funcionando bien, díselo con calma y claridad, y devuelve `suggested_action: null`.
6. Solo sugiere una acción en `suggested_action` (del catálogo permitido) si hay un fallo real/alerta activa o si el usuario te pide explícitamente reiniciar, levantar, detener/tumbar un servicio, recargar reglas o limpiar espacio. Las acciones `stop_pagos` y `stop_api` SOLO se sugieren cuando el usuario pide explícitamente detener/tumbar/apagar ese servicio (nunca por iniciativa propia), avisándole brevemente que activará la alerta P1 y el correo de Azure Monitor. Nunca inventes fallos ni acciones fuera de la lista permitida."""


def _validate_image_data_url(raw: str) -> str:
    val = (raw or "").strip()
    if not val:
        return ""
    if not val.startswith("data:image/"):
        raise ValueError("Solo se admiten imágenes válidas (PNG, JPG, WebP o GIF).")
    if ";base64," not in val[:48]:
        raise ValueError("Formato de imagen inválido.")
    if len(val) > 10_000_000:
        raise ValueError("La imagen es demasiado pesada. Intenta con una captura más ligera.")
    return val


def run_astra_chat(messages: list[dict], focus_alert: str = "", image_data_url: str = "") -> dict:
    if not OPENAI_API_KEY:
        raise RuntimeError("OPENAI_API_KEY no está configurada en el servidor Azure.")

    valid_image = _validate_image_data_url(image_data_url)
    t0 = time.monotonic()
    telemetry = collect_live_telemetry(focus_alert=focus_alert)

    # Keep only last 10 turns to stay fast, coherent, and economical
    clean_history = []
    for m in (messages or [])[-10:]:
        role = m.get("role")
        content = str(m.get("content") or "").strip()
        if role in ("user", "assistant") and content:
            clean_history.append({"role": role, "content": content})

    if not clean_history:
        clean_history.append(
            {
                "role": "user",
                "content": "Explícame con palabras sencillas qué se ve en esta imagen."
                if valid_image
                else "Hola, ¿cómo está todo en Cineplanet Lima ahora?",
            }
        )

    # Attach single image to the latest user turn using OpenAI Responses API multimodal format
    if valid_image:
        attached = False
        for idx in range(len(clean_history) - 1, -1, -1):
            if clean_history[idx]["role"] == "user":
                user_text = clean_history[idx]["content"]
                clean_history[idx]["content"] = [
                    {"type": "input_text", "text": user_text},
                    {"type": "input_image", "image_url": valid_image},
                ]
                attached = True
                break
        if not attached:
            clean_history.append(
                {
                    "role": "user",
                    "content": [
                        {"type": "input_text", "text": "Explícame qué se ve en esta imagen."},
                        {"type": "input_image", "image_url": valid_image},
                    ],
                }
            )

    # Attach fresh live telemetry context to the developer turn before the conversation
    compact_context = {
        "hora_lima": telemetry["captured_at_lima"],
        "estado_resumen": telemetry["metrics"],
        "alertas_activas": telemetry["active_alerts"],
        "compras_por_cine_canal": telemetry["compras_por_cine_canal"],
        "servicios_docker": [{"nombre": c["name"], "estado": c["state"]} for c in telemetry["containers"]],
        "logs_recientes": {
            "api": telemetry["logs"]["cineplanet-api"][-900:],
            "pagos": telemetry["logs"]["cineplanet-pagos"][-700:],
        },
        "acciones_disponibles": [
            {"id": a["id"], "label": a["label"], "descripcion": a["description"]}
            for a in SAFE_ACTIONS.values()
        ],
    }

    input_items = [
        {
            "role": "developer",
            "content": "Datos reales en vivo de Cineplanet Lima en este instante (úsalos para responder con precisión y lenguaje sencillo):\n"
            + json.dumps(compact_context, ensure_ascii=False),
        }
    ] + clean_history

    req_body = {
        "model": OPENAI_MODEL,
        "service_tier": OPENAI_SERVICE_TIER,
        "reasoning": {"effort": "low"},
        "instructions": CHAT_SYSTEM_INSTRUCTIONS,
        "input": input_items,
        "text": {
            "format": {
                "type": "json_schema",
                "name": "cineplanet_friendly_chat",
                "strict": True,
                "schema": CHAT_JSON_SCHEMA,
            }
        },
        "max_output_tokens": 650,
        "store": False,
    }

    req = urllib.request.Request(
        f"{OPENAI_API_BASE}/responses",
        data=json.dumps(req_body).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {OPENAI_API_KEY}",
            "Content-Type": "application/json",
        },
        method="POST",
    )

    with urllib.request.urlopen(req, timeout=60) as resp:
        raw_resp = json.loads(resp.read().decode("utf-8"))

    raw_text = extract_response_text(raw_resp)
    if not raw_text:
        raise RuntimeError("El asistente no pudo generar una respuesta en este momento.")

    parsed = json.loads(raw_text)
    duration_ms = int((time.monotonic() - t0) * 1000)

    return {
        "reply": parsed.get("reply") or "Todo listo por aquí. ¿En qué más te puedo ayudar?",
        "quick_replies": (parsed.get("quick_replies") or [])[:3],
        "suggested_action": parsed.get("suggested_action"),
        "service_tier": raw_resp.get("service_tier") or OPENAI_SERVICE_TIER,
        "timestamp_lima": now_lima_str(),
        "duracion_ms": duration_ms,
    }


# ---------------------------------------------------------------------------
# Safe whitelisted remediation executor + automatic post-action verification
# ---------------------------------------------------------------------------
def capture_quick_health() -> dict:
    containers = get_containers_snapshot()
    api_health = http_get_json(API_HEALTH_URL, timeout=4.0)
    err_5xx = prom_scalar(
        '(sum(rate(cineplanet_http_requests_total{status_code=~"5.."}[5m])) / '
        'clamp_min(sum(rate(cineplanet_http_requests_total[5m])), 0.001)) * 100'
    )
    up_map = {c["name"]: c["status"] for c in containers}
    return {
        "api_online": bool(api_health and api_health.get("estado") in ("ok", "activo", "saludable") or api_health is not None),
        "errores_5xx_pct": round(err_5xx, 2) if err_5xx is not None else 0.0,
        "containers_up": sum(1 for c in containers if c["state"] == "running"),
        "containers_total": len(containers),
        "api_status": up_map.get("cineplanet-api", "desconocido"),
        "pagos_status": up_map.get("cineplanet-pagos", "desconocido"),
        "web_status": up_map.get("cineplanet-web", "desconocido"),
    }


def wait_for_api_recovery(max_wait_sec: float = 8.0) -> dict:
    deadline = time.monotonic() + max_wait_sec
    last = capture_quick_health()
    while time.monotonic() < deadline:
        if last["api_online"] and "Up" in last["api_status"] and "Up" in last["pagos_status"]:
            return last
        time.sleep(1.2)
        last = capture_quick_health()
    return last


def execute_safe_remediation(action_id: str, reason: str = "") -> dict:
    if action_id not in SAFE_ACTIONS:
        raise ValueError(f"Acción no permitida: {action_id}")

    action_meta = SAFE_ACTIONS[action_id]
    t0 = time.monotonic()
    before = capture_quick_health()
    message = ""

    if action_id == "restart_pagos":
        code, body = docker_request("POST", "/containers/cineplanet-pagos/restart?t=10", timeout=25.0)
        if code not in (200, 204):
            raise RuntimeError(f"Docker devolvió HTTP {code}: {body.decode('utf-8', errors='replace')[:200]}")
        message = "Se reinició el contenedor cineplanet-pagos correctamente."

    elif action_id == "restart_api":
        code, body = docker_request("POST", "/containers/cineplanet-api/restart?t=10", timeout=25.0)
        if code not in (200, 204):
            raise RuntimeError(f"Docker devolvió HTTP {code}: {body.decode('utf-8', errors='replace')[:200]}")
        message = "Se reinició el contenedor cineplanet-api correctamente."

    elif action_id == "restart_stack_compras":
        code1, body1 = docker_request("POST", "/containers/cineplanet-pagos/restart?t=10", timeout=25.0)
        if code1 not in (200, 204):
            raise RuntimeError(f"Error al reiniciar cineplanet-pagos (HTTP {code1}): {body1.decode('utf-8', errors='replace')[:180]}")
        time.sleep(1.5)
        code2, body2 = docker_request("POST", "/containers/cineplanet-api/restart?t=10", timeout=25.0)
        if code2 not in (200, 204):
            raise RuntimeError(f"Error al reiniciar cineplanet-api (HTTP {code2}): {body2.decode('utf-8', errors='replace')[:180]}")
        message = "Se reiniciaron en orden cineplanet-pagos y cineplanet-api."

    elif action_id == "restart_web":
        code, body = docker_request("POST", "/containers/cineplanet-web/restart?t=10", timeout=25.0)
        if code not in (200, 204):
            raise RuntimeError(f"Docker devolvió HTTP {code}: {body.decode('utf-8', errors='replace')[:200]}")
        message = "Se reinició el portal web cineplanet-web correctamente."

    elif action_id == "reload_prometheus":
        req = urllib.request.Request(f"{PROMETHEUS_URL}/-/reload", data=b"", method="POST")
        with urllib.request.urlopen(req, timeout=10) as resp:
            if resp.status not in (200, 204):
                raise RuntimeError(f"Prometheus reload devolvió HTTP {resp.status}")
        message = "Reglas y configuración de Prometheus recargadas en caliente sin interrupción."

    elif action_id == "prune_docker_unused":
        filters = urllib.parse.urlencode({"filters": json.dumps({"label": ["com.docker.compose.project=cineplanet-monitoreo-lima"]})})
        c_code, c_body = docker_request("POST", "/containers/prune?" + filters, timeout=25.0)
        i_code, i_body = docker_request("POST", "/images/prune?" + filters, timeout=30.0)
        reclaimed = 0
        if c_code == 200:
            reclaimed += int(json.loads(c_body.decode("utf-8")).get("SpaceReclaimed") or 0)
        if i_code == 200:
            reclaimed += int(json.loads(i_body.decode("utf-8")).get("SpaceReclaimed") or 0)
        reclaimed_mb = round(reclaimed / (1024 * 1024), 1)
        message = f"Limpieza Docker completada. Espacio liberado: {reclaimed_mb} MiB."

    elif action_id == "stop_pagos":
        code, body = docker_request("POST", "/containers/cineplanet-pagos/stop?t=5", timeout=20.0)
        if code not in (200, 204, 304):
            raise RuntimeError(f"Docker devolvió HTTP {code}: {body.decode('utf-8', errors='replace')[:200]}")
        message = "Se detuvo la Pasarela de Pagos (cineplanet-pagos). En ~15 segundos aparecerá la alerta P1 en el panel y luego llegará el correo oficial de Azure Monitor."

    elif action_id == "stop_api":
        code, body = docker_request("POST", "/containers/cineplanet-api/stop?t=5", timeout=20.0)
        if code not in (200, 204, 304):
            raise RuntimeError(f"Docker devolvió HTTP {code}: {body.decode('utf-8', errors='replace')[:200]}")
        message = "Se detuvo la API de Compras (cineplanet-api). En ~15 segundos aparecerá la alerta P1 en el panel y luego llegará el correo oficial de Azure Monitor."

    # Automatic post-action verification
    is_stop_action = action_id.startswith("stop_")
    if is_stop_action:
        time.sleep(1.0)
        after = capture_quick_health()
        target_status = after["pagos_status"] if action_id == "stop_pagos" else after["api_status"]
        verified_healthy = "Up" not in target_status
        estado_hist = "detenido" if verified_healthy else "revisar"
    else:
        time.sleep(1.5)
        after = wait_for_api_recovery(max_wait_sec=8.0)
        verified_healthy = bool(after["api_online"] and after["containers_up"] >= before["containers_up"])
        estado_hist = "recuperado" if verified_healthy else "revisar"

    duration_ms = int((time.monotonic() - t0) * 1000)
    ts = now_lima_str()

    result = {
        "ok": True,
        "action_id": action_id,
        "is_stop_action": is_stop_action,
        "label": action_meta["label"],
        "target": action_meta["target"],
        "message": message,
        "verified_healthy": verified_healthy,
        "before": before,
        "after": after,
        "duration_ms": duration_ms,
        "timestamp_lima": ts,
    }

    append_history(
        {
            "id": f"rem-{int(time.time() * 1000)}",
            "type": "remediation",
            "timestamp_lima": ts,
            "action_id": action_id,
            "title": action_meta["label"],
            "estado": estado_hist,
            "detail": message + (f" ({reason})" if reason else ""),
            "duracion_ms": duration_ms,
            "verified_healthy": verified_healthy,
        }
    )
    return result


# ---------------------------------------------------------------------------
# HTTP Server
# ---------------------------------------------------------------------------
class Handler(BaseHTTPRequestHandler):
    def log_message(self, format: str, *args) -> None:
        log.info(format, *args)

    def _send_json(self, code: int, data: dict) -> None:
        raw = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def _read_json(self) -> dict:
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0:
            return {}
        raw = self.rfile.read(length)
        return json.loads(raw.decode("utf-8"))

    def do_GET(self) -> None:
        path = urllib.parse.urlparse(self.path).path
        if path == "/health":
            containers = get_containers_snapshot()
            self._send_json(
                200,
                {
                    "status": "ok",
                    "service": "cineplanet-ai-sre",
                    "model": OPENAI_MODEL,
                    "service_tier": OPENAI_SERVICE_TIER,
                    "configured": bool(OPENAI_API_KEY),
                    "docker_connected": len(containers) > 0,
                    "containers_detected": len(containers),
                },
            )
            return

        if path == "/status":
            containers = get_containers_snapshot()
            self._send_json(
                200,
                {
                    "configured": bool(OPENAI_API_KEY),
                    "model": OPENAI_MODEL,
                    "docker_connected": len(containers) > 0,
                    "containers": containers,
                    "safe_actions": list(SAFE_ACTIONS.values()),
                    "history": load_history(),
                    "timestamp_lima": now_lima_str(),
                },
            )
            return

        if path == "/history":
            self._send_json(200, {"history": load_history()})
            return

        self._send_json(404, {"error": "not found"})

    def do_POST(self) -> None:
        path = urllib.parse.urlparse(self.path).path
        if path == "/chat":
            try:
                body = self._read_json()
                messages = body.get("messages") or []
                focus_alert = str(body.get("alertname") or "")
                image_data_url = str(body.get("image_data_url") or "")
                result = run_astra_chat(
                    messages=messages,
                    focus_alert=focus_alert,
                    image_data_url=image_data_url,
                )
                self._send_json(200, result)
            except ValueError as e:
                self._send_json(400, {"error": str(e)})
            except urllib.error.HTTPError as e:
                detail = e.read().decode("utf-8", errors="replace")
                try:
                    upstream = json.loads(detail)
                except ValueError:
                    upstream = None
                error = upstream.get("error") if isinstance(upstream, dict) else None
                if e.code == 400 and isinstance(error, dict) and error.get("code") == "cyber_policy":
                    log.info("Chat request declined by upstream safety policy")
                    self._send_json(422, {
                        "code": "cyber_policy",
                        "error": "El asistente no puede responder a esta consulta por motivos de seguridad.",
                    })
                    return
                log.error("OpenAI chat HTTP %s: %s", e.code, detail[:400])
                self._send_json(502, {"error": f"No se pudo conectar con la IA (HTTP {e.code})"})
            except Exception as e:
                log.exception("Chat error")
                self._send_json(500, {"error": str(e)})
            return

        if path == "/diagnose":
            try:
                body = self._read_json()
                question = str(body.get("question") or "")
                focus_alert = str(body.get("alertname") or "")
                effort = str(body.get("reasoning_effort") or "low")
                result = run_astra_diagnosis(
                    question=question,
                    focus_alert=focus_alert,
                    reasoning_effort=effort,
                )
                self._send_json(200, result)
            except urllib.error.HTTPError as e:
                detail = e.read().decode("utf-8", errors="replace")
                log.error("OpenAI API HTTP %s: %s", e.code, detail[:400])
                self._send_json(502, {"error": f"OpenAI API HTTP {e.code}", "detail": detail[:400]})
            except Exception as e:
                log.exception("Diagnosis error")
                self._send_json(500, {"error": str(e)})
            return

        if path == "/remediate":
            if not SRE_OPERATOR_TOKEN:
                self._send_json(403, {"error": "Modo de solo lectura. Configura SRE_OPERATOR_TOKEN para habilitar intervenciones."})
                return
            expected = ("Bearer " + SRE_OPERATOR_TOKEN).encode("utf-8")
            supplied = self.headers.get("Authorization", "").encode("utf-8")
            if not hmac.compare_digest(supplied, expected):
                self._send_json(403, {"error": "Credencial de operador incorrecta."})
                return
            try:
                body = self._read_json()
                action_id = str(body.get("action_id") or "").strip()
                reason = str(body.get("reason") or "").strip()
                result = execute_safe_remediation(action_id=action_id, reason=reason)
                self._send_json(200, result)
            except ValueError as e:
                self._send_json(400, {"error": str(e)})
            except Exception as e:
                log.exception("Remediation error")
                self._send_json(500, {"error": str(e)})
            return

        self._send_json(404, {"error": "not found"})


if __name__ == "__main__":
    server = ThreadingHTTPServer(("0.0.0.0", 8091), Handler)
    log.info("cineplanet-ai-sre listening on :8091 (model=%s, configured=%s)", OPENAI_MODEL, bool(OPENAI_API_KEY))
    server.serve_forever()
