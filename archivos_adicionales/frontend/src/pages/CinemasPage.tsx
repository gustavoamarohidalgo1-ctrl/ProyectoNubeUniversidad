import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Monitor, Popcorn } from 'lucide-react';
import { CINEMAS } from '../data/cinemas';
import type { FormatType } from '../types/cinema';

const FORMAT_FILTERS: ('Todos' | FormatType)[] = ['Todos', 'PRIME', 'XTREME', 'SCREENX', '3D', '2D'];

export function CinemasPage() {
  const [format, setFormat] = useState<'Todos' | FormatType>('Todos');
  const filtered = format === 'Todos' ? CINEMAS : CINEMAS.filter((c) => c.formats.includes(format));

  return (
    <div className="pt-[74px] pb-24 bg-[#F8F9FB] min-h-screen">
      <section className="border-b border-[#DEDFE3] bg-white py-10">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-4xl font-black tracking-tight text-[#004A8C] sm:text-5xl">
            Nuestros Cines en Lima
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#636363]">
            Encuentra tu complejo Cineplanet más cercano en Lima Metropolitana, descubre sus formatos
            de sala disponibles y consulta la cartelera de hoy.
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {FORMAT_FILTERS.map((fmt) => {
              const active = format === fmt;
              return (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setFormat(fmt)}
                  className={`rounded-full border px-5 py-2 font-display text-xs font-extrabold transition-colors ${
                    active
                      ? 'border-[#E50246] bg-[#E50246] text-white shadow-xs'
                      : 'border-[#DEDFE3] bg-white text-[#0D1F3F] hover:border-[#004A8C]'
                  }`}
                >
                  {fmt === 'Todos' ? 'Todos · Lima (8)' : fmt}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((cine) => (
            <article
              key={cine.id}
              className="cp-socio-shadow-sm flex flex-col justify-between rounded-2xl border border-[#DEDFE3] bg-white p-6 transition-transform hover:-translate-y-1"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-full bg-[#EAF2FB] px-3 py-1 font-display text-[10px] font-extrabold uppercase tracking-wider text-[#004A8C]">
                    {cine.city} · {cine.district}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#636363]">
                    <Monitor className="h-3.5 w-3.5 text-[#E50246]" />
                    {cine.screens} salas
                  </span>
                </div>

                <h2 className="mt-4 font-display text-xl font-black text-[#0D1F3F]">{cine.name}</h2>
                <p className="mt-1.5 flex items-start gap-1.5 text-xs text-[#636363]">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#004A8C]" />
                  <span>{cine.address}</span>
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {cine.formats.map((f) => (
                    <span
                      key={f}
                      className={`rounded px-2.5 py-0.5 font-display text-[10px] font-extrabold ${
                        f === 'PRIME'
                          ? 'bg-[#1F2937] text-[#F5D27B]'
                          : f === 'XTREME' || f === 'SCREENX'
                            ? 'bg-[#E50246]/10 text-[#E50246]'
                            : 'bg-[#F2F6FB] text-[#004A8C]'
                      }`}
                    >
                      {f}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#F0F1F4] pt-4">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#636363]">
                  <Popcorn className="h-3.5 w-3.5 text-[#E50246]" />
                  Dulcería Express
                </span>

                <Link
                  to={`/peliculas?ciudad=${encodeURIComponent(cine.city)}&cine=${cine.id}`}
                  className="inline-flex items-center gap-1 font-display text-xs font-extrabold text-[#E50246] hover:underline"
                >
                  Ver cartelera
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-10 text-center text-xs text-[#636363]">
          Cobertura activa en Lima Metropolitana: San Miguel · Miraflores · San Borja · Jesús María · Cercado de Lima · Independencia · Ate.
        </p>
      </section>
    </div>
  );
}
