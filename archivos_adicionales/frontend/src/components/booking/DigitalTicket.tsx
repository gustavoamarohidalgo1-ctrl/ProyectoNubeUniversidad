import { useState } from 'react';
import { Activity, ArrowRight, CheckCircle2, ChevronDown, Clock, MapPin, Popcorn, Ticket } from 'lucide-react';
import type { PurchaseConfirmation } from '../../types/cinema';

function QrSvg({ code }: { code: string }) {
  const cells: boolean[] = [];
  let hash = 17;
  for (let i = 0; i < code.length; i += 1) {
    hash = (hash * 31 + code.charCodeAt(i)) % 9973;
  }
  for (let r = 0; r < 11; r += 1) {
    for (let c = 0; c < 11; c += 1) {
      const topLeft = r < 3 && c < 3;
      const topRight = r < 3 && c > 7;
      const bottomLeft = r > 7 && c < 3;
      if (topLeft || topRight || bottomLeft) {
        const border = r === 0 || r === 2 || r === 8 || r === 10 || c === 0 || c === 2 || c === 8 || c === 10;
        const center = (r === 1 && c === 1) || (r === 1 && c === 9) || (r === 9 && c === 1);
        cells.push(border || center);
      } else {
        cells.push(((hash + r * 29 + c * 13 + r * c) % 3) !== 0);
      }
    }
  }

  return (
    <svg
      viewBox="0 0 110 110"
      className="h-36 w-36 rounded-xl bg-white p-2.5 shadow-inner border border-[#DEDFE3]"
      aria-label={`Código QR ${code}`}
    >
      {cells.map((filled, idx) => {
        const r = Math.floor(idx / 11);
        const c = idx % 11;
        return filled ? (
          <rect key={idx} x={c * 10} y={r * 10} width={9} height={9} rx={1.5} fill="#0D1F3F" />
        ) : null;
      })}
    </svg>
  );
}

