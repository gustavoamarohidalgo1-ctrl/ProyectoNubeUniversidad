import CoreImage.CIFilterBuiltins
import SwiftUI

/// Native CoreImage sharp QR Code generator (no external packages needed)
struct QRCodeView: View {
    let payload: String
    var size: CGFloat = 156

    private let context = CIContext()
    private let filter = CIFilter.qrCodeGenerator()

    var body: some View {
        if let image = generateQR(from: payload) {
            Image(uiImage: image)
                .interpolation(.none)
                .resizable()
                .scaledToFit()
                .frame(width: size, height: size)
                .padding(10)
                .background(Color.white)
                .clipShape(RoundedRectangle(cornerRadius: 12))
                .overlay(
                    RoundedRectangle(cornerRadius: 12)
                        .stroke(CPTheme.divider, lineWidth: 1)
                )
        } else {
            Image(systemName: "qrcode")
                .font(.system(size: size * 0.6))
                .foregroundStyle(CPTheme.navy)
        }
    }

    private func generateQR(from string: String) -> UIImage? {
        filter.message = Data(string.utf8)
        filter.correctionLevel = "M"
        guard let outputImage = filter.outputImage else { return nil }
        guard let cgImage = context.createCGImage(outputImage, from: outputImage.extent) else { return nil }
        return UIImage(cgImage: cgImage)
    }
}

/// Official Cineplanet Digital Pass with DUAL QR codes (Sala Entradas + Despacho Dulcería),
/// Apple Wallet pass sheet, HD Dulcería thumbnails, and collapsible technical transaction details.
struct DigitalPassView: View {
    let pass: TicketPass
    var onDone: (() -> Void)? = nil

    @State private var selectedQRTab: Int = 0 // 0 = Entradas, 1 = Dulcería
    @State private var showAppleWalletSheet: Bool = false
    @State private var showTechnicalDetails: Bool = false

    private var hasSeparateDulceriaQR: Bool {
        !pass.combos.isEmpty && pass.dulceriaCode != nil && pass.dulceriaCode != pass.bookingCode
    }

