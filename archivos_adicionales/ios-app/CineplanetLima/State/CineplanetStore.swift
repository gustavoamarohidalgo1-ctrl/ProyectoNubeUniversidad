import Foundation
import Observation

@MainActor
@Observable
final class CineplanetStore {
    // Navigation & global overlays
    var selectedTab: MainTab = ProcessInfo.processInfo.environment["CP_INITIAL_TAB"] == "cines" ? .cines : .inicio
    var showSocioModal: Bool = false
    var showSearchSheet: Bool = false

    // Filters & Favorites
    var selectedCity: String = "Lima"
    var selectedGenre: String = "Todos"
    var selectedDateIndex: Int = 0
    var selectedCinema: CinemaComplex = MockCatalog.cinemas[0]
    var favoriteCinemaIds: Set<String> = ["cp-san-miguel", "cp-miraflores"]
    var favoriteMovieIds: Set<String> = ["mov-amanecer"]

    // Socio Cineplanet profile
    var socioFirstName: String = "Socio"
    var socioLastNamePaternal: String = "Demo"
    var socioLastNameMaternal: String = "Lima"
    var socioDocument: String = "00000000"
    var socioEmail: String = "socio@example.com"
    var socioPhone: String = "000 000 000"
    var socioVisits2026: Int = 2
    var socioPoints: Int = 340
    var isSocioDiscountActive: Bool = true
    var redeemedVouchers: [RedeemedVoucher] = []

    // Dulcería Cart + Flavor Customizations (Canchita Dulce/Salada/Mixta + Gaseosa)
    var comboCart: [String: Int] = [:]
    var comboCustomizations: [String: ComboCustomization] = [:]

    // Active Booking Flow
    var activeBookingMovie: Movie?
    var activeBookingShowtime: Showtime?
    var selectedSeats: [String] = []
    var generalTickets: Int = 0
    var socioTickets: Int = 0
    var childTickets: Int = 0
    var yapePromoApplied: Bool = false
    var appliedPromoCode: String? = nil
    var appliedPromoDiscount: Double = 0.0
    var interbank2x1Applied: Bool = false
    var appliedSocioVoucher: RedeemedVoucher?
    var selectedReceiptType: String = "Boleta Electrónica"

    // Cloud Telemetry & Order State
    var labScenario: LabScenario = .normal
    var apiOnline: Bool = false
    var isCheckingHealth: Bool = false
    var isProcessingPayment: Bool = false
    var lastErrorRecord: TelemetryRecord?
    var latestIssuedPass: TicketPass?
    var purchasedPasses: [TicketPass] = []
    var telemetryHistory: [TelemetryRecord] = []

    // Mayi Virtual Assistant chat
    var mayiMessages: [ChatMessage] = [
        ChatMessage(
            id: UUID(),
            isUser: false,
            text: "¡Hola! Soy Mayi, tu asesora virtual de Cineplanet Perú. Te ayudo con horarios en Lima, códigos Yape Promos (YAPE26), personalización de Canchita y Gaseosa, o tus beneficios Socio Cineplanet.",
            timestamp: Date()
        )
    ]

    private let client = ObservabilityClient()

    init() {
        Task {
            await refreshHealth()
        }
    }

    // MARK: - Favorites
    func toggleFavoriteCinema(_ cinemaId: String) {
        if favoriteCinemaIds.contains(cinemaId) {
            favoriteCinemaIds.remove(cinemaId)
        } else {
            favoriteCinemaIds.insert(cinemaId)
        }
    }

    func toggleFavoriteMovie(_ movieId: String) {
        if favoriteMovieIds.contains(movieId) {
            favoriteMovieIds.remove(movieId)
        } else {
            favoriteMovieIds.insert(movieId)
        }
    }

