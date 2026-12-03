import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Film, MapPin, SlidersHorizontal, Building2 } from 'lucide-react';
import { CITIES, CINEMAS } from '../../data/cinemas';
import { MOVIES, SHOWTIME_DATES } from '../../data/movies';

export function QuickFilterBar() {
  const navigate = useNavigate();
  const [movieSlug, setMovieSlug] = useState('');
  const [city, setCity] = useState('Lima');
  const [cinemaId, setCinemaId] = useState('');
  const [date, setDate] = useState(SHOWTIME_DATES[0].iso);

  const cityCinemas = useMemo(() => CINEMAS.filter((c) => c.city === city), [city]);

  const handleFilter = (e: React.FormEvent) => {
    e.preventDefault();
    if (movieSlug) {
      const params = new URLSearchParams();
      if (cinemaId) params.set('cine', cinemaId);
      if (date) params.set('fecha', date);
      const qs = params.toString();
      navigate(`/peliculas/${movieSlug}${qs ? `?${qs}` : ''}`);
      return;
    }

    const params = new URLSearchParams();
    if (city) params.set('ciudad', city);
    if (cinemaId) params.set('cine', cinemaId);
    if (date) params.set('fecha', date);
    navigate(`/peliculas?${params.toString()}`);
  };

  return (
    <section className="relative z-20 mx-auto -mt-12 max-w-[1140px] px-4 sm:px-6" aria-label="Filtro rápido de funciones">
      <form
        onSubmit={handleFilter}
        className="rounded-2xl border border-[#DEDFE3] bg-white p-3 shadow-[0_14px_38px_rgba(13,31,63,0.14)] lg:p-2"
      >
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-[1.2fr_0.9fr_1.1fr_1fr_auto] lg:items-center lg:gap-0 lg:divide-x lg:divide-[#DEDFE3]">
          {/* 1. Por película */}
          <div className="relative px-3 py-2.5">
            <label htmlFor="qf-movie" className="flex items-center gap-1.5 font-display text-[11px] font-extrabold uppercase tracking-wider text-[#004A8C]">
              <Film className="h-3.5 w-3.5 text-[#E50246]" />
              Por película
            </label>
            <div className="relative mt-1">
              <select
                id="qf-movie"
                value={movieSlug}
                onChange={(e) => setMovieSlug(e.target.value)}
                className="w-full bg-transparent pr-2 text-sm font-bold text-[#0D1F3F] focus:outline-none cursor-pointer"
              >
                <option value="">Qué quieres ver</option>
                {MOVIES.filter((m) => m.status !== 'proximos').map((m) => (
                  <option key={m.id} value={m.slug}>
                    {m.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 2. Por ciudad */}
          <div className="relative px-3 py-2.5">
            <label htmlFor="qf-city" className="flex items-center gap-1.5 font-display text-[11px] font-extrabold uppercase tracking-wider text-[#004A8C]">
              <MapPin className="h-3.5 w-3.5 text-[#E50246]" />
              Por ciudad
            </label>
            <div className="relative mt-1">
              <select
                id="qf-city"
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  setCinemaId('');
                }}
                className="w-full bg-transparent pr-2 text-sm font-bold text-[#0D1F3F] focus:outline-none cursor-pointer"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 3. Por cine */}
          <div className="relative px-3 py-2.5">
            <label htmlFor="qf-cinema" className="flex items-center gap-1.5 font-display text-[11px] font-extrabold uppercase tracking-wider text-[#004A8C]">
              <Building2 className="h-3.5 w-3.5 text-[#E50246]" />
              Por cine
            </label>
            <div className="relative mt-1">
              <select
                id="qf-cinema"
                value={cinemaId}
                onChange={(e) => setCinemaId(e.target.value)}
                className="w-full bg-transparent pr-2 text-sm font-bold text-[#0D1F3F] focus:outline-none cursor-pointer"
              >
                <option value="">Elige tu Cineplanet</option>
                {cityCinemas.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 4. Por fecha */}
          <div className="relative px-3 py-2.5">
            <label htmlFor="qf-date" className="flex items-center gap-1.5 font-display text-[11px] font-extrabold uppercase tracking-wider text-[#004A8C]">
              <Calendar className="h-3.5 w-3.5 text-[#E50246]" />
              Por fecha
            </label>
            <div className="relative mt-1">
              <select
                id="qf-date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-transparent pr-2 text-sm font-bold text-[#0D1F3F] focus:outline-none cursor-pointer"
              >
                {SHOWTIME_DATES.map((d) => (
                  <option key={d.iso} value={d.iso}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Submit Filtrar pill */}
          <div className="px-2 py-1 sm:col-span-2 lg:col-span-1 lg:pl-4">
            <button
              type="submit"
              className="cp-cta-blue inline-flex w-full items-center justify-center gap-2 rounded-full px-7 py-3.5 font-display text-sm font-extrabold text-white shadow-md transition-all hover:scale-[1.02] lg:w-auto"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filtrar
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
