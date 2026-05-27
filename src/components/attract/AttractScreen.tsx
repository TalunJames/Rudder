import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { EntityType } from '../../utils/types';
import { FogSignalMark, Icon } from '../shared/Brand';

// Audience-tailored attract copy. The kiosk pivots this based on the admin's
// trade-show setup (locked / single enabled entity type) — a school-board
// conference leads with bond-and-classroom language, a league-of-cities show
// leads with municipal language, etc. Falls back to a mixed-audience set.
// Voice: confident, warm, community-centered, win-oriented — never hype or fear.
type Hook = { a: string; em: string; b: string };
interface AudienceCopy {
  eyebrow: string;
  sub: string;
  headlines: Hook[];
}

const ATTRACT_COPY: Record<EntityType | 'general', AudienceCopy> = {
  general: {
    eyebrow: 'For cities, schools, counties & special districts',
    sub: 'Search any jurisdiction for its odds of passing — and the measure most likely to win.',
    headlines: [
      { a: 'Will your measure ', em: 'win', b: '?' },
      { a: 'Fund the community your neighbors ', em: 'deserve', b: '.' },
      { a: 'See your ', em: 'odds', b: ' before the ballot.' },
      { a: 'Find the measure that ', em: 'passes', b: '.' },
    ],
  },
  city: {
    eyebrow: 'For city & municipal leaders',
    sub: 'See the revenue measure your city can pass — and what it asks of the residents you serve.',
    headlines: [
      { a: 'Fund the city your residents ', em: 'want', b: '.' },
      { a: 'Will your measure ', em: 'win', b: ' this November?' },
      { a: 'Roads, parks, safety — ', em: 'funded', b: '.' },
      { a: 'See what your city can ', em: 'pass', b: '.' },
    ],
  },
  school: {
    eyebrow: 'For school district leaders',
    sub: 'See the bond your district can pass — sized to your community and its track record at the ballot box.',
    headlines: [
      { a: 'Build the schools your students ', em: 'deserve', b: '.' },
      { a: 'Will your school bond ', em: 'win', b: '?' },
      { a: 'New classrooms start with a ', em: 'yes', b: '.' },
      { a: 'See your bond’s ', em: 'odds', b: ' before you file.' },
    ],
  },
  county: {
    eyebrow: 'For county leaders',
    sub: 'See the measure your county can pass — sized to your residents and your record at the ballot box.',
    headlines: [
      { a: 'Fund the services your county ', em: 'counts on', b: '.' },
      { a: 'Will your county measure ', em: 'win', b: '?' },
      { a: 'See your odds before the ', em: 'ballot', b: '.' },
      { a: 'Know what your county can ', em: 'pass', b: '.' },
    ],
  },
  special: {
    eyebrow: 'For special district leaders',
    sub: 'See the measure your district can pass — sized to the community you serve.',
    headlines: [
      { a: 'Fund the services your community ', em: 'relies on', b: '.' },
      { a: 'Will your parcel tax ', em: 'win', b: '?' },
      { a: 'Protect what your neighbors value — ', em: 'funded', b: '.' },
      { a: 'See your measure’s ', em: 'odds', b: ' in seconds.' },
    ],
  },
  college: {
    eyebrow: 'For community college leaders',
    sub: 'See the bond your district can pass — sized to your students and its track record at the ballot box.',
    headlines: [
      { a: 'Build the campus students ', em: 'deserve', b: '.' },
      { a: 'Will your facilities bond ', em: 'win', b: '?' },
      { a: 'Modern campuses start with a ', em: 'yes', b: '.' },
      { a: 'See your bond’s ', em: 'odds', b: ' before you file.' },
    ],
  },
};

export default function AttractScreen({
  onStart,
  audienceType = null,
  tradeShowName,
  sessionCount = 0,
}: {
  onStart: () => void;
  audienceType?: EntityType | null;
  tradeShowName?: string;
  sessionCount?: number;
}) {
  const copy = ATTRACT_COPY[audienceType ?? 'general'] ?? ATTRACT_COPY.general;

  const [headlineIdx, setHeadlineIdx] = useState(0);
  useEffect(() => {
    setHeadlineIdx(0);
    const t = setInterval(() => setHeadlineIdx((i) => i + 1), 5200);
    return () => clearInterval(t);
  }, [audienceType]);
  const headline = copy.headlines[headlineIdx % copy.headlines.length];

  return (
    <motion.div
      className="screen attract"
      onClick={onStart}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Ambient dot grid */}
      <div className="attract-grid" aria-hidden="true">
        <svg width="100%" height="100%" preserveAspectRatio="none">
          <defs>
            <pattern id="dots" width="48" height="48" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="1" fill="currentColor" opacity="0.18" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#dots)" />
        </svg>
      </div>

      {/* Concentric beacon rings */}
      <div className="attract-beacon" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="beacon-ring" style={{ animationDelay: `${i * 0.9}s` }} />
        ))}
        <div className="beacon-core" />
      </div>

      <header className="attract-header">
        <FogSignalMark size={64} />
        <div className="attract-meta">
          <span className="dot-live" /> {tradeShowName || 'Live data · 2026 cycle'}
        </div>
      </header>

      <div className="attract-body">
        <div className="attract-body-left">
          <div className="attract-eyebrow">{copy.eyebrow}</div>
          <div className="attract-headline-wrap">
            <AnimatePresence mode="wait">
              <motion.h1
                key={headlineIdx}
                className="attract-headline"
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -22 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                {headline.a}
                <em>{headline.em}</em>
                {headline.b}
              </motion.h1>
            </AnimatePresence>
          </div>
          <p className="attract-sub">{copy.sub}</p>
          {sessionCount > 0 && (
            <div className="attract-counter">
              <span className="dot-live" />
              {sessionCount} {sessionCount === 1 ? 'community has' : 'communities have'} explored today
            </div>
          )}
        </div>

        <div className="attract-body-right">
          <div className="tap-cta">
            <div className="tap-cta-ring" />
            <div className="tap-cta-ring tap-cta-ring-2" />
            <div className="tap-cta-ring tap-cta-ring-3" />
            <button className="tap-cta-button" onClick={(e) => { e.stopPropagation(); onStart(); }}>
              <span className="tap-cta-label">Tap to<br />begin</span>
              <Icon name="arrow" size={34} />
            </button>
          </div>
        </div>
      </div>

    </motion.div>
  );
}
