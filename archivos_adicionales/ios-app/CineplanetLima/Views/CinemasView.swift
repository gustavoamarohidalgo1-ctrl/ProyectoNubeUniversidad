import SwiftUI

/// Screen 3: Cines — Cineplanet Lima Metropolitana complexes browser with:
/// Lima Metropolitana scope + Format filters (PRIME / XTREME / SCREENX / INFINITY),
/// and pinned "Mis Cines Favoritos" with interactive Heart toggle.
struct CinemasView: View {
    @Environment(CineplanetStore.self) private var store
    @State private var searchText: String = ""
    @State private var formatFilter: CinemaFormat? = nil

    private var filteredCinemas: [CinemaComplex] {
        MockCatalog.cinemas.filter { cine in
            if let fmt = formatFilter, !cine.formats.contains(fmt) { return false }
            if !searchText.trimmingCharacters(in: .whitespaces).isEmpty {
                let match = cine.name.localizedCaseInsensitiveContains(searchText)
                    || cine.district.localizedCaseInsensitiveContains(searchText)
                if !match { return false }
            }
            return true
        }
    }

    private var favoriteCinemas: [CinemaComplex] {
        filteredCinemas.filter { store.favoriteCinemaIds.contains($0.id) }
    }

    private var otherCinemas: [CinemaComplex] {
        filteredCinemas.filter { !store.favoriteCinemaIds.contains($0.id) }
    }

    var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                CineplanetHeader(
                    title: "Cines",
                    onProfileTap: { store.showSocioModal = true },
                    onSearchTap: { store.showSearchSheet = true }
                )

                // Search bar
                HStack(spacing: 10) {
                    Image(systemName: "magnifyingglass")
                        .foregroundStyle(CPTheme.textMuted)
                    TextField("Buscar complejo (ej. San Miguel, Alcázar, Salaverry)...", text: $searchText)
                        .font(.system(size: 14))
                    if !searchText.isEmpty {
                        Button { searchText = "" } label: {
                            Image(systemName: "xmark.circle.fill")
                                .foregroundStyle(CPTheme.textMuted)
                        }
                    }
                }
                .padding(.horizontal, 14)
                .padding(.vertical, 9)
                .background(CPTheme.white)

                Divider().background(CPTheme.divider)