    // MARK: - Socio Rewards Redemption
    func redeemReward(_ reward: SocioReward) -> RedeemedVoucher? {
        guard socioPoints >= reward.pointsCost else { return nil }
        socioPoints -= reward.pointsCost
        let suffix = Int.random(in: 100...999)
        let voucher = RedeemedVoucher(
            id: UUID(),
            code: "SOCIO-\(suffix)",
            title: reward.title,
            discountSoles: reward.discountSoles,
            redeemedAt: Date(),
            used: false
        )
        redeemedVouchers.insert(voucher, at: 0)
        return voucher
    }

    // MARK: - Dulcería Customization
    func customization(for comboId: String) -> ComboCustomization {
        comboCustomizations[comboId] ?? ComboCustomization()
    }

    func setCustomization(for comboId: String, popcorn: PopcornFlavor, drink: DrinkFlavor) {
        comboCustomizations[comboId] = ComboCustomization(popcorn: popcorn, drink: drink)
    }

    // MARK: - Derived Totals
    var totalComboCount: Int {
        comboCart.values.reduce(0, +)
    }

    var combosTotal: Double {
        comboCart.reduce(0.0) { acc, pair in
            guard let item = MockCatalog.combos.first(where: { $0.id == pair.key }) else { return acc }
            let unit = isSocioDiscountActive ? item.socioPrice : item.price
            return acc + unit * Double(pair.value)
        }
    }

    var purchasedComboLines: [PurchasedComboLine] {
        MockCatalog.combos.compactMap { item in
            guard let qty = comboCart[item.id], qty > 0 else { return nil }
            let unit = isSocioDiscountActive ? item.socioPrice : item.price
            let custom = customization(for: item.id)
            var noteParts: [String] = []
            if item.customizablePopcorn { noteParts.append("Cancha \(custom.popcorn.rawValue)") }
            if item.customizableDrink { noteParts.append(custom.drink.rawValue) }
            let note = noteParts.isEmpty ? nil : noteParts.joined(separator: " · ")
            return PurchasedComboLine(
                id: item.id,
                name: item.name,
                quantity: qty,
                subtotal: unit * Double(qty),
                customizationNote: note,
                imageAsset: item.imageAsset
            )
        }
    }

    var totalTicketsAssigned: Int {
        generalTickets + socioTickets + childTickets
    }

    func applyPromoCode(_ raw: String) -> (ok: Bool, message: String) {
        let code = raw.trimmingCharacters(in: .whitespacesAndNewlines).uppercased()
        switch code {
        case "YAPE26", "DEMO-YAPE26":
            yapePromoApplied = true
            appliedPromoCode = "YAPE26"
            appliedPromoDiscount = 12.0
            return (true, "¡Código YAPE26 validado! -S/ 12.00 aplicado a tus entradas.")
        case "SOCIO20":
            yapePromoApplied = true
            appliedPromoCode = "SOCIO20"
            appliedPromoDiscount = 10.0
            return (true, "¡Código SOCIO20 validado! -S/ 10.00 aplicado a tus entradas.")
        default:
            yapePromoApplied = false
            appliedPromoCode = nil
            appliedPromoDiscount = 0.0
            return (false, "Código no válido. Prueba con YAPE26 o SOCIO20.")
        }
    }

    func clearPromoCode() {
        yapePromoApplied = false
        appliedPromoCode = nil
        appliedPromoDiscount = 0.0
    }

    var ticketsTotal: Double {
        let base = activeBookingShowtime?.basePrice ?? 23.0
        var raw = Double(generalTickets) * base
            + Double(socioTickets) * (base * 0.80)
            + Double(childTickets) * (base * 0.72)

        if interbank2x1Applied && totalTicketsAssigned >= 2 {
            raw -= base
        }
        if yapePromoApplied {
            raw -= min(raw, appliedPromoDiscount > 0 ? appliedPromoDiscount : 12.0)
        }
        if let voucher = appliedSocioVoucher {
            raw -= min(raw, voucher.discountSoles)
        }
        return max(0, (raw * 100).rounded() / 100)
    }

    var serviceFee: Double {
        Double(totalTicketsAssigned) * 1.50
    }

    var bookingGrandTotal: Double {
        ((ticketsTotal + combosTotal + serviceFee) * 100).rounded() / 100
    }

