import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { CINEMAS } from '../data/cinemas';
import { COMBOS } from '../data/combos';
import { MOVIES, SHOWTIME_DATES, getShowtimesForMovie } from '../data/movies';
import { checkApiHealth, executePurchaseTelemetry } from '../services/observabilityApi';
import type {
  CinemaComplex,
  ComboItem,
  LabScenario,
  Movie,
  PurchaseConfirmation,
  Showtime,
  TelemetryRecord,
  TicketSelection,
} from '../types/cinema';

const TELEMETRY_STORAGE_KEY = 'cp_utp_telemetry_v1';

interface BookingContextValue {
  // Active selection
  selectedMovie: Movie;
  selectedCinema: CinemaComplex;
  selectedDate: string;
  selectedShowtime: Showtime;
  selectedSeats: string[];
  tickets: TicketSelection;
  comboCart: Record<string, number>;
  isSocioMember: boolean;
  // Lab & Observability
  labScenario: LabScenario;
  apiOnline: boolean;
  apiChecked: boolean;
  telemetryHistory: TelemetryRecord[];
  lastConfirmation: PurchaseConfirmation | null;
  lastErrorTelemetry: TelemetryRecord | null;
  isProcessingPayment: boolean;
  // Actions
  selectSession: (movie: Movie, cinema: CinemaComplex, showtime: Showtime) => void;
  setSelectedCinemaById: (cinemaId: string) => void;
  setSelectedDate: (date: string) => void;
  toggleSeat: (seatId: string) => void;
  updateTicketCount: (type: keyof TicketSelection, delta: number) => void;
  updateComboQuantity: (comboId: string, delta: number) => void;
  setIsSocioMember: (val: boolean) => void;
  setLabScenario: (scenario: LabScenario) => void;
  refreshApiHealth: () => Promise<void>;
  submitSimulatedPurchase: () => Promise<{ ok: boolean; confirmation?: PurchaseConfirmation; telemetry: TelemetryRecord }>;
  runQuickSyntheticProbe: (scenario: LabScenario, complexCode?: string) => Promise<TelemetryRecord>;
  clearTelemetryHistory: () => void;
  resetBookingFlow: () => void;
  // Derived prices
  ticketsTotal: number;
  combosTotal: number;
  serviceFee: number;
  grandTotal: number;
  totalTicketsSelected: number;
  combosList: { item: ComboItem; quantity: number }[];
}

const BookingContext = createContext<BookingContextValue | null>(null);

const defaultMovie = MOVIES[0];
const defaultCinema = CINEMAS[0];
const defaultDate = SHOWTIME_DATES[0].iso;
const defaultShowtime = getShowtimesForMovie(defaultMovie.id, defaultCinema.id, defaultDate)[1] ??
  getShowtimesForMovie(defaultMovie.id, defaultCinema.id, defaultDate)[0];

