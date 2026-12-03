interface CineplanetLogoProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
}

export function CineplanetLogo({ variant = 'dark', compact = false }: CineplanetLogoProps) {
  const isLight = variant === 'light';
  const wordmarkColor = isLight ? 'text-white' : 'text-[#004A8C]';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      {/* Official Cineplanet Perú emblem */}
      <span
        className={`inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-white ${
          isLight ? 'shadow-md ring-1 ring-white/25' : ''
        }`}
      >
        <img
          src="/cineplanet-icon.png?v=3"
          alt="Cineplanet"
          width={36}
          height={36}
          className="h-full w-full object-contain"
        />
      </span>

      {!compact && (
        <span className={`font-display text-[22px] font-black tracking-[-0.03em] leading-none ${wordmarkColor}`}>
          cineplanet
        </span>
      )}
    </span>
  );
}
