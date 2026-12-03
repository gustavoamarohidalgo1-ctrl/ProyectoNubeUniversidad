# Cineplanet Lima — Paquete Técnico de Observabilidad en la Nube (TF3)

**Curso:** Servicios Cloud — Universidad Tecnológica del Perú (UTP)  
**Docente:** Mg. Dik Santiváñez Cámaro  
**Grupo:** Grupo 1 — Tema 2: Implementación de Monitoreo Cloud  
**Despliegue del piloto.** Máquina virtual Linux `Standard_B2als_v2` en Mexico Central.
**Alcance geográfico:** Exclusivamente **8 complejos de Lima Metropolitana** (San Miguel, Alcázar Miraflores, Primavera, Salaverry, La Rambla San Borja, Centro Cívico, CP Norte y Puruchuco).

Las integraciones con Azure y el proveedor de IA se habilitan con los valores de tu propio entorno.

---

## Contenido del paquete técnico (código fuente, IaC, configuración y diagramas)

| Carpeta / Archivo | Tipo | Propósito |
|---|---|---|
| `docker-compose.yml` y `docker-compose.azure.yml` | YAML | Orquestación de los **11 contenedores** en `cineplanet_net` (`172.28.0.0/16`), 4 volúmenes persistentes (`prometheus_data`, `grafana_data`, `acs_mailer_data`, `ai_sre_data`) y publicación de puerto `80` en Azure VM. |
| `api/` | Python / FastAPI / Dockerfile | API de compra (`/normal`, `/lento`, `/error`, `/fallo-funcional`, `/health`, `/metrics`) instrumentada con `azure-monitor-opentelemetry 1.8.11`, propagación W3C y contador multicanal `cineplanet_canal_compras_total`. |
| `pagos/` | Python / FastAPI / Dockerfile | Simulador interno de pagos (`cineplanet-pagos:8001`, aislado sin exposición pública) con propagación W3C Trace Context. |
| `acs-mailer/` | Python / Azure SDK / Dockerfile | Microservicio puente (`cineplanet-acs-mailer:8090`) que recibe webhooks de Alertmanager, envía un único correo HTML ejecutivo vía **Azure Communication Services Email** (remitente `Azure Monitor`, dominio `azurecomm.net`) y persiste el historial en `/data/sent_emails.json`. |
| `ai-sre/` | Python / OpenAI API / Dockerfile | Agente conversacional SRE multimodal (`cineplanet-ai-sre:8091`, modelo `gpt-6.2-astra`) con lectura en vivo de Prometheus/Alertmanager/Docker, análisis visual de capturas y acciones de operación protegidas por un token. |
| `frontend/` | React 19 / TypeScript / Nginx / Dockerfile | Portal web comercial depurado Cineplanet Lima (`cineplanet-web`, `:80` y `:8080`, 8 complejos de Lima) con proxy `/api/` hacia `cineplanet-api`. |
| `monitoring-web/` | React 19 / TypeScript / Nginx / Dockerfile | Centro de Monitoreo independiente (`cineplanet-monitor`, `:3001`) con 6 vistas uniformes cada 2 s (filtrado estrictamente a Lima), historial de correos Azure, directorio **Nube y Accesos** (12 enlaces) y **Asistente IA** flotante. |
| `ios-app/` | Swift 6 / SwiftUI / Xcode | Proyecto nativo iOS (`CineplanetLima.xcodeproj`, arquitectura MVVM `@Observable`, 8 complejos de Lima, activos HD) con acceso configurable a la API (`canal=ios-app`). |
| `android-app/` | Kotlin / Jetpack Compose / Gradle | Proyecto nativo Android (Material 3, filtros por distritos de Lima, Salas Prime y Socio) con acceso configurable a la API (`canal=android-app`). |
| `monitoring/prometheus/` | YAML | `prometheus.yml` (scrape **2 s** en API/pagos, **5 s** en `node-exporter`, **10 s** en `cadvisor`, evaluación cada **5 s**) y `alert_rules.yml` (10 reglas P1–P3, USE, fallo funcional HTTP 200 y anomalía Z-Score). |
| `monitoring/alertmanager/` | YAML / Plantilla | `alertmanager.yml.tmpl` con consolidación (`group_wait: 25s`), **3 reglas de inhibición** (`inhibit_rules`), `send_resolved: false` y webhook único hacia `cineplanet-acs-mailer`. |
| `monitoring/grafana/` | YAML / JSON | Provisionamiento automático de datasource Prometheus y 2 dashboards JSON (**Ejecutivo** con 7 paneles multicanal y **Técnico** con 7 paneles RED + USE). |
| `azure/` | Bicep (IaC) / KQL / JSON | `monitoring.bicep` (Log Analytics, Application Insights, DCR, Action Group, alertas y sonda global desde East US, US Southeast/Miami y Brazil South), `kql_queries.kql` (8 consultas) y `workbook_cineplanet.json`. |
| `diagramas/` | Draw.io (XML) + PNG 300 DPI | 3 diagramas editables en `diagrams.net` (`arquitectura_monitoreo_cloud.drawio`, `topologia_contenedores_puertos.drawio`, `flujo_alertas_acs_ia.drawio`) + exportaciones PNG a 300 DPI para vista rápida. |
| `scripts/` | Bash (7 scripts) | Pruebas (`run_tests.sh`, `verify_observability.sh`), simulacros (`simular_saturacion.sh`, `simular_caida.sh`), control FinOps (`pausar_todo.sh`, `reanudar_todo.sh`) y optimización de emuladores (`optimizar_emuladores.sh`). |
| `INDICE_DE_ARCHIVOS.md` | Markdown | Catálogo clasificado por formato técnico (`DRAWIO`, `Bicep`, `KQL`, `YAML`, `JSON`, `Dockerfile`, `Código fuente`, `Scripts`). |

