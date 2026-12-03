#!/usr/bin/env bash
set -euo pipefail

echo "==> 1. Verificando métricas Prometheus expuestas por cineplanet-api..."
curl -fsS http://127.0.0.1:8000/metrics | grep -E "^cineplanet_(http_requests_total|http_request_duration_seconds_count|eventos_funcionales_total)" | sed -n '1,20p'

echo ""
echo "==> 2. Verificando targets activos en Prometheus (http://127.0.0.1:9090/api/v1/targets)..."
curl -fsS http://127.0.0.1:9090/api/v1/targets | python3 -m json.tool | grep -E '"job"|"health"|"scrapeUrl"'

echo ""
echo "==> 3. Verificando salud de Grafana..."
curl -fsS http://127.0.0.1:3000/api/health
echo ""

echo "==> 4. Verificando ausencia de secretos en variables/salida de /health..."
health=$(curl -fsS http://127.0.0.1:8000/health)
if grep -qiE 'InstrumentationKey|password|token|card' <<< "$health"; then
  echo "Revisar respuesta de /health." >&2
  exit 1
fi
echo "OK: /health no devolvió los campos sensibles comprobados."
