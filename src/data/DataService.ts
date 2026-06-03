import type { Entity } from '../utils/types';
import type {
  ActiveDataset,
  DatasetMeta,
  DatasetSource,
  ImportResult,
  PreviewReport,
} from './dataset/types';
import { BUNDLED_DATASET_ID } from './dataset/types';
import {
  adaptJsonFile,
  adaptJsonPayload,
  buildImportPreview,
  parseJsonDataset,
  type ParsedDataset,
} from './adapters/jsonAdapter';
import { enrichEntities } from './calculators/enrich';
import { buildPreviewReport } from './calculators/batch';
import {
  deleteDataset,
  getActiveDatasetId,
  listStoredDatasets,
  loadBundledEntities,
  loadDataset,
  saveDataset,
  setActiveDatasetId,
} from './cache/datasetStore';

type Listener = () => void;

function newDatasetId(): string {
  return `ds-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

class DataService {
  private listeners = new Set<Listener>();
  private cachedActive: ActiveDataset | null = null;

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    this.cachedActive = null;
    this.listeners.forEach((fn) => fn());
  }

  async getActiveDataset(): Promise<ActiveDataset> {
    if (this.cachedActive) return this.cachedActive;

    const activeId = getActiveDatasetId();
    if (activeId === BUNDLED_DATASET_ID) {
      const bundled = await loadBundledEntities();
      this.cachedActive = { meta: bundled.meta, entities: enrichEntities(bundled.entities) };
      return this.cachedActive;
    }

    const stored = await loadDataset(activeId);
    if (stored) {
      this.cachedActive = { meta: stored.meta, entities: enrichEntities(stored.entities) };
      return this.cachedActive;
    }

    setActiveDatasetId(BUNDLED_DATASET_ID);
    return this.getActiveDataset();
  }

  async listDatasets(): Promise<DatasetMeta[]> {
    const bundled = await loadBundledEntities();
    const stored = await listStoredDatasets();
    return [bundled.meta, ...stored.filter((s) => s.id !== BUNDLED_DATASET_ID)];
  }

  async activateDataset(id: string): Promise<void> {
    if (id !== BUNDLED_DATASET_ID) {
      const row = await loadDataset(id);
      if (!row) throw new Error('Dataset not found');
    }
    setActiveDatasetId(id);
    this.notify();
  }

  async importParsed(
    parsed: ParsedDataset,
    opts: { name: string; source: DatasetSource; show?: string; note?: string },
  ): Promise<ImportResult> {
    const preview = buildPreviewReport(parsed.entities);
    if (!parsed.validation.valid) {
      return { ok: false, validation: parsed.validation, preview, error: 'Validation failed' };
    }

    const meta: DatasetMeta = {
      id: newDatasetId(),
      name: opts.name,
      show: opts.show ?? parsed.envelope.show,
      note: opts.note ?? parsed.envelope.note,
      source: opts.source,
      importedAt: new Date().toISOString(),
      entityCount: parsed.entities.length,
    };

    await saveDataset(meta, parsed.entities);
    setActiveDatasetId(meta.id);
    this.notify();

    return { ok: true, datasetId: meta.id, meta, validation: parsed.validation, preview };
  }

  async importFromFile(file: File): Promise<ImportResult> {
    const adapted = await adaptJsonFile(file);
    if ('error' in adapted) {
      return {
        ok: false,
        validation: { valid: false, entityCount: 0, errors: [{ severity: 'error', path: 'file', message: adapted.error }], warnings: [] },
        error: adapted.error,
      };
    }
    return this.importParsed(adapted, { name: file.name.replace(/\.json$/i, ''), source: 'upload' });
  }

  async importFromText(text: string, name = 'Pasted dataset'): Promise<ImportResult> {
    const { data, parseError } = parseJsonDataset(text);
    if (parseError) {
      return {
        ok: false,
        validation: { valid: false, entityCount: 0, errors: [{ severity: 'error', path: 'json', message: parseError }], warnings: [] },
        error: parseError,
      };
    }
    const adapted = adaptJsonPayload(data);
    if ('error' in adapted) {
      return {
        ok: false,
        validation: { valid: false, entityCount: 0, errors: [{ severity: 'error', path: 'root', message: adapted.error }], warnings: [] },
        error: adapted.error,
      };
    }
    return this.importParsed(adapted, { name, source: 'paste' });
  }

  async validateText(text: string): Promise<{ parsed: ParsedDataset | null; preview: PreviewReport | null; error?: string }> {
    const { data, parseError } = parseJsonDataset(text);
    if (parseError) return { parsed: null, preview: null, error: parseError };
    const adapted = adaptJsonPayload(data);
    if ('error' in adapted) return { parsed: null, preview: null, error: adapted.error };
    return { parsed: adapted, preview: buildImportPreview(adapted).preview ?? null };
  }

  async removeDataset(id: string): Promise<void> {
    if (id === BUNDLED_DATASET_ID) throw new Error('Cannot remove bundled default');
    await deleteDataset(id);
    this.notify();
  }

  async exportActiveJson(pretty = true): Promise<string> {
    const { meta, entities } = await this.getActiveDataset();
    const payload = {
      show: meta.show ?? meta.name,
      note: meta.note ?? `Exported ${new Date().toISOString()}`,
      entities,
    };
    return JSON.stringify(payload, null, pretty ? 2 : undefined);
  }

  downloadExport(filename?: string): void {
    void this.exportActiveJson().then((json) => {
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename ?? `jurisdictions-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }
}

export const dataService = new DataService();

export type { Entity, ActiveDataset, DatasetMeta, ImportResult, PreviewReport };
