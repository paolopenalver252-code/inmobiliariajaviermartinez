import { Info } from 'lucide-react';
import { useId, useMemo, useState, type ReactNode } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import { formatEuro } from '../../lib/format';
import {
  EMPTY_SHOPPER,
  NEED_KEYS,
  SHOPPER_STEP_FIELDS,
  shopperMessage,
  shopperSummary,
  validateShopperStep,
  type BuyerKind,
  type Financing,
  type Need,
  type ShopperData,
  type ShopperError,
  type ShopperField,
  type ShopperLabels,
  type Timeframe,
} from '../../lib/shopper';
import { allProperties } from '../../services/catalog/repository';
import { DemoSendNotice, Field, PrivacyCheck } from '../forms/ContactForm';
import { Choice, SummaryGroups, useWizard, WizardShell } from '../forms/Wizard';

const TYPES = ['Piso', 'Casa', 'Chalet', 'Ático', 'Dúplex', 'Local', 'Terreno', 'Garaje', 'Otro'];
const uniq = (a: string[]) => [...new Set(a.filter(Boolean))].sort((x, y) => x.localeCompare(y, 'es'));

/**
 * Búsqueda personalizada en cuatro pasos para el servicio de Personal Shopper Inmobiliario.
 * No envía nada ni lo registra en un CRM: el resumen final se remite a Javier por WhatsApp o correo.
 */
