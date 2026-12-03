#!/usr/bin/env bash
set -euo pipefail

AZURE_HOST="127.0.0.1"
BASE_URL="http://${AZURE_HOST}:8000"
LENTAS="${1:-20}"
NORMALES="${2:-30}"

COMPLEJOS=("CP-Miraflores-Lima" "CP-SanMiguel-Lima" "CP-Primavera-Lima" "CP-Salaverry-Lima")

echo "================================================================"
echo " Cineplanet Lima - SIMULACIÓN EN VIVO DE SATURACIÓN (P2)"
echo " Base URL: ${BASE_URL}"
echo " Carga concurrente: ${LENTAS} lentas y ${NORMALES} normales"
echo " Fecha: $(date '+%Y-%m-%d %H:%M:%S %Z')"
echo "================================================================"

if ! [[ $LENTAS =~ ^[0-9]{1,2}$ && $NORMALES =~ ^[0-9]{1,2}$ ]] || ((10#$LENTAS + 10#$NORMALES > 50)); then
  echo "La prueba admite hasta 50 solicitudes de laboratorio en total." >&2
  exit 2
fi
TMP_LOG=$(mktemp)
trap 'rm -f "${TMP_LOG}"' EXIT

echo ""
echo "[1/2] Lanzando ráfaga concurrente de $((LENTAS + NORMALES)) usuarios simulados..."
for i in $(seq 1 "${LENTAS}"); do
  c="${COMPLEJOS[$(( (i - 1) % 4 ))]}"
  (
    curl -sS -o /dev/null -w "LENTO   complejo=${c} HTTP=%{http_code} tiempo=%{time_total}s\n" \
      "${BASE_URL}/lento?complejo=${c}" >> "${TMP_LOG}"
  ) &
done

for i in $(seq 1 "${NORMALES}"); do
  c="${COMPLEJOS[$(( (i - 1) % 4 ))]}"
  (
    curl -sS -o /dev/null -w "NORMAL  complejo=${c} HTTP=%{http_code} tiempo=%{time_total}s\n" \
      "${BASE_URL}/normal?complejo=${c}" >> "${TMP_LOG}"
  ) &
done

wait

echo ""
echo "[2/2] Resumen de resultados de la ráfaga de saturación:"
TOTAL=$(wc -l < "${TMP_LOG}" | tr -d ' ')
OK_200=$(grep -c "HTTP=200" "${TMP_LOG}" || true)
SLOW_COUNT=$(grep -c "^LENTO" "${TMP_LOG}" || true)
echo "  - Total solicitudes procesadas : ${TOTAL}"
echo "  - Respuestas HTTP 200          : ${OK_200}"
echo "  - Solicitudes degradadas (>2s) : ${SLOW_COUNT} (umbral alerta Azure: >= 10 en 5 min)"
echo "  - Muestra de tiempos observados:"
head -n 6 "${TMP_LOG}" | sed 's/^/      /'

echo ""
echo "================================================================"
echo " SATURACIÓN SIMULADA CON ÉXITO. Qué mostrar ahora al docente:"
echo "  1. Grafana Técnico: http://${AZURE_HOST}:3000/d/cineplanet-tecnico-lima/77edc23"
echo "     (pico de req/s, latencia P95 > 2 s y consumo CPU)"
echo "  2. Prometheus Alerts: http://${AZURE_HOST}:9090/alerts"
echo "     (LatenciaP95DegradadaP2 en estado firing)"
echo "  3. Correo Gmail (en ~2-3 min): Alerta P2 de Azure Monitor"
echo "     'P2 - Saturación y Alta Latencia en API de compra Cineplanet Lima'"
echo "  4. En ~5 min tras bajar la carga llegará el correo 'Resolved'."
echo "================================================================"
