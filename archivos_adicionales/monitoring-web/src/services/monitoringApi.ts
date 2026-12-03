// Live Prometheus HTTP API v1 + Alertmanager HTTP API v2 client
// Uses internal Nginx proxies (/prom/ and /am/) — zero CORS, zero passwords, 100% real-time Azure data.

export type TimeWindowKey = '15m' | '30m' | '1h' | '6h';

export interface TimeWindowSpec {
  key: TimeWindowKey;
  label: string;
  seconds: number;
  stepSeconds: number;
}

export const TIME_WINDOWS: Record<TimeWindowKey, TimeWindowSpec> = {
  '15m': { key: '15m', label: 'Últimos 15 min', seconds: 900, stepSeconds: 5 },
  '30m': { key: '30m', label: 'Últimos 30 min', seconds: 1800, stepSeconds: 15 },
  '1h': { key: '1h', label: 'Última 1 hora', seconds: 3600, stepSeconds: 30 },
  '6h': { key: '6h', label: 'Últimas 6 horas', seconds: 21600, stepSeconds: 120 },
};

export interface PromPoint {
  ts: number; // unix seconds
  val: number;
}

export interface PromSeries {
  id: string;
  label: string;
  metric: Record<string, string>;
  points: PromPoint[];
  latest: number | null;
}

export interface PromInstantSample {
  metric: Record<string, string>;
  value: number;
}

export interface PromAlertInstance {
  labels: Record<string, string>;
  annotations: Record<string, string>;
  state: 'firing' | 'pending' | 'inactive';
  activeAt?: string;
  value?: string;
}

export interface PromRule {
  name: string;
  query: string;
  duration: number;
  labels: Record<string, string>;
  annotations: Record<string, string>;
  alerts: PromAlertInstance[];
  health: string;
  state: 'inactive' | 'pending' | 'firing';
  type: 'alerting' | 'recording';
  evaluationTime: number;
  lastEvaluation: string;
  groupName: string;
}

export interface PromTarget {
  job: string;
  instance: string;
  scrapeUrl: string;
  health: 'up' | 'down' | 'unknown';
  lastScrape: string;
  lastScrapeDuration: number;
  lastError: string;
}

export interface AlertmanagerAlert {
  fingerprint: string;
  labels: Record<string, string>;
  annotations: Record<string, string>;
  startsAt: string;
  endsAt: string;
  updatedAt: string;
  receivers: { name: string }[];
  status: {
    state: 'active' | 'suppressed' | 'unprocessed';
    silencedBy: string[];
    inhibitedBy: string[];
  };
}

export interface AlertmanagerSilence {
  id: string;
  createdBy: string;
  comment: string;
  startsAt: string;
  endsAt: string;
  status: { state: 'active' | 'pending' | 'expired' };
  matchers: { name: string; value: string; isRegex: boolean; isEqual?: boolean }[];
}

export interface AlertmanagerStatus {
  version: string;
  clusterStatus: string;
  uptime: string;
  configYaml: string;
}

export interface SentAzureEmail {
  id: string;
  sent_at_lima: string;
  sent_at_iso: string;
  subject: string;
  title: string;
  summary: string;
  severity: string;
  alerts_count: number;
  alert_names: string[];
  recipients: string[];
  sender_name: string;
  sender_address: string;
  acs_status: number;
}