export function DigitalTicket({
  confirmation,
  onNewPurchase,
}: {
  confirmation: PurchaseConfirmation;
  onNewPurchase: () => void;
}) {
  const [showTechTrace, setShowTechTrace] = useState(false);
  const { bookingCode, movie, cinema, showtime, seats, combos, totalAmount, telemetry } = confirmation;
  const isSlow = telemetry.functionalStatus === 'LENTO';

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Success Header Banner */}
      <div
        className={`rounded-2xl p-6 text-white shadow-lg ${
          isSlow
            ? 'bg-gradient-to-r from-amber-600 to-amber-700'
            : 'bg-gradient-to-r from-[#004A8C] to-[#003570]'
        }`}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-9 w-9 shrink-0 text-emerald-300" />
            <div>
              <p className="font-display text-xs font-extrabold uppercase tracking-wider text-white/85">
                {isSlow ? '¡Compra confirmada! (Alta demanda detectada)' : '¡Compra confirmada!'}
              </p>
              <h2 className="font-display text-2xl font-black">Tu entrada digital está lista</h2>
            </div>
          </div>
          <span className="inline-flex items-center rounded-full bg-white/15 px-4 py-1.5 font-display text-sm font-extrabold tracking-widest">
            {bookingCode}
          </span>
        </div>
      </div>

      {/* Authentic Cineplanet Digital Boarding-Pass Ticket */}
      <div className="cp-socio-shadow overflow-hidden rounded-2xl border border-[#DEDFE3] bg-white">
        <div className="grid grid-cols-1 md:grid-cols-[1.45fr_0.55fr] divide-y md:divide-y-0 md:divide-x divide-dashed divide-[#BFC5D2]">
          {/* Left: Movie + Showtime details */}
          <div className="p-6 sm:p-8">
            <div className="flex gap-4">
              <img
                src={movie.posterUrl}
                alt={movie.title}
                className="h-28 w-20 shrink-0 rounded-lg object-cover shadow-md"
              />
              <div>
                <span className="inline-block rounded bg-[#E50246] px-2 py-0.5 font-display text-[10px] font-extrabold uppercase text-white">
                  {showtime.format} · {showtime.language}
                </span>
                <h3 className="mt-1.5 font-display text-xl font-black text-[#0D1F3F]">{movie.title}</h3>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-[#004A8C]">
                  <MapPin className="h-4 w-4" />
                  {cinema.name} · {showtime.room}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-[#636363]">
                  <Clock className="h-3.5 w-3.5" />
                  {showtime.date} · {showtime.time} hrs
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 rounded-xl bg-[#F6F6F6] p-4">
              <div>
                <p className="font-display text-[10px] font-extrabold uppercase tracking-wider text-[#636363]">
                  Butacas asignadas
                </p>
                <p className="mt-1 font-display text-base font-black text-[#E50246]">{seats.join(', ')}</p>
              </div>
              <div>
                <p className="font-display text-[10px] font-extrabold uppercase tracking-wider text-[#636363]">
                  Total pagado
                </p>
                <p className="mt-1 font-display text-base font-black text-[#0D1F3F]">S/ {totalAmount.toFixed(2)}</p>
              </div>
            </div>

            {combos.length > 0 && (
              <div className="mt-4 rounded-xl border border-[#DEDFE3] p-4">
                <p className="flex items-center gap-1.5 font-display text-xs font-extrabold uppercase tracking-wider text-[#004A8C]">
                  <Popcorn className="h-4 w-4 text-[#E50246]" />
                  Dulcería incluida · Retiro Express
                </p>
                <ul className="mt-2.5 space-y-2 text-xs text-[#636363]">
                  {combos.map(({ item, quantity }) => (
                    <li key={item.id} className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2">
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-8 w-10 rounded object-cover border border-[#EDEFF2]"
                        />
                        <span>
                          {quantity}× {item.name}
                        </span>
                      </span>
                      <span className="font-bold text-[#0D1F3F]">S/ {(item.socioPrice * quantity).toFixed(2)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right: QR Stub */}
          <div className="flex flex-col items-center justify-center bg-[#F6F6F6] p-6 text-center">
            <QrSvg code={bookingCode} />
            <p className="mt-3 font-display text-xs font-extrabold uppercase tracking-widest text-[#0D1F3F]">
              {bookingCode}
            </p>
            <p className="mt-1 text-[11px] text-[#636363]">
              Muestra este código QR directo al acomodador en {cinema.shortName}. ¡Sin colas!
            </p>
          </div>
        </div>
      </div>

      {/* Primary Action + Discreet Collapsible Telemetry Receipt */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onNewPurchase}
          className="cp-cta-magenta inline-flex items-center gap-2 rounded-full px-7 py-3 font-display text-xs font-extrabold uppercase tracking-wide text-white shadow-md transition-transform hover:scale-105"
        >
          <Ticket className="h-4 w-4" />
          Realizar otra compra
        </button>

        <button
          type="button"
          onClick={() => setShowTechTrace((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#DEDFE3] bg-white px-4 py-2 font-display text-xs font-bold text-[#636363] hover:border-[#004A8C] hover:text-[#004A8C]"
        >
          <Activity className="h-3.5 w-3.5 text-[#004A8C]" />
          Detalles técnicos de transacción
          <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showTechTrace ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {showTechTrace && (
        <div className="rounded-2xl border border-[#004A8C]/20 bg-[#F4F8FD] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-[#004A8C]" />
              <h3 className="font-display text-sm font-extrabold text-[#004A8C]">
                Comprobante de Telemetría Cloud
              </h3>
            </div>
            <span
              className={`rounded-full px-3 py-0.5 font-display text-[11px] font-extrabold ${
                telemetry.mode === 'live-api'
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {telemetry.mode === 'live-api' ? 'Azure Cloud Live' : 'Modo Offline'}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
            <div className="rounded-lg bg-white p-3 border border-[#DEDFE3]">
              <p className="text-[10px] font-bold uppercase text-[#636363]">Endpoint</p>
              <p className="mt-0.5 font-mono font-bold text-[#0D1F3F]">{telemetry.endpoint}</p>
            </div>
            <div className="rounded-lg bg-white p-3 border border-[#DEDFE3]">
              <p className="text-[10px] font-bold uppercase text-[#636363]">HTTP / Latencia</p>
              <p className={`mt-0.5 font-mono font-bold ${isSlow ? 'text-amber-700' : 'text-emerald-700'}`}>
                {telemetry.httpStatus} · {telemetry.latencyMs} ms
              </p>
            </div>
            <div className="rounded-lg bg-white p-3 border border-[#DEDFE3]">
              <p className="text-[10px] font-bold uppercase text-[#636363]">Complejo</p>
              <p className="mt-0.5 font-mono font-bold text-[#004A8C]">{telemetry.complexCode}</p>
            </div>
            <div className="rounded-lg bg-white p-3 border border-[#DEDFE3]">
              <p className="text-[10px] font-bold uppercase text-[#636363]">W3C Trace ID</p>
              <p className="mt-0.5 truncate font-mono text-[11px] font-bold text-[#0D1F3F]" title={telemetry.traceId}>
                {telemetry.traceId.slice(0, 14)}…
              </p>
            </div>
          </div>

          <div className="mt-3 flex justify-end">
            <a
              href={`http://${typeof window !== 'undefined' ? window.location.hostname : 'localhost'}:3001`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-display text-xs font-extrabold text-[#E50246] hover:underline"
            >
              Ver web de monitoreo SRE
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
