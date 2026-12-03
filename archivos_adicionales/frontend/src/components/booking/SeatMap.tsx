import { useMemo } from 'react';
import { Accessibility } from 'lucide-react';

interface SeatMapProps {
  showtimeId: string;
  selectedSeats: string[];
  onToggleSeat: (seatId: string) => void;
}

const ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'] as const;
const COLS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

export function SeatMap({ showtimeId, selectedSeats, onToggleSeat }: SeatMapProps) {
  // Deterministic occupied seats per showtime so the theater looks realistically booked
  const occupiedSeats = useMemo(() => {
    const seed = showtimeId.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const set = new Set<string>();
    ROWS.forEach((row, rIdx) => {
      COLS.forEach((col) => {
        if (row === 'A' && (col <= 2 || col >= 11)) return; // keep wheelchair accessible clear
        const hash = (seed * 31 + rIdx * 17 + col * 13) % 19;
        if (hash === 0 || hash === 4 || (rIdx >= 3 && rIdx <= 5 && col >= 5 && col <= 8 && hash < 6)) {
          set.add(`${row}${col}`);
        }
      });
    });
    return set;
  }, [showtimeId]);

  return (
    <div className="rounded-2xl border border-[#DEDFE3] bg-white p-5 sm:p-7 shadow-xs">
      {/* Curved Screen Graphic */}
      <div className="mx-auto max-w-xl text-center">
        <div className="cp-screen-curve mx-auto h-7 w-full" />
        <p className="-mt-3 font-display text-[11px] font-extrabold uppercase tracking-[0.3em] text-[#004A8C]">
          Pantalla
        </p>
      </div>

      {/* Seat Grid */}
      <div className="mt-7 overflow-x-auto pb-2">
        <div className="mx-auto flex min-w-[540px] max-w-[640px] flex-col gap-2">
          {ROWS.map((row) => (
            <div key={row} className="flex items-center justify-between gap-2">
              <span className="w-5 text-center font-display text-xs font-extrabold text-[#636363]">{row}</span>

              <div className="flex flex-1 items-center justify-center gap-1.5 sm:gap-2">
                {COLS.map((col) => {
                  const seatId = `${row}${col}`;
                  const isOccupied = occupiedSeats.has(seatId);
                  const isSelected = selectedSeats.includes(seatId);
                  const isWheelchair = row === 'A' && (col === 1 || col === 2 || col === 11 || col === 12);
                  const aisleGap = col === 4 || col === 8 ? 'mr-3 sm:mr-4' : '';

                  return (
                    <button
                      key={seatId}
                      type="button"
                      disabled={isOccupied}
                      onClick={() => onToggleSeat(seatId)}
                      title={
                        isOccupied
                          ? `Butaca ${seatId} ocupada`
                          : isSelected
                            ? `Quitar butaca ${seatId}`
                            : `Seleccionar butaca ${seatId}`
                      }
                      className={`relative flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-t-lg rounded-b-sm border text-[10px] font-display font-bold transition-all ${aisleGap} ${
                        isOccupied
                          ? 'cursor-not-allowed border-[#D6D7DA] bg-[#D6D7DA] text-[#8A8F99]'
                          : isSelected
                            ? 'scale-105 border-[#E50246] bg-[#E50246] text-white shadow-md'
                            : isWheelchair
                              ? 'border-[#004A8C] bg-[#EAF2FB] text-[#004A8C] hover:bg-[#004A8C] hover:text-white'
                              : 'border-[#004A8C]/60 bg-white text-[#004A8C] hover:border-[#E50246] hover:bg-[#FFF0F4] hover:text-[#E50246]'
                      }`}
                    >
                      {isWheelchair && !isSelected ? (
                        <Accessibility className="h-3.5 w-3.5" />
                      ) : (
                        <span>{isSelected ? seatId : col}</span>
                      )}
                    </button>
                  );
                })}
              </div>

              <span className="w-5 text-center font-display text-xs font-extrabold text-[#636363]">{row}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-7 flex flex-wrap items-center justify-center gap-5 border-t border-[#DEDFE3] pt-5 text-xs text-[#636363]">
        <div className="flex items-center gap-2">
          <span className="h-4 w-4 rounded-t-md border border-[#004A8C]/60 bg-white" />
          <span>Disponible</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-4 w-4 rounded-t-md bg-[#E50246]" />
          <span>Tu selección</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-4 w-4 rounded-t-md bg-[#D6D7DA]" />
          <span>Ocupada</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex h-4 w-4 items-center justify-center rounded-t-md border border-[#004A8C] bg-[#EAF2FB] text-[#004A8C]">
            <Accessibility className="h-3 w-3" />
          </span>
          <span>Accesibilidad</span>
        </div>
      </div>
    </div>
  );
}
