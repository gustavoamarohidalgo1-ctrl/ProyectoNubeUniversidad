import json
import logging
import os
import time
import uuid
from contextlib import asynccontextmanager

import httpx
from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import PlainTextResponse, JSONResponse
from opentelemetry import trace
from prometheus_client import Counter, Histogram, generate_latest, CONTENT_TYPE_LATEST

SERVICE_NAME = os.getenv("OTEL_SERVICE_NAME", "cineplanet-api-compra")
PAGOS_BASE_URL = os.getenv("PAGOS_BASE_URL", "http://cineplanet-pagos:8001")
APPINSIGHTS_CONN = os.getenv("APPLICATIONINSIGHTS_CONNECTION_STRING", "").strip()

# Configuración condicional de Azure Monitor OpenTelemetry (permite modo offline de contingencia)
if APPINSIGHTS_CONN and "00000000-0000-0000-0000-000000000000" not in APPINSIGHTS_CONN:
    from azure.monitor.opentelemetry import configure_azure_monitor
    from opentelemetry.instrumentation.httpx import HTTPXClientInstrumentor

    configure_azure_monitor(
        connection_string=APPINSIGHTS_CONN,
        logger_name="cineplanet.compra",
        sampling_ratio=1.0,
    )
    HTTPXClientInstrumentor().instrument()

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s %(message)s",
)
logger = logging.getLogger("cineplanet.compra")
tracer = trace.get_tracer(__name__)

# Métricas Prometheus de baja cardinalidad (NO incluir IDs de pedido como etiquetas)
HTTP_REQUESTS_TOTAL = Counter(
    "cineplanet_http_requests_total",
    "Total de solicitudes HTTP procesadas por operación y código de estado",
    ["operacion", "status_code", "complejo_destino"],
)
HTTP_REQUEST_DURATION = Histogram(
    "cineplanet_http_request_duration_seconds",
    "Duración de solicitudes HTTP en segundos para cálculo de percentiles (P95/P99)",
    ["operacion", "complejo_destino"],
    buckets=(0.05, 0.1, 0.25, 0.5, 0.8, 1.0, 1.5, 2.0, 3.0, 5.0),
)
EVENTOS_FUNCIONALES_TOTAL = Counter(
    "cineplanet_eventos_funcionales_total",
    "Resultados funcionales del flujo de compra (separa HTTP 200 de confirmación real)",
    ["operacion", "resultado_funcional", "complejo_destino"],
)
CANAL_COMPRAS_TOTAL = Counter(
    "cineplanet_canal_compras_total",
    "Total de compras simuladas por canal cliente (web, ios-app, android-app, sintetico) y complejo",
    ["canal", "operacion", "complejo_destino"],
)


def normalize_canal(raw: str) -> str:
    val = (raw or "sintetico").strip().lower()
    if val in ("web", "ios-app", "android-app", "sintetico"):
        return val
    return "sintetico"


def current_trace_id() -> str:
    span = trace.get_current_span()
    ctx = span.get_span_context() if span else None
    if ctx and ctx.trace_id:
        return f"{ctx.trace_id:032x}"
    return uuid.uuid4().hex


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.http_client = httpx.AsyncClient(base_url=PAGOS_BASE_URL, timeout=10.0)
    yield
    await app.state.http_client.aclose()


app = FastAPI(
    title="Cineplanet Lima - API Piloto de Compra y Observabilidad",
    version="1.2.0",
    description="API académica de referencia para demostración de observabilidad multicanal (Web + App iOS + App Android) con Azure Monitor, OpenTelemetry y Prometheus.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:8080",
        "http://localhost:8080",
        "http://127.0.0.1:5173",
        "http://localhost:5173",
    ],
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

if APPINSIGHTS_CONN and "00000000-0000-0000-0000-000000000000" not in APPINSIGHTS_CONN:
    from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor

    FastAPIInstrumentor.instrument_app(app, excluded_urls="health,metrics")


