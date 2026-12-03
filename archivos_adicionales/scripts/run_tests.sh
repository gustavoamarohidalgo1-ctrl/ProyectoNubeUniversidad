#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${1:-http://127.0.0.1:8000}"

echo "================================================================"
echo " Cineplanet Lima - Pruebas de Observabilidad Cloud (Laboratorio)"
echo " Base URL: ${BASE_URL}"
echo " Fecha: $(date -u '+%Y-%m-%d %H:%M:%S UTC')"
echo "================================================================"

echo ""
echo "[1/5] Verificando endpoint seguro de lectura (/health)..."
curl -sS -i "${BASE_URL}/health"
echo ""

echo ""
echo "[2/5] Escenario NORMAL (20 solicitudes a /normal)..."
for i in $(seq 1 20); do
  curl -sS -o /dev/null -w "  #%02d status=%{http_code} tiempo=%{time_total}s\n" \
    "${BASE_URL}/normal?complejo=CP-SanMiguel-Lima"
done

echo ""
echo "[3/5] Escenario LENTO (espera controlada de 2 s en cineplanet-pagos)..."
curl -sS -i -w "\ntiempo_total=%{time_total}s\n" "${BASE_URL}/lento?complejo=CP-Miraflores-Lima"
echo ""

echo ""
echo "[4/5] Escenario ERROR HTTP 500 (para disparar regla de alerta 5xx)..."
for i in 1 2 3; do
  echo "  -> Envío error #${i}:"
  curl -sS -i "${BASE_URL}/error?complejo=CP-Primavera-Lima" | head -n 12
  echo ""
done

echo ""
echo "[5/5] Escenario FALLO FUNCIONAL CON HTTP 200 (invisible para alertas 5xx)..."
curl -sS -i "${BASE_URL}/fallo-funcional?complejo=CP-Salaverry-Lima"
echo ""

echo "================================================================"
echo " Pruebas completadas. Revisar:"
echo "  - Prometheus TSDB: http://127.0.0.1:9090"
echo "  - Grafana Dashboards: http://127.0.0.1:3000"
echo "  - Azure Portal -> Application Insights / Workbooks / Alerts"
echo "================================================================"
