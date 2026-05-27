import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import type { Entity, EntityType } from '../../utils/types';
import { ENTITY_TYPES, searchEntities } from '../../data/kioskData';
import { useJurisdictions } from '../../data/JurisdictionsContext';
import { KioskHeader, Icon } from '../shared/Brand';
import Keyboard from '../shared/Keyboard';

export default function SearchScreen({
  entityType,
  onSelect,
  onBack,
}: {
  entityType: EntityType;
  onSelect: (entity: Entity) => void;
  onBack: () => void;
}) {
  const [q, setQ] = useState('');
  const { entities, status, retry } = useJurisdictions();
  const typeLabel = ENTITY_TYPES.find((t) => t.id === entityType)?.label || '';
  const matches = useMemo(() => searchEntities(entities, q, entityType), [entities, q, entityType]);
  const peopleLabel = entityType === 'school' || entityType === 'college' ? 'students' : 'residents';

  return (
    <motion.div
      className="screen search-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
    >
      <KioskHeader onBack={onBack} step={2} />
      <div className="search-body">
        <div className="screen-intro">
          <div className="screen-eyebrow">Step 2 of 3 · {typeLabel}</div>
          <h2 className="screen-title">Find your <em>jurisdiction</em></h2>
        </div>

        <div className="search-grid">
          <div className="search-left">
            <div className="search-input">
              <Icon name="search" size={28} />
              <div className="search-input-text">
                {q || <span className="search-input-placeholder">Start typing&hellip;</span>}
                <span className="search-input-caret" />
              </div>
              {q && (
                <button className="search-clear" onClick={() => setQ('')}>
                  <Icon name="x" size={20} />
                </button>
              )}
            </div>

            <Keyboard
              value={q}
              onChange={setQ}
              onSubmit={() => matches.length && onSelect(matches[0])}
            />
          </div>

          <div className="search-right">
            <div className="results-list-header">
              {status === 'ready'
                ? `${matches.length} ${matches.length === 1 ? 'match' : 'matches'}`
                : status === 'loading'
                ? 'Loading dataset…'
                : 'Dataset unavailable'}
            </div>
            <div className="results-list">
              {status === 'loading' ? (
                <div className="results-empty">
                  <div style={{ fontSize: 40, marginBottom: 16, opacity: 0.5 }}>·</div>
                  Loading the jurisdiction dataset…
                </div>
              ) : status === 'error' ? (
                <div className="results-empty">
                  <div style={{ fontSize: 40, marginBottom: 16, opacity: 0.5 }}>—</div>
                  Couldn't load the dataset.
                  <button className="search-clear" style={{ position: 'static', marginTop: 16, padding: '10px 22px', width: 'auto', height: 'auto', borderRadius: 'var(--r-md)' }} onClick={retry}>
                    Retry
                  </button>
                </div>
              ) : matches.length === 0 ? (
                <div className="results-empty">
                  <div style={{ fontSize: 40, marginBottom: 16, opacity: 0.5 }}>—</div>
                  No matches. Clear and try again, or talk to a Fog Signal strategist.
                </div>
              ) : (
                matches.map((e) => (
                  <button key={e.id} className="result-row" onClick={() => onSelect(e)}>
                    <div className="result-row-main">
                      <div className="result-row-name">{e.name}</div>
                      <div className="result-row-meta">
                        {e.state}
                        {e.county ? ` · ${e.county}` : ''}
                        {e.population
                          ? ` · ${e.population >= 1e6 ? (e.population / 1e6).toFixed(1) + 'M' : e.population.toLocaleString()} ${peopleLabel}`
                          : ''}
                      </div>
                    </div>
                    <Icon name="arrow" size={26} />
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
