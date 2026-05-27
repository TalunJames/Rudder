import { useEffect, useRef, useCallback, useState } from 'react';

interface UseIdleTimerOptions {
  warningTimeout: number;  // ms before showing "still there?" warning
  resetTimeout: number;    // ms before full reset
  onWarning: () => void;
  onReset: () => void;
  enabled?: boolean;
}

export function useIdleTimer({
  warningTimeout,
  resetTimeout,
  onWarning,
  onReset,
  enabled = true,
}: UseIdleTimerOptions) {
  const warningRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const resetRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [showWarning, setShowWarning] = useState(false);

  const clearTimers = useCallback(() => {
    if (warningRef.current) clearTimeout(warningRef.current);
    if (resetRef.current) clearTimeout(resetRef.current);
  }, []);

  const resetTimers = useCallback(() => {
    setShowWarning(false);
    clearTimers();
    if (!enabled) return;

    warningRef.current = setTimeout(() => {
      setShowWarning(true);
      onWarning();
    }, warningTimeout);

    resetRef.current = setTimeout(() => {
      setShowWarning(false);
      onReset();
    }, resetTimeout);
  }, [enabled, warningTimeout, resetTimeout, onWarning, onReset, clearTimers]);

  useEffect(() => {
    if (!enabled) {
      clearTimers();
      return;
    }

    const events = ['touchstart', 'touchmove', 'mousedown', 'mousemove', 'keydown', 'scroll'];
    const handleActivity = () => resetTimers();

    events.forEach(event => document.addEventListener(event, handleActivity, { passive: true }));
    resetTimers();

    return () => {
      events.forEach(event => document.removeEventListener(event, handleActivity));
      clearTimers();
    };
  }, [enabled, resetTimers, clearTimers]);

  return { showWarning, dismissWarning: resetTimers };
}