@app.middleware("http")
async def record_metrics_middleware(request: Request, call_next):
    path = request.url.path
    if path in ("/metrics", "/health"):
        return await call_next(request)

    complejo = request.query_params.get("complejo", "CP-SanMiguel-Lima")
    canal = normalize_canal(request.query_params.get("canal", "sintetico"))
    start = time.perf_counter()
    status_code = "500"
    try:
        response = await call_next(request)
        status_code = str(response.status_code)
        return response
    finally:
        elapsed = time.perf_counter() - start
        HTTP_REQUESTS_TOTAL.labels(
            operacion=path,
            status_code=status_code,
            complejo_destino=complejo,
        ).inc()
        HTTP_REQUEST_DURATION.labels(
            operacion=path,
            complejo_destino=complejo,
        ).observe(elapsed)
        if path in ("/normal", "/lento", "/error", "/fallo-funcional"):
            CANAL_COMPRAS_TOTAL.labels(
                canal=canal,
                operacion=path,
                complejo_destino=complejo,
            ).inc()


@app.get("/health")
async def health():
    """Endpoint seguro de lectura para pruebas sintéticas (sin efectos comerciales ni PII)."""
    return {"status": "ok", "service": SERVICE_NAME, "scope": "lima-piloto"}


@app.get("/metrics")
async def metrics():
    """Exposición de métricas Prometheus para recolección local (TSDB)."""
    return PlainTextResponse(generate_latest(), media_type=CONTENT_TYPE_LATEST)


@app.get("/normal")
async def compra_normal(
    complejo: str = Query(default="CP-SanMiguel-Lima", description="Complejo de destino en Lima"),
    canal: str = Query(default="sintetico", description="Canal origen: web, ios-app o sintetico"),
    pelicula: str = Query(default="", description="Título de la película seleccionada"),
    monto: float = Query(default=0.0, description="Monto simulado en soles"),
):
    """Escenario 1: Compra normal con dependencia saludable y confirmación exitosa."""
    canal_clean = normalize_canal(canal)
    intento_id = f"SIM-{uuid.uuid4().hex[:10].upper()}"
    trace_id = current_trace_id()

    with tracer.start_as_current_span("procesar_compra_normal") as span:
        span.set_attribute("cineplanet.complejo_destino", complejo)
        span.set_attribute("cineplanet.escenario", "normal")
        span.set_attribute("cineplanet.canal", canal_clean)
        if pelicula:
            span.set_attribute("cineplanet.pelicula", pelicula[:80])

        try:
            resp = await app.state.http_client.post(
                "/autorizar",
                json={"intento_id": intento_id, "complejo": complejo, "modo": "normal"},
            )
            pago = resp.json()
        except httpx.RequestError as exc:
            EVENTOS_FUNCIONALES_TOTAL.labels(
                operacion="/normal",
                resultado_funcional="fallo_tecnico_5xx",
                complejo_destino=complejo,
            ).inc()
            logger.error(
                json.dumps(
                    {
                        "evento": "dependencia_pagos_caida",
                        "servicio": SERVICE_NAME,
                        "canal": canal_clean,
                        "intento_pseudonimo": intento_id,
                        "complejo_destino": complejo,
                        "http_status": 503,
                        "resultado_funcional": "fallo_tecnico_5xx",
                        "detalle": str(exc),
                        "trace_id": trace_id,
                    }
                ),
                extra={
                    "complejo_destino": complejo,
                    "resultado_funcional": "fallo_tecnico_5xx",
                    "escenario": "caida_dependencia",
                    "canal": canal_clean,
                },
            )
            raise HTTPException(
                status_code=503,
                detail={
                    "escenario": "caida_dependencia",
                    "canal": canal_clean,
                    "intento_id": intento_id,
                    "complejo_destino": complejo,
                    "mensaje": "Servicio de pagos (cineplanet-pagos) caído o inalcanzable.",
                    "trace_id": trace_id,
                },
            )

        EVENTOS_FUNCIONALES_TOTAL.labels(
            operacion="/normal",
            resultado_funcional="confirmada",
            complejo_destino=complejo,
        ).inc()

        logger.info(
            json.dumps(
                {
                    "evento": "compra_resultado",
                    "servicio": SERVICE_NAME,
                    "canal": canal_clean,
                    "pelicula": pelicula[:80],
                    "monto_simulado": monto,
                    "intento_pseudonimo": intento_id,
                    "complejo_destino": complejo,
                    "http_status": 200,
                    "resultado_funcional": "confirmada",
                    "trace_id": trace_id,
                }
            ),
            extra={
                "complejo_destino": complejo,
                "resultado_funcional": "confirmada",
                "escenario": "normal",
                "canal": canal_clean,
            },
        )
        return {
            "escenario": "normal",
            "canal": canal_clean,
            "intento_id": intento_id,
            "complejo_destino": complejo,
            "resultado_funcional": "confirmada",
            "dependencia_pagos": pago["estado"],
            "mensaje": f"Compra aprobada en {complejo} vía canal {canal_clean} (SLO OK).",
            "trace_id": trace_id,
        }


