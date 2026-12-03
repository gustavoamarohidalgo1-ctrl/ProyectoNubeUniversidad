import SwiftUI

/// Screen 1: Inicio — Faithfully replicates Apple App Store iPhone Screenshot 1 (`appstore_01_inicio.png`)
struct HomeView: View {
    @Environment(CineplanetStore.self) private var store
    @State private var currentSlideIndex: Int = 0
    @State private var selectedMovieForNav: Movie?
    @State private var trailerMovie: Movie?

    private let slides = MockCatalog.heroSlides

    var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                CineplanetHeader(
                    title: nil,
                    onProfileTap: { store.showSocioModal = true },
                    onSearchTap: { store.showSearchSheet = true }
                )

                // Full-bleed vertical hero carousel filling all space above the bottom Tab Bar
                GeometryReader { geo in
                    ZStack(alignment: .bottom) {
                        TabView(selection: $currentSlideIndex) {
                            ForEach(Array(slides.enumerated()), id: \.element.id) { index, slide in
                                heroSlideCard(slide: slide, size: geo.size)
                                    .tag(index)
                            }
                        }
                        .tabViewStyle(.page(indexDisplayMode: .never))

                        // 3 Horizontal Flat Pagination Dashes matching App Store Screenshot 1
                        HStack(spacing: 10) {
                            ForEach(0..<slides.count, id: \.self) { idx in
                                Capsule()
                                    .fill(idx == currentSlideIndex ? Color.white : Color.white.opacity(0.38))
                                    .frame(width: 34, height: 4)
                                    .animation(.easeInOut(duration: 0.25), value: currentSlideIndex)
                                    .onTapGesture {
                                        withAnimation { currentSlideIndex = idx }
                                    }
                            }
                        }
                        .padding(.bottom, 16)
                    }
                }
            }
            .navigationDestination(item: $selectedMovieForNav) { movie in
                MovieDetailView(movie: movie)
            }
            .sheet(item: $trailerMovie) { movie in
                TrailerPreviewSheet(movie: movie) {
                    trailerMovie = nil
                    selectedMovieForNav = movie
                }
            }
        }
    }

    private func heroSlideCard(slide: HeroSlide, size: CGSize) -> some View {
        let matchedMovie = MockCatalog.movies.first(where: { $0.id == slide.movieId }) ?? MockCatalog.movies[0]

        return ZStack(alignment: .bottomLeading) {
            HDImage(slide.imageAsset)
                .scaledToFill()
                .frame(width: size.width, height: size.height)
                .clipped()

            // Editorial dark bottom vignette for razor-sharp white typography
            LinearGradient(
                stops: [
                    .init(color: .clear, location: 0.32),
                    .init(color: Color.black.opacity(0.55), location: 0.68),
                    .init(color: Color.black.opacity(0.92), location: 1.0),
                ],
                startPoint: .top,
                endPoint: .bottom
            )

            // Bottom-left Title + Subtitle + Crimson "Mira el Trailer" Pill + Quick Comprar
            VStack(alignment: .leading, spacing: 8) {
                Text(slide.title)
                    .font(.system(size: 33, weight: .black, design: .rounded))
                    .foregroundStyle(.white)
                    .lineLimit(2)
                    .shadow(color: .black.opacity(0.45), radius: 6, y: 2)

                Text(slide.subtitle)
                    .font(.system(size: 16, weight: .medium, design: .rounded))
                    .foregroundStyle(.white.opacity(0.92))

                HStack(spacing: 10) {
                    // Official crimson pill button with white circular Play icon
                    Button {
                        trailerMovie = matchedMovie
                    } label: {
                        HStack(spacing: 8) {
                            ZStack {
                                Circle()
                                    .fill(Color.white)
                                    .frame(width: 26, height: 26)
                                Image(systemName: "play.fill")
                                    .font(.system(size: 11, weight: .bold))
                                    .foregroundStyle(Color.black)
                                    .offset(x: 1)
                            }
                            Text(slide.ctaLabel)
                                .font(.system(size: 15, weight: .semibold, design: .rounded))
                                .foregroundStyle(.white)
                        }
                        .padding(.leading, 8)
                        .padding(.trailing, 18)
                        .padding(.vertical, 7)
                        .background(CPTheme.crimson)
                        .clipShape(Capsule())
                        .shadow(color: CPTheme.crimson.opacity(0.45), radius: 8, y: 4)
                    }

                    // Secondary quick buy pill
                    Button {
                        selectedMovieForNav = matchedMovie
                    } label: {
                        HStack(spacing: 6) {
                            Image(systemName: "ticket.fill")
                                .font(.system(size: 13))
                            Text("Comprar")
                                .font(.system(size: 14, weight: .bold, design: .rounded))
                        }
                        .foregroundStyle(.white)
                        .padding(.horizontal, 16)
                        .padding(.vertical, 10)
                        .background(Color.white.opacity(0.20))
                        .overlay(Capsule().stroke(Color.white.opacity(0.75), lineWidth: 1.2))
                        .clipShape(Capsule())
                    }
                }
                .padding(.top, 4)
            }
            .padding(.horizontal, 22)
            .padding(.bottom, 42)
        }
        .contentShape(Rectangle())
        .onTapGesture {
            selectedMovieForNav = matchedMovie
        }
    }
}