    var visitsNeededForPlata: Int {
        max(0, 16 - socioVisits2026)
    }

    var socioProgressFraction: Double {
        min(1.0, Double(socioVisits2026) / 16.0)
    }

    // MARK: - Cart & Booking Actions
    func updateCombo(_ comboId: String, delta: Int) {
        let next = max(0, min(8, (comboCart[comboId] ?? 0) + delta))
        if next == 0 {
            comboCart.removeValue(forKey: comboId)
        } else {
            comboCart[comboId] = next
        }
    }

    func quantity(for comboId: String) -> Int {
        comboCart[comboId] ?? 0
    }

    func startBooking(movie: Movie, cinema: CinemaComplex, showtime: Showtime) {
        selectedCinema = cinema
        activeBookingMovie = movie
        activeBookingShowtime = showtime
        selectedSeats = []
        generalTickets = 0
        socioTickets = 0
        childTickets = 0
        yapePromoApplied = false
        appliedPromoCode = nil
        appliedPromoDiscount = 0.0
        interbank2x1Applied = false
        appliedSocioVoucher = nil
        lastErrorRecord = nil
        latestIssuedPass = nil
    }

    func toggleSeat(_ seatId: String) {
        if let idx = selectedSeats.firstIndex(of: seatId) {
            selectedSeats.remove(at: idx)
        } else if selectedSeats.count < 8 {
            selectedSeats.append(seatId)
        }
        generalTickets = selectedSeats.count
        socioTickets = 0
        childTickets = 0
    }

    func refreshHealth() async {
        isCheckingHealth = true
        apiOnline = await client.checkHealth()
        isCheckingHealth = false
    }

    func confirmPurchase(movie: Movie, showtime: Showtime) async -> Bool {
        isProcessingPayment = true
        lastErrorRecord = nil

        let record = await client.executePurchase(
            scenario: labScenario,
            complexCode: selectedCinema.telemetryCode,
            movieTitle: movie.title,
            seats: selectedSeats,
            totalAmount: bookingGrandTotal
        )

        apiOnline = record.mode == .liveAPI
        telemetryHistory.insert(record, at: 0)
        isProcessingPayment = false

        if record.functionalStatus == .error500 || record.functionalStatus == .falloFuncional {
            lastErrorRecord = record
            latestIssuedPass = nil
            return false
        }

        let prefix = selectedCinema.shortName.prefix(3).uppercased()
        let code = "CP-\(prefix)-\(Int.random(in: 100000...999999))"
        let dulCode = purchasedComboLines.isEmpty ? nil : "DUL-\(prefix)-\(Int.random(in: 100000...999999))"

        if let usedVoucher = appliedSocioVoucher,
           let idx = redeemedVouchers.firstIndex(where: { $0.id == usedVoucher.id }) {
            redeemedVouchers[idx].used = true
        }

        let pass = TicketPass(
            id: UUID(),
            bookingCode: code,
            dulceriaCode: dulCode,
            movieTitle: movie.title,
            posterAsset: movie.posterAsset,
            cinemaName: selectedCinema.name,
            complexCode: selectedCinema.telemetryCode,
            room: showtime.room,
            dateLabel: showtime.dateLabel,
            time: showtime.time,
            formatLabel: "\(showtime.format.rawValue) · \(showtime.language)",
            seats: selectedSeats,
            combos: purchasedComboLines,
            totalAmount: bookingGrandTotal,
            receiptType: selectedReceiptType,
            telemetry: record
        )

        latestIssuedPass = pass
        purchasedPasses.insert(pass, at: 0)
        socioVisits2026 += 1
        socioPoints += Int(bookingGrandTotal * 2)
        comboCart.removeAll()
        return true
    }

