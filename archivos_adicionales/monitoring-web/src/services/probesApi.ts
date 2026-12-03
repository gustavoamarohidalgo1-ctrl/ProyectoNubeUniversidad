export type LabScenario = 'normal' | 'lento' | 'error' | 'fallo-funcional';

export interface TelemetryRecord {
  id: string;
  timestamp: string;
  endpoint: string;
  scenario: LabScenario;
  complexCode: string;
  movieTitle: string;
  seats: string[];
  totalAmount: number;
  httpStatus: number;
  functionalStatus: 'OK' | 'LENTO' | 'ERROR_500' | 'FALLO_FUNCIONAL';
  latencyMs: number;
  traceId: string;
  mode: 'live-api' | 'simulado-local';
  detail: string;
}

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) || '/api';

function generateW3CTraceId(): string {
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 16; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function scenarioEndpoint(scenario: LabScenario): string {
  switch (scenario) {
    case 'normal':
      return '/normal';
    case 'lento':
      return '/lento';
    case 'error':
      return '/error';
    case 'fallo-funcional':
      return '/fallo-funcional';
  }
}

export async function checkApiHealth(): Promise<{ online: boolean; latencyMs: number }> {
  const started = performance.now();
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 2000);
  try {
    const res = await fetch(`${API_BASE}/health`, {
      method: 'GET',
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    return { online: res.ok, latencyMs: Math.round(performance.now() - started) };
  } catch {
    return { online: false, latencyMs: Math.round(performance.now() - started) };
  } finally {
    window.clearTimeout(timer);
  }
}

export async function executeSyntheticProbe(
  scenario: LabScenario,
  complexCode = 'CP-SanMiguel-Lima',
  channel: 'web' | 'ios-app' | 'android-app' = 'web',
): Promise<TelemetryRecord> {
  const endpoint = scenarioEndpoint(scenario);
  const query = new URLSearchParams({
    complejo: complexCode,
    canal: channel,
    pelicula: 'Prueba Sintética SRE',
    butacas: 'E6,E7',
    monto: '49.00',
  });

  const started = performance.now();
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), scenario === 'lento' ? 8000 : 3500);

  try {
    const res = await fetch(`${API_BASE}${endpoint}?${query.toString()}`, {
      method: 'GET',
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    const latencyMs = Math.round(performance.now() - started);
    const body = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    const detailObj =
      body.detail && typeof body.detail === 'object' ? (body.detail as Record<string, unknown>) : null;

    const traceId =
      (typeof body.trace_id === 'string' && body.trace_id) ||
      (detailObj && typeof detailObj.trace_id === 'string' && detailObj.trace_id) ||
      res.headers.get('x-trace-id') ||
      generateW3CTraceId();

    const functionalStatus: TelemetryRecord['functionalStatus'] =
      res.status >= 500
        ? 'ERROR_500'
        : scenario === 'fallo-funcional' ||
            body.resultado_funcional === 'fallo_confirmacion' ||
            body.compra_confirmada === false
          ? 'FALLO_FUNCIONAL'
          : latencyMs >= 1500 || scenario === 'lento' || body.resultado_funcional === 'confirmada_lenta'
            ? 'LENTO'
            : 'OK';

    const detail =
      (typeof body.mensaje === 'string' && body.mensaje) ||
      (detailObj && typeof detailObj.mensaje === 'string' && detailObj.mensaje) ||
      (typeof body.motivo === 'string' && `Fallo funcional: ${body.motivo}`) ||
      (typeof body.detail === 'string' && body.detail) ||
      `Respuesta real desde cineplanet-api (${res.status} en ${latencyMs} ms).`;

    return {
      id: `tel-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      endpoint,
      scenario,
      complexCode,
      movieTitle: 'Prueba Sintética SRE',
      seats: ['E6', 'E7'],
      totalAmount: 49.0,
      httpStatus: res.status,
      functionalStatus,
      latencyMs,
      traceId,
      mode: 'live-api',
      detail,
    };
  } catch {
    const latencyMs = Math.round(performance.now() - started);
    return {
      id: `tel-${Date.now()}`,
      timestamp: new Date().toISOString(),
      endpoint,
      scenario,
      complexCode,
      movieTitle: 'Prueba Sintética SRE',
      seats: ['E6', 'E7'],
      totalAmount: 49.0,
      httpStatus: 0,
      functionalStatus: 'ERROR_500',
      latencyMs,
      traceId: generateW3CTraceId(),
      mode: 'simulado-local',
      detail: 'No se pudo contactar a cineplanet-api vía /api.',
    };
  } finally {
    window.clearTimeout(timer);
  }
}
