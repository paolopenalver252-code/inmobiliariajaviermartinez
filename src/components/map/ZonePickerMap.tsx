import { useEffect, useMemo, useRef } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import { formatPrice } from '../../lib/format';
import { typeLabel } from '../../lib/property';
import { inZone, type ZoneKey } from '../../lib/zones';
import type { Property } from '../../services/catalog/types';
import { addBaseLayers, L } from './leaflet-setup';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

type ZoneMarker = L.Marker & { jmProperty?: Property };

/**
 * Mapa para elegir zona en el buscador: un punto por inmueble en la posición aproximada que publica
 * la web original, rotulado con su zona. Al pulsarlo se elige esa zona; la zona elegida (o la que
 * se señala en la lista) se resalta en rojo, también dentro de las agrupaciones.
 */
export default function ZonePickerMap({
  properties,
  selected,
  hovered,
  focus,
  onSelect,
  className = '',
}: {
  properties: Property[];
  selected: ZoneKey;
  hovered: ZoneKey | null;
  /** Cambia cuando se elige desde la lista: el mapa se encuadra en esa selección */
  focus: { key: ZoneKey; n: number };
  onSelect: (key: ZoneKey) => void;
  className?: string;
}) {
  const { t, lang } = useI18n();
  const el = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const clusterRef = useRef<L.MarkerClusterGroup | null>(null);
  const markers = useRef<ZoneMarker[]>([]);
  const lit = useRef<(p: Property) => boolean>(() => false);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  const located = useMemo(() => properties.filter((p) => p.location.approx), [properties]);
  const missing = properties.length - located.length;

  const fit = (list: Property[], smooth: boolean) => {
    const map = mapRef.current;
    if (!map) return;
    // Sin vuelo animado si el sistema pide reducir el movimiento
    const animate = smooth && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!list.length) {
      map.setView([39.4753, -6.3724], 12, { animate });
      return;
    }
    const bounds = L.latLngBounds(list.map((p) => [p.location.approx!.lat, p.location.approx!.lng] as [number, number]));
    map.flyToBounds(bounds, { padding: [56, 56], maxZoom: 15, animate, duration: 0.6 });
  };

  // Crear el mapa una sola vez
  useEffect(() => {
    if (!el.current || mapRef.current) return;
    const map = L.map(el.current, { zoomControl: true, scrollWheelZoom: true }).setView([39.4753, -6.3724], 12);
    addBaseLayers(map);
    const cluster = L.markerClusterGroup({
      showCoverageOnHover: false,
      spiderfyOnMaxZoom: true,
      maxClusterRadius: 84,
      iconCreateFunction: (c) => {
        const on = c.getAllChildMarkers().some((m) => {
          const p = (m as ZoneMarker).jmProperty;
          return p ? lit.current(p) : false;
        });
        return L.divIcon({ html: `<div>${c.getChildCount()}</div>`, className: `jm-cluster${on ? ' is-active' : ''}`, iconSize: [44, 44] });
      },
    });
    map.addLayer(cluster);
    mapRef.current = map;
    clusterRef.current = cluster;
    const node = el.current;
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(node);
    return () => {
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      clusterRef.current = null;
      markers.current = [];
    };
  }, []);

  // Marcadores: uno por inmueble con posición publicada
  useEffect(() => {
    const cluster = clusterRef.current;
    if (!cluster) return;
    cluster.clearLayers();
    markers.current = located.map((p) => {
      const { lat, lng } = p.location.approx!;
      const place = p.location.zone || p.location.municipality;
      const detail = [typeLabel(p, t), p.rooms.bedrooms !== null && `${p.rooms.bedrooms} ${t.common.rooms}`, formatPrice(p, lang)].filter(Boolean).join(' · ');
      const m: ZoneMarker = L.marker([lat, lng], {
        icon: zoneIcon(place, p.location.municipality, false),
        title: `${place}, ${p.location.municipality} · ${detail}`,
        riseOnHover: true,
        keyboard: true,
      });
      m.jmProperty = p;
      m.bindTooltip(`<strong>${esc(place)}</strong> · ${esc(p.location.municipality)}<br>${esc(detail)}`, {
        className: 'jm-zone-tip',
        direction: 'top',
        offset: [0, -48],
        opacity: 1,
      });
      m.on('click', () => onSelectRef.current(`${p.location.municipality}::${p.location.zone}`));
      return m;
    });
    cluster.addLayers(markers.current);
    fit(located, false);
  }, [located, lang, t]);

  // Resaltado: zona elegida y zona señalada en la lista. Se cambian clases sobre los elementos ya
  // pintados (sin recrearlos), para no perder un clic que esté en curso sobre un punto o un grupo
  useEffect(() => {
    lit.current = (p) => (!!selected && inZone(p, selected)) || (!!hovered && inZone(p, hovered));
    const cluster = clusterRef.current;
    const groups = new Map<L.Marker, boolean>();
    for (const m of markers.current) {
      const p = m.jmProperty!;
      const on = lit.current(p);
      // Icono que Leaflet usará si vuelve a pintar el punto (al deshacer un grupo)
      m.options.icon = zoneIcon(p.location.zone || p.location.municipality, p.location.municipality, on);
      m.getElement()?.querySelector('.jm-zone')?.classList.toggle('is-active', on);
      m.setZIndexOffset(on ? 1000 : 0);
      const parent = cluster?.getVisibleParent(m) as L.Marker | null;
      if (parent && parent !== m) groups.set(parent, (groups.get(parent) ?? false) || on);
    }
    for (const [g, on] of groups) g.getElement()?.classList.toggle('is-active', on);
  }, [selected, hovered, located]);

  // Encuadre al elegir desde la lista
  useEffect(() => {
    if (!focus.n) return;
    fit(
      located.filter((p) => inZone(p, focus.key)),
      true,
    );
  }, [focus, located]);

  return (
    <div className={`relative ${className}`}>
      <div ref={el} className="jm-map h-full w-full" role="region" aria-label={t.search.mapLabel} />
      {missing > 0 && (
        <p className="pointer-events-none absolute bottom-6 left-3 z-[500] bg-white/95 px-3 py-1.5 text-[0.75rem] text-ink-2">{t.map.missing(missing)}</p>
      )}
    </div>
  );
}

function zoneIcon(zone: string, municipality: string, on: boolean) {
  return L.divIcon({
    className: 'jm-price-marker',
    html: `<span class="jm-zone${on ? ' is-active' : ''}"><strong>${esc(zone)}</strong><small>${esc(municipality)}</small></span>`,
    iconSize: [0, 0],
  });
}
