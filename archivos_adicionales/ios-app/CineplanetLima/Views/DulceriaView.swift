import SwiftUI

/// Screen 4: Dulcería — Authentic Cineplanet Perú mobile storefront with studio HD product photography,
/// Socio pricing, and Canchita / Gaseosa flavor customization.
struct DulceriaView: View {
    @Environment(CineplanetStore.self) private var store
    @State private var expandedCategories: Set<ComboCategory> = Set(ComboCategory.allCases)
    @State private var customizingCombo: ComboItem?
    @State private var issuedExpressPass: TicketPass?

    private let columns = [
        GridItem(.flexible(), spacing: 12),
        GridItem(.flexible(), spacing: 12),
    ]

    var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                CineplanetHeader(
                    title: "Dulcería",
                    showSearch: false,
                    onProfileTap: { store.showSocioModal = true },
                    onSearchTap: { store.showSearchSheet = true }
                )

                // Cinema selector + Socio toggle + Live Cart pill
                VStack(spacing: 8) {
                    HStack {
                        Menu {
                            ForEach(MockCatalog.cinemas) { cine in
                                Button(cine.name) { store.selectedCinema = cine }
                            }
                        } label: {
                            HStack(spacing: 5) {
                                Image(systemName: "mappin.circle.fill")
                                    .font(.system(size: 16))
                                    .foregroundStyle(CPTheme.crimson)
                                Text(store.selectedCinema.shortName)
                                    .font(.system(size: 20, weight: .heavy, design: .rounded))
                                    .foregroundStyle(CPTheme.navy)
                                Image(systemName: "chevron.down")
                                    .font(.system(size: 12, weight: .bold))
                                    .foregroundStyle(CPTheme.navy)
                            }
                        }
                        Spacer()

                        HStack(spacing: 6) {
                            Image(systemName: "bag.fill")
                                .font(.system(size: 13, weight: .semibold))
                            Text(String(format: "S/ %.2f", store.combosTotal))
                                .font(.system(size: 13, weight: .bold, design: .rounded))
                        }
                        .foregroundStyle(.white)
                        .padding(.horizontal, 13)
                        .padding(.vertical, 6)
                        .background(store.totalComboCount > 0 ? CPTheme.crimson : CPTheme.pillGray)
                        .clipShape(Capsule())
                    }

                    HStack {
                        Toggle(isOn: Binding(
                            get: { store.isSocioDiscountActive },
                            set: { store.isSocioDiscountActive = $0 }
                        )) {
                            HStack(spacing: 5) {
                                Image(systemName: "star.circle.fill")
                                    .font(.system(size: 13))
                                    .foregroundStyle(CPTheme.blueSocio)
                                Text("Precios Socio Cineplanet")
                                    .font(.system(size: 12, weight: .semibold, design: .rounded))
                                    .foregroundStyle(CPTheme.navy)
                            }
                        }
                        .toggleStyle(.switch)
                        .tint(CPTheme.crimson)
                        .fixedSize()

                        Spacer()

                        Text("Retiro Express")
                            .font(.system(size: 11, weight: .bold, design: .rounded))
                            .foregroundStyle(CPTheme.okGreen)
                            .padding(.horizontal, 9)
                            .padding(.vertical, 4)
                            .background(CPTheme.okGreen.opacity(0.12))
                            .clipShape(Capsule())
                    }
                }
                .padding(.horizontal, 16)
                .padding(.vertical, 10)
                .background(CPTheme.white)

                Divider().background(CPTheme.divider)

                // 2-Step Dulcería progress strip
                HStack(spacing: 0) {
                    VStack(spacing: 3) {
                        Image(systemName: "popcorn")
                            .font(.system(size: 19, weight: .medium))
                            .foregroundStyle(CPTheme.crimson)
                        Text(store.totalComboCount > 0 ? "\(store.totalComboCount) en bolsa" : "Elige combos")
                            .font(.system(size: 11, weight: .bold, design: .rounded))
                            .foregroundStyle(CPTheme.navy)
                    }
                    .frame(maxWidth: .infinity)

                    Rectangle()
                        .fill(CPTheme.divider)
                        .frame(width: 1, height: 24)

                    VStack(spacing: 3) {
                        Image(systemName: "qrcode")
                            .font(.system(size: 19, weight: .light))
                            .foregroundStyle(Color(hex: 0xB8C0CC))
                        Text("Retiro QR")
                            .font(.system(size: 11, weight: .medium, design: .rounded))
                            .foregroundStyle(Color(hex: 0x9AA3B2))
                    }
                    .frame(maxWidth: .infinity)
                }
                .padding(.vertical, 8)
                .background(Color(hex: 0xF8F9FB))

