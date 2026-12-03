import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, RotateCcw, Search } from 'lucide-react';
import { CITIES, CINEMAS } from '../data/cinemas';
import { MOVIES } from '../data/movies';
import type { FormatType, MovieStatus } from '../types/cinema';
import { MovieCard } from '../components/common/MovieCard';

const TABS: { id: MovieStatus | 'todas'; label: string }[] = [
  { id: 'cartelera', label: 'En cartelera' },
  { id: 'preventa', label: 'Preventa' },
  { id: 'proximos', label: 'Próximos estrenos' },
  { id: 'todas', label: 'Todas' },
];

const FORMATS: FormatType[] = ['2D', '3D', 'XTREME', 'PRIME', 'SCREENX'];

export function MoviesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as MovieStatus | 'todas') || 'cartelera';
  const initialCity = searchParams.get('ciudad') || 'Lima';
  const initialCinema = searchParams.get('cine') || '';

  const [activeTab, setActiveTab] = useState<MovieStatus | 'todas'>(initialTab);
  const [city, setCity] = useState(initialCity);
  const [cinemaId, setCinemaId] = useState(initialCinema);
  const [selectedFormat, setSelectedFormat] = useState<FormatType | ''>('');
  const [search, setSearch] = useState('');

  const cityCinemas = useMemo(() => CINEMAS.filter((c) => c.city === city), [city]);

  const filteredMovies = useMemo(() => {
    const cinemaObj = cinemaId ? CINEMAS.find((c) => c.id === cinemaId) : undefined;
    return MOVIES.filter((movie) => {
      if (activeTab !== 'todas' && movie.status !== activeTab) return false;
      if (selectedFormat && !movie.formats.includes(selectedFormat)) return false;
      if (cinemaObj && !movie.formats.some((f) => cinemaObj.formats.includes(f))) return false;
      if (
        search.trim() &&
        !movie.title.toLowerCase().includes(search.toLowerCase()) &&
        !movie.genre.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [activeTab, cinemaId, search, selectedFormat]);

  const clearFilters = () => {
    setCity('Lima');
    setCinemaId('');
    setSelectedFormat('');
    setSearch('');
    setSearchParams({});
  };

  return (
    <div className="pt-[72px]">
      {/* Page Banner */}
      <section className="border-b border-[#DEDFE3] bg-[#F6F6F6] py-10">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <h1 className="select-none font-display text-4xl font-black tracking-tight text-[#004A8C] sm:text-5xl">
            Películas
          </h1>
          <p className="mt-2 text-sm text-[#636363]">
            Explora la cartelera vigente de noviembre 2026 en nuestros complejos de Lima Metropolitana.
          </p>

          {/* Tabs */}
          <div className="mt-6 flex flex-wrap gap-6 border-b border-[#DEDFE3]">
            {TABS.map((t) => {
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`relative pb-3 font-display text-sm font-extrabold transition-colors ${
                    active ? 'text-[#004A8C]' : 'text-[#636363] hover:text-[#0D1F3F]'
                  }`}
                >
                  {t.label}
                  {active && <span className="absolute inset-x-0 bottom-[-1px] h-[3px] rounded-full bg-[#E50246]" />}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Content: Cineplanet Sidebar Filters + Poster Grid */}
      <section className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[270px_1fr]">
          {/* Left Filter Sidebar */}
          <aside className="space-y-6 rounded-2xl border border-[#DEDFE3] bg-[#F6F6F6] p-5 h-fit">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 font-display text-sm font-extrabold text-[#004A8C]">
                <Filter className="h-4 w-4 text-[#E50246]" />
                Filtrar Por:
              </span>
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#636363] hover:text-[#E50246]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Limpiar
              </button>
            </div>

            {/* Search */}
            <div>
              <label htmlFor="movies-search" className="font-display text-xs font-extrabold uppercase text-[#0D1F3F]">
                Buscar título
              </label>
              <div className="relative mt-1.5">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#636363]" />
                <input
                  id="movies-search"
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Ej. Godzilla, Rocky..."
                  className="w-full rounded-lg border border-[#DEDFE3] bg-white py-2 pl-9 pr-3 text-sm focus:border-[#004A8C] focus:outline-none"
                />
              </div>
            </div>

            {/* City */}
            <div>
              <label htmlFor="movies-city" className="font-display text-xs font-extrabold uppercase text-[#0D1F3F]">
                Ciudad
              </label>
              <select
                id="movies-city"
                value={city}
                onChange={(e) => {
                  setCity(e.target.value);
                  setCinemaId('');
                }}
                className="mt-1.5 w-full rounded-lg border border-[#DEDFE3] bg-white px-3 py-2 text-sm font-semibold focus:border-[#004A8C] focus:outline-none"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Cinema */}
            <div>
              <label htmlFor="movies-cinema" className="font-display text-xs font-extrabold uppercase text-[#0D1F3F]">
                Cine
              </label>
              <select
                id="movies-cinema"
                value={cinemaId}
                onChange={(e) => setCinemaId(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#DEDFE3] bg-white px-3 py-2 text-sm font-semibold focus:border-[#004A8C] focus:outline-none"
              >
                <option value="">Todos los cines de {city}</option>
                {cityCinemas.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Formats */}
            <div>
              <p className="font-display text-xs font-extrabold uppercase text-[#0D1F3F]">Formato de Sala</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {FORMATS.map((fmt) => {
                  const active = selectedFormat === fmt;
                  return (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setSelectedFormat(active ? '' : fmt)}
                      className={`rounded-full border px-3 py-1 font-display text-xs font-bold transition-colors ${
                        active
                          ? 'border-[#E50246] bg-[#E50246] text-white'
                          : 'border-[#DEDFE3] bg-white text-[#0D1F3F] hover:border-[#004A8C]'
                      }`}
                    >
                      {fmt}
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Right Poster Results */}
          <div>
            <div className="mb-5 flex items-center justify-between">
              <p className="text-sm text-[#636363]">
                Mostrando <strong className="text-[#0D1F3F]">{filteredMovies.length}</strong> películas
              </p>
            </div>

            {filteredMovies.length === 0 ? (
              <div className="rounded-2xl border border-[#DEDFE3] bg-[#F6F6F6] p-12 text-center">
                <p className="font-display text-lg font-extrabold text-[#0D1F3F]">
                  No hay películas con esos filtros
                </p>
                <p className="mt-1 text-sm text-[#636363]">
                  Prueba cambiando el formato o limpiando el filtro de búsqueda.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="cp-cta-magenta mt-5 rounded-full px-6 py-2.5 font-display text-xs font-extrabold text-white"
                >
                  Mostrar todas
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {filteredMovies.map((movie) => (
                  <MovieCard key={movie.id} movie={movie} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
