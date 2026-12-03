export type MovieStatus = 'cartelera' | 'preventa' | 'proximos';

export type FormatType = '2D' | '3D' | 'PRIME' | 'XTREME' | 'SCREENX';

export type LanguageType = 'DOB' | 'SUB';

export type LabScenario = 'normal' | 'lento' | 'error' | 'fallo-funcional';

export interface CinemaComplex {
  id: string;
  name: string;
  shortName: string;
  city: string;
  district: string;
  address: string;
  /** Matches Prometheus / Azure Application Insights `complejo` label */
  telemetryCode: string;
  formats: FormatType[];
  screens: number;
  isFeaturedLima?: boolean;
}

export interface Showtime {
  id: string;
  movieId: string;
  cinemaId: string;
  date: string; // YYYY-MM-DD
  time: string; // e.g., "19:30"
  format: FormatType;
  language: LanguageType;
  room: string;
  basePrice: number;
  seatsAvailable: number;
}

export interface Movie {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  status: MovieStatus;
  badge?: 'Estreno' | 'Pre-venta' | 'Próximo';
  releaseDate: string;
  genre: string;
  durationMin: number;
  rating: 'APT' | '+14' | '+18';
  director: string;
  cast: string[];
  synopsis: string;
  posterUrl: string;
  backdropUrl: string;
  formats: FormatType[];
  languages: LanguageType[];
  featuredHomeRank?: number; // 1..2 top large cards, 3..5 bottom cards
  trailerDuration?: string;
}

export interface ComboItem {
  id: string;
  name: string;
  category: 'Combos' | 'Salas Prime' | 'Canchita' | 'Snacks y Bebidas';
  description: string;
  price: number;
  socioPrice: number;
  badge?: string;
  accentColor: string;
  imageUrl: string;
  itemsIncluded: string[];
}

export interface TicketSelection {
  general: number;
  nino: number;
  adultoMayor: number;
  socio: number;
}

export interface HeroSlide {
  id: string;
  eyebrow: string;
  title: string;
  highlight: string;
  description: string;
  ctaLabel: string;
  ctaTo: string;
  secondaryLabel?: string;
  secondaryTo?: string;
  imageUrl: string;
  theme: 'prime' | 'blockbuster' | 'noir';
}

export interface TelemetryRecord {
  id: string;
  timestamp: string;
  endpoint: string;
  scenario: LabScenario;
  complexCode: string;
  movieTitle: string;
  seats: string[];
  totalAmount: number;
  httpStatus: number;
  functionalStatus: 'OK' | 'LENTO' | 'ERROR_500' | 'FALLO_FUNCIONAL';
  latencyMs: number;
  traceId: string;
  mode: 'live-api' | 'simulado-local';
  detail: string;
}

export interface PurchaseConfirmation {
  bookingCode: string;
  movie: Movie;
  cinema: CinemaComplex;
  showtime: Showtime;
  seats: string[];
  tickets: TicketSelection;
  combos: { item: ComboItem; quantity: number }[];
  totalAmount: number;
  telemetry: TelemetryRecord;
}
