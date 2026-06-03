import { useCallback, useEffect, useRef, useState } from 'react';
import type { DatasetMeta, ImportResult, PreviewReport, ValidationReport } from '../../data/dataset/types';
import { BUNDLED_DATASET_ID } from '../../data/dataset/types';
import { dataService } from '../../data/DataService';
import { summarizePreview } from '../../data/calculators/batch';
import { getActiveDatasetId } from '../../data/cache/datasetStore';

function formatWhen(iso: string): string {
  if (iso.startsWith('1970')) return 'Shipped with app';
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

function ValidationList({ report }: { report: ValidationReport }) {
  const items = [...report.errors, ...report.warnings];
  if (!items.length) {
    return <p className="admin-note">No validation issues.</p>;
  }
  return (
    <ul className="admin-validation-list">
      {items.slice(0, 12).map((issue, i) => (
        <li key={`${issue.path}-${i}`} className={issue.severity === 'error' ? 'is-error' : 'is-warn'}>
          <span className="admin-validation-path">{issue.path}</span>
          {issue.message}
        </li>
      ))}
      {items.length > 12 && <li className="is-muted">…and {items.length - 12} more</li>}
    </ul>
  );
}

function PreviewTable({ preview }: { preview: PreviewReport }) {
  const rows = preview.entities.slice(0, 8);
  return (
    <div className="admin-preview-wrap">
      <p className="admin-note">{summarizePreview(preview)}</p>
      <table className="admin-preview-table">
        <thead>
          <tr>
            <th>Jurisdiction</th>
            <th>Type</th>
            <th>Best tool</th>
            <th>Win odds</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className={row.recommendation ? '' : 'is-muted'}>
              <td>{row.name}</td>
              <td>{row.type}</td>
              <td>{row.bestTool ?? '—'}</td>
              <td>{row.bestOdds != null ? `${row.bestOdds}%` : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {preview.entities.length > 8 && (
        <p className="admin-note">Showing 8 of {preview.entities.length} jurisdictions.</p>
      )}
    </div>
  );
}

export default function DataManager() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [datasets, setDatasets] = useState<DatasetMeta[]>([]);
  const [activeId, setActiveId] = useState(getActiveDatasetId);
  const [busy, setBusy] = useState(false);
  const [lastResult, setLastResult] = useState<ImportResult | null>(null);
  const [pasteText, setPasteText] = useState('');
  const [showPaste, setShowPaste] = useState(false);

  const refresh = useCallback(async () => {
    const list = await dataService.listDatasets();
    setDatasets(list);
    setActiveId(getActiveDatasetId());
  }, []);

  useEffect(() => {
    void refresh();
    return dataService.subscribe(() => void refresh());
  }, [refresh]);

  const handleImport = async (file: File) => {
    setBusy(true);
    setLastResult(null);
    try {
      const result = await dataService.importFromFile(file);
      setLastResult(result);
      if (result.ok) await refresh();
    } finally {
      setBusy(false);
    }
  };

  const handlePasteImport = async () => {
    if (!pasteText.trim()) return;
    setBusy(true);
    setLastResult(null);
    try {
      const result = await dataService.importFromText(pasteText);
      setLastResult(result);
      if (result.ok) {
        setPasteText('');
        setShowPaste(false);
        await refresh();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleActivate = async (id: string) => {
    setBusy(true);
    try {
      await dataService.activateDataset(id);
      await refresh();
    } finally {
      setBusy(false);
    }
  };

  const handleRemove = async (id: string) => {
    const meta = datasets.find((d) => d.id === id);
    if (!meta || !window.confirm(`Remove "${meta.name}" from this device?`)) return;
    setBusy(true);
    try {
      await dataService.removeDataset(id);
      await refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="admin-section">
      <h2>Data manager</h2>
      <p className="admin-section-desc">
        Upload a jurisdiction JSON file, validate it, preview win-odds calculations, and activate it for the kiosk.
        Datasets are stored on this device (IndexedDB) — no rebuild required between shows.
      </p>

      <div className="admin-status-grid" style={{ marginBottom: 20 }}>
        <div className="admin-status-card">
          <div className="lbl">Active dataset</div>
          <div className="val">{datasets.find((d) => d.id === activeId)?.name ?? 'Loading…'}</div>
        </div>
        <div className="admin-status-card">
          <div className="lbl">Jurisdictions loaded</div>
          <div className="val">{datasets.find((d) => d.id === activeId)?.entityCount ?? '—'}</div>
        </div>
        <div className="admin-status-card">
          <div className="lbl">Stored datasets</div>
          <div className="val">{datasets.length} on device</div>
        </div>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept=".json,application/json"
        className="admin-file-input"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleImport(file);
          e.target.value = '';
        }}
      />

      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 18 }}>
        <button className="btn-primary btn-signal" disabled={busy} onClick={() => fileRef.current?.click()}>
          <span>{busy ? 'Working…' : 'Upload JSON file'}</span>
        </button>
        <button className="btn-ghost" disabled={busy} onClick={() => setShowPaste((v) => !v)}>
          {showPaste ? 'Cancel paste' : 'Paste JSON'}
        </button>
        <button className="btn-ghost" disabled={busy} onClick={() => dataService.downloadExport()}>
          Export active dataset
        </button>
      </div>

      {showPaste && (
        <div className="admin-paste-box">
          <textarea
            className="admin-textarea"
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
            placeholder='Paste { "entities": [ ... ] } or a raw array'
            rows={8}
          />
          <button className="btn-primary" disabled={busy || !pasteText.trim()} onClick={() => void handlePasteImport()}>
            <span>Import pasted JSON</span>
          </button>
        </div>
      )}

      {lastResult && (
        <div className={'admin-import-result' + (lastResult.ok ? ' is-ok' : ' is-bad')}>
          <strong>{lastResult.ok ? 'Import succeeded' : 'Import failed'}</strong>
          {lastResult.error && <span> — {lastResult.error}</span>}
          <ValidationList report={lastResult.validation} />
          {lastResult.preview && <PreviewTable preview={lastResult.preview} />}
        </div>
      )}

      <label className="admin-label" style={{ marginTop: 24 }}>Available datasets</label>
      <div className="admin-dataset-list">
        {datasets.map((ds) => (
          <div key={ds.id} className={'admin-dataset-row' + (ds.id === activeId ? ' is-active' : '')}>
            <div className="admin-dataset-main">
              <div className="admin-dataset-name">
                {ds.name}
                {ds.id === activeId && <span className="admin-dataset-badge">Active</span>}
              </div>
              <div className="admin-dataset-meta">
                {ds.entityCount} jurisdictions · {ds.source} · {formatWhen(ds.importedAt)}
              </div>
            </div>
            <div className="admin-dataset-actions">
              {ds.id !== activeId && (
                <button className="btn-ghost" disabled={busy} onClick={() => void handleActivate(ds.id)}>
                  Activate
                </button>
              )}
              {ds.id !== BUNDLED_DATASET_ID && (
                <button className="btn-ghost" disabled={busy} onClick={() => void handleRemove(ds.id)}>
                  Remove
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <p className="admin-note" style={{ marginTop: 16 }}>
        Schema: each jurisdiction follows the <code>Entity</code> interface in <code>src/utils/types.ts</code>.
        Required fields: <code>id</code>, <code>name</code>, <code>type</code>, <code>state</code>,{' '}
        <code>current.recentMeasures</code>, and <code>potential</code> scenarios with <code>modeledSupport</code>.
      </p>
    </section>
  );
}
