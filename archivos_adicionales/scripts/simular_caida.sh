#!/usr/bin/env bash
set -euo pipefail

# Ejecutar en el host Docker del laboratorio.
cd "$(dirname "$0")/.."
api=http://127.0.0.1:8000
case "${1:-caida}" in
  caida)
    docker compose stop cineplanet-pagos
    for ((i=1; i<=12; i++)); do
      curl -sS --max-time 8 -o /dev/null -w "Intento $i: HTTP %{http_code}\n" "$api/normal?complejo=CP-SanMiguel-Lima"
    done
    echo "Consulta los tableros de Grafana en http://localhost:3000. Para recuperar pagos, ejecuta $0 recuperar."
    ;;
  recuperar)
    docker compose start cineplanet-pagos
    for ((i=0; i<20; i++)); do
      if curl -fsS --max-time 5 "$api/normal?complejo=CP-SanMiguel-Lima" >/dev/null; then
        echo "Compra de prueba recuperada."
        exit 0
      fi
      sleep 1
    done
    echo "Pagos aún no confirma la compra de prueba." >&2
    exit 1
    ;;
  *) echo "Uso: $0 [caida|recuperar]" >&2; exit 2 ;;
esac
