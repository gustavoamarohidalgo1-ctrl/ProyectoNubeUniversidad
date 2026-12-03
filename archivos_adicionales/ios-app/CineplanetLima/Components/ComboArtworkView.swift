import SwiftUI

/// Commercial HD studio photography container for Cineplanet Dulcería products (4:3 ratio)
struct ComboArtworkView: View {
    let combo: ComboItem
    var height: CGFloat? = nil
    var showBadge: Bool = true
    var cornerRadius: CGFloat = 10

    var body: some View {
        ZStack(alignment: .topLeading) {
            if let asset = combo.imageAsset {
                Group {
                    if let height {
                        HDImage(asset)
                            .scaledToFill()
                            .frame(height: height)
                            .frame(maxWidth: .infinity)
                    } else {
                        Color.white
                            .aspectRatio(4.0 / 3.0, contentMode: .fit)
                            .overlay(
                                HDImage(asset)
                                    .scaledToFill()
                            )
                    }
                }
                .background(Color.white)
                .clipped()
                .clipShape(RoundedRectangle(cornerRadius: cornerRadius, style: .continuous))
            } else {
                RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                    .fill(CPTheme.canvas)
                    .aspectRatio(4.0 / 3.0, contentMode: .fit)
                    .overlay(
                        Image(systemName: "popcorn.fill")
                            .font(.system(size: 32))
                            .foregroundStyle(CPTheme.navy.opacity(0.4))
                    )
            }

            if showBadge, let badge = combo.badge {
                Text(badge.uppercased())
                    .font(.system(size: 9, weight: .heavy, design: .rounded))
                    .tracking(0.3)
                    .foregroundStyle(.white)
                    .padding(.horizontal, 8)
                    .padding(.vertical, 3.5)
                    .background(badgeColor(for: badge))
                    .clipShape(Capsule())
                    .shadow(color: .black.opacity(0.18), radius: 3, y: 1)
                    .padding(7)
            }
        }
    }

    private func badgeColor(for badge: String) -> Color {
        if badge.localizedCaseInsensitiveContains("prime") {
            return CPTheme.goldPrime
        }
        return CPTheme.crimson
    }
}
