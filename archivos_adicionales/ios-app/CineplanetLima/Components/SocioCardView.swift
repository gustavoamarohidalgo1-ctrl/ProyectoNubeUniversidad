import SwiftUI

/// Exact Socio Cineplanet "Mis Visitas" circular donut ring & Blue Digital Membership Card
/// faithfully matching official Apple App Store iPhone Screenshot 4 (`appstore_04_socio_perfil.png`)
struct SocioVisitsRingView: View {
    let year: String
    let visits: Int
    let remainingForNextTier: Int
    let progress: Double

    var body: some View {
        VStack(spacing: 14) {
            Text("Mis Visitas")
                .font(.system(size: 19, weight: .bold, design: .rounded))
                .foregroundStyle(CPTheme.navy)

            ZStack {
                Circle()
                    .stroke(Color(hex: 0xD0D5DD), lineWidth: 13)
                    .frame(width: 174, height: 174)

                Circle()
                    .trim(from: 0, to: max(0.08, progress))
                    .stroke(CPTheme.navy, style: StrokeStyle(lineWidth: 13, lineCap: .butt))
                    .rotationEffect(.degrees(155))
                    .frame(width: 174, height: 174)
                    .animation(.easeInOut(duration: 0.5), value: progress)

                VStack(spacing: 2) {
                    Text(year)
                        .font(.system(size: 14, weight: .medium))
                        .foregroundStyle(CPTheme.navy)
                    Text("\(visits)")
                        .font(.system(size: 52, weight: .heavy, design: .rounded))
                        .foregroundStyle(CPTheme.navy)
                    Text("visitas")
                        .font(.system(size: 14, weight: .medium))
                        .foregroundStyle(CPTheme.navy)
                }
            }

            VStack(spacing: 4) {
                Text("+\(remainingForNextTier) visitas")
                    .font(.system(size: 28, weight: .heavy, design: .rounded))
                    .foregroundStyle(CPTheme.textPrimary)

                HStack(spacing: 4) {
                    Text("Serás")
                        .font(.system(size: 15, weight: .regular))
                        .foregroundStyle(CPTheme.textPrimary)
                    Text("Cliente Plata")
                        .font(.system(size: 15, weight: .bold))
                        .foregroundStyle(CPTheme.textPrimary)
                }
            }
        }
    }
}

/// Official Blue Rounded Digital "cineplanet socio" card with curved smile arc
struct SocioDigitalCardGraphic: View {
    var tierName: String = "Clásico"

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Text("cineplanet")
                .font(.system(size: 10, weight: .bold, design: .rounded))
                .foregroundStyle(.white.opacity(0.95))

            VStack(alignment: .leading, spacing: -2) {
                Text("socio")
                    .font(.system(size: 27, weight: .black, design: .rounded))
                    .foregroundStyle(.white)
                // Iconic Cineplanet Socio smile curve
                Path { path in
                    path.move(to: CGPoint(x: 4, y: 2))
                    path.addQuadCurve(to: CGPoint(x: 66, y: 2), control: CGPoint(x: 35, y: 14))
                }
                .stroke(Color.white, style: StrokeStyle(lineWidth: 3.2, lineCap: .round))
                .frame(width: 72, height: 11)
            }
            .padding(.top, 2)

            Spacer(minLength: 4)

            Text(tierName)
                .font(.system(size: 15, weight: .medium, design: .rounded))
                .foregroundStyle(.white.opacity(0.88))
        }
        .padding(14)
        .frame(width: 176, height: 114, alignment: .topLeading)
        .background(
            ZStack {
                LinearGradient(
                    colors: [CPTheme.blueSocio, CPTheme.blueSocioDark],
                    startPoint: .topLeading,
                    endPoint: .bottomTrailing
                )
                Circle()
                    .stroke(Color.black.opacity(0.12), lineWidth: 20)
                    .frame(width: 150, height: 150)
                    .offset(x: 48, y: 14)
            }
        )
        .clipShape(RoundedRectangle(cornerRadius: 14))
        .shadow(color: CPTheme.navy.opacity(0.28), radius: 10, x: 0, y: 6)
    }
}
