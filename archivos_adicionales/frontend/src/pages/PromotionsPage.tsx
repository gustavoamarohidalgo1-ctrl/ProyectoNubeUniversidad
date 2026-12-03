import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';

const PROMOS = [
  {
    title: 'Martes Loco Cineplanet',
    badge: 'Hasta 35% dscto',
    desc: 'Todos los martes disfruta tarifas especiales en funciones 2D, XTREME y PRIME en nuestros complejos de Lima Metropolitana.',
    cta: 'Ver horarios del Martes',
    to: '/peliculas',
    imageUrl: '/images/hero-blockbuster.jpg',
    accent: '#E50246',
  },
  {
    title: 'Nuevos Hot Dog Salas Prime',
    badge: 'Lanzamiento Gourmet',
    desc: 'Disfruta los nuevos Hot Dog Charrúa y Americano servidos directo en tu butaca reclinable en CP San Miguel, Alcázar y Salaverry.',
    cta: 'Pedir en Dulcería',
    to: '/dulceria',
    imageUrl: '/images/dulceria-hotdog-charrua.jpg',
    accent: '#B8860B',
  },
  {
    title: 'Combo 2 Olé Precio Socio',
    badge: 'Exclusivo Socios',
    desc: 'Ahorra comprando tu Combo 2 Olé Dulce o Salado online con tarifa preferencial Socio Cineplanet y retíralo sin colas.',
    cta: 'Ir a Dulcería Online',
    to: '/dulceria',
    imageUrl: '/images/dulceria-combo-2.jpg',
    accent: '#004A8C',
  },
  {
    title: 'Alianzas Socio+ en Perú',
    badge: 'Dentro y fuera del cine',
    desc: 'Beneficios preferenciales en gastronomía, entretenimiento, viajes y experiencias por pertenecer a Socio Cineplanet.',
    cta: 'Conocer niveles Socio',
    to: '/socio',
    imageUrl: '/images/hero-salas-prime.jpg',
    accent: '#0050B2',
  },
];

export function PromotionsPage() {
  return (
    <div className="pt-[74px] pb-24 bg-[#F8F9FB] min-h-screen">
      <section className="border-b border-[#DEDFE3] bg-white py-10">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E50246]/10 px-3 py-1 font-display text-[11px] font-extrabold uppercase tracking-wider text-[#E50246]">
            <Sparkles className="h-3.5 w-3.5" />
            Beneficios Vigentes · Noviembre 2026
          </span>
          <h1 className="mt-3 font-display text-4xl font-black text-[#004A8C] sm:text-5xl">Promociones</h1>
          <p className="mt-2 text-sm text-[#636363]">
            Aprovecha nuestras promociones activas en taquilla online, dulcería y alianzas Socio+.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-4 pt-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {PROMOS.map((promo) => (
            <article
              key={promo.title}
              className="group cp-socio-shadow flex flex-col overflow-hidden rounded-2xl border border-[#DEDFE3] bg-white"
            >
              <div className="relative aspect-[16/9] overflow-hidden bg-[#0D1F3F]">
                <img
                  src={promo.imageUrl}
                  alt={promo.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span
                  className="absolute top-4 left-4 rounded-full px-3.5 py-1 font-display text-[10px] font-extrabold uppercase tracking-wider text-white shadow-md"
                  style={{ backgroundColor: promo.accent }}
                >
                  {promo.badge}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-7">
                <div>
                  <h2 className="font-display text-2xl font-black text-[#0D1F3F]">{promo.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#636363]">{promo.desc}</p>
                </div>

                <div className="mt-6">
                  <Link
                    to={promo.to}
                    className="cp-cta-magenta inline-flex items-center gap-2 rounded-full px-6 py-2.5 font-display text-xs font-extrabold text-white shadow-md transition-transform hover:scale-105"
                  >
                    {promo.cta}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
