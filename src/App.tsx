import { useState, useCallback, useEffect, useRef } from 'react';
import { playTap, playKey } from './utils/sounds';
import { AnimatePresence } from 'framer-motion';
import type { Screen, EntityType, Entity, Lead } from './utils/types';
import { useIdleTimer } from './hooks/useIdleTimer';
import AttractScreen from './components/attract/AttractScreen';
import SelectTypeScreen from './components/search/SelectTypeScreen';
import SearchScreen from './components/search/SearchScreen';
import DashboardScreen from './components/dashboard/DashboardScreen';
import ComparisonScreen from './components/comparison/ComparisonScreen';
import ContactScreen from './components/contact/ContactScreen';
import ThankYouScreen from './components/contact/ThankYouScreen';
import IdleWarning from './components/shared/IdleWarning';
import PinOverlay from './components/shared/PinOverlay';
import AdminPanel from './components/admin/AdminPanel';

// --- Config ---

export interface KioskConfig {
  lockedEntityType: EntityType | null;
  enabledEntityTypes: EntityType[];
  tradeShowName: string;
  adminPin: string;
}

const DEFAULT_CONFIG: KioskConfig = {
  lockedEntityType: null,
  enabledEntityTypes: ['city', 'school', 'county', 'special', 'college'],
  tradeShowName: 'Trade Show 2026',
  adminPin: '1234',
};

const IDLE_WARNING_MS = 60_000;
const IDLE_RESET_MS = 90_000;
const ADMIN_TAP_COUNT = 5;
const ADMIN_TAP_WINDOW_MS = 3_000;

function loadConfig(): KioskConfig {
  try {
    const stored = localStorage.getItem('fog-signal-kiosk-config');
    if (stored) return { ...DEFAULT_CONFIG, ...JSON.parse(stored) };
  } catch { /* ignore */ }
  return DEFAULT_CONFIG;
}

function saveConfig(config: KioskConfig) {
  localStorage.setItem('fog-signal-kiosk-config', JSON.stringify(config));
}

// --- App ---

