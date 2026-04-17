export interface Local {
  id: string;
  nombre: string;
  direccion: string;
  distrito: string;
  area_m2: number;
  capacidad_minima: number;
  capacidad_maxima: number;
  altura_techo_m: number;
  email_contacto: string;
  web?: string;
  imagen: string;
  caracteristicas: string[];
  descripcion: string;
}

export interface PaquetePrecio {
  evento: string;
  precios: { [invitados: number]: number };
  adicional: number;
}

export const LOCALS: Local[] = [
  {
    id: 'garden-palace',
    nombre: 'Garden Palace',
    direccion: 'Av. Alameda Sur Mz Ñ Lote 8, Urb. San Juan Bautista',
    distrito: 'Chorrillos',
    area_m2: 2500,
    capacidad_minima: 50,
    capacidad_maxima: 300,
    altura_techo_m: 8.0,
    email_contacto: 'admin@gardenpalace.com',
    web: 'www.gardenpalaceperu.com',
    imagen: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&q=80&w=1000',
    caracteristicas: ['Local campestre', 'Decoración romana', 'Pista de baile tipo mármol', '4 columnas romanas con espejos', 'Jardín con 2 piletas', 'Árboles iluminados'],
    descripcion: 'Local campestre elegante con decoración romana, ideal para bodas y eventos sociales grandes.'
  },
  {
    id: 'garden-palace-laguna',
    nombre: 'Garden Palace Laguna',
    direccion: 'Horticultores cdra 1 s/n',
    distrito: 'Lurín',
    area_m2: 20000,
    capacidad_minima: 15,
    capacidad_maxima: 200,
    altura_techo_m: 7.0,
    email_contacto: 'admin@gardenpalace.com',
    imagen: 'https://images.unsplash.com/photo-1504196606672-aef5c9cefc92?auto=format&fit=crop&q=80&w=1000',
    caracteristicas: ['Laguna central amplia', 'Áreas verdes', 'Toldo arquitectónico', 'Estacionamiento 200 vehículos'],
    descripcion: 'Local premium campestre con laguna central, ideal para promociones escolares.'
  },
  {
    id: 'prisma',
    nombre: 'Prisma',
    direccion: 'Av. El Sol 1022, Urb. La Campiña',
    distrito: 'Chorrillos',
    area_m2: 700,
    capacidad_minima: 50,
    capacidad_maxima: 150,
    altura_techo_m: 7.0,
    email_contacto: 'prismarecepciones@gmail.com',
    web: 'www.prismaeventosyrecepciones.com',
    imagen: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&q=80&w=1000',
    caracteristicas: ['2 ventanales 6m', 'Arañas de cristal', 'Aire acondicionado', 'Piso de grass sintético'],
    descripcion: 'Salón moderno con acabados elegantes, ideal para eventos medianos.'
  },
  {
    id: 'imperio-recepciones',
    nombre: 'Imperio Recepciones',
    direccion: 'Av. El Sol 1457, Urb. La Campiña',
    distrito: 'Chorrillos',
    area_m2: 700,
    capacidad_minima: 50,
    capacidad_maxima: 150,
    altura_techo_m: 8.0,
    email_contacto: 'imperiorecepciones1457@gmail.com',
    web: 'www.imperiosalonderecepciones.com',
    imagen: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=1000',
    caracteristicas: ['Entrada en túnel de luces', 'Cielo estrellado', 'Backing tallado', '2 leones vintage dorados'],
    descripcion: 'Salón decorado moderno con túnel de luces, ideal para todo tipo de eventos.'
  },
  {
    id: 'bloomora-hacienda',
    nombre: 'Bloomora Hacienda',
    direccion: 'Calle Parca Mz A Lote 2, Urb. San Fernando',
    distrito: 'Pachacamac',
    area_m2: 4500,
    capacidad_minima: 100,
    capacidad_maxima: 200,
    altura_techo_m: 6.5,
    email_contacto: 'admin@bloomora.com',
    imagen: 'https://images.unsplash.com/photo-1510076857177-7470076d4098?auto=format&fit=crop&q=80&w=1000',
    caracteristicas: ['Área campestre', 'Jardín con piscina decorada', 'Pérgola', 'Hospedaje para novios'],
    descripcion: 'Hacienda campestre exclusiva con piscina decorada, ideal para bodas y quinceañeros.'
  }
];

