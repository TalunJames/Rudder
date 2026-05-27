import { motion, AnimatePresence } from 'framer-motion';
import { Icon, PrimaryButton } from './Brand';

export default function IdleWarning({
  show,
  onDismiss,
}: {
  show: boolean;
  onDismiss: () => void;
}) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div className="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onDismiss}>
          <motion.div
            className="overlay-card"
            initial={{ scale: 0.85, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.85, opacity: 0, y: 20 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
          >
            <motion.div className="idle-ring" animate={{ scale: [1, 1.06, 1] }} transition={{ duration: 2, repeat: Infinity }}>
              <Icon name="clock" size={40} style={{ color: 'var(--signal)' }} />
            </motion.div>
            <h2>Still there?</h2>
            <p>Tap below to keep exploring, or we'll reset in a moment.</p>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <PrimaryButton onClick={onDismiss} signal>Keep going</PrimaryButton>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