export interface UnifiedMonitoringSnapshot {
  fetchedAt: number;
  prometheusReachable: boolean;
  alertmanagerReachable: boolean;
  // Executive SLO (exact 7 panels from dashboard_ejecutivo.json + 24h fallback when idle)
  availability5m: number | null;
  functionalSuccess15m: number | null;
  functionalSuccessWindow: '15m' | '24h' | 'none';
  p95GlobalSeconds: number | null;
  p95Window: '5m' | '24h' | 'none';
  criticalServicesUp: number | null;
  functionalByCinema: { cinema: string; status: string; count: number }[];
  functionalByCinemaWindow: '15m' | '24h';
  errorVsFunctionalTrend: PromSeries[];
  multichannelByCinema: { channel: string; cinema: string; count: number }[];
  // Technical RED + USE (exact 7 panels from dashboard_tecnico.json)
  redReqRate: PromSeries[];
  redErrorRatePct: PromSeries[];
  redP95ByOp: PromSeries[];
  useCpuHostAndContainers: PromSeries[];
  useRamHostPct: PromSeries[];
  useRamContainersMiB: PromSeries[];
  useDiskIOBps: PromSeries[];
  useNetworkBps: PromSeries[];
  // Prometheus native (Rules + Targets)
  rules: PromRule[];
  targets: PromTarget[];
  // Alertmanager native (Alerts + Silences + Status)
  amAlerts: AlertmanagerAlert[];
  amSilences: AlertmanagerSilence[];
  amStatus: AlertmanagerStatus | null;
  // Azure Communication Services sent emails history
  sentEmails: SentAzureEmail[];
}

// Exact PromQL queries from dashboard_ejecutivo.json & dashboard_tecnico.json
// (augmented with `or vector(0)` so healthy zero-error baselines render 100% / 0 instead of blank,
// and cgroup v2 fallback for cAdvisor container metrics on Ubuntu 24.04 Azure VMs).
export const PROMQL = {
  // Executive
  availability5m:
    '(1 - ((sum(rate(cineplanet_http_requests_total{status_code=~"5.."}[5m])) or vector(0)) / clamp_min(sum(rate(cineplanet_http_requests_total[5m])), 0.001))) * 100',
  functionalSuccess15m:
    '((sum(increase(cineplanet_eventos_funcionales_total{resultado_funcional=~"confirmada.*"}[15m])) or vector(0)) / sum(increase(cineplanet_eventos_funcionales_total[15m]))) * 100',
  functionalSuccess24h:
    '((sum(increase(cineplanet_eventos_funcionales_total{resultado_funcional=~"confirmada.*"}[24h])) or vector(0)) / sum(increase(cineplanet_eventos_funcionales_total[24h]))) * 100',
  p95Global:
    'histogram_quantile(0.95, sum by (le) (rate(cineplanet_http_request_duration_seconds_bucket[5m])))',
  p95Global24h:
    'histogram_quantile(0.95, sum by (le) (rate(cineplanet_http_request_duration_seconds_bucket[24h])))',
  criticalServicesUp: 'sum(up{job=~"cineplanet-api|cineplanet-pagos"})',
  functionalByCinema:
    'sum by (complejo_destino, resultado_funcional) (increase(cineplanet_eventos_funcionales_total{complejo_destino=~".*-Lima"}[15m]))',
  functionalByCinema24h:
    'sum by (complejo_destino, resultado_funcional) (increase(cineplanet_eventos_funcionales_total{complejo_destino=~".*-Lima"}[24h]))',
  trendErrors5xx: 'sum(increase(cineplanet_http_requests_total{status_code=~"5.."}[5m])) or vector(0)',
  trendFunctionalFail:
    'sum(increase(cineplanet_eventos_funcionales_total{resultado_funcional="fallo_confirmacion"}[5m])) or vector(0)',
  multichannelTotal: 'sum by (canal, complejo_destino) (cineplanet_canal_compras_total{complejo_destino=~".*-Lima"})',

  // Technical RED (continuous full-window curves in human-friendly req/min + latency)
  redTotalReqRate: '(sum(rate(cineplanet_http_requests_total[1m])) * 60) or vector(0)',
  redReqRate: 'sum by (operacion) (rate(cineplanet_http_requests_total[1m])) * 60',
  redErrorRatePct:
    '((sum(rate(cineplanet_http_requests_total{status_code=~"5.."}[5m])) or vector(0)) / clamp_min(sum(rate(cineplanet_http_requests_total[5m])), 0.001)) * 100',
  redP95GlobalSeries:
    'histogram_quantile(0.95, sum by (le) (rate(cineplanet_http_request_duration_seconds_bucket[2m]))) or vector(0)',
  redAvgGlobalSeries:
    '(sum(rate(cineplanet_http_request_duration_seconds_sum[2m])) / clamp_min(sum(rate(cineplanet_http_request_duration_seconds_count[2m])), 0.0001)) or vector(0)',
  redP95ByOp:
    'histogram_quantile(0.95, sum by (le, operacion) (rate(cineplanet_http_request_duration_seconds_bucket[5m])))',

  // Technical USE Infrastructure
  cpuHostPct: '100 - (avg(rate(node_cpu_seconds_total{mode="idle"}[1m])) * 100)',
  cpuContainersPct:
    '(sum by (name) (rate(container_cpu_usage_seconds_total{name=~"cineplanet-.*"}[1m])) * 100) or topk(5, sum by (id) (rate(container_cpu_usage_seconds_total{id=~"/system.slice/.*(docker|containerd).*", id!~".*socket"}[1m])) * 100)',
  ramHostPct: '(1 - (node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes)) * 100',
  ramContainersMiB:
    '(container_memory_working_set_bytes{name=~"cineplanet-.*"} / 1048576) or topk(6, container_memory_working_set_bytes{id=~"/system.slice/.*(docker|containerd).*", id!~".*socket"} / 1048576)',
  diskReadBps: 'sum(rate(node_disk_read_bytes_total[1m]))',
  diskWriteBps: 'sum(rate(node_disk_written_bytes_total[1m]))',
  netRxBps: 'sum(rate(node_network_receive_bytes_total{device!="lo"}[1m]))',
  netTxBps: 'sum(rate(node_network_transmit_bytes_total{device!="lo"}[1m]))',
} as const;

