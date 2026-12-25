export function BrandLogo({
  logoUrl,
  storeName,
  size = 'md',
  light = false,
}: {
  logoUrl?: string | null;
  storeName: string;
  size?: 'sm' | 'md' | 'lg';
  light?: boolean;
}) {
  const dimension = size === 'sm' ? 'h-9 w-9' : size === 'lg' ? 'h-14 w-14' : 'h-11 w-11';

  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={`${storeName} logo`}
        width={56}
        height={56}
        className={`${dimension} rounded-full border border-gold/60 object-cover shadow-sm`}
      />
    );
  }

  return (
    <div
      className={`${dimension} relative flex shrink-0 items-center justify-center rounded-full border ${
        light
          ? 'border-gold-light/70 bg-white/10 text-gold-light'
          : 'border-gold/70 bg-gradient-to-br from-white via-gold-light/40 to-gold/30 text-burgundy'
      } shadow-sm`}
    >
      <svg viewBox="0 0 64 64" className="h-4/5 w-4/5" fill="none" aria-hidden="true">
        {/* Crown */}
        <path
          d="M16 24L22 14L32 21L42 14L48 24H16Z"
          fill="url(#sskCrownGrad)"
          stroke="#B68A20"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <circle cx="22" cy="12.5" r="2" fill="#D4AF37" />
        <circle cx="32" cy="10.5" r="2.4" fill="#D4AF37" />
        <circle cx="42" cy="12.5" r="2" fill="#D4AF37" />
        {/* Monogram */}
        <text
          x="32"
          y="44"
          textAnchor="middle"
          fontFamily="'Playfair Display', Georgia, serif"
          fontSize="16"
          fontWeight="700"
          letterSpacing="1"
          fill={light ? '#F4E2B0' : '#7A1622'}
        >
          SSK
        </text>
        <defs>
          <linearGradient id="sskCrownGrad" x1="16" y1="14" x2="48" y2="24" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFF2BF" />
            <stop offset="0.5" stopColor="#D4AF37" />
            <stop offset="1" stopColor="#A67C1E" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
