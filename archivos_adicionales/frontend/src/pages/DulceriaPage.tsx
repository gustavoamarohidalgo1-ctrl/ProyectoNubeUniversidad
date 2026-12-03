import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, MapPin, Minus, Plus, Popcorn, ShoppingBag, Sparkles, Star } from 'lucide-react';
import { COMBOS } from '../data/combos';
import { CINEMAS } from '../data/cinemas';
import { useBooking } from '../context/BookingContext';

const CATEGORIES = ['Todos', 'Combos', 'Salas Prime', 'Canchita', 'Snacks y Bebidas'] as const;

export function DulceriaPage() {
  const {
    comboCart,
    updateComboQuantity,
    isSocioMember,
    setIsSocioMember,
    combosTotal,
    combosList,
    selectedCinema,
  } = useBooking();
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('Todos');
  const [pickupCinemaId, setPickupCinemaId] = useState(selectedCinema.id);

  const items = category === 'Todos' ? COMBOS : COMBOS.filter((c) => c.category === category);
  const totalCount = combosList.reduce((acc, c) => acc + c.quantity, 0);
  const pickupCinema = CINEMAS.find((c) => c.id === pickupCinemaId) ?? selectedCinema;

  return (
    <div className="pt-[74px] pb-28 bg-[#F8F9FB] min-h-screen">
      {/* Editorial Salas Prime & Dulcería Online Hero */}
      <section className="relative overflow-hidden bg-[#071226] text-white">
        <img
          src="/images/hero-salas-prime.jpg"
          alt="Dulcería Online y Carta Salas Prime Cineplanet"
          className="absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#060E1F]/95 via-[#07152D]/78 to-[#060E1F]/25" />

        <div className="relative mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-3.5 py-1 font-display text-[11px] font-extrabold uppercase tracking-wider text-[#F5D27B]">
            <Sparkles className="h-3.5 w-3.5" />
            Dulcería Online · Retiro Express sin colas
          </span>
          <h1 className="mt-3 font-display text-3xl font-black tracking-tight sm:text-5xl">
            Dulcería &amp; Carta <span className="text-[#F0CB63]">Salas Prime</span>
          </h1>
          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
            Compra tus combos, canchita recién hecha y nuestros lanzamientos gourmet con tarifa preferencial Socio
            Cineplanet y recógelos al instante en tu sede.
          </p>

          {/* Cinema Pickup Bar matching cineplanet.com.pe/dulceria */}
          <div className="mt-7 inline-flex flex-col gap-2 rounded-2xl border border-white/20 bg-white/10 p-3 backdrop-blur-md sm:flex-row sm:items-center sm:gap-4">
            <div className="flex items-center gap-2 px-1 text-xs font-bold text-white/90">
              <MapPin className="h-4 w-4 text-[#FF4D7E]" />
              <span>Cine de retiro:</span>
            </div>
            <select
              value={pickupCinemaId}
              onChange={(e) => setPickupCinemaId(e.target.value)}
              aria-label="Seleccionar cine de retiro"
              className="rounded-xl bg-white px-3.5 py-2 font-display text-xs font-extrabold text-[#0D1F3F] focus:outline-none cursor-pointer"
            >
              {CINEMAS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.district})
                </option>
              ))}
            </select>
            <span className="hidden text-[11px] font-semibold text-white/75 md:inline">
              Módulo Express disponible hoy
            </span>
          </div>
        </div>
      </section>

      {/* Sticky Category Tabs + Socio Price Switch */}
      <section className="border-b border-[#DEDFE3] bg-white shadow-2xs">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-4 px-4 pt-4 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div className="flex items-center gap-6 overflow-x-auto" role="tablist">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(cat)}
                  className={`relative shrink-0 pb-3.5 font-display text-sm font-extrabold transition-colors ${
                    active ? 'text-[#004A8C]' : 'text-[#636363] hover:text-[#0D1F3F]'
                  }`}
                >
                  {cat}
                  {active && (
                    <span className="absolute inset-x-0 bottom-0 h-[3px] rounded-full bg-[#E50246]" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3 pb-3 md:pb-2">
            <button
              type="button"
              onClick={() => setIsSocioMember(!isSocioMember)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 font-display text-xs font-extrabold transition-all ${
                isSocioMember
                  ? 'border-[#004A8C] bg-[#004A8C] text-white shadow-xs'
                  : 'border-[#DEDFE3] bg-[#F6F6F6] text-[#004A8C] hover:border-[#004A8C]'
              }`}
            >
              <Star className={`h-3.5 w-3.5 ${isSocioMember ? 'fill-[#F5D27B] text-[#F5D27B]' : 'text-[#E50246]'}`} />
              <span>Precios Socio Cineplanet</span>
              {isSocioMember && <Check className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </section>

      {/* Product Grid with Studio HD Photography */}
      <section className="mx-auto max-w-[1280px] px-4 pt-9 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <p className="text-xs font-semibold text-[#636363]">
            Mostrando <strong className="text-[#0D1F3F]">{items.length} productos</strong> disponibles en{' '}
            <strong className="text-[#004A8C]">{pickupCinema.name}</strong>
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((combo) => {
            const qty = comboCart[combo.id] ?? 0;
            const price = isSocioMember ? combo.socioPrice : combo.price;
            const savings = combo.price - combo.socioPrice;

            return (
              <article
                key={combo.id}
                className={`group flex flex-col overflow-hidden rounded-2xl border bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
                  qty > 0 ? 'border-[#E50246] ring-2 ring-[#E50246]/15 shadow-md' : 'border-[#DEDFE3] shadow-xs hover:border-[#004A8C]'
                }`}
              >
                {/* Studio Product Image Stage */}
                <div className="relative aspect-[4/3] overflow-hidden bg-white border-b border-[#F1F3F6]">
                  <img
                    src={combo.imageUrl}
                    alt={combo.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />

                  <span
                    className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full px-3 py-1 font-display text-[10px] font-extrabold uppercase tracking-wider text-white shadow-sm"
                    style={{ backgroundColor: combo.accentColor }}
                  >
                    <Popcorn className="h-3 w-3" />
                    {combo.badge || combo.category}
                  </span>

                  {isSocioMember && savings > 0 && (
                    <span className="absolute bottom-2.5 right-2.5 rounded-full bg-[#004A8C]/90 px-2.5 py-0.5 font-display text-[10px] font-extrabold text-white backdrop-blur-xs">
                      Ahorras S/ {savings.toFixed(2)}
                    </span>
                  )}
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h2 className="font-display text-base font-black leading-snug text-[#0D1F3F]">
                      {combo.name}
                    </h2>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#636363]">{combo.description}</p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {combo.itemsIncluded.map((it) => (
                        <span
                          key={it}
                          className="rounded-md bg-[#F2F6FB] px-2 py-0.5 text-[11px] font-semibold text-[#004A8C]"
                        >
                          {it}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-[#F0F1F4] pt-4">
                    <div>
                      {isSocioMember ? (
                        <>
                          <span className="block text-[11px] line-through text-[#A0A6AB]">
                            S/ {combo.price.toFixed(2)}
                          </span>
                          <span className="font-display text-xl font-black text-[#004A8C]">
                            S/ {price.toFixed(2)}
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="block text-[10px] font-bold text-[#636363]">
                            Socio: S/ {combo.socioPrice.toFixed(2)}
                          </span>
                          <span className="font-display text-xl font-black text-[#004A8C]">
                            S/ {price.toFixed(2)}
                          </span>
                        </>
                      )}
                    </div>

                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => updateComboQuantity(combo.id, 1)}
                        className="cp-cta-magenta inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-display text-xs font-extrabold text-white shadow-sm transition-transform hover:scale-105"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Agregar
                      </button>
                    ) : (
                      <div className="inline-flex items-center gap-2 rounded-full border border-[#004A8C]/25 bg-[#F4F8FD] px-2 py-1">
                        <button
                          type="button"
                          onClick={() => updateComboQuantity(combo.id, -1)}
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#0D1F3F] shadow-2xs hover:bg-[#E50246] hover:text-white"
                          aria-label={`Quitar ${combo.name}`}
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-5 text-center font-display text-sm font-black text-[#004A8C]">{qty}</span>
                        <button
                          type="button"
                          onClick={() => updateComboQuantity(combo.id, 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E50246] text-white hover:bg-[#B20237]"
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
      </section>

      {/* Floating Bottom Cart Summary Bar when user selects Dulcería items */}
      {totalCount > 0 && (
        <div className="fixed bottom-16 inset-x-0 z-30 mx-auto max-w-[780px] px-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#004A8C]/25 bg-[#004A8C] px-5 py-3.5 text-white shadow-2xl">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15">
                <ShoppingBag className="h-5 w-5 text-[#FF6B97]" />
              </span>
              <div>
                <p className="font-display text-sm font-black">
                  {totalCount} producto{totalCount > 1 ? 's' : ''} en tu Dulcería · S/ {combosTotal.toFixed(2)}
                </p>
                <p className="text-[11px] text-white/80">Retiro Express en {pickupCinema.name}</p>
              </div>
            </div>
            <Link
              to="/compra"
              className="cp-cta-magenta inline-flex items-center gap-2 rounded-full px-6 py-2.5 font-display text-xs font-extrabold uppercase tracking-wide text-white shadow-lg transition-transform hover:scale-105"
            >
              Continuar pedido →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
