import SwiftUI

/// Official Cineplanet Virtual Assistant "Mayi" interactive chat screen
struct MayiChatView: View {
    @Environment(CineplanetStore.self) private var store
    @State private var inputText: String = ""

    private let quickReplies = [
        "¿Cómo canjeo Yape Promo?",
        "Mis puntos Socio",
        "Personalizar Canchita",
        "Estrenos en Lima",
    ]

    var body: some View {
        VStack(spacing: 0) {
            ScrollViewReader { proxy in
                ScrollView {
                    VStack(spacing: 12) {
                        ForEach(store.mayiMessages) { msg in
                            HStack {
                                if msg.isUser { Spacer(minLength: 44) }
                                VStack(alignment: msg.isUser ? .trailing : .leading, spacing: 4) {
                                    if !msg.isUser {
                                        Text("Mayi · Cineplanet")
                                            .font(.system(size: 10, weight: .bold))
                                            .foregroundStyle(CPTheme.crimson)
                                    }
                                    Text(msg.text)
                                        .font(.system(size: 14))
                                        .foregroundStyle(msg.isUser ? .white : CPTheme.textPrimary)
                                        .padding(12)
                                        .background(msg.isUser ? CPTheme.navy : Color.white)
                                        .clipShape(RoundedRectangle(cornerRadius: 14))
                                        .shadow(color: .black.opacity(0.05), radius: 3, y: 1)
                                }
                                if !msg.isUser { Spacer(minLength: 44) }
                            }
                            .id(msg.id)
                        }
                    }
                    .padding(16)
                }
                .background(CPTheme.canvas)
                .onChange(of: store.mayiMessages.count) {
                    if let last = store.mayiMessages.last {
                        withAnimation { proxy.scrollTo(last.id, anchor: .bottom) }
                    }
                }
            }

            // Quick Suggestion Pills
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    ForEach(quickReplies, id: \.self) { q in
                        Button {
                            store.sendMayiMessage(q)
                        } label: {
                            Text(q)
                                .font(.system(size: 12, weight: .semibold))
                                .foregroundStyle(CPTheme.navy)
                                .padding(.horizontal, 12)
                                .padding(.vertical, 7)
                                .background(Color.white)
                                .clipShape(Capsule())
                                .overlay(Capsule().stroke(CPTheme.navy.opacity(0.35), lineWidth: 1))
                        }
                    }
                }
                .padding(.horizontal, 14)
                .padding(.vertical, 8)
            }
            .background(Color(hex: 0xF8F9FB))

            Divider()

            HStack(spacing: 10) {
                TextField("Escribe tu consulta a Mayi...", text: $inputText)
                    .font(.system(size: 14))
                    .padding(10)
                    .background(CPTheme.canvas)
                    .clipShape(Capsule())

                Button {
                    let msg = inputText
                    inputText = ""
                    store.sendMayiMessage(msg)
                } label: {
                    Image(systemName: "paperplane.fill")
                        .font(.system(size: 16))
                        .foregroundStyle(.white)
                        .frame(width: 38, height: 38)
                        .background(CPTheme.crimson)
                        .clipShape(Circle())
                }
                .disabled(inputText.trimmingCharacters(in: .whitespaces).isEmpty)
            }
            .padding(12)
            .background(Color.white)
        }
        .navigationTitle("Mayi · Asistente")
        .navigationBarTitleDisplayMode(.inline)
    }
}

/// Mobile Cloud Observability Console (UTP Grupo 1)
struct ObservabilityMobileView: View {
    @Environment(CineplanetStore.self) private var store
    @State private var busyScenario: LabScenario?

    private var avgLatency: Int {
        guard !store.telemetryHistory.isEmpty else { return 0 }
        return store.telemetryHistory.reduce(0) { $0 + $1.latencyMs } / store.telemetryHistory.count
    }

    private var error500Count: Int {
        store.telemetryHistory.filter { $0.httpStatus >= 500 }.count
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 14) {
                // Connection Status Card
                VStack(alignment: .leading, spacing: 8) {
                    HStack {
                        Circle()
                            .fill(store.apiOnline ? CPTheme.okGreen : CPTheme.warnAmber)
                            .frame(width: 10, height: 10)
                        Text(store.apiOnline ? "CONECTADO A CINEPLANET-API" : "MODO SIMULACIÓN LOCAL")
                            .font(.system(size: 12, weight: .heavy))
                            .foregroundStyle(.white)
                        Spacer()
                        Button {
                            Task { await store.refreshHealth() }
                        } label: {
                            Label("Verificar", systemImage: "arrow.clockwise")
                                .font(.system(size: 11, weight: .bold))
                                .padding(.horizontal, 10)
                                .padding(.vertical, 5)
                                .background(Color.white)
                                .foregroundStyle(CPTheme.navy)
                                .clipShape(Capsule())
                        }
                    }

                    Text(verbatim: "API de laboratorio · canal ios-app")
                        .font(.system(size: 11, design: .monospaced))
                        .foregroundStyle(.white.opacity(0.9))
                    Text("Complejo activo: \(store.selectedCinema.telemetryCode) · Modo: \(store.apiOnline ? "Azure Cloud Live" : "Respaldo Local ($0.00/día)")")
                        .font(.system(size: 11))
                        .foregroundStyle(.white.opacity(0.82))
                }
                .padding(16)
                .background(CPTheme.navy)
                .clipShape(RoundedRectangle(cornerRadius: 14))

                // KPI Strip
                HStack(spacing: 10) {
                    kpiBox(label: "TRAZAS", value: "\(store.telemetryHistory.count)", color: CPTheme.navy)
                    kpiBox(label: "LATENCIA", value: "\(avgLatency) ms", color: CPTheme.okGreen)
                    kpiBox(label: "ERROR 500", value: "\(error500Count)", color: CPTheme.errorRed)
                }

                // 1-Tap Synthetic SRE Probes
                VStack(alignment: .leading, spacing: 10) {
                    Text("Pruebas rápidas SRE desde iPhone")
                        .font(.system(size: 15, weight: .heavy, design: .rounded))
                        .foregroundStyle(CPTheme.navy)

                    LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 10) {
                        probeButton(.normal, color: CPTheme.okGreen, icon: "bolt.fill")
                        probeButton(.lento, color: CPTheme.warnAmber, icon: "clock.fill")
                        probeButton(.error, color: CPTheme.errorRed, icon: "exclamationmark.triangle.fill")
                        probeButton(.falloFuncional, color: CPTheme.purpleFunc, icon: "shield.slash.fill")
                    }
                }
                .padding(14)
                .background(Color.white)
                .clipShape(RoundedRectangle(cornerRadius: 14))

