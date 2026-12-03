import { Link } from 'react-router-dom';
import { Award, CheckCircle2, Gift, Sparkles, Star } from 'lucide-react';
import { useBooking } from '../context/BookingContext';

const TIERS = [
  {
    name: 'Clásico',
    requirement: 'Gratis al unirte',
    gradient: 'from-[#0058B8] to-[#003575]',
    perks: [
      'Precios Socio en Dulcería online y presencial',
      '1 entrada gratis en el mes de tu cumpleaños',
      'Acumulación de puntos y visitas por cada compra',
    ],
  },
  {
    name: 'Plata',
    requirement: '4 visitas en 12 meses',
    gradient: 'from-[#9CA3AF] to-[#4B5563]',
    perks: [
      'Todos los beneficios de Socio Clásico',
      'Preventa exclusiva en estrenos en Lima y regiones',
      '10% de descuento adicional en combos seleccionados',
    ],
  },
  {
    name: 'Oro',
    requirement: '10 visitas en 12 meses',
    gradient: 'from-[#E2B857] to-[#9A6D14]',
    perks: [
      '2 entradas gratis en el mes de tu cumpleaños',
      '20% de descuento permanente en combos Salas Prime',
      'Atención preferencial en todos los complejos',
    ],
  },
  {
    name: 'Black',
    requirement: '24 visitas en 12 meses',
    gradient: 'from-[#1F2937] to-[#060912]',
    perks: [
      'Invitaciones exclusivas a Avant Première',
      'Refill preferencial en canchita gigante',
      'Acceso VIP a alianzas gastronómicas Socio+',
    ],
  },
];

export function SocioPage() {
  const { isSocioMember, setIsSocioMember } = useBooking();

  return (
    <div className="pt-[74px] pb-24 bg-[#F8F9FB] min-h-screen">
      <section className="bg-gradient-to-br from-[#004A8C] via-[#003E7A] to-[#081F44] py-16 text-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 font-display text-[11px] font-extrabold uppercase tracking-wider">
                <Star className="h-3.5 w-3.5 fill-[#F5D27B] text-[#F5D27B]" />
                Programa de Beneficios Cineplanet Perú
              </span>
              <h1 className="mt-3 font-display text-4xl font-black sm:text-5xl">Socio Cineplanet</h1>
              <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
                Sube de nivel con cada visita a nuestros cines y disfruta descuentos exclusivos en entradas,
                dulcería, Salas Prime y comercios aliados Socio+.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setIsSocioMember(true)}
                className="cp-cta-magenta inline-flex items-center gap-2 rounded-full px-8 py-3.5 font-display text-sm font-extrabold text-white shadow-xl transition-transform hover:scale-105"
              >
                <Gift className="h-4 w-4" />
                {isSocioMember ? 'Sesión Socio Activa' : 'Unirme gratis'}
              </button>
              <Link
                to="/dulceria"
                className="rounded-full border-2 border-white/75 px-6 py-3 font-display text-sm font-bold text-white transition-colors hover:bg-white hover:text-[#004A8C]"
              >
                Ver precios Socio
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-4 pt-12 sm:px-6 lg:px-8">
        {isSocioMember && (
          <div className="mb-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 shadow-xs sm:flex-row sm:items-center">
            <div className="flex items-center gap-3.5">
              <CheckCircle2 className="h-8 w-8 shrink-0 text-emerald-600" />
              <div>
                <p className="font-display text-base font-black text-emerald-950">
                  ¡Bienvenido a Socio Cineplanet · Nivel Clásico activo!
                </p>
                <p className="text-xs text-emerald-800">
                  Tus tarifas preferenciales Socio ya están aplicadas automáticamente en Entradas y Dulcería.
                </p>
              </div>
            </div>
            <Link
              to="/peliculas"
              className="cp-cta-magenta inline-flex items-center gap-2 rounded-full px-6 py-2.5 font-display text-xs font-extrabold text-white shadow-sm"
            >
              <Sparkles className="h-4 w-4" />
              Ir a Cartelera
            </Link>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {TIERS.map((tier) => (
            <div
              key={tier.name}
              className="cp-socio-shadow-sm flex flex-col justify-between overflow-hidden rounded-2xl border border-[#DEDFE3] bg-white"
            >
              <div>
                <div className={`bg-gradient-to-br ${tier.gradient} p-6 text-white`}>
                  <p className="font-display text-[10px] font-bold uppercase tracking-widest text-white/75">
                    Nivel Socio
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-black">{tier.name}</h2>
                  <p className="mt-2 text-xs text-white/85">{tier.requirement}</p>
                </div>

                <ul className="space-y-3 p-6 text-xs text-[#4B5563]">
                  {tier.perks.map((perk) => (
                    <li key={perk} className="flex items-start gap-2">
                      <Award className="mt-0.5 h-4 w-4 shrink-0 text-[#E50246]" />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="px-6 pb-6">
                <button
                  type="button"
                  onClick={() => setIsSocioMember(true)}
                  className="w-full rounded-full border-2 border-[#004A8C] py-2 font-display text-xs font-extrabold text-[#004A8C] transition-colors hover:bg-[#004A8C] hover:text-white"
                >
                  {isSocioMember && tier.name === 'Clásico' ? 'Nivel activo ✓' : 'Activar beneficios'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
