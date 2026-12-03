import Combine
import SwiftUI

/// Complete 4-Step iOS Ticket Purchase Modal Flow:
/// - Real ticking 05:00 seat reservation countdown timer
/// - 1. Pinch-to-zoom Seat Map → 2. Entradas + Yape Promos + 2x1 Interbank + Socio Vouchers
/// - 3. Dulcería HD with Flavor Customization → 4. Pago Seguro (Yape / Plin / Agora Pay / Tarjeta + Boleta/Factura)
/// - Discreet collapsible Cloud network options for live SRE demonstrations
struct BookingFlowView: View {
    let movie: Movie
    let showtime: Showtime
    let onClose: () -> Void

    @Environment(CineplanetStore.self) private var store
    @State private var step: Int = 1
    @State private var promoInput: String = ""
    @State private var promoFeedback: (ok: Bool, message: String)?
    @State private var paymentMethod: String = "Yape"
    @State private var secondsRemaining: Int = 300
    @State private var customizingCombo: ComboItem?
    @State private var showNetworkOptions: Bool = false

    private let timer = Timer.publish(every: 1, on: .main, in: .common).autoconnect()
    private let stepIcons = ["chair.lounge", "ticket", "popcorn", "creditcard"]
    private let stepTitles = ["Butacas", "Entradas", "Dulcería", "Pago"]

    private let paymentOptions: [(name: String, subtitle: String, icon: String, color: Color)] = [
        ("Yape", "Pago inmediato con tu celular", "iphone.radiowaves.left.and.right", Color(hex: 0x742284)),
        ("Plin", "Transferencia QR sin comisiones", "qrcode.viewfinder", Color(hex: 0x00A99D)),
        ("Agora Pay", "Beneficios exclusivos Intercorp", "sparkles", Color(hex: 0x0066CC)),
        ("Tarjeta Crédito / Débito", "Visa / Mastercard ·••• 4242", "creditcard.fill", CPTheme.navy),
    ]

    private var formattedTimer: String {
        let mins = secondsRemaining / 60
        let secs = secondsRemaining % 60
        return String(format: "%02d:%02d", mins, secs)
    }

