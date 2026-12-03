import type { Movie, Showtime, FormatType, LanguageType } from '../types/cinema';
import { CINEMAS } from './cinemas';

export const MOVIES: Movie[] = [
  {
    id: 'mov-amanecer-cosecha',
    slug: 'los-juegos-del-hambre-amanecer-en-la-cosecha',
    title: 'Los Juegos del Hambre: Amanecer en la Cosecha',
    subtitle: 'El Quincuagésimo Vasallaje de los Veinticinco',
    status: 'cartelera',
    badge: 'Estreno',
    releaseDate: '19 Nov 2026',
    genre: 'Ciencia Ficción · Acción',
    durationMin: 148,
    rating: '+14',
    director: 'Francis Lawrence',
    cast: ['Joseph Zada', 'Whitney Peak', 'Mckenna Grace', 'Jesse Plemons'],
    synopsis:
      'Al amanecer de la cosecha de los quincuagésimos Juegos del Hambre, el miedo recorre los distritos de Panem. Este año, en honor al Vasallaje de los Veinticinco, se arrancarán el doble de tributos de sus hogares. En el Distrito 12, Haymitch Abernathy lucha por sobrevivir a una arena diseñada para quebrar la esperanza.',
    posterUrl: '/images/poster-amanecer-cosecha.jpg',
    backdropUrl: '/images/hero-blockbuster.jpg',
    formats: ['2D', 'XTREME', 'PRIME', 'SCREENX'],
    languages: ['DOB', 'SUB'],
    featuredHomeRank: 1,
    trailerDuration: '2:28',
  },
  {
    id: 'mov-la-gran-sangre',
    slug: 'la-gran-sangre-ojo-x-ojo',
    title: 'La Gran Sangre: Ojo x Ojo',
    subtitle: 'El regreso del escuadrón más icónico de Lima',
    status: 'cartelera',
    badge: 'Estreno',
    releaseDate: '19 Nov 2026',
    genre: 'Acción · Thriller Peruano',
    durationMin: 118,
    rating: '+14',
    director: 'Jorge Carmona',
    cast: ['Carlos Alcántara', 'Pietro Sibille', 'Aldo Miyashiro', 'Lucho Cáceres'],
    synopsis:
      'Cuando una nueva organización criminal amenaza las calles de Lima con tecnología de vigilancia ilegal, Dragón, Mandril y Tony Blades vuelven a reunirse veinte años después para ejecutar una última misión nocturna donde el honor y la lealtad se pondrán a prueba.',
    posterUrl: '/images/poster-gran-sangre.jpg',
    backdropUrl: '/images/poster-gran-sangre.jpg',
    formats: ['2D', 'XTREME', 'PRIME'],
    languages: ['DOB'],
    featuredHomeRank: 2,
    trailerDuration: '2:05',
  },
  {
    id: 'mov-yo-soy-rocky',
    slug: 'yo-soy-rocky',
    title: 'Yo Soy Rocky',
    subtitle: 'La historia jamás contada detrás del guion que cambió el cine',
    status: 'cartelera',
    badge: 'Estreno',
    releaseDate: '19 Nov 2026',
    genre: 'Drama · Biográfico',
    durationMin: 132,
    rating: '+14',
    director: 'Peter Farrelly',
    cast: ['Anthony Ippolito', 'Stephan James', 'AnnaSophia Robb', 'Matt Dillon'],
    synopsis:
      'Filadelfia, 1975. Un actor desconocido con apenas cien dólares en el bolsillo escribe en tres días un guion sobre un boxeador de barrio y se niega a venderlo a menos que le permitan protagonizarlo. Una crónica emotiva sobre perseverancia y fe inquebrantable.',
    posterUrl: '/images/poster-yo-soy-rocky.jpg',
    backdropUrl: '/images/poster-yo-soy-rocky.jpg',
    formats: ['2D', 'PRIME'],
    languages: ['SUB', 'DOB'],
    featuredHomeRank: 3,
    trailerDuration: '2:19',
  },
  {
    id: 'mov-ebenezer',
    slug: 'ebenezer-los-fantasmas-de-la-navidad',
    title: 'Ebenezer: Los Fantasmas de la Navidad',
    subtitle: 'Un viaje mágico por el Londres victoriano',
    status: 'cartelera',
    releaseDate: '12 Nov 2026',
    genre: 'Fantasía · Familiar',
    durationMin: 114,
    rating: 'APT',
    director: 'Ti West',
    cast: ['Johnny Depp', 'Andrea Riseborough', 'Ian McKellen', 'Tramell Tillman'],
    synopsis:
      'En una víspera navideña helada en Londres, el avaro prestamista Ebenezer Scrooge recibe la visita de tres espíritus luminosos que le mostrarán el peso de sus decisiones pasadas, el calor del presente y el futuro que aún puede redimir.',
    posterUrl: '/images/poster-ebenezer.jpg',
    backdropUrl: '/images/poster-ebenezer.jpg',
    formats: ['2D', '3D', 'PRIME'],
    languages: ['DOB', 'SUB'],
    featuredHomeRank: 4,
    trailerDuration: '2:11',
  },
  {
    id: 'mov-godzilla',
    slug: 'godzilla-minus-zero',
    title: 'Godzilla Minus Zero',
    subtitle: 'El titán emerge de las profundidades del Pacífico',
    status: 'cartelera',
    releaseDate: '05 Nov 2026',
    genre: 'Acción · Kaiju · Sci-Fi',
    durationMin: 129,
    rating: '+14',
    director: 'Takashi Yamazaki',
    cast: ['Ryunosuke Kamiki', 'Minami Hamabe', 'Yuki Yamada'],
    synopsis:
      'Años después de reconstruir Tokio desde las cenizas, una anomalía electromagnética en la fosa del Pacífico despierta una amenaza aún mayor. En formato XTREME y SCREENX, el choque entre la humanidad y el rey de los monstruos alcanza una escala monumental.',
    posterUrl: '/images/poster-godzilla.jpg',
    backdropUrl: '/images/poster-godzilla.jpg',
    formats: ['2D', 'XTREME', 'SCREENX', 'PRIME'],
    languages: ['SUB', 'DOB'],
    featuredHomeRank: 5,
    trailerDuration: '2:02',
  },
  {
    id: 'mov-clayface',
    slug: 'clayface',
    title: 'Clayface',
    subtitle: 'Ningún rostro es permanente en Gotham',
    status: 'cartelera',
    releaseDate: '12 Nov 2026',
    genre: 'Suspenso · Terror Psicológico',
    durationMin: 116,
    rating: '+18',
    director: 'James Watkins',
    cast: ['Tom Rhys Harries', 'Naomi Ackie', 'Max Minghella'],
    synopsis:
      'Un actor de cine clásico con el rostro desfigurado recurre a una científica clandestina cuyo suero experimental le permite moldear su propia carne como arcilla. Lo que empieza como su gran regreso se transforma en una pesadilla noir bajo la lluvia.',
    posterUrl: '/images/poster-clayface.jpg',
    backdropUrl: '/images/poster-clayface.jpg',
    formats: ['2D', 'PRIME'],
    languages: ['SUB', 'DOB'],
    trailerDuration: '1:54',
  },
  {
    id: 'mov-coquito',
    slug: 'coquito-la-pelicula',
    title: 'Coquito: La Película',
    subtitle: 'El libro que enseñó a leer a generaciones del Perú',
    status: 'preventa',
    badge: 'Pre-venta',
    releaseDate: '03 Dic 2026',
    genre: 'Drama · Familiar Peruano',
    durationMin: 108,
    rating: 'APT',
    director: 'Ani Alva Helfer',
    cast: ['Carlos Victoria', 'Magdyel Ugaz', 'Emanuel Soriano'],
    synopsis:
      'Inspirada en la vida del maestro arequipeño Everardo Zapata Santillana, esta entrañable producción peruana narra cómo la vocación de un profesor rural dio origen al emblemático libro Coquito, transformando la educación de millones de niños en Latinoamérica.',
    posterUrl: '/images/poster-coquito.jpg',
    backdropUrl: '/images/poster-coquito.jpg',
    formats: ['2D', 'PRIME'],
    languages: ['DOB'],
    trailerDuration: '2:15',
  },
  {
    id: 'mov-hechizo',
    slug: 'hechizo-bienvenidos-a-hexe',
    title: 'Hechizo: Bienvenidos a Hexe',
    subtitle: 'La magia despierta más allá de las nubes',
    status: 'proximos',
    badge: 'Próximo',
    releaseDate: '26 Nov 2026',
    genre: 'Animación · Aventura',
    durationMin: 102,
    rating: 'APT',
    director: 'Kelsey Mann',
    cast: ['Voces en Español Latino'],
    synopsis:
      'Al descubrir un mapa escondido en el desván de su abuela, dos hermanos abren un portal hacia Hexe, un castillo de cristal suspendido sobre acantilados flotantes donde las luciérnagas guardan los secretos del bosque encantado.',
    posterUrl: '/images/poster-hechizo.jpg',
    backdropUrl: '/images/poster-hechizo.jpg',
    formats: ['2D', '3D'],
    languages: ['DOB'],
    trailerDuration: '1:58',
  },
];