    func confirmStandaloneDulceriaOrder() async -> TicketPass? {
        guard totalComboCount > 0 else { return nil }
        isProcessingPayment = true
        let record = await client.executePurchase(
            scenario: labScenario,
            complexCode: selectedCinema.telemetryCode,
            movieTitle: "Dulcería Express (\(totalComboCount) ítems)",
            seats: ["RETIRO-EXPRESS"],
            totalAmount: combosTotal
        )
        apiOnline = record.mode == .liveAPI
        telemetryHistory.insert(record, at: 0)
        isProcessingPayment = false

        guard record.functionalStatus == .ok || record.functionalStatus == .lento else {
            lastErrorRecord = record
            return nil
        }

        let code = "DUL-\(selectedCinema.shortName.prefix(3).uppercased())-\(Int.random(in: 100000...999999))"
        let lines = purchasedComboLines
        let pass = TicketPass(
            id: UUID(),
            bookingCode: code,
            dulceriaCode: code,
            movieTitle: "Pedido Dulcería Express",
            posterAsset: lines.first?.imageAsset ?? "dulceria_combo_2",
            cinemaName: selectedCinema.name,
            complexCode: selectedCinema.telemetryCode,
            room: "Módulo Retiro Express",
            dateLabel: "Hoy",
            time: "Retiro Inmediato",
            formatLabel: "DULCERÍA",
            seats: ["EXPRESS"],
            combos: lines,
            totalAmount: combosTotal,
            receiptType: selectedReceiptType,
            telemetry: record
        )
        purchasedPasses.insert(pass, at: 0)
        socioPoints += Int(combosTotal * 2)
        comboCart.removeAll()
        return pass
    }

    func runQuickProbe(_ scenario: LabScenario) async {
        let record = await client.executePurchase(
            scenario: scenario,
            complexCode: selectedCinema.telemetryCode,
            movieTitle: "Sonda SRE iPhone (\(selectedCinema.shortName))",
            seats: ["E5", "E6"],
            totalAmount: 49.00
        )
        apiOnline = record.mode == .liveAPI
        telemetryHistory.insert(record, at: 0)
    }

    func clearTelemetry() {
        telemetryHistory.removeAll()
    }

    func sendMayiMessage(_ text: String) {
        let trimmed = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmed.isEmpty else { return }
        mayiMessages.append(ChatMessage(id: UUID(), isUser: true, text: trimmed, timestamp: Date()))

        let lower = trimmed.lowercased()
        let reply: String
        if lower.contains("yape") || lower.contains("codigo") || lower.contains("promo") {
            reply = "Puedes canjear tu código Yape Promo en el Paso 2 (Entradas) ingresando YAPE26 (S/ 12.00 dscto) o SOCIO20 (S/ 10.00 dscto), o activar el beneficio 2×1 Interbank si llevas 2 o más butacas."
        } else if lower.contains("cancha") || lower.contains("sabor") || lower.contains("dulce") || lower.contains("gaseosa") {
            reply = "En la pestaña Dulcería toca el chip de sabor en cualquier combo para elegir tu Canchita (Dulce, Salada o Mixta) y bebida (Inca Kola, Pepsi, Pepsi Zero, 7Up o Concordia)."
        } else if lower.contains("socio") || lower.contains("puntos") || lower.contains("visitas") {
            reply = "Tienes \(socioVisits2026) visitas en 2026 y \(socioPoints) puntos. Abre el ícono de perfil arriba a la derecha para canjear beneficios online desde Mis Puntos."
        } else if lower.contains("nube") || lower.contains("azure") || lower.contains("prometheus") || lower.contains("api") || lower.contains("estado") {
            reply = apiOnline
                ? "El servicio de compras Cineplanet está conectado en vivo con nuestra plataforma en Azure Cloud (complejo \(selectedCinema.name))."
                : "Puedes revisar la conectividad y el estado del servicio en Más → Estado del servicio."
        } else {
            reply = "Entendido. Puedes explorar horarios por formato (2D, XTREME, INFINITY, PRIME), marcar tus Cines Favoritos con ♡, o revisar tus códigos QR dobles (Entradas + Dulcería) en Más → Mis Compras."
        }

        mayiMessages.append(ChatMessage(id: UUID(), isUser: false, text: reply, timestamp: Date()))
    }
}
