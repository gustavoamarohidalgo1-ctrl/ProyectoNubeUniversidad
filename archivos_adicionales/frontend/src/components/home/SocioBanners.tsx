import { Link } from 'react-router-dom';
import { Award, Gift, Sparkles, Star, Utensils, Plane } from 'lucide-react';

const SOCIO_CARDS = [
  {
    name: 'Clásico',
    tier: 'AZUL',
    gradient: 'from-[#0058B8] to-[#003575]',
    text: 'text-white',
    rotate: '-rotate-12 -translate-y-1',
  },
  {
    name: 'Plata',
    tier: 'SILVER',
    gradient: 'from-[#AEB6C2] to-[#6B7280]',
    text: 'text-white',
    rotate: '-rotate-4 translate-y-1',
  },
  {
    name: 'Oro',
    tier: 'GOLD',
    gradient: 'from-[#E2B857] to-[#9E7217]',
    text: 'text-white',
    rotate: 'rotate-4 -translate-y-1',
  },
  {
    name: 'Black',
    tier: 'VIP',
    gradient: 'from-[#1F2937] to-[#050914]',
    text: 'text-[#F5D27B]',
    rotate: 'rotate-12 translate-y-2',
  },
];

export function SocioBanners() {
  return (
    <section className="mx-auto max-w-[1280px] space-y-10 px-4 pb-24 pt-4 sm:px-6 lg:px-8">
      {/* Banner 1: Socio Cineplanet (#F6F6F6 with exact 8px 8px 0 #004A8C offset shadow) */}
      <div className="cp-socio-shadow overflow-hidden rounded-xl border border-[#DEDFE3] bg-[#F6F6F6] p-7 sm:p-10 lg:p-12">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#004A8C]/10 px-3 py-1 font-display text-[11px] font-extrabold uppercase tracking-wider text-[#004A8C]">
              <Star className="h-3.5 w-3.5 text-[#E50246]" />
              Programa de Beneficios
            </span>

            <h2 className="mt-4 font-display text-2xl font-black leading-tight text-[#0D1F3F] sm:text-3xl lg:text-[34px]">
              ¿Preparado para vivir una experiencia de cine con{' '}
              <span className="text-[#004A8C]">Socio Cineplanet</span>?
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#636363] sm:text-base">
              Acumula puntos y visitas en tus entradas y dulcería, accede a preventas exclusivas, entradas gratis en
              tu cumpleaños y descuentos de hasta 20% en combos Prime y tradicionales.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3.5">
              <Link
                to="/socio"
                className="cp-cta-magenta rounded-full px-8 py-3 font-display text-sm font-extrabold text-white shadow-md transition-transform hover:scale-105"
              >
                Únete
              </Link>
              <Link
                to="/socio"
                className="rounded-full border-2 border-[#004A8C] px-8 py-2.5 font-display text-sm font-extrabold text-[#004A8C] transition-colors hover:bg-[#004A8C] hover:text-white"
              >
                Ver más
              </Link>
            </div>
          </div>

          {/* 4 Tilted Socio Membership Cards matching cineplanet.com.pe */}
          <div className="flex items-center justify-center py-4">
            <div className="flex items-center -space-x-7 sm:-space-x-5">
              {SOCIO_CARDS.map((card) => (
                <div
                  key={card.name}
                  className={`relative flex h-36 w-28 sm:h-40 sm:w-32 flex-col justify-between rounded-xl bg-gradient-to-br ${card.gradient} p-3.5 shadow-xl ring-1 ring-white/25 transition-transform duration-300 hover:z-20 hover:scale-110 hover:rotate-0 ${card.rotate}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="h-3 w-3 rounded-full bg-[#E50246]" />
                    <span className="font-display text-[9px] font-bold tracking-widest text-white/75">
                      {card.tier}
                    </span>
                  </div>
                  <div>
                    <p className="font-display text-[10px] font-semibold uppercase tracking-wider text-white/75">
                      Socio
                    </p>
                    <p className={`font-display text-base font-black leading-none ${card.text}`}>{card.name}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Banner 2: Socio+ Beneficios dentro y fuera del cine */}
      <div className="cp-socio-shadow overflow-hidden rounded-xl border border-[#DEDFE3] bg-[#F6F6F6] p-7 sm:p-10 lg:p-12">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E50246]/10 px-3 py-1 font-display text-[11px] font-extrabold uppercase tracking-wider text-[#E50246]">
              <Sparkles className="h-3.5 w-3.5" />
              Socio+ Alianza Perú
            </span>
            <h2 className="mt-3 font-display text-2xl font-black leading-tight text-[#0D1F3F] sm:text-3xl">
              ¡Ser Socio Cineplanet tiene beneficios dentro y fuera del cine!
            </h2>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-[#636363] sm:text-base">
              Descubre descuentos exclusivos en restaurantes, entretenimiento, viajes y experiencias en Lima solo por
              presentar tu nivel Socio Cineplanet.
            </p>
            <div className="mt-6">
              <Link
                to="/promociones"
                className="cp-cta-blue inline-flex items-center gap-2 rounded-full px-8 py-3 font-display text-sm font-extrabold text-white shadow-md transition-transform hover:scale-105"
              >
                <Gift className="h-4 w-4" />
                Explorar Socio+
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: Utensils, title: 'Gastronomía', desc: 'Hasta 25% dscto en restaurantes aliados' },
              { icon: Award, title: 'Cumpleaños', desc: '1 entrada gratis en el mes de tu cumpleaños' },
              { icon: Sparkles, title: 'Preventas VIP', desc: 'Acceso anticipado a estrenos XTREME' },
              { icon: Plane, title: 'Experiencias', desc: 'Promociones exclusivas en viajes y hoteles' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-[#DEDFE3] bg-white p-4 shadow-xs transition-colors hover:border-[#004A8C]"
                >
                  <Icon className="h-5 w-5 text-[#E50246]" />
                  <p className="mt-2 font-display text-xs font-extrabold text-[#0D1F3F]">{item.title}</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#636363]">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