                Divider().background(CPTheme.divider)

                // Category Accordions + 2-Column HD Studio Product Cards
                ScrollView {
                    VStack(spacing: 16) {
                        ForEach(ComboCategory.allCases) { category in
                            let items = MockCatalog.combos.filter { $0.category == category }
                            let catCount = items.reduce(0) { $0 + store.quantity(for: $1.id) }
                            let isExpanded = expandedCategories.contains(category)

                            VStack(spacing: 12) {
                                Button {
                                    withAnimation(.easeInOut(duration: 0.22)) {
                                        if isExpanded {
                                            expandedCategories.remove(category)
                                        } else {
                                            expandedCategories.insert(category)
                                        }
                                    }
                                } label: {
                                    HStack {
                                        ZStack {
                                            Circle()
                                                .fill(catCount > 0 ? CPTheme.crimson : CPTheme.navy.opacity(0.12))
                                                .frame(width: 26, height: 26)
                                            Text("\(catCount > 0 ? catCount : items.count)")
                                                .font(.system(size: 12, weight: .bold, design: .rounded))
                                                .foregroundStyle(catCount > 0 ? .white : CPTheme.navy)
                                        }

                                        Text(category.rawValue)
                                            .font(.system(size: 16, weight: .heavy, design: .rounded))
                                            .foregroundStyle(CPTheme.navy)

                                        Spacer()

                                        Image(systemName: isExpanded ? "chevron.up" : "chevron.down")
                                            .font(.system(size: 13, weight: .bold))
                                            .foregroundStyle(CPTheme.crimson)
                                    }
                                    .padding(.horizontal, 16)
                                    .padding(.vertical, 11)
                                    .background(CPTheme.white)
                                    .shadow(color: .black.opacity(0.05), radius: 3, y: 1)
                                }
                                .buttonStyle(.plain)

                                if isExpanded {
                                    LazyVGrid(columns: columns, spacing: 12) {
                                        ForEach(items) { item in
                                            comboCard(item)
                                        }
                                    }
                                    .padding(.horizontal, 14)
                                }
                            }
                        }
                    }
                    .padding(.vertical, 10)
                    .padding(.bottom, 16)
                }
                .background(CPTheme.canvas)

