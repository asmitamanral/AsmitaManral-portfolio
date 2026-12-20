import React from 'react';
import { getPaletteById, type AvatarConfig } from '../garden/rewards';
import type { RealmDef } from '../garden/data';

export function BrandSwanEmblem({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="brandBg" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f8d2e2" />
          <stop offset="52%" stopColor="#dfd1f7" />
          <stop offset="100%" stopColor="#ffe5cf" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="29" fill="url(#brandBg)" stroke="#7c5d99" strokeWidth="1.6" strokeOpacity="0.4" />
      <path
        d="M39 14c-8.2 1-14.5 8-14.5 16.4 0 9.1 7.4 16.5 16.5 16.5 3.1 0 6-.8 8.5-2.3-4.2 5.4-10.7 8.8-18 8.8C19 53.4 9 43.4 9 31.1 9 20.5 16.4 11.7 26.3 9.4"
        fill="#fff8e8"
        stroke="#8d6ca6"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.86"
      />
      <path
        d="M21 38c3.6-1 8.5-1.2 12.6-.3 4.8 1 8.6-1.4 9.2-5.4.5-3.4-1.7-6.6-4.7-7.7-1.7-.6-3.1-1.9-3.2-3.7 0-1.9 1.6-3.4 3.4-3.1 1.4.2 2.4 1.3 2.5 2.5"
        fill="#fffdfa"
        stroke="#4f3d68"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19.5 38.2c2.2 5.2 7.5 8.1 13.7 8.1 6.7 0 12.3-3.4 13.7-9.1-3.2 2.4-7.6 3.2-12.5 2.1-4.8-1-10.4-.6-14.9-1.1Z"
        fill="#ffe8f1"
        stroke="#4f3d68"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path d="M40.7 19.6 44 20.8l-3 1.4" fill="#f3a281" stroke="#4f3d68" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M47 16l1 2.8 2.8 1-2.8 1-1 2.8-1-2.8-2.8-1 2.8-1Z" fill="#fff7d6" stroke="#c98a32" strokeWidth="0.9" />
    </svg>
  );
}

export function BotanicalDivider({ color = '#c988b0' }: { color?: string }) {
  return (
    <svg viewBox="0 0 220 22" fill="none" className="w-40 h-5 mx-auto my-2 opacity-80" aria-hidden="true">
      <path d="M12 11c26-1 54-1 74 0M134 11c20-1 48-1 74 0" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
      <path d="M98 11c4-6 8-6 12 0-4 6-8 6-12 0Z" fill="#ffe2ef" stroke={color} strokeWidth="1.2" />
      <path d="M110 11c4-6 8-6 12 0-4 6-8 6-12 0Z" fill="#efe3ff" stroke={color} strokeWidth="1.2" />
      <circle cx="110" cy="11" r="2.6" fill="#fff4c4" stroke={color} strokeWidth="1" />
    </svg>
  );
}

