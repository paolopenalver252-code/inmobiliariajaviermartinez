/**
 * Información corporativa real de Javier Marín Inmobiliaria, recopilada de
 * https://www.javiermarininmobiliaria.es (apartados "Sobre mí", "Ofrecer propiedad",
 * "Personal shopper" y "Contactar"). Las traducciones al inglés respetan el texto original.
 */

export const company = {
  name: 'Javier Marín Inmobiliaria',
  agent: 'Javier Marín Juez',
  tagline: { es: 'Un nuevo concepto inmobiliario', en: 'A new concept in real estate' },
  phone: '661 71 28 77',
  phoneHref: 'tel:+34661712877',
  whatsapp: '34661712877',
  email: 'info@javiermarininmobiliaria.es',
  address: { street: 'Plaza de Noruega', postalCode: '10005', city: 'Cáceres', region: 'Extremadura', country: 'ES' },
  licence: { national: '20.944', provincial: '93' },
  since: 2000,
  website: 'https://www.javiermarininmobiliaria.es',
  legal: {
    privacy: 'https://www.javiermarininmobiliaria.es/privacidad',
    notice: 'https://www.javiermarininmobiliaria.es/privacidad#aviso-legal',
    cookies: 'https://www.javiermarininmobiliaria.es/privacidad#politica-cookies',
  },
};