    var body: some View {
        ScrollView {
            VStack(spacing: 16) {
                // Status confirmation banner
                HStack(spacing: 12) {
                    Image(systemName: pass.telemetry.functionalStatus == .lento ? "clock.badge.checkmark.fill" : "checkmark.circle.fill")
                        .font(.system(size: 30))
                        .foregroundStyle(.white)
                    VStack(alignment: .leading, spacing: 2) {
                        Text(pass.telemetry.functionalStatus == .lento
                             ? "COMPRA CONFIRMADA · PROCESADA CON DEMORA"
                             : "¡COMPRA CONFIRMADA!")
                            .font(.system(size: 11, weight: .heavy))
                            .foregroundStyle(.white.opacity(0.88))
                        Text("Tus códigos QR digitales están listos")
                            .font(.system(size: 18, weight: .bold, design: .rounded))
                            .foregroundStyle(.white)
                    }
                    Spacer()
                }
                .padding(16)
                .background(pass.telemetry.functionalStatus == .lento ? CPTheme.warnAmber : CPTheme.navy)
                .clipShape(RoundedRectangle(cornerRadius: 14))

                // Cineplanet Digital Ticket Card
                VStack(spacing: 0) {
                    HStack(spacing: 12) {
                        HDImage(pass.posterAsset)
                            .scaledToFill()
                            .frame(width: 60, height: 84)
                            .clipShape(RoundedRectangle(cornerRadius: 8))

                        VStack(alignment: .leading, spacing: 4) {
                            HStack(spacing: 6) {
                                Text(pass.formatLabel)
                                    .font(.system(size: 10, weight: .heavy))
                                    .padding(.horizontal, 8)
                                    .padding(.vertical, 3)
                                    .background(CPTheme.crimson)
                                    .foregroundStyle(.white)
                                    .clipShape(Capsule())
                                Text(pass.receiptType)
                                    .font(.system(size: 10, weight: .semibold))
                                    .foregroundStyle(CPTheme.textMuted)
                            }

                            Text(pass.movieTitle)
                                .font(.system(size: 16, weight: .bold, design: .rounded))
                                .foregroundStyle(CPTheme.textPrimary)
                                .lineLimit(2)

                            Label("\(pass.cinemaName) · \(pass.room)", systemImage: "mappin.and.ellipse")
                                .font(.system(size: 12, weight: .semibold))
                                .foregroundStyle(CPTheme.navy)

                            Label("\(pass.dateLabel) · \(pass.time)", systemImage: "clock")
                                .font(.system(size: 12))
                                .foregroundStyle(CPTheme.textMuted)
                        }
                        Spacer()
                    }
                    .padding(16)

                    // Perforated ticket divider
                    HStack(spacing: 6) {
                        Circle().fill(CPTheme.canvas).frame(width: 16, height: 16).offset(x: -8)
                        Rectangle()
                            .stroke(style: StrokeStyle(lineWidth: 1, dash: [5, 4]))
                            .foregroundStyle(CPTheme.divider)
                            .frame(height: 1)
                        Circle().fill(CPTheme.canvas).frame(width: 16, height: 16).offset(x: 8)
                    }

                    // Seats + Total + Dual QR Section
                    VStack(spacing: 14) {
                        HStack {
                            VStack(alignment: .leading, spacing: 2) {
                                Text("BUTACAS")
                                    .font(.system(size: 10, weight: .bold))
                                    .foregroundStyle(CPTheme.textMuted)
                                Text(pass.seats.joined(separator: ", "))
                                    .font(.system(size: 16, weight: .heavy, design: .rounded))
                                    .foregroundStyle(CPTheme.crimson)
                            }
                            Spacer()
                            VStack(alignment: .trailing, spacing: 2) {
                                Text("TOTAL PAGADO")
                                    .font(.system(size: 10, weight: .bold))
                                    .foregroundStyle(CPTheme.textMuted)
                                Text(String(format: "S/ %.2f", pass.totalAmount))
                                    .font(.system(size: 16, weight: .heavy, design: .rounded))
                                    .foregroundStyle(CPTheme.navy)
                            }
                        }

                        if !pass.combos.isEmpty {
                            VStack(alignment: .leading, spacing: 8) {
                                Label("Dulcería incluida (Retiro Express)", systemImage: "popcorn.fill")
                                    .font(.system(size: 11.5, weight: .bold))
                                    .foregroundStyle(CPTheme.navy)
                                ForEach(pass.combos) { line in
                                    HStack(spacing: 10) {
                                        if let asset = line.imageAsset {
                                            HDImage(asset)
                                                .scaledToFill()
                                                .frame(width: 44, height: 34)
                                                .clipShape(RoundedRectangle(cornerRadius: 6))
                                        }
                                        VStack(alignment: .leading, spacing: 1) {
                                            Text("\(line.quantity)× \(line.name)")
                                                .font(.system(size: 12, weight: .bold))
                                                .foregroundStyle(CPTheme.textPrimary)
                                            if let note = line.customizationNote {
                                                Text(note)
                                                    .font(.system(size: 10))
                                                    .foregroundStyle(CPTheme.crimson)
                                            }
                                        }
                                        Spacer()
                                        Text(String(format: "S/ %.2f", line.subtotal))
                                            .font(.system(size: 12, weight: .bold))
                                            .foregroundStyle(CPTheme.navy)
                                    }
                                }
                            }
                            .padding(10)
                            .background(CPTheme.canvas)
                            .clipShape(RoundedRectangle(cornerRadius: 10))
                        }

                        // Dual QR Switcher (Entradas vs Dulcería)
                        if hasSeparateDulceriaQR {
                            Picker("Código QR", selection: $selectedQRTab) {
                                Text("QR Ingreso Sala").tag(0)
                                Text("QR Dulcería").tag(1)
                            }
                            .pickerStyle(.segmented)
                        }

                        let activeCode = (selectedQRTab == 1 ? pass.dulceriaCode : nil) ?? pass.bookingCode
                        let qrTitle = selectedQRTab == 1
                            ? "Muestra este QR en el módulo Express de Dulcería en \(pass.cinemaName)."
                            : "Muestra este QR directo al ingreso de \(pass.room). ¡Disfruta la función!"

                        QRCodeView(payload: "CINEPLANET|\(activeCode)|\(pass.complexCode)|\(pass.seats.joined(separator: ","))")

                        Text(activeCode)
                            .font(.system(size: 15, weight: .heavy, design: .monospaced))
                            .foregroundStyle(CPTheme.textPrimary)

                        Text(qrTitle)
                            .font(.system(size: 11.5))
                            .foregroundStyle(CPTheme.textMuted)
                            .multilineTextAlignment(.center)

                        // Apple Wallet Native-style button
                        Button {
                            showAppleWalletSheet = true
                        } label: {
                            HStack(spacing: 8) {
                                Image(systemName: "wallet.pass.fill")
                                    .font(.system(size: 15))
                                    .foregroundStyle(.white)
                                Text("Agregar a Apple Wallet")
                                    .font(.system(size: 13, weight: .bold))
                                    .foregroundStyle(.white)
                            }
                            .padding(.horizontal, 18)
                            .padding(.vertical, 10)
                            .background(Color.black)
                            .clipShape(RoundedRectangle(cornerRadius: 10))
                        }
                    }
                    .padding(16)
                }
                .background(Color.white)
                .clipShape(RoundedRectangle(cornerRadius: 16))
                .shadow(color: .black.opacity(0.08), radius: 10, y: 4)

                // Discreet Collapsible Technical Transaction Details (W3C Trace for live SRE demos)
                DisclosureGroup(isExpanded: $showTechnicalDetails) {
                    VStack(alignment: .leading, spacing: 10) {
                        HStack {
                            Text("Estado del canal")
                                .font(.system(size: 11, weight: .semibold))
                                .foregroundStyle(CPTheme.textMuted)
                            Spacer()
                            Text(pass.telemetry.mode == .liveAPI ? "Azure Cloud Live" : "Local")
                                .font(.system(size: 10, weight: .heavy))
                                .padding(.horizontal, 8)
                                .padding(.vertical, 3)
                                .background(pass.telemetry.mode == .liveAPI ? CPTheme.okGreen.opacity(0.16) : CPTheme.warnAmber.opacity(0.18))
                                .foregroundStyle(pass.telemetry.mode == .liveAPI ? CPTheme.okGreen : CPTheme.warnAmber)
                                .clipShape(Capsule())
                        }
                        .padding(.top, 6)

                        LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 8) {
                            telemetryCell(title: "ENDPOINT", value: pass.telemetry.endpoint)
                            telemetryCell(title: "HTTP / LATENCIA", value: "\(pass.telemetry.httpStatus) · \(pass.telemetry.latencyMs) ms")
                            telemetryCell(title: "COMPLEJO", value: pass.complexCode)
                            telemetryCell(title: "TRACE ID W3C", value: "\(pass.telemetry.traceId.prefix(14))…")
                        }

                        Text(pass.telemetry.detail)
                            .font(.system(size: 11))
                            .foregroundStyle(CPTheme.textMuted)
                    }
                } label: {
                    HStack(spacing: 8) {
                        Image(systemName: "doc.text.magnifyingglass")
                            .font(.system(size: 13))
                            .foregroundStyle(CPTheme.textMuted)
                        Text("Detalles técnicos de transacción")
                            .font(.system(size: 12, weight: .semibold, design: .rounded))
                            .foregroundStyle(CPTheme.textMuted)
                    }
                }
                .tint(CPTheme.navy)
                .padding(14)
                .background(Color.white)
                .clipShape(RoundedRectangle(cornerRadius: 12))

                if let onDone {
                    Button(action: onDone) {
                        Text("Listo · Volver a Cineplanet")
                            .font(.system(size: 16, weight: .bold, design: .rounded))
                            .foregroundStyle(.white)
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 14)
                            .background(CPTheme.navyCTA)
                            .clipShape(RoundedRectangle(cornerRadius: 12))
                    }
                }
            }
            .padding(16)
        }
        .background(CPTheme.canvas)
        .sheet(isPresented: $showAppleWalletSheet) {
            AppleWalletPassPreviewSheet(pass: pass)
        }
    }

    private func telemetryCell(title: String, value: String) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(title)
                .font(.system(size: 9, weight: .bold))
                .foregroundStyle(CPTheme.textMuted)
            Text(value)
                .font(.system(size: 11, weight: .bold, design: .monospaced))
                .foregroundStyle(CPTheme.textPrimary)
                .lineLimit(1)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(8)
        .background(CPTheme.canvas)
        .clipShape(RoundedRectangle(cornerRadius: 8))
    }
}

