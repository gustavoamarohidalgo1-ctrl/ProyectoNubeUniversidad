import SwiftUI

struct MovieDetailView: View {
    let movie: Movie
    var forcedCinema: CinemaComplex? = nil

    @Environment(CineplanetStore.self) private var store
    @State private var selectedCinema: CinemaComplex = MockCatalog.cinemas[0]
    @State private var selectedDateIdx: Int = 0
    @State private var showTrailer: Bool = false
    @State private var bookingShowtime: Showtime?

    private var dateEntry: (iso: String, short: String, full: String) {
        MockCatalog.dates[selectedDateIdx]
    }

    private var showtimes: [Showtime] {
        MockCatalog.showtimes(for: movie, cinema: selectedCinema, dateISO: dateEntry.iso, dateLabel: dateEntry.short)
    }

    private var groupedShowtimes: [(key: String, slots: [Showtime])] {
        let grouped = Dictionary(grouping: showtimes) { "\($0.format.rawValue) · \($0.language == "DOB" ? "Doblada" : "Subtitulada")" }
        return grouped.keys.sorted().map { ($0, grouped[$0] ?? []) }
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 0) {
                // Cinematic Hero Banner + Poster
                ZStack(alignment: .bottomLeading) {
                    HDImage(movie.heroAsset)
                        .scaledToFill()
                        .frame(height: 250)
                        .frame(maxWidth: .infinity)
                        .clipped()
                        .overlay(
                            LinearGradient(
                                colors: [Color.black.opacity(0.25), Color.black.opacity(0.88)],
                                startPoint: .top,
                                endPoint: .bottom
                            )
                        )

                    HStack(alignment: .bottom, spacing: 14) {
                        HDImage(movie.posterAsset)
                            .scaledToFill()
                            .frame(width: 96, height: 138)
                            .clipShape(RoundedRectangle(cornerRadius: 8))
                            .overlay(RoundedRectangle(cornerRadius: 8).stroke(Color.white.opacity(0.35), lineWidth: 1))
                            .shadow(radius: 8)

                        VStack(alignment: .leading, spacing: 6) {
                            HStack(spacing: 6) {
                                Text(movie.rating)
                                    .font(.system(size: 10, weight: .heavy))
                                    .padding(.horizontal, 7)
                                    .padding(.vertical, 2)
                                    .background(CPTheme.crimson)
                                    .foregroundStyle(.white)
                                    .clipShape(RoundedRectangle(cornerRadius: 4))

                                Text("\(movie.durationMin) min")
                                    .font(.system(size: 11, weight: .bold))
                                    .foregroundStyle(.white.opacity(0.9))
                            }

                            Text(movie.title)
                                .font(.system(size: 20, weight: .heavy, design: .rounded))
                                .foregroundStyle(.white)
                                .lineLimit(3)

                            Button {
                                showTrailer = true
                            } label: {
                                Label("Mira el Trailer", systemImage: "play.circle.fill")
                                    .font(.system(size: 12, weight: .bold, design: .rounded))
                                    .foregroundStyle(.white)
                                    .padding(.horizontal, 12)
                                    .padding(.vertical, 6)
                                    .background(CPTheme.crimson)
                                    .clipShape(Capsule())
                            }
                        }
                    }
                    .padding(16)
                }

                // Synopsis & Grouped Showtimes
                VStack(alignment: .leading, spacing: 14) {
                    Text(movie.genre + " · Dir. " + movie.director)
                        .font(.system(size: 12, weight: .bold))
                        .foregroundStyle(CPTheme.navy)

                    Text(movie.synopsis)
                        .font(.system(size: 14))
                        .foregroundStyle(CPTheme.textPrimary)
                        .lineSpacing(3)

                    Divider()

                    Text("Elige día y complejo")
                        .font(.system(size: 17, weight: .heavy, design: .rounded))
                        .foregroundStyle(CPTheme.navy)

                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 8) {
                            ForEach(Array(MockCatalog.dates.enumerated()), id: \.offset) { idx, d in
                                let active = idx == selectedDateIdx
                                Button {
                                    selectedDateIdx = idx
                                } label: {
                                    Text(d.full)
                                        .font(.system(size: 12, weight: .bold, design: .rounded))
                                        .padding(.horizontal, 14)
                                        .padding(.vertical, 8)
                                        .background(active ? CPTheme.crimson : Color.white)
                                        .foregroundStyle(active ? .white : CPTheme.navy)
                                        .clipShape(Capsule())
                                        .overlay(Capsule().stroke(active ? CPTheme.crimson : CPTheme.divider, lineWidth: 1))
                                }
                            }
                        }
                    }