function safeFloat(raw: unknown): number | null {
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

export async function queryPromInstant(expr: string): Promise<PromInstantSample[]> {
  const url = `/prom/api/v1/query?query=${encodeURIComponent(expr)}`;
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Prometheus HTTP ${res.status}`);
  const payload = await res.json();
  if (payload?.status !== 'success') throw new Error(payload?.error ?? 'PromQL error');
  const results = payload?.data?.result ?? [];
  return results
    .map((item: { metric?: Record<string, string>; value?: [number, string] }) => {
      const v = safeFloat(item.value?.[1]);
      if (v === null) return null;
      return { metric: item.metric ?? {}, value: v };
    })
    .filter((x: PromInstantSample | null): x is PromInstantSample => x !== null);
}

export async function queryPromRange(
  expr: string,
  windowSpec: TimeWindowSpec,
  labelBuilder: (metric: Record<string, string>) => string,
): Promise<PromSeries[]> {
  const end = Math.floor(Date.now() / 1000);
  const start = end - windowSpec.seconds;
  const url = `/prom/api/v1/query_range?query=${encodeURIComponent(expr)}&start=${start}&end=${end}&step=${windowSpec.stepSeconds}`;
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`Prometheus range HTTP ${res.status}`);
  const payload = await res.json();
  if (payload?.status !== 'success') throw new Error(payload?.error ?? 'PromQL range error');
  const results = payload?.data?.result ?? [];
  return results.map(
    (item: { metric?: Record<string, string>; values?: [number, string][] }, idx: number) => {
      const metric = item.metric ?? {};
      const pts: PromPoint[] = [];
      for (const pair of item.values ?? []) {
        const v = safeFloat(pair[1]);
        if (v !== null) {
          pts.push({ ts: Number(pair[0]), val: v });
        }
      }
      const label = labelBuilder(metric) || `serie-${idx + 1}`;
      return {
        id: `${label}-${idx}`,
        label,
        metric,
        points: pts,
        latest: pts.length > 0 ? pts[pts.length - 1].val : null,
      };
    },
  ).filter((s: PromSeries) => s.points.length > 0);
}

async function fetchPromRules(): Promise<PromRule[]> {
  const res = await fetch('/prom/api/v1/rules', { cache: 'no-store' });
  if (!res.ok) throw new Error(`Rules HTTP ${res.status}`);
  const payload = await res.json();
  const groups = payload?.data?.groups ?? [];
  const flat: PromRule[] = [];
  for (const g of groups) {
    for (const r of g.rules ?? []) {
      flat.push({
        name: r.name,
        query: r.query,
        duration: r.duration ?? 0,
        labels: r.labels ?? {},
        annotations: r.annotations ?? {},
        alerts: r.alerts ?? [],
        health: r.health ?? 'ok',
        state: r.state ?? 'inactive',
        type: r.type ?? 'alerting',
        evaluationTime: r.evaluationTime ?? 0,
        lastEvaluation: r.lastEvaluation ?? '',
        groupName: g.name,
      });
    }
  }
  return flat;
}

async function fetchPromTargets(): Promise<PromTarget[]> {
  const res = await fetch('/prom/api/v1/targets', { cache: 'no-store' });
  if (!res.ok) throw new Error(`Targets HTTP ${res.status}`);
  const payload = await res.json();
  const active = payload?.data?.activeTargets ?? [];
  return active.map((t: Record<string, unknown>) => {
    const labels = (t.labels as Record<string, string>) ?? {};
    return {
      job: labels.job ?? 'unknown',
      instance: labels.instance ?? String(t.scrapeUrl ?? ''),
      scrapeUrl: String(t.scrapeUrl ?? ''),
      health: (t.health as 'up' | 'down' | 'unknown') ?? 'unknown',
      lastScrape: String(t.lastScrape ?? ''),
      lastScrapeDuration: Number(t.lastScrapeDuration ?? 0),
      lastError: String(t.lastError ?? ''),
    };
  });
}

async function fetchAlertmanagerBundle(): Promise<{
  alerts: AlertmanagerAlert[];
  silences: AlertmanagerSilence[];
  status: AlertmanagerStatus;
}> {
  const [aRes, sRes, stRes] = await Promise.all([
    fetch('/am/api/v2/alerts', { cache: 'no-store' }),
    fetch('/am/api/v2/silences', { cache: 'no-store' }),
    fetch('/am/api/v2/status', { cache: 'no-store' }),
  ]);
  if (!aRes.ok || !sRes.ok || !stRes.ok) {
    throw new Error('Alertmanager unreachable');
  }
  const [alerts, silences, st] = await Promise.all([aRes.json(), sRes.json(), stRes.json()]);
  return {
    alerts: Array.isArray(alerts) ? alerts : [],
    silences: Array.isArray(silences) ? silences : [],
    status: {
      version: st?.versionInfo?.version ?? '0.27.0',
      clusterStatus: st?.cluster?.status ?? 'ready',
      uptime: st?.uptime ?? '',
      configYaml: st?.config?.original ?? '',
    },
  };
}

export async function createAlertSilence(alertName: string, minutes = 15, comment?: string): Promise<string> {
  const now = new Date();
  const ends = new Date(now.getTime() + minutes * 60_000);
  const res = await fetch('/am/api/v2/silences', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      matchers: [{ name: 'alertname', value: alertName, isRegex: false, isEqual: true }],
      startsAt: now.toISOString(),
      endsAt: ends.toISOString(),
      createdBy: 'Centro Monitoreo SRE Cineplanet',
      comment: comment || `Silenciado ${minutes} min desde consola unificada`,
    }),
  });
  if (!res.ok) throw new Error(`No se pudo crear silence (HTTP ${res.status})`);
  const data = await res.json();
  return data.silenceID ?? '';
}

export async function expireAlertSilence(silenceId: string): Promise<void> {
  const res = await fetch(`/am/api/v2/silence/${encodeURIComponent(silenceId)}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error(`No se pudo expirar silence (HTTP ${res.status})`);
}

function settled<T>(r: PromiseSettledResult<T>, fallback: T): T {
  return r.status === 'fulfilled' ? r.value : fallback;
}

function formatContainerLabel(m: Record<string, string>): string {
  if (m.name) return m.name.replace(/^cineplanet-/, 'Servicio ');
  const id = m.id || 'contenedor';
  if (id.includes('containerd.service')) return 'Motor Docker';
  if (id.includes('docker.service')) return 'Servicio Docker';
  const dockerMatch = id.match(/docker[:\-]([a-zA-Z0-9]{4,})/);
  if (dockerMatch) return `Contenedor (${dockerMatch[1].slice(0, 4)})`;
  return id.split('/').filter(Boolean).pop() || 'Contenedor';
}

function formatOperationLabel(op: string): string {
  if (op === '/normal') return 'Compras normales';
  if (op === '/lento') return 'Compras lentas';
  if (op === '/error') return 'Errores 500';
  if (op === '/fallo-funcional') return 'Rechazos de pago';
  if (op === '/health') return 'Verificación de salud';
  if (op === '/') return 'Consultas API';
  return op;
}

function filterNoiseOperations(series: PromSeries[]): PromSeries[] {
  const isBotProbe = (op: string) =>
    /(\.env|\.git|wp-|php|xmlrpc|actuator|admin|mcp|boaform|cgi-bin|config|secret|passwd)/i.test(op);

  const cleaned = series.filter((s) => {
    const op = s.metric.operacion || s.label;
    if (isBotProbe(op)) return false;
    const isCoreRoute =
      op.startsWith('/api') ||
      op.startsWith('/normal') ||
      op.startsWith('/lento') ||
      op.startsWith('/error') ||
      op.startsWith('/fallo') ||
      op.startsWith('/compra') ||
      op.startsWith('/pagos') ||
      op === '/health' ||
      op === '/metrics' ||
      op === '/';
    const hasActivity = s.points.some((p) => p.val > 0);
    return isCoreRoute || hasActivity;
  });
  return cleaned.length > 0 ? cleaned : series.filter((s) => !isBotProbe(s.metric.operacion || s.label)).slice(0, 5);
}

async function fetchSentEmails(): Promise<SentAzureEmail[]> {
  try {
    const res = await fetch('/mailer/history', { cache: 'no-store' });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data?.emails) ? (data.emails as SentAzureEmail[]) : [];
  } catch {
    return [];
  }
}

