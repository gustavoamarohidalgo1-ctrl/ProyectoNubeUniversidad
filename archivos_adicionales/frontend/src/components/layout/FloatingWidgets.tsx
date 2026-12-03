import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  Clock,
  MessageCircle,
  Popcorn,
  Send,
  ShieldAlert,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { useBooking } from '../../context/BookingContext';
import type { LabScenario } from '../../types/cinema';

const SCENARIOS: { id: LabScenario; label: string; desc: string; icon: typeof Zap; color: string }[] = [
  {
    id: 'normal',
    label: 'Normal (HTTP 200)',
    desc: 'Flujo saludable < 250 ms',
    icon: Zap,
    color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  },
  {
    id: 'lento',
    label: 'Saturación (2.0 s)',
    desc: 'Degradación pagos → Alerta P2',
    icon: Clock,
    color: 'text-amber-700 bg-amber-50 border-amber-200',
  },
  {
    id: 'error',
    label: 'Error 500 (Sev1)',
    desc: 'Falla crítica en pasarela',
    icon: AlertTriangle,
    color: 'text-rose-700 bg-rose-50 border-rose-200',
  },
  {
    id: 'fallo-funcional',
    label: 'Fallo Funcional (200)',
    desc: 'HTTP 200 con rechazo de negocio',
    icon: ShieldAlert,
    color: 'text-purple-700 bg-purple-50 border-purple-200',
  },
];

interface ChatMsg {
  id: number;
  from: 'mayi' | 'user';
  text: string;
}

const INITIAL_MESSAGES: ChatMsg[] = [
  {
    id: 1,
    from: 'mayi',
    text: '¡Hola! Soy Mayi, tu asistente virtual de Cineplanet Perú. ¿En qué puedo ayudarte hoy con tus entradas, horarios, dulcería o beneficios Socio?',
  },
];

function getMayiReply(input: string): string {
  const q = input.toLowerCase();
  if (q.includes('dulc') || q.includes('canchita') || q.includes('combo') || q.includes('hot dog')) {
    return 'Puedes pedir tu Canchita Gigante, Combo 2 Olé y los nuevos Hot Dog Charrúa y Americano desde la sección Dulcería con precios preferenciales de Socio Cineplanet.';
  }
  if (q.includes('socio') || q.includes('punto') || q.includes('cumple')) {
    return 'Con Socio Cineplanet acumulas visitas y puntos por cada compra, disfrutas hasta 20% de descuento en entradas y dulcería, y tienes entrada gratis en el mes de tu cumpleaños.';
  }
  if (q.includes('martes') || q.includes('promo') || q.includes('descuento') || q.includes('yape')) {
    return 'Todos los martes tenemos Martes Loco Cineplanet con tarifas especiales, y puedes pagar con Yape, Plin o tarjeta en pocos segundos.';
  }
  if (q.includes('cine') || q.includes('sede') || q.includes('prime') || q.includes('xtreme')) {
    return 'Contamos con Salas Prime, XTREME y SCREENX en nuestros complejos de Lima como CP San Miguel, CP Alcázar, CP Salaverry y CP Primavera.';
  }
  return 'Puedo ayudarte a revisar la cartelera de hoy, ubicar tu Cineplanet más cercano, elegir tus combos en Dulcería o conocer los beneficios de Socio Cineplanet.';
}

