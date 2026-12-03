import SwiftUI

/// Screen 5: Más — Mis Compras QR, Socio Cineplanet, Asesora Virtual Mayi, Promociones HD & Estado del servicio
struct MoreView: View {
    @Environment(CineplanetStore.self) private var store

    var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                CineplanetHeader(
                    title: "Más",
                    showSearch: false,
                    onProfileTap: { store.showSocioModal = true },
                    onSearchTap: { store.showSearchSheet = true }
                )

                List {
                    // Socio Banner Shortcut
                    Section {
                        Button {
                            store.showSocioModal = true
                        } label: {
                            HStack(spacing: 14) {
                                ZStack {
                                    Circle()
                                        .fill(CPTheme.blueSocio)
                                        .frame(width: 46, height: 46)
                                    Text(String(store.socioFirstName.prefix(1)))
                                        .font(.system(size: 20, weight: .heavy, design: .rounded))
                                        .foregroundStyle(.white)
                                }
                                VStack(alignment: .leading, spacing: 2) {
                                    Text("\(store.socioFirstName) \(store.socioLastNamePaternal)")
                                        .font(.system(size: 16, weight: .bold, design: .rounded))
                                        .foregroundStyle(CPTheme.navy)
                                    Text("Socio Clásico · \(store.socioVisits2026) visitas · \(store.socioPoints) pts")
                                        .font(.system(size: 12))
                                        .foregroundStyle(CPTheme.textMuted)
                                }
                                Spacer()
                                Image(systemName: "chevron.right")
                                    .font(.system(size: 13, weight: .semibold))
                                    .foregroundStyle(CPTheme.crimson)
                            }
                            .padding(.vertical, 4)
                        }
                    }

                    // Core Cineplanet App Menu Items
                    Section("Mi Experiencia Cineplanet") {
                        NavigationLink {
                            MyTicketsView()
                        } label: {
                            menuRow(
                                icon: "qrcode",
                                color: CPTheme.crimson,
                                title: "Mis Compras y Entradas QR",
                                subtitle: "\(store.purchasedPasses.count) entrada(s) digital(es) guardada(s)"
                            )
                        }

                        NavigationLink {
                            MayiChatView()
                        } label: {
                            menuRow(
                                icon: "bubble.left.and.bubble.right.fill",
                                color: CPTheme.navy,
                                title: "Mayi · Asesora Virtual",
                                subtitle: "Ayuda con Yape Promos, cartelera y soporte"
                            )
                        }

                        NavigationLink {
                            PromotionsMobileView()
                        } label: {
                            menuRow(
                                icon: "gift.fill",
                                color: CPTheme.goldPrime,
                                title: "Promociones y Beneficios",
                                subtitle: "Martes Loco 35%, Yape Promos y Salas Prime"
                            )
                        }
                    }

                    // Discreet Service Status & Cloud SRE Console entry
                    Section("Soporte y Estado") {
                        NavigationLink {
                            ObservabilityMobileView()
                        } label: {
                            menuRow(
                                icon: "waveform.path.ecg",
                                color: store.apiOnline ? CPTheme.okGreen : CPTheme.warnAmber,
                                title: "Estado del servicio",
                                subtitle: store.apiOnline
                                    ? "En línea · Azure Cloud (\(store.telemetryHistory.count) ops)"
                                    : "Diagnóstico y telemetría de plataforma"
                            )
                        }
                    }

                    Section {
                        VStack(alignment: .leading, spacing: 3) {
                            Text("Cineplanet Perú · Versión 4.9.5")
                                .font(.system(size: 12, weight: .bold))
                                .foregroundStyle(CPTheme.navy)
                            Text("Cineplex S.A. · Atención al cliente · Libro de Reclamaciones · Términos y Condiciones")
                                .font(.system(size: 11))
                                .foregroundStyle(CPTheme.textMuted)
                        }
                        .padding(.vertical, 4)
                    }
                }
                .listStyle(.insetGrouped)
                .scrollContentBackground(.hidden)
                .background(CPTheme.canvas)
            }
        }
    }

    private func menuRow(icon: String, color: Color, title: String, subtitle: String) -> some View {
        HStack(spacing: 12) {
            ZStack {
                RoundedRectangle(cornerRadius: 8)
                    .fill(color.opacity(0.14))
                    .frame(width: 36, height: 36)
                Image(systemName: icon)
                    .font(.system(size: 16, weight: .bold))
                    .foregroundStyle(color)
            }
            VStack(alignment: .leading, spacing: 2) {
                Text(title)
                    .font(.system(size: 14, weight: .bold, design: .rounded))
                    .foregroundStyle(CPTheme.textPrimary)
                Text(subtitle)
                    .font(.system(size: 11))
                    .foregroundStyle(CPTheme.textMuted)
            }
        }
        .padding(.vertical, 2)
    }
}

struct MyTicketsView: View {
    @Environment(CineplanetStore.self) private var store