                // Lima Scope & Special Formats Filter Ribbon
                VStack(spacing: 8) {
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 8) {
                            Button {
                                withAnimation(.easeInOut(duration: 0.18)) { formatFilter = nil }
                            } label: {
                                HStack(spacing: 4) {
                                    Image(systemName: "mappin.and.ellipse")
                                        .font(.system(size: 11, weight: .bold))
                                    Text("Lima · Todos (8)")
                                        .font(.system(size: 12, weight: .bold, design: .rounded))
                                }
                                .padding(.horizontal, 13)
                                .padding(.vertical, 6)
                                .background(formatFilter == nil ? CPTheme.navy : CPTheme.canvas)
                                .foregroundStyle(formatFilter == nil ? .white : CPTheme.navy)
                                .clipShape(Capsule())
                            }

                            Rectangle().fill(CPTheme.divider).frame(width: 1, height: 18)

                            ForEach([CinemaFormat.prime, .xtreme, .screenx, .infinity]) { fmt in
                                let active = formatFilter == fmt
                                Button {
                                    withAnimation(.easeInOut(duration: 0.18)) {
                                        formatFilter = active ? nil : fmt
                                    }
                                } label: {
                                    Text(fmt.rawValue)
                                        .font(.system(size: 11, weight: .heavy))
                                        .padding(.horizontal, 11)
                                        .padding(.vertical, 6)
                                        .background(active ? CPTheme.crimson : Color.white)
                                        .foregroundStyle(active ? .white : CPTheme.crimson)
                                        .clipShape(Capsule())
                                        .overlay(Capsule().stroke(CPTheme.crimson.opacity(0.45), lineWidth: 1))
                                }
                            }
                        }
                        .padding(.horizontal, 14)
                    }
                }
                .padding(.vertical, 9)
                .background(CPTheme.white)

                Divider().background(CPTheme.divider)

                ScrollView {
                    VStack(alignment: .leading, spacing: 14) {
                        if !favoriteCinemas.isEmpty {
                            Label("Mis Cines Favoritos", systemImage: "heart.fill")
                                .font(.system(size: 13, weight: .heavy, design: .rounded))
                                .foregroundStyle(CPTheme.crimson)
                                .padding(.horizontal, 2)

                            ForEach(favoriteCinemas) { cinema in
                                cinemaRowLink(cinema)
                            }
                        }

                        if !otherCinemas.isEmpty {
                            Text(favoriteCinemas.isEmpty ? "Complejos disponibles" : "Otros complejos")
                                .font(.system(size: 13, weight: .heavy, design: .rounded))
                                .foregroundStyle(CPTheme.navy)
                                .padding(.horizontal, 2)
                                .padding(.top, favoriteCinemas.isEmpty ? 0 : 4)

                            ForEach(otherCinemas) { cinema in
                                cinemaRowLink(cinema)
                            }
                        }

                        if filteredCinemas.isEmpty {
                            VStack(spacing: 8) {
                                Image(systemName: "building.2")
                                    .font(.system(size: 34))
                                    .foregroundStyle(CPTheme.navy.opacity(0.4))
                                Text("No encontramos cines con ese filtro")
                                    .font(.system(size: 15, weight: .bold, design: .rounded))
                                    .foregroundStyle(CPTheme.navy)
                                Button("Restablecer filtros") {
                                    formatFilter = nil
                                    searchText = ""
                                }
                                .font(.system(size: 13, weight: .bold))
                                .foregroundStyle(CPTheme.crimson)
                            }
                            .frame(maxWidth: .infinity)
                            .padding(.top, 44)
                        }
                    }
                    .padding(16)
                }
                .background(CPTheme.canvas)
            }
            .navigationDestination(for: CinemaComplex.self) { cinema in
                CinemaMoviesDetailView(cinema: cinema)
            }
        }
    }

    private func cinemaRowLink(_ cinema: CinemaComplex) -> some View {
        let isSelected = cinema.id == store.selectedCinema.id
        let isFav = store.favoriteCinemaIds.contains(cinema.id)

        return NavigationLink(value: cinema) {
            VStack(alignment: .leading, spacing: 10) {
                HStack(alignment: .top) {
                    VStack(alignment: .leading, spacing: 3) {
                        HStack(spacing: 6) {
                            Text(cinema.name)
                                .font(.system(size: 16, weight: .bold, design: .rounded))
                                .foregroundStyle(CPTheme.navy)
                            if isSelected {
                                Image(systemName: "checkmark.seal.fill")
                                    .font(.system(size: 13))
                                    .foregroundStyle(CPTheme.okGreen)
                            }
                        }
                        Text(cinema.address)
                            .font(.system(size: 12))
                            .foregroundStyle(CPTheme.textMuted)
                    }
                    Spacer()

                    VStack(alignment: .trailing, spacing: 6) {
                        Button {
                            withAnimation(.spring(duration: 0.22)) {
                                store.toggleFavoriteCinema(cinema.id)
                            }
                        } label: {
                            Image(systemName: isFav ? "heart.fill" : "heart")
                                .font(.system(size: 18))
                                .foregroundStyle(isFav ? CPTheme.crimson : CPTheme.textMuted)
                        }
                        .buttonStyle(.plain)

                        Text("\(cinema.distanceKm) · \(cinema.screens) salas")
                            .font(.system(size: 11, weight: .semibold))
                            .foregroundStyle(CPTheme.textMuted)
                    }
                }

                HStack(spacing: 5) {
                    ForEach(cinema.formats) { fmt in
                        Text(fmt.rawValue)
                            .font(.system(size: 9.5, weight: .heavy))
                            .padding(.horizontal, 6.5)
                            .padding(.vertical, 3)
                            .background(formatBg(fmt))
                            .foregroundStyle(formatFg(fmt))
                            .clipShape(RoundedRectangle(cornerRadius: 4))
                    }
                    Spacer()
                }

                HStack(spacing: 5) {
                    Image(systemName: "popcorn.fill")
                        .font(.system(size: 10))
                        .foregroundStyle(CPTheme.crimson)
                    Text("Retiro Express · Estacionamiento · \(cinema.district)")
                        .font(.system(size: 11, weight: .medium))
                        .foregroundStyle(CPTheme.textMuted)
                        .lineLimit(1)
                }
            }
            .padding(14)
            .background(Color.white)
            .clipShape(RoundedRectangle(cornerRadius: 12))
            .overlay(
                RoundedRectangle(cornerRadius: 12)
                    .stroke(isSelected ? CPTheme.navy : Color.clear, lineWidth: 1.5)
            )
            .shadow(color: .black.opacity(0.05), radius: 5, y: 2)
        }
        .buttonStyle(.plain)
    }

    private func formatBg(_ fmt: CinemaFormat) -> Color {
        switch fmt {
        case .prime: return Color.black
        case .xtreme: return CPTheme.crimson.opacity(0.12)
        case .infinity: return CPTheme.navy
        case .screenx: return Color(hex: 0xEDE9FE)
        default: return CPTheme.canvas
        }
    }

    private func formatFg(_ fmt: CinemaFormat) -> Color {
        switch fmt {
        case .prime: return Color(hex: 0xF5D27B)
        case .xtreme: return CPTheme.crimson
        case .infinity: return .white
        case .screenx: return Color(hex: 0x6D28D9)
        default: return CPTheme.navy
        }
    }
}