export const PRECIOS_PAQUETES: { [localId: string]: PaquetePrecio[] } = {
  'garden-palace': [
    { evento: 'Boda', precios: { 50: 17000, 100: 21000, 150: 25500, 200: 29000, 300: 37000 }, adicional: 150 },
    { evento: 'Bautizo', precios: { 50: 17000, 100: 21000, 150: 25000 }, adicional: 80 },
    { evento: 'Baby Shower', precios: { 100: 21000 }, adicional: 0 },
    { evento: 'Cumpleaños Adultos', precios: { 50: 17000, 100: 21000, 150: 25500, 200: 29000, 300: 37000 }, adicional: 150 },
    { evento: 'Cumpleaños Infantil', precios: { 50: 17000, 100: 21000, 150: 25000 }, adicional: 80 },
    { evento: 'Promoción/Graduación', precios: { 50: 17000, 100: 21000, 150: 25500, 200: 29000, 300: 37000 }, adicional: 150 },
    { evento: 'Promoción Premium', precios: { 50: 25000, 100: 29000, 150: 33500, 200: 37000, 300: 45000 }, adicional: 150 },
    { evento: 'Quinceañero', precios: { 50: 17000, 100: 21000, 150: 25500, 200: 29000, 300: 37000 }, adicional: 150 },
    { evento: 'Reencuentro', precios: { 50: 17000, 100: 21000, 150: 25500, 200: 29000, 300: 37000 }, adicional: 150 },
    { evento: 'Aniversario', precios: { 50: 17000, 100: 21000, 150: 25500, 200: 29000, 300: 37000 }, adicional: 150 }
  ],
  'prisma': [
    { evento: 'Bautizo', precios: { 50: 8500, 100: 11500, 150: 14500 }, adicional: 80 },
    { evento: 'Cumpleaños Adultos', precios: { 50: 8500, 100: 12000, 150: 15500 }, adicional: 80 },
    { evento: 'Cumpleaños Infantil', precios: { 50: 10000, 100: 14000, 150: 16500 }, adicional: 80 },
    { evento: 'Promoción/Graduación', precios: { 50: 8500, 100: 12000, 150: 15500 }, adicional: 80 },
    { evento: 'Quinceañero', precios: { 50: 9000, 100: 12000, 150: 14500 }, adicional: 100 },
    { evento: 'Reencuentro', precios: { 50: 8500, 100: 12000, 150: 15500 }, adicional: 80 }
  ],
  'imperio-recepciones': [
    { evento: 'Boda', precios: { 50: 10500, 100: 14000, 150: 17500 }, adicional: 100 },
    { evento: 'Bautizo', precios: { 50: 10000, 100: 14000, 150: 17500 }, adicional: 80 },
    { evento: 'Baby Shower', precios: { 100: 14000 }, adicional: 0 },
    { evento: 'Cumpleaños Adultos', precios: { 50: 10500, 100: 14000, 150: 17500 }, adicional: 80 },
    { evento: 'Cumpleaños Infantil', precios: { 50: 10000, 100: 14000, 150: 17500 }, adicional: 80 },
    { evento: 'Promoción/Graduación', precios: { 50: 10500, 100: 14000, 150: 17500 }, adicional: 80 },
    { evento: 'Quinceañero', precios: { 50: 10500, 100: 14000, 150: 17500 }, adicional: 100 },
    { evento: 'Reencuentro', precios: { 50: 10500, 100: 14000, 150: 17500 }, adicional: 80 }
  ],
  'bloomora-hacienda': [
    { evento: 'Quinceañero', precios: { 100: 22000, 150: 26500, 200: 30500 }, adicional: 150 }
  ]
};

export const PRECIOS_LAGUNA = [
  { min: 35, max: 39, normal: 1000, preventa: 750 },
  { min: 30, max: 34, normal: 1050, preventa: 800 },
  { min: 25, max: 29, normal: 1100, preventa: 850 },
  { min: 20, max: 24, normal: 1150, preventa: 900 },
  { min: 15, max: 19, normal: 1200, preventa: 950 }
];

export const EVENT_TYPES = [
  'Boda', 'Bautizo', 'Baby Shower', 'Cumpleaños Adultos', 'Cumpleaños Infantil',
  'Promoción/Graduación', 'Promoción Premium', 'Quinceañero', 'Reencuentro', 'Aniversario', 'Corporativo'
];

export interface ServicioAdicional {
  id: string;
  nombre: string;
  precio: number;
  descripcion: string;
  unidad?: string;
}