    var body: some View {
        VStack(spacing: 0) {
            // Official White Modal Header with X, Step Title, Live 05:00 Seat Hold Timer & Total Pill
            HStack(spacing: 8) {
                Button(action: onClose) {
                    Image(systemName: "xmark")
                        .font(.system(size: 19, weight: .semibold))
                        .foregroundStyle(CPTheme.navy)
                }

                Spacer()

                Text(store.latestIssuedPass != nil ? "Mis Códigos QR" : stepTitles[step - 1])
                    .font(.system(size: 18, weight: .heavy, design: .rounded))
                    .foregroundStyle(CPTheme.navy)

                Spacer()

                if store.latestIssuedPass == nil && !store.selectedSeats.isEmpty {
                    HStack(spacing: 4) {
                        Image(systemName: "timer")
                            .font(.system(size: 11, weight: .bold))
                        Text(formattedTimer)
                            .font(.system(size: 12, weight: .heavy, design: .monospaced))
                    }
                    .foregroundStyle(secondsRemaining < 60 ? .white : CPTheme.navy)
                    .padding(.horizontal, 9)
                    .padding(.vertical, 5)
                    .background(secondsRemaining < 60 ? CPTheme.crimson : Color(hex: 0xE8F1FC))
                    .clipShape(Capsule())
                } else {
                    Text(String(format: "S/%.2f", store.bookingGrandTotal))
                        .font(.system(size: 12, weight: .bold, design: .rounded))
                        .foregroundStyle(.white)
                        .padding(.horizontal, 10)
                        .padding(.vertical, 5)
                        .background(CPTheme.crimson)
                        .clipShape(Capsule())
                }
            }
            .padding(.horizontal, 16)
            .frame(height: 52)
            .background(CPTheme.white)

            Divider().background(CPTheme.divider)

            if let issuedPass = store.latestIssuedPass {
                DigitalPassView(pass: issuedPass, onDone: onClose)
            } else {
                // Compact Movie + Complex + Live Total Sub-header
                HStack(spacing: 10) {
                    VStack(alignment: .leading, spacing: 2) {
                        Text(movie.title)
                            .font(.system(size: 14, weight: .heavy, design: .rounded))
                            .foregroundStyle(CPTheme.navy)
                            .lineLimit(1)
                        Text("\(store.selectedCinema.name) · \(showtime.room) · \(showtime.time) (\(showtime.format.rawValue))")
                            .font(.system(size: 11, weight: .medium))
                            .foregroundStyle(CPTheme.textMuted)
                    }
                    Spacer()
                    Text(String(format: "S/%.2f", store.bookingGrandTotal))
                        .font(.system(size: 14, weight: .black, design: .rounded))
                        .foregroundStyle(CPTheme.crimson)
                }
                .padding(.horizontal, 16)
                .padding(.vertical, 8)
                .background(CPTheme.white)

                // 4-Step Cineplanet Progress Strip
                HStack(spacing: 0) {
                    ForEach(1...4, id: \.self) { idx in
                        let active = idx == step
                        let done = idx < step
                        VStack(spacing: 3) {
                            Image(systemName: stepIcons[idx - 1])
                                .font(.system(size: 17, weight: active ? .bold : .regular))
                                .foregroundStyle(active ? CPTheme.crimson : done ? CPTheme.navy : Color(hex: 0xC6CCD6))
                            Text(stepTitles[idx - 1])
                                .font(.system(size: 10, weight: active ? .bold : .medium))
                                .foregroundStyle(active ? CPTheme.crimson : done ? CPTheme.navy : Color(hex: 0xC6CCD6))
                        }
                        .frame(maxWidth: .infinity)
                        if idx < 4 {
                            Rectangle().fill(CPTheme.divider).frame(width: 1, height: 22)
                        }
                    }
                }
                .padding(.vertical, 8)
                .background(Color(hex: 0xF8F9FB))

                Divider().background(CPTheme.divider)

                ScrollView {
                    VStack(spacing: 14) {
                        switch step {
                        case 1:
                            step1Seats
                        case 2:
                            step2Tickets
                        case 3:
                            step3Dulceria
                        default:
                            step4Payment
                        }
                    }
                    .padding(16)
                }
                .background(CPTheme.canvas)

                // Sticky Official Navy/Crimson Bottom Bar
                HStack(spacing: 0) {
                    if step > 1 {
                        Button {
                            withAnimation { step -= 1 }
                        } label: {
                            Image(systemName: "chevron.left")
                                .font(.system(size: 16, weight: .bold))
                                .foregroundStyle(.white)
                                .frame(width: 52, height: 50)
                                .background(CPTheme.navyDeep)
                        }
                    }

                    Button {
                        if step < 4 {
                            withAnimation { step += 1 }
                        } else {
                            Task {
                                _ = await store.confirmPurchase(movie: movie, showtime: showtime)
                            }
                        }
                    } label: {
                        HStack(spacing: 8) {
                            if store.isProcessingPayment {
                                ProgressView().tint(.white)
                            }
                            Text(primaryCTALabel)
                                .font(.system(size: 16, weight: .bold, design: .rounded))
                                .foregroundStyle(.white)
                        }
                        .frame(maxWidth: .infinity)
                        .frame(height: 50)
                        .background(canAdvance ? (step == 4 ? CPTheme.crimson : CPTheme.navyCTA) : CPTheme.pillGray)
                    }
                    .disabled(!canAdvance || store.isProcessingPayment)
                }
                .background(CPTheme.navyCTA)
            }
        }
        .onReceive(timer) { _ in
            if store.latestIssuedPass == nil && !store.selectedSeats.isEmpty && secondsRemaining > 0 {
                secondsRemaining -= 1
            }
        }
        .sheet(item: $customizingCombo) { combo in
            ComboFlavorSheet(combo: combo)
        }
    }

    private var canAdvance: Bool {
        switch step {
        case 1: return !store.selectedSeats.isEmpty
        case 2: return store.totalTicketsAssigned == store.selectedSeats.count && store.totalTicketsAssigned > 0
        default: return true
        }
    }

    private var primaryCTALabel: String {
        switch step {
        case 1: return store.selectedSeats.isEmpty ? "Selecciona al menos 1 butaca" : "Continuar (\(store.selectedSeats.count) butaca\(store.selectedSeats.count == 1 ? "" : "s"))"
        case 2: return "Continuar a Dulcería"
        case 3: return "Continuar al Pago"
        default: return String(format: "Pagar · S/ %.2f", store.bookingGrandTotal)
        }
    }

