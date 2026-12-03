package edu.utp.g1.cineplanetlima.model

import java.util.UUID

enum class MainTab(val label: String) {
    INICIO("Inicio"),
    PELICULAS("Películas"),
    CINES("Cines"),
    DULCERIA("Dulcería"),
    MAS("Más")
}

enum class MovieStatus(val label: String) {
    CARTELERA("En Cartelera"),
    PROXIMOS("Próximos Estrenos")
}

enum class MovieBadge(val label: String) {
    ESTRENO("Estreno"),
    PREVENTA("Pre-venta"),
    PROXIMO("Próximo")
}

enum class CinemaFormat(val label: String) {
    D2("2D"),
    D3("3D"),
    XTREME("XTREME"),
    PRIME("PRIME"),
    SCREENX("SCREENX"),
    INFINITY("INFINITY")
}

data class Movie(
    val id: String,
    val title: String,
    val subtitle: String,
    val status: MovieStatus,
    val badge: MovieBadge?,
    val releaseDate: String,
    val genre: String,
    val primaryGenre: String,
    val durationMin: Int,
    val rating: String,
    val director: String,
    val synopsis: String,
    val posterKey: String,
    val formats: List<CinemaFormat>,
    val languages: List<String>
)

data class HeroSlide(
    val id: String,
    val movieId: String,
    val title: String,
    val subtitle: String,
    val ctaLabel: String,
    val imageKey: String
)

data class CinemaComplex(
    val id: String,
    val name: String,
    val shortName: String,
    val city: String,
    val district: String,
    val address: String,
    val distanceKm: String,
    val telemetryCode: String,
    val formats: List<CinemaFormat>,
    val screens: Int
)

data class DateOption(
    val iso: String,
    val shortLabel: String,
    val fullLabel: String
)

data class Showtime(
    val id: String,
    val movieId: String,
    val cinemaId: String,
    val dateLabel: String,
    val dateISO: String,
    val time: String,
    val format: CinemaFormat,
    val language: String,
    val room: String,
    val basePrice: Double,
    val seatsAvailable: Int
)

enum class ComboCategory(val label: String) {
    COMBOS("Combos"),
    PRIME("Salas Prime"),
    CANCHITA("Canchita"),
    SNACKS("Snacks y Bebidas")
}

enum class ComboVisualStyle {
    COMBO1_BLUE,
    COMBO2_MAGENTA,
    COMBO3_GREEN,
    PRIME_HOT_DOG,
    POPCORN_BUCKET,
    NACHOS,
    SODA_CUP
}

enum class PopcornFlavor(val label: String) {
    MIXTA("Mixta"),
    DULCE("Dulce"),
    SALADA("Salada")
}

enum class DrinkFlavor(val label: String) {
    INCA_KOLA("Inca Kola"),
    PEPSI("Pepsi"),
    PEPSI_ZERO("Pepsi Zero"),
    SEVEN_UP("7Up"),
    CONCORDIA("Concordia")
}

data class ComboCustomization(
    val popcorn: PopcornFlavor = PopcornFlavor.MIXTA,
    val drink: DrinkFlavor = DrinkFlavor.INCA_KOLA
) {
    val summaryLabel: String get() = "${popcorn.label} · ${drink.label}"
}

data class ComboItem(
    val id: String,
    val name: String,
    val category: ComboCategory,
    val description: String,
    val price: Double,
    val socioPrice: Double,
    val badge: String? = null,
    val itemsIncluded: List<String> = emptyList(),
    val visual: ComboVisualStyle,
    val imageKey: String?,
    val customizablePopcorn: Boolean,
    val customizableDrink: Boolean
)

data class SocioReward(
    val id: String,
    val title: String,
    val subtitle: String,
    val pointsCost: Int,
    val discountSoles: Double,
    val badge: String
)

data class RedeemedVoucher(
    val id: String = UUID.randomUUID().toString(),
    val code: String,
    val title: String,
    val discountSoles: Double,
    val used: Boolean = false
)

enum class PaymentMethod(val label: String, val subtitle: String) {
    GOOGLE_PAY("Google Pay", "Pago rápido sin contacto"),
    YAPE("Yape", "Pago inmediato con tu celular"),
    PLIN("Plin", "Transferencia QR sin comisiones"),
    CARD("Tarjeta Crédito / Débito", "Visa / Mastercard ·••• 4242")
}

enum class LabScenario(
    val id: String,
    val endpoint: String,
    val title: String,
    val subtitle: String
) {
    NORMAL("normal", "/normal", "Compra Normal (SLO OK)", "HTTP 200 · < 250 ms"),
    LENTO("lento", "/lento", "Saturación Pagos (P2)", "HTTP 200 · ~2050 ms"),
    ERROR("error", "/error", "Error Interno 500 (Sev1)", "HTTP 500 · Alerta Sev1"),
    FALLO_FUNCIONAL("fallo-funcional", "/fallo-funcional", "Fallo Funcional (HTTP 200)", "HTTP 200 · Cobro sin QR / Rechazo")
}

enum class TelemetryStatus(val label: String) {
    OK("OK"),
    LENTO("LENTO"),
    ERROR_500("ERROR_500"),
    FALLO_FUNCIONAL("FALLO_FUNCIONAL")
}

enum class TelemetryMode(val label: String) {
    LIVE_API("Live API"),
    SIMULADO_LOCAL("Simulado")
}

data class TelemetryRecord(
    val id: String = UUID.randomUUID().toString(),
    val timestampMillis: Long = System.currentTimeMillis(),
    val endpoint: String,
    val scenario: LabScenario,
    val complexCode: String,
    val movieTitle: String,
    val seats: List<String>,
    val totalAmount: Double,
    val httpStatus: Int,
    val functionalStatus: TelemetryStatus,
    val latencyMs: Int,
    val traceId: String,
    val idempotencyKey: String,
    val mode: TelemetryMode,
    val detail: String
)

data class PurchasedComboLine(
    val id: String,
    val name: String,
    val quantity: Int,
    val subtotal: Double,
    val customizationNote: String?,
    val imageKey: String? = null
)

data class TicketPass(
    val id: String = UUID.randomUUID().toString(),
    val bookingCode: String,
    val dulceriaCode: String?,
    val movieTitle: String,
    val posterKey: String,
    val cinemaName: String,
    val complexCode: String,
    val room: String,
    val dateLabel: String,
    val time: String,
    val formatLabel: String,
    val seats: List<String>,
    val combos: List<PurchasedComboLine>,
    val totalAmount: Double,
    val paymentMethodLabel: String,
    val receiptType: String,
    val telemetry: TelemetryRecord
)

data class ChatMessage(
    val id: String = UUID.randomUUID().toString(),
    val isUser: Boolean,
    val text: String,
    val timestampMillis: Long = System.currentTimeMillis()
)