export function FloatingWidgets() {
  const { pathname } = useLocation();
  const [helperOpen, setHelperOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<'mayi' | 'sre'>('mayi');
  const [messages, setMessages] = useState<ChatMsg[]>(INITIAL_MESSAGES);
  const [draft, setDraft] = useState('');
  const { labScenario, setLabScenario, apiOnline } = useBooking();

  const showDoorPill = pathname !== '/compra' && pathname !== '/observabilidad';

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setMessages((prev) => [
      ...prev,
      { id: Date.now(), from: 'user', text },
      { id: Date.now() + 1, from: 'mayi', text: getMayiReply(text) },
    ]);
    setDraft('');
  };

  return (
    <>
      {/* Bottom-center "Cineplanet a tu puerta" magenta pill (exact cineplanet.com.pe motif) */}
      {showDoorPill && (
        <div className="pointer-events-none fixed bottom-5 inset-x-0 z-30 flex justify-center px-4">
          <Link
            to="/dulceria"
            className="pointer-events-auto cp-cta-magenta group inline-flex items-center gap-2.5 rounded-full px-5 py-2.5 font-display text-xs font-extrabold tracking-wide text-white shadow-xl transition-transform hover:scale-105"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#E50246] shadow-xs transition-transform group-hover:rotate-12">
              <Popcorn className="h-4 w-4" />
            </span>
            <span>Cineplanet a tu puerta</span>
          </Link>
        </div>
      )}

      {/* Bottom-right "¡Hola!" Mayi Virtual Assistant */}
      <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
        {helperOpen && (
          <div className="w-[345px] max-w-[calc(100vw-2.5rem)] overflow-hidden rounded-2xl border border-[#DEDFE3] bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-[#004A8C] px-4 py-3 text-white">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E50246] font-display text-xs font-black text-white">
                  M
                </span>
                <div>
                  <p className="font-display text-xs font-extrabold">Mayi · Asistente Cineplanet</p>
                  <p className="flex items-center gap-1.5 text-[11px] text-white/80">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    En línea ahora
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setDrawerTab((t) => (t === 'mayi' ? 'sre' : 'mayi'))}
                  title="Consola SRE / Diagnóstico"
                  className={`rounded-full p-1.5 transition-colors ${
                    drawerTab === 'sre' ? 'bg-white text-[#004A8C]' : 'text-white/75 hover:bg-white/15 hover:text-white'
                  }`}
                >
                  <Activity className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setHelperOpen(false)}
                  className="rounded-full p-1.5 hover:bg-white/15"
                  aria-label="Cerrar asistente"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {drawerTab === 'mayi' ? (
              <div className="flex flex-col">
                <div className="max-h-[260px] space-y-2.5 overflow-y-auto bg-[#F8FAFC] p-4">
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                          m.from === 'user'
                            ? 'bg-[#004A8C] text-white rounded-br-sm'
                            : 'bg-white text-[#0D1F3F] border border-[#E5E7EB] rounded-bl-sm shadow-2xs'
                        }`}
                      >
                        {m.text}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-1.5 border-t border-[#EDEFF2] bg-white px-3 pt-2.5">
                  {['Combos Dulcería', 'Beneficios Socio', 'Salas Prime'].map((quick) => (
                    <button
                      key={quick}
                      type="button"
                      onClick={() =>
                        setMessages((prev) => [
                          ...prev,
                          { id: Date.now(), from: 'user', text: quick },
                          { id: Date.now() + 1, from: 'mayi', text: getMayiReply(quick) },
                        ])
                      }
                      className="inline-flex items-center gap-1 rounded-full border border-[#DEDFE3] bg-[#F6F6F6] px-2.5 py-1 text-[10px] font-bold text-[#004A8C] hover:border-[#004A8C]"
                    >
                      <Sparkles className="h-2.5 w-2.5 text-[#E50246]" />
                      {quick}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleSend} className="flex items-center gap-2 p-3">
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Escribe tu consulta..."
                    className="flex-1 rounded-full border border-[#DEDFE3] bg-[#F6F6F6] px-3.5 py-2 text-xs text-[#0D1F3F] focus:border-[#004A8C] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Enviar mensaje"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E50246] text-white hover:bg-[#B20237]"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </form>
              </div>
            ) : (
              <div className="p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-display font-extrabold text-[#004A8C]">Diagnóstico Cloud &amp; SRE</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                      apiOnline ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {apiOnline ? 'Azure Live' : 'Offline'}
                  </span>
                </div>

                <div className="mt-3 space-y-2">
                  {SCENARIOS.map((sc) => {
                    const Icon = sc.icon;
                    const active = labScenario === sc.id;
                    return (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => setLabScenario(sc.id)}
                        className={`flex w-full items-center gap-2.5 rounded-xl border p-2.5 text-left transition-all ${
                          active
                            ? `${sc.color} ring-2 ring-[#004A8C]/30`
                            : 'border-[#DEDFE3] bg-white hover:bg-[#F6F6F6]'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <div className="min-w-0">
                          <p className="font-display text-xs font-bold text-[#0D1F3F]">{sc.label}</p>
                          <p className="text-[11px] text-[#636363]">{sc.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#DEDFE3] pt-3">
                  <a
                    href={`http://${typeof window !== 'undefined' ? window.location.hostname : 'localhost'}:3001`}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setHelperOpen(false)}
                    className="font-display text-xs font-bold text-[#004A8C] hover:text-[#E50246]"
                  >
                    Abrir web de monitoreo SRE ↗
                  </a>
                </div>
              </div>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={() => setHelperOpen((v) => !v)}
          className="cp-cta-blue inline-flex items-center gap-2 rounded-full px-4 py-3 font-display text-xs font-extrabold text-white shadow-xl transition-transform hover:scale-105"
          aria-label="Abrir asistente Mayi"
        >
          <MessageCircle className="h-4 w-4" />
          <span>¡Hola!</span>
        </button>
      </div>
    </>
  );
}
