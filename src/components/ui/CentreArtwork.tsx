import type { TrainingCentre } from '../../types/domain';

interface CentreArtworkProps {
  centre: TrainingCentre;
  className?: string;
}

const tonePalette = {
  navy: {
    bg: '#0f2942',
    bgEnd: '#19456e',
    grid: 'rgba(255,255,255,0.12)',
    accent: '#e3934a',
    facade: '#e9f0f7',
    facadeSide: '#c6d8ea',
  },
  steel: {
    bg: '#16354d',
    bgEnd: '#25587c',
    grid: 'rgba(255,255,255,0.13)',
    accent: '#f0b276',
    facade: '#eef4f8',
    facadeSide: '#cadbe7',
  },
  amber: {
    bg: '#1b314a',
    bgEnd: '#264666',
    grid: 'rgba(255,255,255,0.12)',
    accent: '#e89643',
    facade: '#f7f3ed',
    facadeSide: '#dfd4c6',
  },
};

/**
 * Illustration architecturale vectorielle propre à chaque centre de formation
 * (Cotonou, Porto-Novo, Abomey-Calavi), garantissant un rendu net et autonome.
 */
export function CentreArtwork({ centre, className = '' }: CentreArtworkProps) {
  if (['bawe', 'parakou', 'savalou', 'banikoara'].includes(centre.slug)) {
    const imageByCentre = {
      bawe: {
        src: "https://i.ibb.co/9zGmtzR/Gemini-Generated-Image-b165cf6f8aabc772-2.jpg",
        alt: "SAINT AUGUSTIN DE BAWE – Parakou, Bawe",
      },
      parakou: {
        src: "https://i.ibb.co/j9pspbX5/Gemini-Generated-Image-b165cf6f8aabc772.jpg",
        alt: "SAINT AUGUSTIN: PARAKOU – Banikanni",
      },
      savalou: {
        src: "https://i.ibb.co/ZpC9B7rx/Gemini-Generated-Image-b165cf6f8aabc772-4.jpg",
        alt: "SAINT AUGUSTIN DE SAVALOU – Savalou, M",
      },
      banikoara: {
        src: "https://i.ibb.co/YF4pgV33/Gemini-Generated-Image-b165cf6f8aabc772-1.jpg",
        alt: "SAINT AUGUSTIN DE BANIKOARA – Banikoara",
      },
    } as const;
    const image = imageByCentre[centre.slug as keyof typeof imageByCentre];
    return (
      <div
        className={`relative overflow-hidden select-none ${className}`}
        role="img"
        aria-label={`Photo du centre ${image.alt}`}
      >
        <img
          src={image.src}
          alt={image.alt}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </div>
    );
  }

  const palette = tonePalette[centre.accentTone];
  const gradientId = `grad-${centre.id}`;

  return (
    <div
      className={`relative overflow-hidden select-none ${className}`}
      style={{ background: `linear-gradient(135deg, ${palette.bg} 0%, ${palette.bgEnd} 100%)` }}
      aria-label={`Illustration architecturale du ${centre.name} à ${centre.city}`}
      role="img"
    >
      <svg
        viewBox="0 0 640 360"
        className="w-full h-full block"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={palette.bg} />
            <stop offset="100%" stopColor={palette.bgEnd} />
          </linearGradient>
        </defs>
        <rect width="640" height="360" fill={`url(#${gradientId})`} />

        {/* Trame cartographique subtile */}
        <g stroke={palette.grid} strokeWidth="1">
          <line x1="0" y1="90" x2="640" y2="90" />
          <line x1="0" y1="180" x2="640" y2="180" />
          <line x1="0" y1="270" x2="640" y2="270" />
          <line x1="160" y1="0" x2="160" y2="360" />
          <line x1="320" y1="0" x2="320" y2="360" />
          <line x1="480" y1="0" x2="480" y2="360" />
        </g>

        {/* Piste stylisée et architecture selon la ville */}
        {centre.accentTone === 'navy' && (
          <g>
            <path d="M40 296 H600" stroke="rgba(255,255,255,0.25)" strokeWidth="2" />
            <path d="M90 314 Q280 280 560 318" stroke={palette.accent} strokeWidth="2.5" strokeDasharray="10 8" fill="none" />
            <rect x="130" y="136" width="230" height="160" fill={palette.facade} opacity="0.96" />
            <rect x="360" y="168" width="150" height="128" fill={palette.facadeSide} opacity="0.92" />
            <rect x="130" y="128" width="230" height="10" fill={palette.accent} />
            {/* Fenêtres */}
            <g fill={palette.bg} opacity="0.78">
              <rect x="158" y="164" width="44" height="32" />
              <rect x="223" y="164" width="44" height="32" />
              <rect x="288" y="164" width="44" height="32" />
              <rect x="158" y="214" width="44" height="32" />
              <rect x="288" y="214" width="44" height="32" />
              <rect x="382" y="192" width="42" height="28" />
              <rect x="444" y="192" width="42" height="28" />
              <rect x="382" y="236" width="42" height="28" />
              <rect x="444" y="236" width="42" height="28" />
            </g>
            <rect x="225" y="232" width="40" height="64" fill={palette.accent} />
          </g>
        )}

        {centre.accentTone === 'steel' && (
          <g>
            <path d="M40 296 H600" stroke="rgba(255,255,255,0.25)" strokeWidth="2" />
            <rect x="150" y="156" width="340" height="140" fill={palette.facade} opacity="0.95" />
            <rect x="255" y="114" width="130" height="42" fill={palette.facadeSide} opacity="0.96" />
            <rect x="142" y="150" width="356" height="8" fill={palette.accent} />
            <g fill={palette.bg} opacity="0.76">
              <rect x="178" y="182" width="42" height="46" />
              <rect x="238" y="182" width="42" height="46" />
              <rect x="360" y="182" width="42" height="46" />
              <rect x="420" y="182" width="42" height="46" />
              <rect x="278" y="128" width="24" height="16" />
              <rect x="310" y="128" width="24" height="16" />
              <rect x="342" y="128" width="24" height="16" />
            </g>
            <rect x="298" y="220" width="44" height="76" fill={palette.accent} />
          </g>
        )}

        {centre.accentTone === 'amber' && (
          <g>
            <path d="M40 296 H600" stroke="rgba(255,255,255,0.25)" strokeWidth="2" />
            <path d="M80 326 H560" stroke={palette.accent} strokeWidth="2.5" strokeDasharray="12 10" />
            <rect x="115" y="176" width="175" height="120" fill={palette.facadeSide} opacity="0.94" />
            <rect x="290" y="122" width="225" height="174" fill={palette.facade} opacity="0.96" />
            <rect x="290" y="114" width="225" height="9" fill={palette.accent} />
            <g fill={palette.bg} opacity="0.78">
              <rect x="140" y="204" width="48" height="28" />
              <rect x="210" y="204" width="48" height="28" />
              <rect x="140" y="248" width="48" height="28" />
              <rect x="210" y="248" width="48" height="28" />
              <rect x="320" y="150" width="48" height="32" />
              <rect x="386" y="150" width="48" height="32" />
              <rect x="452" y="150" width="42" height="32" />
              <rect x="320" y="202" width="48" height="32" />
              <rect x="452" y="202" width="42" height="32" />
            </g>
            <rect x="388" y="226" width="44" height="70" fill={palette.accent} />
          </g>
        )}

        {/* Repère de ville discret en bas à gauche */}
        <g transform="translate(36, 40)">
          <rect x="0" y="0" width="28" height="3" fill={palette.accent} />
          <text
            x="0"
            y="26"
            fill="#ffffff"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontSize="18"
            fontWeight="700"
          >
            {centre.city}
          </text>
          <text
            x="0"
            y="45"
            fill="rgba(255,255,255,0.78)"
            fontFamily="Public Sans, sans-serif"
            fontSize="12"
          >
            {centre.mapCoordinates.lat.toFixed(4)}° N · {centre.mapCoordinates.lng.toFixed(4)}° E
          </text>
        </g>
      </svg>
    </div>
  );
}