/// Interactive Apple Wallet Event Ticket Preview Sheet
struct AppleWalletPassPreviewSheet: View {
    let pass: TicketPass
    @Environment(\.dismiss) private var dismiss
    @State private var addedConfirm: Bool = false

    var body: some View {
        NavigationStack {
            VStack(spacing: 20) {
                VStack(spacing: 0) {
                    // Wallet Card Header
                    HStack {
                        Text("cineplanet")
                            .font(.system(size: 20, weight: .black, design: .rounded))
                            .foregroundStyle(.white)
                        Spacer()
                        VStack(alignment: .trailing, spacing: 1) {
                            Text("FUNCIÓN")
                                .font(.system(size: 9, weight: .bold))
                                .foregroundStyle(.white.opacity(0.7))
                            Text(pass.time)
                                .font(.system(size: 15, weight: .heavy, design: .rounded))
                                .foregroundStyle(.white)
                        }
                    }
                    .padding(18)

                    // Poster strip + Movie Title
                    HStack(spacing: 12) {
                        VStack(alignment: .leading, spacing: 4) {
                            Text(pass.formatLabel)
                                .font(.system(size: 10, weight: .heavy))
                                .foregroundStyle(Color(hex: 0xFF7AA2))
                            Text(pass.movieTitle)
                                .font(.system(size: 18, weight: .heavy, design: .rounded))
                                .foregroundStyle(.white)
                                .lineLimit(2)
                            Text(pass.cinemaName)
                                .font(.system(size: 13, weight: .medium))
                                .foregroundStyle(.white.opacity(0.85))
                        }
                        Spacer()
                        HDImage(pass.posterAsset)
                            .scaledToFill()
                            .frame(width: 54, height: 76)
                            .clipShape(RoundedRectangle(cornerRadius: 6))
                    }
                    .padding(.horizontal, 18)

                    // Wallet Metadata Row
                    HStack {
                        walletField("SALA", pass.room)
                        Spacer()
                        walletField("BUTACAS", pass.seats.joined(separator: ", "))
                        Spacer()
                        walletField("FECHA", pass.dateLabel)
                    }
                    .padding(18)

                    // Wallet White QR Footer
                    VStack(spacing: 6) {
                        QRCodeView(payload: "WALLET|\(pass.bookingCode)|\(pass.complexCode)", size: 132)
                        Text(pass.bookingCode)
                            .font(.system(size: 12, weight: .bold, design: .monospaced))
                            .foregroundStyle(.white.opacity(0.85))
                    }
                    .padding(.bottom, 20)
                }
                .background(
                    LinearGradient(
                        colors: [CPTheme.navy, CPTheme.navyDeep],
                        startPoint: .topLeading,
                        endPoint: .bottomTrailing
                    )
                )
                .clipShape(RoundedRectangle(cornerRadius: 18))
                .shadow(color: .black.opacity(0.25), radius: 14, y: 6)

                if addedConfirm {
                    Label("Pase añadido a Apple Wallet", systemImage: "checkmark.circle.fill")
                        .font(.system(size: 13.5, weight: .bold))
                        .foregroundStyle(CPTheme.okGreen)
                }

                Spacer()
            }
            .padding(20)
            .background(Color(hex: 0x111827).ignoresSafeArea())
            .navigationTitle("Apple Wallet")
            .navigationBarTitleDisplayMode(.inline)
            .toolbarColorScheme(.dark, for: .navigationBar)
            .toolbarBackground(.visible, for: .navigationBar)
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button("Cancelar") { dismiss() }
                        .foregroundStyle(.white)
                }
                ToolbarItem(placement: .topBarTrailing) {
                    Button(addedConfirm ? "Listo" : "Añadir") {
                        if addedConfirm { dismiss() } else { addedConfirm = true }
                    }
                    .fontWeight(.bold)
                    .foregroundStyle(.white)
                }
            }
        }
        .presentationDetents([.large])
    }

    private func walletField(_ title: String, _ value: String) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(title)
                .font(.system(size: 9, weight: .bold))
                .foregroundStyle(.white.opacity(0.65))
            Text(value)
                .font(.system(size: 13, weight: .bold, design: .rounded))
                .foregroundStyle(.white)
        }
    }
}
