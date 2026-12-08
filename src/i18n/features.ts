import type { Lang } from '../services/catalog/types';

/** Traducción de las características tal como las publica la ficha original */
const EXACT: Record<string, string> = {
  Nuevo: 'New build',
  Exterior: 'Exterior-facing',
  'Cocina con electrodomésticos': 'Kitchen with appliances',
  Amueblado: 'Furnished',
  'Suelo de tarima': 'Floorboards',
  Ascensor: 'Lift',
  'Calefacción individual': 'Individual heating',
  'Aire acondicionado split': 'Split air conditioning',
  'Agua caliente individual': 'Individual hot water',
  'Alta suministros realizada': 'Utilities connected',
  'Buen estado': 'Good condition',
  Libre: 'Vacant',
  'Cocina amueblada': 'Fitted kitchen',
  'Suelo de gres': 'Stoneware floors',
  'Acceso adaptado movilidad reducida': 'Step-free access',
  'Garaje incluido': 'Garage included',
  'Para reformar': 'Needs renovation',
  'Cocina sin amueblar': 'Unfitted kitchen',
  'Orientación este - oeste': 'East–west aspect',
  'Más de 30 años': 'Over 30 years old',
  Balcón: 'Balcony',
  Trastero: 'Storage room',
  'Energía calefacción gas natural': 'Natural gas heating',
  'Energía agua gas natural': 'Natural gas hot water',
  'Suelo de mármol': 'Marble floors',
  'Semi reformado': 'Partly renovated',
  'Garaje cubierto': 'Covered garage',
  'Suelo de parquet': 'Parquet floors',
  'Calefacción central': 'Central heating',
  'Agua caliente centralizada': 'Central hot water',
  'Incluye agua': 'Water included',
  'Estado de origen': 'Original condition',
  'Cocina semi amueblada': 'Partly fitted kitchen',
  'Acepta animales': 'Pets allowed',
  Reformado: 'Renovated',
  Patio: 'Patio',
  'Energía calefacción eléctrica': 'Electric heating',
  'Aire acondicionado centralizado': 'Central air conditioning',
  'En trámite': 'In progress',
  'Se desconoce': 'Unknown',
  'Inspección técnica del edificio (ite)': 'Building technical inspection (ITE)',
  'Certificado de presencia o ausencia de amianto': 'Asbestos presence certificate',
};

const PATTERNS: [RegExp, (m: RegExpMatchArray) => string][] = [
  [/^(\d+) m² Construidos$/, (m) => `${m[1]} m² built`],
  [/^(\d+) m² Útiles$/, (m) => `${m[1]} m² usable`],
  [/^(\d+) m² Metros de parcela$/, (m) => `${m[1]} m² plot`],
  [/^(\d+) m² Metros de jardín$/, (m) => `${m[1]} m² garden`],
  [/^(\d+) m² De terraza$/, (m) => `${m[1]} m² terrace`],
  [/^(\d+) m² De garaje$/, (m) => `${m[1]} m² garage`],
  [/^(\d+) Dormitorios$/, (m) => `${m[1]} bedrooms`],
  [/^(\d+) Baños$/, (m) => `${m[1]} bathrooms`],
  [/^(\d+) Aseos$/, (m) => `${m[1]} toilets`],
  [/^(\d+) Armarios$/, (m) => `${m[1]} built-in wardrobes`],
  [/^(\d+) Garajes$/, (m) => `${m[1]} garage space${m[1] === '1' ? '' : 's'}`],
  [/^(\d+) Terraza\(s\)$/, (m) => `${m[1]} terrace${m[1] === '1' ? '' : 's'}`],
  [/^(\d+) Plantas del edificio$/, (m) => `${m[1]}-storey building`],
  [/^Planta (\d+)$/, (m) => `Floor ${m[1]}`],
  [/^Entre (\d+) y (\d+) años$/, (m) => `${m[1]}–${m[2]} years old`],
  [/^(\d{4})$/, (m) => `Built ${m[1]}`],
  [/^Gastos de comunidad\/mes de (\d+) €$/, (m) => `Community fees €${m[1]}/month`],
  [/^Ibi: (\d+) €$/, (m) => `Property tax (IBI) €${m[1]}`],
];

/** Mejora la lectura en español de algunos textos de la ficha (p. ej. "1985" → "Año 1985") */
const ES_PATTERNS: [RegExp, (m: RegExpMatchArray) => string][] = [
  [/^(\d{4})$/, (m) => `Año de construcción ${m[1]}`],
  [/^(\d+) Terraza\(s\)$/, (m) => `${m[1]} ${m[1] === '1' ? 'terraza' : 'terrazas'}`],
  [/^1 Garajes$/, () => '1 plaza de garaje'],
  [/^Ibi: (\d+) €$/, (m) => `IBI: ${m[1]} €`],
];

export function translateFeature(s: string, lang: Lang): string {
  if (lang === 'es') {
    for (const [re, fn] of ES_PATTERNS) {
      const m = s.match(re);
      if (m) return fn(m);
    }
    return s;
  }
  if (EXACT[s]) return EXACT[s];
  for (const [re, fn] of PATTERNS) {
    const m = s.match(re);
    if (m) return fn(m);
  }
  return s;
}