struct TrailerPreviewSheet: View {
    let movie: Movie
    let onBuyTickets: () -> Void
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            VStack(spacing: 18) {
                ZStack {
                    HDImage(movie.heroAsset)
                        .scaledToFill()
                        .frame(height: 230)
                        .clipped()
                        .overlay(Color.black.opacity(0.45))

                    VStack(spacing: 10) {
                        ZStack {
                            Circle()
                                .fill(CPTheme.crimson)
                                .frame(width: 64, height: 64)
                                .shadow(radius: 10)
                            Image(systemName: "play.fill")
                                .font(.system(size: 24))
                                .foregroundStyle(.white)
                                .offset(x: 2)
                        }
                        Text("Tráiler Oficial · \(movie.title)")
                            .font(.system(size: 15, weight: .bold, design: .rounded))
                            .foregroundStyle(.white)
                            .multilineTextAlignment(.center)
                            .padding(.horizontal, 20)
                        Text("Estreno \(movie.releaseDate) · Dir. \(movie.director)")
                            .font(.system(size: 11.5, weight: .medium))
                            .foregroundStyle(.white.opacity(0.85))
                    }
                }
                .clipShape(RoundedRectangle(cornerRadius: 14))

                VStack(alignment: .leading, spacing: 8) {
                    Text(movie.genre + " · \(movie.durationMin) min · \(movie.rating)")
                        .font(.system(size: 12, weight: .bold))
                        .foregroundStyle(CPTheme.crimson)

                    HStack(spacing: 6) {
                        ForEach(movie.formats) { fmt in
                            Text(fmt.rawValue)
                                .font(.system(size: 10, weight: .heavy))
                                .padding(.horizontal, 8)
                                .padding(.vertical, 3)
                                .background(CPTheme.navy.opacity(0.1))
                                .foregroundStyle(CPTheme.navy)
                                .clipShape(Capsule())
                        }
                    }

                    Text(movie.synopsis)
                        .font(.system(size: 14))
                        .foregroundStyle(CPTheme.textPrimary)
                        .lineSpacing(3)
                }

                Spacer()

                Button(action: onBuyTickets) {
                    Label("Ver horarios y comprar entradas", systemImage: "ticket.fill")
                        .font(.system(size: 16, weight: .bold, design: .rounded))
                        .foregroundStyle(.white)
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 14)
                        .background(CPTheme.crimson)
                        .clipShape(Capsule())
                }
            }
            .padding(16)
            .navigationTitle("Tráiler")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button { dismiss() } label: {
                        Image(systemName: "xmark")
                            .foregroundStyle(CPTheme.navy)
                    }
                }
            }
        }
        .presentationDetents([.medium, .large])
    }
}
