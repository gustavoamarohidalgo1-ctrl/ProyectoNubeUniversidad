package edu.utp.g1.cineplanetlima.state

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import edu.utp.g1.cineplanetlima.data.MockCatalog
import edu.utp.g1.cineplanetlima.model.ChatMessage
import edu.utp.g1.cineplanetlima.model.CinemaComplex
import edu.utp.g1.cineplanetlima.model.ComboCustomization
import edu.utp.g1.cineplanetlima.model.DrinkFlavor
import edu.utp.g1.cineplanetlima.model.LabScenario
import edu.utp.g1.cineplanetlima.model.MainTab
import edu.utp.g1.cineplanetlima.model.Movie
import edu.utp.g1.cineplanetlima.model.PaymentMethod
import edu.utp.g1.cineplanetlima.model.PopcornFlavor
import edu.utp.g1.cineplanetlima.model.PurchasedComboLine
import edu.utp.g1.cineplanetlima.model.RedeemedVoucher
import edu.utp.g1.cineplanetlima.model.Showtime
import edu.utp.g1.cineplanetlima.model.SocioReward
import edu.utp.g1.cineplanetlima.model.TelemetryMode
import edu.utp.g1.cineplanetlima.model.TelemetryRecord
import edu.utp.g1.cineplanetlima.model.TelemetryStatus
import edu.utp.g1.cineplanetlima.model.TicketPass
import edu.utp.g1.cineplanetlima.service.ObservabilityClient
import kotlinx.coroutines.launch
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.random.Random

class CineplanetViewModel : ViewModel() {
    val client = ObservabilityClient()

    // Navigation & overlays
    var selectedTab by mutableStateOf(MainTab.INICIO)
    var showSocioModal by mutableStateOf(false)
    var showSearchSheet by mutableStateOf(false)
    var showMayiDialog by mutableStateOf(false)
    var showPromotionsScreen by mutableStateOf(false)
    var showObservabilityScreen by mutableStateOf(false)
    var showPassesScreen by mutableStateOf(false)
    var selectedMovieForDetail by mutableStateOf<Movie?>(null)
    var activeBookingMovie by mutableStateOf<Movie?>(null)
    var activeBookingShowtime by mutableStateOf<Showtime?>(null)
    var standaloneDulceriaPass by mutableStateOf<TicketPass?>(null)

    // Filters & favorites
    var selectedCity by mutableStateOf("Lima")
    var selectedGenre by mutableStateOf("Todos")
    var selectedDateIndex by mutableIntStateOf(0)
    var selectedCinema by mutableStateOf(MockCatalog.cinemas.first())
    val favoriteCinemaIds = mutableStateListOf("cp-san-miguel", "cp-miraflores")
    val favoriteMovieIds = mutableStateListOf("mov-amanecer")

    // Socio Cineplanet profile
    val socioFirstName = "Socio"
    val socioLastNamePaternal = "Demo"
    val socioLastNameMaternal = "Lima"
    val socioInitials = "SD"
    val socioDocument = "00000000"
    val socioEmail = "socio@example.com"
    val socioPhone = "000 000 000"
    var socioVisits2026 by mutableIntStateOf(2)
    var socioPoints by mutableIntStateOf(340)
    var isSocioDiscountActive by mutableStateOf(true)
    val redeemedVouchers = mutableStateListOf<RedeemedVoucher>()

    // Dulcería cart & flavor customizations
    val comboCart = mutableStateMapOf<String, Int>()
    val comboCustomizations = mutableStateMapOf<String, ComboCustomization>()

    // Active booking flow state
    val selectedSeats = mutableStateListOf<String>()
    var generalTickets by mutableIntStateOf(0)
    var socioTickets by mutableIntStateOf(0)
    var childTickets by mutableIntStateOf(0)
    var yapePromoApplied by mutableStateOf(false)
    var appliedPromoCode by mutableStateOf<String?>(null)
    var appliedPromoDiscount by mutableStateOf(0.0)
    var interbank2x1Applied by mutableStateOf(false)
    var appliedSocioVoucher by mutableStateOf<RedeemedVoucher?>(null)
    var selectedPaymentMethod by mutableStateOf(PaymentMethod.YAPE)
    var selectedReceiptType by mutableStateOf("Boleta Electrónica")

