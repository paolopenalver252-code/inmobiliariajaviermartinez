import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { company } from '../data/company';

interface SeoOptions {
  title: string;
  description?: string;
  image?: string;
  /** Datos estructurados schema.org */
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

const SITE = company.name;

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/** Metadatos por página. La demo siempre se marca como noindex hasta su publicación autorizada. */
export function useSeo({ title, description, image, jsonLd }: SeoOptions) {
  const { pathname } = useLocation();
  const json = jsonLd ? JSON.stringify(jsonLd) : '';
  useEffect(() => {
    const full = title.includes(SITE) ? title : `${title} · ${SITE}`;
    document.title = full;
    if (description) {
      setMeta('name', 'description', description);
      setMeta('property', 'og:description', description);
    }
    setMeta('property', 'og:title', full);
    setMeta('property', 'og:url', window.location.origin + pathname);
    if (image) setMeta('property', 'og:image', new URL(image, window.location.origin).href);
    setMeta('name', 'robots', 'noindex, nofollow, noarchive');

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = window.location.origin + pathname;

    const id = 'jm-jsonld';
    document.getElementById(id)?.remove();
    if (json) {
      const s = document.createElement('script');
      s.type = 'application/ld+json';
      s.id = id;
      s.textContent = json;
      document.head.appendChild(s);
    }
  }, [title, description, image, json, pathname]);
}

export const agentJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'RealEstateAgent',
  name: company.name,
  founder: company.agent,
  telephone: '+34 661 71 28 77',
  email: company.email,
  areaServed: { '@type': 'City', name: 'Cáceres' },
  address: {
    '@type': 'PostalAddress',
    streetAddress: company.address.street,
    postalCode: company.address.postalCode,
    addressLocality: company.address.city,
    addressRegion: company.address.region,
    addressCountry: company.address.country,
  },
};
