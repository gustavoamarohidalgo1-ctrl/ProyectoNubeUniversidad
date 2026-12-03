import asyncio
import json
import logging
import os

from fastapi import FastAPI, HTTPException
from fastapi.responses import PlainTextResponse
from pydantic import BaseModel
from opentelemetry import trace
from prometheus_client import Counter, Histogram, generate_latest, CONTENT_TYPE_LATEST

SERVICE_NAME = os.getenv("OTEL_SERVICE_NAME", "cineplanet-pagos-simulador")
APPINSIGHTS_CONN = os.getenv("APPLICATIONINSIGHTS_CONNECTION_STRING", "").strip()

if APPINSIGHTS_CONN and "00000000-0000-0000-0000-000000000000" not in APPINSIGHTS_CONN:
    from azure.monitor.opentelemetry import configure_azure_monitor

    configure_azure_monitor(
        connection_string=APPINSIGHTS_CONN,
        logger_name="cineplanet.pagos",
        sampling_ratio=1.0,
    )

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s %(message)s",
)
logger = logging.getLogger("cineplanet.pagos")
tracer = trace.get_tracer(__name__)

PAGOS_TOTAL = Counter(
    "cineplanet_pagos_autorizaciones_total",
    "Total de autorizaciones simuladas en la dependencia de pagos",
    ["modo", "estado"],
)
PAGOS_DURATION = Histogram(
    "cineplanet_pagos_duration_seconds",
    "Duración de autorización en el simulador de pagos",
    ["modo"],
    buckets=(0.02, 0.05, 0.1, 0.5, 1.0, 2.0, 3.0),
)


class SolicitudPago(BaseModel):
    intento_id: str
    complejo: str
    modo: str = "normal"


app = FastAPI(
    title="Cineplanet Lima - Dependencia Simulada de Pagos",
    version="1.0.0",
)

if APPINSIGHTS_CONN and "00000000-0000-0000-0000-000000000000" not in APPINSIGHTS_CONN:
    from opentelemetry.instrumentation.fastapi import FastAPIInstrumentor

    FastAPIInstrumentor.instrument_app(app, excluded_urls="health,metrics")


@app.get("/health")
async def health():
    return {"status": "ok", "service": SERVICE_NAME}


@app.get("/metrics")
async def metrics():
    return PlainTextResponse(generate_latest(), media_type=CONTENT_TYPE_LATEST)


@app.post("/autorizar")
async def autorizar_pago(req: SolicitudPago):
    """Dependencia interna no expuesta al exterior; hereda W3C Trace Context automáticamente."""
    with tracer.start_as_current_span("autorizar_pago_simulado") as span:
        span.set_attribute("cineplanet.modo", req.modo)
        span.set_attribute("cineplanet.complejo_destino", req.complejo)

        if req.modo == "lento":
            await asyncio.sleep(2.0)
            PAGOS_DURATION.labels(modo="lento").observe(2.0)
            PAGOS_TOTAL.labels(modo="lento", estado="autorizado_con_demora").inc()
            logger.warning(
                json.dumps(
                    {
                        "evento": "pago_demora_simulada",
                        "intento_pseudonimo": req.intento_id,
                        "complejo_destino": req.complejo,
                        "demora_ms": 2000,
                    }
                )
            )
            return {"estado": "autorizado_con_demora", "demora_ms": 2000}

        if req.modo == "error":
            PAGOS_TOTAL.labels(modo="error", estado="error_interno").inc()
            logger.error(
                json.dumps(
                    {
                        "evento": "pago_error_interno",
                        "intento_pseudonimo": req.intento_id,
                        "complejo_destino": req.complejo,
                    }
                )
            )
            raise HTTPException(status_code=500, detail="Error interno simulado en dependencia de pagos")

        if req.modo == "fallo_funcional":
            PAGOS_DURATION.labels(modo="fallo_funcional").observe(0.06)
            PAGOS_TOTAL.labels(modo="fallo_funcional", estado="no_confirmado").inc()
            return {
                "estado": "no_confirmado",
                "motivo": "asiento_no_confirmado_tras_autorizacion",
            }

        await asyncio.sleep(0.05)
        PAGOS_DURATION.labels(modo="normal").observe(0.05)
        PAGOS_TOTAL.labels(modo="normal", estado="autorizado").inc()
        return {"estado": "autorizado", "demora_ms": 50}
