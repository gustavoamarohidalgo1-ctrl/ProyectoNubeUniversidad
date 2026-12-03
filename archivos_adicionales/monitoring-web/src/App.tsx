import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Bell,
  Boxes,
  CheckCircle2,
  Clock,
  Cloud,
  Cpu,
  CreditCard,
  Flame,
  Gauge,
  Globe,
  HardDrive,
  LayoutGrid,
  Mail,
  MemoryStick,
  Menu,
  Moon,
  RefreshCw,
  Server,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sun,
  Wifi,
  X,
} from 'lucide-react';
import { checkApiHealth } from './services/probesApi';
import { fetchAiHealth } from './services/aiSreApi';
import {
  TIME_WINDOWS,
  fetchUnifiedMonitoring,
  type TimeWindowKey,
  type UnifiedMonitoringSnapshot,
} from './services/monitoringApi';
import {
  BranchChannelSpotlight,
  HorizontalBarPanel,
  MiniSparkline,
  RadialKpiRing,
  TimeSeriesChart,
  formatMetricValue,
} from './components/monitoring/MonitoringCharts';
import { FloatingAiAgent } from './components/monitoring/FloatingAiAgent';
import {
  AZURE_APP_INSIGHTS_URL,
  AZURE_PORTAL_RG_URL,
  CloudServicesDirectory,
} from './components/monitoring/CloudServicesDirectory';

type HubTab = 'all' | 'executive' | 'technical' | 'prometheus' | 'alertmanager' | 'cloud';
type RefreshOption = 2000 | 5000 | 15000 | 0;

const TAB_META: Record<HubTab, { title: string; subtitle: string }> = {
  all: {
    title: 'Centro de Monitoreo — Cineplanet Lima',
    subtitle: 'Operación en vivo de sucursales, canales, servidor Azure y alertas',
  },
  executive: {
    title: 'Sucursales, Canales y Negocio',
    subtitle: 'Compras en vivo por cine de Lima, disponibilidad y velocidad de atención',
  },
  technical: {
    title: 'Rendimiento y Salud del Servidor Azure',
    subtitle: 'Actividad por minuto, velocidad de respuesta y recursos de infraestructura',
  },
  prometheus: {
    title: 'Reglas de Vigilancia y Servicios Activos',
    subtitle: 'Supervisión automática cada 2 segundos sobre la API, pagos y servidor Azure',
  },
  alertmanager: {
    title: 'Alertas Activas y Correos de Azure',
    subtitle: 'Incidentes en vivo e historial de correos consolidados enviados desde Azure',
  },
  cloud: {
    title: 'Nube Azure y Accesos Directos',
    subtitle: 'Enlaces directos a tus aplicaciones en vivo y recursos de Microsoft Azure',
  },
};

function timeAgo(iso: string): string {
  if (!iso) return '—';
  const diffSec = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return `hace ${diffSec}s`;
  if (diffSec < 3600) return `hace ${Math.floor(diffSec / 60)}m ${diffSec % 60}s`;
  return `hace ${Math.floor(diffSec / 3600)}h`;
}

function formatRuleSummary(raw?: string): string {
  if (!raw) return '—';
  return raw
    .replace(/en operaci[oó]n\s*\{\{\s*\$labels\.operacion\s*\}\}/gi, 'en alguna operación')
    .replace(/Servicio\s*\{\{\s*\$labels\.job\s*\}\}/gi, 'Servicio crítico')
    .replace(/en interfaz\s*\{\{\s*\$labels\.device\s*\}\}/gi, 'en interfaz de red')
    .replace(/\{\{\s*\$labels\.[a-zA-Z0-9_]+\s*\}\}/g, 'el recurso');
}

function prettyRuleName(name: string): string {
  const map: Record<string, string> = {
    TasaErrores5xxCriticaP1: 'Errores de servidor críticos (> 5%)',
    TasaErrores5xxAdvertenciaP2: 'Errores de servidor en advertencia (> 1%)',
    LatenciaP95DegradadaP2: 'Respuesta lenta en compras (> 1.5 s)',
    AnomaliaLatenciaZScoreProactiva: 'Cambio brusco de velocidad (anomalía)',
    FalloFuncionalHttp200Detectado: 'Rechazos silenciosos de compra',
    AusenciaDeTelemetriaServicioCaidoP1: 'Caída de servicio crítico (API o Pagos)',
    UsoCpuHostAltoP3: 'Uso elevado de procesador CPU (> 85%)',
    UsoMemoriaHostAltoP3: 'Uso elevado de memoria RAM (> 85%)',
    SaturacionIODiscoP3: 'Saturación de disco en el servidor (> 80%)',
    ErroresPaquetesRedP3: 'Errores en la conexión de red',
  };
  return map[name] ?? name;
}

function prettyTargetInfo(job: string): {
  name: string;
  desc: string;
  icon: typeof Server;
  iconBgLight: string;
  iconBgDark: string;
} {
  const map: Record<
    string,
    { name: string; desc: string; icon: typeof Server; iconBgLight: string; iconBgDark: string }
  > = {
    'cineplanet-api': {
      name: 'API de Compras',
      desc: 'Registra entradas y dulcería',
      icon: ShoppingBag,
      iconBgLight: 'bg-rose-50 text-[#E50246]',
      iconBgDark: 'bg-rose-500/15 text-rose-300',
    },
    'cineplanet-pagos': {
      name: 'Pasarela de Pagos',
      desc: 'Procesa confirmaciones de pago',
      icon: CreditCard,
      iconBgLight: 'bg-blue-50 text-[#0052CC]',
      iconBgDark: 'bg-sky-500/15 text-sky-300',
    },
    'node-exporter': {
      name: 'Servidor Azure (VM)',
      desc: 'Mide CPU, RAM, disco y red',
      icon: Server,
      iconBgLight: 'bg-emerald-50 text-emerald-700',
      iconBgDark: 'bg-emerald-500/15 text-emerald-300',
    },
    cadvisor: {
      name: 'Contenedores Docker',
      desc: 'Supervisa servicios en ejecución',
      icon: Boxes,
      iconBgLight: 'bg-violet-50 text-violet-700',
      iconBgDark: 'bg-violet-500/15 text-violet-300',
    },
  };
  return (
    map[job] ?? {
      name: job,
      desc: 'Servicio monitoreado',
      icon: Server,
      iconBgLight: 'bg-slate-100 text-slate-700',
      iconBgDark: 'bg-slate-800 text-slate-300',
    }
  );
}

