import { useEffect, useRef, useState } from 'react';
import type { OddsLevel } from '../../utils/types';

// Animated win-odds gauge: a ring that sweeps from 0 to `odds` on mount, with
// the count-up number in the center. The result-screen hero.
export default function WinOddsDial({
  odds,
  level,
  size = 250,
}: {
  odds: number;
  level: OddsLevel;
  size?: number;
}) {
  const [shown, setShown] = useState(0);
  const rafRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const start = performance.now();
    const dur = 1200;
    const tick = (t: number) => {
      const p = Math.min((t - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setShown(Math.round(eased * odds));
      if (p < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [odds]);

  const stroke = 24;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - shown / 100);

  return (
    <div className={'odds-dial odds-dial-' + level.toLowerCase()} style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--odds-track)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--odds-arc)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="odds-dial-center">
        <div className="odds-dial-num">
          {shown}
          <span className="odds-dial-pct">%</span>
        </div>
        <div className="odds-dial-cap">odds to pass</div>
        <div className="odds-dial-level">{level} confidence</div>
      </div>
    </div>
  );
}
