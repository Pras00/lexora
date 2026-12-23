'use client';

import Image from 'next/image';

export type CollectorArtKey =
  | 'laskar-pelangi'
  | 'harry-potter'
  | 'bumi-manusia'
  | 'kosmos'
  | 'laut-bercerita'
  | 'filosofi-teras'
  | 'gadis-kretek'
  | 'sapiens';

interface CollectorBookCoverProps {
  artKey: CollectorArtKey;
  title: string;
  author: string;
  compact?: boolean;
  priority?: boolean;
}

/**
 * Razor-sharp HD Collector's Edition Book Jacket.
 * Combines our freshly generated HD gouache artworks (Laskar Pelangi, Harry Potter)
 * and infinite-resolution Folio-style vector illustrated jackets for zero blur at any DPI.
 */
export function CollectorBookCover({
  artKey,
  title,
  author,
  compact = false,
  priority = false,
}: Readonly<CollectorBookCoverProps>) {
  if (artKey === 'laskar-pelangi') {
    return (
      <div className="relative w-full h-full overflow-hidden bg-lib-sky select-none">
        <Image
          src="/landing/covers/laskar-pelangi.jpg"
          alt={title}
          fill
          priority={priority}
          sizes={compact ? '96px' : '(max-width: 640px) 160px, 220px'}
          className="object-cover"
        />
        <div className="book-spine-sheen absolute inset-0 pointer-events-none" />
        {!compact && (
          <div className="absolute inset-x-0 top-0 p-2 sm:p-2.5 text-center bg-linear-to-b from-lib-ink/50 via-lib-ink/15 to-transparent">
            <p className="lib-serif-face text-xs sm:text-sm font-extrabold text-white drop-shadow-sm leading-tight">
              {title}
            </p>
            <p className="text-xs text-white/95 font-medium drop-shadow-xs mt-0.5 truncate">
              {author}
            </p>
          </div>
        )}
      </div>
    );
  }

  if (artKey === 'harry-potter') {
    return (
      <div className="relative w-full h-full overflow-hidden bg-lib-cobalt select-none">
        <Image
          src="/landing/covers/harry-potter.jpg"
          alt={title}
          fill
          priority={priority}
          sizes={compact ? '96px' : '(max-width: 640px) 160px, 220px'}
          className="object-cover"
        />
        <div className="book-spine-sheen absolute inset-0 pointer-events-none" />
        {!compact && (
          <div className="absolute inset-x-0 top-0 p-2 sm:p-2.5 text-center bg-linear-to-b from-lib-ink/55 via-lib-ink/20 to-transparent">
            <p className="lib-serif-face text-xs sm:text-sm font-extrabold text-lib-gold drop-shadow-sm leading-tight">
              {title}
            </p>
            <p className="text-xs text-white/90 font-medium drop-shadow-xs mt-0.5 truncate">
              {author}
            </p>
          </div>
        )}
      </div>
    );
  }

  // Infinite-resolution Folio / Penguin Clothbound Vector Illustrated Jackets
  return (
    <div className="relative w-full h-full overflow-hidden select-none">
      {artKey === 'bumi-manusia' && (
        <svg
          viewBox="0 0 200 300"
          className="w-full h-full block"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="bm-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1B4D3E" />
              <stop offset="55%" stopColor="#2D6A4F" />
              <stop offset="100%" stopColor="#D99B26" />
            </linearGradient>
          </defs>
          <rect width="200" height="300" fill="url(#bm-sky)" />
          <rect
            x="10"
            y="10"
            width="180"
            height="280"
            rx="8"
            fill="none"
            stroke="#F4D35E"
            strokeWidth="1.5"
            strokeOpacity="0.65"
          />
          <circle cx="100" cy="182" r="46" fill="#F4D35E" fillOpacity="0.9" />
          <path
            d="M28 290 V188 Q100 132 172 188 V290 Z"
            fill="none"
            stroke="#FFFDF7"
            strokeWidth="2.5"
            strokeOpacity="0.8"
          />
          <path d="M0 232 Q55 212 100 226 T200 220 V300 H0 Z" fill="#17382D" />
          <path d="M0 256 Q70 242 135 256 T200 250 V300 H0 Z" fill="#0F261E" />
          <circle cx="84" cy="242" r="9" fill="none" stroke="#F4D35E" strokeWidth="2" />
          <circle cx="116" cy="242" r="9" fill="none" stroke="#F4D35E" strokeWidth="2" />
          <rect x="76" y="222" width="48" height="17" rx="4" fill="#F4D35E" />
        </svg>
      )}

      {artKey === 'kosmos' && (
        <svg
          viewBox="0 0 200 300"
          className="w-full h-full block"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="ks-bg" x1="0" y1="0" x2="0.5" y2="1">
              <stop offset="0%" stopColor="#161847" />
              <stop offset="55%" stopColor="#2E2A8A" />
              <stop offset="100%" stopColor="#171B2C" />
            </linearGradient>
          </defs>
          <rect width="200" height="300" fill="url(#ks-bg)" />
          <circle cx="42" cy="112" r="2" fill="#FEF4D6" />
          <circle cx="158" cy="126" r="2.5" fill="#F2A918" />
          <circle cx="62" cy="238" r="2" fill="#FEF4D6" />
          <circle cx="150" cy="228" r="1.8" fill="#FEF4D6" />
          <circle cx="100" cy="184" r="36" fill="#F2A918" />
          <circle cx="112" cy="174" r="28" fill="#E05A2B" fillOpacity="0.42" />
          <ellipse
            cx="100"
            cy="186"
            rx="72"
            ry="20"
            fill="none"
            stroke="#FEF4D6"
            strokeWidth="3.5"
            transform="rotate(-18 100 186)"
          />
          <ellipse
            cx="100"
            cy="186"
            rx="84"
            ry="25"
            fill="none"
            stroke="#F2A918"
            strokeWidth="1.5"
            strokeOpacity="0.6"
            transform="rotate(-18 100 186)"
          />
          <path d="M0 262 Q100 242 200 265 V300 H0 Z" fill="#0F1224" />
        </svg>
      )}

      {artKey === 'laut-bercerita' && (
        <svg
          viewBox="0 0 200 300"
          className="w-full h-full block"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="lb-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E3A8A" />
              <stop offset="52%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>
          <rect width="200" height="300" fill="url(#lb-bg)" />
          <circle cx="100" cy="156" r="34" fill="#F59E0B" fillOpacity="0.92" />
          <path d="M0 190 Q50 170 100 190 T200 190 V300 H0 Z" fill="#1D4ED8" />
          <path d="M0 218 Q50 200 100 218 T200 218 V300 H0 Z" fill="#1E3A8A" />
          <path d="M0 248 Q50 232 100 248 T200 248 V300 H0 Z" fill="#0F172A" />
          <polygon points="72,208 108,208 98,218 80,218" fill="#FFFDF7" />
          <polygon points="90,192 90,208 104,208" fill="#FEF4D6" />
          <polygon points="122,232 146,232 140,239 128,239" fill="#FDEAE2" />
        </svg>
      )}

      {artKey === 'filosofi-teras' && (
        <svg
          viewBox="0 0 200 300"
          className="w-full h-full block"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <rect width="200" height="300" fill="#F6EFE4" />
          <path
            d="M36 286 V164 A64 64 0 0 1 164 164 V286 Z"
            fill="#E05A2B"
            fillOpacity="0.88"
          />
          <circle cx="100" cy="170" r="30" fill="#FEF4D6" />
          <path
            d="M52 256 C62 214, 92 204, 102 248 C114 206, 140 214, 150 256 Z"
            fill="#15803D"
          />
          <rect x="24" y="256" width="152" height="10" rx="5" fill="#171B2C" />
        </svg>
      )}

      {artKey === 'gadis-kretek' && (
        <svg
          viewBox="0 0 200 300"
          className="w-full h-full block"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <rect width="200" height="300" fill="#7C2D12" />
          <rect
            x="12"
            y="12"
            width="176"
            height="276"
            rx="10"
            fill="none"
            stroke="#F2A918"
            strokeWidth="1.5"
            strokeOpacity="0.7"
          />
          <circle cx="100" cy="186" r="48" fill="#F2A918" fillOpacity="0.22" />
          <path
            d="M100 132 C122 158, 122 214, 100 240 C78 214, 78 158, 100 132 Z"
            fill="#F2A918"
          />
          <path
            d="M56 186 C82 164, 118 164, 144 186 C118 208, 82 208, 56 186 Z"
            fill="#E05A2B"
            fillOpacity="0.85"
          />
          <circle cx="100" cy="186" r="10" fill="#FFFDF7" />
        </svg>
      )}

      {artKey === 'sapiens' && (
        <svg
          viewBox="0 0 200 300"
          className="w-full h-full block"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <rect width="200" height="300" fill="#FFF7E6" />
          <circle cx="100" cy="184" r="54" fill="#F2A918" />
          <circle
            cx="100"
            cy="184"
            r="68"
            fill="none"
            stroke="#E05A2B"
            strokeWidth="2"
            strokeDasharray="6 6"
          />
          <path d="M0 236 Q65 210 135 234 T200 224 V300 H0 Z" fill="#171B2C" />
          <circle cx="100" cy="184" r="16" fill="#FFFDF7" />
        </svg>
      )}

      <div className="book-spine-sheen absolute inset-0 pointer-events-none" />

      {!compact && (
        <div
          className={`absolute inset-x-0 top-0 px-2.5 pt-3 pb-2 text-center ${
            artKey === 'filosofi-teras' || artKey === 'sapiens'
              ? 'text-lib-ink'
              : 'text-white'
          }`}
        >
          <p className="lib-serif-face text-xs sm:text-sm font-extrabold leading-tight drop-shadow-xs">
            {title}
          </p>
          <p className="text-xs opacity-85 font-medium mt-0.5 truncate">
            {author}
          </p>
        </div>
      )}
    </div>
  );
}