export function App() {
  const [dark, setDark] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<HubTab>('all');
  const [windowKey, setWindowKey] = useState<TimeWindowKey>('15m');
  const [refreshMs, setRefreshMs] = useState<RefreshOption>(2000);

  const [data, setData] = useState<UnifiedMonitoringSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [apiOnline, setApiOnline] = useState(true);

  const [ruleFilter, setRuleFilter] = useState<'all' | 'firing' | 'pending' | 'inactive'>('all');
  const [aiReady, setAiReady] = useState(false);
  const [agentExternalPrompt, setAgentExternalPrompt] = useState<{
    text: string;
    alertName?: string;
    seq: number;
  } | null>(null);

  const askFloatingAgent = useCallback((text: string, alertName?: string) => {
    setAgentExternalPrompt((prev) => ({ text, alertName, seq: (prev?.seq ?? 0) + 1 }));
  }, []);

  const refreshApiHealth = useCallback(async () => {
    const [status, aiOk] = await Promise.all([checkApiHealth(), fetchAiHealth()]);
    setApiOnline(status.online);
    setAiReady(aiOk);
  }, []);

  const loadSnapshot = useCallback(
    async (silent = false) => {
      if (!silent) setRefreshing(true);
      try {
        const snap = await fetchUnifiedMonitoring(windowKey);
        setData(snap);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [windowKey],
  );

  useEffect(() => {
    void refreshApiHealth();
  }, [refreshApiHealth]);

  useEffect(() => {
    void loadSnapshot(false);
  }, [loadSnapshot]);

  useEffect(() => {
    if (refreshMs === 0) return;
    const id = window.setInterval(() => {
      void loadSnapshot(true);
    }, refreshMs);
    return () => window.clearInterval(id);
  }, [refreshMs, loadSnapshot]);

  // Derived real-time metrics
  const upTargets = useMemo(() => (data?.targets ?? []).filter((t) => t.health === 'up').length, [data]);
  const totalTargets = data?.targets.length ?? 0;
  const firingRules = useMemo(() => (data?.rules ?? []).filter((r) => r.state === 'firing').length, [data]);
  const pendingRules = useMemo(() => (data?.rules ?? []).filter((r) => r.state === 'pending').length, [data]);
  const inactiveRules = useMemo(() => (data?.rules ?? []).filter((r) => r.state === 'inactive').length, [data]);
  const activeAmAlerts = useMemo(
    () => (data?.amAlerts ?? []).filter((a) => a.status.state === 'active').length,
    [data],
  );
  const sentEmails = data?.sentEmails ?? [];

  const filteredRules = useMemo(() => {
    const list = data?.rules ?? [];
    if (ruleFilter === 'all') return list;
    return list.filter((r) => r.state === ruleFilter);
  }, [data, ruleFilter]);

  const functionalBarItems = useMemo(() => {
    return (data?.functionalByCinema ?? []).map((item) => ({
      label: item.cinema.replace(/^CP-/, '').replace(/-Lima$/, ''),
      tag: item.status === 'confirmada' ? 'Confirmada' : item.status,
      value: item.count,
      color:
        item.status === 'confirmada'
          ? '#059669'
          : item.status.includes('lenta')
            ? '#D97706'
            : '#7C3AED',
    }));
  }, [data]);

  const totalChannelTx = useMemo(
    () => (data?.multichannelByCinema ?? []).reduce((acc, r) => acc + r.count, 0),
    [data],
  );

  // Server sparkline arrays & current readings
  const hostCpuSeries = data?.useCpuHostAndContainers.find((s) => s.label.includes('CPU'));
  const hostCpuPct = hostCpuSeries?.latest ?? null;
  const hostCpuSpark = useMemo(() => (hostCpuSeries?.points ?? []).map((p) => p.val), [hostCpuSeries]);

  const hostRamSeries = data?.useRamHostPct[0];
  const hostRamPct = hostRamSeries?.latest ?? null;
  const hostRamSpark = useMemo(() => (hostRamSeries?.points ?? []).map((p) => p.val), [hostRamSeries]);

  const diskTotalBps = useMemo(() => {
    if (!data?.useDiskIOBps.length) return null;
    return data.useDiskIOBps.reduce((sum, s) => sum + (s.latest ?? 0), 0);
  }, [data]);
  const diskSpark = useMemo(() => {
    const write = data?.useDiskIOBps[1]?.points ?? data?.useDiskIOBps[0]?.points ?? [];
    return write.map((p) => p.val);
  }, [data]);

  const netTotalBps = useMemo(() => {
    if (!data?.useNetworkBps.length) return null;
    return data.useNetworkBps.reduce((sum, s) => sum + (s.latest ?? 0), 0);
  }, [data]);
  const netSpark = useMemo(() => {
    const tx = data?.useNetworkBps[1]?.points ?? data?.useNetworkBps[0]?.points ?? [];
    return tx.map((p) => p.val);
  }, [data]);

  const apiTarget = (data?.targets ?? []).find((t) => t.job === 'cineplanet-api');
  const pagosTarget = (data?.targets ?? []).find((t) => t.job === 'cineplanet-pagos');

  const hostOrigin =
    typeof window !== 'undefined' ? window.location.hostname : 'localhost';

  const showExecutive = activeTab === 'all' || activeTab === 'executive';
  const showTechnical = activeTab === 'all' || activeTab === 'technical';
  const showPrometheus = activeTab === 'all' || activeTab === 'prometheus';
  const showAlertmanager = activeTab === 'all' || activeTab === 'alertmanager';
  const showCloud = activeTab === 'all' || activeTab === 'cloud';

  // Elevated light porcelain tokens
  const canvasCls = dark ? 'sre-canvas-dark text-slate-100' : 'sre-canvas-light text-slate-900';
  const sidebarCls = dark ? 'bg-[#0F172A] border-r border-slate-800' : 'sre-sidebar-light';
  const topbarCls = dark ? 'sre-topbar-dark' : 'sre-topbar-light';
  const cardCls = dark ? 'sre-card-dark' : 'sre-card-light';
  const muted = dark ? 'text-slate-400' : 'text-slate-500';
  const tableHeadCls = dark
    ? 'border-slate-800 bg-slate-900/60 text-slate-400'
    : 'border-slate-200/80 bg-slate-50/80 text-slate-500';
  const rowDivCls = dark ? 'divide-slate-800/80' : 'divide-slate-100';
  const rowHoverCls = dark ? 'hover:bg-slate-800/35' : 'hover:bg-[#F8FAFD]';

  const availVal = data?.availability5m ?? null;
  const availTone =
    availVal === null ? 'neutral' : availVal >= 99.9 ? 'ok' : availVal >= 99.0 ? 'warn' : 'bad';

  const funcVal = data?.functionalSuccess15m ?? null;
  const funcTone =
    funcVal === null ? 'neutral' : funcVal >= 99.0 ? 'ok' : funcVal >= 95.0 ? 'warn' : 'bad';

  const p95Val = data?.p95GlobalSeconds ?? null;
  const p95Tone = p95Val === null ? 'neutral' : p95Val < 0.8 ? 'ok' : p95Val < 1.5 ? 'warn' : 'bad';

  const upVal = data?.criticalServicesUp ?? null;
  const upTone = upVal === null ? 'neutral' : upVal >= 2 ? 'ok' : upVal >= 1 ? 'warn' : 'bad';

  const tonePill = (tone: 'ok' | 'warn' | 'bad' | 'neutral', text: string) => {
    const cls =
      tone === 'ok'
        ? dark
          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
          : 'bg-emerald-50 text-emerald-700 border-emerald-200/90'
        : tone === 'warn'
          ? dark
            ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
            : 'bg-amber-50 text-amber-700 border-amber-200/90'
          : tone === 'bad'
            ? dark
              ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
              : 'bg-rose-50 text-rose-700 border-rose-200/90'
            : dark
              ? 'bg-slate-800 text-slate-300 border-slate-700'
              : 'bg-slate-100 text-slate-600 border-slate-200';
    return (
      <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold ${cls}`}>
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            tone === 'ok'
              ? 'bg-emerald-500'
              : tone === 'warn'
                ? 'bg-amber-500'
                : tone === 'bad'
                  ? 'bg-rose-500'
                  : 'bg-slate-400'
          }`}
        />
        {text}
      </span>
    );
  };

  const toneColorHex = (tone: 'ok' | 'warn' | 'bad' | 'neutral') => {
    if (tone === 'ok') return '#059669';
    if (tone === 'warn') return '#D97706';
    if (tone === 'bad') return '#E11D48';
    return '#64748B';
  };

  const navItems: {
    id: HubTab;
    label: string;
    icon: typeof LayoutGrid;
    badge?: string | number;
    badgeAlert?: boolean;
  }[] = [
    { id: 'all', label: 'Resumen Unificado', icon: LayoutGrid, badge: '4 en 1' },
    { id: 'executive', label: 'Sucursales y Negocio', icon: Gauge },
    { id: 'technical', label: 'Rendimiento y Servidor', icon: Cpu },
    { id: 'prometheus', label: 'Reglas y Servicios', icon: Activity, badge: data?.rules.length ?? 10 },
    {
      id: 'alertmanager',
      label: 'Alertas y Correos',
      icon: Bell,
      badge: activeAmAlerts > 0 ? activeAmAlerts : sentEmails.length,
      badgeAlert: activeAmAlerts > 0,
    },
    {
      id: 'cloud',
      label: 'Nube y Accesos',
      icon: Cloud,
      badge: 'Azure',
    },
  ];

  const systemHealthy = firingRules === 0 && activeAmAlerts === 0 && (upTargets === totalTargets || totalTargets === 0);

  const renderSectionHeading = (num: string, title: string, subtitle: string, accentCls: string) => (
    <div className="flex items-center gap-3.5">
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border font-mono text-xs font-extrabold shadow-2xs ${accentCls}`}
      >
        {num}
      </span>
      <div>
        <h2 className="font-display text-[17px] font-extrabold tracking-tight">{title}</h2>
        <p className={`text-xs ${muted}`}>{subtitle}</p>
      </div>
    </div>
  );

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between">
      <div>
        {/* Brand Identity */}
        <div className={`flex items-center justify-between border-b px-5 py-5 ${dark ? 'border-slate-800' : 'border-slate-100'}`}>
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl border p-1.5 shadow-sm ${
                dark ? 'border-slate-700 bg-white' : 'border-slate-200/80 bg-white'
              }`}
            >
              <img src="/cineplanet-icon.png?v=3" alt="Cineplanet" className="h-full w-full object-contain" />
            </div>
            <div className="min-w-0">
              <p className="font-display text-[15.5px] font-extrabold tracking-tight truncate">
                Cineplanet <span className={dark ? 'text-sky-400' : 'text-[#004A8C]'}>Monitor</span>
              </p>
              <p className={`text-[11px] font-medium truncate ${muted}`}>Operaciones · Lima Cloud</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className={`rounded-lg p-1.5 lg:hidden ${muted} hover:bg-slate-100`}
            aria-label="Cerrar menú"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Crisp Operational Status Card */}
        <div className="px-4 pt-4">
          <div
            className={`rounded-2xl border px-3.5 py-3 ${
              systemHealthy
                ? dark
                  ? 'border-emerald-500/25 bg-emerald-500/10'
                  : 'border-emerald-200/80 bg-gradient-to-br from-emerald-50/90 to-white'
                : dark
                  ? 'border-rose-500/30 bg-rose-500/10'
                  : 'border-rose-200 bg-rose-50/90'
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5 shrink-0">
                <span
                  className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${
                    systemHealthy ? 'bg-emerald-500' : 'bg-rose-500'
                  }`}
                />
                <span
                  className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                    systemHealthy ? 'bg-emerald-600' : 'bg-rose-600'
                  }`}
                />
              </span>
              <span
                className={`font-display text-xs font-extrabold ${
                  systemHealthy
                    ? dark
                      ? 'text-emerald-300'
                      : 'text-emerald-900'
                    : dark
                      ? 'text-rose-300'
                      : 'text-rose-900'
                }`}
              >
                {systemHealthy ? 'Sistemas Operativos' : `${firingRules || activeAmAlerts} Alerta(s) Activa(s)`}
              </span>
            </div>
            <p
              className={`mt-1 font-mono text-[10.5px] ${
                systemHealthy
                  ? dark
                    ? 'text-emerald-300/80'
                    : 'text-emerald-700/85'
                  : dark
                    ? 'text-rose-300/80'
                    : 'text-rose-700'
              }`}
            >
              {upTargets}/{totalTargets || 4} servicios · en vivo cada 2s
            </p>
          </div>
        </div>

        {/* Linear-style Navigation with Left Accent Indicator */}
        <nav className="mt-6 px-3">
          <p className={`mb-2.5 px-3 font-display text-[10px] font-bold uppercase tracking-widest ${muted}`}>
            Navegación
          </p>
          <div className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`relative group flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-[13px] font-semibold transition-all ${
                    active
                      ? dark
                        ? 'bg-sky-500/15 text-sky-300 ring-1 ring-sky-400/20'
                        : 'bg-[#EFF6FF] text-[#004A8C] ring-1 ring-[#004A8C]/10 shadow-2xs'
                      : dark
                        ? 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                        : 'text-slate-600 hover:bg-slate-100/75 hover:text-slate-900'
                  }`}
                >
                  {active && (
                    <span
                      className={`absolute left-1 top-2 bottom-2 w-1 rounded-full ${
                        dark ? 'bg-sky-400' : 'bg-[#004A8C]'
                      }`}
                    />
                  )}
                  <span className="flex items-center gap-2.5 truncate pl-1">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        active
                          ? dark
                            ? 'text-sky-400'
                            : 'text-[#004A8C]'
                          : dark
                            ? 'text-slate-400 group-hover:text-slate-200'
                            : 'text-slate-400 group-hover:text-slate-700'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                        item.badgeAlert
                          ? 'bg-rose-600 text-white'
                          : active
                            ? dark
                              ? 'bg-sky-500/20 text-sky-200'
                              : 'bg-[#004A8C]/10 text-[#004A8C]'
                            : dark
                              ? 'bg-slate-800 text-slate-400'
                              : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      {/* Bottom Stack Status & Branded Portal CTA */}
      <div className={`border-t p-4 space-y-3.5 ${dark ? 'border-slate-800' : 'border-slate-100'}`}>
        <div className="space-y-1.5 px-1 text-[11.5px]">
          <div className="flex items-center justify-between">
            <span className={`flex items-center gap-2 ${muted}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${data?.prometheusReachable ? 'bg-emerald-500' : 'bg-rose-500'}`} />
              Prometheus
            </span>
            <span className="font-mono text-[11px] font-semibold tabular-nums">
              {upTargets}/{totalTargets || 4} activos
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className={`flex items-center gap-2 ${muted}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${data?.alertmanagerReachable ? 'bg-emerald-500' : 'bg-rose-500'}`} />
              Alertmanager
            </span>
            <span className="font-mono text-[11px] font-semibold">
              {data?.amStatus?.clusterStatus === 'ready' ? 'Listo' : 'Conectando'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className={`flex items-center gap-2 ${muted}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${apiOnline ? 'bg-emerald-500' : 'bg-amber-500'}`} />
              API Cineplanet
            </span>
            <span className="font-mono text-[11px] font-semibold">{apiOnline ? 'En línea' : 'Revisar'}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className={`flex items-center gap-2 ${muted}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${aiReady ? 'bg-sky-500' : 'bg-slate-400'}`} />
              Asistente IA
            </span>
            <span className="font-mono text-[11px] font-semibold">{aiReady ? 'En línea' : 'Listo'}</span>
          </div>
        </div>

        <a
          href={`http://${hostOrigin}:8080`}
          target="_blank"
          rel="noreferrer"
          className="flex w-full items-center justify-between rounded-xl bg-gradient-to-r from-[#004A8C] to-[#0062B8] px-3.5 py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:brightness-110"
        >
          <span className="flex items-center gap-2">
            <Globe className="h-3.5 w-3.5 text-white/90" />
            Portal Cineplanet
          </span>
          <ArrowUpRight className="h-3.5 w-3.5 text-white/80" />
        </a>

        <div className="grid grid-cols-2 gap-1.5">
          {[
            { label: 'Azure Portal', href: AZURE_PORTAL_RG_URL },
            { label: 'App Insights', href: AZURE_APP_INSIGHTS_URL },
            { label: 'Grafana', href: `http://${hostOrigin}:3000` },
            { label: 'Prometheus', href: `http://${hostOrigin}:9090/alerts` },
          ].map((ext) => (
            <a
              key={ext.label}
              href={ext.href}
              target="_blank"
              rel="noreferrer"
              className={`flex items-center justify-between rounded-xl border px-2.5 py-1.5 font-mono text-[10px] font-semibold transition-colors ${
                dark
                  ? 'border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  : 'border-slate-200/75 bg-slate-50/50 text-slate-500 hover:border-slate-300 hover:bg-white hover:text-slate-900'
              }`}
            >
              <span>{ext.label}</span>
              <ArrowUpRight className="h-2.5 w-2.5 opacity-60" />
            </a>
          ))}
        </div>
      </div>
    </div>
  );

  // Speedometer marker position (0..100%) across 0..1.5s range
  const latencyMarkerPct = Math.min(96, Math.max(4, ((p95Val ?? 0) / 1.5) * 100));

  return (
    <div className={`min-h-screen transition-colors ${canvasCls}`}>
      {/* Fixed Left Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-30 hidden w-[264px] lg:block ${sidebarCls}`}>
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-xs"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className={`relative z-10 w-[272px] max-w-[85vw] shadow-2xl ${sidebarCls}`}>
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="lg:pl-[264px]">
        {/* Subtle Cineplanet Accent Hairline */}
        <div className="h-[3px] w-full bg-gradient-to-r from-[#004A8C] via-[#0066CC] to-[#E50246]" />

        {/* Frosted Glass Single-Row Topbar */}
        <header className={`sticky top-0 z-20 ${topbarCls}`}>
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className={`rounded-xl border p-2 lg:hidden ${
                  dark ? 'border-slate-700 text-slate-200' : 'border-slate-200 bg-white text-slate-700'
                }`}
                aria-label="Abrir navegación"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <h1 className="font-display text-[17px] font-extrabold tracking-tight truncate sm:text-[18.5px]">
                    {TAB_META[activeTab].title}
                  </h1>
                  <span
                    className={`hidden sm:inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                      dark
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                        : 'border-emerald-200/90 bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Tiempo real
                  </span>
                </div>
                <p className={`text-[11.5px] truncate ${muted}`}>
                  {TAB_META[activeTab].subtitle}
                  {data && (
                    <span className="ml-2 font-mono text-[10.5px] opacity-80">
                      · {new Date(data.fetchedAt).toLocaleTimeString('es-PE')}
                    </span>
                  )}
                </p>
              </div>
            </div>

            {/* Segmented Apple-style Controls */}
            <div className="flex items-center gap-2">
              <div
                className={`flex items-center rounded-xl p-1 ${
                  dark ? 'bg-slate-800/90' : 'bg-slate-200/60'
                }`}
              >
                {(Object.keys(TIME_WINDOWS) as TimeWindowKey[]).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setWindowKey(k)}
                    className={`rounded-lg px-2.5 py-1 font-mono text-[11px] font-bold transition-all ${
                      windowKey === k
                        ? dark
                          ? 'bg-slate-950 text-white shadow-xs'
                          : 'bg-white text-slate-900 shadow-xs'
                        : dark
                          ? 'text-slate-400 hover:text-white'
                          : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    {k}
                  </button>
                ))}
              </div>

              <select
                aria-label="Intervalo de refresco"
                value={refreshMs}
                onChange={(e) => setRefreshMs(Number(e.target.value) as RefreshOption)}
                className={`rounded-xl border px-2.5 py-1.5 font-mono text-[11px] font-semibold outline-none transition-colors ${
                  dark
                    ? 'border-slate-700 bg-slate-900 text-slate-200'
                    : 'border-slate-200/90 bg-white text-slate-700 shadow-2xs hover:border-slate-300'
                }`}
              >
                <option value={2000}>Auto · 2s</option>
                <option value={5000}>Auto · 5s</option>
                <option value={15000}>Auto · 15s</option>
                <option value={0}>Manual</option>
              </select>

              <button
                type="button"
                onClick={() => {
                  void loadSnapshot(false);
                  void refreshApiHealth();
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all ${
                  dark
                    ? 'border-slate-700 bg-slate-800 text-slate-100 hover:bg-slate-700'
                    : 'border-slate-200/90 bg-white text-slate-700 shadow-2xs hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin text-[#004A8C]' : ''}`} />
                <span className="hidden sm:inline">Actualizar</span>
              </button>

              <button
                type="button"
                onClick={() => setDark((d) => !d)}
                title={dark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-xl border transition-colors ${
                  dark
                    ? 'border-slate-700 bg-slate-800 text-amber-300 hover:bg-slate-700'
                    : 'border-slate-200/90 bg-white text-slate-600 shadow-2xs hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </header>

        {/* Main Workspace Canvas */}
        <main className="mx-auto max-w-[1440px] space-y-12 px-4 py-8 sm:px-6 lg:px-8">
          {loading && !data && (
            <div className={`flex flex-col items-center justify-center rounded-[24px] p-16 text-center ${cardCls}`}>
              <RefreshCw className="h-7 w-7 animate-spin text-[#004A8C]" />
              <p className="mt-3 font-display text-sm font-bold">
                Cargando métricas en tiempo real de Cineplanet Lima…
              </p>
            </div>
          )}

          {/* ============================================================== */}
          {/* 01. RESUMEN EJECUTIVO, SUCURSALES Y CANALES                    */}
          {/* ============================================================== */}
          {showExecutive && data && (
            <section className="space-y-6">
              {/* Executive Health Hero Strip (Zero duplicate pills) */}
              <div
                className={`relative overflow-hidden rounded-[24px] border px-6 py-5 ${
                  systemHealthy
                    ? dark
                      ? 'border-emerald-500/25 bg-gradient-to-r from-emerald-500/15 via-slate-900 to-slate-900'
                      : 'border-emerald-200/80 bg-gradient-to-r from-emerald-50/90 via-white to-[#F5F9FF] shadow-xs'
                    : dark
                      ? 'border-rose-500/35 bg-rose-500/10'
                      : 'border-rose-200 bg-rose-50/90'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-xs ${
                        systemHealthy
                          ? dark
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-emerald-500 text-white'
                          : 'bg-rose-600 text-white'
                      }`}
                    >
                      {systemHealthy ? <ShieldCheck className="h-6 w-6" /> : <AlertTriangle className="h-6 w-6" />}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-[17px] font-extrabold tracking-tight">
                          {systemHealthy
                            ? 'Operación saludable en Cineplanet Lima'
                            : `Atención: ${firingRules || activeAmAlerts} alerta(s) activa(s)`}
                        </h2>
                        {tonePill(systemHealthy ? 'ok' : 'bad', systemHealthy ? 'Todo en orden' : 'Revisar')}
                      </div>
                      <p className={`mt-1 text-xs sm:text-[13px] ${muted}`}>
                        <strong className={dark ? 'text-white' : 'text-slate-900'}>{totalChannelTx} compras reales</strong>{' '}
                        registradas en Web, iPhone y Android
                        {p95Val !== null && (
                          <>
                            {' '}· velocidad de atención{' '}
                            <strong className={dark ? 'text-white' : 'text-slate-900'}>
                              {formatMetricValue(p95Val, 'seconds')}
                            </strong>
                          </>
                        )}
                        {hostCpuPct !== null && hostRamPct !== null && (
                          <>
                            {' '}· servidor Azure holgado (CPU{' '}
                            <strong className={dark ? 'text-white' : 'text-slate-900'}>{hostCpuPct.toFixed(1)}%</strong> · RAM{' '}
                            <strong className={dark ? 'text-white' : 'text-slate-900'}>{hostRamPct.toFixed(1)}%</strong>)
                          </>
                        )}
                        .
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* 4 Elevated White KPI Cards */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {/* KPI 1: Availability */}
                <div className={`rounded-[22px] p-5 ${cardCls}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className={`text-xs font-semibold truncate ${muted}`}>Disponibilidad</p>
                      <p className="mt-2.5 font-mono text-[30px] font-extrabold leading-none tracking-tight tabular-nums">
                        {availVal !== null ? `${availVal.toFixed(2)}%` : '100.0%'}
                      </p>
                    </div>
                    <RadialKpiRing
                      percent={availVal ?? 100}
                      color={toneColorHex(availTone)}
                      trackColor={dark ? '#1E293B' : '#EDF2F7'}
                    />
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-2">
                    {tonePill(
                      availTone,
                      availTone === 'ok' ? 'Cumple meta' : availTone === 'warn' ? 'Riesgo' : availTone === 'bad' ? 'Crítico' : 'Estable',
                    )}
                    <span className={`font-mono text-[10.5px] ${muted}`}>Meta ≥ 99.9%</span>
                  </div>
                </div>

                {/* KPI 2: Functional Success */}
                <div className={`rounded-[22px] p-5 ${cardCls}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className={`text-xs font-semibold truncate ${muted}`}>Compras Exitosas</p>
                      <p className="mt-2.5 font-mono text-[30px] font-extrabold leading-none tracking-tight tabular-nums">
                        {funcVal !== null ? `${funcVal.toFixed(1)}%` : '—'}
                      </p>
                    </div>
                    <RadialKpiRing
                      percent={funcVal ?? 0}
                      color={toneColorHex(funcTone)}
                      trackColor={dark ? '#1E293B' : '#EDF2F7'}
                    />
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-2">
                    {tonePill(
                      funcTone,
                      funcTone === 'ok' ? 'Óptimo' : funcTone === 'warn' ? 'Degradado' : funcTone === 'bad' ? 'Fallo' : 'En espera',
                    )}
                    <span className={`text-[10.5px] ${muted}`}>
                      {data.functionalSuccessWindow === '24h' ? 'Últimas 24 h' : 'Últimos 15 min'}
                    </span>
                  </div>
                </div>

                {/* KPI 3: Latency P95 with 3-zone visual gauge */}
                <div className={`rounded-[22px] p-5 ${cardCls}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className={`text-xs font-semibold truncate ${muted}`}>Velocidad de Respuesta</p>
                      <p className="mt-2.5 font-mono text-[30px] font-extrabold leading-none tracking-tight tabular-nums whitespace-nowrap">
                        {formatMetricValue(p95Val, 'seconds')}
                      </p>
                    </div>
                    {tonePill(
                      p95Tone,
                      p95Tone === 'ok' ? 'Rápido' : p95Tone === 'warn' ? 'Lento' : p95Tone === 'bad' ? 'Crítico' : 'Sin datos',
                    )}
                  </div>
                  <div className="mt-5 space-y-1.5">
                    <div className="relative h-2 w-full rounded-full">
                      <div className="flex h-full w-full gap-0.5 overflow-hidden rounded-full">
                        <div className="h-full w-[53%] bg-emerald-400/75" />
                        <div className="h-full w-[30%] bg-amber-400/75" />
                        <div className="h-full w-[17%] bg-rose-400/80" />
                      </div>
                      <span
                        className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#004A8C] bg-white shadow-sm transition-all duration-500"
                        style={{ left: `${latencyMarkerPct}%` }}
                      />
                    </div>
                    <div className={`flex justify-between font-mono text-[10px] ${muted}`}>
                      <span>0 ms</span>
                      <span>Meta &lt; 800 ms</span>
                      <span>1.5 s</span>
                    </div>
                  </div>
                </div>

                {/* KPI 4: Critical Services UP with live ms latencies */}
                <div className={`rounded-[22px] p-5 ${cardCls}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className={`text-xs font-semibold truncate ${muted}`}>Servicios Activos</p>
                      <p className="mt-2.5 font-mono text-[30px] font-extrabold leading-none tracking-tight tabular-nums">
                        {upVal !== null ? `${Math.round(upVal)} / 2` : '—'}
                      </p>
                    </div>
                    {tonePill(upTone, upVal === 2 ? 'Operativo' : upVal !== null ? `${upVal}/2` : 'Check')}
                  </div>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 font-mono text-[10px] font-semibold tabular-nums ${
                        dark ? 'border-slate-800 bg-slate-900 text-slate-300' : 'border-slate-200/80 bg-slate-50/90 text-slate-700'
                      }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${apiTarget?.health === 'up' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                      API {apiTarget ? `${(apiTarget.lastScrapeDuration * 1000).toFixed(0)}ms` : ''}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 font-mono text-[10px] font-semibold tabular-nums ${
                        dark ? 'border-slate-800 bg-slate-900 text-slate-300' : 'border-slate-200/80 bg-slate-50/90 text-slate-700'
                      }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${pagosTarget?.health === 'up' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                      Pagos {pagosTarget ? `${(pagosTarget.lastScrapeDuration * 1000).toFixed(0)}ms` : ''}
                    </span>
                  </div>
                </div>
              </div>

              {/* HERO BENTO: Interactive Channel Donut + Ranked Lima Cinema Branches */}
              <BranchChannelSpotlight entries={data.multichannelByCinema} dark={dark} />

              {/* Secondary Executive Row */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                <HorizontalBarPanel
                  title={`Compras Confirmadas por Sucursal (${data.functionalByCinemaWindow === '24h' ? 'Últimas 24 h' : 'Últimos 15 min'})`}
                  subtitle="Desglose de compras exitosas, lentas o rechazadas en cada cine"
                  items={functionalBarItems}
                  dark={dark}
                  emptyMessage="Aún no hay compras registradas. Realiza una compra en el Portal Web, iPhone o Android."
                />

                <TimeSeriesChart
                  title="Errores de Servidor vs. Fallos de Compra"
                  subtitle="En 0 es operación perfecta · solo sube si hay fallos"
                  series={data.errorVsFunctionalTrend}
                  unit="count"
                  dark={dark}
                  zeroIsHealthy
                  customColors={['#E11D48', '#7C3AED']}
                />
              </div>
            </section>
          )}

          {/* ============================================================== */}
          {/* 02. RENDIMIENTO Y SALUD DEL SERVIDOR AZURE                     */}
          {/* ============================================================== */}
          {showTechnical && data && (
            <section className="space-y-6">
              {renderSectionHeading(
                '02',
                'Rendimiento y Salud del Servidor Azure',
                'Actividad de clientes, velocidad de respuesta y recursos de la nube en vivo',
                dark
                  ? 'border-sky-500/30 bg-sky-500/10 text-sky-300'
                  : 'border-blue-100 bg-blue-50 text-[#0052CC]',
              )}

              {/* 4 Rich Server Bento Cards WITH Live Mini-Sparklines */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    label: 'Procesador (CPU)',
                    value: hostCpuPct !== null ? `${hostCpuPct.toFixed(1)}%` : '—',
                    spark: hostCpuSpark,
                    color: '#0052CC',
                    icon: Cpu,
                    iconBg: dark ? 'bg-sky-500/15 text-sky-300' : 'bg-blue-50 text-[#0052CC]',
                    tone: (hostCpuPct ?? 0) < 60 ? ('ok' as const) : (hostCpuPct ?? 0) < 85 ? ('warn' as const) : ('bad' as const),
                    status: (hostCpuPct ?? 0) < 60 ? 'Holgado' : (hostCpuPct ?? 0) < 85 ? 'Moderado' : 'Alto',
                    hint: 'Límite alerta: 85%',
                  },
                  {
                    label: 'Memoria (RAM)',
                    value: hostRamPct !== null ? `${hostRamPct.toFixed(1)}%` : '—',
                    spark: hostRamSpark,
                    color: '#4F46E5',
                    icon: MemoryStick,
                    iconBg: dark ? 'bg-indigo-500/15 text-indigo-300' : 'bg-indigo-50 text-indigo-600',
                    tone: (hostRamPct ?? 0) < 65 ? ('ok' as const) : (hostRamPct ?? 0) < 85 ? ('warn' as const) : ('bad' as const),
                    status: (hostRamPct ?? 0) < 65 ? 'Holgada' : (hostRamPct ?? 0) < 85 ? 'Moderada' : 'Alta',
                    hint: 'Límite alerta: 85%',
                  },
                  {
                    label: 'Actividad de Disco',
                    value: formatMetricValue(diskTotalBps, 'bytesPerSec'),
                    spark: diskSpark,
                    color: '#0891B2',
                    icon: HardDrive,
                    iconBg: dark ? 'bg-cyan-500/15 text-cyan-300' : 'bg-cyan-50 text-cyan-700',
                    tone: 'ok' as const,
                    status: 'Normal',
                    hint: 'Lectura y escritura',
                  },
                  {
                    label: 'Tráfico de Red',
                    value: formatMetricValue(netTotalBps, 'bytesPerSec'),
                    spark: netSpark,
                    color: '#059669',
                    icon: Wifi,
                    iconBg: dark ? 'bg-emerald-500/15 text-emerald-300' : 'bg-emerald-50 text-emerald-700',
                    tone: 'ok' as const,
                    status: 'Estable',
                    hint: 'Entrada y salida Azure',
                  },
                ].map((m) => {
                  const Icon = m.icon;
                  return (
                    <div key={m.label} className={`flex flex-col justify-between rounded-[22px] p-5 ${cardCls}`}>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className={`flex h-8 w-8 items-center justify-center rounded-xl ${m.iconBg}`}>
                            <Icon className="h-4 w-4" />
                          </span>
                          <span className={`text-xs font-semibold ${muted}`}>{m.label}</span>
                        </div>
                        {tonePill(m.tone, m.status)}
                      </div>

                      <div className="mt-3 flex items-baseline justify-between gap-2">
                        <p className="font-mono text-[22px] font-extrabold tracking-tight tabular-nums whitespace-nowrap">
                          {m.value}
                        </p>
                        <span className={`text-[10.5px] truncate ${muted}`}>{m.hint}</span>
                      </div>

                      <div className="mt-3">
                        <MiniSparkline values={m.spark} color={m.color} height={36} />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* 4 Balanced Rows of Wide 2-Column Editorial Charts */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                <TimeSeriesChart
                  title="Actividad de Compras y Peticiones (por minuto)"
                  subtitle="Cuántas solicitudes por minuto recibe la plataforma de Cineplanet"
                  series={data.redReqRate}
                  unit="rpm"
                  dark={dark}
                  customColors={['#0052CC', '#E50246', '#059669']}
                />
                <TimeSeriesChart
                  title="Velocidad de Respuesta de la API"
                  subtitle="Tiempo que tarda una compra · meta rápida < 800 ms"
                  series={data.redP95ByOp}
                  unit="seconds"
                  dark={dark}
                  customColors={['#0052CC', '#059669']}
                  threshold={{ value: 1.5, label: 'Alerta 1.5s', color: '#D97706' }}
                />
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                <TimeSeriesChart
                  title="Porcentaje de Errores del Servidor"
                  subtitle="0% significa sin caídas · alerta crítica si supera 5%"
                  series={data.redErrorRatePct}
                  unit="percent"
                  dark={dark}
                  zeroIsHealthy
                  customColors={['#E11D48']}
                  threshold={{ value: 5, label: 'Alerta 5%', color: '#E11D48' }}
                />
                <TimeSeriesChart
                  title="Uso de Procesador (CPU) en Azure"
                  subtitle="Carga de trabajo del servidor y servicios Docker · límite seguro 85%"
                  series={data.useCpuHostAndContainers}
                  unit="percent"
                  dark={dark}
                  threshold={{ value: 85, label: 'Límite 85%', color: '#D97706' }}
                />
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                <TimeSeriesChart
                  title="Uso de Memoria RAM del Servidor"
                  subtitle="Porcentaje de memoria ocupada actualmente en la máquina virtual"
                  series={data.useRamHostPct}
                  unit="percent"
                  dark={dark}
                  customColors={['#0052CC']}
                  threshold={{ value: 85, label: 'Límite 85%', color: '#D97706' }}
                />
                <TimeSeriesChart
                  title="Lectura y Escritura en Disco"
                  subtitle="Actividad de guardado y lectura de datos en el disco del servidor"
                  series={data.useDiskIOBps}
                  unit="bytesPerSec"
                  dark={dark}
                  customColors={['#0891B2', '#EA580C']}
                />
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                <TimeSeriesChart
                  title="Tráfico de Red (Datos Recibidos y Enviados)"
                  subtitle="Volumen de información que entra y sale del servidor en tiempo real"
                  series={data.useNetworkBps}
                  unit="bytesPerSec"
                  dark={dark}
                  customColors={['#059669', '#7C3AED']}
                />
                <TimeSeriesChart
                  title="Memoria por Servicio Docker (MiB)"
                  subtitle="Memoria que utiliza cada componente de la plataforma en Azure"
                  series={data.useRamContainersMiB}
                  unit="mib"
                  dark={dark}
                />
              </div>
            </section>
          )}

          {/* ============================================================== */}
          {/* 03. SERVICIOS CONECTADOS Y REGLAS DE VIGILANCIA                */}
          {/* ============================================================== */}
          {showPrometheus && data && (
            <section className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                {renderSectionHeading(
                  '03',
                  'Servicios Conectados y Reglas de Vigilancia',
                  'Supervisión continua cada 2 segundos sobre ventas, pagos y servidor Azure',
                  dark
                    ? 'border-orange-500/30 bg-orange-500/10 text-orange-300'
                    : 'border-orange-100 bg-orange-50 text-orange-600',
                )}

                <div className={`flex items-center rounded-xl p-1 ${dark ? 'bg-slate-800' : 'bg-slate-200/60'}`}>
                  {(
                    [
                      { id: 'all', label: `Todas (${data.rules.length})` },
                      { id: 'firing', label: `Activas (${firingRules})` },
                      { id: 'pending', label: `En revisión (${pendingRules})` },
                      { id: 'inactive', label: `OK (${inactiveRules})` },
                    ] as const
                  ).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setRuleFilter(st.id)}
                      className={`rounded-lg px-2.5 py-1 font-mono text-[11px] font-bold transition-all ${
                        ruleFilter === st.id
                          ? dark
                            ? 'bg-slate-950 text-white shadow-xs'
                            : 'bg-white text-slate-900 shadow-xs'
                          : dark
                            ? 'text-slate-400 hover:text-white'
                            : 'text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 4 Signature Connected Service Cards with Dedicated Icons & Top Accent */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {data.targets.map((t) => {
                  const info = prettyTargetInfo(t.job);
                  const Icon = info.icon;
                  const isUp = t.health === 'up';
                  return (
                    <div
                      key={`${t.job}-${t.instance}`}
                      className={`relative overflow-hidden rounded-[22px] p-5 ${cardCls}`}
                    >
                      <div
                        className={`absolute inset-x-0 top-0 h-[3px] ${
                          isUp ? 'bg-gradient-to-r from-emerald-400 to-emerald-500' : 'bg-rose-500'
                        }`}
                      />
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className={`flex h-10 w-10 items-center justify-center rounded-2xl ${
                            dark ? info.iconBgDark : info.iconBgLight
                          }`}
                        >
                          <Icon className="h-5 w-5" />
                        </span>
                        {tonePill(isUp ? 'ok' : 'bad', isUp ? 'Activo' : 'Caído')}
                      </div>

                      <h3 className="mt-3.5 font-display text-[14.5px] font-extrabold tracking-tight">{info.name}</h3>
                      <p className={`mt-0.5 text-xs ${muted}`}>{info.desc}</p>

                      <div
                        className={`mt-4 flex items-center justify-between border-t pt-3 font-mono text-[11px] tabular-nums ${
                          dark ? 'border-slate-800 text-slate-400' : 'border-slate-100 text-slate-500'
                        }`}
                      >
                        <span>
                          <strong className={dark ? 'text-slate-200' : 'text-slate-900'}>
                            {(t.lastScrapeDuration * 1000).toFixed(1)} ms
                          </strong>
                        </span>
                        <span>{timeAgo(t.lastScrape)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Editorial Rules Table */}
              <div className={`overflow-hidden rounded-[24px] ${cardCls}`}>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className={`border-b font-display text-[10.5px] font-bold uppercase tracking-wider ${tableHeadCls}`}>
                        <th className="py-4 pl-6 pr-3">Regla de Vigilancia</th>
                        <th className="py-4 px-3">Prioridad</th>
                        <th className="py-4 px-3">Estado</th>
                        <th className="py-4 px-3">Espera</th>
                        <th className="py-4 pl-3 pr-6">Qué vigila</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${rowDivCls}`}>
                      {filteredRules.length === 0 ? (
                        <tr>
                          <td colSpan={5} className={`py-10 text-center text-xs ${muted}`}>
                            No hay reglas en estado «{ruleFilter}».
                          </td>
                        </tr>
                      ) : (
                        filteredRules.map((rule) => {
                          const sev = rule.labels.severidad || 'P3';
                          const sevCls =
                            sev === 'P1'
                              ? dark
                                ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                                : 'bg-rose-50 text-rose-700 border-rose-200'
                              : sev === 'P2'
                                ? dark
                                  ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                                  : 'bg-amber-50 text-amber-700 border-amber-200'
                                : dark
                                  ? 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                                  : 'bg-blue-50 text-blue-700 border-blue-200';
                          const areaLabel = rule.groupName.includes('aplicacion') ? 'Aplicación y Ventas' : 'Servidor Azure';
                          return (
                            <tr key={`${rule.groupName}-${rule.name}`} className={`transition-colors ${rowHoverCls}`}>
                              <td className="py-4 pl-6 pr-3">
                                <div className="flex items-start gap-2.5">
                                  {rule.state === 'firing' ? (
                                    <Flame className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 animate-pulse" />
                                  ) : (
                                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                                  )}
                                  <div>
                                    <p className="font-display text-[13px] font-bold">{prettyRuleName(rule.name)}</p>
                                    <span
                                      className={`mt-1 inline-block rounded-md px-1.5 py-0.5 text-[10px] font-medium ${
                                        dark ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-500'
                                      }`}
                                    >
                                      {areaLabel}
                                    </span>
                                  </div>
                                </div>
                              </td>
                              <td className="py-4 px-3">
                                <span className={`inline-flex rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold ${sevCls}`}>
                                  {sev === 'P1' ? 'P1 Crítica' : sev === 'P2' ? 'P2 Media' : 'P3 Preventiva'}
                                </span>
                              </td>
                              <td className="py-4 px-3">
                                {rule.state === 'firing' ? (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2.5 py-0.5 font-mono text-[10px] font-bold text-white animate-pulse">
                                    ACTIVA
                                  </span>
                                ) : rule.state === 'pending' ? (
                                  <span className="inline-flex items-center rounded-full bg-amber-500 px-2.5 py-0.5 font-mono text-[10px] font-bold text-white">
                                    REVISIÓN
                                  </span>
                                ) : (
                                  tonePill('ok', 'OK')
                                )}
                              </td>
                              <td className="py-4 px-3 font-mono text-[11.5px] font-semibold tabular-nums">{rule.duration}s</td>
                              <td className="py-4 pl-3 pr-6 text-[12.5px] font-medium">
                                {formatRuleSummary(rule.annotations.resumen)}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {/* ============================================================== */}
          {/* 04. ALERTAS ACTIVAS Y CORREOS ENVIADOS DESDE AZURE             */}
          {/* ============================================================== */}
          {showAlertmanager && data && (
            <section className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                {renderSectionHeading(
                  '04',
                  'Alertas Activas y Correos Enviados desde Azure',
                  'Incidentes en vivo y registro oficial de correos enviados por Azure Monitor',
                  dark
                    ? 'border-rose-500/30 bg-rose-500/10 text-rose-300'
                    : 'border-rose-100 bg-rose-50 text-[#E50246]',
                )}
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                {/* Active Incidents Card */}
                <div className={`rounded-[24px] p-6 ${cardCls}`}>
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="font-display text-[15px] font-extrabold">
                      Incidentes Activos ({data.amAlerts.length})
                    </h3>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-semibold ${
                        dark
                          ? 'border-slate-700 bg-slate-800 text-slate-300'
                          : 'border-slate-200 bg-slate-50 text-slate-600'
                      }`}
                    >
                      <Mail className="h-3 w-3 text-[#0052CC]" />
                      Azure Email (ACS) listo
                    </span>
                  </div>

                  {data.amAlerts.length === 0 ? (
                    <div
                      className={`flex flex-col items-center justify-center rounded-2xl border px-6 py-12 text-center ${
                        dark
                          ? 'border-emerald-500/20 bg-emerald-500/[0.04]'
                          : 'border-emerald-100 bg-gradient-to-b from-emerald-50/60 to-white'
                      }`}
                    >
                      {/* Concentric Calm Shield */}
                      <div className="relative flex h-20 w-20 items-center justify-center">
                        <span
                          className={`absolute inset-0 rounded-full ${
                            dark ? 'bg-emerald-500/10' : 'bg-emerald-100/70'
                          }`}
                        />
                        <span
                          className={`absolute inset-2.5 rounded-full ${
                            dark ? 'bg-emerald-500/15' : 'bg-emerald-200/70'
                          }`}
                        />
                        <div className="relative flex h-11 w-11 items-center justify-center rounded-full bg-emerald-500 text-white shadow-md">
                          <ShieldCheck className="h-6 w-6" />
                        </div>
                      </div>
                      <p className={`mt-4 font-display text-[16px] font-extrabold ${dark ? 'text-emerald-300' : 'text-emerald-950'}`}>
                        Sistema Saludable — 0 Alertas Activas
                      </p>
                      <p className={`mt-1.5 max-w-md text-xs leading-relaxed ${muted}`}>
                        Todas las reglas de vigilancia operan con normalidad. Si ocurre una falla real en compras o en el servidor, aparecerá aquí al instante y se enviará un correo oficial desde Azure.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {data.amAlerts.map((al) => {
                        const name = al.labels.alertname || 'Alerta';
                        const sev = al.labels.severidad || 'P2';
                        return (
                          <div
                            key={al.fingerprint}
                            className={`rounded-2xl border p-4 ${
                              dark ? 'border-rose-500/35 bg-rose-500/10' : 'border-rose-200 bg-rose-50/70'
                            }`}
                          >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="rounded-full bg-rose-600 px-2.5 py-0.5 font-mono text-[10px] font-bold text-white">
                                    {sev}
                                  </span>
                                  <span className="font-display text-xs font-extrabold">{prettyRuleName(name)}</span>
                                </div>
                                <p className="mt-1.5 text-xs font-medium">
                                  {formatRuleSummary(al.annotations.resumen || al.annotations.summary)}
                                </p>
                                <p className={`mt-1 font-mono text-[10.5px] ${muted}`}>
                                  Inicio {timeAgo(al.startsAt)}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  askFloatingAgent(
                                    `¿Me explicas qué está pasando con «${prettyRuleName(name)}» y cómo lo arreglamos?`,
                                    name,
                                  )
                                }
                                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#004A8C] to-[#0066CC] px-3 py-1.5 font-display text-xs font-bold text-white shadow-xs hover:brightness-110"
                              >
                                <Sparkles className="h-3.5 w-3.5" />
                                Preguntar al asistente
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Azure Sent Emails History Card */}
                <div className={`flex flex-col rounded-[24px] p-6 ${cardCls}`}>
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <h3 className="flex items-center gap-2 font-display text-[15px] font-extrabold">
                      <Mail className="h-4 w-4 text-[#0052CC]" />
                      Correos Enviados desde Azure ({sentEmails.length})
                    </h3>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                        dark
                          ? 'border-sky-500/30 bg-sky-500/10 text-sky-300'
                          : 'border-blue-100 bg-[#EFF6FF] text-[#004A8C]'
                      }`}
                    >
                      Azure Monitor
                    </span>
                  </div>

                  {sentEmails.length === 0 ? (
                    <div
                      className={`flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-12 text-center ${
                        dark ? 'border-slate-800 text-slate-400' : 'border-slate-200 bg-slate-50/50 text-slate-500'
                      }`}
                    >
                      <Mail className="h-6 w-6 opacity-40" />
                      <p className="mt-2.5 font-display text-xs font-bold">Sin correos enviados todavía</p>
                      <p className="mt-1 max-w-xs text-[11.5px]">
                        Cada correo consolidado que Azure Monitor envíe a tu Gmail aparecerá registrado aquí automáticamente.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
                      {sentEmails.map((em) => {
                        const sev = (em.severity || 'P2').toUpperCase();
                        const sevBadge =
                          sev === 'P1'
                            ? dark
                              ? 'bg-rose-500/20 text-rose-300 border-rose-500/35'
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                            : sev === 'P2'
                              ? dark
                                ? 'bg-amber-500/20 text-amber-300 border-amber-500/35'
                                : 'bg-amber-50 text-amber-700 border-amber-200'
                              : dark
                                ? 'bg-sky-500/20 text-sky-300 border-sky-500/35'
                                : 'bg-blue-50 text-[#004A8C] border-blue-200';
                        const cleanTitle = (em.title || em.subject || '').replace(/^\[Azure\s*·\s*Cineplanet Lima\]\s*/i, '');
                        return (
                          <div
                            key={`${em.id}-${em.sent_at_iso}`}
                            className={`rounded-2xl border p-4 transition-colors ${
                              dark
                                ? 'border-slate-800 bg-slate-900/60 hover:border-slate-700'
                                : 'border-slate-200/85 bg-slate-50/60 hover:border-slate-300 hover:bg-white'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5">
                                <span className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold ${sevBadge}`}>
                                  {sev === 'P1' ? 'P1 Crítica' : sev === 'P2' ? 'P2 Media' : `${sev} Preventiva`}
                                </span>
                                <span
                                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                                    dark ? 'bg-emerald-500/15 text-emerald-300' : 'bg-emerald-50 text-emerald-700'
                                  }`}
                                >
                                  <CheckCircle2 className="h-3 w-3" />
                                  Enviado
                                </span>
                              </div>
                              <span className={`inline-flex items-center gap-1 font-mono text-[10.5px] ${muted}`}>
                                <Clock className="h-3 w-3" />
                                {em.sent_at_lima}
                              </span>
                            </div>

                            <p className="mt-2 font-display text-[13px] font-extrabold leading-snug">
                              {cleanTitle}
                            </p>
                            {em.summary && (
                              <p className={`mt-1 line-clamp-2 text-xs leading-relaxed ${muted}`}>
                                {em.summary}
                              </p>
                            )}

                            <div
                              className={`mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t pt-2 font-mono text-[10.5px] ${
                                dark ? 'border-slate-800 text-slate-400' : 'border-slate-200/70 text-slate-500'
                              }`}
                            >
                              <span className="truncate">
                                Para: <strong className={dark ? 'text-slate-200' : 'text-slate-700'}>{em.recipients.join(', ')}</strong>
                              </span>
                              <span className="opacity-80">ID {em.id.slice(0, 8)}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* ============================================================== */}
          {/* 05. NUBE AZURE Y APLICACIONES EN VIVO                          */}
          {/* ============================================================== */}
          {showCloud && (
            <section className="space-y-6">
              {renderSectionHeading(
                '05',
                'Nube Azure y Aplicaciones en Vivo',
                'Accesos directos a tus portales, herramientas de monitoreo y servicios en Microsoft Azure',
                dark
                  ? 'border-sky-500/30 bg-sky-500/10 text-sky-300'
                  : 'border-blue-100 bg-[#EFF6FF] text-[#0078D4]',
              )}
              <CloudServicesDirectory dark={dark} hostOrigin={hostOrigin} />
            </section>
          )}

          {/* Subtle Editorial Footer */}
          <footer
            className={`flex flex-wrap items-center justify-between gap-2 border-t pt-6 pb-20 text-[11.5px] ${
              dark ? 'border-slate-800 text-slate-500' : 'border-slate-200/70 text-slate-400'
            }`}
          >
            <span className="font-medium">
              Cineplanet Perú · Centro de Monitoreo en Tiempo Real (Lima)
            </span>
            <span className="font-mono text-[11px]">
              Azure Mexico Central · Actualización automática cada 2s
            </span>
          </footer>
        </main>
      </div>

      {/* Pequeño Agente IA conversacional flotante al costado de la página principal */}
      <FloatingAiAgent
        dark={dark}
        systemHealthy={systemHealthy}
        activeAlertsCount={firingRules || activeAmAlerts}
        externalPrompt={agentExternalPrompt}
        onActionCompleted={() => {
          void loadSnapshot(true);
          void refreshApiHealth();
        }}
      />
    </div>
  );
}

export default App;
