import SwiftUI

/// Screen 2: Películas — Faithfully replicates Apple App Store iPhone Screenshot 2 (`appstore_02_peliculas.png`)
/// Top tabs ("En Cartelera" | "Próximos Estrenos"), 3-column filter strip ("Ciudad" | "Género" | "Hoy"),
/// and seamless edge-to-edge 2-column vertical poster grid with full-width crimson "Estreno" ribbon strips.
struct MoviesView: View {
    @Environment(CineplanetStore.self) private var store
    @State private var selectedStatus: MovieStatus = .cartelera

    private var filteredMovies: [Movie] {
        MockCatalog.movies.filter { movie in
            guard movie.status == selectedStatus else { return false }
            if store.selectedGenre != "Todos" && movie.primaryGenre != store.selectedGenre {
                return false
            }
            return true
        }
    }

    private let gridColumns = [
        GridItem(.flexible(), spacing: 0),
        GridItem(.flexible(), spacing: 0),
    ]

    var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                CineplanetHeader(
                    title: "Películas",
                    onProfileTap: { store.showSocioModal = true },
                    onSearchTap: { store.showSearchSheet = true }
                )

                // Top 2-Tab Bar with Crimson Underline matching App Store Screenshot 2
                HStack(spacing: 0) {
                    ForEach(MovieStatus.allCases, id: \.self) { status in
                        let active = selectedStatus == status
                        Button {
                            withAnimation(.easeInOut(duration: 0.2)) {
                                selectedStatus = status
                            }
                        } label: {
                            VStack(spacing: 10) {
                                Text(status.rawValue)
                                    .font(.system(size: 15, weight: active ? .bold : .medium, design: .rounded))
                                    .foregroundStyle(active ? CPTheme.crimson : CPTheme.textMuted)
                                    .padding(.top, 12)

                                Rectangle()
                                    .fill(active ? CPTheme.crimson : Color.clear)
                                    .frame(height: 2.5)
                            }
                            .frame(maxWidth: .infinity)
                        }
                    }
                }
                .background(CPTheme.white)

                Divider().background(CPTheme.divider)

                // 3-Column Filter Strip ("Ciudad" | "Género" | "Hoy") matching App Store Screenshot 2
                HStack(spacing: 0) {
                    Menu {
                        ForEach(MockCatalog.cities, id: \.self) { city in
                            Button(city) { store.selectedCity = city }
                        }
                    } label: {
                        filterCell(icon: "mappin", label: store.selectedCity)
                    }

                    Rectangle()
                        .fill(CPTheme.divider)
                        .frame(width: 1, height: 34)

                    Menu {
                        ForEach(MockCatalog.genres, id: \.self) { genre in
                            Button(genre) { store.selectedGenre = genre }
                        }
                    } label: {
                        filterCell(
                            icon: "theatermasks",
                            label: store.selectedGenre == "Todos" ? "Género" : store.selectedGenre
                        )
                    }

                    Rectangle()
                        .fill(CPTheme.divider)
                        .frame(width: 1, height: 34)

                    Menu {
                        ForEach(Array(MockCatalog.dates.enumerated()), id: \.offset) { idx, item in
                            Button(item.full) { store.selectedDateIndex = idx }
                        }
                    } label: {
                        filterCell(
                            icon: "calendar",
                            label: MockCatalog.dates[store.selectedDateIndex].short
                        )
                    }
                }
                .frame(height: 58)
                .background(CPTheme.white)

                Divider().background(CPTheme.divider)

                // Seamless Edge-to-Edge 2-Column Poster Grid (0px gutter)
                ScrollView {
                    if filteredMovies.isEmpty {
                        VStack(spacing: 12) {
                            Image(systemName: "film")
                                .font(.system(size: 38))
                                .foregroundStyle(CPTheme.navy.opacity(0.4))
                            Text("No hay títulos para ese género")
                                .font(.system(size: 16, weight: .bold, design: .rounded))
                                .foregroundStyle(CPTheme.navy)
                            Button("Mostrar todos los géneros") {
                                store.selectedGenre = "Todos"
                            }
                            .font(.system(size: 13, weight: .bold))
                            .foregroundStyle(CPTheme.crimson)
                        }
                        .frame(maxWidth: .infinity)
                        .padding(.top, 64)
                    } else {
                        LazyVGrid(columns: gridColumns, spacing: 0) {
                            ForEach(filteredMovies) { movie in
                                NavigationLink(value: movie) {
                                    edgeToEdgeMovieTile(movie)
                                }
                                .buttonStyle(.plain)
                            }
                        }
                    }
                }
                .background(Color.black)
            }
            .navigationDestination(for: Movie.self) { movie in
                MovieDetailView(movie: movie)
            }
        }
    }

    private func filterCell(icon: String, label: String) -> some View {
        VStack(spacing: 4) {
            Image(systemName: icon)
                .font(.system(size: 18, weight: .light))
                .foregroundStyle(CPTheme.navy)
            Text(label)
                .font(.system(size: 13, weight: .medium, design: .rounded))
                .foregroundStyle(CPTheme.textPrimary)
                .lineLimit(1)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    private func edgeToEdgeMovieTile(_ movie: Movie) -> some View {
        VStack(spacing: 0) {
            // Exact full-width top crimson "Estreno" (or blue "Pre-venta") strip from App Store Screenshot 2
            if let badge = movie.badge {
                Text(badge.rawValue)
                    .font(.system(size: 12, weight: .semibold, design: .rounded))
                    .foregroundStyle(.white)
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 4)
                    .background(badge == .estreno ? CPTheme.crimson : CPTheme.navy)
            } else {
                Text("En Cartelera")
                    .font(.system(size: 12, weight: .semibold, design: .rounded))
                    .foregroundStyle(.white)
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 4)
                    .background(CPTheme.navyDeep)
            }

            ZStack(alignment: .bottomLeading) {
                HDImage(movie.posterAsset)
                    .scaledToFill()
                    .frame(minWidth: 0, maxWidth: .infinity)
                    .aspectRatio(0.68, contentMode: .fill)
                    .clipped()

                LinearGradient(
                    colors: [.clear, Color.black.opacity(0.86)],
                    startPoint: .center,
                    endPoint: .bottom
                )

                VStack(alignment: .leading, spacing: 2) {
                    Text(movie.title)
                        .font(.system(size: 13, weight: .heavy, design: .rounded))
                        .foregroundStyle(.white)
                        .lineLimit(2)
                    Text("\(movie.durationMin) min · \(movie.rating)")
                        .font(.system(size: 10, weight: .semibold))
                        .foregroundStyle(.white.opacity(0.8))
                }
                .padding(10)
            }
        }
    }
}
