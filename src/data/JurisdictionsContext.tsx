import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Entity } from '../utils/types';

type Status = 'loading' | 'ready' | 'error';

interface JurisdictionsValue {
  entities: Entity[];
  status: Status;
  retry: () => void;
}

const Ctx = createContext<JurisdictionsValue>({ entities: [], status: 'loading', retry: () => {} });

// Loads the backloaded per-show dataset from /public/data/jurisdictions.json
// once at boot. The service worker (network-first) caches it for offline use at
// the booth, and a new file can be dropped in between shows without a rebuild.
export function JurisdictionsProvider({ children }: { children: ReactNode }) {
  const [entities, setEntities] = useState<Entity[]>([]);
  const [status, setStatus] = useState<Status>('loading');
  const [tick, setTick] = useState(0);

  const retry = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    fetch(`${import.meta.env.BASE_URL}data/jurisdictions.json`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => {
        if (cancelled) return;
        const list: Entity[] = Array.isArray(data) ? data : data?.entities ?? [];
        if (!Array.isArray(list)) throw new Error('malformed dataset');
        setEntities(list);
        setStatus('ready');
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, [tick]);

  return <Ctx.Provider value={{ entities, status, retry }}>{children}</Ctx.Provider>;
}

export function useJurisdictions(): JurisdictionsValue {
  return useContext(Ctx);
}
