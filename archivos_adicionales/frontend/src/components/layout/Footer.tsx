import { Link } from 'react-router-dom';
import { BookOpen, Leaf, Recycle, ShieldCheck, Globe, Mail, Phone, Smartphone } from 'lucide-react';
import { CineplanetLogo } from '../common/CineplanetLogo';

export function Footer() {
  return (
    <footer className="bg-[#004A8C] text-white">
      <div className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
        {/* Top 3 Columns faithfully matching cineplanet.com.pe */}
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          {/* Column 1: Nosotros */}
          <div>
            <h3 className="font-display text-sm font-extrabold uppercase tracking-wider text-white">
              Nosotros
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/85">
              <li>
                <Link to="/cines" className="hover:text-white hover:underline">
                  Conócenos y Complejos
                </Link>
              </li>
              <li>
                <Link to="/peliculas" className="hover:text-white hover:underline">
                  Cartelera y Preventas
                </Link>
              </li>
              <li>
                <Link to="/socio" className="hover:text-white hover:underline">
                  Programa Socio Cineplanet
                </Link>
              </li>
              <li>
                <Link to="/dulceria" className="hover:text-white hover:underline">
                  Dulcería y Salas Prime
                </Link>
              </li>
              <li>
                <Link to="/promociones" className="hover:text-white hover:underline">
                  Ventas Corporativas y Promociones
                </Link>
              </li>
            </ul>

            {/* Empresa Segura badge */}
            <div className="mt-6 inline-flex items-center gap-3 rounded-lg border border-white/20 bg-white/10 px-4 py-2.5">
              <ShieldCheck className="h-7 w-7 text-[#FF7AA2]" />
              <div>
                <p className="font-display text-xs font-extrabold uppercase tracking-wide text-white">
                  Empresa Segura
                </p>
                <p className="text-[11px] text-white/75">
                  Libre de violencia y discriminación
                </p>
              </div>
            </div>
          </div>

          {/* Column 2: Sostenibilidad y Programas */}
          <div>
            <h3 className="font-display text-sm font-extrabold uppercase tracking-wider text-white">
              Sostenibilidad
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/85">
              <li>
                <Link to="/cines" className="hover:text-white hover:underline">
                  Planeta Cineplanet
                </Link>
              </li>
              <li>
                <Link to="/promociones" className="hover:text-white hover:underline">
                  Beneficios Socio+
                </Link>
              </li>
              <li>
                <Link to="/dulceria" className="hover:text-white hover:underline">
                  Experiencia Salas Prime &amp; XTREME
                </Link>
              </li>
              <li>
                <Link to="/peliculas" className="hover:text-white hover:underline">
                  Funciones Inclusivas y Accesibilidad
                </Link>
              </li>
            </ul>

            {/* Huella de Carbono + RAEE badges */}
            <div className="mt-6 flex flex-wrap gap-3">
              <div className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-3 py-2">
                <Leaf className="h-5 w-5 text-emerald-300" />
                <div className="text-[11px] leading-tight">
                  <p className="font-display font-bold">Huella de Carbono</p>
                  <p className="text-white/70">Perú · Gestión sostenible</p>
                </div>
              </div>
              <div className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-3 py-2">
                <Recycle className="h-5 w-5 text-sky-300" />
                <div className="text-[11px] leading-tight">
                  <p className="font-display font-bold">Reciclaje RAEE</p>
                  <p className="text-white/70">Puntos limpios en cine</p>
                </div>
              </div>
            </div>
          </div>

          {/* Column 3: Atención al Cliente */}
          <div>
            <h3 className="font-display text-sm font-extrabold uppercase tracking-wider text-white">
              Atención al Cliente
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/85">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-white/70" />
                <span>Centro de Ayuda Cineplanet Perú</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-white/70" />
                <span>atencion@cineplanet.com.pe</span>
              </li>
              <li className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-white/70" />
                <span>Lima, Perú · Atención Online 24/7</span>
              </li>
            </ul>

            {/* Libro de Reclamaciones styled box */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/cines"
                className="inline-flex items-center gap-3 rounded-lg border-2 border-white/35 bg-[#00397F] px-4 py-2.5 transition-colors hover:border-white hover:bg-[#00316d]"
              >
                <BookOpen className="h-6 w-6 text-white" />
                <div>
                  <p className="font-display text-xs font-extrabold uppercase tracking-wide">
                    Libro de Reclamaciones
                  </p>
                  <p className="text-[11px] text-white/75">Atención virtual</p>
                </div>
              </Link>

              <Link
                to="/socio"
                className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-3.5 py-2.5 text-xs font-bold transition-colors hover:bg-white/20"
              >
                <Smartphone className="h-5 w-5 text-white" />
                <div className="leading-tight">
                  <p className="font-display text-[11px] font-extrabold">App Cineplanet</p>
                  <p className="text-[10px] text-white/75">iOS &amp; Android</p>
                </div>
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Divider & Legal Links */}
        <div className="mt-12 border-t border-white/20 pt-8">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-5">
              <CineplanetLogo variant="light" />
              <span className="text-xs text-white/70">
                © 2026 Cineplex S.A. · Todos los derechos reservados.
              </span>
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-white/80">
              <Link to="/peliculas" className="hover:text-white hover:underline">
                Términos y condiciones
              </Link>
              <Link to="/socio" className="hover:text-white hover:underline">
                Política de privacidad
              </Link>
              <Link to="/promociones" className="hover:text-white hover:underline">
                Política de cookies
              </Link>
              <a
                href={`http://${typeof window !== 'undefined' ? window.location.hostname : 'localhost'}:3001`}
                target="_blank"
                rel="noreferrer"
                className="text-white/70 hover:text-white hover:underline"
              >
                Estado del servicio ↗
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
