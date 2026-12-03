import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Film } from 'lucide-react';
import { MOVIES } from '../../data/movies';
import type { MovieStatus } from '../../types/cinema';
import { MovieCard } from '../common/MovieCard';

const TABS: { id: MovieStatus; label: string }[] = [
  { id: 'cartelera', label: 'En cartelera' },
  { id: 'preventa', label: 'Preventa' },
  { id: 'proximos', label: 'Próximos estrenos' },
];

export function MoviesSection() {
  const [activeTab, setActiveTab] = useState<MovieStatus>('cartelera');

  const moviesForTab = MOVIES.filter((m) => m.status === activeTab);

  // Authentic cineplanet.com.pe asymmetric grid for En cartelera: 2 large top posters + 3 bottom posters
  const isAsymmetric = activeTab === 'cartelera' && moviesForTab.length >= 5;
  const topFeatured = isAsymmetric ? moviesForTab.slice(0, 2) : [];
  const bottomFeatured = isAsymmetric ? moviesForTab.slice(2, 5) : moviesForTab;

  return (
    <section className="mx-auto max-w-[1280px] px-4 pb-16 pt-14 sm:px-6 lg:px-8">
      {/* Oversized #D6D7DA Watermark Heading + Tabs matching cineplanet.com.pe */}
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="select-none font-display text-[52px] font-black leading-[0.9] tracking-tight text-[#D6D7DA] sm:text-[72px] lg:text-[86px]">
            Películas
          </h2>
        </div>

        {/* 3 Cineplanet Tabs with crimson active underline */}
        <div className="flex items-center gap-6 border-b border-[#DEDFE3] sm:gap-9" role="tablist">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`relative pb-3 font-display text-sm font-extrabold transition-colors sm:text-base ${
                  active ? 'text-[#004A8C]' : 'text-[#636363] hover:text-[#0D1F3F]'
                }`}
              >
                {tab.label}
                {active && (
                  <span className="absolute inset-x-0 bottom-[-1px] h-[3.5px] rounded-full bg-[#E50246]" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Movie Grid */}
      <div className="mt-10 space-y-8">
        {isAsymmetric && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {topFeatured.map((movie) => (
              <MovieCard key={movie.id} movie={movie} size="large" />
            ))}
          </div>
        )}

        <div
          className={`grid grid-cols-1 gap-6 sm:grid-cols-2 ${
            isAsymmetric ? 'lg:grid-cols-3' : 'lg:grid-cols-4'
          }`}
        >
          {bottomFeatured.map((movie) => (
            <MovieCard key={movie.id} movie={movie} size="regular" />
          ))}
        </div>
      </div>

      {/* Centered #E50246 "Ver más películas" CTA with film-reel icon */}
      <div className="mt-12 flex justify-center">
        <Link
          to={`/peliculas?tab=${activeTab}`}
          className="cp-cta-magenta inline-flex items-center gap-2.5 rounded-full px-9 py-3.5 font-display text-sm font-extrabold text-white shadow-lg transition-transform hover:scale-105"
        >
          <Film className="h-4 w-4" />
          Ver más películas
        </Link>
      </div>
    </section>
  );
}
