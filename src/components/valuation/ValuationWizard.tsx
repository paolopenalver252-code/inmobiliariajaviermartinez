import { useId, useMemo, useState, type ReactNode } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import {
  EMPTY_VALUATION,
  STEP_FIELDS,
  validateStep,
  valuationMessage,
  type ValuationData,
  type ValuationError,
  type ValuationField,
  type YesNo,
} from '../../lib/valuation';
import { allProperties } from '../../services/catalog/repository';
import { DemoSendNotice, Field, PrivacyCheck } from '../forms/ContactForm';
import { Choice, SummaryGroups, useWizard, WizardShell } from '../forms/Wizard';

const TYPES = ['Piso', 'Casa', 'Chalet', 'Ático', 'Dúplex', 'Local', 'Terreno', 'Garaje', 'Otro'];
const uniq = (a: string[]) => [...new Set(a.filter(Boolean))].sort((x, y) => x.localeCompare(y, 'es'));

/**
 * Solicitud de valoración en tres pasos con resumen final.
 * No envía datos ni calcula valores: al terminar ofrece remitir la solicitud a Javier por WhatsApp o correo.
 */
export function ValuationWizard({ className = '' }: { className?: string }) {
  const { t } = useI18n();
  const uid = useId();
  const [data, setData] = useState<ValuationData>(EMPTY_VALUATION);
  const w = useWizard<ValuationField, ValuationError>({ stepFields: STEP_FIELDS, validate: (s) => validateStep(s, data) });
  const { step, errors, isSummary } = w;

  const catalog = allProperties();
  const municipalities = useMemo(() => uniq(catalog.map((p) => p.location.municipality)), [catalog]);
  const zones = useMemo(
    () => uniq(catalog.filter((p) => !data.municipality || p.location.municipality === data.municipality).map((p) => p.location.zone)),
    [catalog, data.municipality],
  );
  const v = t.valuation;
  const steps = v.steps;

  const labels: Record<Exclude<ValuationField, 'privacy'>, string> = {
    province: t.search.province,
    municipality: t.search.municipality,
    zone: t.search.zone,
    address: v.address,
    type: t.search.type,
    area: v.area,
    bedrooms: t.common.bedrooms,
    bathrooms: t.common.bathrooms,
    condition: v.condition,
    elevator: t.amenity.elevator,
    garage: t.amenity.garage,
    terrace: t.amenity.terrace,
    additional: v.additional,
    name: t.forms.name,
    phone: t.forms.phone,
    email: t.forms.email,
    preference: v.preference,
  };
  const errorText: Record<ValuationError, string> = {
    required: t.forms.required,
    invalidArea: v.invalidArea,
    invalidCount: v.invalidCount,
    invalidPhone: t.forms.invalidPhone,
    invalidEmail: t.forms.invalidEmail,
    acceptPrivacy: t.forms.acceptPrivacy,
  };

  const set = <K extends ValuationField>(k: K, val: ValuationData[K]) => {
    setData((d) => {
      const next = { ...d, [k]: val };
      if (k === 'municipality' && d.municipality !== val) next.zone = '';
      return next;
    });
    w.clearError(k);
  };

  const restart = () => {
    setData(EMPTY_VALUATION);
    w.reset();
  };

  const inv = (k: ValuationField) => ({
    'aria-invalid': !!errors[k] || undefined,
    'aria-describedby': errors[k] ? `${uid}-${k}-err` : undefined,
  });
  const err = (k: ValuationField) => (errors[k] ? errorText[errors[k]!] : undefined);
  const yesNo: { value: YesNo; label: string }[] = [
    { value: 'si', label: v.yes },
    { value: 'no', label: v.no },
  ];
  const typeLabel = (x: string) => t.type[x] ?? x;
  const display: ValuationData = { ...data, type: data.type ? typeLabel(data.type) : '' };
  const message = valuationMessage(display, {
    intro: v.message,
    steps,
    fields: labels,
    yes: v.yes,
    no: v.no,
    preferences: v.preferences,
    m2: t.common.m2,
  });

  const field = (k: ValuationField, label: string, input: ReactNode, opts: { optional?: boolean; className?: string; hint?: string } = {}) => (
    <div data-field={k} className={opts.className}>
      <Field label={label} id={`${uid}-${k}`} error={err(k)} optional={opts.optional}>
        {input}
      </Field>
      {opts.hint && !errors[k] && <p className="mt-1.5 text-[0.76rem] leading-snug text-muted">{opts.hint}</p>}
    </div>
  );

  const summaryRows: { step: number; title: string; rows: [string, string][] }[] = [
    {
      step: 0,
      title: steps[0],
      rows: [
        [labels.type, display.type],
        [labels.province, data.province],
        [labels.municipality, data.municipality],
        [labels.zone, data.zone],
        [labels.address, data.address],
      ],
    },
    {
      step: 1,
      title: steps[1],
      rows: [
        [labels.area, data.area ? `${data.area} ${t.common.m2}` : ''],
        [labels.bedrooms, data.bedrooms],
        [labels.bathrooms, data.bathrooms],
        [labels.condition, data.condition],
        [labels.elevator, data.elevator === 'si' ? v.yes : data.elevator === 'no' ? v.no : ''],
        [labels.garage, data.garage === 'si' ? v.yes : data.garage === 'no' ? v.no : ''],
        [labels.terrace, data.terrace === 'si' ? v.yes : data.terrace === 'no' ? v.no : ''],
        [labels.additional, data.additional],
      ],
    },
    {
      step: 2,
      title: steps[2],
      rows: [
        [labels.name, data.name],
        [labels.phone, data.phone],
        [labels.email, data.email],
        [labels.preference, data.preference ? v.preferences[data.preference] : ''],
      ],
    },
  ];

  return (
    <WizardShell
      wizard={w}
      className={className}
      title={v.formTitle}
      steps={steps}
      summaryTitle={v.summaryTitle}
      stepOf={v.stepOf}
      reviewLabel={v.review}
      restartLabel={v.restart}
      onRestart={restart}
    >
            {step === 0 && (
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                {field(
                  'province',
                  labels.province,
                  <select id={`${uid}-province`} className="field" value={data.province} onChange={(e) => set('province', e.target.value)} {...inv('province')}>
                    <option value="Cáceres">Cáceres</option>
                    <option value="Badajoz">Badajoz</option>
                    <option value={v.otherProvince}>{v.otherProvince}</option>
                  </select>,
                )}
                {field(
                  'municipality',
                  labels.municipality,
                  <>
                    <input
                      id={`${uid}-municipality`}
                      className="field"
                      list={`${uid}-municipalities`}
                      autoComplete="address-level2"
                      value={data.municipality}
                      onChange={(e) => set('municipality', e.target.value)}
                      {...inv('municipality')}
                    />
                    <datalist id={`${uid}-municipalities`}>
                      {municipalities.map((m) => (
                        <option key={m} value={m} />
                      ))}
                    </datalist>
                  </>,
                )}
                {field(
                  'zone',
                  labels.zone,
                  <>
                    <input id={`${uid}-zone`} className="field" list={`${uid}-zones`} value={data.zone} onChange={(e) => set('zone', e.target.value)} />
                    <datalist id={`${uid}-zones`}>
                      {zones.map((z) => (
                        <option key={z} value={z} />
                      ))}
                    </datalist>
                  </>,
                  { optional: true },
                )}
                {field(
                  'type',
                  labels.type,
                  <select id={`${uid}-type`} className="field" value={data.type} onChange={(e) => set('type', e.target.value)} {...inv('type')}>
                    <option value="">{v.select}</option>
                    {TYPES.map((x) => (
                      <option key={x} value={x}>
                        {typeLabel(x)}
                      </option>
                    ))}
                  </select>,
                )}
                {field(
                  'address',
                  labels.address,
                  <input
                    id={`${uid}-address`}
                    className="field"
                    autoComplete="street-address"
                    value={data.address}
                    onChange={(e) => set('address', e.target.value)}
                  />,
                  { optional: true, className: 'sm:col-span-2', hint: v.addressHint },
                )}
              </div>
            )}

            {step === 1 && (
              <div className="mt-6 grid gap-5 sm:grid-cols-3">
                {field(
                  'area',
                  `${labels.area} (${t.common.m2})`,
                  <input
                    id={`${uid}-area`}
                    className="field num"
                    inputMode="decimal"
                    value={data.area}
                    onChange={(e) => set('area', e.target.value)}
                    {...inv('area')}
                  />,
                )}
                {field(
                  'bedrooms',
                  labels.bedrooms,
                  <input
                    id={`${uid}-bedrooms`}
                    className="field num"
                    inputMode="numeric"
                    value={data.bedrooms}
                    onChange={(e) => set('bedrooms', e.target.value)}
                    {...inv('bedrooms')}
                  />,
                  { optional: true },
                )}
                {field(
                  'bathrooms',
                  labels.bathrooms,
                  <input
                    id={`${uid}-bathrooms`}
                    className="field num"
                    inputMode="numeric"
                    value={data.bathrooms}
                    onChange={(e) => set('bathrooms', e.target.value)}
                    {...inv('bathrooms')}
                  />,
                  { optional: true },
                )}
                <div className="sm:col-span-3">
                  <Choice
                    name="condition"
                    label={labels.condition}
                    optional
                    value={data.condition}
                    options={v.conditions.map((c) => ({ value: c, label: c }))}
                    onChange={(c) => set('condition', c)}
                  />
                </div>
                {(['elevator', 'garage', 'terrace'] as const).map((k) => (
                  <Choice key={k} name={k} label={labels[k]} optional value={data[k]} options={yesNo} onChange={(x) => set(k, x)} />
                ))}
                {field(
                  'additional',
                  labels.additional,
                  <textarea
                    id={`${uid}-additional`}
                    className="field"
                    rows={3}
                    placeholder={v.additionalPlaceholder}
                    value={data.additional}
                    onChange={(e) => set('additional', e.target.value)}
                  />,
                  { optional: true, className: 'sm:col-span-3' },
                )}
              </div>
            )}

            {step === 2 && (
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                {field(
                  'name',
                  labels.name,
                  <input id={`${uid}-name`} className="field" autoComplete="name" value={data.name} onChange={(e) => set('name', e.target.value)} {...inv('name')} />,
                  { className: 'sm:col-span-2' },
                )}
                {field(
                  'phone',
                  labels.phone,
                  <input
                    id={`${uid}-phone`}
                    className="field"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={data.phone}
                    onChange={(e) => set('phone', e.target.value)}
                    {...inv('phone')}
                  />,
                )}
                {field(
                  'email',
                  labels.email,
                  <input
                    id={`${uid}-email`}
                    className="field"
                    type="email"
                    autoComplete="email"
                    value={data.email}
                    onChange={(e) => set('email', e.target.value)}
                    {...inv('email')}
                  />,
                )}
                <div className="sm:col-span-2">
                  <Choice
                    name="preference"
                    label={labels.preference}
                    value={data.preference}
                    options={(['phone', 'whatsapp', 'email'] as const).map((k) => ({ value: k, label: v.preferences[k] }))}
                    onChange={(x) => set('preference', x)}
                    error={!!errors.preference}
                    errorText={err('preference')}
                  />
                </div>
                <div data-field="privacy" className="sm:col-span-2">
                  <PrivacyCheck checked={data.privacy} onChange={(b) => set('privacy', b)} error={err('privacy')} />
                </div>
              </div>
            )}

            {isSummary && (
              <div className="mt-2">
                <p className="text-[0.92rem] text-muted">{v.summaryText}</p>
                <div className="mt-6">
                  <SummaryGroups groups={summaryRows} onEdit={w.go} editLabel={v.edit} />
                </div>
                <div className="mt-8">
                  <DemoSendNotice text={message} subject={v.subject} />
                </div>
              </div>
            )}
    </WizardShell>
  );
}
