import type { ReactNode, CSSProperties } from 'react';

// ---------- Icons (inline SVG line set, optical 64px) ----------
const ICONS: Record<string, ReactNode> = {
  city: (
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 56h48" />
      <rect x="12" y="28" width="14" height="28" />
      <rect x="28" y="16" width="14" height="40" />
      <rect x="44" y="36" width="12" height="20" />
      <path d="M16 34h2M16 40h2M16 46h2M32 22h2M32 28h2M32 34h2M32 40h2M32 46h2M48 42h2M48 48h2" />
      <path d="M35 16V8" />
    </svg>
  ),
  school: (
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 28L32 14l28 14" />
      <path d="M10 32v20h44V32" />
      <path d="M28 52V38h8v14" />
      <path d="M32 14V8M28 8h8" />
    </svg>
  ),
  county: (
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 14l16-4 16 4 16-4v40l-16 4-16-4-16 4z" />
      <path d="M24 10v40M40 14v40" />
    </svg>
  ),
  special: (
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M32 6L10 16v14c0 14 10 24 22 28 12-4 22-14 22-28V16z" />
      <path d="M22 32l8 8 14-14" />
    </svg>
  ),
  college: (
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 24L32 12l28 12-28 12z" />
      <path d="M16 28v14c0 4 7 8 16 8s16-4 16-8V28" />
      <path d="M56 26v14" />
    </svg>
  ),
  search: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.3-4.3" />
    </svg>
  ),
  arrow: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 5l7 7-7 7" />
    </svg>
  ),
  back: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 12H5M11 19l-7-7 7-7" />
    </svg>
  ),
  home: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 11l9-7 9 7v9a2 2 0 0 1-2 2h-4v-6h-6v6H5a2 2 0 0 1-2-2z" />
    </svg>
  ),
  check: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12l5 5L20 7" />
    </svg>
  ),
  x: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  ),
  bksp: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 5H9L2 12l7 7h13a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1z" />
      <path d="M18 9l-6 6M12 9l6 6" />
    </svg>
  ),
  alert: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
      <path d="M12 9v4M12 17h.01" />
    </svg>
  ),
  clock: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  ),
};

export function Icon({ name, size = 24, style }: { name: string; size?: number; style?: CSSProperties }) {
  return (
    <span className="icon" style={{ width: size, height: size, display: 'inline-flex', ...style }}>
      {ICONS[name]}
    </span>
  );
}

// ---------- Logo / wordmark — abstract fog-signal beacon ----------
export function FogSignalMark({ size = 56, light = false }: { size?: number; light?: boolean }) {
  const stroke = light ? 'var(--paper)' : 'var(--ink)';
  const word = light ? 'var(--paper)' : 'var(--ink)';
  return (
    <span className="fs-mark" style={{ display: 'inline-flex', alignItems: 'center', gap: 14 }}>
      <svg width={size} height={size} viewBox="0 0 56 56" fill="none" aria-hidden="true">
        <circle cx="28" cy="28" r="26" stroke={stroke} strokeWidth="1.5" opacity="0.18" />
        <circle cx="28" cy="28" r="19" stroke={stroke} strokeWidth="1.5" opacity="0.28" />
        <circle cx="28" cy="28" r="12" stroke={stroke} strokeWidth="1.5" opacity="0.45" />
        <circle cx="28" cy="28" r="5" fill="var(--signal)" />
        <circle cx="28" cy="28" r="5" fill="var(--signal)" opacity="0.5">
          <animate attributeName="r" values="5;12;5" dur="3.4s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.5;0;0.5" dur="3.4s" repeatCount="indefinite" />
        </circle>
      </svg>
      <span className="fs-wordmark" style={{ color: word }}>
        <span style={{ display: 'block', fontFamily: 'Newsreader, serif', fontWeight: 500, fontSize: size * 0.42, lineHeight: 1, letterSpacing: '-0.01em' }}>Fog Signal</span>
        <span style={{ display: 'block', fontFamily: 'DM Sans, sans-serif', fontSize: size * 0.2, lineHeight: 1.4, letterSpacing: '0.18em', textTransform: 'uppercase', opacity: 0.7, marginTop: 4 }}>Strategies</span>
      </span>
    </span>
  );
}

// ---------- Buttons ----------
export function PrimaryButton({
  children, onClick, large, disabled, signal, style,
}: {
  children: ReactNode; onClick?: () => void; large?: boolean; disabled?: boolean; signal?: boolean; style?: CSSProperties;
}) {
  return (
    <button
      className={'btn-primary' + (large ? ' btn-large' : '') + (signal ? ' btn-signal' : '')}
      onClick={onClick}
      disabled={disabled}
      style={style}
    >
      <span>{children}</span>
      <Icon name="arrow" size={large ? 28 : 22} />
    </button>
  );
}

export function GhostButton({ children, onClick, icon, style }: { children: ReactNode; onClick?: () => void; icon?: string; style?: CSSProperties }) {
  return (
    <button className="btn-ghost" onClick={onClick} style={style}>
      {icon && <Icon name={icon} size={20} />}
      <span>{children}</span>
    </button>
  );
}

// ---------- Shared header — back, centered mark, step indicator / home ----------
export function KioskHeader({
  onBack, onHome, step,
}: {
  onBack?: () => void; onHome?: () => void; step?: number;
}) {
  return (
    <header className="k-header">
      <div className="k-header-left">
        {onBack && (
          <button className="k-iconbtn" onClick={onBack}>
            <Icon name="back" size={26} />
            <span>Back</span>
          </button>
        )}
      </div>
      <div className="k-header-center">
        <FogSignalMark size={44} />
      </div>
      <div className="k-header-right">
        {step != null && (
          <div className="k-stepper">
            {[1, 2, 3].map((n) => (
              <span key={n} className={'k-step' + (n <= step ? ' is-on' : '')} />
            ))}
          </div>
        )}
        {onHome && (
          <button className="k-iconbtn" onClick={onHome}>
            <Icon name="home" size={24} />
            <span>Start over</span>
          </button>
        )}
      </div>
    </header>
  );
}

// ---------- Number formatters ----------
export const fmt = {
  money: (n: number | null | undefined): string => {
    if (n == null) return '—';
    if (n >= 1e9) return '$' + (n / 1e9).toFixed(n >= 1e10 ? 1 : 2) + 'B';
    if (n >= 1e6) return '$' + (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + 'M';
    if (n >= 1e3) return '$' + (n / 1e3).toFixed(0) + 'K';
    return '$' + n.toLocaleString();
  },
  bondLabel: (n: number | null | undefined): string => {
    if (n == null) return '—';
    if (n >= 1e9) {
      const v = n / 1e9;
      const s = Number.isInteger(v) ? String(v) : v.toFixed(v >= 10 ? 1 : 2).replace(/\.?0+$/, '');
      return '$' + s + 'B';
    }
    return '$' + Math.round(n / 1e6) + 'M';
  },
};