    // Cloud telemetry & order state
    var labScenario by mutableStateOf(LabScenario.NORMAL)
    var apiOnline by mutableStateOf(false)
    var isCheckingHealth by mutableStateOf(false)
    var isProcessingPayment by mutableStateOf(false)
    var lastErrorRecord by mutableStateOf<TelemetryRecord?>(null)
    var latestIssuedPass by mutableStateOf<TicketPass?>(null)
    val purchasedPasses = mutableStateListOf<TicketPass>()
    val telemetryHistory = mutableStateListOf<TelemetryRecord>()

    // Mayi Virtual Assistant
    val mayiMessages = mutableStateListOf(
        ChatMessage(
            isUser = false,
            text = "¡Hola! Soy Mayi, tu asesora virtual de Cineplanet Perú. Te ayudo con horarios en Lima, códigos Yape Promos (YAPE26), personalización de Canchita y Gaseosa, o tus beneficios Socio Cineplanet."
        )
    )

    init {
        refreshHealth()
    }

    val totalComboCount: Int get() = comboCart.values.sum()

    val combosTotal: Double
        get() = comboCart.entries.sumOf { (id, qty) ->
            val item = MockCatalog.combos.firstOrNull { it.id == id } ?: return@sumOf 0.0
            val unit = if (isSocioDiscountActive) item.socioPrice else item.price
            unit * qty
        }

    val purchasedComboLines: List<PurchasedComboLine>
        get() = MockCatalog.combos.mapNotNull { item ->
            val qty = comboCart[item.id] ?: 0
            if (qty <= 0) return@mapNotNull null
            val unit = if (isSocioDiscountActive) item.socioPrice else item.price
            val custom = customizationFor(item.id)
            val note = buildList {
                if (item.customizablePopcorn) add("Cancha ${custom.popcorn.label}")
                if (item.customizableDrink) add(custom.drink.label)
            }.takeIf { it.isNotEmpty() }?.joinToString(" · ")
            PurchasedComboLine(item.id, item.name, qty, unit * qty, note, item.imageKey)
        }

    val totalTicketsAssigned: Int get() = generalTickets + socioTickets + childTickets

    fun applyPromoCode(raw: String): Pair<Boolean, String> {
        return when (raw.trim().uppercase()) {
            "YAPE26", "DEMO-YAPE26" -> {
                yapePromoApplied = true
                appliedPromoCode = "YAPE26"
                appliedPromoDiscount = 12.0
                true to "¡Código YAPE26 validado! -S/ 12.00 aplicado a tus entradas."
            }
            "SOCIO20" -> {
                yapePromoApplied = true
                appliedPromoCode = "SOCIO20"
                appliedPromoDiscount = 10.0
                true to "¡Código SOCIO20 validado! -S/ 10.00 aplicado a tus entradas."
            }
            else -> {
                yapePromoApplied = false
                appliedPromoCode = null
                appliedPromoDiscount = 0.0
                false to "Código no válido. Prueba con YAPE26 o SOCIO20."
            }
        }
    }

    fun clearPromoCode() {
        yapePromoApplied = false
        appliedPromoCode = null
        appliedPromoDiscount = 0.0
    }

    val ticketsTotal: Double
        get() {
            val base = activeBookingShowtime?.basePrice ?: 23.0
            var raw = generalTickets * base + socioTickets * (base * 0.80) + childTickets * (base * 0.72)
            if (interbank2x1Applied && totalTicketsAssigned >= 2) raw -= base
            if (yapePromoApplied) raw -= min(raw, if (appliedPromoDiscount > 0.0) appliedPromoDiscount else 12.0)
            appliedSocioVoucher?.let { raw -= min(raw, it.discountSoles) }
            return max(0.0, (raw * 100.0).roundToInt() / 100.0)
        }

    val serviceFee: Double get() = totalTicketsAssigned * 1.50
    val bookingGrandTotal: Double get() = ((ticketsTotal + combosTotal + serviceFee) * 100.0).roundToInt() / 100.0
    val visitsNeededForPlata: Int get() = max(0, 16 - socioVisits2026)
    val socioProgressFraction: Float get() = min(1f, socioVisits2026 / 16f)

    fun toggleFavoriteCinema(cinemaId: String) {
        if (cinemaId in favoriteCinemaIds) favoriteCinemaIds.remove(cinemaId) else favoriteCinemaIds.add(cinemaId)
    }

    fun toggleFavoriteMovie(movieId: String) {
        if (movieId in favoriteMovieIds) favoriteMovieIds.remove(movieId) else favoriteMovieIds.add(movieId)
    }

    fun customizationFor(comboId: String): ComboCustomization =
        comboCustomizations[comboId] ?: ComboCustomization()

