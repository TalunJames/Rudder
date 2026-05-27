import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Entity, ToolOption, ToolKind } from '../../utils/types';
import { computeMeasureRecommendation } from '../../data/kioskData';
import { KioskHeader, PrimaryButton, Icon, fmt } from '../shared/Brand';
import WinOddsDial from './WinOddsDial';

const TYPE_LABELS: Record<string, string> = {
  school: 'School District',
  city: 'Municipality',
  county: 'County Government',
  special: 'Special District',
  college: 'Community College District',
};

// --- per-kind presentation helpers (engine returns numbers; UI formats) ---
function headlineAmount(kind: ToolKind, amount: number): string {
  if (kind === 'bond') return fmt.bondLabel(Math.round(amount / 1e6) * 1e6);
  if (kind === 'parcel') return `$${Math.round(amount).toLocaleString()}`;
  return `+${amount.toFixed(2)}%`;
}
function headlineUnit(kind: ToolKind): string {
  if (kind === 'bond') return 'GO authorization';
  if (kind === 'parcel') return 'per parcel / year';
  return 'sales tax';
}
function householdLabel(kind: ToolKind, cost: number | null): string {
  if (cost == null) return '—';
  const n = Math.round(cost).toLocaleString();
  return kind === 'sales' ? `≈$${n}` : `$${n}`;
}
function impactUnit(kind: ToolKind): string {
  if (kind === 'bond') return 'per year on a median home';
  if (kind === 'parcel') return 'per parcel, per year';
  return 'per year, typical household';
}

function SupportBar({ support, threshold }: { support: number; threshold: number }) {
  const clears = support >= threshold;
  return (
    <div className="support-bar">
      <div className="support-bar-track">
        <div className="support-bar-fill" style={{ width: `${Math.min(support, 100)}%` }} />
        <div className="support-bar-thr" style={{ left: `${Math.min(threshold, 100)}%` }} />
      </div>
      <div className={'support-bar-tag' + (clears ? ' clears' : '')}>
        {support}% vs {threshold % 1 === 0 ? threshold : threshold.toFixed(0)}% needed
      </div>
    </div>
  );
}

// Reveal-on-tap: "Compare all three revenue tools"
function PathPanel({ options, bestKey }: { options: ToolOption[]; bestKey: string }) {
  return (
    <div className="path-list">
      {options.map((o) => (
        <div key={o.key} className={'path-row' + (o.key === bestKey ? ' is-best' : '')}>
          <div className="path-row-odds">
            <span className="path-row-odds-num">{o.odds}</span>
            <span className="path-row-odds-pct">%</span>
          </div>
          <div className="path-row-main">
            <div className="path-row-tool">
              {o.label}
              {o.key === bestKey && <span className="path-row-badge">Recommended</span>}
            </div>
            <div className="path-row-amount">
              {headlineAmount(o.kind, o.amount)} <span>{headlineUnit(o.kind)}</span>
            </div>
          </div>
          <SupportBar support={o.modeledSupport} threshold={o.threshold} />
        </div>
      ))}
    </div>
  );
}

// Reveal-on-tap: tax-impact slider over the vetted band
function CostPanel({ tool }: { tool: ToolOption }) {
  const lo = tool.stops[0].amount;
  const hi = tool.stops[tool.stops.length - 1].amount;
  const anchor = tool.stops[tool.recommendedStop];
  const [t, setT] = useState(() => (hi > lo ? Math.round(((anchor.amount - lo) / (hi - lo)) * 1000) : 500));

  const amount = lo + (t / 1000) * (hi - lo);
  const ratio = anchor.amount ? amount / anchor.amount : 1;
  const household = anchor.annualHouseholdCost != null ? anchor.annualHouseholdCost * ratio : null;
  const revenue = anchor.annualRevenue != null ? anchor.annualRevenue * ratio : null;

  return (
    <div className="cost-panel">
      <div className="cost-figure">
        <div className="cost-figure-num">{householdLabel(tool.kind, household)}</div>
        <div className="cost-figure-unit">{impactUnit(tool.kind)}</div>
      </div>

      <div className="cost-slider">
        <input
          type="range"
          min={0}
          max={1000}
          step={1}
          value={t}
          onChange={(e) => setT(Number(e.target.value))}
          aria-label="Adjust the ask"
        />
        <div className="cost-slider-ticks">
          {tool.stops.map((s) => (
            <span key={s.key}>{s.label}</span>
          ))}
        </div>
      </div>

      <div className="cost-readout">
        <div className="cost-readout-cell">
          <div className="cost-readout-label">The ask</div>
          <div className="cost-readout-val">
            {headlineAmount(tool.kind, amount)} <span>{headlineUnit(tool.kind)}</span>
          </div>
        </div>
        <div className="cost-readout-cell">
          <div className="cost-readout-label">{tool.kind === 'bond' ? 'Modeled support' : 'Raises per year'}</div>
          <div className="cost-readout-val">
            {tool.kind === 'bond' ? `${tool.modeledSupport}%` : revenue != null ? fmt.money(revenue) : '—'}
          </div>
        </div>
      </div>
    </div>
  );
}