@app.get("/lento")
async def compra_lenta(
    complejo: str = Query(default="CP-Miraflores-Lima"),
    canal: str = Query(default="sintetico"),
    pelicula: str = Query(default=""),
    monto: float = Query(default=0.0),
):
    """Escenario 2: Degradación de latencia (2 s de espera localizada en la dependencia de pagos)."""
    canal_clean = normalize_canal(canal)
    intento_id = f"SIM-{uuid.uuid4().hex[:10].upper()}"
    trace_id = current_trace_id()

    with tracer.start_as_current_span("procesar_compra_lenta") as span:
        span.set_attribute("cineplanet.complejo_destino", complejo)
        span.set_attribute("cineplanet.escenario", "lento")
        span.set_attribute("cineplanet.canal", canal_clean)

        resp = await app.state.http_client.post(
            "/autorizar",
            json={"intento_id": intento_id, "complejo": complejo, "modo": "lento"},
        )
        pago = resp.json()

        EVENTOS_FUNCIONALES_TOTAL.labels(
            operacion="/lento",
            resultado_funcional="confirmada_lenta",
            complejo_destino=complejo,
        ).inc()

        logger.warning(
            json.dumps(
                {
                    "evento": "compra_latencia_alta",
                    "servicio": SERVICE_NAME,
                    "canal": canal_clean,
                    "pelicula": pelicula[:80],
                    "monto_simulado": monto,
                    "intento_pseudonimo": intento_id,
                    "complejo_destino": complejo,
                    "http_status": 200,
                    "resultado_funcional": "confirmada_lenta",
                    "demora_dependencia_ms": pago.get("demora_ms", 2000),
                    "trace_id": trace_id,
                }
            ),
            extra={
                "complejo_destino": complejo,
                "resultado_funcional": "confirmada_lenta",
                "escenario": "lento",
                "canal": canal_clean,
            },
        )
        return {
            "escenario": "lento",
            "canal": canal_clean,
            "intento_id": intento_id,
            "complejo_destino": complejo,
            "resultado_funcional": "confirmada_lenta",
            "demora_dependencia_ms": pago.get("demora_ms", 2000),
            "mensaje": f"Compra aprobada con degradación en cineplanet-pagos ({pago.get('demora_ms', 2000)} ms · canal {canal_clean}).",
            "trace_id": trace_id,
        }