    fun setCustomization(comboId: String, popcorn: PopcornFlavor, drink: DrinkFlavor) {
        comboCustomizations[comboId] = ComboCustomization(popcorn, drink)
    }

    fun updateCombo(comboId: String, delta: Int) {
        val next = ((comboCart[comboId] ?: 0) + delta).coerceIn(0, 8)
        if (next == 0) comboCart.remove(comboId) else comboCart[comboId] = next
    }

    fun quantityFor(comboId: String): Int = comboCart[comboId] ?: 0

    fun redeemReward(reward: SocioReward): RedeemedVoucher? {
        if (socioPoints < reward.pointsCost) return null
        socioPoints -= reward.pointsCost
        val voucher = RedeemedVoucher(
            code = "SOCIO-${Random.nextInt(100, 999)}",
            title = reward.title,
            discountSoles = reward.discountSoles
        )
        redeemedVouchers.add(0, voucher)
        return voucher
    }

    fun startBooking(movie: Movie, cinema: CinemaComplex, showtime: Showtime) {
        selectedCinema = cinema
        activeBookingMovie = movie
        activeBookingShowtime = showtime
        selectedSeats.clear()
        generalTickets = 0
        socioTickets = 0
        childTickets = 0
        yapePromoApplied = false
        appliedPromoCode = null
        appliedPromoDiscount = 0.0
        interbank2x1Applied = false
        appliedSocioVoucher = null
        lastErrorRecord = null
        latestIssuedPass = null
    }

    fun closeBooking() {
        activeBookingMovie = null
        activeBookingShowtime = null
        lastErrorRecord = null
        latestIssuedPass = null
    }

    fun toggleSeat(seatId: String) {
        if (seatId in selectedSeats) {
            selectedSeats.remove(seatId)
        } else if (selectedSeats.size < 8) {
            selectedSeats.add(seatId)
        }
        generalTickets = selectedSeats.size
        socioTickets = 0
        childTickets = 0
    }

    fun refreshHealth() {
        viewModelScope.launch {
            isCheckingHealth = true
            apiOnline = client.checkHealth()
            isCheckingHealth = false
        }
    }

    fun confirmPurchase(onResult: (Boolean) -> Unit = {}) {
        val movie = activeBookingMovie ?: return
        val showtime = activeBookingShowtime ?: return
        if (isProcessingPayment) return

        viewModelScope.launch {
            isProcessingPayment = true
            lastErrorRecord = null

            val record = client.executePurchase(
                scenario = labScenario,
                complexCode = selectedCinema.telemetryCode,
                movieTitle = movie.title,
                seats = selectedSeats.toList(),
                totalAmount = bookingGrandTotal
            )
            apiOnline = record.mode == TelemetryMode.LIVE_API
            telemetryHistory.add(0, record)
            isProcessingPayment = false

            if (record.functionalStatus == TelemetryStatus.ERROR_500 ||
                record.functionalStatus == TelemetryStatus.FALLO_FUNCIONAL
            ) {
                lastErrorRecord = record
                latestIssuedPass = null
                onResult(false)
                return@launch
            }

            val prefix = selectedCinema.shortName.take(3).uppercase()
            val bookingCode = "CP-$prefix-${Random.nextInt(100000, 999999)}"
            val lines = purchasedComboLines
            val dulCode = if (lines.isEmpty()) null else "DUL-$prefix-${Random.nextInt(100000, 999999)}"

            appliedSocioVoucher?.let { used ->
                val idx = redeemedVouchers.indexOfFirst { it.id == used.id }
                if (idx >= 0) redeemedVouchers[idx] = redeemedVouchers[idx].copy(used = true)
            }

            val pass = TicketPass(
                bookingCode = bookingCode,
                dulceriaCode = dulCode,
                movieTitle = movie.title,
                posterKey = movie.posterKey,
                cinemaName = selectedCinema.name,
                complexCode = selectedCinema.telemetryCode,
                room = showtime.room,
                dateLabel = showtime.dateLabel,
                time = showtime.time,
                formatLabel = "${showtime.format.label} · ${showtime.language}",
                seats = selectedSeats.toList(),
                combos = lines,
                totalAmount = bookingGrandTotal,
                paymentMethodLabel = selectedPaymentMethod.label,
                receiptType = selectedReceiptType,
                telemetry = record
            )
            latestIssuedPass = pass
            purchasedPasses.add(0, pass)
            socioVisits2026 += 1
            socioPoints += (bookingGrandTotal * 2).roundToInt()
            comboCart.clear()
            onResult(true)
        }
    }

