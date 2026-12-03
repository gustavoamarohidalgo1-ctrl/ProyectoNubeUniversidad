# Índice Clasificado de Archivos Adicionales — Grupo 1 (Cineplanet Lima · TF3)

Este índice agrupa los archivos entregados según el tipo de artefacto técnico solicitado en la rúbrica de **Servicios Cloud (UTP)**, manteniendo la estructura ejecutable en la raíz para que `docker compose up --build -d` funcione directamente sin modificar rutas.

---

## 1. Diagramas Editables (`.drawio`) y Vistas 300 DPI (`.png`)
- `diagramas/arquitectura_monitoreo_cloud.drawio` — Arquitectura integral en Microsoft Azure (11 contenedores, 3 canales digitales, ACS Email y Asistente IA).
- `diagramas/topologia_contenedores_puertos.drawio` — Topología de red `cineplanet_net (172.28.0.0/16)`, puertos NSG y 4 volúmenes persistentes en la VM del laboratorio.
- `diagramas/flujo_alertas_acs_ia.drawio` — Flujo de evaluación proactiva, 3 reglas de inhibición (`group_wait 25 s`), correo oficial `Azure Monitor` (ACS) y remediación asistida por IA.
- `diagramas/exports_png_300dpi/` — Versiones PNG de alta resolución (300 DPI) de los tres diagramas para revisión inmediata.

## 2. Infraestructura como Código (IaC), Consultas KQL y Plantillas Cloud (`.bicep`, `.kql`, `.json`)
- `azure/monitoring.bicep` — Plantilla Azure Bicep declarativa (Log Analytics Workspace con tope 2 GB/día, Application Insights, DCR de infraestructura, Action Group, alertas KQL/dinámicas y Standard Availability Test).
- `azure/kql_queries.kql` — 8 consultas KQL listas para correlación de trazas (`OperationId`), P95, éxito funcional HTTP 200, métricas `Perf` y control FinOps (`Usage`).
- `azure/workbook_cineplanet.json` — Plantilla JSON importable de Azure Monitor Workbook.

## 3. Orquestación Docker, Dockerfiles y Configuración de Monitoreo (`.yml`, `.tmpl`, `.json`, `Dockerfile`, `.conf`)
- `docker-compose.yml` — Definición de los 11 servicios, red puente `cineplanet_net` y 4 volúmenes persistentes.
- `docker-compose.azure.yml` — Override de publicación en puerto `80` para la máquina virtual de Azure (Mexico Central).
- `monitoring/prometheus/prometheus.yml` — Scrape cada `2 s` (API/pagos), `5 s` (`node-exporter`), `10 s` (`cadvisor`) y evaluación cada `5 s`.
- `monitoring/prometheus/alert_rules.yml` — 10 reglas de alerta P1–P3 (5xx, latencia P95, Z-Score, fallo funcional HTTP 200, `up == 0` y saturación USE).
- `monitoring/alertmanager/alertmanager.yml.tmpl` — Agrupación (`group_wait: 25s`), 3 `inhibit_rules`, `send_resolved: false` y webhook a `cineplanet-acs-mailer`.
- `monitoring/grafana/dashboards/dashboard_ejecutivo.json` — Tablero ejecutivo (7 paneles, incluye distribución multicanal Web/iOS/Android).
- `monitoring/grafana/dashboards/dashboard_tecnico.json` — Tablero técnico (7 paneles RED + USE).
- `monitoring/grafana/provisioning/` — Provisionamiento automático de datasources y tableros.
- `api/Dockerfile`, `pagos/Dockerfile`, `acs-mailer/Dockerfile`, `ai-sre/Dockerfile`, `frontend/Dockerfile`, `monitoring-web/Dockerfile` — 6 Dockerfiles (incluye builds multi-stage).
- `frontend/nginx.conf`, `monitoring-web/nginx.conf` — Configuración de proxy inverso (`/api/`, `/prom/`, `/am/`, `/mailer/`, `/ai/`).

## 4. Código Fuente de Microservicios Backend (Python 3.12)
- `api/main.py` y `api/requirements.txt` — API FastAPI instrumentada con OpenTelemetry 1.8.11 y métricas Prometheus.
- `pagos/main.py` y `pagos/requirements.txt` — Dependencia interna de autorización de pagos con propagación W3C Trace Context.
- `acs-mailer/app.py` — Servicio puente hacia Azure Communication Services Email con historial JSON persistente.
- `ai-sre/app.py` — Agente conversacional SRE multimodal (`gpt-6.2-astra`) con análisis de capturas y lista blanca estricta de acciones.

## 5. Código Fuente de Aplicaciones Web (React 19 + TypeScript + Vite 6 + Tailwind CSS v4)
- `frontend/` — Portal web comercial Cineplanet Lima (`:80` / `:8080`, 8 complejos de Lima Metropolitana, cartelera, mapa de 96 butacas, dulcería y QR).
- `monitoring-web/` — Centro de Monitoreo independiente (`:3001`, 6 vistas en tiempo real cada 2 s, correos enviados desde Azure, directorio Nube/Accesos y Asistente IA flotante).

## 6. Código Fuente de Aplicaciones Móviles Nativas (SwiftUI & Kotlin/Jetpack Compose)
- `ios-app/` — Proyecto Xcode completo (`CineplanetLima.xcodeproj`, Swift 6, SwiftUI, `@Observable`, CoreImage QR, 8 complejos de Lima, sin artefactos temporales `build/`).
- `android-app/` — Proyecto Gradle completo (Kotlin, Jetpack Compose, Material 3, ZXing QR, filtros por distritos de Lima, sin artefactos temporales `app/build/` ni `.gradle/`).

## 7. Scripts de Pruebas, Simulacros y Gobierno FinOps (`.sh`)
- `scripts/run_tests.sh` — Batería base de 25 solicitudes (`/health`, `/normal`, `/lento`, `/error`, `/fallo-funcional`).
- `scripts/verify_observability.sh` — Comprobación de targets Prometheus, métricas, Grafana y privacidad.
- `scripts/simular_saturacion.sh` — Prueba de carga concurrente (20 lentas + 30 normales → alerta P2).
- `scripts/simular_caida.sh` — Simulacro de caída de `cineplanet-pagos` (`HTTP 503` → alerta P1) y recuperación.
- `scripts/pausar_todo.sh` y `scripts/reanudar_todo.sh` — Control FinOps en Azure (`az vm deallocate` / `start`).
- `scripts/optimizar_emuladores.sh` — Optimización de simuladores iOS/Android en macOS.

## 8. Configuración Segura y Documentación
- `README.md` — Guía principal de arquitectura, despliegue y operación.
- `.env.example` — Plantilla de variables de entorno sin secretos (el archivo `.env` real fue excluido deliberadamente por seguridad).
- `.gitignore` — Reglas de exclusión de secretos y carpetas temporales.
