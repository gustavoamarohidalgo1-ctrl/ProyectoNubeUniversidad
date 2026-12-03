import SwiftUI

/// Official Cineplanet Perú 5-Tab Bottom Navigation + subtle Branded Navy Splash Transition on cold start
struct MainTabView: View {
    @Environment(CineplanetStore.self) private var store
    @State private var showSplash: Bool = !ProcessInfo.processInfo.arguments.contains("-screen")

    private let tabs: [(tab: MainTab, title: String, icon: String)] = [
        (.inicio, "Inicio", "house"),
        (.peliculas, "Películas", "film"),
        (.cines, "Cines", "video"),
        (.dulceria, "Dulcería", "popcorn"),
        (.mas, "Más", "ellipsis"),
    ]

    var body: some View {
        @Bindable var bindableStore = store

        ZStack {
            VStack(spacing: 0) {
                Group {
                    switch store.selectedTab {
                    case .inicio:
                        HomeView()
                    case .peliculas:
                        MoviesView()
                    case .cines:
                        CinemasView()
                    case .dulceria:
                        DulceriaView()
                    case .mas:
                        if ProcessInfo.processInfo.arguments.contains("observability-live") {
                            NavigationStack {
                                ObservabilityMobileView()
                            }
                        } else {
                            MoreView()
                        }
                    }
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity)

                // Crisp Pure-White Cineplanet Bottom Tab Bar
                VStack(spacing: 0) {
                    Divider().background(CPTheme.divider)

                    HStack(spacing: 0) {
                        ForEach(tabs, id: \.tab) { item in
                            let isSelected = store.selectedTab == item.tab
                            Button {
                                store.selectedTab = item.tab
                            } label: {
                                VStack(spacing: 4) {
                                    ZStack(alignment: .topTrailing) {
                                        Image(systemName: item.icon)
                                            .font(.system(size: 21, weight: isSelected ? .medium : .light))
                                            .foregroundStyle(isSelected ? CPTheme.navy : CPTheme.textMuted)

                                        if item.tab == .dulceria && store.totalComboCount > 0 {
                                            Text("\(store.totalComboCount)")
                                                .font(.system(size: 9, weight: .heavy))
                                                .foregroundStyle(.white)
                                                .padding(.horizontal, 4)
                                                .padding(.vertical, 1)
                                                .background(CPTheme.crimson)
                                                .clipShape(Capsule())
                                                .offset(x: 9, y: -5)
                                        }
                                    }
                                    .frame(height: 24)

                                    Text(item.title)
                                        .font(.system(size: 11, weight: isSelected ? .semibold : .regular, design: .rounded))
                                        .foregroundStyle(isSelected ? CPTheme.navy : CPTheme.textMuted)
                                }
                                .frame(maxWidth: .infinity)
                                .padding(.top, 8)
                                .padding(.bottom, 4)
                            }
                            .buttonStyle(.plain)
                        }
                    }
                    .background(CPTheme.white)
                }
                .background(CPTheme.white.ignoresSafeArea(edges: .bottom))
            }

            if showSplash {
                CineplanetSplashOverlay()
                    .transition(.opacity)
                    .zIndex(10)
            }
        }
        .preferredColorScheme(.light)
        .task {
            HDImageCache.shared.preloadAll()
            if showSplash {
                try? await Task.sleep(for: .milliseconds(850))
                withAnimation(.easeOut(duration: 0.35)) {
                    showSplash = false
                }
            }
            #if DEBUG
            if ProcessInfo.processInfo.arguments.contains("observability-live") {
                await store.refreshHealth()
                if let mira = MockCatalog.cinemas.first(where: { $0.id == "cp-miraflores" }) {
                    store.selectedCinema = mira
                }
                await store.runQuickProbe(.normal)
                if let sanMig = MockCatalog.cinemas.first(where: { $0.id == "cp-san-miguel" }) {
                    store.selectedCinema = sanMig
                }
                await store.runQuickProbe(.lento)
                if let sala = MockCatalog.cinemas.first(where: { $0.id == "cp-salaverry" }) {
                    store.selectedCinema = sala
                }
                await store.runQuickProbe(.falloFuncional)
            }
            #endif
        }
        .sheet(isPresented: $bindableStore.showSocioModal) {
            SocioModalView()
                .presentationDragIndicator(.hidden)
        }
        .sheet(isPresented: $bindableStore.showSearchSheet) {
            SearchSheetView()
        }
    }
}

private struct CineplanetSplashOverlay: View {
    var body: some View {
        ZStack {
            LinearGradient(
                colors: [CPTheme.navy, CPTheme.navyDeep],
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            )
            .ignoresSafeArea()

            VStack(spacing: 16) {
                Image("cineplanet_logo")
                    .resizable()
                    .interpolation(.high)
                    .scaledToFit()
                    .frame(width: 92, height: 92)
                    .background(Color.white)
                    .clipShape(RoundedRectangle(cornerRadius: 22, style: .continuous))
                    .shadow(color: .black.opacity(0.28), radius: 14, y: 6)

                Text("cineplanet")
                    .font(.system(size: 36, weight: .black, design: .rounded))
                    .tracking(-1)
                    .foregroundStyle(.white)

                Text("PERÚ · LIMA")
                    .font(.system(size: 11, weight: .bold))
                    .tracking(4)
                    .foregroundStyle(.white.opacity(0.7))
            }
        }
    }
}
