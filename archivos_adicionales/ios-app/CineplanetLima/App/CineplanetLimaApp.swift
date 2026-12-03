import SwiftUI

@main
struct CineplanetLimaApp: App {
    @State private var store: CineplanetStore

    init() {
        let s = CineplanetStore()
        #if DEBUG
        let args = ProcessInfo.processInfo.arguments
        if let idx = args.firstIndex(of: "-screen"), idx + 1 < args.count {
            switch args[idx + 1] {
            case "peliculas":
                s.selectedTab = .peliculas
            case "cines":
                s.selectedTab = .cines
            case "dulceria":
                s.selectedTab = .dulceria
                s.updateCombo("combo-1-ol", delta: 2)
                s.updateCombo("combo-2-ol", delta: 1)
            case "mas", "observability-live":
                s.selectedTab = .mas
            case "socio":
                s.showSocioModal = true
            default:
                break
            }
        }
        #endif
        _store = State(initialValue: s)
    }

    var body: some Scene {
        WindowGroup {
            MainTabView()
                .environment(store)
        }
    }
}
