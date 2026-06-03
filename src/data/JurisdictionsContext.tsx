import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Entity } from '../utils/types';
import type { DatasetMeta } from './dataset/types';
import { dataService } from './DataService';

type Status = 'loading' | 'ready' | 'error';

interface JurisdictionsValue {
  entities: Entity[];
  dataset: DatasetMeta | null;
  status: Status;
  retry: () => void;
}

const Ctx = createContext<JurisdictionsValue>({
  entities: [],
  dataset: null,
  status: 'loading',
  retry: () => {},
});

export function JurisdictionsProvider({ children }: { children: ReactNode }) {
  const [entities, setEntities] = useState<Entity[]>([]);
  const [dataset, setDataset] = useState<DatasetMeta | null>(null);
  const [status, setStatus] = useState<Status>('loading');
  const [tick, setTick] = useState(0);

  const retry = useCallback(() => setTick((t) => t + 1), []);

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      const active = await dataService.getActiveDataset();
      setEntities(active.entities);
      setDataset(active.meta);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load, tick]);

  useEffect(() => dataService.subscribe(() => setTick((t) => t + 1)), []);

  return <Ctx.Provider value={{ entities, dataset, status, retry }}>{children}</Ctx.Provider>;
}

export function useJurisdictions(): JurisdictionsValue {
  return useContext(Ctx);
}
