import { useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../../i18n/I18nProvider';
import { formatNumber, formatPrice, shortPrice } from '../../lib/format';
import { placeLabel, propertyPath, typeLabel } from '../../lib/property';
import type { Property } from '../../services/catalog/types';
import { addBaseLayers, L } from './leaflet-setup';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/**
 * Mapa del catálogo: marcadores con precio en la posición aproximada publicada por la web original,
 * agrupación de marcadores próximos y sincronización con el listado (resaltado bidireccional).
 */
export default function CatalogMap({
  properties,
  highlighted,
  onHighlight,
  className = '',
}: {
  properties: Property[];
  highlighted: string | null;
  onHighlight: (id: string | null) => void;
  className?: string;
}) {
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const el = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const clusterRef = useRef<L.MarkerClusterGroup | null>(null);
  const markers = useRef(new Map<string, L.Marker>());
  const onHighlightRef = useRef(onHighlight);
  onHighlightRef.current = onHighlight;

  const located = useMemo(() => properties.filter((p) => p.location.approx), [properties]);
  const missing = properties.length - located.length;

  // Crear el mapa una sola vez
  useEffect(() => {
    if (!el.current || mapRef.current) return;
    const map = L.map(el.current, { zoomControl: true, scrollWheelZoom: true, attributionControl: true }).setView([39.4753, -6.3724], 13);
    addBaseLayers(map);
    const cluster = L.markerClusterGroup({
      showCoverageOnHover: false,
      spiderfyOnMaxZoom: true,
      maxClusterRadius: 72,
      iconCreateFunction: (c) => L.divIcon({ html: `<div>${c.getChildCount()}</div>`, className: 'jm-cluster', iconSize: [44, 44] }),
    });
    map.addLayer(cluster);
    mapRef.current = map;
    clusterRef.current = cluster;

    // Enlaces de las ventanas emergentes: navegación interna sin recargar
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[data-route]');
      if (a && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        navigate(a.dataset.route!);
      }
    };
    el.current.addEventListener('click', onClick);
    const node = el.current;
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(node);
    return () => {
      ro.disconnect();
      node.removeEventListener('click', onClick);
      map.remove();
      mapRef.current = null;
      clusterRef.current = null;
      markers.current.clear();
    };
  }, [navigate]);

  // Sincronizar marcadores con los resultados filtrados
  useEffect(() => {
    const map = mapRef.current;
    const cluster = clusterRef.current;
    if (!map || !cluster) return;
    cluster.clearLayers();
    markers.current.clear();
    for (const p of located) {
      const { lat, lng } = p.location.approx!;
      const icon = L.divIcon({
        className: 'jm-price-marker',
        html: `<span class="jm-price" data-status="${p.status}">${esc(shortPrice(p, lang))}</span>`,
        iconSize: [0, 0],
      });
      const m = L.marker([lat, lng], { icon, title: `${typeLabel(p, t)} · ${placeLabel(p)} · ${formatPrice(p, lang)}`, riseOnHover: true, keyboard: true });
      const photo = p.media.photos[0];
      const specs = [
        p.rooms.bedrooms !== null && `${p.rooms.bedrooms} ${t.common.rooms}`,
        p.rooms.bathrooms !== null && `${p.rooms.bathrooms} ${t.common.bathrooms.toLowerCase()}`,
        p.surface.built !== null && `${formatNumber(p.surface.built, lang)} m²`,
      ]
        .filter(Boolean)
        .join(' · ');
      const badge = p.status === 'reservado' ? `<span class="badge">${esc(t.status.reservado)}</span>` : p.isNew ? `<span class="badge">${esc(t.status.nuevo)}</span>` : '';
      m.bindPopup(
        `<div class="jm-popup-card">
          ${photo ? `<img src="${photo.thumb}" alt="" loading="lazy" />` : ''}
          <div class="body">
            ${badge}
            <div class="price">${esc(formatPrice(p, lang))}</div>
            <div class="place">${esc(typeLabel(p, t))} · ${esc(placeLabel(p))}</div>
            <div class="specs">${esc(specs)} · ${esc(t.common.ref)} ${esc(p.ref)}</div>
            <a class="cta" href="${propertyPath(p)}" data-route="${propertyPath(p)}">${esc(t.card.details)}</a>
            <div class="approx">${esc(t.map.approx)}</div>
          </div>
        </div>`,
        { className: 'jm-popup', closeButton: true, autoPanPadding: [24, 24], maxWidth: 260, minWidth: 260 },
      );
      m.on('mouseover', () => onHighlightRef.current(p.id));
      m.on('mouseout', () => onHighlightRef.current(null));
      m.on('popupopen', () => onHighlightRef.current(p.id));
      markers.current.set(p.id, m);
      cluster.addLayer(m);
    }
    if (located.length) {
      const bounds = L.latLngBounds(located.map((p) => [p.location.approx!.lat, p.location.approx!.lng] as [number, number]));
      map.fitBounds(bounds, { padding: [60, 60], maxZoom: 15, animate: false });
    }
  }, [located, lang, t]);

  // Resaltado desde el listado
  useEffect(() => {
    const cluster = clusterRef.current;
    if (!cluster) return;
    document.querySelectorAll('.jm-price.is-active, .jm-cluster.is-active, .leaflet-marker-icon.is-front').forEach((n) => n.classList.remove('is-active', 'is-front'));
    if (!highlighted) return;
    const m = markers.current.get(highlighted);
    if (!m) return;
    const parent = cluster.getVisibleParent(m) as L.Marker | null;
    const iconEl = (parent ?? m).getElement();
    if (!iconEl) return;
    iconEl.classList.add('is-front');
    if (parent && parent !== m) iconEl.classList.add('is-active');
    else iconEl.querySelector('.jm-price')?.classList.add('is-active');
  }, [highlighted, located]);

  return (
    <div className={`relative ${className}`}>
      <div ref={el} className="jm-map h-full w-full" role="region" aria-label={t.map.label} />
      {missing > 0 && (
        <p className="pointer-events-none absolute left-3 top-3 z-[500] bg-white/95 px-3 py-1.5 text-[0.75rem] text-ink-2">{t.map.missing(missing)}</p>
      )}
    </div>
  );
}
