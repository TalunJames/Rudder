import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import type { Entity, Lead } from '../../utils/types';
import { KioskHeader, PrimaryButton } from '../shared/Brand';
import VirtualKeyboard from '../shared/VirtualKeyboard';

type FieldName = 'first_name' | 'last_name' | 'title' | 'organization' | 'email' | 'phone';

const FIELD_ORDER: FieldName[] = ['first_name', 'last_name', 'title', 'organization', 'email', 'phone'];
const FIELD_KB: Record<FieldName, string> = {
  first_name: 'text', last_name: 'text', title: 'text', organization: 'text', email: 'email', phone: 'tel',
};
const FIELD_META: Record<FieldName, { label: string; placeholder: string; required?: boolean }> = {
  first_name: { label: 'First name', placeholder: 'First name', required: true },
  last_name: { label: 'Last name', placeholder: 'Last name', required: true },
  title: { label: 'Title / role', placeholder: 'e.g. Superintendent' },
  organization: { label: 'Organization', placeholder: 'District, city, or agency', required: true },
  email: { label: 'Email', placeholder: 'you@example.com', required: true },
  phone: { label: 'Phone', placeholder: '(555) 555-5555' },
};

const PREFS: { value: 'email' | 'text' | 'both'; label: string }[] = [
  { value: 'email', label: 'Email' },
  { value: 'text', label: 'Text' },
  { value: 'both', label: 'Both' },
];

function formatPhone(value: string): string {
  const d = value.replace(/\D/g, '').slice(0, 10);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}
function isValidEmail(e: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
}

export default function ContactScreen({
  entity,
  onSubmit,
  onBack,
}: {
  entity: Entity;
  onSubmit: (lead: Lead) => void;
  onBack: () => void;
}) {
  const [form, setForm] = useState({
    first_name: '', last_name: '', title: '', organization: entity.name, email: '', phone: '',
    contact_preference: 'both' as 'email' | 'text' | 'both',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [active, setActive] = useState<FieldName | null>(null);
  const fieldRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    if (active && fieldRefs.current[active]) {
      fieldRefs.current[active]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [active]);

  const setField = (id: FieldName, v: string) => {
    const value = id === 'phone' ? formatPhone(v) : v;
    setForm((f) => ({ ...f, [id]: value }));
    if (errors[id]) setErrors((e) => ({ ...e, [id]: '' }));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    (['first_name', 'last_name', 'organization', 'email'] as FieldName[]).forEach((f) => {
      if (!form[f].trim()) e[f] = 'Required';
    });
    if (form.email && !isValidEmail(form.email.trim())) e.email = 'Check email';
    if (form.contact_preference !== 'email') {
      if (!form.phone.trim()) e.phone = 'Required for text';
      else if (form.phone.replace(/\D/g, '').length < 10) e.phone = 'Enter 10 digits';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = () => {
    setActive(null);
    if (!validate()) return;
    onSubmit({
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      title: form.title.trim(),
      organization: form.organization.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      contact_preference: form.contact_preference,
      entity_id: entity.id,
      entity_name: entity.name,
      entity_type: entity.type,
      state: entity.state,
    });
  };

  const advance = () => {
    if (active) {
      const i = FIELD_ORDER.indexOf(active);
      if (i >= 0 && i < FIELD_ORDER.length - 1) { setActive(FIELD_ORDER[i + 1]); return; }
    }
    setActive(null);
  };

  const renderField = (id: FieldName) => {
    const meta = FIELD_META[id];
    return (
      <button
        key={id}
        ref={(el) => { fieldRefs.current[id] = el; }}
        className={'lead-field' + (active === id ? ' is-active' : '') + (errors[id] ? ' is-error' : '')}
        onClick={() => setActive(id)}
      >
        <div className="lead-field-label">{meta.label}{meta.required && <span className="lead-req">*</span>}</div>
        <div className="lead-field-value">
          {form[id] || <span className="lead-field-placeholder">{meta.placeholder}</span>}
          {active === id && <span className="lead-field-caret" />}
        </div>
        {errors[id] && <div className="lead-field-error">{errors[id]}</div>}
      </button>
    );
  };

  return (
    <motion.div
      className="screen lead-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      <KioskHeader onBack={onBack} step={3} />
      <div className="lead-body" style={{ paddingBottom: active ? 380 : 80 }}>
        <div className="screen-intro">
          <div className="screen-eyebrow">Step 3 of 3 · Request your brief</div>
          <h2 className="screen-title">Where should we send <em>{entity.name}'s</em> brief?</h2>
          <p className="screen-sub">
            A Fog Signal strategist will follow up within one business day with polling comps, a measure
            design memo, and a campaign timeline.
          </p>
        </div>

        <div className="lead-grid">
          <div className="lead-fields">
            <div className="lead-row2">{renderField('first_name')}{renderField('last_name')}</div>
            <div className="lead-row2">{renderField('title')}{renderField('organization')}</div>
            {renderField('email')}
            {renderField('phone')}

            <div className="lead-pill-group">
              <div className="lead-pill-label">How should we reach you?</div>
              <div className="lead-pills">
                {PREFS.map((p) => (
                  <button
                    key={p.value}
                    className={'lead-pill' + (form.contact_preference === p.value ? ' is-on' : '')}
                    onClick={() => {
                      setForm((f) => ({ ...f, contact_preference: p.value }));
                      if (errors.phone) setErrors((e) => ({ ...e, phone: '' }));
                    }}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lead-rightcol">
            <div className="lead-qr">
              <div className="lead-qr-frame">
                <QRCodeSVG
                  value={`https://fogsignalstrategies.com/brief?entity=${entity.id}`}
                  size={150}
                  fgColor="#0e2238"
                  bgColor="#ffffff"
                  level="M"
                />
              </div>
              <div className="lead-qr-label">Prefer your phone?</div>
              <div className="lead-qr-sub">Scan to finish on mobile</div>
            </div>

            <PrimaryButton large signal onClick={submit}>Submit &amp; get the brief</PrimaryButton>
            <p className="lead-disclaimer">
              We respect your privacy. We never sell contact information; you can opt out anytime.
            </p>
          </div>
        </div>
      </div>

      <VirtualKeyboard
        show={active !== null}
        value={active ? form[active] : ''}
        onChange={(v) => active && setField(active, v)}
        onDone={advance}
        type={active ? FIELD_KB[active] : 'text'}
      />
    </motion.div>
  );
}
