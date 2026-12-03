# Cineplanet Lima — App Nativa Android (UTP Grupo 1 · TF3)

Réplica académica nativa en **Kotlin + Jetpack Compose + Material 3 (Edge-to-Edge)** inspirada en `Cineplanet Perú (com.cineplanet v5.2.1)` para demostración multicanal de observabilidad Cloud (`canal=android-app`).

## Requisitos y Stack
- **Android Studio 2026.2+** · **AGP 9.5.2** · **Gradle 9.6.0** · **Kotlin 2.2.10** · **Compose BOM 2026.02.01**
- **SDK:** `minSdk = 30` (Android 11+) · `compileSdk = 37` · `targetSdk = 37`
- **Permisos (Mínimo Privilegio OWASP MASVS / LPDP):** únicamente `INTERNET` y `ACCESS_NETWORK_STATE`, con `network_security_config.xml` restringido a loopback local (`10.0.2.2`, `127.0.0.1`, `localhost`).

## Pantallas y Flujos Implementados
1. **Inicio:** Carrusel full-bleed con `HD Trailer`, selector de sede Lima y tira rápida *En Cartelera*.
2. **Películas:** Sub-pestañas *En Cartelera* / *Próximos Estrenos*, filtros `Ciudad · Género · Fecha`, cuadrícula 2 columnas edge-to-edge y detalle con horarios por formato (`2D`, `3D`, `XTREME`, `PRIME`, `SCREENX`, `INFINITY`) y *Martes Loco* (`-35 %`).
3. **Cines:** Filtro por ciudad y formato, *Opción más Cercana*, favoritos (`♥`) y etiqueta de telemetría por sede (`CP-SanMiguel-Lima`, etc.).
4. **Dulcería:** Flujo independiente (2 pasos) e integrado en checkout (4 pasos), acordeones con badges carmesí, personalización de Canchita (`Mixta/Dulce/Salada`) y Bebida (`Inca Kola/Pepsi/Pepsi Zero/7Up/Concordia`).
5. **Checkout 4 Pasos + Google Wallet Dual QR:** Temporizador `05:00`, mapa de butacas con íconos dinámicos y *pinch-to-zoom*, canje **Yape Promo (`DEMO-YAPE26`)** + **2x1 Interbank**, pago simulado (**Google Pay**, **Yape On File**, **Tarjeta**) con `X-Idempotency-Key`, y pase digital con código QR real (ZXing) + W3C Trace ID.
6. **Socio Cineplanet, Mayi (Release 1) y Observabilidad Cloud:** Anillo de visitas 2026, tarjeta digital, canje de puntos, chat Mayi y consola SRE conectada a `http://10.0.2.2:8000` (`canal=android-app`) con respaldo automático en modo simulación local cuando Docker está pausado (`$0.00/día`).

## Ejecución Rápida
Abrir `android-app` en **Android Studio** y presionar **Run (`⌃R`)** sobre el emulador **Pixel 10 Pro**, o vía terminal:
```bash
export JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home"
./gradlew :app:assembleDebug
adb install -r app/build/outputs/apk/debug/app-debug.apk
adb shell am start -n edu.utp.g1.cineplanetlima/.MainActivity
```

Para compilar contra una API propia, pasa `-PcineplanetApiUrl=https://tu-dominio.example` a Gradle o define `cineplanetApiUrl` en tus propiedades de Gradle.
