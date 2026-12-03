import Foundation

enum MainTab: Hashable, Sendable {
    case inicio
    case peliculas
    case cines
    case dulceria
    case mas
}

enum MovieStatus: String, CaseIterable, Codable, Sendable {
    case cartelera = "En Cartelera"
    case proximos = "Próximos Estrenos"
}

enum MovieBadge: String, Codable, Sendable {
    case estreno = "Estreno"
    case preventa = "Pre-venta"
    case proximo = "Próximo"
}

enum CinemaFormat: String, CaseIterable, Codable, Sendable, Identifiable {
    case d2 = "2D"
    case d3 = "3D"
    case xtreme = "XTREME"
    case prime = "PRIME"
    case screenx = "SCREENX"
    case infinity = "INFINITY"

    var id: String { rawValue }
}

struct Movie: Identifiable, Hashable, Sendable {
    let id: String
    let title: String
    let subtitle: String
    let status: MovieStatus
    let badge: MovieBadge?
    let releaseDate: String
    let genre: String
    let primaryGenre: String
    let durationMin: Int
    let rating: String
    let director: String
    let synopsis: String
    let posterAsset: String
    let heroAsset: String
    let formats: [CinemaFormat]
    let languages: [String]
}

struct HeroSlide: Identifiable, Hashable, Sendable {
    let id: String
    let movieId: String
    let title: String
    let subtitle: String
    let ctaLabel: String
    let imageAsset: String
    let isPrimeFood: Bool
}

struct CinemaComplex: Identifiable, Hashable, Sendable {
    let id: String
    let name: String
    let shortName: String
    let city: String
    let district: String
    let address: String
    let distanceKm: String
    let telemetryCode: String
    let formats: [CinemaFormat]
    let screens: Int
}

struct Showtime: Identifiable, Hashable, Sendable {
    let id: String
    let movieId: String
    let cinemaId: String
    let dateLabel: String
    let dateISO: String
    let time: String
    let format: CinemaFormat
    let language: String
    let room: String
    let basePrice: Double
    let seatsAvailable: Int
}

enum ComboCategory: String, CaseIterable, Identifiable, Sendable {
    case combos = "Combos"
    case prime = "Salas Prime"
    case canchita = "Canchita"
    case snacks = "Snacks y Bebidas"

    var id: String { rawValue }
}

enum ComboVisualStyle: String, Sendable {
    case combo1Blue
    case combo2Magenta
    case combo3Green
    case primeHotDog
    case popcornBucket
    case nachos
    case sodaCup
}

enum PopcornFlavor: String, CaseIterable, Identifiable, Sendable {
    case mixta = "Mixta"
    case dulce = "Dulce"
    case salada = "Salada"
    var id: String { rawValue }
}

enum DrinkFlavor: String, CaseIterable, Identifiable, Sendable {
    case incaKola = "Inca Kola"
    case pepsi = "Pepsi"
    case pepsiZero = "Pepsi Zero"
    case sevenUp = "7Up"
    case concordia = "Concordia"
    var id: String { rawValue }
}

struct ComboCustomization: Hashable, Sendable {
    var popcorn: PopcornFlavor = .mixta
    var drink: DrinkFlavor = .incaKola

    var summaryLabel: String {
        "\(popcorn.rawValue) · \(drink.rawValue)"
    }
}

struct ComboItem: Identifiable, Hashable, Sendable {
    let id: String
    let name: String
    let category: ComboCategory
    let description: String
    let price: Double
    let socioPrice: Double
    let badge: String?
    let itemsIncluded: [String]
    let visual: ComboVisualStyle
    let imageAsset: String?
    let customizablePopcorn: Bool
    let customizableDrink: Bool
}

struct SocioReward: Identifiable, Hashable, Sendable {
    let id: String
    let title: String
    let subtitle: String
    let pointsCost: Int
    let discountSoles: Double
    let icon: String
    let badge: String
}

struct RedeemedVoucher: Identifiable, Hashable, Sendable {
    let id: UUID
    let code: String
    let title: String
    let discountSoles: Double
    let redeemedAt: Date
    var used: Bool
}

enum LabScenario: String, CaseIterable, Identifiable, Sendable {
    case normal
    case lento
    case error
    case falloFuncional = "fallo-funcional"

    var id: String { rawValue }

    var endpoint: String {
        switch self {
        case .normal: return "/normal"
        case .lento: return "/lento"
        case .error: return "/error"
        case .falloFuncional: return "/fallo-funcional"
        }
    }

    var title: String {
        switch self {
        case .normal: return "Compra Normal (SLO OK)"
        case .lento: return "Saturación Pagos (P2)"
        case .error: return "Error Interno 500 (Sev1)"
        case .falloFuncional: return "Fallo Funcional (HTTP 200)"
        }
    }

    var subtitle: String {
        switch self {
        case .normal: return "HTTP 200 · < 250 ms"
        case .lento: return "HTTP 200 · ~2050 ms"
        case .error: return "HTTP 500 · Alerta Sev1"
        case .falloFuncional: return "HTTP 200 · Rechazo negocio"
        }
    }
}

enum TelemetryStatus: String, Sendable {
    case ok = "OK"
    case lento = "LENTO"
    case error500 = "ERROR_500"
    case falloFuncional = "FALLO_FUNCIONAL"
}

enum TelemetryMode: String, Sendable {
    case liveAPI = "Live API"
    case simuladoLocal = "Simulado"
}

struct TelemetryRecord: Identifiable, Hashable, Sendable {
    let id: UUID
    let timestamp: Date
    let endpoint: String
    let scenario: LabScenario
    let complexCode: String
    let movieTitle: String
    let seats: [String]
    let totalAmount: Double
    let httpStatus: Int
    let functionalStatus: TelemetryStatus
    let latencyMs: Int
    let traceId: String
    let mode: TelemetryMode
    let detail: String
}

struct PurchasedComboLine: Identifiable, Hashable, Sendable {
    let id: String
    let name: String
    let quantity: Int
    let subtotal: Double
    let customizationNote: String?
    let imageAsset: String?
}

struct TicketPass: Identifiable, Hashable, Sendable {
    let id: UUID
    let bookingCode: String
    let dulceriaCode: String?
    let movieTitle: String
    let posterAsset: String
    let cinemaName: String
    let complexCode: String
    let room: String
    let dateLabel: String
    let time: String
    let formatLabel: String
    let seats: [String]
    let combos: [PurchasedComboLine]
    let totalAmount: Double
    let receiptType: String
    let telemetry: TelemetryRecord
}

struct ChatMessage: Identifiable, Hashable, Sendable {
    let id: UUID
    let isUser: Bool
    let text: String
    let timestamp: Date
}