export async function fetchUnifiedMonitoring(windowKey: TimeWindowKey): Promise<UnifiedMonitoringSnapshot> {
  const w = TIME_WINDOWS[windowKey];

  const results = await Promise.allSettled([
    // 0-3: Executive KPIs
    queryPromInstant(PROMQL.availability5m),
    queryPromInstant(PROMQL.functionalSuccess15m),
    queryPromInstant(PROMQL.p95Global),
    queryPromInstant(PROMQL.criticalServicesUp),
    // 4-7: Executive charts
    queryPromInstant(PROMQL.functionalByCinema),
    queryPromRange(PROMQL.trendErrors5xx, w, () => 'Errores 5xx (5m)'),
    queryPromRange(PROMQL.trendFunctionalFail, w, () => 'Fallos Funcionales (5m)'),
    queryPromInstant(PROMQL.multichannelTotal),
    // 8-10: Technical RED
    queryPromRange(PROMQL.redReqRate, w, (m) => formatOperationLabel(m.operacion || 'total')),
    queryPromRange(PROMQL.redErrorRatePct, w, () => 'Errores de servidor (%)'),
    queryPromRange(PROMQL.redP95ByOp, w, (m) => formatOperationLabel(m.operacion || 'global')),
    // 11-18: Technical USE
    queryPromRange(PROMQL.cpuHostPct, w, () => 'CPU del servidor'),
    queryPromRange(PROMQL.cpuContainersPct, w, formatContainerLabel),
    queryPromRange(PROMQL.ramHostPct, w, () => 'RAM del servidor'),
    queryPromRange(PROMQL.ramContainersMiB, w, formatContainerLabel),
    queryPromRange(PROMQL.diskReadBps, w, () => 'Lectura de disco'),
    queryPromRange(PROMQL.diskWriteBps, w, () => 'Escritura en disco'),
    queryPromRange(PROMQL.netRxBps, w, () => 'Datos recibidos'),
    queryPromRange(PROMQL.netTxBps, w, () => 'Datos enviados'),
    // 19-21: Prometheus Rules, Targets, Alertmanager
    fetchPromRules(),
    fetchPromTargets(),
    fetchAlertmanagerBundle(),
    // 22-24: 24h fallback when 5m/15m window has no recent purchases
    queryPromInstant(PROMQL.functionalSuccess24h),
    queryPromInstant(PROMQL.p95Global24h),
    queryPromInstant(PROMQL.functionalByCinema24h),
    // 25-27: Continuous smooth RED headline series (full time window like CPU)
    queryPromRange(PROMQL.redTotalReqRate, w, () => 'Total de peticiones'),
    queryPromRange(PROMQL.redP95GlobalSeries, w, () => '95% de clientes (P95)'),
    queryPromRange(PROMQL.redAvgGlobalSeries, w, () => 'Promedio real'),
    // 28: Azure Communication Services sent emails log
    fetchSentEmails(),
  ]);

  const promOk = results[19].status === 'fulfilled' || results[20].status === 'fulfilled' || results[3].status === 'fulfilled';
  const amBundle = settled(results[21], null);

  const availSamples = settled(results[0], []);
  const funcSamples = settled(results[1], []);
  const p95Samples = settled(results[2], []);
  const upSamples = settled(results[3], []);

  const func24hSamples = settled(results[22], []);
  const p9524hSamples = settled(results[23], []);
  const funcByCinema15mRaw = settled(results[4], []);
  const funcByCinema24hRaw = settled(results[24], []);
  const multichannelRaw = settled(results[7], []);

  const funcVal15m = funcSamples[0]?.value ?? null;
  const funcVal24h = func24hSamples[0]?.value ?? null;
  const p95Val5m = p95Samples[0]?.value ?? null;
  const p95Val24h = p9524hSamples[0]?.value ?? null;

  const mapFuncByCinema = (raw: PromInstantSample[]) =>
    raw
      .map((s) => ({
        cinema: s.metric.complejo_destino || 'Sin etiqueta',
        status: s.metric.resultado_funcional || 'desconocido',
        count: Math.round(s.value),
      }))
      .filter((r) => r.count > 0)
      .sort((a, b) => b.count - a.count);

  const funcByCinema15m = mapFuncByCinema(funcByCinema15mRaw);
  const funcByCinema24h = mapFuncByCinema(funcByCinema24hRaw);
  const useCinema15m = funcByCinema15m.length > 0;

  return {
    fetchedAt: Date.now(),
    prometheusReachable: promOk,
    alertmanagerReachable: amBundle !== null,

    availability5m: availSamples[0]?.value ?? null,
    functionalSuccess15m: funcVal15m ?? funcVal24h,
    functionalSuccessWindow: funcVal15m !== null ? '15m' : funcVal24h !== null ? '24h' : 'none',
    p95GlobalSeconds: p95Val5m ?? p95Val24h,
    p95Window: p95Val5m !== null ? '5m' : p95Val24h !== null ? '24h' : 'none',
    criticalServicesUp: upSamples[0]?.value ?? null,

    functionalByCinema: useCinema15m ? funcByCinema15m : funcByCinema24h,
    functionalByCinemaWindow: useCinema15m ? '15m' : '24h',

    errorVsFunctionalTrend: [...settled(results[5], []), ...settled(results[6], [])],

    multichannelByCinema: multichannelRaw
      .map((s) => ({
        channel: s.metric.canal || 'web',
        cinema: s.metric.complejo_destino || 'Lima',
        count: Math.round(s.value),
      }))
      .filter((r) => r.count > 0)
      .sort((a, b) => b.count - a.count),

    redReqRate: [
      ...settled(results[25], []),
      ...filterNoiseOperations(settled(results[8], [])).filter((s) => s.points.some((p) => p.val > 0)).slice(0, 2),
    ],
    redErrorRatePct: settled(results[9], []),
    redP95ByOp: [...settled(results[26], []), ...settled(results[27], [])],

    useCpuHostAndContainers: [...settled(results[11], []), ...settled(results[12], [])],
    useRamHostPct: settled(results[13], []),
    useRamContainersMiB: settled(results[14], []),
    useDiskIOBps: [...settled(results[15], []), ...settled(results[16], [])],
    useNetworkBps: [...settled(results[17], []), ...settled(results[18], [])],

    rules: settled(results[19], []),
    targets: settled(results[20], []),

    amAlerts: amBundle?.alerts ?? [],
    amSilences: amBundle?.silences ?? [],
    amStatus: amBundle?.status ?? null,
    sentEmails: settled(results[28], []),
  };
}