export const whatsappUrl = (text?: string) =>
  `https://wa.me/${company.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export const mailtoUrl = (subject: string, body: string) =>
  `mailto:${company.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

type T = { es: string; en: string };
type TL = { es: string[]; en: string[] };

export interface AboutChapter {
  id: string;
  title: T;
  lead: T;
  body: TL;
  photo: string;
}

/** Los cuatro apartados originales de "Sobre mí" */
export const aboutChapters: AboutChapter[] = [
  {
    id: 'de-donde-vengo',
    title: { es: 'De dónde vengo', en: 'Where I come from' },
    lead: {
      es: 'Hola, soy Javier Marín Juez y a partir de este momento mi objetivo es convertirme en tu agente inmobiliario, tanto si necesitas comprar como si necesitas vender.',
      en: 'Hello, I’m Javier Marín Juez, and from now on my goal is to become your estate agent, whether you need to buy or to sell.',
    },
    body: {
      es: [
        'De la mano de Unicasa llegué a Cáceres en el año 2000 como director de la oficina que esta empresa malagueña abría en la ciudad. Con ella conocí el sector en Madrid, Alicante, Murcia y Albacete, ya no como agente sino como director comercial de 20 oficinas inmobiliarias repartidas entre estas cuatro ciudades, Cáceres y Badajoz.',
        'En 2008 Urvicasa me brindó la oportunidad de trabajar en su departamento comercial para vender promociones ya terminadas (Residencial Nereida, Residencial Atenea y Residencial Selene) y comercializar nuevos proyectos en Cáceres (Edificio Ares y Edificio Alius).',
      ],
      en: [
        'With Unicasa I arrived in Cáceres in 2000 as manager of the office this Málaga-based company was opening in the city. With them I got to know the market in Madrid, Alicante, Murcia and Albacete, no longer as an agent but as sales director for 20 estate agencies across those four cities, Cáceres and Badajoz.',
        'In 2008 Urvicasa gave me the opportunity to join its sales department to sell completed developments (Residencial Nereida, Residencial Atenea and Residencial Selene) and to market new projects in Cáceres (Edificio Ares and Edificio Alius).',
      ],
    },
    photo: '/images/marca/javier-1.webp',
  },
  {
    id: 'a-donde-voy',
    title: { es: 'A dónde voy', en: 'Where I’m going' },
    lead: {
      es: 'Después de todos estos años en el sector me he establecido una serie de valores de obligado cumplimiento. Valores que quiero que identifiquen mi trabajo como profesional inmobiliario.',
      en: 'After all these years in the sector I have set myself a series of values that I am bound to uphold. Values I want to define my work as a property professional.',
    },
    body: {
      es: ['Soy consciente de que cumplir todos estos valores no es tarea fácil, pero no entiendo hacer mi trabajo de otra manera.'],
      en: ['I know that living up to all these values is no easy task, but I can’t imagine doing my job any other way.'],
    },
    photo: '/images/marca/javier-2.webp',
  },
  {
    id: 'que-os-puedo-ofrecer',
    title: { es: 'Qué os puedo ofrecer', en: 'What I can offer you' },
    lead: {
      es: 'No he dejado de formarme dentro del sector inmobiliario ni de aprender de otros compañeros y de los clientes, compradores o vendedores, con el afán de ofrecer un buen servicio a mis clientes actuales y futuros.',
      en: 'I have never stopped training in the property sector or learning from colleagues and from clients, buyers and sellers alike, in order to offer a good service to my current and future clients.',
    },
    body: {
      es: [
        'Hoy más que nunca se hace necesario contar con los servicios de un API (Agente de la Propiedad Inmobiliaria). Como profesional colegiado, mi número de colegiado es el 20.944 a nivel nacional y el 93 a nivel de la provincia de Cáceres.',
      ],
      en: [
        'Today more than ever it pays to work with an API (registered estate agent). As a registered professional, my membership number is 20.944 nationally and 93 in the province of Cáceres.',
      ],
    },
    photo: '/images/marca/javier-3.webp',
  },
  {
    id: 'que-os-pido',
    title: { es: 'Qué os pido', en: 'What I ask of you' },
    lead: {
      es: 'Tan solo os pido que confiéis en mí, en mi formación y en mi experiencia. Y que esta confianza se traduzca en dejarme trabajar para vosotros como Agente Único.',
      en: 'All I ask is that you trust me, my training and my experience. And that this trust translates into letting me work for you as your Sole Agent.',
    },
    body: {
      es: [
        'Con un Agente Único ya no necesitaréis contactar con más agencias: tendréis a todos mis clientes que buscan una vivienda como la vuestra y, además, a los compradores de los demás Agentes de la Propiedad Inmobiliaria y agencias que colaboran conmigo. Así de sencillo.',
      ],
      en: [
        'With a Sole Agent you won’t need to contact other agencies: you’ll reach all my clients looking for a home like yours, plus the buyers of the other registered agents and agencies who work with me. It’s that simple.',
      ],
    },
    photo: '/images/marca/javier-2.webp',
  },
];

/** "A dónde voy": los cinco valores originales */
export const values: { title: T; text: T }[] = [
  {
    title: { es: 'Transparencia', en: 'Transparency' },
    text: {
      es: 'La información facilitada será siempre veraz: autenticidad de todos los datos de la cartera de inmuebles y de las transacciones.',
      en: 'The information provided will always be truthful: every detail of the property portfolio and of each transaction is genuine.',
    },
  },
  {
    title: { es: 'Honestidad', en: 'Honesty' },
    text: {
      es: 'Buen uso de la información y compromiso con la confidencialidad, seguridad y privacidad de todos los datos.',
      en: 'Proper use of information and a commitment to the confidentiality, security and privacy of all data.',
    },
  },
  {
    title: { es: 'Integridad', en: 'Integrity' },
    text: {
      es: 'Criterios profesionales que garantizan independencia e imparcialidad hacia los clientes en toda transacción.',
      en: 'Professional standards that guarantee independence and impartiality towards clients in every transaction.',
    },
  },
  {
    title: { es: 'Compromiso', en: 'Commitment' },
    text: {
      es: 'Gestión integral con asesoramiento económico, jurídico y fiscal, y las soluciones hipotecarias más adecuadas.',
      en: 'End-to-end management with financial, legal and tax advice, and the most suitable mortgage solutions.',
    },
  },
  {
    title: { es: 'Exclusividad', en: 'Exclusivity' },
    text: {
      es: 'Dedicación plena a cada vendedor: no más de 10 propiedades a la venta al mismo tiempo.',
      en: 'Full dedication to each seller: never more than 10 properties for sale at the same time.',
    },
  },
];

export const timeline: { year: T; text: T }[] = [
  { year: { es: '2000', en: '2000' }, text: { es: 'Llega a Cáceres como director de la nueva oficina de Unicasa.', en: 'Arrives in Cáceres as manager of Unicasa’s new office.' } },
  {
    year: { es: 'Unicasa', en: 'Unicasa' },
    text: { es: 'Director comercial de 20 oficinas en Madrid, Alicante, Murcia, Albacete, Cáceres y Badajoz.', en: 'Sales director for 20 offices in Madrid, Alicante, Murcia, Albacete, Cáceres and Badajoz.' },
  },
  {
    year: { es: '2008', en: '2008' },
    text: { es: 'Departamento comercial de Urvicasa: obra nueva en Cáceres.', en: 'Urvicasa sales department: new builds in Cáceres.' },
  },
  {
    year: { es: 'Hoy', en: 'Today' },
    text: { es: 'Javier Marín Inmobiliaria. API colegiado nº 20.944.', en: 'Javier Marín Inmobiliaria. Registered agent (API) no. 20.944.' },
  },
];

export interface Service {
  id: string;
  title: T;
  lead: T;
  points?: TL;
  photo?: string;
  cta?: { label: T; to: string };
}

/** Servicios reales publicados en la web original */
export const services: Service[] = [
  {
    id: 'compraventa',
    title: { es: 'Compraventa', en: 'Buying and selling' },
    lead: {
      es: 'Valoración de mercado, reportaje fotográfico, promoción, negociación de ofertas y firma ante notario. Su vivienda entra desde el primer día en la bolsa de viviendas compartidas entre los Agentes de la Propiedad Inmobiliaria de Cáceres.',
      en: 'Market valuation, photo shoot, promotion, offer negotiation and signing at the notary. From day one your home joins the shared listings pool of Cáceres’ registered estate agents.',
    },
    points: {
      es: [
        'Estudio de mercado para fijar el precio objetivo',
        'Consejos para presentar la vivienda',
        'Trámites legales: cancelación hipotecaria, declaración de herederos…',
        'Marketing: web, portales inmobiliarios y revistas locales',
        'Atención y seguimiento de las demandas de información',
        'Negociación de ofertas y firma de la escritura',
        'Tareas posteriores: plusvalía, impuestos, registro y cambio de suministros',
      ],
      en: [
        'Market study to set the target price',
        'Advice on presenting the property',
        'Legal paperwork: mortgage cancellation, declaration of heirs…',
        'Marketing: website, property portals and local magazines',
        'Handling and following up enquiries',
        'Offer negotiation and signing of the deeds',
        'Post-sale tasks: capital gains tax, taxes, registry and utility transfers',
      ],
    },
    photo: '/images/inmuebles/146-jm/01-lg.webp',
    cta: { label: { es: 'Vender mi vivienda', en: 'Sell my home' }, to: '/vender' },
  },
  {
    id: 'alquiler',
    title: { es: 'Alquiler', en: 'Lettings' },
    lead: {
      es: 'Gestión de viviendas en alquiler con el mismo compromiso que en la venta: alquilar las viviendas lo antes posible al precio acordado con sus propietarios.',
      en: 'Letting homes with the same commitment as sales: to let properties as soon as possible at the price agreed with their owners.',
    },
    photo: '/images/inmuebles/145-jm/16-lg.webp',
    cta: { label: { es: 'Ver alquileres', en: 'View rentals' }, to: '/alquilar' },
  },
  {
    id: 'personal-shopper',
    title: { es: 'Personal shopper inmobiliario', en: 'Property personal shopper' },
    lead: {
      es: 'Para quienes tienen muy claro lo que buscan. Os acompaño, seáis empresa o particular, en la compra de cualquier activo inmobiliario: buscando, negociando y cerrando siempre la mejor opción para vosotros, a través de todos los canales disponibles y con acceso al 100 % de la oferta del mercado.',
      en: 'For people who know exactly what they want. I support companies and individuals buying any type of property: searching, negotiating and always closing the best option for you, through every available channel and with access to 100 % of the market.',
    },
    points: {
      es: ['Ahorrar tiempo', 'Ahorrar dinero', 'Evitar preocupaciones', 'Evitar conflictos de intereses'],
      en: ['Save time', 'Save money', 'Avoid worries', 'Avoid conflicts of interest'],
    },
    photo: '/images/marca/javier-banner.webp',
    cta: { label: { es: '¿Empezamos?', en: 'Shall we start?' }, to: '/personal-shopper' },
  },
  {
    id: 'asesoramiento',
    title: { es: 'Asesoramiento inmobiliario', en: 'Property advice' },
    lead: {
      es: 'Gestión de la hipoteca para el comprador, asesoría legal y servicio integral: un acompañamiento que no termina con la venta.',
      en: 'Mortgage arrangement for buyers, legal advice and an all-in-one service: support that doesn’t end with the sale.',
    },
    points: {
      es: [
        'Gestión de la hipoteca: búsqueda de la financiación que mejor se adapte a ti y acompañamiento en el proceso',
        'Asesoría legal: respuesta personal y gratuita a tus dudas, por teléfono o por Internet, y derivación a abogados de confianza si el caso lo requiere',
        'Certificado energético con técnicos competentes y al menor coste posible',
        'Servicio integral: fontanería, albañilería, pintura, carpintería y arquitectos de interiores de confianza',
        'Perito judicial inmobiliario: herencias, tasaciones informativas, separaciones, reparto de bienes y garantías ante Hacienda o la Seguridad Social',
      ],
      en: [
        'Mortgage arrangement: finding the financing that best suits you and supporting you through the process',
        'Legal advice: personal, free answers to your questions by phone or online, with referral to trusted lawyers if needed',
        'Energy certificate with qualified technicians at the lowest possible cost',
        'All-in-one service: trusted plumbers, builders, painters, carpenters and interior architects',
        'Court-appointed property expert: inheritances, pre-purchase valuations, separations, division of assets and guarantees for the Tax Agency or Social Security',
      ],
    },
    photo: '/images/marca/javier-1.webp',
    cta: { label: { es: 'Consultar', en: 'Get advice' }, to: '/contacto' },
  },
  {
    id: 'promocion',
    title: { es: 'Promoción y presentación de propiedades', en: 'Property promotion and presentation' },
    lead: {
      es: 'Una vez fijado el precio, reportaje fotográfico y publicación en la web, en portales inmobiliarios y en revistas locales de oferta inmobiliaria (Plan de Marketing y Comercial), con los gastos de estas gestiones promocionales asumidos exclusivamente por Javier.',
      en: 'Once the price is set, a photo shoot and publication on the website, property portals and local property magazines (Marketing and Sales Plan), with the costs of this promotion borne entirely by Javier.',
    },
    photo: '/images/inmuebles/64-jm/01-lg.webp',
    cta: { label: { es: 'Solicitar valoración', en: 'Request a valuation' }, to: '/vender#valoracion' },
  },
];

/** Texto original de "Ofrecer propiedad" */
export const ownersIntro: { es: string[]; en: string[] } = {
  es: [
    'Si está mirando esta sección es porque ya ha tomado la decisión de vender su vivienda, pero todavía tiene dudas de por dónde empezar.',
    'Lo primero es saber cuál es el valor actual de su propiedad. No un valor de tasación, sino el «valor de mercado»: el que depende de la oferta y la demanda en cada momento. ¿Sabe cuál es el valor medio del m² de su zona? ¿Qué viviendas similares se venden actualmente? ¿Cuáles son las últimas ventas a su alrededor?',
    'Le ofrezco la posibilidad de valorar su vivienda sin coste alguno para usted, teniendo en cuenta la zona, superficie, características, calidades y antigüedad del inmueble, y comparándola con su competencia y los últimos precios de venta o alquiler de viviendas similares.',
  ],
  en: [
    'If you are reading this, you have already decided to sell your home but are still unsure where to start.',
    'The first step is knowing your property’s current value. Not an appraisal value, but its “market value”: the one set by supply and demand at any given time. Do you know the average price per m² in your area? Which similar homes are on sale right now? What has recently sold nearby?',
    'I offer to value your home at no cost to you, taking into account the location, size, features, finishes and age of the property, and comparing it with the competition and the latest sale or rental prices of similar homes.',
  ],
};