function loadSavedTelemetry(): TelemetryRecord[] {
  try {
    const raw = sessionStorage.getItem(TELEMETRY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as TelemetryRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function BookingProvider({ children }: { children: ReactNode }) {
  const [selectedMovie, setSelectedMovie] = useState<Movie>(defaultMovie);
  const [selectedCinema, setSelectedCinema] = useState<CinemaComplex>(defaultCinema);
  const [selectedDate, setSelectedDate] = useState<string>(defaultDate);
  const [selectedShowtime, setSelectedShowtime] = useState<Showtime>(defaultShowtime);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [tickets, setTickets] = useState<TicketSelection>({
    general: 0,
    nino: 0,
    adultoMayor: 0,
    socio: 0,
  });
  const [comboCart, setComboCart] = useState<Record<string, number>>({});
  const [isSocioMember, setIsSocioMember] = useState<boolean>(true);
  const [labScenario, setLabScenario] = useState<LabScenario>('normal');
  const [apiOnline, setApiOnline] = useState<boolean>(false);
  const [apiChecked, setApiChecked] = useState<boolean>(false);
  const [telemetryHistory, setTelemetryHistory] = useState<TelemetryRecord[]>(loadSavedTelemetry);
  const [lastConfirmation, setLastConfirmation] = useState<PurchaseConfirmation | null>(null);
  const [lastErrorTelemetry, setLastErrorTelemetry] = useState<TelemetryRecord | null>(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState<boolean>(false);

  const pushTelemetry = useCallback((record: TelemetryRecord) => {
    setTelemetryHistory((prev) => {
      const next = [record, ...prev].slice(0, 40);
      try {
        sessionStorage.setItem(TELEMETRY_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota issues
      }
      return next;
    });
  }, []);

  const refreshApiHealth = useCallback(async () => {
    const status = await checkApiHealth();
    setApiOnline(status.online);
    setApiChecked(true);
  }, []);

  useEffect(() => {
    void refreshApiHealth();
  }, [refreshApiHealth]);

  const selectSession = useCallback((movie: Movie, cinema: CinemaComplex, showtime: Showtime) => {
    setSelectedMovie(movie);
    setSelectedCinema(cinema);
    setSelectedDate(showtime.date);
    setSelectedShowtime(showtime);
    setSelectedSeats([]);
    setTickets({ general: 0, nino: 0, adultoMayor: 0, socio: 0 });
    setLastConfirmation(null);
    setLastErrorTelemetry(null);
  }, []);

  const setSelectedCinemaById = useCallback((cinemaId: string) => {
    const found = CINEMAS.find((c) => c.id === cinemaId);
    if (found) setSelectedCinema(found);
  }, []);

  const toggleSeat = useCallback((seatId: string) => {
    setSelectedSeats((prev) => {
      const exists = prev.includes(seatId);
      let next: string[];
      if (exists) {
        next = prev.filter((s) => s !== seatId);
      } else {
        if (prev.length >= 8) return prev;
        next = [...prev, seatId];
      }
      // Keep ticket counts automatically aligned with selected seats
      setTickets({
        general: next.length,
        nino: 0,
        adultoMayor: 0,
        socio: 0,
      });
      return next;
    });
  }, []);

  const updateTicketCount = useCallback(
    (type: keyof TicketSelection, delta: number) => {
      setTickets((prev) => {
        const currentTotal = prev.general + prev.nino + prev.adultoMayor + prev.socio;
        const maxSeats = Math.max(selectedSeats.length, 1);
        const nextVal = prev[type] + delta;
        if (nextVal < 0) return prev;
        if (delta > 0 && currentTotal >= maxSeats) return prev;
        return { ...prev, [type]: nextVal };
      });
    },
    [selectedSeats.length],
  );

  const updateComboQuantity = useCallback((comboId: string, delta: number) => {
    setComboCart((prev) => {
      const current = prev[comboId] ?? 0;
      const next = Math.max(0, Math.min(8, current + delta));
      const copy = { ...prev };
      if (next === 0) {
        delete copy[comboId];
      } else {
        copy[comboId] = next;
      }
      return copy;
    });
  }, []);

  const combosList = useMemo(() => {
    return Object.entries(comboCart)
      .map(([id, quantity]) => {
        const item = COMBOS.find((c) => c.id === id);
        return item ? { item, quantity } : null;
      })
      .filter((entry): entry is { item: ComboItem; quantity: number } => entry !== null);
  }, [comboCart]);

  const basePrice = selectedShowtime?.basePrice ?? 23.0;
  const ticketsTotal = useMemo(() => {
    const generalPrice = basePrice;
    const ninoPrice = Number((basePrice * 0.72).toFixed(2));
    const mayorPrice = Number((basePrice * 0.75).toFixed(2));
    const socioPrice = Number((basePrice * 0.8).toFixed(2));
    return Number(
      (
        tickets.general * generalPrice +
        tickets.nino * ninoPrice +
        tickets.adultoMayor * mayorPrice +
        tickets.socio * socioPrice
      ).toFixed(2),
    );
  }, [basePrice, tickets]);

  const combosTotal = useMemo(() => {
    return Number(
      combosList
        .reduce((acc, { item, quantity }) => acc + (isSocioMember ? item.socioPrice : item.price) * quantity, 0)
        .toFixed(2),
    );
  }, [combosList, isSocioMember]);

  const totalTicketsSelected = tickets.general + tickets.nino + tickets.adultoMayor + tickets.socio;
  const serviceFee = totalTicketsSelected > 0 ? Number((totalTicketsSelected * 1.5).toFixed(2)) : 0;
  const grandTotal = Number((ticketsTotal + combosTotal + serviceFee).toFixed(2));

  const submitSimulatedPurchase = useCallback(async () => {
    setIsProcessingPayment(true);
    setLastErrorTelemetry(null);

    try {
      const telemetry = await executePurchaseTelemetry({
        scenario: labScenario,
        complexCode: selectedCinema.telemetryCode,
        movieTitle: selectedMovie.title,
        seats: selectedSeats,
        totalAmount: grandTotal,
      });

      setApiOnline(telemetry.mode === 'live-api');
      pushTelemetry(telemetry);

      if (telemetry.functionalStatus === 'ERROR_500' || telemetry.functionalStatus === 'FALLO_FUNCIONAL') {
        setLastErrorTelemetry(telemetry);
        setLastConfirmation(null);
        return { ok: false, telemetry };
      }

      const bookingCode = `CP-${selectedCinema.shortName.slice(0, 3).toUpperCase()}-${Math.floor(100000 + Math.random() * 899999)}`;
      const confirmation: PurchaseConfirmation = {
        bookingCode,
        movie: selectedMovie,
        cinema: selectedCinema,
        showtime: selectedShowtime,
        seats: [...selectedSeats],
        tickets: { ...tickets },
        combos: combosList,
        totalAmount: grandTotal,
        telemetry,
      };
      setLastConfirmation(confirmation);
      return { ok: true, confirmation, telemetry };
    } finally {
      setIsProcessingPayment(false);
    }
  }, [
    combosList,
    grandTotal,
    labScenario,
    pushTelemetry,
    selectedCinema,
    selectedMovie,
    selectedSeats,
    selectedShowtime,
    tickets,
  ]);

  const runQuickSyntheticProbe = useCallback(
    async (scenario: LabScenario, complexCode = 'CP-SanMiguel-Lima') => {
      const telemetry = await executePurchaseTelemetry({
        scenario,
        complexCode,
        movieTitle: selectedMovie.title,
        seats: ['E6', 'E7'],
        totalAmount: 49.0,
      });
      setApiOnline(telemetry.mode === 'live-api');
      pushTelemetry(telemetry);
      return telemetry;
    },
    [pushTelemetry, selectedMovie.title],
  );

  const clearTelemetryHistory = useCallback(() => {
    setTelemetryHistory([]);
    sessionStorage.removeItem(TELEMETRY_STORAGE_KEY);
  }, []);

  const resetBookingFlow = useCallback(() => {
    setSelectedSeats([]);
    setTickets({ general: 0, nino: 0, adultoMayor: 0, socio: 0 });
    setComboCart({});
    setLastConfirmation(null);
    setLastErrorTelemetry(null);
  }, []);

  const value: BookingContextValue = {
    selectedMovie,
    selectedCinema,
    selectedDate,
    selectedShowtime,
    selectedSeats,
    tickets,
    comboCart,
    isSocioMember,
    labScenario,
    apiOnline,
    apiChecked,
    telemetryHistory,
    lastConfirmation,
    lastErrorTelemetry,
    isProcessingPayment,
    selectSession,
    setSelectedCinemaById,
    setSelectedDate,
    toggleSeat,
    updateTicketCount,
    updateComboQuantity,
    setIsSocioMember,
    setLabScenario,
    refreshApiHealth,
    submitSimulatedPurchase,
    runQuickSyntheticProbe,
    clearTelemetryHistory,
    resetBookingFlow,
    ticketsTotal,
    combosTotal,
    serviceFee,
    grandTotal,
    totalTicketsSelected,
    combosList,
  };

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) {
    throw new Error('useBooking debe usarse dentro de BookingProvider');
  }
  return ctx;
}
