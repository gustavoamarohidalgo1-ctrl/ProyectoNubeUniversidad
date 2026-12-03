import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, Popcorn } from 'lucide-react';
import { COMBOS } from '../../data/combos';
import { useBooking } from '../../context/BookingContext';

const FEATURED_IDS = ['combo-2-dulce', 'combo-prime-charrua', 'canchita-gigante-mix', 'combo-familiar'];

export function DulceriaShowcase() {
  const { comboCart, updateComboQuantity, isSocioMember } = useBooking();
  const featured = COMBOS.filter((c) => FEATURED_IDS.includes(c.id));

  return (
    <section className="border-y border-[#EDEFF2] bg-[#F8F9FB] py-16">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="select-none font-display text-[48px] font-black leading-[0.9] tracking-tight text-[#D6D7DA] sm:text-[68px] lg:text-[82px]">
              Dulcería
            </h2>
            <p className="mt-3 max-w-xl text-sm text-[#636363] sm:text-base">
              Pide tus combos, canchita recién hecha y carta gourmet Salas Prime online y retira sin colas.
            </p>
          </div>

          <Link
            to="/dulceria"
            className="inline-flex items-center gap-2 self-start rounded-full border-2 border-[#004A8C] px-6 py-2.5 font-display text-xs font-extrabold uppercase tracking-wider text-[#004A8C] transition-colors hover:bg-[#004A8C] hover:text-white md:self-auto"
          >
            <Popcorn className="h-4 w-4 text-[#E50246]" />
            Ver toda la Dulcería
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((combo) => {
            const qty = comboCart[combo.id] ?? 0;
            const activePrice = isSocioMember ? combo.socioPrice : combo.price;
            return (
              <article
                key={combo.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#DEDFE3] bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-[#004A8C] hover:shadow-lg"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-white">
                  <img
                    src={combo.imageUrl}
                    alt={combo.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {combo.badge && (
                    <span
                      className="absolute top-3 left-3 rounded-full px-3 py-1 font-display text-[10px] font-extrabold uppercase tracking-wider text-white shadow-sm"
                      style={{ backgroundColor: combo.accentColor }}
                    >
                      {combo.badge}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <p className="font-display text-[10px] font-extrabold uppercase tracking-wider text-[#004A8C]">
                      {combo.category}
                    </p>
                    <h3 className="mt-1 font-display text-base font-black leading-snug text-[#0D1F3F]">
                      {combo.name}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#636363]">
                      {combo.description}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#F0F1F4] pt-4">
                    <div>
                      <span className="block text-[10px] font-bold uppercase text-[#636363]">
                        {isSocioMember ? 'Precio Socio' : 'Precio Regular'}
                      </span>
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-display text-lg font-black text-[#004A8C]">
                          S/ {activePrice.toFixed(2)}
                        </span>
                        {isSocioMember && (
                          <span className="text-[11px] line-through text-[#A0A6AB]">
                            S/ {combo.price.toFixed(2)}
                          </span>
                        )}
                      </div>
                    </div>

                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => updateComboQuantity(combo.id, 1)}
                        className="cp-cta-magenta inline-flex items-center gap-1 rounded-full px-4 py-2 font-display text-xs font-extrabold text-white shadow-sm transition-transform hover:scale-105"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Agregar
                      </button>
                    ) : (
                      <div className="inline-flex items-center gap-2 rounded-full border border-[#004A8C]/25 bg-[#F4F8FD] px-1.5 py-1">
                        <button
                          type="button"
                          onClick={() => updateComboQuantity(combo.id, -1)}
                          className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#0D1F3F] shadow-2xs hover:bg-[#E50246] hover:text-white"
                          aria-label={`Quitar ${combo.name}`}
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-4 text-center font-display text-xs font-black text-[#004A8C]">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateComboQuantity(combo.id, 1)}
                          className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E50246] text-white hover:bg-[#B20237]"
                          aria-label={`Agregar ${combo.name}`}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
