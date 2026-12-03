import SwiftUI

/// Screens 4 & 5: Socio Cineplanet Modal ("Mi perfil" | "Mis datos")
/// Faithfully replicates Apple App Store iPhone Screenshots 4 & 5 + interactive Online Points Redemption!
struct SocioModalView: View {
    @Environment(CineplanetStore.self) private var store
    @Environment(\.dismiss) private var dismiss
    @State private var selectedTab: SocioTab = .perfil
    @State private var showLogoutAlert: Bool = false
    @State private var redeemedFeedback: String?

    enum SocioTab: String, CaseIterable {
        case perfil = "Mi perfil"
        case datos = "Mis datos"
    }

    var body: some View {
        VStack(spacing: 0) {
            // Official White Modal Header: X | Member Name | Logout
            HStack {
                Button { dismiss() } label: {
                    Image(systemName: "xmark")
                        .font(.system(size: 20, weight: .semibold))
                        .foregroundStyle(CPTheme.navy)
                }
                Spacer()
                Text("\(store.socioFirstName) \(store.socioLastNamePaternal)")
                    .font(.system(size: 18, weight: .heavy, design: .rounded))
                    .foregroundStyle(CPTheme.navy)
                Spacer()
                Button("Logout") {
                    showLogoutAlert = true
                }
                .font(.system(size: 15, weight: .medium))
                .foregroundStyle(CPTheme.navy)
            }
            .padding(.horizontal, 18)
            .frame(height: 54)
            .background(CPTheme.white)

            Divider().background(CPTheme.divider)

            // 2 Top Tabs ("Mi perfil" | "Mis datos") with Crimson Underline
            HStack(spacing: 0) {
                ForEach(SocioTab.allCases, id: \.self) { tab in
                    let active = selectedTab == tab
                    Button {
                        withAnimation(.easeInOut(duration: 0.2)) {
                            selectedTab = tab
                        }
                    } label: {
                        VStack(spacing: 10) {
                            Text(tab.rawValue)
                                .font(.system(size: 15, weight: active ? .bold : .medium, design: .rounded))
                                .foregroundStyle(active ? CPTheme.crimson : CPTheme.textMuted)
                                .padding(.top, 12)
                            Rectangle()
                                .fill(active ? CPTheme.crimson : Color.clear)
                                .frame(height: 2.5)
                        }
                        .frame(maxWidth: .infinity)
                    }
                }
            }
            .background(CPTheme.white)

            Divider().background(CPTheme.divider)

            ScrollView {
                if selectedTab == .perfil {
                    perfilContent
                } else {
                    datosContent
                }
            }
            .background(CPTheme.white)
        }
        .alert("Cerrar sesión", isPresented: $showLogoutAlert) {
            Button("Mantener sesión", role: .cancel) {}
            Button("Cerrar sesión", role: .destructive) { dismiss() }
        } message: {
            Text("¿Deseas cerrar tu sesión de Socio Cineplanet en este dispositivo? Tus visitas y puntos permanecerán guardados en tu cuenta.")
        }
    }

