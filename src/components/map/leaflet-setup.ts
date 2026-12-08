import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet.markercluster';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import './map.css';

/**
 * Proveedor cartográfico: teselas estándar de OpenStreetMap.
 * Su política de uso (https://operations.osmfoundation.org/policies/tiles/) exige atribución visible
 * y un uso moderado: es adecuado para esta demo privada, pero no para un sitio en producción con tráfico.
 * Antes de publicar hay que contratar un proveedor con plan comercial (MapTiler, Stadia, Thunderforest…)
 * y sustituir TILE_URL y ATTRIBUTION por los suyos. (Las teselas gratuitas de CARTO exigen ya clave de API.)
 */
export const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
export const ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">Colaboradores de OpenStreetMap</a>';

export function addBaseLayers(map: L.Map) {
  L.tileLayer(TILE_URL, { attribution: ATTRIBUTION, maxZoom: 19, className: 'jm-tiles' }).addTo(map);
}

export { L };
