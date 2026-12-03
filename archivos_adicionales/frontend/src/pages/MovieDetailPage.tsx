import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, Film, MapPin, Play, Ticket, X } from 'lucide-react';
import { CINEMAS } from '../data/cinemas';
import { MOVIES, SHOWTIME_DATES, getMovieBySlug, getShowtimesForMovie } from '../data/movies';
import { useBooking } from '../context/BookingContext';
import type { Showtime } from '../types/cinema';

export function MovieDetailPage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { selectSession } = useBooking();

  const movie = getMovieBySlug(slug || '') ?? MOVIES[0];
  const limaCinemas = useMemo(() => CINEMAS.filter((c) => c.city === 'Lima'), []);

  const [selectedCinemaId, setSelectedCinemaId] = useState<string>(
    searchParams.get('cine') || limaCinemas[0].id,
  );
  const [selectedDate, setSelectedDate] = useState<string>(
    searchParams.get('fecha') || SHOWTIME_DATES[0].iso,
  );
  const [trailerOpen, setTrailerOpen] = useState(false);

  const activeCinema = CINEMAS.find((c) => c.id === selectedCinemaId) ?? limaCinemas[0];

  const showtimes = useMemo(
    () => getShowtimesForMovie(movie.id, activeCinema.id, selectedDate),
    [movie.id, activeCinema.id, selectedDate],
  );

  const groupedShowtimes = useMemo(() => {
    const groups: Record<string, Showtime[]> = {};
    showtimes.forEach((st) => {
      const key = `${st.format} · ${st.language === 'DOB' ? 'Doblada' : 'Subtitulada'}`;
      if (!groups[key]) groups[key] = [];
      groups[key].push(st);
    });
    return Object.entries(groups);
  }, [showtimes]);

  const handleChooseShowtime = (st: Showtime) => {
    selectSession(movie, activeCinema, st);
    navigate('/compra');
  };

  return (
    <div className="pt-[74px]">
      {/* Dark Cinematic Movie Hero Header */}
      <section className="relative overflow-hidden bg-[#081326] text-white">
        <img
          src={movie.backdropUrl}
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-30 blur-[2px] scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#060F20]/96 via-[#08152E]/88 to-[#08152E]/70" />

        <div className="relative mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8">
          <Link
            to="/peliculas"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-white/80 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver a Películas
          </Link>

          <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-[240px_1fr] lg:grid-cols-[270px_1fr]">
            {/* Poster */}
            <div className="relative overflow-hidden rounded-xl shadow-2xl ring-1 ring-white/15 aspect-[2/3] max-w-[260px]">
              <img src={movie.posterUrl} alt={movie.title} className="h-full w-full object-cover" />
              {movie.badge && (
                <div className="cp-ribbon absolute top-4 -left-9 w-36 -rotate-45 py-1 text-center font-display text-[11px] font-extrabold uppercase tracking-wider text-white">
                  {movie.badge}
                </div>
              )}
            </div>

            {/* Movie Info */}
            <div className="flex flex-col justify-center">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-[#E50246] px-2.5 py-0.5 font-display text-xs font-extrabold uppercase">
                  {movie.rating}
                </span>
                <span className="rounded bg-white/15 px-2.5 py-0.5 font-display text-xs font-bold">
                  {movie.durationMin} min
                </span>
                <span className="text-xs font-bold text-white/80">{movie.genre}</span>
              </div>

              <h1 className="mt-3 font-display text-3xl font-black leading-tight sm:text-4xl lg:text-[42px]">
                {movie.title}
              </h1>
              {movie.subtitle && (
                <p className="mt-1 font-display text-base font-bold text-[#FF6B97]">{movie.subtitle}</p>
              )}

              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
                {movie.synopsis}
              </p>

              <div className="mt-5 grid grid-cols-1 gap-3 text-xs text-white/80 sm:grid-cols-3">
                <div>
                  <span className="block font-display font-bold uppercase text-white/55">Director</span>
                  <span className="font-semibold text-white">{movie.director}</span>
                </div>
                <div>
                  <span className="block font-display font-bold uppercase text-white/55">Estreno Perú</span>
                  <span className="font-semibold text-white">{movie.releaseDate}</span>
                </div>
                <div>
                  <span className="block font-display font-bold uppercase text-white/55">Formatos</span>
                  <span className="font-semibold text-white">{movie.formats.join(' · ')}</span>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <a
                  href="#horarios"
                  className="cp-cta-magenta inline-flex items-center gap-2 rounded-full px-7 py-3 font-display text-sm font-extrabold text-white shadow-lg transition-transform hover:scale-105"
                >
                  <Ticket className="h-4 w-4" />
                  Comprar entradas
                </a>

                <button
                  type="button"
                  onClick={() => setTrailerOpen(true)}
                  className="inline-flex items-center gap-2 rounded-full border-2 border-white/75 px-6 py-2.5 font-display text-sm font-bold text-white transition-colors hover:bg-white hover:text-[#0D1F3F]"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Ver ficha &amp; tráiler ({movie.trailerDuration || '2:10'})
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Showtimes Selection Section */}
      <section id="horarios" className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8">
        <div>
          <h2 className="font-display text-2xl font-black text-[#004A8C] sm:text-3xl">
            Horarios disponibles en Lima
          </h2>
          <p className="mt-1 text-sm text-[#636363]">
            Selecciona la fecha, tu complejo Cineplanet favorito y el horario para elegir tus butacas.
          </p>
        </div>

        {/* Date Picker Pills */}
        <div className="mt-6 flex flex-wrap gap-2.5">
          {SHOWTIME_DATES.map((d) => {
            const active = selectedDate === d.iso;
            return (
              <button
                key={d.iso}
                type="button"
                onClick={() => setSelectedDate(d.iso)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 font-display text-xs font-extrabold transition-all ${
                  active
                    ? 'border-[#E50246] bg-[#E50246] text-white shadow-md'
                    : 'border-[#DEDFE3] bg-white text-[#0D1F3F] hover:border-[#004A8C]'
                }`}
              >
                <Calendar className="h-3.5 w-3.5" />
                {d.label}
              </button>
            );
          })}
        </div>

        {/* Cinema + Showtimes Grid */}
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[320px_1fr]">
          {/* Left: Lima Complexes List */}
          <div className="rounded-2xl border border-[#DEDFE3] bg-[#F6F6F6] p-4 space-y-2 h-fit">
            <p className="px-2 pb-1 font-display text-xs font-extrabold uppercase tracking-wider text-[#004A8C]">
              Complejos Cineplanet Lima
            </p>
            {limaCinemas.map((cine) => {
              const active = cine.id === activeCinema.id;
              return (
                <button
                  key={cine.id}
                  type="button"
                  onClick={() => setSelectedCinemaId(cine.id)}
                  className={`flex w-full items-start justify-between rounded-xl border p-3 text-left transition-all ${
                    active
                      ? 'border-[#004A8C] bg-white shadow-sm ring-2 ring-[#004A8C]/15'
                      : 'border-transparent hover:bg-white/70'
                  }`}
                >
                  <div>
                    <p className={`font-display text-sm font-extrabold ${active ? 'text-[#004A8C]' : 'text-[#0D1F3F]'}`}>
                      {cine.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#636363]">{cine.district}</p>
                  </div>
                  <span className="rounded bg-[#EAF2FB] px-2 py-0.5 font-display text-[10px] font-bold text-[#004A8C]">
                    {cine.screens} salas
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right: Selected Cinema Showtimes Card */}
          <div className="cp-socio-shadow-sm rounded-2xl border border-[#DEDFE3] bg-white p-6 sm:p-8">
            <div className="flex flex-col gap-2 border-b border-[#DEDFE3] pb-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="flex items-center gap-2 font-display text-xl font-black text-[#0D1F3F]">
                  <MapPin className="h-5 w-5 text-[#E50246]" />
                  {activeCinema.name}
                </h3>
                <p className="mt-0.5 text-xs text-[#636363]">{activeCinema.address}</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {activeCinema.formats.map((f) => (
                  <span
                    key={f}
                    className={`rounded px-2 py-0.5 font-display text-[10px] font-extrabold ${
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

            {movie.status === 'proximos' ? (
              <div className="py-12 text-center">
                <Film className="mx-auto h-10 w-10 text-[#004A8C]/50" />
                <p className="mt-3 font-display text-lg font-extrabold text-[#0D1F3F]">
                  Estreno programado: {movie.releaseDate}
                </p>
                <p className="mt-1 text-sm text-[#636363]">
                  Próximamente habilitaremos las funciones y preventa para este estreno en nuestros complejos.
                </p>
                <Link
                  to="/peliculas"
                  className="cp-cta-magenta mt-5 inline-flex rounded-full px-6 py-2.5 font-display text-xs font-extrabold text-white"
                >
                  Ver cartelera activa
                </Link>
              </div>
            ) : (
              <div className="mt-6 space-y-6">
                {groupedShowtimes.map(([groupLabel, slots]) => (
                  <div key={groupLabel}>
                    <p className="font-display text-xs font-extrabold uppercase tracking-wider text-[#004A8C]">
                      {groupLabel}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-3">
                      {slots.map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => handleChooseShowtime(st)}
                          className="group flex flex-col items-center rounded-xl border-2 border-[#004A8C]/35 bg-white px-5 py-3 transition-all hover:border-[#E50246] hover:bg-[#E50246] hover:text-white hover:shadow-md"
                        >
                          <span className="flex items-center gap-1.5 font-display text-lg font-black text-[#0D1F3F] group-hover:text-white">
                            <Clock className="h-4 w-4 text-[#E50246] group-hover:text-white" />
                            {st.time}
                          </span>
                          <span className="mt-0.5 text-[11px] font-bold text-[#636363] group-hover:text-white/90">
                            {st.room} · S/ {st.basePrice.toFixed(2)}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Trailer & Extended Movie Sheet Modal */}
      {trailerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#060E1D]/85 p-4 backdrop-blur-xs">
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl bg-[#0D1F3F] text-white shadow-2xl border border-white/15">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <p className="font-display text-sm font-extrabold">Tráiler Oficial · {movie.title}</p>
              <button
                type="button"
                onClick={() => setTrailerOpen(false)}
                className="rounded-full p-1 hover:bg-white/10"
                aria-label="Cerrar tráiler"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="relative aspect-video bg-black">
              <img src={movie.backdropUrl} alt={movie.title} className="h-full w-full object-cover opacity-55" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#060E1D] via-transparent to-transparent" />
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#E50246] shadow-xl">
                  <Play className="h-7 w-7 fill-white text-white ml-0.5" />
                </div>
                <p className="mt-4 font-display text-xl font-black">{movie.title}</p>
                <p className="mt-1 text-xs font-semibold text-white/85">
                  {movie.genre} · {movie.durationMin} min · {movie.rating} · Dirección: {movie.director}
                </p>
                <p className="mt-3 max-w-lg text-xs leading-relaxed text-white/80">{movie.synopsis}</p>
                <div className="mt-5">
                  <a
                    href="#horarios"
                    onClick={() => setTrailerOpen(false)}
                    className="cp-cta-magenta inline-flex items-center gap-2 rounded-full px-6 py-2.5 font-display text-xs font-extrabold uppercase text-white shadow-lg"
                  >
                    <Ticket className="h-4 w-4" />
                    Ver horarios disponibles
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