    private var perfilContent: some View {
        VStack(spacing: 22) {
            SocioVisitsRingView(
                year: "2026",
                visits: store.socioVisits2026,
                remainingForNextTier: store.visitsNeededForPlata,
                progress: store.socioProgressFraction
            )
            .padding(.top, 22)

            Divider().padding(.horizontal, 20)

            // 2-Column Digital Membership Card Row
            HStack(alignment: .center, spacing: 14) {
                VStack(alignment: .leading, spacing: 10) {
                    Text("Clásico")
                        .font(.system(size: 20, weight: .heavy, design: .rounded))
                        .foregroundStyle(CPTheme.navy)

                    VStack(alignment: .leading, spacing: 3) {
                        Text("\(store.socioFirstName) \(store.socioLastNamePaternal)")
                            .font(.system(size: 14, weight: .bold))
                            .foregroundStyle(CPTheme.textPrimary)
                        Text("DNI: \(store.socioDocument)")
                            .font(.system(size: 12, weight: .semibold))
                            .foregroundStyle(CPTheme.textMuted)
                    }
                }
                .frame(maxWidth: .infinity, alignment: .leading)

                SocioDigitalCardGraphic(tierName: "Clásico")
            }
            .padding(.horizontal, 20)

            Divider().padding(.horizontal, 20)

            // "Mis Puntos" + Interactive "Mis Beneficios Online" Redemption
            VStack(spacing: 12) {
                Text("Mis Puntos")
                    .font(.system(size: 19, weight: .bold, design: .rounded))
                    .foregroundStyle(CPTheme.navy)

                Text("\(store.socioPoints) pts")
                    .font(.system(size: 32, weight: .heavy, design: .rounded))
                    .foregroundStyle(CPTheme.crimson)

                if let feedback = redeemedFeedback {
                    Text(feedback)
                        .font(.system(size: 12, weight: .bold))
                        .foregroundStyle(CPTheme.okGreen)
                        .padding(.horizontal, 14)
                        .padding(.vertical, 8)
                        .background(CPTheme.okGreen.opacity(0.12))
                        .clipShape(RoundedRectangle(cornerRadius: 10))
                        .padding(.horizontal, 20)
                }

                // Active Redeemed Vouchers
                let activeVouchers = store.redeemedVouchers.filter { !$0.used }
                if !activeVouchers.isEmpty {
                    VStack(alignment: .leading, spacing: 8) {
                        Text("Mis Códigos Canjeados (listos para usar en Compra)")
                            .font(.system(size: 12, weight: .heavy, design: .rounded))
                            .foregroundStyle(CPTheme.navy)
                        ForEach(activeVouchers) { v in
                            HStack {
                                Image(systemName: "ticket.fill")
                                    .foregroundStyle(CPTheme.crimson)
                                VStack(alignment: .leading, spacing: 1) {
                                    Text(v.title)
                                        .font(.system(size: 13, weight: .bold))
                                        .foregroundStyle(CPTheme.textPrimary)
                                    Text("Código: \(v.code) · -S/ \(String(format: "%.2f", v.discountSoles))")
                                        .font(.system(size: 11, weight: .semibold, design: .monospaced))
                                        .foregroundStyle(CPTheme.crimson)
                                }
                                Spacer()
                            }
                            .padding(10)
                            .background(CPTheme.canvas)
                            .clipShape(RoundedRectangle(cornerRadius: 10))
                        }
                    }
                    .padding(.horizontal, 20)
                }

                // Rewards Catalog ("Canjea tus beneficios online!")
                VStack(alignment: .leading, spacing: 10) {
                    Text("Canjea tus beneficios online")
                        .font(.system(size: 15, weight: .heavy, design: .rounded))
                        .foregroundStyle(CPTheme.navy)

                    ForEach(MockCatalog.socioRewards) { reward in
                        let affordable = store.socioPoints >= reward.pointsCost
                        HStack(spacing: 12) {
                            ZStack {
                                RoundedRectangle(cornerRadius: 10)
                                    .fill(CPTheme.navy.opacity(0.10))
                                    .frame(width: 42, height: 42)
                                Image(systemName: reward.icon)
                                    .font(.system(size: 18))
                                    .foregroundStyle(CPTheme.navy)
                            }
                            VStack(alignment: .leading, spacing: 2) {
                                Text(reward.title)
                                    .font(.system(size: 14, weight: .bold, design: .rounded))
                                    .foregroundStyle(CPTheme.textPrimary)
                                Text(reward.subtitle)
                                    .font(.system(size: 11))
                                    .foregroundStyle(CPTheme.textMuted)
                            }
                            Spacer()
                            Button {
                                if let voucher = store.redeemReward(reward) {
                                    redeemedFeedback = "¡Canjeado! Código \(voucher.code) listo para usar en Paso 2 (Entradas)."
                                }
                            } label: {
                                Text(reward.pointsCost == 0 ? "Activar" : "Canjear")
                                    .font(.system(size: 12, weight: .bold, design: .rounded))
                                    .foregroundStyle(.white)
                                    .padding(.horizontal, 12)
                                    .padding(.vertical, 7)
                                    .background(affordable ? CPTheme.crimson : CPTheme.pillGray)
                                    .clipShape(Capsule())
                            }
                            .disabled(!affordable)
                        }
                        .padding(12)
                        .background(CPTheme.canvas)
                        .clipShape(RoundedRectangle(cornerRadius: 12))
                    }
                }
                .padding(.horizontal, 20)
            }
            .padding(.bottom, 30)
        }
    }

    private var datosContent: some View {
        VStack(alignment: .leading, spacing: 20) {
            Text("Datos Socio Planet")
                .font(.system(size: 19, weight: .heavy, design: .rounded))
                .foregroundStyle(CPTheme.navy)

            LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], alignment: .leading, spacing: 18) {
                infoField("Nombres", store.socioFirstName)
                infoField("Apellido Paterno", store.socioLastNamePaternal)
                infoField("Apellido Materno", store.socioLastNameMaternal)

                HStack(spacing: 10) {
                    Text("Género")
                        .font(.system(size: 15, weight: .medium))
                        .foregroundStyle(CPTheme.navy)
                    RoundedRectangle(cornerRadius: 6)
                        .fill(CPTheme.navy)
                        .frame(width: 58, height: 34)
                        .overlay(
                            Image(systemName: "figure.stand")
                                .font(.system(size: 17, weight: .medium))
                                .foregroundStyle(.white)
                        )
                }

                infoField("N° Documento", store.socioDocument)
                infoField("Tipo de Documento", "DNI")
                infoField("Fecha de Nacimiento", "15/06/2001")
                infoField("Fecha de Afiliación", "21/11/2026")
            }

            infoField("Correo Electrónico", store.socioEmail)

            Divider().padding(.vertical, 4)

            Text("Datos de Contacto")
                .font(.system(size: 19, weight: .heavy, design: .rounded))
                .foregroundStyle(CPTheme.navy)

            VStack(alignment: .leading, spacing: 14) {
                VStack(alignment: .leading, spacing: 6) {
                    Text("Teléfono de contacto")
                        .font(.system(size: 12))
                        .foregroundStyle(CPTheme.textMuted)
                    Text(store.socioPhone)
                        .font(.system(size: 15, weight: .medium))
                        .foregroundStyle(CPTheme.textPrimary)
                    Divider()
                }

                HStack {
                    Text(store.selectedCity)
                        .font(.system(size: 15, weight: .semibold))
                        .foregroundStyle(CPTheme.textPrimary)
                    Spacer()
                    Image(systemName: "chevron.down")
                        .foregroundStyle(CPTheme.navy)
                }
                .padding(.bottom, 6)
                .overlay(alignment: .bottom) { Divider() }
            }
        }
        .padding(22)
    }

    private func infoField(_ label: String, _ value: String) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(label)
                .font(.system(size: 12))
                .foregroundStyle(CPTheme.textMuted)
            Text(value)
                .font(.system(size: 16, weight: .medium, design: .rounded))
                .foregroundStyle(CPTheme.navy)
        }
    }
}
