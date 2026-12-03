import SwiftUI

struct SearchSheetView: View {
    @Environment(\.dismiss) private var dismiss
    @State private var query: String = ""

    private var results: [Movie] {
        let trimmed = query.trimmingCharacters(in: .whitespacesAndNewlines)
        if trimmed.isEmpty { return MockCatalog.movies }
        return MockCatalog.movies.filter {
            $0.title.localizedCaseInsensitiveContains(trimmed)
                || $0.genre.localizedCaseInsensitiveContains(trimmed)
        }
    }

    var body: some View {
        NavigationStack {
            List(results) { movie in
                NavigationLink(destination: MovieDetailView(movie: movie)) {
                    HStack(spacing: 12) {
                        HDImage(movie.posterAsset)
                            .scaledToFill()
                            .frame(width: 48, height: 68)
                            .clipShape(RoundedRectangle(cornerRadius: 6))

                        VStack(alignment: .leading, spacing: 3) {
                            Text(movie.title)
                                .font(.system(size: 15, weight: .bold, design: .rounded))
                                .foregroundStyle(CPTheme.textPrimary)
                            Text("\(movie.genre) · \(movie.durationMin) min")
                                .font(.system(size: 12))
                                .foregroundStyle(CPTheme.textMuted)
                        }
                    }
                    .padding(.vertical, 2)
                }
            }
            .listStyle(.plain)
            .searchable(text: $query, prompt: "Buscar película en cartelera...")
            .navigationTitle("Buscar en Cineplanet")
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
    }
}