struct CinemaMoviesDetailView: View {
    let cinema: CinemaComplex
    @Environment(CineplanetStore.self) private var store

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                VStack(alignment: .leading, spacing: 6) {
                    HStack {
                        Text(cinema.name)
                            .font(.system(size: 21, weight: .heavy, design: .rounded))
                            .foregroundStyle(CPTheme.navy)
                        Spacer()
                        Button {
                            store.toggleFavoriteCinema(cinema.id)
                        } label: {
                            Image(systemName: store.favoriteCinemaIds.contains(cinema.id) ? "heart.fill" : "heart")
                                .font(.system(size: 20))
                                .foregroundStyle(CPTheme.crimson)
                        }
                    }
                    Text(cinema.address)
                        .font(.system(size: 13))
                        .foregroundStyle(CPTheme.textMuted)
                    Label("\(cinema.screens) salas · Retiro Express en Dulcería", systemImage: "film.stack")
                        .font(.system(size: 12, weight: .semibold))
                        .foregroundStyle(CPTheme.crimson)
                }
                .padding(16)
                .frame(maxWidth: .infinity, alignment: .leading)
                .background(Color.white)
                .clipShape(RoundedRectangle(cornerRadius: 12))

                Text("Películas hoy en \(cinema.shortName)")
                    .font(.system(size: 16, weight: .bold, design: .rounded))
                    .foregroundStyle(CPTheme.navy)

                ForEach(MockCatalog.movies.filter { $0.status == .cartelera }) { movie in
                    NavigationLink(destination: MovieDetailView(movie: movie, forcedCinema: cinema)) {
                        HStack(spacing: 12) {
                            HDImage(movie.posterAsset)
                                .scaledToFill()
                                .frame(width: 62, height: 88)
                                .clipShape(RoundedRectangle(cornerRadius: 8))
                            VStack(alignment: .leading, spacing: 4) {
                                Text(movie.title)
                                    .font(.system(size: 15, weight: .bold, design: .rounded))
                                    .foregroundStyle(CPTheme.textPrimary)
                                    .multilineTextAlignment(.leading)
                                Text("\(movie.genre) · \(movie.durationMin) min")
                                    .font(.system(size: 12))
                                    .foregroundStyle(CPTheme.textMuted)
                                Text("Ver horarios →")
                                    .font(.system(size: 12, weight: .bold))
                                    .foregroundStyle(CPTheme.crimson)
                            }
                            Spacer()
                        }
                        .padding(12)
                        .background(Color.white)
                        .clipShape(RoundedRectangle(cornerRadius: 12))
                        .shadow(color: .black.opacity(0.04), radius: 4, y: 2)
                    }
                    .buttonStyle(.plain)
                }
            }
            .padding(16)
        }
        .background(CPTheme.canvas)
        .navigationTitle(cinema.shortName)
        .navigationBarTitleDisplayMode(.inline)
        .onAppear {
            store.selectedCinema = cinema
        }
    }
}