export function RealmVignette({ id }: { id: RealmDef['id'] }) {
  const skyGradId = `rv-sky-${id}`;
  const palettes: Record<RealmDef['id'], [string, string, string]> = {
    'lily-trail': ['#2c3c63', '#5c5f82', '#d2aebc'],
    'swan-lake': ['#342f61', '#65578f', '#cfaabf'],
    'wisteria-lagoon': ['#234461', '#48768c', '#a2c9cc'],
    'koi-bridge': ['#2e3d52', '#5b6173', '#cfaea2'],
    'lotus-sanctum': ['#352b5e', '#655291', '#cfaece'],
  };
  const [c1, c2, c3] = palettes[id];

  return (
    <svg
      viewBox="0 0 360 148"
      fill="none"
      className="w-full h-36 rounded-2xl border border-[rgba(70,56,96,0.22)] overflow-hidden"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={skyGradId} x1="0" y1="0" x2="0" y2="148" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={c1} />
          <stop offset="56%" stopColor={c2} />
          <stop offset="100%" stopColor={c3} />
        </linearGradient>
      </defs>
      <rect width="360" height="148" fill={`url(#${skyGradId})`} />

      {/* Soft painted moon & aurora wisps */}
      <circle cx="282" cy="40" r="19" fill="#fff3dc" opacity="0.92" />
      <circle cx="282" cy="40" r="27" fill="#fff0dc" opacity="0.22" />
      <path d="M-10 54c55-20 120 18 188-4s128-24 192 8" stroke="#ffffff" strokeWidth="5" strokeOpacity="0.14" strokeLinecap="round" />

      {/* Deep jade reflective water horizon */}
      <path d="M0 98c72-6 144 6 216-2s112-2 144 4v48H0V98Z" fill="#21403b" opacity="0.82" />
      <path d="M0 108c68 4 140-4 210 2s110-4 150 0" stroke="#e8e2de" strokeWidth="1.2" strokeOpacity="0.45" />

      {id === 'lily-trail' && (
        <>
          <path d="M126 148c10-20 38-34 54-50" stroke="#fff5ee" strokeWidth="18" strokeLinecap="round" opacity="0.62" />
          <ellipse cx="148" cy="134" rx="22" ry="7" fill="#f2e4e4" stroke="#6c5478" strokeWidth="1.3" />
          <ellipse cx="176" cy="118" rx="18" ry="6" fill="#f8ede8" stroke="#6c5478" strokeWidth="1.3" />
          <ellipse cx="196" cy="105" rx="13" ry="4.5" fill="#fff4ee" stroke="#6c5478" strokeWidth="1.2" />
          {/* Stone lantern */}
          <path d="M78 112h22M89 112V82M76 82h26l-13-12-13 12Z" fill="#f2e7e7" stroke="#5d466d" strokeWidth="1.5" strokeLinejoin="round" />
          <rect x="83" y="83" width="12" height="10" rx="2" fill="#ffe8a8" stroke="#5d466d" strokeWidth="1.2" />
          {/* Sakura branch */}
          <path d="M0 24c48 4 82 20 112 36" stroke="#7d5a6a" strokeWidth="4" strokeLinecap="round" />
          <circle cx="44" cy="22" r="14" fill="#ffc9df" opacity="0.9" />
          <circle cx="74" cy="30" r="17" fill="#ffd8e8" opacity="0.92" />
          <circle cx="102" cy="46" r="12" fill="#ffc2da" opacity="0.88" />
          {/* Lily blooms */}
          <circle cx="242" cy="122" r="10" fill="#82c4a6" stroke="#477a66" strokeWidth="1.2" />
          <path d="M235 120c2-7 12-7 14 0-3 4-11 4-14 0Z" fill="#ffd0e4" stroke="#7b4a68" strokeWidth="1.1" />
        </>
      )}

      {id === 'swan-lake' && (
        <>
          {/* Moon pavilion */}
          <path d="M226 102h68M236 102V74M284 102V74" stroke="#7d5c6c" strokeWidth="2.4" />
          <rect x="246" y="76" width="28" height="26" fill="#ffebd1" stroke="#6c5070" strokeWidth="1.3" />
          <path d="M214 76c26-14 66-14 92 0l-14-14h-64l-14 14Z" fill="#a78fd0" stroke="#594575" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M232 62c18-12 38-12 56 0l-28-18-28 18Z" fill="#b9a4de" stroke="#594575" strokeWidth="1.4" strokeLinejoin="round" />
          {/* Gliding swan */}
          <path d="M98 118c12-1 28-1 38 1 9 1 16-3 17-10 1-7-4-12-11-14-4-1-6-5-5-9 1-4 5-6 9-4" fill="#fffdf9" stroke="#5a456e" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M96 118c5 10 17 15 31 15 15 0 26-7 28-17-9 4-19 5-31 3-10-1-20-1-28-1Z" fill="#ffe9f2" stroke="#5a456e" strokeWidth="1.5" />
          <circle cx="176" cy="128" r="10" fill="#82c4a6" stroke="#477a66" strokeWidth="1.1" />
          <path d="M168 126c3-8 13-8 16 0-4 4-12 4-16 0Z" fill="#ffc6de" stroke="#7c4767" strokeWidth="1.1" />
        </>
      )}

      {id === 'wisteria-lagoon' && (
        <>
          {/* Waterfall */}
          <rect x="64" y="42" width="46" height="68" rx="6" fill="#ccf6fa" opacity="0.78" />
          <path d="M74 44v62M88 44v62M100 44v62" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" opacity="0.78" />
          <ellipse cx="87" cy="110" rx="34" ry="8" fill="#ffffff" opacity="0.65" />
          {/* Wisteria curtains */}
          {[14, 34, 54, 126, 150, 174].map((x, i) => (
            <g key={x}>
              <path d={`M${x} 0c${i % 2 ? 4 : -4} 22 ${i % 2 ? -3 : 3} 42 0 ${54 + (i % 3) * 14}`} stroke="#9882c9" strokeWidth="2" opacity="0.65" />
              <circle cx={x} cy={22 + (i % 2) * 8} r="7" fill="#d9c2ff" opacity="0.9" />
              <circle cx={x} cy={40 + (i % 3) * 6} r="6" fill="#ecd9ff" opacity="0.9" />
              <circle cx={x} cy={56 + (i % 2) * 10} r="4.5" fill="#f7ebff" opacity="0.92" />
            </g>
          ))}
          {/* Hovering crystal */}
          <path d="M236 62l12 20-12 20-12-20 12-20Z" fill="#c2f8ff" stroke="#4c8c9c" strokeWidth="1.4" />
          <path d="M236 62v40" stroke="#ffffff" strokeWidth="1.3" opacity="0.8" />
        </>
      )}

      {id === 'koi-bridge' && (
        <>
          {/* Arched cedar bridge */}
          <path d="M56 112c56-48 168-48 224 0" stroke="#d97d7a" strokeWidth="8" strokeLinecap="round" />
          <path d="M56 102c56-46 168-46 224 0" stroke="#f6c7b8" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M84 94v12M128 80v12M168 76v12M208 80v12M252 94v12" stroke="#8a4b52" strokeWidth="2" />
          {/* Koi silhouettes */}
          <path d="M120 126c10-6 26-5 34 1-8 6-24 7-34-1Z" fill="#f7a082" stroke="#82463d" strokeWidth="1.2" />
          <path d="M196 132c8-5 22-4 28 1-7 5-20 6-28-1Z" fill="#fff2e6" stroke="#82463d" strokeWidth="1.2" />
          <circle cx="214" cy="131" r="2.5" fill="#f28da8" />
          {/* Bamboo stems */}
          <path d="M316 128V20M328 128V36M340 128V12" stroke="#6aa98e" strokeWidth="3.5" strokeLinecap="round" />
        </>
      )}

      {id === 'lotus-sanctum' && (
        <>
          {/* Giant celestial lotus */}
          <ellipse cx="180" cy="112" rx="68" ry="12" fill="#f5eafc" stroke="#7d64a6" strokeWidth="1.4" />
          <path d="M180 62c18 16 18 36 0 48-18-12-18-32 0-48Z" fill="#ffe2f2" stroke="#7b5280" strokeWidth="1.3" />
          <path d="M180 110c-28-4-44-18-48-34 20 4 36 14 48 34Z" fill="#ffc9e3" stroke="#7b5280" strokeWidth="1.3" />
          <path d="M180 110c28-4 44-18 48-34-20 4-36 14-48 34Z" fill="#ffc9e3" stroke="#7b5280" strokeWidth="1.3" />
          <path d="M180 110c-38 2-58-6-66-18 22-4 46 2 66 18Z" fill="#e8c8ff" stroke="#7b5280" strokeWidth="1.3" />
          <path d="M180 110c38 2 58-6 66-18-22-4-46 2-66 18Z" fill="#e8c8ff" stroke="#7b5280" strokeWidth="1.3" />
          <circle cx="180" cy="96" r="7" fill="#fff3b5" stroke="#c9953c" strokeWidth="1.2" />
          {/* Obelisks */}
          <path d="M96 106l8-32 8 32H96Z" fill="#e9d2ff" stroke="#6c5296" strokeWidth="1.3" />
          <path d="M248 106l8-32 8 32h-16Z" fill="#d0f5ff" stroke="#538699" strokeWidth="1.3" />
        </>
      )}

      {/* Hand-drawn floating sparkles */}
      <path d="M46 58l1.6 4.4 4.4 1.6-4.4 1.6L46 72l-1.6-4.4-4.4-1.6 4.4-1.6L46 58Z" fill="#fffef2" opacity="0.9" />
      <path d="M214 34l1.2 3.2 3.2 1.2-3.2 1.2-1.2 3.2-1.2-3.2-3.2-1.2 3.2-1.2L214 34Z" fill="#fffef2" opacity="0.86" />
    </svg>
  );
}

