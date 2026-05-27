import { motion } from 'framer-motion';
import { KioskHeader, PrimaryButton, FogSignalMark, Icon } from '../shared/Brand';

const otherOptions = [
  {
    title: 'DIY / Internal Staff',
    risks: [
      'No dedicated campaign expertise or bandwidth',
      'Messaging untested with your actual electorate',
      'One shot — a failed measure delays projects for years',
    ],
    stat: '43%',
    statLabel: 'of DIY measures fail on the first attempt',
  },
  {
    title: 'Underwriter-Led',
    risks: [
      'Bond-sales expertise, not voter persuasion',
      "Generic materials that don't reflect your community",
      'Focused on the transaction, not the campaign',
    ],
    stat: '1 in 3',
    statLabel: 'underwriter-led efforts need a second try',
  },
];

const fogSignalPoints = [
  { title: 'Campaign strategists, not just consultants', desc: 'We run campaigns — polling, messaging, creative, outreach, and GOTV — from strategy through election night.' },
  { title: 'Research-backed, community-specific', desc: 'Every message is tested with your voters. No boilerplate — just strategy built for your community.' },
  { title: 'Aligned with your success', desc: 'We win when your measure passes. Our reputation is built on results, not transactions.' },
  { title: 'Hundreds of campaigns, coast to coast', desc: "School bonds, city measures, county initiatives — we've guided communities through it all." },
];

export default function ComparisonScreen({
  onContinue,
  onBack,
}: {
  onContinue: () => void;
  onBack: () => void;
}) {
  return (
    <motion.div
      className="screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      <KioskHeader onBack={onBack} />
      <div className="cmp-body">
        <div className="screen-intro">
          <div className="screen-eyebrow">Your campaign partner</div>
          <h2 className="screen-title">Who's running your <em>campaign</em>?</h2>
          <p className="screen-sub">The right partner is the difference between passing and starting over.</p>
        </div>

        <div className="cmp-grid">
          <div className="cmp-others">
            <div className="cmp-col-label">Other approaches</div>
            {otherOptions.map((opt) => (
              <div key={opt.title} className="cmp-other">
                <div className="cmp-other-head">
                  <div className="cmp-other-title">{opt.title}</div>
                </div>
                <ul className="cmp-other-risks">
                  {opt.risks.map((risk) => (
                    <li key={risk}>
                      <Icon name="alert" size={20} />
                      <span>{risk}</span>
                    </li>
                  ))}
                </ul>
                <div className="cmp-other-stat">
                  <b>{opt.stat}</b>
                  <span>{opt.statLabel}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="cmp-fog">
            <div className="cmp-fog-head">
              <FogSignalMark size={52} light />
              <div className="cmp-fog-tag">Steady guidance, when it matters most</div>
            </div>
            <div className="cmp-fog-grid">
              {fogSignalPoints.map((p) => (
                <div key={p.title} className="cmp-fog-point">
                  <h4>{p.title}</h4>
                  <p>{p.desc}</p>
                </div>
              ))}
            </div>
            <div className="cmp-fog-quote">
              "The right message, delivered at the right time, can cut through any storm."
            </div>
          </div>
        </div>
      </div>

      <div className="cmp-foot">
        <PrimaryButton large signal onClick={onContinue}>Get your personalized brief</PrimaryButton>
      </div>
    </motion.div>
  );
}
