package edu.utp.g1.cineplanetlima.service

import android.util.Log
import edu.utp.g1.cineplanetlima.BuildConfig
import edu.utp.g1.cineplanetlima.model.LabScenario
import edu.utp.g1.cineplanetlima.model.TelemetryMode
import edu.utp.g1.cineplanetlima.model.TelemetryRecord
import edu.utp.g1.cineplanetlima.model.TelemetryStatus
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import java.security.SecureRandom
import java.util.Locale
import java.util.UUID

/**
 * Cliente desacoplado de observabilidad para Android (canal=android-app).
 * - Soporta tanto puente loopback vía `adb reverse tcp:8000 tcp:8000` (http://127.0.0.1:8000,
 *   compatible con Android 17 API 37 Local Network Protection y teléfonos físicos USB)
 *   como el puente clásico de emulador (http://10.0.2.2:8000).
 * - Incluye X-Idempotency-Key para prevenir cobros duplicados.
 * - Si Docker está pausado ($0.00/día en Azure), conmuta limpiamente a simulación local.
 */
class ObservabilityClient(
    private val candidateUrls: List<String> = listOf(
        BuildConfig.CINEPLANET_API_URL,
        "http://127.0.0.1:8000",
        "http://10.0.2.2:8000"
    ).filter { it.isNotBlank() }.distinct()
) {
    private val rng = SecureRandom()

    @Volatile
    var activeBaseUrl: String = candidateUrls.first()
        private set

    val baseUrl: String get() = activeBaseUrl

    suspend fun checkHealth(): Boolean = withContext(Dispatchers.IO) {
        for (url in orderedCandidates()) {
            try {
                val conn = (URL("$url/health").openConnection() as HttpURLConnection).apply {
                    requestMethod = "GET"
                    connectTimeout = 2500
                    readTimeout = 2500
                    setRequestProperty("Accept", "application/json")
                    setRequestProperty("User-Agent", "Cineplanet-Android-UTP/5.2.1")
                }
                val code = conn.responseCode
                conn.disconnect()
                if (code in 200..299) {
                    activeBaseUrl = url
                    Log.i("ObservabilityClient", "Health OK on $url (HTTP $code)")
                    return@withContext true
                }
            } catch (e: Exception) {
                Log.w("ObservabilityClient", "Health failed on $url: ${e.javaClass.simpleName}: ${e.message}")
            }
        }
        false
    }

    suspend fun executePurchase(
        scenario: LabScenario,
        complexCode: String,
        movieTitle: String,
        seats: List<String>,
        totalAmount: Double,
        idempotencyKey: String = "IDEMP-${UUID.randomUUID().toString().take(8).uppercase()}"
    ): TelemetryRecord = withContext(Dispatchers.IO) {
        val enc = { s: String -> URLEncoder.encode(s, "UTF-8") }
        val query = buildString {
            append("?complejo=").append(enc(complexCode))
            append("&pelicula=").append(enc(movieTitle))
            append("&butacas=").append(enc(seats.joinToString(",")))
            append("&monto=").append(String.format(Locale.US, "%.2f", totalAmount))
            append("&canal=android-app")
        }

        for (url in orderedCandidates()) {
            val startedNs = System.nanoTime()
            try {
                val conn = (URL("$url${scenario.endpoint}$query").openConnection() as HttpURLConnection).apply {
                    requestMethod = "GET"
                    connectTimeout = 2500
                    readTimeout = if (scenario == LabScenario.LENTO) 8500 else 4500
                    setRequestProperty("Accept", "application/json")
                    setRequestProperty("User-Agent", "Cineplanet-Android-UTP/5.2.1")
                    setRequestProperty("X-Idempotency-Key", idempotencyKey)
                }

                val httpCode = conn.responseCode
                val stream = if (httpCode in 200..399) conn.inputStream else conn.errorStream
                val rawBody = stream?.bufferedReader()?.use { it.readText() }.orEmpty()
                val headerTrace = conn.getHeaderField("x-trace-id")
                conn.disconnect()

                activeBaseUrl = url
                val elapsedMs = ((System.nanoTime() - startedNs) / 1_000_000L).toInt().coerceAtLeast(1)
                val json = runCatching { JSONObject(rawBody) }.getOrNull()
                val nestedDetail = json?.optJSONObject("detail")

                val traceId = json?.optString("trace_id")?.takeIf { it.isNotBlank() }
                    ?: nestedDetail?.optString("trace_id")?.takeIf { it.isNotBlank() }
                    ?: headerTrace?.takeIf { it.isNotBlank() }
                    ?: generateW3CTraceId()

                val funcStatus = when {
                    httpCode >= 500 -> TelemetryStatus.ERROR_500
                    scenario == LabScenario.FALLO_FUNCIONAL ||
                        json?.optString("resultado_funcional") == "fallo_confirmacion" ||
                        (json?.has("compra_confirmada") == true && !json.optBoolean("compra_confirmada", true)) ->
                        TelemetryStatus.FALLO_FUNCIONAL
                    elapsedMs >= 1500 || scenario == LabScenario.LENTO ||
                        json?.optString("resultado_funcional") == "confirmada_lenta" ->
                        TelemetryStatus.LENTO
                    else -> TelemetryStatus.OK
                }

                val detail = json?.optString("mensaje")?.takeIf { it.isNotBlank() }
                    ?: nestedDetail?.optString("mensaje")?.takeIf { it.isNotBlank() }
                    ?: json?.optString("motivo")?.takeIf { it.isNotBlank() }?.let { "Fallo funcional: $it" }
                    ?: "Respuesta en vivo desde cineplanet-api (HTTP $httpCode en $elapsedMs ms · canal=android-app)."

                return@withContext TelemetryRecord(
                    endpoint = scenario.endpoint,
                    scenario = scenario,
                    complexCode = complexCode,
                    movieTitle = movieTitle,
                    seats = seats,
                    totalAmount = totalAmount,
                    httpStatus = httpCode,
                    functionalStatus = funcStatus,
                    latencyMs = elapsedMs,
                    traceId = traceId,
                    idempotencyKey = idempotencyKey,
                    mode = TelemetryMode.LIVE_API,
                    detail = detail
                )
            } catch (e: Exception) {
                Log.w("ObservabilityClient", "executePurchase failed on $url: ${e.javaClass.simpleName}: ${e.message}")
            }
        }

        simulateLocally(scenario, complexCode, movieTitle, seats, totalAmount, idempotencyKey)
    }

    private fun orderedCandidates(): List<String> =
        listOf(activeBaseUrl) + candidateUrls.filter { it != activeBaseUrl }

    private suspend fun simulateLocally(
        scenario: LabScenario,
        complexCode: String,
        movieTitle: String,
        seats: List<String>,
        totalAmount: Double,
        idempotencyKey: String
    ): TelemetryRecord {
        val delayMs = when (scenario) {
            LabScenario.NORMAL -> 110 + rng.nextInt(85)
            LabScenario.LENTO -> 2015 + rng.nextInt(150)
            LabScenario.ERROR -> 145 + rng.nextInt(75)
            LabScenario.FALLO_FUNCIONAL -> 130 + rng.nextInt(75)
        }
        delay(delayMs.toLong())
        val traceId = generateW3CTraceId()

        return when (scenario) {
            LabScenario.NORMAL -> TelemetryRecord(
                endpoint = "/normal",
                scenario = scenario,
                complexCode = complexCode,
                movieTitle = movieTitle,
                seats = seats,
                totalAmount = totalAmount,
                httpStatus = 200,
                functionalStatus = TelemetryStatus.OK,
                latencyMs = delayMs,
                traceId = traceId,
                idempotencyKey = idempotencyKey,
                mode = TelemetryMode.SIMULADO_LOCAL,
                detail = "Compra Android aprobada dentro del SLO (p95 < 1500 ms · idempotencia protegida). Conecta Docker para envío Live."
            )
            LabScenario.LENTO -> TelemetryRecord(
                endpoint = "/lento",
                scenario = scenario,
                complexCode = complexCode,
                movieTitle = movieTitle,
                seats = seats,
                totalAmount = totalAmount,
                httpStatus = 200,
                functionalStatus = TelemetryStatus.LENTO,
                latencyMs = delayMs,
                traceId = traceId,
                idempotencyKey = idempotencyKey,
                mode = TelemetryMode.SIMULADO_LOCAL,
                detail = "Degradación en cineplanet-pagos (> 1500 ms · dispara alerta P2 Saturación en Prometheus/Azure)."
            )
            LabScenario.ERROR -> TelemetryRecord(
                endpoint = "/error",
                scenario = scenario,
                complexCode = complexCode,
                movieTitle = movieTitle,
                seats = seats,
                totalAmount = totalAmount,
                httpStatus = 500,
                functionalStatus = TelemetryStatus.ERROR_500,
                latencyMs = delayMs,
                traceId = traceId,
                idempotencyKey = idempotencyKey,
                mode = TelemetryMode.SIMULADO_LOCAL,
                detail = "HTTP 500 controlado en pasarela Android (dispara alerta Sev1 + liberación compensatoria de butacas)."
            )
            LabScenario.FALLO_FUNCIONAL -> TelemetryRecord(
                endpoint = "/fallo-funcional",
                scenario = scenario,
                complexCode = complexCode,
                movieTitle = movieTitle,
                seats = seats,
                totalAmount = totalAmount,
                httpStatus = 200,
                functionalStatus = TelemetryStatus.FALLO_FUNCIONAL,
                latencyMs = delayMs,
                traceId = traceId,
                idempotencyKey = idempotencyKey,
                mode = TelemetryMode.SIMULADO_LOCAL,
                detail = "HTTP 200 con fallo funcional PAGO_RECHAZADO_ASIENTO_OCUPADO (invisible para alertas 5xx; capturado por KPI negocio)."
            )
        }
    }

    private fun generateW3CTraceId(): String {
        val bytes = ByteArray(16)
        rng.nextBytes(bytes)
        return bytes.joinToString("") { "%02x".format(it) }
    }
}