export function AvatarIllustration({
  config,
  className = 'w-44 h-44',
}: {
  config: AvatarConfig;
  className?: string;
}) {
  const pal = getPaletteById(config.palette);
  const trailDots =
    config.trail === 'petals'
      ? ['#ffc1da', '#ffe0ec', '#f6a6c7']
      : config.trail === 'fireflies'
        ? ['#a7f7dc', '#e2ffcf', '#8ce8dc']
        : config.trail === 'rainbow'
          ? ['#ffc2e2', '#c8f0ff', '#fff0b3', '#e0c7ff']
          : ['#ffe4a6', '#fff6d6', '#f7c58a'];

  return (
    <svg viewBox="0 0 180 180" fill="none" className={className} aria-label="Custom spirit avatar illustration">
      <defs>
        <radialGradient id={`av-halo-${pal.id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={pal.glow} stopOpacity="0.92" />
          <stop offset="68%" stopColor={pal.accent} stopOpacity="0.22" />
          <stop offset="100%" stopColor={pal.accent} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft painted backdrop halo */}
      <circle cx="90" cy="94" r="76" fill={`url(#av-halo-${pal.id})`} />

      {/* Trail sparkles */}
      {trailDots.map((c, i) => {
        const coords = [
          [32, 128],
          [148, 122],
          [44, 52],
          [138, 56],
        ][i];
        return (
          <g key={i}>
            <circle cx={coords[0]} cy={coords[1]} r={i % 2 === 0 ? 5.5 : 4} fill={c} opacity="0.9" />
            <path
              d={`M${coords[0]} ${coords[1] - 9}v18M${coords[0] - 9} ${coords[1]}h18`}
              stroke={c}
              strokeWidth="1.2"
              strokeLinecap="round"
              opacity="0.7"
            />
          </g>
        );
      })}

      {/* Wings behind body */}
      {config.wings === 'petal' && (
        <g stroke={pal.ink} strokeWidth="2.2" strokeLinejoin="round">
          <path d="M62 96C34 80 22 98 30 116c10 18 32 10 38-6" fill={pal.accent} />
          <path d="M118 96c28-16 40 2 32 20-10 18-32 10-38-6" fill={pal.accent} />
        </g>
      )}
      {config.wings === 'swan' && (
        <g stroke={pal.ink} strokeWidth="2.2" strokeLinejoin="round">
          <path d="M64 96C26 68 14 82 22 104c6 16 14 22 22 18 6 10 18 8 24-10" fill={pal.body} />
          <path d="M116 96c38-28 50-14 42 8-6 16-14 22-22 18-6 10-18 8-24-10" fill={pal.body} />
        </g>
      )}
      {config.wings === 'butterfly' && (
        <g stroke={pal.ink} strokeWidth="2" strokeLinejoin="round">
          <ellipse cx="44" cy="86" rx="26" ry="20" transform="rotate(-18 44 86)" fill={pal.accent} opacity="0.88" />
          <ellipse cx="48" cy="116" rx="18" ry="13" transform="rotate(14 48 116)" fill={pal.glow} opacity="0.92" />
          <ellipse cx="136" cy="86" rx="26" ry="20" transform="rotate(18 136 86)" fill={pal.accent} opacity="0.88" />
          <ellipse cx="132" cy="116" rx="18" ry="13" transform="rotate(-14 132 116)" fill={pal.glow} opacity="0.92" />
        </g>
      )}
      {config.wings === 'dragonfly' && (
        <g stroke={pal.ink} strokeWidth="1.8">
          <ellipse cx="40" cy="84" rx="28" ry="8" transform="rotate(-12 40 84)" fill={pal.glow} opacity="0.72" />
          <ellipse cx="46" cy="100" rx="24" ry="7" transform="rotate(10 46 100)" fill={pal.accent} opacity="0.58" />
          <ellipse cx="140" cy="84" rx="28" ry="8" transform="rotate(12 140 84)" fill={pal.glow} opacity="0.72" />
          <ellipse cx="134" cy="100" rx="24" ry="7" transform="rotate(-10 134 100)" fill={pal.accent} opacity="0.58" />
        </g>
      )}
      {config.wings === 'ribbon' && (
        <g fill="none" strokeLinecap="round">
          <path d="M62 96C26 70 20 128 48 138" stroke={pal.accent} strokeWidth="9" />
          <path d="M62 96C26 70 20 128 48 138" stroke={pal.ink} strokeWidth="1.6" />
          <path d="M118 96c36-26 42 32 14 42" stroke={pal.accent} strokeWidth="9" />
          <path d="M118 96c36-26 42 32 14 42" stroke={pal.ink} strokeWidth="1.6" />
        </g>
      )}

      {/* Companion form ears / tails / fins */}
      {config.form === 'bunny' && (
        <g stroke={pal.ink} strokeWidth="2.3">
          <ellipse cx="72" cy="44" rx="10" ry="26" transform="rotate(-14 72 44)" fill={pal.accent} />
          <ellipse cx="108" cy="44" rx="10" ry="26" transform="rotate(14 108 44)" fill={pal.accent} />
        </g>
      )}
      {config.form === 'fox' && (
        <g stroke={pal.ink} strokeWidth="2.3" strokeLinejoin="round">
          <path d="M62 66L54 36l24 18Z" fill={pal.accent} />
          <path d="M118 66l8-30-24 18Z" fill={pal.accent} />
          <path d="M116 128c22 4 30-16 24-28-10 8-18 12-26 14" fill={pal.accent} />
        </g>
      )}
      {config.form === 'moth' && (
        <g stroke={pal.ink} strokeWidth="2" strokeLinecap="round">
          <path d="M74 56c-6-18-16-22-22-18" fill="none" />
          <path d="M106 56c6-18 16-22 22-18" fill="none" />
        </g>
      )}
      {config.form === 'koi' && (
        <g stroke={pal.ink} strokeWidth="2.2" strokeLinejoin="round">
          <path d="M90 138c-16 12-24 20-10 22 6 0 10-8 10-12 0 4 4 12 10 12 14-2 6-10-10-22Z" fill={pal.accent} />
        </g>
      )}
      {config.form === 'crane' && (
        <g stroke={pal.ink} strokeWidth="2.2" strokeLinejoin="round">
          <path d="M90 50l6 10h-12l6-10Z" fill={pal.accent} />
        </g>
      )}

      {/* Main soft pear body */}
      <ellipse cx="90" cy="116" rx="34" ry="30" fill={pal.body} stroke={pal.ink} strokeWidth="2.4" />
      <ellipse cx="90" cy="120" rx="22" ry="18" fill="#ffffff" opacity="0.55" />

      {/* Head */}
      <circle cx="90" cy="78" r="28" fill={pal.body} stroke={pal.ink} strokeWidth="2.4" />

      {/* Expressive eyes + rosy cheeks */}
      <circle cx="79" cy="78" r="4.2" fill="#2d2542" />
      <circle cx="101" cy="78" r="4.2" fill="#2d2542" />
      <circle cx="80.6" cy="76.4" r="1.5" fill="#ffffff" />
      <circle cx="102.6" cy="76.4" r="1.5" fill="#ffffff" />
      <ellipse cx="70" cy="86" rx="5.5" ry="3.2" fill="#ffa8c2" opacity="0.7" />
      <ellipse cx="110" cy="86" rx="5.5" ry="3.2" fill="#ffa8c2" opacity="0.7" />

      {config.form === 'swanling' || config.form === 'crane' ? (
        <path d="M84 84c3 6 9 6 12 0-3-2-9-2-12 0Z" fill="#f5aa84" stroke={pal.ink} strokeWidth="1.6" strokeLinejoin="round" />
      ) : (
        <path d="M86 85c2 3 6 3 8 0" stroke={pal.ink} strokeWidth="2" strokeLinecap="round" />
      )}

      {/* Crown / Headwear */}
      {config.crown === 'lotus' && (
        <g stroke={pal.ink} strokeWidth="1.8" strokeLinejoin="round">
          <path d="M90 36c6 8 6 14 0 18-6-4-6-10 0-18Z" fill="#ffb8d4" />
          <path d="M90 54c-10-1-15-6-16-12 7 1 12 5 16 12Z" fill="#ffd6e8" />
          <path d="M90 54c10-1 15-6 16-12-7 1-12 5-16 12Z" fill="#ffd6e8" />
        </g>
      )}
      {config.crown === 'sakura' && (
        <g>
          <path d="M68 58c14-10 30-10 44 0" stroke="#78a688" strokeWidth="3" strokeLinecap="round" />
          {[72, 90, 108].map((x) => (
            <circle key={x} cx={x} cy={x === 90 ? 50 : 54} r="6.5" fill="#ffc6dc" stroke={pal.ink} strokeWidth="1.3" />
          ))}
        </g>
      )}
      {config.crown === 'crescent' && (
        <path
          d="M95 26c-8 1-14 7-14 15s6 14 14 15c-11 2-20-6-20-15s9-17 20-15Z"
          fill="#ffe69e"
          stroke="#9c6c22"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      )}
      {config.crown === 'halo' && (
        <ellipse cx="90" cy="40" rx="22" ry="6" fill="none" stroke="#f0be59" strokeWidth="4.2" />
      )}
    </svg>
  );
}

export function RewardStamp({
  accent,
  unlocked,
  className = 'w-14 h-14',
}: {
  accent: string;
  unlocked: boolean;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <circle
        cx="32"
        cy="32"
        r="27"
        fill={unlocked ? accent : '#e9e2ee'}
        fillOpacity={unlocked ? 0.24 : 0.72}
        stroke={unlocked ? accent : '#a89cb8'}
        strokeWidth="2"
        strokeDasharray={unlocked ? undefined : '4 4'}
      />
      <circle
        cx="32"
        cy="32"
        r="21"
        fill={unlocked ? '#fffdf8' : '#f4eff7'}
        stroke={unlocked ? accent : '#b9aec7'}
        strokeWidth="1.3"
      />
      {unlocked ? (
        <path
          d="M32 16l4 10.5L47 28l-8.5 7 2.8 11L32 40l-9.3 6 2.8-11L17 28l11-1.5L32 16Z"
          fill={accent}
          fillOpacity="0.85"
          stroke="#59436b"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      ) : (
        <g stroke="#8e82a0" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="23" y="30" width="18" height="14" rx="3" fill="#ebe4f0" />
          <path d="M27 30v-4a5 5 0 0 1 10 0v4" />
        </g>
      )}
    </svg>
  );
}
