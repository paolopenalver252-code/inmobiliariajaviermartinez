import { FileDown, LoaderCircle } from 'lucide-react';
import { useState } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import { propertyPath } from '../../lib/property';
import type { Property } from '../../services/catalog/types';

/** «Descargar ficha PDF»: genera el dossier del inmueble en el navegador (jsPDF bajo demanda) */
export function PdfButton({ p, className = '' }: { p: Property; className?: string }) {
  const { t, lang } = useI18n();
  const [state, setState] = useState<'idle' | 'busy' | 'error'>('idle');
  return (
    <button
      type="button"
      disabled={state === 'busy'}
      onClick={async () => {
        setState('busy');
        try {
          const { downloadPropertySheet } = await import('../../lib/pdf/propertySheet');
          await downloadPropertySheet(p, { lang, t, url: window.location.origin + propertyPath(p) });
          setState('idle');
        } catch (e) {
          console.error(e);
          setState('error');
        }
      }}
      className={`inline-flex h-10 items-center gap-2 rounded-[3px] bg-ink px-4 text-[0.85rem] font-semibold text-white transition-colors hover:bg-ink-2 disabled:opacity-70 ${className}`}
      aria-live="polite"
    >
      {state === 'busy' ? <LoaderCircle className="size-4 animate-spin" /> : <FileDown className="size-4" />}
      {state === 'busy' ? (
        t.pdf.busy
      ) : state === 'error' ? (
        t.pdf.error
      ) : (
        <>
          {/* En móvil, texto corto para que PDF, compartir y favorito quepan en una fila */}
          <span className="sm:hidden">{t.pdf.ctaShort}</span>
          <span className="max-sm:hidden">{t.pdf.cta}</span>
        </>
      )}
    </button>
  );
}