---

## Reproducir la demostración

Desde este directorio, con Docker Engine para Linux y Docker Compose:

1. Copia la plantilla con `cp .env.example .env` y protege el archivo con `chmod 600 .env`. Define una contraseña propia en `GF_SECURITY_ADMIN_PASSWORD`. Para generar un valor aleatorio puedes usar `openssl rand -hex 32`.
2. Arranca los servicios con `docker compose up --build -d` y verifica el estado con `docker compose ps`.
3. Abre el [portal](http://localhost:8080), el [centro de monitoreo](http://localhost:3001) y [Grafana](http://localhost:3000). Ejecuta `./scripts/run_tests.sh` y después `./scripts/verify_observability.sh` para generar tráfico de prueba y revisar la telemetría.
4. Para detener las pruebas, usa `docker compose stop`. Los datos de los volúmenes sobreviven al reinicio. Los simulacros se ejecutan en el mismo host que Docker.

### Configuración opcional

- El correo usa `ACS_ENDPOINT`, `ACS_ACCESS_KEY`, `ACS_SENDER_ADDRESS` y `ALERT_EMAIL_TO`. La exportación de trazas usa `APPLICATIONINSIGHTS_CONNECTION_STRING`. El chat requiere `OPENAI_API_KEY` y un `OPENAI_MODEL` disponible en la cuenta.
- Las acciones del asistente están en modo consulta hasta definir `SRE_OPERATOR_TOKEN` y recrear el servicio. El operador introduce este valor al confirmar una intervención. El asistente lee el socket de Docker del host de laboratorio. Las consolas se publican en loopback.
- Para tu VM, ejecuta `docker compose -f docker-compose.yml -f docker-compose.azure.yml up --build -d` en el servidor. El override publica el portal en el puerto 80. Accede a las consolas mediante un túnel SSH a tu VM.
- `scripts/pausar_todo.sh` y `scripts/reanudar_todo.sh` desasignan y arrancan la máquina indicada mediante `AZURE_RESOURCE_GROUP` y `AZURE_VM`. Necesitan Azure CLI autenticada. El almacenamiento y los servicios administrados pueden seguir generando costos mientras la VM está desasignada.
- Para desplegar la plantilla de observabilidad `azure/monitoring.bicep` en tu grupo de recursos, proporciona los parámetros `prefix`, `alertEmail` y `healthProbeUrl`. Comprueba la región y la retención frente a las condiciones de tu suscripción.
