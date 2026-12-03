import SwiftUI

/// Interactive cinema theater seat map with Pinch-to-Zoom, Zoom buttons, curved screen,
/// and dynamic seat icons (Accessibility, PRIME recliner, standard 2D/XTREME/INFINITY).
struct SeatMapView: View {
    let showtimeId: String
    let isPrimeRoom: Bool
    let selectedSeats: [String]
    let onToggleSeat: (String) -> Void

    @State private var zoomScale: CGFloat = 1.0
    @GestureState private var pinchFactor: CGFloat = 1.0

    private let rows = ["A", "B", "C", "D", "E", "F", "G", "H"]
    private let cols = Array(1...10)

    private var effectiveZoom: CGFloat {
        min(1.55, max(1.0, zoomScale * pinchFactor))
    }

    private var occupiedSeats: Set<String> {
        let seed = showtimeId.unicodeScalars.reduce(0) { $0 + Int($1.value) }
        var occupied = Set<String>()
        for (rIdx, row) in rows.enumerated() {
            for col in cols {
                if row == "A" && (col <= 2 || col >= 9) { continue }
                let h = (seed * 31 + rIdx * 17 + col * 13) % 19
                if h == 0 || h == 4 || (rIdx >= 3 && rIdx <= 5 && col >= 4 && col <= 7 && h < 6) {
                    occupied.insert("\(row)\(col)")
                }
            }
        }
        return occupied
    }

