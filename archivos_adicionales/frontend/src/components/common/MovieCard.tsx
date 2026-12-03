import { Link } from 'react-router-dom';
import { Ticket, Info } from 'lucide-react';
import type { Movie } from '../../types/cinema';

interface MovieCardProps {
  movie: Movie;
  size?: 'large' | 'regular';
}

export function MovieCard({ movie, size = 'regular' }: MovieCardProps) {
  const isPreventa = movie.badge === 'Pre-venta';
  const isProximo = movie.badge === 'Próximo';

  return (
    <article className="group relative flex flex-col">
      {/* Crisp Poster Frame — clean artwork like cineplanet.com.pe */}
      <div
        className={`relative overflow-hidden rounded-lg bg-[#0D1F3F] shadow-md transition-all duration-300 group-hover:shadow-xl ${
          size === 'large' ? 'aspect-[16/10] sm:aspect-[4/4.2]' : 'aspect-[2/3]'
        }`}
      >
        <img
          src={movie.posterUrl}
          alt={movie.title}
          loading="lazy"
          className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
        />

        {/* Diagonal Ribbon — Estreno / Pre-venta */}
        {movie.badge && (
          <div
            className={`absolute top-4 -left-9 z-10 w-36 -rotate-45 py-1 text-center font-display text-[11px] font-extrabold uppercase tracking-wider text-white ${
              isPreventa || isProximo ? 'cp-ribbon-preventa' : 'cp-ribbon'
            }`}
          >
            {movie.badge}
          </div>
        )}

        {/* Format pills top-right */}
        <div className="absolute top-3 right-3 z-10 flex flex-wrap justify-end gap-1">
          {movie.formats.slice(0, 2).map((fmt) => (
            <span
              key={fmt}
              className="rounded bg-[#0D1F3F]/85 px-2 py-0.5 font-display text-[10px] font-extrabold tracking-wide text-white backdrop-blur-xs"
            >
              {fmt}
            </span>
          ))}
        </div>

        {/* Desktop hover action overlay (authentic cineplanet.com.pe Comprar / Ver detalle pills) */}
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#081A38]/82 px-5 opacity-0 backdrop-blur-[2px] transition-opacity duration-300 group-hover:opacity-100">
          <Link
            to={`/peliculas/${movie.slug}`}
            className="cp-cta-magenta inline-flex w-full max-w-[185px] items-center justify-center gap-2 rounded-full px-5 py-2.5 font-display text-xs font-extrabold uppercase tracking-wider text-white shadow-lg transition-transform hover:scale-105"
          >
            <Ticket className="h-4 w-4" />
            {movie.status === 'proximos' ? 'Ver estreno' : 'Comprar'}
          </Link>
          <Link
            to={`/peliculas/${movie.slug}`}
            className="inline-flex w-full max-w-[185px] items-center justify-center gap-2 rounded-full border-2 border-white/90 px-5 py-2 font-display text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-white hover:text-[#0D1F3F]"
          >
            <Info className="h-4 w-4" />
            Ver detalle
          </Link>
        </div>
      </div>

      {/* Clean Metadata Footer under poster */}
      <div className="mt-3 flex items-start justify-between gap-2 px-0.5">
        <div className="min-w-0">
          <Link
            to={`/peliculas/${movie.slug}`}
            className="block truncate font-display text-[15px] font-extrabold text-[#0D1F3F] transition-colors hover:text-[#E50246]"
          >
            {movie.title}
          </Link>
          <p className="mt-0.5 text-xs text-[#636363]">
            {movie.genre} · {movie.durationMin} min · {movie.rating}
          </p>
        </div>
        <Link
          to={`/peliculas/${movie.slug}`}
          className="shrink-0 rounded-full border border-[#004A8C] px-3 py-1 font-display text-[11px] font-bold text-[#004A8C] transition-colors hover:bg-[#004A8C] hover:text-white"
        >
          Horarios
        </Link>
      </div>
    </article>
  );
}