function RevealSection({
  open,
  onToggle,
  kicker,
  title,
  children,
}: {
  open: boolean;
  onToggle: () => void;
  kicker: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className={'reveal' + (open ? ' is-open' : '')}>
      <button className="reveal-head" onClick={onToggle}>
        <div className="reveal-head-text">
          <div className="reveal-kicker">{kicker}</div>
          <div className="reveal-title">{title}</div>
        </div>
        <span className={'reveal-chevron' + (open ? ' is-open' : '')}>
          <Icon name="arrow" size={26} />
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            className="reveal-body"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="reveal-body-inner">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function DashboardScreen({
  entity,
  onContinue,
  onBack,
}: {
  entity: Entity;
  onContinue: () => void;
  onBack: () => void;
}) {
  const reco = useMemo(() => computeMeasureRecommendation(entity), [entity]);
  const [openPanel, setOpenPanel] = useState<'path' | 'cost' | null>(null);

  if (!reco) {
    return (
      <motion.div className="screen reco-screen" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <KioskHeader onBack={onBack} step={3} />
        <div className="reco-empty">No revenue measure is modeled for this jurisdiction yet.</div>
      </motion.div>
    );
  }

  const best = reco.best;
  const typeLabel = TYPE_LABELS[entity.type] || 'Jurisdiction';
  const toggle = (p: 'path' | 'cost') => setOpenPanel((cur) => (cur === p ? null : p));

  return (
    <motion.div
      className="screen result-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      <KioskHeader onBack={onBack} step={3} />

      <div className="result-body">
        <div className="result-id">
          <div className="result-id-eyebrow">
            {typeLabel}
            {entity.state ? ` · ${entity.state}` : ''}
          </div>
          <h2 className="result-id-name">{entity.name}</h2>
          <div className="result-id-meta">
            {entity.county && <span>{entity.county}</span>}
            {entity.nextElection && (
              <span>
                Next election <strong>{entity.nextElection}</strong>
              </span>
            )}
          </div>
        </div>

        <div className="result-hero">
          <WinOddsDial odds={best.odds} level={best.oddsLevel} />
          <div className="result-hero-copy">
            <div className="result-hero-eyebrow">Strongest path to a win</div>
            <div className="result-hero-tool">{best.label}</div>
            <div className="result-hero-amount">
              {headlineAmount(best.kind, best.amount)}
              <span className="result-hero-amount-unit">{headlineUnit(best.kind)}</span>
            </div>
            <div className="result-hero-sub">
              {best.modeledSupport}% modeled support · {best.thresholdShort} needed
            </div>
            <PrimaryButton large signal onClick={onContinue}>
              See how Fog Signal wins this
            </PrimaryButton>
          </div>
        </div>

        <div className="result-reveals">
          <RevealSection
            open={openPanel === 'path'}
            onToggle={() => toggle('path')}
            kicker="Compare all three revenue tools"
            title="Why this is your strongest path"
          >
            <PathPanel options={reco.options} bestKey={best.key} />
          </RevealSection>

          <RevealSection
            open={openPanel === 'cost'}
            onToggle={() => toggle('cost')}
            kicker="Tax impact on a typical household"
            title="What it asks of voters"
          >
            <CostPanel tool={best} />
          </RevealSection>
        </div>
      </div>
    </motion.div>
  );
}