    var body: some View {
        VStack(spacing: 12) {
            // Zoom Toolbar (matching real Cineplanet mobile seat picker UX)
            HStack {
                Label("Pellizca o usa zoom para elegir mejor", systemImage: "hand.pinch")
                    .font(.system(size: 11, weight: .medium))
                    .foregroundStyle(CPTheme.textMuted)
                Spacer()
                HStack(spacing: 6) {
                    Button {
                        withAnimation(.spring(duration: 0.25)) { zoomScale = max(1.0, zoomScale - 0.25) }
                    } label: {
                        Image(systemName: "minus.magnifyingglass")
                            .font(.system(size: 13, weight: .bold))
                            .foregroundStyle(zoomScale > 1.0 ? CPTheme.navy : CPTheme.pillGray)
                            .padding(6)
                            .background(CPTheme.canvas)
                            .clipShape(Circle())
                    }
                    .disabled(zoomScale <= 1.0)

                    Text("\(Int(effectiveZoom * 100))%")
                        .font(.system(size: 11, weight: .bold, design: .monospaced))
                        .foregroundStyle(CPTheme.navy)
                        .frame(width: 38)

                    Button {
                        withAnimation(.spring(duration: 0.25)) { zoomScale = min(1.5, zoomScale + 0.25) }
                    } label: {
                        Image(systemName: "plus.magnifyingglass")
                            .font(.system(size: 13, weight: .bold))
                            .foregroundStyle(zoomScale < 1.5 ? CPTheme.navy : CPTheme.pillGray)
                            .padding(6)
                            .background(CPTheme.canvas)
                            .clipShape(Circle())
                    }
                    .disabled(zoomScale >= 1.5)
                }
            }

            // Zoomable Scrollable Theater Canvas
            ScrollView([.horizontal, .vertical], showsIndicators: false) {
                VStack(spacing: 14) {
                    // Curved Blue Screen Graphic
                    VStack(spacing: 4) {
                        Path { path in
                            path.move(to: CGPoint(x: 16, y: 14))
                            path.addQuadCurve(to: CGPoint(x: 284, y: 14), control: CGPoint(x: 150, y: 0))
                        }
                        .stroke(CPTheme.navy, style: StrokeStyle(lineWidth: 4, lineCap: .round))
                        .frame(width: 300, height: 18)

                        Text(isPrimeRoom ? "PANTALLA SALA PRIME" : "PANTALLA")
                            .font(.system(size: 11, weight: .heavy, design: .rounded))
                            .tracking(2.5)
                            .foregroundStyle(CPTheme.navy)
                    }

                    // Theater Seat Grid
                    VStack(spacing: 7) {
                        ForEach(rows, id: \.self) { row in
                            HStack(spacing: 4) {
                                Text(row)
                                    .font(.system(size: 11, weight: .bold))
                                    .foregroundStyle(CPTheme.textMuted)
                                    .frame(width: 14)

                                ForEach(cols, id: \.self) { col in
                                    let seatId = "\(row)\(col)"
                                    let isOccupied = occupiedSeats.contains(seatId)
                                    let isSelected = selectedSeats.contains(seatId)
                                    let isAccessible = row == "A" && (col <= 2 || col >= 9)

                                    Button {
                                        onToggleSeat(seatId)
                                    } label: {
                                        ZStack {
                                            RoundedRectangle(cornerRadius: isPrimeRoom ? 7 : 5)
                                                .fill(
                                                    isOccupied
                                                        ? Color(hex: 0xD5DAE2)
                                                        : isSelected
                                                            ? CPTheme.crimson
                                                            : isAccessible
                                                                ? Color(hex: 0xE6F0FA)
                                                                : Color.white
                                                )
                                                .overlay(
                                                    RoundedRectangle(cornerRadius: isPrimeRoom ? 7 : 5)
                                                        .stroke(
                                                            isOccupied
                                                                ? Color.clear
                                                                : isSelected
                                                                    ? CPTheme.crimson
                                                                    : CPTheme.navy.opacity(0.65),
                                                            lineWidth: 1.2
                                                        )
                                                )

                                            if isAccessible && !isSelected {
                                                Image(systemName: "figure.roll")
                                                    .font(.system(size: 11, weight: .bold))
                                                    .foregroundStyle(CPTheme.navy)
                                            } else if isPrimeRoom && !isSelected && !isOccupied {
                                                Image(systemName: "chair.lounge.fill")
                                                    .font(.system(size: 10))
                                                    .foregroundStyle(CPTheme.navy.opacity(0.7))
                                            } else {
                                                Text(isSelected ? seatId : "\(col)")
                                                    .font(.system(size: isSelected ? 9 : 10, weight: .bold, design: .rounded))
                                                    .foregroundStyle(isSelected ? .white : isOccupied ? Color(hex: 0x8C95A2) : CPTheme.navy)
                                            }
                                        }
                                        .frame(width: 26 * effectiveZoom, height: 27 * effectiveZoom)
                                    }
                                    .disabled(isOccupied)
                                    .padding(.trailing, (col == 3 || col == 7) ? 8 * effectiveZoom : 0)
                                }

                                Text(row)
                                    .font(.system(size: 11, weight: .bold))
                                    .foregroundStyle(CPTheme.textMuted)
                                    .frame(width: 14)
                            }
                        }
                    }
                }
                .padding(.vertical, 6)
                .frame(maxWidth: .infinity)
            }
            .gesture(
                MagnifyGesture()
                    .updating($pinchFactor) { value, state, _ in
                        state = value.magnification
                    }
                    .onEnded { value in
                        zoomScale = min(1.5, max(1.0, zoomScale * value.magnification))
                    }
            )
            .sensoryFeedback(.selection, trigger: selectedSeats)

            // Seat Legend
            Divider()
            HStack(spacing: 14) {
                legendItem(color: .white, border: CPTheme.navy, label: "Libre")
                legendItem(color: CPTheme.crimson, border: CPTheme.crimson, label: "Tu butaca")
                legendItem(color: Color(hex: 0xD5DAE2), border: .clear, label: "Ocupada")
                HStack(spacing: 4) {
                    Image(systemName: isPrimeRoom ? "chair.lounge.fill" : "figure.roll")
                        .font(.system(size: 11, weight: .bold))
                        .foregroundStyle(CPTheme.navy)
                    Text(isPrimeRoom ? "Prime" : "Acces.")
                        .font(.system(size: 11))
                        .foregroundStyle(CPTheme.textMuted)
                }
            }
        }
        .padding(14)
        .background(Color.white)
        .clipShape(RoundedRectangle(cornerRadius: 14))
        .shadow(color: .black.opacity(0.05), radius: 6, y: 2)
    }

    private func legendItem(color: Color, border: Color, label: String) -> some View {
        HStack(spacing: 5) {
            RoundedRectangle(cornerRadius: 3)
                .fill(color)
                .frame(width: 14, height: 14)
                .overlay(RoundedRectangle(cornerRadius: 3).stroke(border, lineWidth: 1))
            Text(label)
                .font(.system(size: 11))
                .foregroundStyle(CPTheme.textMuted)
        }
    }
}
