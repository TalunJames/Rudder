import { useState } from 'react';
import { motion } from 'framer-motion';
import type { EntityType } from '../../utils/types';
import type { KioskConfig } from '../../App';
import { ENTITY_TYPES } from '../../data/kioskData';
import { FogSignalMark } from '../shared/Brand';
import DataManager from './DataManager';

const TYPE_LABEL: Record<EntityType, string> = {
  city: 'Cities',
  school: 'School Districts',
  county: 'Counties',
  special: 'Special Districts',
  college: 'Community Colleges',
};

export default function AdminPanel({
  config,
  onUpdateConfig,
  onExit,
}: {
  config: KioskConfig;
  onUpdateConfig: (updates: Partial<KioskConfig>) => void;
  onExit: () => void;
}) {
  const [showName, setShowName] = useState(config.tradeShowName);

  const toggleType = (type: EntityType) => {
    const current = config.enabledEntityTypes;
    if (current.includes(type)) {
      if (current.length <= 1) return;
      onUpdateConfig({ enabledEntityTypes: current.filter((t) => t !== type) });
    } else {
      onUpdateConfig({ enabledEntityTypes: [...current, type] });
    }
  };

  return (
    <motion.div className="admin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="admin-header">
        <FogSignalMark size={44} light />
        <div style={{ flex: 1 }}>
          <h1>Admin Panel</h1>
          <p>Kiosk configuration &amp; trade-show setup</p>
        </div>
        <button className="btn-primary btn-signal" onClick={onExit}>
          <span>Return to kiosk</span>
        </button>
      </div>

      <div className="admin-body">
        {/* Trade show name */}
        <section className="admin-section">
          <h2>Trade show name</h2>
          <p className="admin-section-desc">Label applied to all leads captured during this show.</p>
          <div style={{ display: 'flex', gap: 14 }}>
            <input
              className="admin-input"
              type="text"
              value={showName}
              onChange={(e) => setShowName(e.target.value)}
              placeholder="e.g. TASB 2026, CSBA Annual Conference"
            />
            <button className="btn-primary" onClick={() => onUpdateConfig({ tradeShowName: showName })}>
              <span>Save</span>
            </button>
          </div>
        </section>

        {/* Entity type mode */}
        <section className="admin-section">
          <h2>Entity type mode</h2>
          <p className="admin-section-desc">
            Lock to a single type to skip the selection screen (e.g. at an education conference, lock to
            School Districts). Or choose which types attendees can pick from.
          </p>

          <label className="admin-label">Quick lock (skips type selection)</label>
          <div className="admin-chiprow">
            <button
              className={'admin-chip' + (config.lockedEntityType === null ? ' is-lock' : '')}
              onClick={() => onUpdateConfig({ lockedEntityType: null })}
            >
              No lock — show picker
            </button>
            {ENTITY_TYPES.map((t) => (
              <button
                key={t.id}
                className={'admin-chip' + (config.lockedEntityType === t.id ? ' is-lock' : '')}
                onClick={() => onUpdateConfig({ lockedEntityType: t.id })}
              >
                {TYPE_LABEL[t.id]}
              </button>
            ))}
          </div>

          {config.lockedEntityType ? (
            <p className="admin-note">
              Kiosk is locked to <strong>{TYPE_LABEL[config.lockedEntityType]}</strong>. Attendees go
              straight to search when they tap the attract screen.
            </p>
          ) : (
            <div style={{ marginTop: 22 }}>
              <label className="admin-label">Enabled types (when not locked)</label>
              <div className="admin-chiprow">
                {ENTITY_TYPES.map((t) => (
                  <button
                    key={t.id}
                    className={'admin-chip' + (config.enabledEntityTypes.includes(t.id) ? ' is-on' : '')}
                    onClick={() => toggleType(t.id)}
                  >
                    {config.enabledEntityTypes.includes(t.id) ? '✓ ' : ''}{TYPE_LABEL[t.id]}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        <DataManager />

        {/* Status */}
        <section className="admin-section">
          <h2>Kiosk status</h2>
          <p className="admin-section-desc">Current configuration summary.</p>
          <div className="admin-status-grid">
            <div className="admin-status-card">
              <div className="lbl">Trade show</div>
              <div className="val">{config.tradeShowName}</div>
            </div>
            <div className="admin-status-card">
              <div className="lbl">Entity mode</div>
              <div className="val">
                {config.lockedEntityType
                  ? `Locked: ${TYPE_LABEL[config.lockedEntityType]}`
                  : `Picker: ${config.enabledEntityTypes.length} types`}
              </div>
            </div>
            <div className="admin-status-card">
              <div className="lbl">Leads captured</div>
              <div className="val">0 (sync pending)</div>
            </div>
          </div>
        </section>
      </div>
    </motion.div>
  );
}