                // Full-width Sticky Deep Navy / Crimson Bottom CTA Bar
                Button {
                    Task {
                        if let pass = await store.confirmStandaloneDulceriaOrder() {
                            issuedExpressPass = pass
                        }
                    }
                } label: {
                    HStack(spacing: 8) {
                        if store.isProcessingPayment {
                            ProgressView().tint(.white)
                        }
                        Text(store.totalComboCount > 0
                             ? String(format: "Pagar Dulcería · S/ %.2f", store.combosTotal)
                             : "Agrega tus combos favoritos")
                            .font(.system(size: 16, weight: .bold, design: .rounded))
                            .foregroundStyle(.white)
                    }
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 15)
                    .background(store.totalComboCount > 0 ? CPTheme.crimson : CPTheme.navyCTA.opacity(0.60))
                }
                .disabled(store.totalComboCount == 0 || store.isProcessingPayment)
            }
            .sheet(item: $customizingCombo) { combo in
                ComboFlavorSheet(combo: combo)
            }
            .sheet(item: $issuedExpressPass) { pass in
                NavigationStack {
                    DigitalPassView(pass: pass) {
                        issuedExpressPass = nil
                    }
                    .navigationTitle("Retiro Express QR")
                    .navigationBarTitleDisplayMode(.inline)
                }
            }
        }
    }

    private func comboCard(_ item: ComboItem) -> some View {
        let qty = store.quantity(for: item.id)
        let activePrice = store.isSocioDiscountActive ? item.socioPrice : item.price
        let custom = store.customization(for: item.id)
        let canCustomize = item.customizablePopcorn || item.customizableDrink

        return VStack(alignment: .leading, spacing: 0) {
            // Crisp 4:3 HD Studio Photo Stage
            ComboArtworkView(combo: item, showBadge: true, cornerRadius: 0)
                .onTapGesture {
                    if canCustomize { customizingCombo = item }
                }

            Divider().background(CPTheme.divider.opacity(0.7))

            VStack(alignment: .leading, spacing: 6) {
                Text(item.name)
                    .font(.system(size: 14, weight: .heavy, design: .rounded))
                    .foregroundStyle(CPTheme.navy)
                    .lineLimit(2)
                    .frame(maxWidth: .infinity, minHeight: 34, alignment: .topLeading)

                Text(item.itemsIncluded.joined(separator: " · "))
                    .font(.system(size: 10.5, weight: .medium))
                    .foregroundStyle(CPTheme.textMuted)
                    .lineLimit(1)

                if canCustomize {
                    Button {
                        customizingCombo = item
                    } label: {
                        HStack(spacing: 4) {
                            Image(systemName: "slider.horizontal.3")
                                .font(.system(size: 9, weight: .bold))
                            Text(flavorChipText(item: item, custom: custom))
                                .font(.system(size: 10, weight: .semibold))
                                .lineLimit(1)
                        }
                        .foregroundStyle(CPTheme.crimson)
                        .padding(.horizontal, 8)
                        .padding(.vertical, 4)
                        .frame(maxWidth: .infinity)
                        .background(CPTheme.crimson.opacity(0.08))
                        .clipShape(Capsule())
                    }
                    .buttonStyle(.plain)
                } else {
                    Color.clear.frame(height: 22)
                }

                // Price Row with Socio Strikethrough
                HStack(alignment: .firstTextBaseline, spacing: 5) {
                    Text(String(format: "S/ %.2f", activePrice))
                        .font(.system(size: 16, weight: .black, design: .rounded))
                        .foregroundStyle(CPTheme.navy)

                    if store.isSocioDiscountActive {
                        Text(String(format: "S/%.2f", item.price))
                            .font(.system(size: 10.5, weight: .medium))
                            .strikethrough()
                            .foregroundStyle(CPTheme.textMuted)
                    }
                    Spacer()
                }
                .padding(.top, 2)

                // Modern Agregar CTA morphing into − qty + stepper
                if qty == 0 {
                    Button {
                        withAnimation(.spring(duration: 0.2)) {
                            store.updateCombo(item.id, delta: 1)
                        }
                    } label: {
                        HStack(spacing: 5) {
                            Image(systemName: "plus")
                                .font(.system(size: 11, weight: .heavy))
                            Text("Agregar")
                                .font(.system(size: 12.5, weight: .bold, design: .rounded))
                        }
                        .foregroundStyle(.white)
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 8)
                        .background(CPTheme.crimson)
                        .clipShape(RoundedRectangle(cornerRadius: 8, style: .continuous))
                    }
                    .buttonStyle(.plain)
                } else {
                    HStack {
                        Button {
                            withAnimation(.spring(duration: 0.2)) {
                                store.updateCombo(item.id, delta: -1)
                            }
                        } label: {
                            Image(systemName: "minus")
                                .font(.system(size: 12, weight: .bold))
                                .foregroundStyle(.white)
                                .frame(width: 30, height: 30)
                        }

                        Spacer()

                        Text("\(qty)")
                            .font(.system(size: 14, weight: .heavy, design: .rounded))
                            .foregroundStyle(.white)

                        Spacer()

                        Button {
                            withAnimation(.spring(duration: 0.2)) {
                                store.updateCombo(item.id, delta: 1)
                            }
                        } label: {
                            Image(systemName: "plus")
                                .font(.system(size: 12, weight: .bold))
                                .foregroundStyle(.white)
                                .frame(width: 30, height: 30)
                        }
                    }
                    .padding(.horizontal, 4)
                    .background(CPTheme.navy)
                    .clipShape(RoundedRectangle(cornerRadius: 8, style: .continuous))
                }
            }
            .padding(10)
        }
        .background(CPTheme.white)
        .clipShape(RoundedRectangle(cornerRadius: 12, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 12, style: .continuous)
                .stroke(qty > 0 ? CPTheme.crimson.opacity(0.6) : CPTheme.divider.opacity(0.9), lineWidth: qty > 0 ? 1.5 : 1)
        )
        .shadow(color: .black.opacity(0.06), radius: 6, y: 2)
    }

    private func flavorChipText(item: ComboItem, custom: ComboCustomization) -> String {
        if item.customizablePopcorn && item.customizableDrink {
            return "\(custom.popcorn.rawValue) · \(custom.drink.rawValue)"
        } else if item.customizablePopcorn {
            return "Cancha: \(custom.popcorn.rawValue)"
        } else {
            return "Bebida: \(custom.drink.rawValue)"
        }
    }
}

