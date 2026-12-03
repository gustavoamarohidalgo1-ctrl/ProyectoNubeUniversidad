import type { LabScenario, TelemetryRecord } from '../types/cinema';

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) || '/api';

export interface ApiHealthResult {
  online: boolean;
  service?: string;
  latencyMs: number;
}

export interface PurchaseTelemetryRequest {
  scenario: LabScenario;
  complexCode: string;
  movieTitle: string;
  seats: string[];
  totalAmount: number;
}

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

export async function checkApiHealth(): Promise<ApiHealthResult> {
  const started = performance.now();
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 1600);

  try {
    const res = await fetch(`${API_BASE}/health`, {
      method: 'GET',
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    const latencyMs = Math.round(performance.now() - started);
    if (!res.ok) {
      return { online: false, latencyMs };
    }
    const data = (await res.json().catch(() => ({}))) as { service?: string };
    return {
      online: true,
      service: data.service ?? 'cineplanet-api',
      latencyMs,
    };
  } catch {
    return {
      online: false,
      latencyMs: Math.round(performance.now() - started),
    };
  } finally {
    window.clearTimeout(timer);
  }
}

async function simulateLocalTransaction(req: PurchaseTelemetryRequest): Promise<TelemetryRecord> {
  const delayMap: Record<LabScenario, number> = {
    normal: 110 + Math.floor(Math.random() * 90),
    lento: 2020 + Math.floor(Math.random() * 140),
    error: 185 + Math.floor(Math.random() * 75),
    'fallo-funcional': 160 + Math.floor(Math.random() * 70),
  };

  const delay = delayMap[req.scenario];
  await new Promise((resolve) => window.setTimeout(resolve, delay));

  const traceId = generateW3CTraceId();
  const endpoint = scenarioEndpoint(req.scenario);
  const now = new Date().toISOString();

  if (req.scenario === 'error') {
    return {
      id: `tel-${Date.now()}`,
      timestamp: now,
      endpoint,
      scenario: req.scenario,
      complexCode: req.complexCode,
      movieTitle: req.movieTitle,
      seats: req.seats,
      totalAmount: req.totalAmount,
      httpStatus: 500,
      functionalStatus: 'ERROR_500',
      latencyMs: delay,
      traceId,
      mode: 'simulado-local',
      detail: 'HTTP 500 Internal Server Error simulado (dispararía alerta Sev1 / AltaTasaErrores5xx en modo Cloud).',
    };
  }

  if (req.scenario === 'fallo-funcional') {
    return {
      id: `tel-${Date.now()}`,
      timestamp: now,
      endpoint,
      scenario: req.scenario,
      complexCode: req.complexCode,
      movieTitle: req.movieTitle,
      seats: req.seats,
      totalAmount: req.totalAmount,
      httpStatus: 200,
      functionalStatus: 'FALLO_FUNCIONAL',
      latencyMs: delay,
      traceId,
      mode: 'simulado-local',
      detail: 'HTTP 200 OK con código funcional PAGO_RECHAZADO_ASIENTO_OCUPADO (detectable por KPI de conversión).',
    };
  }

  if (req.scenario === 'lento') {
    return {
      id: `tel-${Date.now()}`,
      timestamp: now,
      endpoint,
      scenario: req.scenario,
      complexCode: req.complexCode,
      movieTitle: req.movieTitle,
      seats: req.seats,
      totalAmount: req.totalAmount,
      httpStatus: 200,
      functionalStatus: 'LENTO',
      latencyMs: delay,
      traceId,
      mode: 'simulado-local',
      detail: 'Compra aprobada con degradación en microservicio cineplanet-pagos (> 1500 ms · alerta P2 Saturación).',
    };
  }

  return {
    id: `tel-${Date.now()}`,
    timestamp: now,
    endpoint,
    scenario: req.scenario,
    complexCode: req.complexCode,
    movieTitle: req.movieTitle,
    seats: req.seats,
    totalAmount: req.totalAmount,
    httpStatus: 200,
    functionalStatus: 'OK',
    latencyMs: delay,
    traceId,
    mode: 'simulado-local',
    detail: 'Transacción académica aprobada dentro del SLO (p95 < 1500 ms). Listo para conectar a cineplanet-api.',
  };
}

export async function executePurchaseTelemetry(req: PurchaseTelemetryRequest): Promise<TelemetryRecord> {
  const endpoint = scenarioEndpoint(req.scenario);
  const query = new URLSearchParams({
    complejo: req.complexCode,
    canal: 'web',
    pelicula: req.movieTitle,
    butacas: req.seats.join(','),
    monto: req.totalAmount.toFixed(2),
  });

  const started = performance.now();
  const controller = new AbortController();
  const timeoutMs = req.scenario === 'lento' ? 8000 : 3000;
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${API_BASE}${endpoint}?${query.toString()}`, {
      method: 'GET',
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });

    const latencyMs = Math.round(performance.now() - started);

    // Detect unreachable backend via Vite/Nginx proxy error (502/503/504, non-JSON 5xx, or explicit proxy_offline marker)
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json') && res.status >= 500) {
      window.clearTimeout(timer);
      return simulateLocalTransaction(req);
    }

    const body = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (body.proxy_offline === true || res.status === 502 || res.status === 503 || res.status === 504) {
      window.clearTimeout(timer);
      return simulateLocalTransaction(req);
    }

    // FastAPI HTTPException(500) nests fields under `body.detail`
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
        : req.scenario === 'fallo-funcional' ||
            body.resultado_funcional === 'fallo_confirmacion' ||
            body.compra_confirmada === false
          ? 'FALLO_FUNCIONAL'
          : latencyMs >= 1500 || req.scenario === 'lento' || body.resultado_funcional === 'confirmada_lenta'
            ? 'LENTO'
            : 'OK';

    const detail =
      (typeof body.mensaje === 'string' && body.mensaje) ||
      (detailObj && typeof detailObj.mensaje === 'string' && detailObj.mensaje) ||
      (typeof body.motivo === 'string' && `Fallo funcional: ${body.motivo}`) ||
      (typeof body.detail === 'string' && body.detail) ||
      `Respuesta real desde cineplanet-api (${res.status} en ${latencyMs} ms).`;

    return {
      id: `tel-${Date.now()}`,
      timestamp: new Date().toISOString(),
      endpoint,
      scenario: req.scenario,
      complexCode: req.complexCode,
      movieTitle: req.movieTitle,
      seats: req.seats,
      totalAmount: req.totalAmount,
      httpStatus: res.status,
      functionalStatus,
      latencyMs,
      traceId,
      mode: 'live-api',
      detail,
    };
  } catch {
    return simulateLocalTransaction(req);
  } finally {
    window.clearTimeout(timer);
  }
}
