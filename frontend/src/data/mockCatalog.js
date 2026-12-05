import { ASSETS, PALETTE } from './assets';
import { slugify } from '../utils/format';

// Catálogo base extraído fielmente de front.html (se conectará a Firestore en Fase 3)
export const ANNOUNCEMENT_MESSAGES = [
  'Envíos a todo el país',
  '3 cuotas sin interés',
  '10% off con transferencia',
];

export const INITIAL_CATEGORIES = [
  { id: 'lactancia', name: 'Lactancia', slug: 'lactancia', img: ASSETS.categories.lactancia, order: 1 },
  { id: 'posparto', name: 'Posparto', slug: 'posparto', img: ASSETS.categories.posparto, order: 2 },
  {
    id: 'accesorios-infantiles',
    name: 'Accesorios Infantiles',
    slug: 'accesorios-infantiles',
    img: ASSETS.categories.accesoriosInfantiles,
    order: 3,
  },
  { id: 'juguetes', name: 'Juguetes', slug: 'juguetes', img: ASSETS.categories.juguetes, order: 4 },
  {
    id: 'ninas-y-ninos',
    name: 'Niñas y Niños',
    slug: 'ninas-y-ninos',
    img: ASSETS.categories.ninasYNinos,
    order: 5,
  },
  { id: 'bebes', name: 'Bebés', slug: 'bebes', img: ASSETS.categories.bebes, order: 6 },
];

const rawEssentials = [
  { id: 1, name: 'Body de algodón orgánico manga larga', price: 24900, old: 31100, art: 'body', bg: PALETTE.crema, acc: PALETTE.lila, cat: 'Bebés', isEssential: true },
  { id: 2, name: 'Gorrito de algodón con pompón', price: 18500, art: 'hat', bg: PALETTE.salviaSoft, acc: PALETTE.salvia, cat: 'Accesorios Infantiles', isEssential: true },
  { id: 3, name: 'Babero impermeable', price: 12300, art: 'bib', bg: PALETTE.terraSoft, acc: PALETTE.terra, cat: 'Accesorios Infantiles', isEssential: true },
  { id: 4, name: 'Mamadera anticólicos 260 ml', price: 29900, art: 'bottle', bg: PALETTE.lilaSoft, acc: PALETTE.lila, cat: 'Lactancia', isEssential: true },
  { id: 5, name: 'Sonajero de madera natural', price: 9800, old: 12250, art: 'rattle', bg: PALETTE.salviaSoft, acc: PALETTE.ocre, cat: 'Juguetes', isEssential: true },
  { id: 6, name: 'Osito de apego tejido', price: 22400, art: 'teddy', bg: PALETTE.crema, acc: PALETTE.terra, cat: 'Juguetes', isEssential: true },
  { id: 7, name: 'Medias antideslizantes x3', price: 8900, art: 'socks', bg: PALETTE.lilaSoft, acc: PALETTE.salvia, cat: 'Bebés', isEssential: true },
  { id: 8, name: 'Manta de muselina', price: 26500, art: 'blanket', bg: PALETTE.terraSoft, acc: PALETTE.lila, cat: 'Posparto', isEssential: true },
];

const rawSeason = [
  { id: 11, name: 'Vestido de lino con volados', price: 21400, art: 'dress', bg: PALETTE.lilaSoft, acc: PALETTE.lila, cat: 'Niñas y Niños', isFeatured: true },
  { id: 12, name: 'Enterito de punto', price: 26800, art: 'romper', bg: PALETTE.salviaSoft, acc: PALETTE.salvia, cat: 'Niñas y Niños', isFeatured: true },
  { id: 13, name: 'Cardigan tejido a mano', price: 19900, art: 'cardigan', bg: PALETTE.crema, acc: PALETTE.ocre, cat: 'Niñas y Niños', isFeatured: true },
  { id: 14, name: 'Pantalón de lino', price: 23200, art: 'pants', bg: PALETTE.terraSoft, acc: PALETTE.terra, cat: 'Niñas y Niños', isFeatured: true },
  { id: 15, name: 'Body de algodón manga corta', price: 17900, art: 'body', bg: PALETTE.salviaSoft, acc: PALETTE.terra, cat: 'Bebés', isFeatured: true },
  { id: 16, name: 'Gorrito tejido de lana merino', price: 16400, art: 'hat', bg: PALETTE.lilaSoft, acc: PALETTE.lila, cat: 'Accesorios Infantiles', isFeatured: true },
];

const withSlug = (p) => ({ ...p, slug: slugify(p.name) });

export const ESSENTIAL_PRODUCTS = rawEssentials.map(withSlug);
export const SEASON_PRODUCTS = rawSeason.map(withSlug);
export const ALL_PRODUCTS = [...ESSENTIAL_PRODUCTS, ...SEASON_PRODUCTS];