    // MARK: - Step 1: Zoomable Seat Map
    private var step1Seats: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack {
                Text("Elige tus butacas")
                    .font(.system(size: 18, weight: .heavy, design: .rounded))
                    .foregroundStyle(CPTheme.navy)
                Spacer()
                if !store.selectedSeats.isEmpty {
                    Text(store.selectedSeats.joined(separator: ", "))
                        .font(.system(size: 12, weight: .heavy))
                        .foregroundStyle(CPTheme.crimson)
                        .padding(.horizontal, 10)
                        .padding(.vertical, 4)
                        .background(CPTheme.crimson.opacity(0.12))
                        .clipShape(Capsule())
                }
            }

            SeatMapView(
                showtimeId: showtime.id,
                isPrimeRoom: showtime.format == .prime,
                selectedSeats: store.selectedSeats,
                onToggleSeat: { store.toggleSeat($0) }
            )
        }
    }

    // MARK: - Step 2: Tickets + Yape Promos + 2x1 Interbank + Redeemed Socio Vouchers
    private var step2Tickets: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text("Asigna \(store.selectedSeats.count) entrada(s)")
                .font(.system(size: 18, weight: .heavy, design: .rounded))
                .foregroundStyle(CPTheme.navy)

            VStack(spacing: 0) {
                ticketStepperRow(
                    title: "General \(showtime.format.rawValue)",
                    price: showtime.basePrice,
                    count: store.generalTickets,
                    onMinus: { if store.generalTickets > 0 { store.generalTickets -= 1 } },
                    onPlus: { if store.totalTicketsAssigned < store.selectedSeats.count { store.generalTickets += 1 } }
                )
                Divider()
                ticketStepperRow(
                    title: "Socio Cineplanet (-20%)",
                    price: showtime.basePrice * 0.80,
                    count: store.socioTickets,
                    onMinus: { if store.socioTickets > 0 { store.socioTickets -= 1 } },
                    onPlus: { if store.totalTicketsAssigned < store.selectedSeats.count { store.socioTickets += 1 } }
                )
                Divider()
                ticketStepperRow(
                    title: "Niño / Adulto Mayor (-28%)",
                    price: showtime.basePrice * 0.72,
                    count: store.childTickets,
                    onMinus: { if store.childTickets > 0 { store.childTickets -= 1 } },
                    onPlus: { if store.totalTicketsAssigned < store.selectedSeats.count { store.childTickets += 1 } }
                )
            }
            .padding(14)
            .background(Color.white)
            .clipShape(RoundedRectangle(cornerRadius: 12))

            // Promociones y Canjes (Yape Promos + 2x1 Interbank + Socio Vouchers)
            VStack(alignment: .leading, spacing: 12) {
                Label("Canjea tus códigos y Promociones", systemImage: "tag.fill")
                    .font(.system(size: 14, weight: .bold, design: .rounded))
                    .foregroundStyle(CPTheme.navy)

                HStack(spacing: 8) {
                    TextField("Código promocional (ej. YAPE26)", text: $promoInput)
                        .textInputAutocapitalization(.characters)
                        .autocorrectionDisabled()
                        .font(.system(size: 13, weight: .semibold, design: .monospaced))
                        .padding(10)
                        .background(CPTheme.canvas)
                        .clipShape(RoundedRectangle(cornerRadius: 8))

                    Button {
                        if store.yapePromoApplied && promoInput.trimmingCharacters(in: .whitespaces).isEmpty {
                            store.clearPromoCode()
                            promoFeedback = nil
                        } else {
                            promoFeedback = store.applyPromoCode(promoInput)
                        }
                    } label: {
                        Text(store.yapePromoApplied ? "Aplicado ✓" : "Canjear")
                            .font(.system(size: 13, weight: .bold))
                            .foregroundStyle(.white)
                            .padding(.horizontal, 14)
                            .padding(.vertical, 10)
                            .background(store.yapePromoApplied ? CPTheme.okGreen : CPTheme.crimson)
                            .clipShape(RoundedRectangle(cornerRadius: 8))
                    }
                }

                // Quick promo suggestion chips
                HStack(spacing: 8) {
                    ForEach(["YAPE26", "SOCIO20"], id: \.self) { code in
                        let selected = store.appliedPromoCode == code
                        Button {
                            promoInput = code
                            promoFeedback = store.applyPromoCode(code)
                        } label: {
                            HStack(spacing: 4) {
                                Image(systemName: selected ? "checkmark.circle.fill" : "tag")
                                    .font(.system(size: 10, weight: .bold))
                                Text(code)
                                    .font(.system(size: 11, weight: .bold, design: .monospaced))
                            }
                            .foregroundStyle(selected ? .white : CPTheme.navy)
                            .padding(.horizontal, 10)
                            .padding(.vertical, 5)
                            .background(selected ? CPTheme.okGreen : CPTheme.canvas)
                            .clipShape(Capsule())
                        }
                        .buttonStyle(.plain)
                    }
                    Spacer()
                    if store.yapePromoApplied {
                        Button("Quitar") {
                            store.clearPromoCode()
                            promoInput = ""
                            promoFeedback = nil
                        }
                        .font(.system(size: 11, weight: .bold))
                        .foregroundStyle(CPTheme.textMuted)
                    }
                }

                if let feedback = promoFeedback {
                    Text(feedback.message)
                        .font(.system(size: 11, weight: .semibold))
                        .foregroundStyle(feedback.ok ? CPTheme.okGreen : CPTheme.errorRed)
                }

                Divider()

                // 2x1 Interbank Toggle
                Toggle(isOn: Binding(
                    get: { store.interbank2x1Applied },
                    set: { store.interbank2x1Applied = $0 }
                )) {
                    VStack(alignment: .leading, spacing: 2) {
                        Text("Beneficio 2×1 Interbank")
                            .font(.system(size: 13, weight: .bold))
                            .foregroundStyle(CPTheme.textPrimary)
                        Text(store.totalTicketsAssigned >= 2
                             ? "Descuenta 1 entrada general automáticamente"
                             : "Requiere seleccionar al menos 2 butacas")
                            .font(.system(size: 11))
                            .foregroundStyle(CPTheme.textMuted)
                    }
                }
                .tint(CPTheme.okGreen)
                .disabled(store.totalTicketsAssigned < 2)

                // Redeemed Socio Vouchers
                let unusedVouchers = store.redeemedVouchers.filter { !$0.used }
                if !unusedVouchers.isEmpty {
                    Divider()
                    Text("Tus Vouchers Socio Cineplanet:")
                        .font(.system(size: 12, weight: .bold))
                        .foregroundStyle(CPTheme.navy)
                    ForEach(unusedVouchers) { v in
                        let selected = store.appliedSocioVoucher?.id == v.id
                        Button {
                            store.appliedSocioVoucher = selected ? nil : v
                        } label: {
                            HStack {
                                Image(systemName: selected ? "checkmark.circle.fill" : "circle")
                                    .foregroundStyle(selected ? CPTheme.okGreen : CPTheme.pillGray)
                                Text("\(v.title) (\(v.code)) · -S/ \(String(format: "%.2f", v.discountSoles))")
                                    .font(.system(size: 12, weight: .semibold))
                                    .foregroundStyle(CPTheme.textPrimary)
                                Spacer()
                            }
                        }
                        .buttonStyle(.plain)
                    }
                }
            }
            .padding(14)
            .background(Color.white)
            .clipShape(RoundedRectangle(cornerRadius: 12))
        }
    }

    private func ticketStepperRow(title: String, price: Double, count: Int, onMinus: @escaping () -> Void, onPlus: @escaping () -> Void) -> some View {
        HStack {
            VStack(alignment: .leading, spacing: 2) {
                Text(title)
                    .font(.system(size: 14, weight: .bold, design: .rounded))
                    .foregroundStyle(CPTheme.textPrimary)
                Text(String(format: "S/ %.2f", price))
                    .font(.system(size: 13, weight: .heavy))
                    .foregroundStyle(CPTheme.navy)
            }
            Spacer()
            HStack(spacing: 14) {
                Button(action: onMinus) {
                    Image(systemName: "minus")
                        .font(.system(size: 12, weight: .bold))
                        .foregroundStyle(count > 0 ? CPTheme.navy : CPTheme.pillGray)
                        .frame(width: 30, height: 30)
                        .overlay(Circle().stroke(count > 0 ? CPTheme.navy : CPTheme.pillGray, lineWidth: 1.2))
                }
                Text("\(count)")
                    .font(.system(size: 15, weight: .bold))
                    .foregroundStyle(CPTheme.navy)
                    .frame(minWidth: 16)
                Button(action: onPlus) {
                    Image(systemName: "plus")
                        .font(.system(size: 12, weight: .bold))
                        .foregroundStyle(CPTheme.navy)
                        .frame(width: 30, height: 30)
                        .overlay(Circle().stroke(CPTheme.navy, lineWidth: 1.2))
                }
            }
        }
        .padding(.vertical, 8)
    }

    // MARK: - Step 3: Optional Dulcería Add-on with HD Photos & Flavor Customization
    private var step3Dulceria: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Agrega tu Dulcería favorita")
                .font(.system(size: 18, weight: .heavy, design: .rounded))
                .foregroundStyle(CPTheme.navy)
            Text("Recibirás un código QR independiente de Retiro Express para recoger tu pedido sin colas.")
                .font(.system(size: 12))
                .foregroundStyle(CPTheme.textMuted)

            LazyVGrid(columns: [GridItem(.flexible(), spacing: 12), GridItem(.flexible(), spacing: 12)], spacing: 12) {
                ForEach(MockCatalog.combos) { item in
                    let qty = store.quantity(for: item.id)
                    let price = store.isSocioDiscountActive ? item.socioPrice : item.price
                    let custom = store.customization(for: item.id)

                    VStack(alignment: .leading, spacing: 0) {
                        ComboArtworkView(combo: item, showBadge: true, cornerRadius: 0)
                            .onTapGesture {
                                if item.customizablePopcorn || item.customizableDrink {
                                    customizingCombo = item
                                }
                            }

                        Divider().background(CPTheme.divider.opacity(0.6))

                        VStack(alignment: .leading, spacing: 6) {
                            Text(item.name)
                                .font(.system(size: 13, weight: .heavy, design: .rounded))
                                .foregroundStyle(CPTheme.navy)
                                .lineLimit(2)
                                .frame(maxWidth: .infinity, minHeight: 32, alignment: .topLeading)

                            if item.customizablePopcorn || item.customizableDrink {
                                Button {
                                    customizingCombo = item
                                } label: {
                                    Text("\(custom.popcorn.rawValue) · \(custom.drink.rawValue)")
                                        .font(.system(size: 9.5, weight: .semibold))
                                        .foregroundStyle(CPTheme.crimson)
                                        .padding(.horizontal, 7)
                                        .padding(.vertical, 3)
                                        .frame(maxWidth: .infinity)
                                        .background(CPTheme.crimson.opacity(0.08))
                                        .clipShape(Capsule())
                                }
                                .buttonStyle(.plain)
                            }

                            HStack(alignment: .firstTextBaseline, spacing: 4) {
                                Text(String(format: "S/ %.2f", price))
                                    .font(.system(size: 15, weight: .black, design: .rounded))
                                    .foregroundStyle(CPTheme.navy)
                                if store.isSocioDiscountActive {
                                    Text(String(format: "S/%.2f", item.price))
                                        .font(.system(size: 10))
                                        .strikethrough()
                                        .foregroundStyle(CPTheme.textMuted)
                                }
                            }

                            if qty == 0 {
                                Button {
                                    store.updateCombo(item.id, delta: 1)
                                } label: {
                                    Text("+ Agregar")
                                        .font(.system(size: 12, weight: .bold, design: .rounded))
                                        .foregroundStyle(.white)
                                        .frame(maxWidth: .infinity)
                                        .padding(.vertical, 7)
                                        .background(CPTheme.crimson)
                                        .clipShape(RoundedRectangle(cornerRadius: 8))
                                }
                                .buttonStyle(.plain)
                            } else {
                                HStack {
                                    Button { store.updateCombo(item.id, delta: -1) } label: {
                                        Image(systemName: "minus")
                                            .font(.system(size: 11, weight: .bold))
                                            .foregroundStyle(.white)
                                            .frame(width: 28, height: 28)
                                    }
                                    Spacer()
                                    Text("\(qty)")
                                        .font(.system(size: 13, weight: .heavy, design: .rounded))
                                        .foregroundStyle(.white)
                                    Spacer()
                                    Button { store.updateCombo(item.id, delta: 1) } label: {
                                        Image(systemName: "plus")
                                            .font(.system(size: 11, weight: .bold))
                                            .foregroundStyle(.white)
                                            .frame(width: 28, height: 28)
                                    }
                                }
                                .padding(.horizontal, 4)
                                .background(CPTheme.navy)
                                .clipShape(RoundedRectangle(cornerRadius: 8))
                            }
                        }
                        .padding(9)
                    }
                    .background(Color.white)
                    .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
                    .overlay(
                        RoundedRectangle(cornerRadius: 12, style: .continuous)
                            .stroke(qty > 0 ? CPTheme.crimson.opacity(0.6) : CPTheme.divider.opacity(0.85), lineWidth: qty > 0 ? 1.5 : 1)
                    )
                }
            }
        }
    }

    // MARK: - Step 4: Authentic Checkout Payment + Discreet Cloud Network Diagnostics
    private var step4Payment: some View {
        VStack(alignment: .leading, spacing: 14) {
            // Security Banner
            HStack(alignment: .top, spacing: 10) {
                Image(systemName: "lock.shield.fill")
                    .font(.system(size: 22))
                    .foregroundStyle(CPTheme.navy)
                VStack(alignment: .leading, spacing: 2) {
                    Text("Pago Seguro · Pasarela Cineplanet")
                        .font(.system(size: 13.5, weight: .heavy, design: .rounded))
                        .foregroundStyle(CPTheme.navy)
                    Text("Conexión cifrada SSL. Emisión instantánea de tus códigos QR digitales para ingreso directo a sala.")
                        .font(.system(size: 11.5))
                        .foregroundStyle(CPTheme.textMuted)
                }
            }
            .padding(12)
            .background(Color(hex: 0xE8F1FC))
            .clipShape(RoundedRectangle(cornerRadius: 12))

            // Authentic Payment Methods
            VStack(alignment: .leading, spacing: 8) {
                Text("Elige tu medio de pago")
                    .font(.system(size: 15, weight: .bold, design: .rounded))
                    .foregroundStyle(CPTheme.navy)

                ForEach(paymentOptions, id: \.name) { opt in
                    let active = paymentMethod == opt.name
                    Button {
                        paymentMethod = opt.name
                    } label: {
                        HStack(spacing: 12) {
                            ZStack {
                                RoundedRectangle(cornerRadius: 8)
                                    .fill(opt.color.opacity(0.14))
                                    .frame(width: 36, height: 36)
                                Image(systemName: opt.icon)
                                    .font(.system(size: 15, weight: .bold))
                                    .foregroundStyle(opt.color)
                            }
                            VStack(alignment: .leading, spacing: 2) {
                                Text(opt.name)
                                    .font(.system(size: 14, weight: .bold, design: .rounded))
                                    .foregroundStyle(CPTheme.textPrimary)
                                Text(opt.subtitle)
                                    .font(.system(size: 11))
                                    .foregroundStyle(CPTheme.textMuted)
                            }
                            Spacer()
                            Image(systemName: active ? "checkmark.circle.fill" : "circle")
                                .font(.system(size: 19))
                                .foregroundStyle(active ? CPTheme.crimson : CPTheme.pillGray)
                        }
                        .padding(11)
                        .background(Color.white)
                        .clipShape(RoundedRectangle(cornerRadius: 11))
                        .overlay(
                            RoundedRectangle(cornerRadius: 11)
                                .stroke(active ? CPTheme.crimson : CPTheme.divider, lineWidth: active ? 1.5 : 1)
                        )
                    }
                    .buttonStyle(.plain)
                }

                // Comprobante Electrónico
                Picker("Comprobante", selection: Binding(
                    get: { store.selectedReceiptType },
                    set: { store.selectedReceiptType = $0 }
                )) {
                    Text("Boleta Electrónica").tag("Boleta Electrónica")
                    Text("Factura Electrónica").tag("Factura Electrónica")
                }
                .pickerStyle(.segmented)
                .padding(.top, 4)
            }

            if let err = store.lastErrorRecord {
                VStack(alignment: .leading, spacing: 6) {
                    Label(
                        err.functionalStatus == .error500 ? "No pudimos completar tu pago (HTTP 500)" : "No se pudo confirmar tu compra",
                        systemImage: "exclamationmark.octagon.fill"
                    )
                    .font(.system(size: 13, weight: .heavy))
                    .foregroundStyle(CPTheme.errorRed)
                    Text(err.detail)
                        .font(.system(size: 11.5))
                        .foregroundStyle(CPTheme.textPrimary)
                    Text("Ref: \(err.complexCode) · \(err.latencyMs) ms · Trace: \(err.traceId.prefix(14))…")
                        .font(.system(size: 10, weight: .bold, design: .monospaced))
                        .foregroundStyle(CPTheme.errorRed)
                }
                .padding(12)
                .frame(maxWidth: .infinity, alignment: .leading)
                .background(CPTheme.errorRed.opacity(0.08))
                .clipShape(RoundedRectangle(cornerRadius: 12))
                .overlay(RoundedRectangle(cornerRadius: 12).stroke(CPTheme.errorRed.opacity(0.4), lineWidth: 1))
            }

            // Order Breakdown Summary
            VStack(spacing: 6) {
                summaryRow("Butacas (\(store.selectedSeats.joined(separator: ", ")))", store.ticketsTotal)
                if store.combosTotal > 0 {
                    summaryRow("Dulcería (\(store.totalComboCount) ítems)", store.combosTotal)
                }
                summaryRow("Cargo por servicio", store.serviceFee)
                Divider()
                HStack {
                    Text("TOTAL A PAGAR")
                        .font(.system(size: 15, weight: .heavy, design: .rounded))
                        .foregroundStyle(CPTheme.navy)
                    Spacer()
                    Text(String(format: "S/ %.2f", store.bookingGrandTotal))
                        .font(.system(size: 20, weight: .black, design: .rounded))
                        .foregroundStyle(CPTheme.navy)
                }
            }
            .padding(14)
            .background(Color.white)
            .clipShape(RoundedRectangle(cornerRadius: 12))

            // Discreet Collapsible SRE / Network Diagnostic Options (for live Cloud presentations)
            DisclosureGroup(isExpanded: $showNetworkOptions) {
                VStack(alignment: .leading, spacing: 8) {
                    HStack {
                        Circle()
                            .fill(store.apiOnline ? CPTheme.okGreen : CPTheme.warnAmber)
                            .frame(width: 8, height: 8)
                        Text(store.apiOnline ? "Conectado en vivo · Azure Cloud" : "Respaldo local activo")
                            .font(.system(size: 11, weight: .semibold))
                            .foregroundStyle(CPTheme.textMuted)
                        Spacer()
                        Text(store.selectedCinema.telemetryCode)
                            .font(.system(size: 10, weight: .bold, design: .monospaced))
                            .foregroundStyle(CPTheme.navy)
                    }
                    .padding(.top, 6)

                    ForEach(LabScenario.allCases) { scenario in
                        let active = store.labScenario == scenario
                        Button {
                            store.labScenario = scenario
                        } label: {
                            HStack {
                                VStack(alignment: .leading, spacing: 2) {
                                    Text(scenario.title)
                                        .font(.system(size: 12.5, weight: .bold, design: .rounded))
                                        .foregroundStyle(CPTheme.textPrimary)
                                    Text(scenario.subtitle)
                                        .font(.system(size: 10.5))
                                        .foregroundStyle(CPTheme.textMuted)
                                }
                                Spacer()
                                Text(scenario.endpoint)
                                    .font(.system(size: 10.5, weight: .bold, design: .monospaced))
                                    .foregroundStyle(CPTheme.navy)
                            }
                            .padding(9)
                            .background(active ? Color(hex: 0xEEF5FC) : CPTheme.canvas)
                            .clipShape(RoundedRectangle(cornerRadius: 9))
                            .overlay(
                                RoundedRectangle(cornerRadius: 9)
                                    .stroke(active ? CPTheme.navy : Color.clear, lineWidth: 1.2)
                            )
                        }
                        .buttonStyle(.plain)
                    }
                }
            } label: {
                HStack(spacing: 8) {
                    Image(systemName: "slider.horizontal.2.square")
                        .font(.system(size: 13))
                        .foregroundStyle(CPTheme.textMuted)
                    Text("Opciones técnicas de red")
                        .font(.system(size: 12, weight: .semibold, design: .rounded))
                        .foregroundStyle(CPTheme.textMuted)
                    Spacer()
                    Circle()
                        .fill(store.apiOnline ? CPTheme.okGreen : CPTheme.warnAmber)
                        .frame(width: 7, height: 7)
                }
            }
            .tint(CPTheme.navy)
            .padding(12)
            .background(Color.white)
            .clipShape(RoundedRectangle(cornerRadius: 12))
        }
    }

    private func summaryRow(_ label: String, _ amount: Double) -> some View {
        HStack {
            Text(label)
                .font(.system(size: 13))
                .foregroundStyle(CPTheme.textMuted)
            Spacer()
            Text(String(format: "S/ %.2f", amount))
                .font(.system(size: 13, weight: .bold))
                .foregroundStyle(CPTheme.textPrimary)
        }
    }
}