export function ShopperWizard({ initial, prefilled = false, className = '' }: { initial?: Partial<ShopperData>; prefilled?: boolean; className?: string }) {
  const { t, lang } = useI18n();
  const uid = useId();
  const s = t.shopper;
  const [data, setData] = useState<ShopperData>(() => ({ ...EMPTY_SHOPPER, ...initial }));
  const w = useWizard<ShopperField, ShopperError>({ stepFields: SHOPPER_STEP_FIELDS, validate: (step) => validateShopperStep(step, data) });
  const { step, errors, isSummary } = w;

  const catalog = allProperties();
  const municipalities = useMemo(() => uniq(catalog.map((p) => p.location.municipality)), [catalog]);
  const zones = useMemo(
    () => uniq(catalog.filter((p) => !data.municipality || p.location.municipality === data.municipality).map((p) => p.location.zone)),
    [catalog, data.municipality],
  );

  const fields: ShopperLabels['fields'] = {
    buyer: s.buyer,
    province: t.search.province,
    municipality: t.search.municipality,
    zones: s.zones,
    type: t.search.type,
    budgetMin: s.budgetMin,
    budgetMax: s.budgetMax,
    financing: s.financing,
    timeframe: s.timeframe,
    bedrooms: s.bedrooms,
    bathrooms: s.bathrooms,
    areaMin: s.areaMin,
    garage: t.amenity.garage,
    elevator: t.amenity.elevator,
    terrace: t.amenity.terrace,
    garden: s.garden,
    condition: s.condition,
    mustHave: s.mustHave,
    notes: s.notes,
    name: t.forms.name,
    phone: t.forms.phone,
    email: t.forms.email,
    preference: t.valuation.preference,
  };
  const labels: ShopperLabels = {
    intro: s.message,
    steps: s.steps,
    fields,
    buyers: s.buyers,
    financing: s.financingOptions,
    timeframes: s.timeframes,
    needs: s.need,
    preferences: t.valuation.preferences,
    type: (x) => t.type[x] ?? x,
    euro: (n) => formatEuro(n, lang),
    m2: t.common.m2,
    plus: (v) => t.search.plus(Number(v)),
  };
  const errorText: Record<ShopperError, string> = {
    required: t.forms.required,
    invalidBudget: s.invalidBudget,
    budgetOrder: s.budgetOrder,
    invalidArea: t.valuation.invalidArea,
    invalidCount: t.valuation.invalidCount,
    invalidPhone: t.forms.invalidPhone,
    invalidEmail: t.forms.invalidEmail,
    acceptPrivacy: t.forms.acceptPrivacy,
  };

  const set = <K extends ShopperField>(k: K, val: ShopperData[K]) => {
    setData((d) => ({ ...d, [k]: val }));
    w.clearError(k);
  };
  const err = (k: ShopperField) => (errors[k] ? errorText[errors[k]!] : undefined);
  const inv = (k: ShopperField) => ({ 'aria-invalid': !!errors[k] || undefined, 'aria-describedby': errors[k] ? `${uid}-${k}-err` : undefined });
  const restart = () => {
    setData(EMPTY_SHOPPER);
    w.reset();
  };

  const field = (k: ShopperField, label: string, input: ReactNode, opts: { optional?: boolean; className?: string; hint?: string } = {}) => (
    <div data-field={k} className={opts.className}>
      <Field label={label} id={`${uid}-${k}`} error={err(k)} optional={opts.optional}>
        {input}
      </Field>
      {opts.hint && !errors[k] && <p className="mt-1.5 text-[0.76rem] leading-snug text-muted">{opts.hint}</p>}
    </div>
  );
  const text = (k: 'municipality' | 'zones' | 'budgetMin' | 'budgetMax' | 'areaMin' | 'name' | 'phone' | 'email', extra: Record<string, unknown> = {}) => (
    <input id={`${uid}-${k}`} className="field" value={data[k]} onChange={(e) => set(k, e.target.value)} {...inv(k)} {...extra} />
  );
  const counts = (max: number) => Array.from({ length: max }, (_, i) => ({ value: String(i + 1), label: t.search.plus(i + 1) }));

  return (
    <WizardShell
      wizard={w}
      className={className}
      title={s.formName}
      steps={s.steps}
      summaryTitle={s.summaryTitle}
      stepOf={t.valuation.stepOf}
      reviewLabel={s.review}
      restartLabel={s.restart}
      onRestart={restart}
    >
      {step === 0 && (
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {prefilled && (
            <p className="flex gap-2.5 border-l-2 border-brand bg-bone p-3.5 text-[0.85rem] leading-snug text-ink-2 sm:col-span-2">
              <Info className="mt-0.5 size-4 shrink-0 text-brand" />
              {s.prefilled}
            </p>
          )}
          <div className="sm:col-span-2">
            <Choice<BuyerKind>
              name="buyer"
              label={s.buyer}
              value={data.buyer}
              options={(['particular', 'empresa'] as const).map((k) => ({ value: k, label: s.buyers[k] }))}
              onChange={(x) => set('buyer', x)}
            />
          </div>
          {field(
            'province',
            t.search.province,
            <select id={`${uid}-province`} className="field" value={data.province} onChange={(e) => set('province', e.target.value)} {...inv('province')}>
              <option value="Cáceres">Cáceres</option>
              <option value="Badajoz">Badajoz</option>
              <option value={t.valuation.otherProvince}>{t.valuation.otherProvince}</option>
            </select>,
          )}
          {field(
            'municipality',
            t.search.municipality,
            <>
              {text('municipality', { list: `${uid}-municipalities`, autoComplete: 'address-level2' })}
              <datalist id={`${uid}-municipalities`}>
                {municipalities.map((m) => (
                  <option key={m} value={m} />
                ))}
              </datalist>
            </>,
          )}
          {field(
            'zones',
            s.zones,
            <>
              {text('zones', { list: `${uid}-zones-list` })}
              <datalist id={`${uid}-zones-list`}>
                {zones.map((z) => (
                  <option key={z} value={z} />
                ))}
              </datalist>
            </>,
            { optional: true, hint: s.zonesHint },
          )}
          {field(
            'type',
            t.search.type,
            <select id={`${uid}-type`} className="field" value={data.type} onChange={(e) => set('type', e.target.value)} {...inv('type')}>
              <option value="">{t.valuation.select}</option>
              {TYPES.map((x) => (
                <option key={x} value={x}>
                  {t.type[x] ?? x}
                </option>
              ))}
            </select>,
          )}
        </div>
      )}

      {step === 1 && (
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {field('budgetMin', s.budgetMin, text('budgetMin', { inputMode: 'numeric', className: 'field num', placeholder: '90.000' }), { optional: true })}
          {field('budgetMax', s.budgetMax, text('budgetMax', { inputMode: 'numeric', className: 'field num', placeholder: '150.000' }))}
          <div className="sm:col-span-2">
            <Choice<Financing>
              name="financing"
              label={s.financing}
              value={data.financing}
              options={(['si', 'no', 'nose'] as const).map((k) => ({ value: k, label: s.financingOptions[k] }))}
              onChange={(x) => set('financing', x)}
              error={!!errors.financing}
              errorText={err('financing')}
            />
            {data.financing === 'si' && <p className="mt-2 text-[0.8rem] leading-snug text-muted">{s.financingHint}</p>}
          </div>
          <div className="sm:col-span-2">
            <Choice<Timeframe>
              name="timeframe"
              label={s.timeframe}
              optional
              value={data.timeframe}
              options={(['lt3', '3-6', '6-12', 'gt12', 'open'] as const).map((k) => ({ value: k, label: s.timeframes[k] }))}
              onChange={(x) => set('timeframe', x)}
            />
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div data-field="bedrooms">
            <Choice name="bedrooms" label={s.bedrooms} optional size="sm" value={data.bedrooms} options={counts(5)} onChange={(x) => set('bedrooms', x)} error={!!errors.bedrooms} errorText={err('bedrooms')} />
          </div>
          <div data-field="bathrooms">
            <Choice name="bathrooms" label={s.bathrooms} optional size="sm" value={data.bathrooms} options={counts(3)} onChange={(x) => set('bathrooms', x)} error={!!errors.bathrooms} errorText={err('bathrooms')} />
          </div>
          {field('areaMin', s.areaMin, text('areaMin', { inputMode: 'decimal', className: 'field num' }), { optional: true })}
          <div className="hidden sm:block" />
          {NEED_KEYS.map((k) => (
            <Choice<Need>
              key={k}
              name={k}
              label={k === 'garden' ? s.garden : t.amenity[k]}
              optional
              size="sm"
              value={data[k]}
              options={(['imprescindible', 'preferible', 'indiferente'] as const).map((n) => ({ value: n, label: s.need[n] }))}
              onChange={(x) => set(k, x)}
            />
          ))}
          <div className="sm:col-span-2">
            <Choice
              name="condition"
              label={s.condition}
              optional
              value={data.condition}
              options={[...t.valuation.conditions, t.common.any].map((c) => ({ value: c, label: c }))}
              onChange={(x) => set('condition', x)}
            />
          </div>
          {field(
            'mustHave',
            s.mustHave,
            <textarea id={`${uid}-mustHave`} className="field" rows={2} placeholder={s.mustHavePlaceholder} value={data.mustHave} onChange={(e) => set('mustHave', e.target.value)} />,
            { optional: true, className: 'sm:col-span-2' },
          )}
          {field(
            'notes',
            s.notes,
            <textarea id={`${uid}-notes`} className="field" rows={3} placeholder={s.notesPlaceholder} value={data.notes} onChange={(e) => set('notes', e.target.value)} />,
            { optional: true, className: 'sm:col-span-2' },
          )}
        </div>
      )}

      {step === 3 && (
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {field('name', t.forms.name, text('name', { autoComplete: 'name' }), { className: 'sm:col-span-2' })}
          {field('phone', t.forms.phone, text('phone', { type: 'tel', inputMode: 'tel', autoComplete: 'tel' }))}
          {field('email', t.forms.email, text('email', { type: 'email', autoComplete: 'email' }))}
          <div className="sm:col-span-2">
            <Choice
              name="preference"
              label={t.valuation.preference}
              value={data.preference}
              options={(['phone', 'whatsapp', 'email'] as const).map((k) => ({ value: k, label: t.valuation.preferences[k] }))}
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
          <p className="text-[0.92rem] text-muted">{s.summaryText}</p>
          <div className="mt-6">
            <SummaryGroups groups={shopperSummary(data, labels)} onEdit={w.go} editLabel={t.valuation.edit} columns="md:grid-cols-2" />
          </div>
          <div className="mt-8">
            <DemoSendNotice text={shopperMessage(data, labels)} subject={s.subject} />
          </div>
        </div>
      )}
    </WizardShell>
  );
}
