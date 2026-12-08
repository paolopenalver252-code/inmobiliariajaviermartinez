import { useEffect, useRef } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import type { Coordinates } from '../../services/catalog/types';
import { addBaseLayers, L } from './leaflet-setup';

/**
 * Ubicación aproximada de un inmueble: se muestra un área (no un punto exacto) alrededor de la
 * posición que la web original publica «aproximada por deseo del anunciante».
 */
export default function PropertyMap({ center, className = '' }: { center: Coordinates; className?: string }) {
  const { t } = useI18n();
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!el.current) return;
    const map = L.map(el.current, { scrollWheelZoom: false, dragging: !L.Browser.mobile, zoomControl: true }).setView([center.lat, center.lng], 15);
    addBaseLayers(map);
    L.circle([center.lat, center.lng], { radius: 260, color: '#e1001e', weight: 2, fillColor: '#e1001e', fillOpacity: 0.12 }).addTo(map);
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(el.current);
    return () => {
      ro.disconnect();
      map.remove();
    };
  }, [center.lat, center.lng]);
  return <div ref={el} className={`jm-map ${className}`} role="region" aria-label={t.map.label} />;
}
