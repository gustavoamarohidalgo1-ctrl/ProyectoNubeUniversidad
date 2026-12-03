# Cineplanet Lima · Observabilidad de la compra de entradas

Proyecto de **Servicios Cloud** del Grupo 1 de la Universidad Tecnológica del Perú. El piloto simula la compra de entradas en ocho complejos de Lima Metropolitana desde un portal web y dos aplicaciones nativas. La pregunta que guía el proyecto es sencilla: **si la API responde HTTP 200, ¿cómo sabemos que el cliente recibió la confirmación de su entrada?**

![Portal del piloto con la cartelera y los filtros de búsqueda](docs/galeria/portal-web.png)

## De la butaca a la confirmación

El cliente elige una función y sus butacas. La API de compras llama al simulador de pagos y registra el resultado del intento. Tres señales permiten reconstruir qué ocurrió: el estado HTTP, la latencia de la operación y el resultado funcional de la compra. El identificador de traza permite seguir la llamada entre la API y pagos cuando se habilita la telemetría distribuida.

| Escenario reproducible | Qué observa el operador |
| --- | --- |
| `/normal` | La API devuelve HTTP 200 y registra la compra como confirmada. |
| `/lento` | El simulador introduce dos segundos de demora en pagos. La compra se confirma y aumenta la latencia. |
| `/error` | La dependencia falla y la API devuelve HTTP 500. |
| `/fallo-funcional` | La API devuelve HTTP 200 y el cuerpo indica `compra_confirmada: false`. El contador de resultados funcionales permite detectar el fallo. |

## Capturas de la demostración

Estas imágenes provienen de la sustentación del equipo. Muestran compras simuladas y las métricas del laboratorio en el momento de la captura.

| Centro de monitoreo | Tablero ejecutivo de Grafana |
| --- | --- |
| [![Vista del centro de monitoreo con compras por canal](docs/galeria/centro-monitoreo.png)](docs/galeria/centro-monitoreo.png) | [![Grafana con el percentil 95 y los dos servicios supervisados](docs/galeria/grafana-ejecutivo.png)](docs/galeria/grafana-ejecutivo.png) |
| El operador consulta la actividad de web, iOS y Android por complejo. | En esta muestra el P95 fue de **205 ms** y los dos servicios supervisados figuraban activos. |

| Selección de butacas en iOS | Funciones en Android |
| --- | --- |
| <a href="docs/galeria/butacas-ios.png"><img src="docs/galeria/butacas-ios.png" alt="Selección de las butacas D6 y D7 desde el iPhone" width="230"></a> | <a href="docs/galeria/funciones-android.png"><img src="docs/galeria/funciones-android.png" alt="Selector de funciones por fecha y sede en Android" width="230"></a> |

El portal web también permite elegir los asientos sobre el plano de la sala. [Ver la captura de la selección de butacas en web](docs/galeria/butacas-web.png).

## Arquitectura del piloto

- **Canales de compra.** El portal React y los clientes nativos SwiftUI y Jetpack Compose comparten la API de compras. Dos servicios FastAPI implementan el recorrido de compra y la autorización simulada del pago. [API](archivos_adicionales/api) · [Pagos](archivos_adicionales/pagos) · [Web](archivos_adicionales/frontend) · [iOS](archivos_adicionales/ios-app) · [Android](archivos_adicionales/android-app)
- **Métricas y alertas.** Prometheus recoge métricas de la aplicación, del host Linux y de los contenedores. Grafana las presenta en los tableros ejecutivo y técnico. Alertmanager agrupa alertas y el servicio de correo las entrega mediante Azure Communication Services cuando se configura la integración. [Monitoreo](archivos_adicionales/monitoring) · [Centro de monitoreo](archivos_adicionales/monitoring-web)
- **Trazas y nube.** El piloto se desplegó con Docker Compose en una máquina virtual Linux de Azure. OpenTelemetry y Application Insights permiten relacionar solicitudes y dependencias. El repositorio incluye infraestructura en Bicep, consultas KQL y un libro de Azure Monitor. [Infraestructura y consultas](archivos_adicionales/azure) · [Diagramas](archivos_adicionales/diagramas)

<details>
<summary>Ver el diagrama del despliegue en Azure</summary>

![Diagrama del piloto con los tres canales de compra, los contenedores y los servicios en Azure](archivos_adicionales/diagramas/exports_png_300dpi/arquitectura_monitoreo_cloud.png)

</details>

## Ejecutar la demostración local

Se necesita Docker Engine con Docker Compose. El conjunto completo incluye recolectores de métricas del host Linux. El correo, la exportación a Azure y el asistente de IA utilizan las credenciales propias de quien active esas integraciones.

1. Entrar en `archivos_adicionales` y copiar `.env.example` como `.env`.
2. Abrir `.env` y definir una contraseña propia en `GF_SECURITY_ADMIN_PASSWORD`.
3. Iniciar el entorno y comparar los dos escenarios siguientes desde esa carpeta.

```bash
docker compose up -d --build
docker compose ps
curl -sS 'http://localhost:8000/normal?canal=web'
curl -sS 'http://localhost:8000/fallo-funcional?canal=web'
```

Abrir el portal en `http://localhost:8080`, el centro de monitoreo en `http://localhost:3001` y Grafana en `http://localhost:3000`. Los dos ejemplos devuelven HTTP 200. El campo `resultado_funcional` permite distinguir la compra confirmada del fallo de confirmación. Para detener los servicios y conservar sus volúmenes, ejecutar `docker compose down`.

## Material de la sustentación

Para seguir la exposición, la presentación final reúne 25 diapositivas y el guion dedica una página a cada una. [Presentación final](docs/academico/presentacion-sustentacion.pptx) · [Guion técnico](docs/academico/guion-sustentacion.pdf)

El informe desarrolla el alcance, la arquitectura y las pruebas del piloto. [Leer el informe en PDF](docs/academico/informe.pdf) · [Informe editable](docs/academico/G1_TF3.docx) · [Guía del proyecto](docs/academico/Guia_Completa_Proyecto_Cineplanet_Lima.pdf) · [Material académico completo](docs/academico) · [Guía técnica de instalación](archivos_adicionales/README.md)

La [primera presentación del curso](docs/academico/G1_TF3.pptx) conserva el diseño inicial de siete contenedores. La guía y el archivo Compose documentan la ampliación a once.

Trabajo académico de Gustavo Amaro Hidalgo, Sebastian Omar Baltazar Sinarahua, Piero Aron Berrocal Mere, Alexis Jean Pierre Bravo Alan y Stephano Uriel Valentino Correa Fernandez. Las compras, pagos e indicadores que se ven aquí pertenecen al laboratorio universitario.
