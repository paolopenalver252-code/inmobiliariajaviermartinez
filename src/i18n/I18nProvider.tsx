import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Lang } from '../services/catalog/types';
import { en } from './en';
import { es, type Dict } from './es';

interface I18nValue {
  lang: Lang;
  t: Dict;
  setLang: (l: Lang) => void;
  /** Elige el texto del idioma activo de un par { es, en } */
  pick: <T>(v: { es: T; en: T }) => T;
}

const I18nContext = createContext<I18nValue | null>(null);
const STORAGE_KEY = 'jm-idioma';

function initialLang(): Lang {
  if (typeof window === 'undefined') return 'es';
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'es';
  } catch {
    // Almacenamiento bloqueado (modo privado estricto, iframe de terceros…): sin esto la web se quedaba en blanco
    return 'es';
  }
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      window.localStorage.setItem(STORAGE_KEY, l);
    } catch {
      /* almacenamiento no disponible */
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo<I18nValue>(
    () => ({ lang, t: lang === 'en' ? en : es, setLang, pick: (v) => (lang === 'en' ? v.en : v.es) }),
    [lang, setLang],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n debe usarse dentro de I18nProvider');
  return ctx;
}
