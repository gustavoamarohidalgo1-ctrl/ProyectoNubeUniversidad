# Cineplanet Perú — Réplica Web Académica (UTP · Servicios Cloud · Grupo 1)

Aplicación web SPA inspirada en **Cineplanet Perú (`cineplanet.com.pe`)**, diseñada con arquitectura modular por capas en **React 19 + TypeScript + Vite 6 + Tailwind CSS v4 + React Router v7**.

> **Aviso Educativo:** Prototipo estrictamente académico para la sustentación de *Servicios Cloud* (UTP Grupo 1). No procesa pagos reales ni recopila datos personales.

## Arquitectura de Carpetas

```text
frontend/
├── Dockerfile              # Multi-stage Node 22 → Nginx 1.27 Alpine (listo para docker-compose)
├── nginx.conf              # SPA fallback + reverse proxy /api/ → http://cineplanet-api:8000/
├── public/images/          # 10 artes locales (pósters 2:3 + banners hero 16:9)
└── src/
    ├── types/              # Contratos de dominio (Movie, CinemaComplex, Showtime, TelemetryRecord)
    ├── data/               # Catálogo Nov 2026, 8 complejos de Lima, Dulcería y slides Hero
    ├── services/           # Cliente desacoplado observabilityApi.ts (Live cineplanet-api + fallback local)
    ├── context/            # BookingContext.tsx (estado global de compra + historial de trazas W3C)
    ├── components/
    │   ├── common/         # CineplanetLogo SVG, MovieCard con cinta diagonal Estreno/Pre-venta
    │   ├── layout/         # Header transparente→sólido, Footer #004A8C, FloatingWidgets
    │   ├── home/           # HeroCarousel, QuickFilterBar, MoviesSection (watermark + grid 2+3), SocioBanners
    │   └── booking/        # SeatMap 8×12 interactivo, DigitalTicket con QR y recibo de telemetría
    └── pages/              # Home, Películas, Detalle, Compra (4 pasos), Cines, Dulcería, Socio, Promociones, Observabilidad
```

## Ejecución Local (Modo Independiente · \$0.00 en Azure)

```bash
npm install
npm run dev
# Abrir http://127.0.0.1:5173
```

## Integración con `cineplanet-api` (Siguiente Paso)

Cuando el stack Docker (`cineplanet-api :8000`, `cineplanet-pagos :8001`, Prometheus, Grafana, Alertmanager y Azure Application Insights) esté encendido, las compras de `/compra` y las sondas de `/observabilidad` se enrutan automáticamente vía `/api/*` enviando el parámetro `complejo` (`CP-SanMiguel-Lima`, `CP-Miraflores-Lima`, `CP-Primavera-Lima`, `CP-Salaverry-Lima`, etc.).