/// Official Cineplanet Dulcería flavor customization modal (Cancha Dulce/Salada/Mixta + Gaseosa)
struct ComboFlavorSheet: View {
    let combo: ComboItem
    @Environment(CineplanetStore.self) private var store
    @Environment(\.dismiss) private var dismiss

    @State private var popcorn: PopcornFlavor = .mixta
    @State private var drink: DrinkFlavor = .incaKola

    private var activePrice: Double {
        store.isSocioDiscountActive ? combo.socioPrice : combo.price
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 18) {
                    ComboArtworkView(combo: combo, height: 175, showBadge: true, cornerRadius: 14)

                    VStack(alignment: .leading, spacing: 4) {
                        HStack(alignment: .firstTextBaseline) {
                            Text(combo.name)
                                .font(.system(size: 20, weight: .heavy, design: .rounded))
                                .foregroundStyle(CPTheme.navy)
                            Spacer()
                            Text(String(format: "S/ %.2f", activePrice))
                                .font(.system(size: 19, weight: .black, design: .rounded))
                                .foregroundStyle(CPTheme.crimson)
                        }
                        Text(combo.description)
                            .font(.system(size: 13))
                            .foregroundStyle(CPTheme.textMuted)
                    }

                    if combo.customizablePopcorn {
                        VStack(alignment: .leading, spacing: 10) {
                            Label("Elige sabor de tu Canchita", systemImage: "popcorn.fill")
                                .font(.system(size: 15, weight: .bold, design: .rounded))
                                .foregroundStyle(CPTheme.navy)
                            HStack(spacing: 10) {
                                ForEach(PopcornFlavor.allCases) { flavor in
                                    let active = popcorn == flavor
                                    Button {
                                        popcorn = flavor
                                    } label: {
                                        Text(flavor.rawValue)
                                            .font(.system(size: 14, weight: .bold, design: .rounded))
                                            .frame(maxWidth: .infinity)
                                            .padding(.vertical, 11)
                                            .background(active ? CPTheme.crimson : CPTheme.canvas)
                                            .foregroundStyle(active ? .white : CPTheme.navy)
                                            .clipShape(RoundedRectangle(cornerRadius: 10))
                                    }
                                }
                            }
                        }
                    }

                    if combo.customizableDrink {
                        VStack(alignment: .leading, spacing: 10) {
                            Label("Elige tu Gaseosa 32 oz", systemImage: "cup.and.saucer.fill")
                                .font(.system(size: 15, weight: .bold, design: .rounded))
                                .foregroundStyle(CPTheme.navy)
                            LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 10) {
                                ForEach(DrinkFlavor.allCases) { d in
                                    let active = drink == d
                                    Button {
                                        drink = d
                                    } label: {
                                        Text(d.rawValue)
                                            .font(.system(size: 13, weight: .bold, design: .rounded))
                                            .frame(maxWidth: .infinity)
                                            .padding(.vertical, 10)
                                            .background(active ? CPTheme.navy : CPTheme.canvas)
                                            .foregroundStyle(active ? .white : CPTheme.textPrimary)
                                            .clipShape(RoundedRectangle(cornerRadius: 10))
                                    }
                                }
                            }
                        }
                    }

                    Button {
                        store.setCustomization(for: combo.id, popcorn: popcorn, drink: drink)
                        if store.quantity(for: combo.id) == 0 {
                            store.updateCombo(combo.id, delta: 1)
                        }
                        dismiss()
                    } label: {
                        Text(String(format: "Guardar y agregar · S/ %.2f", activePrice))
                            .font(.system(size: 16, weight: .bold, design: .rounded))
                            .foregroundStyle(.white)
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 14)
                            .background(CPTheme.crimson)
                            .clipShape(RoundedRectangle(cornerRadius: 12))
                    }
                    .padding(.top, 6)
                }
                .padding(20)
            }
            .navigationTitle("Personalizar Combo")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button { dismiss() } label: {
                        Image(systemName: "xmark").foregroundStyle(CPTheme.navy)
                    }
                }
            }
            .onAppear {
                let current = store.customization(for: combo.id)
                popcorn = current.popcorn
                drink = current.drink
            }
        }
        .presentationDetents([.large])
    }
}