export const ADDITIONAL_SERVICES: ServicioAdicional[] = [
  { id: 'drone', nombre: 'Filmación en Drone', precio: 2500, descripcion: 'Cobertura aérea profesional.' },
  { id: 'champagne', nombre: 'Mesa de Champagne', precio: 1200, descripcion: 'Para 50-150 personas.' },
  { id: 'quesos', nombre: 'Mesa de Quesos', precio: 28, descripcion: 'Por persona. Variedad de quesos y embutidos.', unidad: 'persona' },
  { id: 'open-bar', nombre: 'Open Bar', precio: 3000, descripcion: 'Barra libre de tragos seleccionados.' },
  { id: 'backing', nombre: 'Backing de Barra/Principal', precio: 2500, descripcion: 'Decoración de fondo temática.' },
  { id: 'cielo', nombre: 'Cielo Estrellado', precio: 2500, descripcion: 'Iluminación de techo tipo estrellas.' },
  { id: 'humo', nombre: 'Humo/Niebla', precio: 1000, descripcion: 'Efecto de niebla para pista de baile.' },
  { id: 'chisperos', nombre: 'Chisperos (4 unid)', precio: 800, descripcion: 'Efectos pirotécnicos fríos.' },
  { id: 'limosina', nombre: 'Limosina (4.5 hrs)', precio: 1800, descripcion: 'Traslado de lujo para el agasajado.' },
  { id: 'chocolate', nombre: 'Mesa de Chocolate', precio: 800, descripcion: 'Variedad de dulces y fuente de chocolate.' },
  { id: 'danzas', nombre: 'Danzas Típicas', precio: 450, descripcion: 'Por baile. Elenco profesional.' },
  { id: 'tiendita', nombre: 'Tiendita de Chocolate', precio: 700, descripcion: 'Estación de dulces personalizada.' },
  { id: 'chicha', nombre: 'Chicha Ilimitada', precio: 500, descripcion: 'Bebida tradicional durante todo el evento.' },
  { id: 'caritas', nombre: 'Caritas Pintadas', precio: 500, descripcion: 'Maquillaje artístico para invitados.' },
  { id: 'lounge', nombre: 'Salita Lounge', precio: 180, descripcion: 'Por juego. Mobiliario cómodo y moderno.', unidad: 'juego' },
  { id: 'proyector', nombre: 'Proyector Multimedia', precio: 500, descripcion: 'Incluye ecran y soporte técnico.' },
  { id: 'espadas', nombre: 'Cruce de Espadas', precio: 600, descripcion: 'Protocolo especial para bodas o quinceañeros.' },
  { id: 'velas', nombre: 'Infinito de Velas', precio: 2000, descripcion: 'Decoración romántica con velas.' },
  { id: 'camara360', nombre: 'Cámara 360°', precio: 800, descripcion: 'Plataforma para videos giratorios.' }
];

export const SERVICIOS_INCLUIDOS = [
  'Salón decorado según temática',
  'Mesas y sillas (Tiffany/Medallón)',
  'Sillones Vintage',
  'Pista de baile',
  'Baños elegantes',
  'Estacionamiento',
  'DJ Profesional',
  'Sonido Profesional (JBL/Soundcraft)',
  'Luces decorativas y Cielo estrellado',
  'Rondas de bebidas (Champagne, Pisco Sour, Cóctel, Gaseosa)',
  'Agua mineral ilimitada',
  'Bocaditos dulces y salados',
  'Plato de fondo completo',
  'Arreglos florales y Centros de mesa',
  'Mesa principal temática',
  'Torta (maqueta 3-4 pisos)',
  'Cajitas personalizadas',
  'Show temático / Hora loca',
  'Fotografía y Filmación profesional',
  'Personal completo (Coordinador, Mozos, Seguridad, Cocina, Limpieza)'
];

export const GUARANTEE_TERMS = `
CONDICIONES DE PAGO Y GARANTÍAS:
1. Adelanto: S/. 500 - 1,500 (según local) para separar la fecha.
2. Segundo Pago: 30% del total al momento de la firma del contrato.
3. Tercer Pago: 70% del total, 2 meses antes del evento.
4. Saldo Final: Debe ser cancelado 1 mes antes del evento.
5. Validez: La proforma tiene una validez de 30 días (sujeto a variación).
6. Impuestos: Los precios no incluyen IGV.
7. Garantía: Se requiere un depósito reembolsable por daños (consultar monto según local).
`;
