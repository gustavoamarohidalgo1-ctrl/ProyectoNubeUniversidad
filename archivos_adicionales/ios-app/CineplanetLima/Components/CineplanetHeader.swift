import SwiftUI

/// Official Cineplanet Perú iOS white header bar:
/// Centered lowercase bold navy `cineplanet` wordmark (on Home) or section title,
/// with outlined navy Profile & Search icons on the trailing edge.
struct CineplanetHeader: View {
    var title: String? = nil
    var showSearch: Bool = true
    var onProfileTap: () -> Void
    var onSearchTap: () -> Void

    var body: some View {
        VStack(spacing: 0) {
            ZStack {
                // Centered wordmark or section title
                if let title {
                    Text(title)
                        .font(.system(size: 19, weight: .bold, design: .rounded))
                        .foregroundStyle(CPTheme.navy)
                } else {
                    Text("cineplanet")
                        .font(.system(size: 23, weight: .heavy, design: .rounded))
                        .tracking(-0.6)
                        .foregroundStyle(CPTheme.navy)
                }

                // Trailing icons matching App Store screenshots 1 & 2
                HStack(spacing: 14) {
                    Spacer()
                    Button(action: onProfileTap) {
                        Image(systemName: "person.circle")
                            .font(.system(size: 23, weight: .light))
                            .foregroundStyle(CPTheme.navy)
                    }
                    .accessibilityLabel("Socio Cineplanet")

                    if showSearch {
                        Button(action: onSearchTap) {
                            Image(systemName: "magnifyingglass")
                                .font(.system(size: 21, weight: .regular))
                                .foregroundStyle(CPTheme.navy)
                        }
                        .accessibilityLabel("Buscar películas")
                    }
                }
            }
            .padding(.horizontal, 16)
            .frame(height: 50)
            .background(CPTheme.white)

            Divider()
                .background(CPTheme.divider)
        }
    }
}
