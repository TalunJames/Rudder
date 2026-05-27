import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function PinOverlay({
  show,
  correctPin,
  onSuccess,
  onCancel,
}: {
  show: boolean;
  correctPin: string;
  onSuccess: () => void;
  onCancel: () => void;
}) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const handleDigit = (digit: string) => {
    setError(false);
    const next = pin + digit;
    if (next.length >= correctPin.length) {
      if (next === correctPin) {
        setPin('');
        onSuccess();
      } else {
        setError(true);
        setTimeout(() => { setPin(''); setError(false); }, 600);
      }
    } else {
      setPin(next);
    }
  };

  const handleClose = () => { setPin(''); setError(false); onCancel(); };

  return (
    <AnimatePresence>
      {show && (
        <motion.div className="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={handleClose}>
          <motion.div
            className="pin-card"
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.85, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="pin-title">Admin access</h2>
            <p className="pin-sub">Enter PIN to continue</p>

            <div className="pin-dots">
              {Array.from({ length: correctPin.length }).map((_, i) => (
                <motion.div
                  key={i}
                  className={'pin-dot' + (error ? ' is-err' : i < pin.length ? ' is-on' : '')}
                  animate={error ? { x: [0, -6, 6, -4, 4, 0] } : {}}
                  transition={{ duration: 0.4 }}
                />
              ))}
            </div>

            <div className="pin-pad">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((key, i) => (
                <button
                  key={key || `e${i}`}
                  className={'pin-key' + (key === '⌫' ? ' is-back' : '')}
                  disabled={!key}
                  style={!key ? { visibility: 'hidden' } : undefined}
                  onClick={() => {
                    if (key === '⌫') { setPin((p) => p.slice(0, -1)); setError(false); }
                    else if (key) handleDigit(key);
                  }}
                >
                  {key}
                </button>
              ))}
            </div>

            <button className="pin-cancel" onClick={handleClose}>Cancel</button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
