import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { playKey } from '../../utils/sounds';

const ROWS_ALPHA = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];

const ROWS_NUM = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['-', '/', ':', ';', '(', ')', '$', '&', '@', '"'],
  ['.', ',', '?', '!', "'", '#', '+', '='],
];

export default function VirtualKeyboard({
  show,
  value,
  onChange,
  onDone,
  type = 'text',
}: {
  show: boolean;
  value: string;
  onChange: (v: string) => void;
  onDone: () => void;
  type?: string;
}) {
  const [shifted, setShifted] = useState(false);
  const [numMode, setNumMode] = useState(type === 'tel');
  const isPhone = type === 'tel';
  const isEmail = type === 'email';

  const handleKey = (key: string) => {
    playKey();
    const char = shifted ? key.toUpperCase() : key;
    onChange(value + char);
    if (shifted) setShifted(false);
  };
  const handleBackspace = () => { playKey(); onChange(value.slice(0, -1)); };
  const handleSpace = () => { playKey(); onChange(value + ' '); };

  const rows = numMode ? ROWS_NUM : ROWS_ALPHA;

  if (isPhone) {
    return (
      <AnimatePresence>
        {show && (
          <motion.div
            className="vkb"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          >
            <div className="vkb-inner">
              <div className="vkb-num-grid">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', '(', '0', ')'].map((key) => (
                  <button key={key} className="vkb-key" onClick={() => handleKey(key)}>{key}</button>
                ))}
              </div>
              <div className="vkb-row">
                <button className="vkb-key is-util" onClick={handleBackspace}>⌫ Delete</button>
                <button className="vkb-key is-done" onClick={onDone}>Done</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="vkb"
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        >
          <div className="vkb-inner">
            {rows.map((row, ri) => (
              <div key={ri} className="vkb-row">
                {ri === 2 && !numMode && (
                  <button
                    className={'vkb-key is-util' + (shifted ? ' is-shift-on' : '')}
                    onClick={() => setShifted((s) => !s)}
                  >
                    ⇧
                  </button>
                )}
                {row.map((key) => (
                  <button key={key} className="vkb-key" onClick={() => handleKey(key)}>
                    {shifted && !numMode ? key.toUpperCase() : key}
                  </button>
                ))}
                {ri === 2 && (
                  <button className="vkb-key is-util" onClick={handleBackspace}>⌫</button>
                )}
              </div>
            ))}
            <div className="vkb-row">
              <button className="vkb-key is-util" onClick={() => setNumMode((m) => !m)}>
                {numMode ? 'ABC' : '123'}
              </button>
              {isEmail && (
                <button className="vkb-key" onClick={() => handleKey('@')}>@</button>
              )}
              <button className="vkb-key is-space" onClick={handleSpace}>space</button>
              {isEmail && (
                <button className="vkb-key" onClick={() => handleKey('.')}>.</button>
              )}
              <button className="vkb-key is-done" onClick={onDone}>Done</button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