export const SHOWTIME_DATES = [
  { iso: '2026-11-21', label: 'Hoy · Sáb 21 Nov', shortLabel: 'Sáb 21' },
  { iso: '2026-11-22', label: 'Mañana · Dom 22 Nov', shortLabel: 'Dom 22' },
  { iso: '2026-11-23', label: 'Lun 23 Nov', shortLabel: 'Lun 23' },
  { iso: '2026-11-24', label: 'Mar 24 Nov (Martes Loco)', shortLabel: 'Mar 24' },
];

const TIME_SLOTS: { time: string; format: FormatType; lang: LanguageType; room: string; price: number }[] = [
  { time: '14:15', format: '2D', lang: 'DOB', room: 'Sala 4', price: 21.5 },
  { time: '16:40', format: '2D', lang: 'DOB', room: 'Sala 4', price: 23.0 },
  { time: '18:20', format: 'XTREME', lang: 'SUB', room: 'Sala XTREME 1', price: 32.0 },
  { time: '19:45', format: '2D', lang: 'SUB', room: 'Sala 7', price: 24.5 },
  { time: '20:30', format: 'PRIME', lang: 'SUB', room: 'Sala PRIME 2', price: 46.0 },
  { time: '21:50', format: '2D', lang: 'DOB', room: 'Sala 5', price: 24.5 },
];

export function getShowtimesForMovie(movieId: string, cinemaId: string, date: string): Showtime[] {
  const movie = MOVIES.find((m) => m.id === movieId);
  const cinema = CINEMAS.find((c) => c.id === cinemaId);
  if (!movie || !cinema) return [];

  const isTuesday = date === '2026-11-24';

  return TIME_SLOTS.filter((slot) => {
    const formatSupported =
      slot.format === '2D' || (movie.formats.includes(slot.format) && cinema.formats.includes(slot.format));
    const langSupported = movie.languages.includes(slot.lang);
    return formatSupported && langSupported;
  }).map((slot, idx) => ({
    id: `${movieId}-${cinemaId}-${date}-${idx}`,
    movieId,
    cinemaId,
    date,
    time: slot.time,
    format: slot.format,
    language: slot.lang,
    room: slot.room,
    basePrice: isTuesday ? Number((slot.price * 0.65).toFixed(2)) : slot.price,
    seatsAvailable: 34 + ((idx * 13 + movieId.length) % 45),
  }));
}

export function getMovieBySlug(slug: string): Movie | undefined {
  return MOVIES.find((m) => m.slug === slug);
}

export function getMovieById(id: string): Movie | undefined {
  return MOVIES.find((m) => m.id === id);
}
