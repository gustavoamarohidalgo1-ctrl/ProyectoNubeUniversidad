import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  Minus,
  Plus,
  Popcorn,
  ShieldCheck,
  Smartphone,
  Tag,
  Ticket,
  Timer,
} from 'lucide-react';
import { useBooking } from '../context/BookingContext';
import { COMBOS } from '../data/combos';
import { SeatMap } from '../components/booking/SeatMap';
import { DigitalTicket } from '../components/booking/DigitalTicket';
import type { LabScenario, TicketSelection } from '../types/cinema';

type Step = 1 | 2 | 3 | 4;

const STEPS: { id: Step; label: string }[] = [
  { id: 1, label: '1. Butacas' },
  { id: 2, label: '2. Entradas' },
  { id: 3, label: '3. Dulcería' },
  { id: 4, label: '4. Pago' },
];

const SCENARIO_OPTIONS: { id: LabScenario; label: string; endpoint: string; badge: string }[] = [
  { id: 'normal', label: 'Compra Normal (SLO OK)', endpoint: '/normal', badge: 'HTTP 200 · <250ms' },
  { id: 'lento', label: 'Saturación de Pagos (P2)', endpoint: '/lento', badge: 'HTTP 200 · ~2050ms' },
  { id: 'error', label: 'Error Interno Servidor (Sev1)', endpoint: '/error', badge: 'HTTP 500' },
  { id: 'fallo-funcional', label: 'Fallo Funcional Negocio', endpoint: '/fallo-funcional', badge: 'HTTP 200 · Rechazo' },
];

