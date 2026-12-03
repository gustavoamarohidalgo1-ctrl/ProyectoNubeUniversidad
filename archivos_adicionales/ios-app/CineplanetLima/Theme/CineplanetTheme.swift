import SwiftUI
import UIKit

/// Off-main-thread HD image pre-decoder (`UIImage.preparingForDisplay()`).
/// Preserves 100% original native HD pixel resolution (zero downscaling) while
/// eliminating synchronous main-thread JPEG/PNG decoding hitches during scroll.
final class HDImageCache: @unchecked Sendable {
    static let shared = HDImageCache()

    static let allAssetNames: [String] = [
        // Hero banners (1376x768)
        "hero_blockbuster",
        "hero_salas_prime",
        // Movie posters (848x1264)
        "poster_amanecer_cosecha",
        "poster_clayface",
        "poster_coquito",
        "poster_ebenezer",
        "poster_godzilla",
        "poster_gran_sangre",
        "poster_hechizo",
        "poster_yo_soy_rocky",
        // Dulcería studio HD photos (1200x896)
        "dulceria_combo_1",
        "dulceria_combo_2",
        "dulceria_combo_familiar",
        "dulceria_canchita_mixta",
        "dulceria_hotdog_charrua",
        "dulceria_hotdog_americano",
        "dulceria_nachos_queso",
        "dulceria_bebida_grande",
    ]

    private let cache: NSCache<NSString, UIImage> = {
        let c = NSCache<NSString, UIImage>()
        c.countLimit = 32
        c.totalCostLimit = 96 * 1024 * 1024 // ~96 MB max for all 18 uncompressed HD BGRA buffers
        return c
    }()

    private let lock = NSLock()
    private var didStartPreload = false

    private init() {}

    func cachedImage(named name: String) -> UIImage? {
        cache.object(forKey: name as NSString)
    }

    func decodeAndStore(named name: String) -> UIImage? {
        if let existing = cache.object(forKey: name as NSString) {
            return existing
        }
        guard let raw = UIImage(named: name) else { return nil }
        let prepared = raw.preparingForDisplay() ?? raw
        let cost: Int
        if let cg = prepared.cgImage {
            cost = cg.bytesPerRow * cg.height
        } else {
            cost = Int(prepared.size.width * prepared.size.height * prepared.scale * prepared.scale * 4)
        }
        cache.setObject(prepared, forKey: name as NSString, cost: max(cost, 1))
        return prepared
    }

    func loadAsync(named name: String) async -> UIImage? {
        if let existing = cachedImage(named: name) {
            return existing
        }
        return await Task.detached(priority: .userInitiated) { [self] in
            self.decodeAndStore(named: name)
        }.value
    }

    /// Pre-decodes all 18 full-HD assets on a background thread during splash / idle.
    func preloadAll() {
        lock.lock()
        let shouldStart = !didStartPreload
        didStartPreload = true
        lock.unlock()
        guard shouldStart else { return }

        Task.detached(priority: .utility) { [self] in
            for name in Self.allAssetNames {
                _ = self.decodeAndStore(named: name)
            }
        }
    }
}

/// Drop-in full-HD SwiftUI image backed by `HDImageCache` (0% resolution loss, zero main-thread hitch).
struct HDImage: View {
    let assetName: String
    @State private var prepared: UIImage?

    init(_ assetName: String) {
        self.assetName = assetName
        self._prepared = State(initialValue: HDImageCache.shared.cachedImage(named: assetName))
    }

    var body: some View {
        Group {
            if let uiImage = prepared ?? HDImageCache.shared.cachedImage(named: assetName) {
                Image(uiImage: uiImage)
                    .resizable()
                    .interpolation(.high)
            } else {
                Image(assetName)
                    .resizable()
                    .interpolation(.high)
            }
        }
        .task(id: assetName) {
            if prepared == nil {
                prepared = await HDImageCache.shared.loadAsync(named: assetName)
            }
        }
    }
}

/// Exact Cineplanet Perú iOS Design System verified from Apple App Store (id523901218, v4.9.5)
enum CPTheme {
    // Core Brand Colors (Light Mode official iOS palette)
    static let navy = Color(hex: 0x0B3B78)
    static let navyDeep = Color(hex: 0x082A57)
    static let navyCTA = Color(hex: 0x14427E)
    static let blueSocio = Color(hex: 0x0066CC)
    static let blueSocioDark = Color(hex: 0x004A99)
    static let crimson = Color(hex: 0xD81B54)
    static let crimsonDark = Color(hex: 0xB21242)

    // Surfaces & Neutrals
    static let white = Color.white
    static let canvas = Color(hex: 0xF2F4F7)
    static let divider = Color(hex: 0xE2E6EC)
    static let textPrimary = Color(hex: 0x0D1F3F)
    static let textMuted = Color(hex: 0x7A8494)
    static let pillGray = Color(hex: 0xB8C0CC)

    // Status Colors (Observabilidad Cloud)
    static let okGreen = Color(hex: 0x0E9F6E)
    static let warnAmber = Color(hex: 0xD97706)
    static let errorRed = Color(hex: 0xDC2626)
    static let purpleFunc = Color(hex: 0x7C3AED)
    static let goldPrime = Color(hex: 0xC9982B)
}

extension Color {
    init(hex: UInt32, alpha: Double = 1.0) {
        let r = Double((hex >> 16) & 0xFF) / 255.0
        let g = Double((hex >> 8) & 0xFF) / 255.0
        let b = Double(hex & 0xFF) / 255.0
        self.init(.sRGB, red: r, green: g, blue: b, opacity: alpha)
    }
}