                    // Complex picker menu
                    Menu {
                        ForEach(MockCatalog.cinemas) { cine in
                            Button("\(store.favoriteCinemaIds.contains(cine.id) ? "♥ " : "")\(cine.name) (\(cine.district))") {
                                selectedCinema = cine
                                store.selectedCinema = cine
                            }
                        }
                    } label: {
                        HStack {
                            Image(systemName: "mappin.circle.fill")
                                .font(.system(size: 20))
                                .foregroundStyle(CPTheme.crimson)
                            VStack(alignment: .leading, spacing: 2) {
                                Text(selectedCinema.name)
                                    .font(.system(size: 15, weight: .bold, design: .rounded))
                                    .foregroundStyle(CPTheme.navy)
                                Text("\(selectedCinema.address) · \(selectedCinema.district)")
                                    .font(.system(size: 11))
                                    .foregroundStyle(CPTheme.textMuted)
                                    .lineLimit(1)
                            }
                            Spacer()
                            Image(systemName: "chevron.down")
                                .font(.system(size: 13, weight: .bold))
                                .foregroundStyle(CPTheme.navy)
                        }
                        .padding(12)
                        .background(Color.white)
                        .clipShape(RoundedRectangle(cornerRadius: 10))
                        .overlay(RoundedRectangle(cornerRadius: 10).stroke(CPTheme.divider, lineWidth: 1))
                    }

                    // Grouped Format Showtimes (authentic Cineplanet Perú grouping)
                    if movie.status == .proximos && movie.badge == .proximo {
                        VStack(spacing: 8) {
                            Image(systemName: "calendar.badge.clock")
                                .font(.system(size: 30))
                                .foregroundStyle(CPTheme.navy.opacity(0.6))
                            Text("Estreno programado: \(movie.releaseDate)")
                                .font(.system(size: 15, weight: .bold, design: .rounded))
                                .foregroundStyle(CPTheme.navy)
                            Text("Esta película aún está en Próximos Estrenos. Elige una película En Cartelera para comprar butacas.")
                                .font(.system(size: 12))
                                .foregroundStyle(CPTheme.textMuted)
                                .multilineTextAlignment(.center)
                        }
                        .frame(maxWidth: .infinity)
                        .padding(20)
                        .background(Color.white)
                        .clipShape(RoundedRectangle(cornerRadius: 12))
                    } else {
                        VStack(alignment: .leading, spacing: 14) {
                            ForEach(groupedShowtimes, id: \.key) { group in
                                VStack(alignment: .leading, spacing: 8) {
                                    Text(group.key.uppercased())
                                        .font(.system(size: 11, weight: .heavy, design: .rounded))
                                        .foregroundStyle(CPTheme.navy)

                                    LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible()), GridItem(.flexible())], spacing: 10) {
                                        ForEach(group.slots) { slot in
                                            Button {
                                                store.startBooking(movie: movie, cinema: selectedCinema, showtime: slot)
                                                bookingShowtime = slot
                                            } label: {
                                                VStack(spacing: 3) {
                                                    Text(slot.time)
                                                        .font(.system(size: 17, weight: .heavy, design: .rounded))
                                                        .foregroundStyle(CPTheme.navy)
                                                    Text(String(format: "S/ %.2f", slot.basePrice))
                                                        .font(.system(size: 11, weight: .bold))
                                                        .foregroundStyle(CPTheme.textMuted)
                                                    Text(slot.seatsAvailable <= 15 ? "Últimas \(slot.seatsAvailable)" : "Disponible")
                                                        .font(.system(size: 9.5, weight: .heavy))
                                                        .foregroundStyle(slot.seatsAvailable <= 15 ? CPTheme.warnAmber : CPTheme.okGreen)
                                                }
                                                .frame(maxWidth: .infinity)
                                                .padding(.vertical, 9)
                                                .background(Color.white)
                                                .clipShape(RoundedRectangle(cornerRadius: 10))
                                                .overlay(
                                                    RoundedRectangle(cornerRadius: 10)
                                                        .stroke(CPTheme.navy.opacity(0.3), lineWidth: 1.2)
                                                )
                                            }
                                            .buttonStyle(.plain)
                                        }
                                    }
                                }
                                .padding(12)
                                .background(Color.white.opacity(0.85))
                                .clipShape(RoundedRectangle(cornerRadius: 12))
                            }
                        }
                    }
                }
                .padding(16)
            }
        }
        .background(CPTheme.canvas)
        .navigationTitle("Horarios")
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button {
                    store.toggleFavoriteMovie(movie.id)
                } label: {
                    Image(systemName: store.favoriteMovieIds.contains(movie.id) ? "heart.fill" : "heart")
                        .foregroundStyle(CPTheme.crimson)
                }
            }
        }
        .onAppear {
            selectedCinema = forcedCinema ?? store.selectedCinema
        }
        .sheet(isPresented: $showTrailer) {
            TrailerPreviewSheet(movie: movie) {
                showTrailer = false
            }
        }
        .fullScreenCover(item: $bookingShowtime) { slot in
            BookingFlowView(movie: movie, showtime: slot) {
                bookingShowtime = nil
            }
        }
    }
}