    var body: some View {
        Group {
            if store.purchasedPasses.isEmpty {
                VStack(spacing: 14) {
                    Image(systemName: "ticket")
                        .font(.system(size: 46))
                        .foregroundStyle(CPTheme.navy.opacity(0.4))
                    Text("Aún no tienes entradas QR")
                        .font(.system(size: 18, weight: .bold, design: .rounded))
                        .foregroundStyle(CPTheme.navy)
                    Text("Compra entradas desde Películas o combos desde Dulcería y tus códigos QR aparecerán aquí.")
                        .font(.system(size: 13))
                        .foregroundStyle(CPTheme.textMuted)
                        .multilineTextAlignment(.center)
                        .padding(.horizontal, 32)
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .background(CPTheme.canvas)
            } else {
                ScrollView {
                    VStack(spacing: 14) {
                        ForEach(store.purchasedPasses) { pass in
                            NavigationLink {
                                DigitalPassView(pass: pass)
                                    .navigationTitle(pass.bookingCode)
                                    .navigationBarTitleDisplayMode(.inline)
                            } label: {
                                HStack(spacing: 12) {
                                    HDImage(pass.posterAsset)
                                        .scaledToFill()
                                        .frame(width: 56, height: 78)
                                        .clipShape(RoundedRectangle(cornerRadius: 8))
                                    VStack(alignment: .leading, spacing: 4) {
                                        Text(pass.bookingCode)
                                            .font(.system(size: 11, weight: .heavy, design: .monospaced))
                                            .foregroundStyle(CPTheme.crimson)
                                        Text(pass.movieTitle)
                                            .font(.system(size: 15, weight: .bold, design: .rounded))
                                            .foregroundStyle(CPTheme.textPrimary)
                                            .lineLimit(1)
                                        Text("\(pass.cinemaName) · \(pass.time)")
                                            .font(.system(size: 12))
                                            .foregroundStyle(CPTheme.textMuted)
                                        Text("Butacas: \(pass.seats.joined(separator: ", ")) · S/ \(String(format: "%.2f", pass.totalAmount))")
                                            .font(.system(size: 11, weight: .semibold))
                                            .foregroundStyle(CPTheme.navy)
                                    }
                                    Spacer()
                                    Image(systemName: "qrcode")
                                        .font(.system(size: 22))
                                        .foregroundStyle(CPTheme.navy)
                                }
                                .padding(12)
                                .background(Color.white)
                                .clipShape(RoundedRectangle(cornerRadius: 12))
                                .shadow(color: .black.opacity(0.05), radius: 4, y: 2)
                            }
                            .buttonStyle(.plain)
                        }
                    }
                    .padding(16)
                }
                .background(CPTheme.canvas)
            }
        }
        .navigationTitle("Mis Compras QR")
        .navigationBarTitleDisplayMode(.inline)
    }
}

struct PromotionsMobileView: View {
    var body: some View {
        ScrollView {
            VStack(spacing: 16) {
                visualPromoCard(
                    imageAsset: "hero_blockbuster",
                    badge: "35% DSCTO",
                    title: "Martes Loco Cineplanet",
                    desc: "Disfruta tus estrenos favoritos cada martes con 35% de descuento automático en salas 2D, XTREME y PRIME.",
                    code: nil,
                    color: CPTheme.crimson
                )
                visualPromoCard(
                    imageAsset: "dulceria_combo_2",
                    badge: "YAPE PROMOS",
                    title: "S/ 12.00 de descuento con Yape",
                    desc: "Ingresa el código promocional en el paso Entradas al comprar desde la app y obtén S/ 12.00 de ahorro inmediato.",
                    code: "YAPE26",
                    color: Color(hex: 0x742284)
                )
                visualPromoCard(
                    imageAsset: "dulceria_hotdog_charrua",
                    badge: "SALAS PRIME",
                    title: "Hot Dog Charrúa & Americano",
                    desc: "Nueva carta gourmet disponible en CP San Miguel, Alcázar Miraflores y Salaverry desde la pestaña Dulcería.",
                    code: nil,
                    color: CPTheme.goldPrime
                )
                visualPromoCard(
                    imageAsset: "dulceria_combo_familiar",
                    badge: "SOCIO CINEPLANET",
                    title: "Ahorro exclusivo para Socios",
                    desc: "Activa tu tarifa Socio en Dulcería o usa el código en tus entradas para descuentos adicionales en todos los cines.",
                    code: "SOCIO20",
                    color: CPTheme.blueSocio
                )
            }
            .padding(16)
        }
        .background(CPTheme.canvas)
        .navigationTitle("Promociones")
        .navigationBarTitleDisplayMode(.inline)
    }

    private func visualPromoCard(imageAsset: String, badge: String, title: String, desc: String, code: String?, color: Color) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            ZStack(alignment: .topLeading) {
                HDImage(imageAsset)
                    .scaledToFill()
                    .frame(height: 154)
                    .frame(maxWidth: .infinity)
                    .clipped()

                Text(badge)
                    .font(.system(size: 10, weight: .heavy, design: .rounded))
                    .padding(.horizontal, 10)
                    .padding(.vertical, 4)
                    .background(color)
                    .foregroundStyle(.white)
                    .clipShape(Capsule())
                    .shadow(color: .black.opacity(0.2), radius: 3, y: 1)
                    .padding(12)
            }

            VStack(alignment: .leading, spacing: 6) {
                Text(title)
                    .font(.system(size: 17, weight: .heavy, design: .rounded))
                    .foregroundStyle(CPTheme.navy)
                Text(desc)
                    .font(.system(size: 13))
                    .foregroundStyle(CPTheme.textMuted)
                    .lineSpacing(2)

                if let code {
                    HStack(spacing: 6) {
                        Text("CÓDIGO:")
                            .font(.system(size: 10, weight: .bold))
                            .foregroundStyle(CPTheme.textMuted)
                        Text(code)
                            .font(.system(size: 12, weight: .black, design: .monospaced))
                            .foregroundStyle(color)
                            .padding(.horizontal, 9)
                            .padding(.vertical, 3)
                            .background(color.opacity(0.12))
                            .clipShape(Capsule())
                    }
                    .padding(.top, 4)
                }
            }
            .padding(14)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Color.white)
        .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
        .shadow(color: .black.opacity(0.07), radius: 7, y: 3)
    }
}