@app.get("/error")
async def compra_error(
    complejo: str = Query(default="CP-Primavera-Lima"),
    canal: str = Query(default="sintetico"),
    pelicula: str = Query(default=""),
    monto: float = Query(default=0.0),
):
    """Escenario 3: Falla técnica controlada HTTP 500 que dispara alertas de tasa 5xx."""
    canal_clean = normalize_canal(canal)
    intento_id = f"SIM-{uuid.uuid4().hex[:10].upper()}"
    trace_id = current_trace_id()

    with tracer.start_as_current_span("procesar_compra_error") as span:
        span.set_attribute("cineplanet.complejo_destino", complejo)
        span.set_attribute("cineplanet.escenario", "error_500")
        span.set_attribute("cineplanet.canal", canal_clean)

        resp = await app.state.http_client.post(
            "/autorizar",
            json={"intento_id": intento_id, "complejo": complejo, "modo": "error"},
        )
        EVENTOS_FUNCIONALES_TOTAL.labels(
            operacion="/error",
            resultado_funcional="fallo_tecnico_5xx",
            complejo_destino=complejo,
        ).inc()

        logger.error(
            json.dumps(
                {
                    "evento": "compra_error_tecnico",
                    "servicio": SERVICE_NAME,
                    "canal": canal_clean,
                    "pelicula": pelicula[:80],
                    "monto_simulado": monto,
                    "intento_pseudonimo": intento_id,
                    "complejo_destino": complejo,
                    "http_status": 500,
                    "dependencia_status": resp.status_code,
                    "resultado_funcional": "fallo_tecnico_5xx",
                    "trace_id": trace_id,
                }
            ),
            extra={
                "complejo_destino": complejo,
                "resultado_funcional": "fallo_tecnico_5xx",
                "escenario": "error_500",
                "canal": canal_clean,
            },
        )
        raise HTTPException(
            status_code=500,
            detail={
                "escenario": "error",
                "canal": canal_clean,
                "intento_id": intento_id,
                "complejo_destino": complejo,
                "mensaje": f"Falla técnica HTTP 500 en cineplanet-pagos ({complejo} · canal {canal_clean}).",
                "trace_id": trace_id,
            },
        )


@app.get("/fallo-funcional")
async def compra_fallo_funcional(
    complejo: str = Query(default="CP-Salaverry-Lima"),
    canal: str = Query(default="sintetico"),
    pelicula: str = Query(default=""),
    monto: float = Query(default=0.0),
):
    """Escenario 4: HTTP 200 con fallo funcional explícito (invisible para métricas 5xx)."""
    canal_clean = normalize_canal(canal)
    intento_id = f"SIM-{uuid.uuid4().hex[:10].upper()}"
    trace_id = current_trace_id()

    with tracer.start_as_current_span("procesar_fallo_funcional") as span:
        span.set_attribute("cineplanet.complejo_destino", complejo)
        span.set_attribute("cineplanet.escenario", "fallo_funcional")
        span.set_attribute("cineplanet.resultado_funcional", "fallo_confirmacion")
        span.set_attribute("cineplanet.canal", canal_clean)

        resp = await app.state.http_client.post(
            "/autorizar",
            json={"intento_id": intento_id, "complejo": complejo, "modo": "fallo_funcional"},
        )
        pago = resp.json()

        EVENTOS_FUNCIONALES_TOTAL.labels(
            operacion="/fallo-funcional",
            resultado_funcional="fallo_confirmacion",
            complejo_destino=complejo,
        ).inc()

        logger.warning(
            json.dumps(
                {
                    "evento": "compra_fallo_funcional",
                    "servicio": SERVICE_NAME,
                    "canal": canal_clean,
                    "pelicula": pelicula[:80],
                    "monto_simulado": monto,
                    "intento_pseudonimo": intento_id,
                    "complejo_destino": complejo,
                    "http_status": 200,
                    "resultado_funcional": "fallo_confirmacion",
                    "motivo": pago.get("motivo", "asiento_no_confirmado_tras_autorizacion"),
                    "trace_id": trace_id,
                }
            ),
            extra={
                "complejo_destino": complejo,
                "resultado_funcional": "fallo_confirmacion",
                "escenario": "fallo_funcional",
                "canal": canal_clean,
            },
        )
        return JSONResponse(
            status_code=200,
            content={
                "escenario": "fallo-funcional",
                "canal": canal_clean,
                "intento_id": intento_id,
                "complejo_destino": complejo,
                "http_status": 200,
                "resultado_funcional": "fallo_confirmacion",
                "compra_confirmada": False,
                "motivo": pago.get("motivo", "asiento_no_confirmado_tras_autorizacion"),
                "mensaje": f"HTTP 200 con fallo funcional ({pago.get('motivo', 'asiento_no_confirmado')}) vía canal {canal_clean}.",
                "trace_id": trace_id,
            },
        )
