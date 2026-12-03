import { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Cloud,
  RefreshCw,
  Server,
  ShieldAlert,
  Trash2,
  Zap,
} from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import type { LabScenario } from '../types/cinema';

export function ObservabilityPage() {
  const {
    apiOnline,
    apiChecked,
    refreshApiHealth,
    telemetryHistory,
    runQuickSyntheticProbe,
    clearTelemetryHistory,
  } = useBooking();

  const [runningScenario, setRunningScenario] = useState<LabScenario | null>(null);
  const [checkingHealth, setCheckingHealth] = useState(false);

  const handleHealthCheck = async () => {
    setCheckingHealth(true);
    await refreshApiHealth();
    setCheckingHealth(false);
  };

  const handleProbe = async (scenario: LabScenario) => {
    setRunningScenario(scenario);
    await runQuickSyntheticProbe(scenario, 'CP-SanMiguel-Lima');
    setRunningScenario(null);
  };

  const totalReqs = telemetryHistory.length;
  const avgLatency =
    totalReqs > 0 ? Math.round(telemetryHistory.reduce((acc, r) => acc + r.latencyMs, 0) / totalReqs) : 0;
  const errorCount = telemetryHistory.filter((r) => r.httpStatus >= 500).length;
  const slowCount = telemetryHistory.filter((r) => r.latencyMs >= 1500).length;

  return (
    <div className="pt-[72px] pb-24 bg-[#F6F6F6] min-h-screen">
      {/* Header */}
      <section className="bg-[#0D1F3F] py-12 text-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E50246] px-3 py-1 font-display text-[11px] font-extrabold uppercase tracking-wider text-white">
                <Cloud className="h-3.5 w-3.5" />
                UTP · Servicios Cloud · Grupo 1
              </span>
              <h1 className="mt-3 font-display text-3xl font-black sm:text-4xl">
                Consola de Observabilidad — Cineplanet Lima
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-white/80">
                Conecta las compras reales de esta réplica web con{' '}
                <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs">cineplanet-api</code>,
                Prometheus, Alertmanager SMTP, Grafana y Microsoft Azure Application Insights.
              </p>
            </div>

            <div className="flex flex-col items-start gap-2 rounded-2xl border border-white/15 bg-white/10 p-4 sm:items-end">
              <div className="flex items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    apiOnline ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                  }`}
                />
                <span className="font-display text-xs font-extrabold uppercase tracking-wider">
                  {!apiChecked
                    ? 'Verificando API…'
                    : apiOnline
                      ? 'Conectado a cineplanet-api'
                      : 'Modo Simulación Local (Docker Pausado)'}
                </span>
              </div>
              <p className="text-[11px] text-white/75">
                {apiOnline
                  ? 'Tráfico en vivo hacia /api → Prometheus + Azure Monitor'
                  : 'Costo Azure actual: $0.00/día · Ejecuta reanudar_todo.sh para modo Live'}
              </p>
              <button
                type="button"
                onClick={handleHealthCheck}
                className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 font-display text-[11px] font-extrabold text-[#0D1F3F] hover:bg-[#EAF2FB]"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${checkingHealth ? 'animate-spin' : ''}`} />
                Re-verificar /api/health
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1280px] space-y-8 px-4 pt-8 sm:px-6 lg:px-8">
        {/* KPI Row */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: 'Transacciones sesión', value: String(totalReqs), sub: 'Compras + sondas', color: 'text-[#004A8C]' },
            { label: 'Latencia promedio', value: `${avgLatency} ms`, sub: 'SLO objetivo < 1500 ms', color: 'text-emerald-700' },
            { label: 'Errores HTTP 500', value: String(errorCount), sub: 'Regla Sev1 / Alertmanager', color: 'text-rose-600' },
            { label: 'Saturación (>1.5 s)', value: String(slowCount), sub: 'Regla P2 Pagos', color: 'text-amber-700' },
          ].map((kpi) => (
            <div key={kpi.label} className="rounded-2xl border border-[#DEDFE3] bg-white p-5 shadow-xs">
              <p className="font-display text-[11px] font-extrabold uppercase tracking-wider text-[#636363]">
                {kpi.label}
              </p>
              <p className={`mt-2 font-display text-3xl font-black ${kpi.color}`}>{kpi.value}</p>
              <p className="mt-1 text-xs text-[#636363]">{kpi.sub}</p>
            </div>
          ))}
        </div>

        {/* Architecture Flow + 1-Click Synthetic Tests */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          {/* Quick Synthetic Lab Triggers */}
          <div className="rounded-2xl border border-[#DEDFE3] bg-white p-6 shadow-xs">
            <h2 className="flex items-center gap-2 font-display text-lg font-black text-[#004A8C]">
              <Activity className="h-5 w-5 text-[#E50246]" />
              Pruebas rápidas de escenarios SRE
            </h2>
            <p className="mt-1 text-xs text-[#636363]">
              Ejecuta peticiones individuales contra <code className="font-mono">/normal</code>,{' '}
              <code className="font-mono">/lento</code>, <code className="font-mono">/error</code> o{' '}
              <code className="font-mono">/fallo-funcional</code> (con etiqueta <code>CP-SanMiguel-Lima</code>).
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                { id: 'normal' as const, label: 'Disparar /normal', sub: 'HTTP 200 saludable', icon: Zap, cls: 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100' },
                { id: 'lento' as const, label: 'Disparar /lento (~2s)', sub: 'Degradación pagos P2', icon: Clock, cls: 'border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100' },
                { id: 'error' as const, label: 'Disparar /error (500)', sub: 'Alerta Sev1 + Gmail', icon: AlertTriangle, cls: 'border-rose-200 bg-rose-50 text-rose-900 hover:bg-rose-100' },
                { id: 'fallo-funcional' as const, label: 'Disparar /fallo-funcional', sub: 'HTTP 200 con rechazo', icon: ShieldAlert, cls: 'border-purple-200 bg-purple-50 text-purple-900 hover:bg-purple-100' },
              ].map((btn) => {
                const Icon = btn.icon;
                const busy = runningScenario === btn.id;
                return (
                  <button
                    key={btn.id}
                    type="button"
                    disabled={runningScenario !== null}
                    onClick={() => handleProbe(btn.id)}
                    className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-colors disabled:opacity-50 ${btn.cls}`}
                  >
                    <Icon className={`h-5 w-5 shrink-0 ${busy ? 'animate-spin' : ''}`} />
                    <div>
                      <p className="font-display text-xs font-extrabold">{busy ? 'Ejecutando…' : btn.label}</p>
                      <p className="text-[11px] opacity-80">{btn.sub}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Decoupled Pipeline Summary */}
          <div className="rounded-2xl border border-[#DEDFE3] bg-white p-6 shadow-xs">
            <h2 className="flex items-center gap-2 font-display text-lg font-black text-[#004A8C]">
              <Server className="h-5 w-5 text-[#E50246]" />
              Arquitectura desacoplada lista para Cloud
            </h2>
            <ol className="mt-4 space-y-3 text-xs text-[#4B5563]">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>
                  <strong>Capa Web (React 19 + TS + Vite + Tailwind v4):</strong> Proxy reverse en{' '}
                  <code className="rounded bg-[#F6F6F6] px-1 font-mono">/api/*</code> (Vite en dev, Nginx en Docker)
                  hacia <code className="rounded bg-[#F6F6F6] px-1 font-mono">cineplanet-api:8000</code>.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>
                  <strong>Métricas &amp; Alertas Locales:</strong> Prometheus scrapea <code className="font-mono">/metrics</code>,
                  Grafana visualiza SLO por complejo Lima y Alertmanager despacha alertas SMTP a Gmail.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>
                  <strong>Trazabilidad Cloud (Azure East US):</strong> OpenTelemetry correlaciona{' '}
                  <code className="font-mono">trace_id</code> entre API y <code className="font-mono">cineplanet-pagos:8001</code> en
                  Log Analytics y Application Insights Workbook.
                </span>
              </li>
            </ol>
          </div>
        </div>

        {/* Live Session Telemetry Log Table */}
        <div className="rounded-2xl border border-[#DEDFE3] bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-black text-[#0D1F3F]">
                Registro de Trazas de esta Sesión
              </h2>
              <p className="text-xs text-[#636363]">
                Cada compra en /compra o sonda rápida aparece aquí con su W3C Trace ID y latencia medida.
              </p>
            </div>
            {telemetryHistory.length > 0 && (
              <button
                type="button"
                onClick={clearTelemetryHistory}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#DEDFE3] px-3.5 py-1.5 font-display text-xs font-bold text-[#636363] hover:border-rose-300 hover:text-rose-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Limpiar historial
              </button>
            )}
          </div>

          {telemetryHistory.length === 0 ? (
            <div className="mt-6 rounded-xl bg-[#F6F6F6] py-10 text-center text-sm text-[#636363]">
              Aún no se han ejecutado compras o sondas en esta sesión. Usa los botones de arriba o completa una compra
              en <strong>Películas</strong>.
            </div>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[740px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#DEDFE3] font-display text-[11px] uppercase tracking-wider text-[#636363]">
                    <th className="py-3 pr-3">Hora</th>
                    <th className="py-3 px-3">Complejo</th>
                    <th className="py-3 px-3">Endpoint</th>
                    <th className="py-3 px-3">Estado</th>
                    <th className="py-3 px-3">Latencia</th>
                    <th className="py-3 px-3">W3C Trace ID</th>
                    <th className="py-3 pl-3">Origen</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F1F4]">
                  {telemetryHistory.map((row) => (
                    <tr key={row.id} className="hover:bg-[#F9FAFB]">
                      <td className="py-3 pr-3 font-mono text-[#636363]">
                        {new Date(row.timestamp).toLocaleTimeString('es-PE')}
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-[#004A8C]">{row.complexCode}</td>
                      <td className="py-3 px-3 font-mono font-semibold text-[#0D1F3F]">{row.endpoint}</td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 font-display text-[10px] font-extrabold ${
                            row.functionalStatus === 'OK'
                              ? 'bg-emerald-100 text-emerald-800'
                              : row.functionalStatus === 'LENTO'
                                ? 'bg-amber-100 text-amber-800'
                                : row.functionalStatus === 'ERROR_500'
                                  ? 'bg-rose-100 text-rose-800'
                                  : 'bg-purple-100 text-purple-800'
                          }`}
                        >
                          HTTP {row.httpStatus} · {row.functionalStatus}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-[#0D1F3F]">{row.latencyMs} ms</td>
                      <td className="py-3 px-3 font-mono text-[11px] text-[#636363]" title={row.traceId}>
                        {row.traceId.slice(0, 16)}…
                      </td>
                      <td className="py-3 pl-3">
                        <span
                          className={`rounded px-2 py-0.5 font-display text-[10px] font-bold ${
                            row.mode === 'live-api'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-800'
                          }`}
                        >
                          {row.mode === 'live-api' ? 'Live API' : 'Simulado'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
