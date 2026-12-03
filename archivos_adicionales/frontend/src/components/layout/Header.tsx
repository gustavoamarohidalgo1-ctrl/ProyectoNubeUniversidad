import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  HelpCircle,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
  Film,
  MapPin,
  Star,
} from 'lucide-react';
import { CineplanetLogo } from '../common/CineplanetLogo';
import { MOVIES } from '../../data/movies';
import { useBooking } from '../../context/BookingContext';

const NAV_ITEMS = [
  { label: 'Películas', to: '/peliculas' },
  { label: 'Cines', to: '/cines' },
  { label: 'Promociones', to: '/promociones' },
  { label: 'Socio', to: '/socio' },
  { label: 'Dulcería', to: '/dulceria' },
];

export function Header() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { combosList, selectedSeats, isSocioMember } = useBooking();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const isHome = pathname === '/';
  const isTransparent = isHome && !scrolled && !mobileMenuOpen;
  const cartItemsCount =
    selectedSeats.length + combosList.reduce((acc, c) => acc + c.quantity, 0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  const filteredMovies = searchTerm.trim()
    ? MOVIES.filter(
        (m) =>
          m.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          m.genre.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    : MOVIES.slice(0, 6);

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          isTransparent
            ? 'bg-gradient-to-b from-[#061022]/92 via-[#061022]/55 to-transparent text-white'
            : 'bg-white/98 text-[#0D1F3F] border-b border-[#DEDFE3] shadow-[0_2px_14px_rgba(13,31,63,0.06)] backdrop-blur-md'
        }`}
      >
        <div className="mx-auto flex h-[74px] max-w-[1280px] items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Left: Hamburger + Cineplanet Official Logo */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Abrir menú de navegación"
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
                isTransparent ? 'hover:bg-white/15 text-white' : 'hover:bg-[#F6F6F6] text-[#0D1F3F]'
              }`}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            <Link to="/" className="focus:outline-none" aria-label="Cineplanet Perú Inicio">
              <CineplanetLogo variant={isTransparent ? 'light' : 'dark'} />
            </Link>
          </div>

          {/* Center: Official 5-item Cineplanet Perú Navigation */}
          <nav className="hidden lg:flex items-center gap-8" aria-label="Navegación principal">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `relative py-2 font-display text-[14px] font-bold tracking-[0.01em] transition-colors ${
                    isActive
                      ? isTransparent
                        ? 'text-white after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[3px] after:rounded-full after:bg-[#E50246]'
                        : 'text-[#004A8C] after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[3px] after:rounded-full after:bg-[#E50246]'
                      : isTransparent
                        ? 'text-white/90 hover:text-white'
                        : 'text-[#0D1F3F] hover:text-[#E50246]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Right: Search, Cart (when active), Socio (Únete), Help (Ayuda) */}
          <div className="flex items-center gap-2 sm:gap-3.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Buscar películas"
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
                isTransparent ? 'hover:bg-white/15 text-white' : 'hover:bg-[#F6F6F6] text-[#0D1F3F]'
              }`}
            >
              <Search className="h-5 w-5" />
            </button>

            {cartItemsCount > 0 && (
              <Link
                to="/compra"
                aria-label="Ir a mi compra"
                className={`relative inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
                  isTransparent ? 'hover:bg-white/15 text-white' : 'hover:bg-[#F6F6F6] text-[#004A8C]'
                }`}
                title="Mi compra"
              >
                <ShoppingBag className="h-5 w-5" />
                <span className="absolute -top-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#E50246] px-1 font-display text-[10px] font-black text-white shadow-xs">
                  {cartItemsCount}
                </span>
              </Link>
            )}

            {/* User + Únete / Socio badge (exact cineplanet.com.pe icon detail) */}
            <Link
              to="/socio"
              className={`relative inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
                isTransparent ? 'hover:bg-white/15 text-white' : 'hover:bg-[#F6F6F6] text-[#0D1F3F]'
              }`}
              title="Socio Cineplanet"
            >
              <User className="h-5 w-5" />
              <span
                className={`absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full px-1.5 py-[1px] font-display text-[8px] font-extrabold uppercase tracking-wide text-white shadow-xs ${
                  isSocioMember ? 'bg-[#004A8C]' : 'bg-[#E50246]'
                }`}
              >
                {isSocioMember ? 'Socio' : 'Únete'}
              </span>
            </Link>

            {/* Help + Ayuda magenta badge (exact cineplanet.com.pe icon detail) */}
            <Link
              to="/cines"
              className={`relative hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
                isTransparent ? 'hover:bg-white/15 text-white' : 'hover:bg-[#F6F6F6] text-[#0D1F3F]'
              }`}
              title="Centro de Ayuda y Complejos"
            >
              <HelpCircle className="h-5 w-5" />
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full bg-[#E50246] px-1.5 py-[1px] font-display text-[8px] font-extrabold uppercase tracking-wide text-white shadow-xs">
                Ayuda
              </span>
            </Link>
          </div>
        </div>
      </header>

      {/* Slide-out Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 pt-[74px]">
          <div
            className="absolute inset-0 bg-[#0D1F3F]/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative h-full w-80 max-w-[85vw] bg-white p-6 shadow-2xl overflow-y-auto">
            <Link
              to="/socio"
              className="mb-5 block rounded-xl bg-gradient-to-br from-[#004A8C] to-[#003570] p-4 text-white shadow-md"
            >
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 text-[#F5D27B]" />
                <p className="font-display text-[11px] font-extrabold uppercase tracking-wider text-white/90">
                  Socio Cineplanet
                </p>
              </div>
              <p className="mt-1 font-display text-sm font-black">
                {isSocioMember ? 'Nivel Clásico Activo' : 'Únete gratis y disfruta beneficios'}
              </p>
              <p className="mt-1 text-xs text-white/80">
                Acumula puntos, visitas y accede a tarifas preferenciales en cartelera y dulcería.
              </p>
            </Link>

            <div className="flex flex-col divide-y divide-[#EDEFF2]">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="py-3.5 font-display text-base font-bold text-[#0D1F3F] transition-colors hover:text-[#E50246]"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                to="/compra"
                className="py-3.5 font-display text-base font-bold text-[#E50246]"
              >
                Mi compra {cartItemsCount > 0 ? `(${cartItemsCount})` : ''}
              </Link>
            </div>

            <div className="mt-6 space-y-2.5 border-t border-[#EDEFF2] pt-5 text-xs text-[#636363]">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#004A8C]" />
                <span>8 complejos en Lima Metropolitana</span>
              </div>
              <a
                href={`http://${typeof window !== 'undefined' ? window.location.hostname : 'localhost'}:3001`}
                target="_blank"
                rel="noreferrer"
                className="inline-block pt-1 text-[11px] font-semibold text-[#636363] hover:text-[#004A8C]"
              >
                Estado del servicio ↗
              </a>
            </div>
          </aside>
        </div>
      )}

      {/* Instant Search Modal */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-[#0D1F3F]/75 p-4 pt-20 backdrop-blur-xs">
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center gap-3 border-b border-[#DEDFE3] px-5 py-4">
              <Search className="h-5 w-5 text-[#004A8C]" />
              <input
                type="text"
                autoFocus
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Busca tu película favorita (ej. Juegos del Hambre, La Gran Sangre, Godzilla)..."
                className="w-full bg-transparent text-base text-[#0D1F3F] placeholder-[#A0A6AB] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="rounded-full p-1.5 text-[#636363] hover:bg-[#F6F6F6]"
                aria-label="Cerrar buscador"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-4">
              {filteredMovies.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#636363]">
                  No encontramos películas para &ldquo;{searchTerm}&rdquo;.
                </p>
              ) : (
                <ul className="divide-y divide-[#F0F1F4]">
                  {filteredMovies.map((movie) => (
                    <li key={movie.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchOpen(false);
                          navigate(`/peliculas/${movie.slug}`);
                        }}
                        className="flex w-full items-center gap-4 rounded-xl p-2.5 text-left transition-colors hover:bg-[#F6F6F6]"
                      >
                        <img
                          src={movie.posterUrl}
                          alt={movie.title}
                          className="h-16 w-11 rounded object-cover shadow-xs"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="truncate font-display text-sm font-extrabold text-[#0D1F3F]">
                              {movie.title}
                            </span>
                            {movie.badge && (
                              <span className="rounded-full bg-[#E50246] px-2 py-0.5 font-display text-[10px] font-bold text-white">
                                {movie.badge}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-[#636363]">
                            {movie.genre} · {movie.durationMin} min · {movie.formats.join(', ')}
                          </p>
                        </div>
                        <Film className="h-4 w-4 text-[#004A8C]" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
