import { Component, type ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';
import { useI18n } from '../../i18n/I18nProvider';

/** Aviso cuando una página no puede cargarse (p. ej. una pestaña antigua tras un nuevo despliegue) */
function LoadError() {
  const { t } = useI18n();
  return (
    <section role="alert" className="container-x flex min-h-[60svh] flex-col items-start justify-center py-24">
      <h1 className="font-display text-[clamp(2.2rem,5vw,3.6rem)] leading-[1.02] font-semibold">{t.loadError.title}</h1>
      <p className="mt-5 max-w-md text-[1.05rem] text-ink-2/80">{t.loadError.text}</p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="mt-9 inline-flex h-12 items-center gap-2 rounded-[3px] bg-brand px-6 text-[0.95rem] font-semibold text-white transition-colors hover:bg-brand-600"
      >
        <RotateCcw className="size-4" />
        {t.loadError.cta}
      </button>
    </section>
  );
}

/**
 * Sin esto, un fallo al cargar o pintar una página deja la web en blanco.
 * Al cambiar resetKey (la ruta) el aviso desaparece sin volver a montar la página.
 */
export class PageErrorBoundary extends Component<{ children: ReactNode; resetKey: string }, { failed: boolean; key: string }> {
  state = { failed: false, key: this.props.resetKey };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  static getDerivedStateFromProps(props: { resetKey: string }, state: { failed: boolean; key: string }) {
    return props.resetKey !== state.key ? { failed: false, key: props.resetKey } : null;
  }

  componentDidCatch(error: unknown) {
    console.error(error);
  }

  render() {
    return this.state.failed ? <LoadError /> : this.props.children;
  }
}
