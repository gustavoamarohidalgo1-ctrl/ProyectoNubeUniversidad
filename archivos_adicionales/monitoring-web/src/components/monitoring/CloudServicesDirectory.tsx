import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Bell,
  Cloud,
  Code2,
  Database,
  FolderKanban,
  Globe,
  HeartPulse,
  Mail,
  Radar,
  Server,
  Sparkles,
} from 'lucide-react';

interface CloudServicesDirectoryProps {
  dark: boolean;
  hostOrigin: string;
}

// El portal usa la cuenta en sesión y muestra los recursos del operador.
const portalResources = (type: string) => `https://portal.azure.com/#browse/${type}`;
export const AZURE_PORTAL_RG_URL = portalResources('resourcegroups');
export const AZURE_APP_INSIGHTS_URL = portalResources('microsoft.insights%2Fcomponents');

interface ServiceLinkCard {
  name: string;
  desc: string;
  href: string;
  tag: string;
  icon: typeof Globe;
  iconLight: string;
  iconDark: string;
  accentBar: string;
}

export function CloudServicesDirectory({ dark, hostOrigin }: CloudServicesDirectoryProps) {
  const cardCls = dark ? 'sre-card-dark' : 'sre-card-light';
  const muted = dark ? 'text-slate-400' : 'text-slate-500';

  const appServices: ServiceLinkCard[] = [
    {
      name: 'Portal Web Cineplanet',
      desc: 'Sitio comercial de cartelera, compra de entradas y dulcería en vivo.',
      href: `http://${hostOrigin}:8080`,
      tag: 'Web · :8080',
      icon: Globe,
      iconLight: 'bg-rose-50 text-[#E50246]',
      iconDark: 'bg-rose-500/15 text-rose-300',
      accentBar: 'from-[#004A8C] to-[#E50246]',
    },
    {
      name: 'Grafana Dashboards',
      desc: 'Tableros técnico y ejecutivo conectados en tiempo real a Prometheus.',
      href: `http://${hostOrigin}:3000`,
      tag: 'Grafana · :3000',
      icon: BarChart3,
      iconLight: 'bg-orange-50 text-orange-600',
      iconDark: 'bg-orange-500/15 text-orange-300',
      accentBar: 'from-orange-400 to-amber-500',
    },
    {
      name: 'Prometheus (Métricas y Reglas)',
      desc: 'Base de series temporales, objetivos activos y reglas cada 2 segundos.',
      href: `http://${hostOrigin}:9090/alerts`,
      tag: 'TSDB · :9090',
      icon: Activity,
      iconLight: 'bg-amber-50 text-amber-600',
      iconDark: 'bg-amber-500/15 text-amber-300',
      accentBar: 'from-amber-400 to-orange-500',
    },
    {
      name: 'Alertmanager',
      desc: 'Motor de agrupación, inhibición y envío único de alertas hacia Azure.',
      href: `http://${hostOrigin}:9093`,
      tag: 'Alertas · :9093',
      icon: Bell,
      iconLight: 'bg-rose-50 text-rose-600',
      iconDark: 'bg-rose-500/15 text-rose-300',
      accentBar: 'from-rose-400 to-pink-600',
    },
    {
      name: 'API de Compras (Swagger)',
      desc: 'Documentación interactiva OpenAPI para revisar y probar endpoints.',
      href: `http://${hostOrigin}:8000/docs`,
      tag: 'FastAPI · :8000',
      icon: Code2,
      iconLight: 'bg-emerald-50 text-emerald-700',
      iconDark: 'bg-emerald-500/15 text-emerald-300',
      accentBar: 'from-emerald-400 to-teal-500',
    },
    {
      name: 'Estado de Salud API',
      desc: 'Respuesta JSON en vivo monitoreada por la sonda global de Azure.',
      href: `http://${hostOrigin}:8080/api/health`,
      tag: 'Health · /api/health',
      icon: HeartPulse,
      iconLight: 'bg-blue-50 text-[#0052CC]',
      iconDark: 'bg-sky-500/15 text-sky-300',
      accentBar: 'from-[#0052CC] to-sky-400',
    },
  ];

  const azureServices: ServiceLinkCard[] = [
    {
      name: 'Grupo de Recursos Azure',
      desc: 'Panel general con todos tus recursos desplegados en tu suscripción.',
      href: AZURE_PORTAL_RG_URL,
      tag: 'Grupos de recursos',
      icon: FolderKanban,
      iconLight: 'bg-sky-50 text-[#0078D4]',
      iconDark: 'bg-sky-500/15 text-sky-300',
      accentBar: 'from-[#0078D4] to-sky-400',
    },
    {
      name: 'Máquina Virtual Azure',
      desc: 'Controla encendido/apagado, CPU, disco SSD y red de tu VM.',
      href: portalResources('Microsoft.Compute%2FvirtualMachines'),
      tag: 'Mexico Central · B2als_v2',
      icon: Server,
      iconLight: 'bg-blue-50 text-[#004A8C]',
      iconDark: 'bg-blue-500/15 text-blue-300',
      accentBar: 'from-[#004A8C] to-[#0078D4]',
    },
    {
      name: 'Application Insights',
      desc: 'Trazas distribuidas, disponibilidad y mapa de dependencias en la nube.',
      href: AZURE_APP_INSIGHTS_URL,
      tag: 'East US · APM',
      icon: Sparkles,
      iconLight: 'bg-violet-50 text-violet-700',
      iconDark: 'bg-violet-500/15 text-violet-300',
      accentBar: 'from-violet-500 to-indigo-500',
    },
    {
      name: 'Sonda de Disponibilidad',
      desc: 'Monitoreo sintético global cada 5 min desde 3 regiones de Azure.',
      href: portalResources('Microsoft.Insights%2Fwebtests'),
      tag: 'WebTest · 3 regiones',
      icon: Radar,
      iconLight: 'bg-emerald-50 text-emerald-700',
      iconDark: 'bg-emerald-500/15 text-emerald-300',
      accentBar: 'from-emerald-500 to-cyan-500',
    },
    {
      name: 'Azure Communication Services',
      desc: 'Servicio oficial de correos Azure Monitor (dominio azurecomm.net).',
      href: portalResources('Microsoft.Communication%2FCommunicationServices'),
      tag: 'ACS Email · Oficial',
      icon: Mail,
      iconLight: 'bg-cyan-50 text-cyan-700',
      iconDark: 'bg-cyan-500/15 text-cyan-300',
      accentBar: 'from-cyan-500 to-[#0078D4]',
    },
    {
      name: 'Log Analytics Workspace',
      desc: 'Almacén centralizado de telemetría y consultas KQL de la plataforma.',
      href: portalResources('Microsoft.OperationalInsights%2Fworkspaces'),
      tag: 'East US · KQL',
      icon: Database,
      iconLight: 'bg-indigo-50 text-indigo-700',
      iconDark: 'bg-indigo-500/15 text-indigo-300',
      accentBar: 'from-indigo-500 to-blue-500',
    },
  ];

  const renderGrid = (items: ServiceLinkCard[]) => (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <a
            key={item.name}
            href={item.href}
            target="_blank"
            rel="noreferrer"
            className={`group relative flex flex-col justify-between overflow-hidden rounded-[22px] p-5 transition-all hover:-translate-y-0.5 ${cardCls}`}
          >
            <div className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r opacity-85 ${item.accentBar}`} />

            <div>
              <div className="flex items-start justify-between gap-3">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                    dark ? item.iconDark : item.iconLight
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold transition-colors ${
                    dark
                      ? 'border-slate-700 bg-slate-800/90 text-slate-300 group-hover:border-sky-500/40 group-hover:text-sky-300'
                      : 'border-slate-200/90 bg-slate-50 text-slate-600 group-hover:border-[#004A8C]/35 group-hover:bg-[#EFF6FF] group-hover:text-[#004A8C]'
                  }`}
                >
                  Abrir
                  <ArrowUpRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>

              <h4 className="mt-3.5 font-display text-[14.5px] font-extrabold tracking-tight group-hover:text-[#004A8C] dark:group-hover:text-sky-300">
                {item.name}
              </h4>
              <p className={`mt-1 text-xs leading-relaxed ${muted}`}>{item.desc}</p>
            </div>

            <div
              className={`mt-4 flex items-center justify-between border-t pt-3 font-mono text-[10.5px] ${
                dark ? 'border-slate-800 text-slate-400' : 'border-slate-100 text-slate-500'
              }`}
            >
              <span className="truncate font-semibold">{item.tag}</span>
              <span className="opacity-70">Nueva pestaña</span>
            </div>
          </a>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-8">
      {/* Group 1: Live Applications & Observability Tools */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-[#004A8C]" />
            <h3 className="font-display text-[14.5px] font-extrabold tracking-tight">
              Aplicaciones y Herramientas en Vivo
            </h3>
          </div>
          <span className={`font-mono text-[11px] ${muted}`}>Servidor Azure · {hostOrigin}</span>
        </div>
        {renderGrid(appServices)}
      </div>

      {/* Group 2: Microsoft Azure Cloud Console Links */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Cloud className="h-4 w-4 text-[#0078D4]" />
            <h3 className="font-display text-[14.5px] font-extrabold tracking-tight">
              Servicios en Microsoft Azure Cloud
            </h3>
          </div>
          <span
            className={`rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-semibold ${
              dark
                ? 'border-sky-500/30 bg-sky-500/10 text-sky-300'
                : 'border-blue-100 bg-[#EFF6FF] text-[#004A8C]'
            }`}
          >
            Suscripción Azure · Recursos del operador
          </span>
        </div>
        {renderGrid(azureServices)}
      </div>
    </div>
  );
}
