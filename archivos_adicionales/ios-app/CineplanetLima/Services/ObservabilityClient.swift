import Foundation

/// Usa la API configurada en el esquema de Xcode o el puerto local de Docker.
actor ObservabilityClient {
    private let candidateURLs: [String]
    private(set) var activeBaseURL: String

    init(
        candidateURLs: [String] = [
            ProcessInfo.processInfo.environment["CINEPLANET_API_URL"],
            "http://127.0.0.1:8000",
        ].compactMap { $0 }.filter { !$0.isEmpty }
    ) {
        self.candidateURLs = candidateURLs
        self.activeBaseURL = candidateURLs.first ?? "http://127.0.0.1:8000"
    }

    private func orderedCandidates() -> [String] {
        [activeBaseURL] + candidateURLs.filter { $0 != activeBaseURL }
    }

    func checkHealth() async -> Bool {
        for base in orderedCandidates() {
            guard let url = URL(string: "\(base)/health") else { continue }
            var req = URLRequest(url: url)
            req.timeoutInterval = 3.0
            req.setValue("application/json", forHTTPHeaderField: "Accept")
            do {
                let (_, response) = try await URLSession.shared.data(for: req)
                if let http = response as? HTTPURLResponse, (200...299).contains(http.statusCode) {
                    activeBaseURL = base
                    return true
                }
            } catch {
                continue
            }
        }
        return false
    }

    func executePurchase(
        scenario: LabScenario,
        complexCode: String,
        movieTitle: String,
        seats: [String],
        totalAmount: Double
    ) async -> TelemetryRecord {
        for base in orderedCandidates() {
            var components = URLComponents(string: "\(base)\(scenario.endpoint)")
            components?.queryItems = [
                URLQueryItem(name: "complejo", value: complexCode),
                URLQueryItem(name: "pelicula", value: movieTitle),
                URLQueryItem(name: "butacas", value: seats.joined(separator: ",")),
                URLQueryItem(name: "monto", value: String(format: "%.2f", totalAmount)),
                URLQueryItem(name: "canal", value: "ios-app"),
            ]

            let started = Date()

            if let url = components?.url {
                var request = URLRequest(url: url)
                request.timeoutInterval = scenario == .lento ? 8.5 : 4.5
                request.setValue("application/json", forHTTPHeaderField: "Accept")
                request.setValue("Cineplanet-iOS-UTP/4.9.5", forHTTPHeaderField: "User-Agent")

                do {
                    let (data, response) = try await URLSession.shared.data(for: request)
                    let elapsedMs = max(1, Int(Date().timeIntervalSince(started) * 1000))

                    if let http = response as? HTTPURLResponse {
                        activeBaseURL = base
                        let json = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any] ?? [:]
                        let nestedDetail = json["detail"] as? [String: Any]

                        let traceId = (json["trace_id"] as? String)
                            ?? (nestedDetail?["trace_id"] as? String)
                            ?? http.value(forHTTPHeaderField: "x-trace-id")
                            ?? Self.generateW3CTraceId()

                        let funcStatus: TelemetryStatus
                        if http.statusCode >= 500 {
                            funcStatus = .error500
                        } else if scenario == .falloFuncional
                            || (json["resultado_funcional"] as? String) == "fallo_confirmacion"
                            || (json["compra_confirmada"] as? Bool) == false {
                            funcStatus = .falloFuncional
                        } else if elapsedMs >= 1500 || scenario == .lento || (json["resultado_funcional"] as? String) == "confirmada_lenta" {
                            funcStatus = .lento
                        } else {
                            funcStatus = .ok
                        }

                        let detail = (json["mensaje"] as? String)
                            ?? (nestedDetail?["mensaje"] as? String)
                            ?? (json["motivo"] as? String).map { "Fallo funcional: \($0)" }
                            ?? (json["detail"] as? String)
                            ?? "Respuesta real desde cineplanet-api Azure (HTTP \(http.statusCode) en \(elapsedMs) ms)."

                        return TelemetryRecord(
                            id: UUID(),
                            timestamp: Date(),
                            endpoint: scenario.endpoint,
                            scenario: scenario,
                            complexCode: complexCode,
                            movieTitle: movieTitle,
                            seats: seats,
                            totalAmount: totalAmount,
                            httpStatus: http.statusCode,
                            functionalStatus: funcStatus,
                            latencyMs: elapsedMs,
                            traceId: traceId,
                            mode: .liveAPI,
                            detail: detail
                        )
                    }
                } catch {
                    continue
                }
            }
        }

        return await simulateLocally(
            scenario: scenario,
            complexCode: complexCode,
            movieTitle: movieTitle,
            seats: seats,
            totalAmount: totalAmount
        )
    }

    private func simulateLocally(
        scenario: LabScenario,
        complexCode: String,
        movieTitle: String,
        seats: [String],
        totalAmount: Double
    ) async -> TelemetryRecord {
        let delayMs: Int
        switch scenario {
        case .normal: delayMs = Int.random(in: 115...195)
        case .lento: delayMs = Int.random(in: 2010...2160)
        case .error: delayMs = Int.random(in: 155...230)
        case .falloFuncional: delayMs = Int.random(in: 140...210)
        }

        try? await Task.sleep(for: .milliseconds(delayMs))
        let traceId = Self.generateW3CTraceId()

        switch scenario {
        case .normal:
            return TelemetryRecord(
                id: UUID(),
                timestamp: Date(),
                endpoint: "/normal",
                scenario: scenario,
                complexCode: complexCode,
                movieTitle: movieTitle,
                seats: seats,
                totalAmount: totalAmount,
                httpStatus: 200,
                functionalStatus: .ok,
                latencyMs: delayMs,
                traceId: traceId,
                mode: .simuladoLocal,
                detail: "Transacción móvil aprobada dentro del SLO (p95 < 1500 ms). Listo para conectar a cineplanet-api."
            )
        case .lento:
            return TelemetryRecord(
                id: UUID(),
                timestamp: Date(),
                endpoint: "/lento",
                scenario: scenario,
                complexCode: complexCode,
                movieTitle: movieTitle,
                seats: seats,
                totalAmount: totalAmount,
                httpStatus: 200,
                functionalStatus: .lento,
                latencyMs: delayMs,
                traceId: traceId,
                mode: .simuladoLocal,
                detail: "Compra aprobada con degradación en cineplanet-pagos (> 1500 ms · alerta P2 Saturación)."
            )
        case .error:
            return TelemetryRecord(
                id: UUID(),
                timestamp: Date(),
                endpoint: "/error",
                scenario: scenario,
                complexCode: complexCode,
                movieTitle: movieTitle,
                seats: seats,
                totalAmount: totalAmount,
                httpStatus: 500,
                functionalStatus: .error500,
                latencyMs: delayMs,
                traceId: traceId,
                mode: .simuladoLocal,
                detail: "HTTP 500 simulado desde pasarela móvil (dispara alerta Sev1 / Alertmanager en modo Cloud)."
            )
        case .falloFuncional:
            return TelemetryRecord(
                id: UUID(),
                timestamp: Date(),
                endpoint: "/fallo-funcional",
                scenario: scenario,
                complexCode: complexCode,
                movieTitle: movieTitle,
                seats: seats,
                totalAmount: totalAmount,
                httpStatus: 200,
                functionalStatus: .falloFuncional,
                latencyMs: delayMs,
                traceId: traceId,
                mode: .simuladoLocal,
                detail: "HTTP 200 OK con rechazo funcional PAGO_RECHAZADO_ASIENTO_OCUPADO (visible en KPI conversión)."
            )
        }
    }

    private static func generateW3CTraceId() -> String {
        (0..<16).map { _ in String(format: "%02x", UInt8.random(in: 0...255)) }.joined()
    }
}