export function BookingPage() {
  const {
    selectedMovie,
    selectedCinema,
    selectedShowtime,
    selectedSeats,
    tickets,
    comboCart,
    isSocioMember,
    labScenario,
    apiOnline,
    lastConfirmation,
    lastErrorTelemetry,
    isProcessingPayment,
    toggleSeat,
    updateTicketCount,
    updateComboQuantity,
    setIsSocioMember,
    setLabScenario,
    submitSimulatedPurchase,
    resetBookingFlow,
    ticketsTotal,
    combosTotal,
    serviceFee,
    grandTotal,
    totalTicketsSelected,
    combosList,
  } = useBooking();

  const [step, setStep] = useState<Step>(1);
  const [paymentMethod, setPaymentMethod] = useState<'yape' | 'plin' | 'tarjeta'>('yape');
  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState<number>(0);
  const [promoMessage, setPromoMessage] = useState<string>('');
  const [showSrePanel, setShowSrePanel] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(300);

  useEffect(() => {
    if (lastConfirmation) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 300));
    }, 1000);
    return () => window.clearInterval(id);
  }, [lastConfirmation]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const finalTotal = Math.max(0, grandTotal - promoApplied);

  const basePrice = selectedShowtime.basePrice;
  const ticketRows: { key: keyof TicketSelection; label: string; sub: string; price: number }[] = [
    { key: 'general', label: 'General 2D / Sala', sub: 'Tarifa estándar online', price: basePrice },
    {
      key: 'socio',
      label: 'Socio Cineplanet (-20%)',
      sub: 'Beneficio exclusivo socios',
      price: Number((basePrice * 0.8).toFixed(2)),
    },
    {
      key: 'nino',
      label: 'Niños (2 a 11 años)',
      sub: 'Presentar documento al ingreso',
      price: Number((basePrice * 0.72).toFixed(2)),
    },
    {
      key: 'adultoMayor',
      label: 'Adulto Mayor (+60)',
      sub: 'Tarifa preferencial',
      price: Number((basePrice * 0.75).toFixed(2)),
    },
  ];

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoCode.trim().toUpperCase();
    if (code === 'YAPE26' || code === 'CINEPLANET26' || code === 'SOCIO20') {
      setPromoApplied(12.0);
      setPromoMessage(`Código ${code} aplicado (-S/ 12.00)`);
    } else if (!code) {
      setPromoApplied(0);
      setPromoMessage('');
    } else {
      setPromoApplied(0);
      setPromoMessage('Código no válido. Prueba con YAPE26 o SOCIO20.');
    }
  };

  const handleConfirmPurchase = async () => {
    await submitSimulatedPurchase();
  };

  const handleNewPurchase = () => {
    resetBookingFlow();
    setPromoApplied(0);
    setPromoCode('');
    setPromoMessage('');
    setSecondsLeft(300);
    setStep(1);
  };

  if (lastConfirmation) {
    return (
      <div className="pt-[96px] pb-24 px-4 sm:px-6 lg:px-8 bg-[#F6F6F6] min-h-screen">
        <DigitalTicket confirmation={lastConfirmation} onNewPurchase={handleNewPurchase} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F6F6] pt-[74px] pb-24">
      {/* Top Progress Header with Live 05:00 Seat-Hold Timer */}
      <section className="border-b border-[#DEDFE3] bg-white shadow-2xs">
        <div className="mx-auto max-w-[1280px] px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <Link
                to={`/peliculas/${selectedMovie.slug}`}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DEDFE3] text-[#0D1F3F] hover:border-[#004A8C] hover:text-[#004A8C]"
                aria-label="Volver a horarios"
              >
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <div>
                <h1 className="font-display text-lg font-black text-[#0D1F3F] sm:text-xl">
                  {selectedMovie.title}
                </h1>
                <p className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-[#636363]">
                  <span className="inline-flex items-center gap-1 font-bold text-[#004A8C]">
                    <MapPin className="h-3.5 w-3.5 text-[#E50246]" />
                    {selectedCinema.name}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {selectedShowtime.date} · {selectedShowtime.time} ({selectedShowtime.format}{' '}
                    {selectedShowtime.language})
                  </span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF2F6] px-3 py-1 font-mono text-xs font-extrabold text-[#E50246] border border-[#E50246]/20">
                <Timer className="h-3.5 w-3.5" />
                {mins}:{secs}
              </span>

              <ol className="flex items-center gap-1.5 sm:gap-2">
                {STEPS.map((s) => {
                  const done = step > s.id;
                  const active = step === s.id;
                  return (
                    <li key={s.id}>
                      <button
                        type="button"
                        disabled={s.id > 1 && selectedSeats.length === 0}
                        onClick={() => setStep(s.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-display text-[11px] font-extrabold transition-colors disabled:opacity-40 ${
                          active
                            ? 'bg-[#E50246] text-white shadow-xs'
                            : done
                              ? 'bg-[#004A8C] text-white'
                              : 'bg-[#F6F6F6] text-[#636363]'
                        }`}
                      >
                        {done && <Check className="h-3 w-3" />}
                        <span>{s.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-Column Checkout Grid */}
      <div className="mx-auto max-w-[1280px] px-4 pt-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_370px]">
          {/* Left Active Step Content */}
          <div className="space-y-6">
            {/* STEP 1: BUTACAS */}
            {step === 1 && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-2xl font-black text-[#004A8C]">Selecciona tus butacas</h2>
                    <p className="text-sm text-[#636363]">
                      Haz clic en las butacas disponibles (máximo 8 por compra).
                    </p>
                  </div>
                  {selectedSeats.length > 0 && (
                    <span className="rounded-full bg-[#E50246]/10 px-4 py-1.5 font-display text-xs font-extrabold text-[#E50246]">
                      {selectedSeats.length} seleccionada(s): {selectedSeats.join(', ')}
                    </span>
                  )}
                </div>

                <SeatMap
                  showtimeId={selectedShowtime.id}
                  selectedSeats={selectedSeats}
                  onToggleSeat={toggleSeat}
                />

                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={selectedSeats.length === 0}
                    onClick={() => setStep(2)}
                    className="cp-cta-magenta inline-flex items-center gap-2 rounded-full px-8 py-3.5 font-display text-sm font-extrabold text-white shadow-lg transition-transform hover:scale-105 disabled:opacity-45 disabled:hover:scale-100"
                  >
                    Continuar a Entradas
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </>
            )}

            {/* STEP 2: ENTRADAS + CÓDIGO PROMOCIONAL */}
            {step === 2 && (
              <div className="rounded-2xl border border-[#DEDFE3] bg-white p-6 sm:p-8 shadow-xs">
                <h2 className="font-display text-2xl font-black text-[#004A8C]">Elige tus entradas</h2>
                <p className="mt-1 text-sm text-[#636363]">
                  Asigna <strong>{selectedSeats.length}</strong> entrada(s) para tus butacas{' '}
                  <span className="font-bold text-[#E50246]">{selectedSeats.join(', ')}</span>.
                </p>

                <div className="mt-6 divide-y divide-[#EDEFF2]">
                  {ticketRows.map((row) => (
                    <div key={row.key} className="flex items-center justify-between gap-4 py-4">
                      <div>
                        <p className="font-display text-sm font-extrabold text-[#0D1F3F]">{row.label}</p>
                        <p className="text-xs text-[#636363]">
                          {row.sub} · <strong className="text-[#004A8C]">S/ {row.price.toFixed(2)}</strong>
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => updateTicketCount(row.key, -1)}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DEDFE3] text-[#0D1F3F] hover:border-[#004A8C]"
                          aria-label={`Quitar entrada ${row.label}`}
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="w-6 text-center font-display text-base font-black text-[#0D1F3F]">
                          {tickets[row.key]}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateTicketCount(row.key, 1)}
                          disabled={totalTicketsSelected >= selectedSeats.length}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#004A8C] bg-[#004A8C] text-white hover:bg-[#00397F] disabled:opacity-35"
                          aria-label={`Agregar entrada ${row.label}`}
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Promotional Code Box matching Cineplanet checkout */}
                <form
                  onSubmit={handleApplyPromo}
                  className="mt-6 rounded-xl border border-[#DEDFE3] bg-[#F8FAFC] p-4"
                >
                  <label htmlFor="promo-code" className="flex items-center gap-1.5 font-display text-xs font-extrabold text-[#004A8C]">
                    <Tag className="h-3.5 w-3.5 text-[#E50246]" />
                    ¿Tienes un código promocional o cupón Yape?
                  </label>
                  <div className="mt-2.5 flex gap-2">
                    <input
                      id="promo-code"
                      type="text"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      placeholder="Ingresa tu código (ej. YAPE26)"
                      className="flex-1 rounded-full border border-[#DEDFE3] bg-white px-4 py-2 text-xs font-bold uppercase text-[#0D1F3F] focus:border-[#004A8C] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="rounded-full bg-[#004A8C] px-5 py-2 font-display text-xs font-extrabold text-white hover:bg-[#00397F]"
                    >
                      Canjear
                    </button>
                  </div>
                  {promoMessage && (
                    <p
                      className={`mt-2 text-xs font-bold ${
                        promoApplied > 0 ? 'text-emerald-700' : 'text-rose-600'
                      }`}
                    >
                      {promoMessage}
                    </p>
                  )}
                </form>

                {totalTicketsSelected !== selectedSeats.length && (
                  <p className="mt-4 rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs font-semibold text-amber-800">
                    Debes asignar exactamente {selectedSeats.length} entrada(s) (actualmente {totalTicketsSelected}).
                  </p>
                )}

                <div className="mt-6 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="rounded-full border border-[#DEDFE3] px-6 py-2.5 font-display text-xs font-bold text-[#0D1F3F] hover:border-[#004A8C]"
                  >
                    ← Cambiar butacas
                  </button>
                  <button
                    type="button"
                    disabled={totalTicketsSelected !== selectedSeats.length}
                    onClick={() => setStep(3)}
                    className="cp-cta-magenta inline-flex items-center gap-2 rounded-full px-8 py-3 font-display text-sm font-extrabold text-white shadow-md disabled:opacity-45"
                  >
                    Continuar a Dulcería
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: DULCERÍA WITH HD PRODUCT PHOTOGRAPHY */}
            {step === 3 && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DEDFE3] bg-white p-5">
                  <div>
                    <h2 className="flex items-center gap-2 font-display text-2xl font-black text-[#004A8C]">
                      <Popcorn className="h-6 w-6 text-[#E50246]" />
                      Agrega tu Dulcería favorita
                    </h2>
                    <p className="text-xs text-[#636363]">
                      Opcional · Retira sin colas en el módulo Express de {selectedCinema.shortName}.
                    </p>
                  </div>

                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#EAF2FB] px-4 py-2 text-xs font-bold text-[#004A8C]">
                    <input
                      type="checkbox"
                      checked={isSocioMember}
                      onChange={(e) => setIsSocioMember(e.target.checked)}
                      className="accent-[#E50246]"
                    />
                    Aplicar precio Socio Cineplanet
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {COMBOS.map((combo) => {
                    const qty = comboCart[combo.id] ?? 0;
                    const activePrice = isSocioMember ? combo.socioPrice : combo.price;
                    return (
                      <div
                        key={combo.id}
                        className={`flex flex-col overflow-hidden rounded-2xl border bg-white shadow-xs transition-all ${
                          qty > 0 ? 'border-[#E50246] ring-2 ring-[#E50246]/15' : 'border-[#DEDFE3] hover:border-[#004A8C]'
                        }`}
                      >
                        <div className="relative aspect-[16/10] overflow-hidden bg-white border-b border-[#F1F3F6]">
                          <img
                            src={combo.imageUrl}
                            alt={combo.name}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                          <span
                            className="absolute top-2.5 left-2.5 rounded-full px-2.5 py-0.5 font-display text-[10px] font-extrabold uppercase text-white shadow-xs"
                            style={{ backgroundColor: combo.accentColor }}
                          >
                            {combo.badge || combo.category}
                          </span>
                        </div>

                        <div className="flex flex-1 flex-col justify-between p-4">
                          <div>
                            <h3 className="font-display text-sm font-black text-[#0D1F3F]">{combo.name}</h3>
                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#636363]">
                              {combo.description}
                            </p>
                          </div>

                          <div className="mt-4 flex items-center justify-between border-t border-[#F0F1F4] pt-3">
                            <div>
                              {isSocioMember && (
                                <span className="block text-[10px] line-through text-[#A0A6AB]">
                                  S/ {combo.price.toFixed(2)}
                                </span>
                              )}
                              <span className="font-display text-base font-black text-[#004A8C]">
                                S/ {activePrice.toFixed(2)}
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => updateComboQuantity(combo.id, -1)}
                                disabled={qty === 0}
                                className="flex h-7 w-7 items-center justify-center rounded-full border border-[#DEDFE3] text-[#0D1F3F] disabled:opacity-35"
                                aria-label={`Quitar ${combo.name}`}
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="w-5 text-center font-display text-sm font-black">{qty}</span>
                              <button
                                type="button"
                                onClick={() => updateComboQuantity(combo.id, 1)}
                                className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E50246] text-white hover:bg-[#B20237]"
                                aria-label={`Agregar ${combo.name}`}
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="rounded-full border border-[#DEDFE3] bg-white px-6 py-2.5 font-display text-xs font-bold text-[#0D1F3F] hover:border-[#004A8C]"
                  >
                    ← Volver a entradas
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    className="cp-cta-magenta inline-flex items-center gap-2 rounded-full px-8 py-3 font-display text-sm font-extrabold text-white shadow-md"
                  >
                    Continuar al Pago
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: AUTHENTIC CINEPLANET PERÚ CHECKOUT */}
            {step === 4 && (
              <div className="space-y-6">
                <div className="rounded-2xl border border-[#DEDFE3] bg-white p-6 sm:p-8 shadow-xs">
                  <div className="flex items-center justify-between gap-3 border-b border-[#EDEFF2] pb-4">
                    <div>
                      <h2 className="font-display text-2xl font-black text-[#004A8C]">Elige tu forma de pago</h2>
                      <p className="mt-0.5 text-xs text-[#636363]">
                        Transacción cifrada con confirmación digital instantánea.
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 font-display text-[11px] font-bold text-emerald-700 border border-emerald-200">
                      <Lock className="h-3.5 w-3.5" />
                      Pago Seguro SSL
                    </span>
                  </div>

                  {/* Authentic Peruvian Payment Methods */}
                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {[
                      {
                        id: 'yape' as const,
                        label: 'Yape',
                        desc: 'Aprobación instantánea',
                        badge: 'Más rápido',
                        icon: Smartphone,
                      },
                      {
                        id: 'plin' as const,
                        label: 'Plin',
                        desc: 'Pago directo con QR',
                        badge: 'Sin comisión',
                        icon: Smartphone,
                      },
                      {
                        id: 'tarjeta' as const,
                        label: 'Tarjeta Crédito / Débito',
                        desc: 'Visa · Mastercard · Amex',
                        badge: 'Tokenizada',
                        icon: CreditCard,
                      },
                    ].map((pm) => {
                      const Icon = pm.icon;
                      const active = paymentMethod === pm.id;
                      return (
                        <button
                          key={pm.id}
                          type="button"
                          onClick={() => setPaymentMethod(pm.id)}
                          className={`rounded-xl border p-4 text-left transition-all ${
                            active
                              ? 'border-[#E50246] bg-[#FFF4F7] ring-2 ring-[#E50246]/20'
                              : 'border-[#DEDFE3] bg-white hover:border-[#004A8C]'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <Icon className={`h-5 w-5 ${active ? 'text-[#E50246]' : 'text-[#004A8C]'}`} />
                            <span className="rounded-full bg-[#F6F6F6] px-2 py-0.5 text-[10px] font-bold text-[#004A8C]">
                              {pm.badge}
                            </span>
                          </div>
                          <p className="mt-3 font-display text-sm font-extrabold text-[#0D1F3F]">{pm.label}</p>
                          <p className="text-[11px] text-[#636363]">{pm.desc}</p>
                        </button>
                      );
                    })}
                  </div>

                  {/* Clean Tokenized Payment Confirmation Card (no real card PII collected) */}
                  <div className="mt-5 rounded-xl border border-[#DEDFE3] bg-[#F8FAFC] p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <ShieldCheck className="h-6 w-6 shrink-0 text-[#004A8C]" />
                      <div className="text-xs">
                        <p className="font-display font-extrabold text-[#0D1F3F]">
                          {paymentMethod === 'yape'
                            ? 'Billetera Yape vinculada · Aprobación en 1 clic'
                            : paymentMethod === 'plin'
                              ? 'Billetera Plin vinculada · Confirmación inmediata'
                              : 'Tarjeta guardada Visa •••• 4242 · Protección 3D Secure'}
                        </p>
                        <p className="text-[#636363]">
                          Tu entrada digital y QR de Dulcería se emitirán al instante tras confirmar.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Controlled Error Banner if Error 500 or Fallo Funcional was triggered */}
                  {lastErrorTelemetry && (
                    <div className="mt-5 rounded-2xl border-2 border-rose-300 bg-rose-50 p-5">
                      <div className="flex items-start gap-3">
                        <AlertTriangle className="h-6 w-6 shrink-0 text-rose-600" />
                        <div className="min-w-0 flex-1">
                          <h3 className="font-display text-sm font-black text-rose-900">
                            {lastErrorTelemetry.functionalStatus === 'ERROR_500'
                              ? 'No pudimos completar el pago en este momento (Error 500)'
                              : 'Transacción rechazada por validación de disponibilidad'}
                          </h3>
                          <p className="mt-1 text-xs text-rose-800">{lastErrorTelemetry.detail}</p>
                          <div className="mt-3 flex flex-wrap gap-2 font-mono text-[11px] text-rose-900">
                            <span className="rounded bg-white px-2 py-0.5 border border-rose-200">
                              HTTP {lastErrorTelemetry.httpStatus}
                            </span>
                            <span className="rounded bg-white px-2 py-0.5 border border-rose-200">
                              {lastErrorTelemetry.latencyMs} ms
                            </span>
                            <span className="rounded bg-white px-2 py-0.5 border border-rose-200">
                              Trace: {lastErrorTelemetry.traceId.slice(0, 14)}…
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="rounded-full border border-[#DEDFE3] px-6 py-2.5 font-display text-xs font-bold text-[#0D1F3F] hover:border-[#004A8C]"
                    >
                      ← Volver a Dulcería
                    </button>

                    <button
                      type="button"
                      disabled={isProcessingPayment || selectedSeats.length === 0}
                      onClick={handleConfirmPurchase}
                      className="cp-cta-magenta inline-flex items-center gap-2 rounded-full px-9 py-3.5 font-display text-sm font-extrabold text-white shadow-xl transition-transform hover:scale-105 disabled:opacity-60"
                    >
                      {isProcessingPayment ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Procesando pago…
                        </>
                      ) : (
                        <>
                          <Ticket className="h-4 w-4" />
                          Pagar S/ {finalTotal.toFixed(2)}
                        </>
                      )}
                    </button>
                  </div>

                  {/* Discreet Collapsible SRE Diagnostic Panel (collapsed by default for 100% authentic UI) */}
                  <div className="mt-6 border-t border-[#EDEFF2] pt-4">
                    <button
                      type="button"
                      onClick={() => setShowSrePanel((v) => !v)}
                      className="flex w-full items-center justify-between text-xs font-semibold text-[#636363] hover:text-[#004A8C]"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Activity className="h-3.5 w-3.5 text-[#004A8C]" />
                        Opciones técnicas de red ({apiOnline ? 'Azure Live' : 'Offline'} · {labScenario})
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${showSrePanel ? 'rotate-180' : ''}`}
                      />
                    </button>

                    {showSrePanel && (
                      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {SCENARIO_OPTIONS.map((opt) => {
                          const active = labScenario === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setLabScenario(opt.id)}
                              className={`rounded-xl border p-3 text-left transition-all ${
                                active
                                  ? 'border-[#004A8C] bg-[#F4F8FD] ring-2 ring-[#004A8C]/20'
                                  : 'border-[#DEDFE3] bg-white hover:bg-[#F8FAFC]'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-display text-xs font-extrabold text-[#0D1F3F]">
                                  {opt.label}
                                </span>
                                <span className="rounded bg-[#F6F6F6] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#004A8C]">
                                  {opt.endpoint}
                                </span>
                              </div>
                              <p className="mt-1 text-[11px] text-[#636363]">{opt.badge}</p>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Sticky Order Summary Card */}
          <aside className="h-fit lg:sticky lg:top-[92px]">
            <div className="cp-socio-shadow-sm overflow-hidden rounded-2xl border border-[#DEDFE3] bg-white">
              <div className="bg-[#004A8C] p-5 text-white">
                <p className="font-display text-[10px] font-extrabold uppercase tracking-widest text-white/75">
                  Resumen de compra
                </p>
                <div className="mt-3 flex gap-3">
                  <img
                    src={selectedMovie.posterUrl}
                    alt={selectedMovie.title}
                    className="h-20 w-14 shrink-0 rounded object-cover shadow"
                  />
                  <div className="min-w-0">
                    <h3 className="font-display text-sm font-black leading-snug">{selectedMovie.title}</h3>
                    <p className="mt-1 text-xs text-white/85">{selectedCinema.name}</p>
                    <p className="text-[11px] text-white/75">
                      {selectedShowtime.room} · {selectedShowtime.time} hrs
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4 p-5 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#636363]">Butacas</span>
                  <span className="font-display font-extrabold text-[#E50246]">
                    {selectedSeats.length > 0 ? selectedSeats.join(', ') : 'Sin elegir'}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-[#636363]">Entradas ({totalTicketsSelected})</span>
                  <span className="font-bold text-[#0D1F3F]">S/ {ticketsTotal.toFixed(2)}</span>
                </div>

                {combosList.length > 0 && (
                  <div className="border-t border-[#F0F1F4] pt-3 space-y-2">
                    <div className="flex justify-between">
                      <p className="font-display text-xs font-extrabold uppercase text-[#004A8C]">Dulcería</p>
                      <span className="text-xs font-extrabold text-[#004A8C]">S/ {combosTotal.toFixed(2)}</span>
                    </div>
                    {combosList.map(({ item, quantity }) => (
                      <div key={item.id} className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="h-8 w-10 shrink-0 rounded object-cover border border-[#EDEFF2]"
                          />
                          <span className="truncate text-[#636363]">
                            {quantity}× {item.name}
                          </span>
                        </div>
                        <span className="shrink-0 font-bold text-[#0D1F3F]">
                          S/ {((isSocioMember ? item.socioPrice : item.price) * quantity).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {promoApplied > 0 && (
                  <div className="flex justify-between text-xs font-bold text-emerald-700">
                    <span>Descuento promocional</span>
                    <span>−S/ {promoApplied.toFixed(2)}</span>
                  </div>
                )}

                <div className="flex justify-between border-t border-[#F0F1F4] pt-3 text-xs text-[#636363]">
                  <span>Cargo por servicio web</span>
                  <span>S/ {serviceFee.toFixed(2)}</span>
                </div>

                <div className="flex items-center justify-between border-t-2 border-[#004A8C]/20 pt-4">
                  <span className="font-display text-sm font-black uppercase text-[#0D1F3F]">Total a pagar</span>
                  <span className="font-display text-2xl font-black text-[#004A8C]">
                    S/ {finalTotal.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
