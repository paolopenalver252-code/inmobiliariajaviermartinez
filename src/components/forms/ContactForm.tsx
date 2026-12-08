import { Mail } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { company, mailtoUrl, whatsappUrl } from '../../data/company';
import { useI18n } from '../../i18n/I18nProvider';
import { EMAIL_RE, PHONE_RE } from '../../lib/validation';
import { WhatsappIcon } from '../ui/Button';

export function Field({ label, error, children, id, optional }: { label: string; error?: string; children: ReactNode; id: string; optional?: boolean }) {
  const { t } = useI18n();
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
        {optional && <span className="ml-1 font-normal normal-case tracking-normal text-muted/80">({t.common.optional})</span>}
      </label>
      {children}
      {error && (
        <p id={`${id}-err`} className="mt-1.5 text-[0.78rem] text-brand" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function PrivacyCheck({ checked, onChange, error }: { checked: boolean; onChange: (v: boolean) => void; error?: string }) {
  const { t } = useI18n();
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-[0.85rem] leading-snug text-ink-2">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-invalid={!!error || undefined}
          className="mt-0.5 size-4 shrink-0 accent-[var(--color-brand)]"
        />
        <span>
          {t.forms.privacy.replace(t.forms.privacyLink, '')}
          <a href={company.legal.privacy} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-brand">
            {t.forms.privacyLink}
          </a>
        </span>
      </label>
      {error && (
        <p className="mt-1.5 text-[0.78rem] text-brand" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

/** Aviso de la demo: no se simula ningún envío; se ofrece enviar el mensaje por WhatsApp o correo. */
export function DemoSendNotice({ text, subject }: { text: string; subject: string }) {
  const { t } = useI18n();
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="border-l-2 border-brand bg-bone p-4 text-[0.85rem] leading-relaxed text-ink-2" role="status">
      <p>{t.forms.demoNotice}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <a href={whatsappUrl(text)} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-2 rounded-[3px] bg-ink px-4 text-[0.85rem] font-semibold text-white hover:bg-ink-2">
          <WhatsappIcon />
          {t.forms.sendWhatsapp}
        </a>
        <a href={mailtoUrl(subject, text)} className="inline-flex h-10 items-center gap-2 rounded-[3px] border border-ink/20 px-4 text-[0.85rem] font-semibold hover:border-ink">
          <Mail className="size-4" />
          {t.forms.sendEmail}
        </a>
      </div>
    </motion.div>
  );
}

type Mode = 'general' | 'info';

export function ContactForm({ mode = 'general', defaultMessage = '', subject, compact = false }: { mode?: Mode; defaultMessage?: string; subject?: string; compact?: boolean }) {
  const { t } = useI18n();
  const uid = useId();
  const [v, setV] = useState({ name: '', phone: '', email: '', message: defaultMessage, privacy: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [ready, setReady] = useState<string | null>(null);
  const set = (k: keyof typeof v, val: string | boolean) => {
    setV((s) => ({ ...s, [k]: val }));
    setReady(null);
    if (errors[k]) setErrors((e) => ({ ...e, [k]: '' }));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!v.name.trim()) e.name = t.forms.required;
    const phone = v.phone.replace(/[\s.-]/g, '');
    if (!phone && !v.email.trim()) e.phone = t.forms.required;
    if (phone && !PHONE_RE.test(phone)) e.phone = t.forms.invalidPhone;
    if (v.email.trim() && !EMAIL_RE.test(v.email.trim())) e.email = t.forms.invalidEmail;
    if (mode === 'general' && !v.email.trim() && !phone) e.email = t.forms.required;
    if (!v.message.trim()) e.message = t.forms.required;
    if (!v.privacy) e.privacy = t.forms.acceptPrivacy;
    return e;
  };

  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.values(e).some(Boolean)) {
      const first = Object.keys(e).find((k) => e[k]);
      document.getElementById(`${uid}-${first}`)?.focus();
      return;
    }
    const lines = [
      v.message.trim(),
      '',
      `${t.forms.name}: ${v.name.trim()}`,
      v.phone && `${t.forms.phone}: ${v.phone.trim()}`,
      v.email && `${t.forms.email}: ${v.email.trim()}`,
    ].filter(Boolean);
    setReady(lines.join('\n'));
  };

  const inv = (k: string) => ({ 'aria-invalid': !!errors[k] || undefined, 'aria-describedby': errors[k] ? `${uid}-${k}-err` : undefined });

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className={`grid gap-4 ${compact ? '' : 'sm:grid-cols-2'}`}>
        <div className={compact ? '' : 'sm:col-span-2'}>
          <Field label={t.forms.name} error={errors.name} id={`${uid}-name`}>
            <input id={`${uid}-name`} className="field" autoComplete="name" value={v.name} onChange={(e) => set('name', e.target.value)} {...inv('name')} />
          </Field>
        </div>
        <Field label={t.forms.phone} error={errors.phone} id={`${uid}-phone`}>
          <input id={`${uid}-phone`} className="field" type="tel" autoComplete="tel" inputMode="tel" value={v.phone} onChange={(e) => set('phone', e.target.value)} {...inv('phone')} />
        </Field>
        <Field label={t.forms.email} error={errors.email} id={`${uid}-email`} optional={mode !== 'general'}>
          <input id={`${uid}-email`} className="field" type="email" autoComplete="email" value={v.email} onChange={(e) => set('email', e.target.value)} {...inv('email')} />
        </Field>
      </div>
      <Field label={t.forms.message} error={errors.message} id={`${uid}-message`}>
        <textarea id={`${uid}-message`} className="field" rows={compact ? 3 : 5} value={v.message} onChange={(e) => set('message', e.target.value)} {...inv('message')} />
      </Field>
      <PrivacyCheck checked={v.privacy} onChange={(b) => set('privacy', b)} error={errors.privacy} />
      <button type="submit" className="h-12 w-full rounded-[3px] bg-ink text-[0.92rem] font-semibold text-white transition-colors hover:bg-ink-2">
        {t.forms.submit}
      </button>
      <AnimatePresence>{ready && <DemoSendNotice text={ready} subject={subject ?? company.name} />}</AnimatePresence>
    </form>
  );
}
