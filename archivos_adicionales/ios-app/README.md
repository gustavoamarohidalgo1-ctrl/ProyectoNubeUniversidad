# Cineplanet Perú — Réplica Nativa iOS (SwiftUI · Xcode · UTP Grupo 1)

Aplicación nativa **iPhone (SwiftUI + Swift 6 + `@Observable`)** inspirada con fidelidad visual 1:1 en la app oficial **Cineplanet Perú (`id523901218`, v4.9.5)** en Apple App Store Perú, diseñada como parte de la arquitectura de observabilidad cloud de **UTP — Servicios Cloud (Grupo 1)**.

> **Aviso Educativo:** Prototipo estrictamente académico. No tiene fines comerciales, no procesa tarjetas reales ni almacena datos personales reales.

## Arquitectura MVVM Modular (`CineplanetLima/`)

```text
ios-app/
├── CineplanetLima.xcodeproj        # Proyecto Xcode listo para abrir y ejecutar con ⌘R
└── CineplanetLima/
    ├── App/CineplanetLimaApp.swift # Entry point + inyección de CineplanetStore (@Observable)
    ├── Theme/CineplanetTheme.swift # Tokens oficiales Light Mode (#0B3B78, #D81B54, #F2F4F7)
    ├── Models/CinemaModels.swift   # Movie, CinemaComplex, Showtime, ComboItem, TicketPass, TelemetryRecord
    ├── Data/MockCatalog.swift      # Cartelera Nov 2026, 8 complejos de Lima y Dulcería Cineplanet
    ├── Services/ObservabilityClient.swift # Cliente HTTP hacia http://127.0.0.1:8000 + fallback local automático
    ├── State/CineplanetStore.swift # Estado global reactivo (butacas, carrito, Socio, QR, Mayi y trazas)
    ├── Components/                 # CineplanetHeader, ComboArtworkView, QRCodeView (CoreImage), SeatMapView, SocioCardView
    ├── Views/                      # MainTabView (5 tabs), Home, Películas, Cines, Dulcería, BookingFlow (4 pasos), SocioModal, Más, Mayi & Observabilidad
    └── Resources/                  # Info.plist (NSAllowsLocalNetworking = YES) + Assets.xcassets (AppIcon + 10 pósters)
```

## Cómo abrir y ejecutar en tu Mac

1. Abre `CineplanetLima.xcodeproj` en Xcode.
2. Selecciona un simulador de iPhone (ej. **iPhone 18 Pro**).
3. Presiona **⌘R** (Run).

## Integración en vivo con `cineplanet-api` (Prometheus, Grafana y Azure)

El Simulador de iOS comparte directamente `127.0.0.1` con macOS. Cuando tu stack Docker esté encendido (`docker compose up -d`), cada compra simulada desde el iPhone enviará peticiones reales a `http://127.0.0.1:8000` con la etiqueta del complejo (`CP-SanMiguel-Lima`, `CP-Miraflores-Lima`, `CP-Primavera-Lima`, `CP-Salaverry-Lima`, etc.) y `canal=ios-app`. Si la API no está disponible, opera de forma transparente en **Modo Simulación Local**.

Para probar una API propia, define `CINEPLANET_API_URL` con su URL HTTPS en las variables del esquema de ejecución de Xcode.