    fun confirmStandaloneDulceriaOrder() {
        if (totalComboCount <= 0 || isProcessingPayment) return
        viewModelScope.launch {
            isProcessingPayment = true
            lastErrorRecord = null
            val total = combosTotal
            val lines = purchasedComboLines
            val record = client.executePurchase(
                scenario = labScenario,
                complexCode = selectedCinema.telemetryCode,
                movieTitle = "Dulcería Express ($totalComboCount ítems)",
                seats = listOf("RETIRO-EXPRESS"),
                totalAmount = total
            )
            apiOnline = record.mode == TelemetryMode.LIVE_API
            telemetryHistory.add(0, record)
            isProcessingPayment = false

            if (record.functionalStatus == TelemetryStatus.ERROR_500 ||
                record.functionalStatus == TelemetryStatus.FALLO_FUNCIONAL
            ) {
                lastErrorRecord = record
                return@launch
            }

            val code = "DUL-${selectedCinema.shortName.take(3).uppercase()}-${Random.nextInt(100000, 999999)}"
            val pass = TicketPass(
                bookingCode = code,
                dulceriaCode = code,
                movieTitle = "Pedido Dulcería Express",
                posterKey = lines.firstOrNull()?.imageKey ?: "dulceria_combo_2",
                cinemaName = selectedCinema.name,
                complexCode = selectedCinema.telemetryCode,
                room = "Módulo Retiro Express",
                dateLabel = "Hoy",
                time = "Retiro Inmediato",
                formatLabel = "DULCERÍA",
                seats = listOf("EXPRESS"),
                combos = lines,
                totalAmount = total,
                paymentMethodLabel = selectedPaymentMethod.label,
                receiptType = selectedReceiptType,
                telemetry = record
            )
            purchasedPasses.add(0, pass)
            standaloneDulceriaPass = pass
            socioPoints += (total * 2).roundToInt()
            comboCart.clear()
        }
    }

    fun runQuickProbe(scenario: LabScenario) {
        viewModelScope.launch {
            val record = client.executePurchase(
                scenario = scenario,
                complexCode = selectedCinema.telemetryCode,
                movieTitle = "Sonda SRE Android (${selectedCinema.shortName})",
                seats = listOf("E5", "E6"),
                totalAmount = 49.00
            )
            apiOnline = record.mode == TelemetryMode.LIVE_API
            telemetryHistory.add(0, record)
        }
    }

    fun clearTelemetry() {
        telemetryHistory.clear()
    }

    fun sendMayiMessage(text: String) {
        val trimmed = text.trim()
        if (trimmed.isEmpty()) return
        mayiMessages.add(ChatMessage(isUser = true, text = trimmed))

        val lower = trimmed.lowercase()
        val reply = when {
            "yape" in lower || "codigo" in lower || "código" in lower || "promo" in lower ->
                "En el Paso 2 (Entradas) ingresa YAPE26 (S/ 12.00 dscto) o SOCIO20 (S/ 10.00 dscto), o activa 2×1 Interbank si llevas 2 o más butacas."
            "cancha" in lower || "sabor" in lower || "dulce" in lower || "gaseosa" in lower ->
                "En Dulcería toca el chip de sabor en cualquier combo para elegir Canchita (Mixta, Dulce o Salada) y Bebida (Inca Kola, Pepsi, Pepsi Zero, 7Up o Concordia)."
            "google pay" in lower || "pago" in lower || "cobro" in lower ->
                "Puedes pagar con Google Pay, Yape, Plin o Tarjeta Crédito/Débito con protección contra cobros duplicados y confirmación inmediata de tus códigos QR."
            "socio" in lower || "puntos" in lower || "visitas" in lower ->
                "Tienes $socioVisits2026 visitas en 2026 y $socioPoints puntos. Toca tu avatar arriba a la derecha para abrir Socio Cineplanet y canjear beneficios online."
            "nube" in lower || "azure" in lower || "prometheus" in lower || "api" in lower || "estado" in lower ->
                if (apiOnline) {
                    "El servicio de compras Cineplanet está conectado en vivo con Azure Cloud para el complejo ${selectedCinema.name}."
                } else {
                    "Puedes consultar la conectividad y el estado del servicio desde Más → Estado del servicio."
                }
            else ->
                "Entendido. Explora horarios por formato (2D, XTREME, INFINITY, PRIME), marca tus cines favoritos con ♥ o revisa tus pases QR estilo Google Wallet en Más → Mis Compras."
        }
        mayiMessages.add(ChatMessage(isUser = false, text = reply))
    }
}
