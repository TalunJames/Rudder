import { useMemo } from 'react';
import { motion } from 'framer-motion';
import type { EntityType } from '../../utils/types';
import { ENTITY_TYPES } from '../../data/kioskData';
import { useJurisdictions } from '../../data/JurisdictionsContext';
import { KioskHeader, Icon } from '../shared/Brand';

export default function SelectTypeScreen({
  enabledTypes,
  onSelect,
  onBack,
}: {
  enabledTypes?: EntityType[];
  onSelect: (type: EntityType) => void;
  onBack: () => void;
}) {
  const { entities } = useJurisdictions();
  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    entities.forEach((e) => { c[e.type] = (c[e.type] || 0) + 1; });
    return c;
  }, [entities]);

  const visible = enabledTypes
    ? ENTITY_TYPES.filter((t) => enabledTypes.includes(t.id))
    : ENTITY_TYPES;
  const cols = Math.min(visible.length, 5);

  return (
    <motion.div
      className="screen type-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
    >
      <KioskHeader onBack={onBack} step={1} />
      <div className="type-body">
        <div className="screen-intro">
          <div className="screen-eyebrow">Step 1 of 3</div>
          <h2 className="screen-title">What kind of <em>jurisdiction</em>?</h2>
          <p className="screen-sub">Pick the type of agency you're searching for.</p>
        </div>

        <div className="type-grid" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
          {visible.map((t) => (
            <button key={t.id} className="type-card" onClick={() => onSelect(t.id)}>
              <div className="type-icon"><Icon name={t.icon} size={72} /></div>
              <div className="type-card-body">
                <div className="type-label">{t.label}</div>
                <div className="type-sublabel">{t.sublabel}</div>
              </div>
              <div className="type-count">{counts[t.id] || 0} <span>in dataset</span></div>
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
