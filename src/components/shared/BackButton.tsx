import { motion } from 'framer-motion';

export default function BackButton({ onClick, label = 'Back' }: { onClick: () => void; label?: string }) {
  return (
    <motion.button
      onClick={onClick}
      className="flex items-center gap-3 px-5 py-3 rounded-full bg-white/15 active:bg-white/25 transition-colors"
      whileTap={{ scale: 0.95 }}
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 18l-6-6 6-6" />
      </svg>
      <span className="text-lg font-medium">{label}</span>
    </motion.button>
  );
}