export default function App() {
  const [config, setConfig] = useState<KioskConfig>(loadConfig);
  const [screen, setScreen] = useState<Screen>('attract');
  const [entityType, setEntityType] = useState<EntityType>('city');
  const [selectedEntity, setSelectedEntity] = useState<Entity | null>(null);
  const [submittedLead, setSubmittedLead] = useState<{ firstName: string; contactMethod: 'email' | 'text' | 'both' } | null>(null);
  const adminTapsRef = useRef<number[]>([]);
  const [showPinOverlay, setShowPinOverlay] = useState(false);
  const [sessionCount, setSessionCount] = useState(() => {
    return parseInt(sessionStorage.getItem('fog-signal-session-count') || '0', 10);
  });

  useEffect(() => {
    if (window.location.hash === '#admin') setScreen('admin');
  }, []);

  // Global sound feedback
  useEffect(() => {
    const handleClick = (e: MouseEvent | TouchEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('button') || target.closest('[role="button"]')) {
        playTap();
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        playKey();
      }
    };
    document.addEventListener('pointerdown', handleClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handleClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const updateConfig = useCallback((updates: Partial<KioskConfig>) => {
    setConfig(prev => {
      const next = { ...prev, ...updates };
      saveConfig(next);
      return next;
    });
  }, []);

  const resetToAttract = useCallback(() => {
    setScreen('attract');
    setEntityType('city');
    setSelectedEntity(null);
    setSubmittedLead(null);
  }, []);

  const handleAttractStart = useCallback(() => {
    if (config.lockedEntityType) {
      setEntityType(config.lockedEntityType);
      setScreen('search');
    } else if (config.enabledEntityTypes.length === 1) {
      setEntityType(config.enabledEntityTypes[0]);
      setScreen('search');
    } else {
      setScreen('select-type');
    }
  }, [config.lockedEntityType, config.enabledEntityTypes]);

  const handleSearchBack = useCallback(() => {
    if (config.lockedEntityType || config.enabledEntityTypes.length === 1) {
      resetToAttract();
    } else {
      setScreen('select-type');
    }
  }, [config.lockedEntityType, config.enabledEntityTypes.length, resetToAttract]);

  const handleExploreAnother = useCallback(() => {
    setSelectedEntity(null);
    setSubmittedLead(null);
    if (config.lockedEntityType || config.enabledEntityTypes.length === 1) {
      setScreen('search');
    } else {
      setScreen('select-type');
    }
  }, [config.lockedEntityType, config.enabledEntityTypes.length]);

  const { showWarning, dismissWarning } = useIdleTimer({
    warningTimeout: IDLE_WARNING_MS,
    resetTimeout: IDLE_RESET_MS,
    onWarning: () => {},
    onReset: resetToAttract,
    enabled: screen !== 'attract' && screen !== 'admin',
  });

  const handleEntityTypeSelect = (type: EntityType) => {
    setEntityType(type);
    setScreen('search');
  };

  const handleEntitySelect = (entity: Entity) => {
    setSelectedEntity(entity);
    setScreen('dashboard');
    const next = sessionCount + 1;
    setSessionCount(next);
    sessionStorage.setItem('fog-signal-session-count', String(next));
  };

  const handleLeadSubmit = (lead: Lead) => {
    console.log('Lead captured:', { ...lead, trade_show: config.tradeShowName, captured_at: new Date().toISOString() });
    setSubmittedLead({ firstName: lead.first_name, contactMethod: lead.contact_preference });
    setScreen('thank-you');
  };

  const handleAdminTap = () => {
    const now = Date.now();
    adminTapsRef.current = [...adminTapsRef.current, now].filter(t => now - t < ADMIN_TAP_WINDOW_MS);
    if (adminTapsRef.current.length >= ADMIN_TAP_COUNT) {
      adminTapsRef.current = [];
      setShowPinOverlay(true);
    }
  };

  return (
    <div className="w-full h-full relative overflow-hidden bg-soft-gray">
      {/* bg-soft-gray base prevents dark flash between screen transitions */}
      <AnimatePresence mode="popLayout">
        {screen === 'attract' && (
          <AttractScreen
            key="attract"
            onStart={handleAttractStart}
            audienceType={config.lockedEntityType ?? (config.enabledEntityTypes.length === 1 ? config.enabledEntityTypes[0] : null)}
            tradeShowName={config.tradeShowName}
            sessionCount={sessionCount}
          />
        )}
        {screen === 'select-type' && (
          <SelectTypeScreen key="select-type" enabledTypes={config.enabledEntityTypes} onSelect={handleEntityTypeSelect} onBack={resetToAttract} />
        )}
        {screen === 'search' && (
          <SearchScreen key="search" entityType={entityType} onSelect={handleEntitySelect} onBack={handleSearchBack} />
        )}
        {screen === 'dashboard' && selectedEntity && (
          <DashboardScreen key="dashboard" entity={selectedEntity} onContinue={() => setScreen('comparison')} onBack={() => setScreen('search')} />
        )}
        {screen === 'comparison' && (
          <ComparisonScreen key="comparison" onContinue={() => setScreen('contact')} onBack={() => setScreen('dashboard')} />
        )}
        {screen === 'contact' && selectedEntity && (
          <ContactScreen key="contact" entity={selectedEntity} onSubmit={handleLeadSubmit} onBack={() => setScreen('comparison')} />
        )}
        {screen === 'thank-you' && submittedLead && (
          <ThankYouScreen key="thank-you" firstName={submittedLead.firstName} contactMethod={submittedLead.contactMethod} onExploreAnother={handleExploreAnother} />
        )}
        {screen === 'admin' && (
          <AdminPanel key="admin" config={config} onUpdateConfig={updateConfig} onExit={resetToAttract} />
        )}
      </AnimatePresence>

      <IdleWarning show={showWarning} onDismiss={dismissWarning} />

      <PinOverlay
        show={showPinOverlay}
        correctPin={config.adminPin}
        onSuccess={() => { setShowPinOverlay(false); setScreen('admin'); }}
        onCancel={() => setShowPinOverlay(false)}
      />

      {/* Tap this corner 5 times quickly to open admin PIN entry */}
      {screen !== 'admin' && (
        <div
          className="fixed top-0 left-0 z-40 w-16 h-16"
          style={{ opacity: 0.01 }}
          onClick={e => { e.stopPropagation(); handleAdminTap(); }}
          onTouchStart={e => e.stopPropagation()}
        />
      )}
    </div>
  );
}