                // Session Trace History
                VStack(alignment: .leading, spacing: 10) {
                    HStack {
                        Text("Historial de Trazas W3C")
                            .font(.system(size: 15, weight: .heavy, design: .rounded))
                            .foregroundStyle(CPTheme.navy)
                        Spacer()
                        if !store.telemetryHistory.isEmpty {
                            Button("Limpiar") { store.clearTelemetry() }
                                .font(.system(size: 12, weight: .bold))
                                .foregroundStyle(CPTheme.crimson)
                        }
                    }

                    if store.telemetryHistory.isEmpty {
                        Text("Aún no se han enviado transacciones. Usa una sonda rápida o realiza una compra desde la app.")
                            .font(.system(size: 12))
                            .foregroundStyle(CPTheme.textMuted)
                            .padding(.vertical, 12)
                    } else {
                        ForEach(store.telemetryHistory) { row in
                            VStack(alignment: .leading, spacing: 4) {
                                HStack {
                                    Text(row.endpoint)
                                        .font(.system(size: 12, weight: .heavy, design: .monospaced))
                                        .foregroundStyle(CPTheme.navy)
                                    Text("HTTP \(row.httpStatus) · \(row.functionalStatus.rawValue)")
                                        .font(.system(size: 10, weight: .heavy))
                                        .padding(.horizontal, 7)
                                        .padding(.vertical, 2)
                                        .background(badgeColor(row.functionalStatus).opacity(0.15))
                                        .foregroundStyle(badgeColor(row.functionalStatus))
                                        .clipShape(Capsule())
                                    Spacer()
                                    Text("\(row.latencyMs) ms")
                                        .font(.system(size: 12, weight: .bold, design: .monospaced))
                                        .foregroundStyle(CPTheme.textPrimary)
                                }
                                Text("\(row.complexCode) · Trace: \(row.traceId.prefix(16))… · \(row.mode.rawValue)")
                                    .font(.system(size: 10, design: .monospaced))
                                    .foregroundStyle(CPTheme.textMuted)
                            }
                            .padding(10)
                            .background(CPTheme.canvas)
                            .clipShape(RoundedRectangle(cornerRadius: 8))
                        }
                    }
                }
                .padding(14)
                .background(Color.white)
                .clipShape(RoundedRectangle(cornerRadius: 14))
            }
            .padding(16)
        }
        .background(CPTheme.canvas)
        .navigationTitle("Observabilidad Cloud")
        .navigationBarTitleDisplayMode(.inline)
    }

    private func kpiBox(label: String, value: String, color: Color) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(label)
                .font(.system(size: 10, weight: .bold))
                .foregroundStyle(CPTheme.textMuted)
            Text(value)
                .font(.system(size: 20, weight: .black, design: .rounded))
                .foregroundStyle(color)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(12)
        .background(Color.white)
        .clipShape(RoundedRectangle(cornerRadius: 12))
    }

    private func probeButton(_ scenario: LabScenario, color: Color, icon: String) -> some View {
        Button {
            busyScenario = scenario
            Task {
                await store.runQuickProbe(scenario)
                busyScenario = nil
            }
        } label: {
            HStack(spacing: 8) {
                Image(systemName: icon)
                    .foregroundStyle(color)
                VStack(alignment: .leading, spacing: 2) {
                    Text(busyScenario == scenario ? "Enviando…" : scenario.endpoint)
                        .font(.system(size: 12, weight: .heavy, design: .monospaced))
                        .foregroundStyle(CPTheme.textPrimary)
                    Text(scenario.subtitle)
                        .font(.system(size: 9))
                        .foregroundStyle(CPTheme.textMuted)
                        .lineLimit(1)
                }
                Spacer()
            }
            .padding(10)
            .background(color.opacity(0.08))
            .clipShape(RoundedRectangle(cornerRadius: 10))
            .overlay(RoundedRectangle(cornerRadius: 10).stroke(color.opacity(0.3), lineWidth: 1))
        }
        .disabled(busyScenario != nil)
        .buttonStyle(.plain)
    }

    private func badgeColor(_ status: TelemetryStatus) -> Color {
        switch status {
        case .ok: return CPTheme.okGreen
        case .lento: return CPTheme.warnAmber
        case .error500: return CPTheme.errorRed
        case .falloFuncional: return CPTheme.purpleFunc
        }
    }
}
