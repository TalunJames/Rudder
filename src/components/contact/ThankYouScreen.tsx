import { useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import { FogSignalMark } from '../shared/Brand';

export default function ThankYouScreen({
  firstName,
  contactMethod,
  onExploreAnother,
}: {
  firstName: string;
  contactMethod: 'email' | 'text' | 'both';
  onExploreAnother: () => void;
}) {
  // Auto-return after 30s of inactivity on the confirmation.
  useEffect(() => {
    const t = setTimeout(onExploreAnother, 30000);
    return () => clearTimeout(t);
  }, [onExploreAnother]);

  const conf = useMemo(() => 'FS-' + Math.random().toString(36).substring(2, 8).toUpperCase(), []);
  const methodText = { email: 'email', text: 'text', both: 'email and text' }[contactMethod];

  return (
    <motion.div
      className="screen thanks-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="thanks-body">
        <div className="thanks-icon">
          <svg viewBox="0 0 120 120" width="120" height="120">
            <circle cx="60" cy="60" r="56" fill="none" stroke="var(--ink)" strokeWidth="2" opacity="0.15" />
            <circle cx="60" cy="60" r="48" fill="none" stroke="var(--ink)" strokeWidth="2" opacity="0.3" />
            <circle cx="60" cy="60" r="36" fill="var(--signal)" opacity="0.18" />
            <path d="M42 60l13 13 25-25" stroke="var(--ink)" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div className="thanks-eyebrow">Confirmation {conf}</div>
        <h2 className="thanks-headline">Thanks, {firstName || 'friend'}.</h2>
        <p className="thanks-sub">
          Your custom feasibility brief is on its way.<br />
          Expect a note from us via <strong>{methodText}</strong> within one business day.
        </p>

        <div className="thanks-actions">
          <div className="thanks-action">
            <div className="thanks-qr">
              <QRCodeSVG value="https://fogsignalstrategies.com" size={150} fgColor="#0e2238" bgColor="#ffffff" level="M" />
            </div>
            <div className="thanks-action-label">Scan to save Fog Signal</div>
            <div className="thanks-action-sub">fogsignalstrategies.com</div>
          </div>
          <div className="thanks-divider" />
          <div className="thanks-action">
            <div className="thanks-business-card">
              <FogSignalMark size={44} />
              <div className="thanks-card-meta">
                <div>Info@FogSignalStrategies.com</div>
                <div>FogSignalStrategies.com</div>
                <div>One World Trade Center · Long Beach, CA 90831</div>
              </div>
            </div>
          </div>
        </div>

        <button className="thanks-restart" onClick={onExploreAnother}>
          <span>Explore another community</span>
        </button>
      </div>
    </motion.div>
  );
}
