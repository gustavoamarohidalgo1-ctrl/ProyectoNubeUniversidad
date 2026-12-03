import type { ComboItem } from '../types/cinema';

export const COMBOS: ComboItem[] = [
  {
    id: 'combo-2-dulce',
    name: 'Combo 2 Olé Dulce / Salado',
    category: 'Combos',
    description:
      'El favorito para compartir en pareja: 1 Canchita Gigante (Dulce, Salada o Mixta) + 2 Bebidas Grandes 32 oz.',
    price: 42.5,
    socioPrice: 36.0,
    badge: 'Más vendido',
    accentColor: '#E50246',
    imageUrl: '/images/dulceria-combo-2.jpg',
    itemsIncluded: ['1 Canchita Gigante', '2 Gaseosas 32 oz'],
  },
  {
    id: 'combo-1-clasico',
    name: 'Combo 1 Personal',
    category: 'Combos',
    description:
      'Ideal para disfrutar tu estreno favorito: 1 Canchita Grande recién hecha + 1 Bebida Grande 32 oz a elección.',
    price: 29.0,
    socioPrice: 24.5,
    accentColor: '#004A8C',
    imageUrl: '/images/dulceria-combo-1.jpg',
    itemsIncluded: ['1 Canchita Grande', '1 Gaseosa 32 oz'],
  },
  {
    id: 'combo-prime-charrua',
    name: 'Hot Dog Charrúa · Salas Prime',
    category: 'Salas Prime',
    description:
      'Lanzamiento gourmet de Salas Prime: pan brioche tostado, salchicha artesanal, queso derretido, chimichurri y papas al hilo.',
    price: 34.0,
    socioPrice: 29.0,
    badge: 'Nuevo Prime',
    accentColor: '#B8860B',
    imageUrl: '/images/dulceria-hotdog-charrua.jpg',
    itemsIncluded: ['1 Hot Dog Charrúa', 'Papas al hilo', 'Salsas de la casa'],
  },
  {
    id: 'combo-prime-americano',
    name: 'Hot Dog Americano · Salas Prime',
    category: 'Salas Prime',
    description:
      'Clásico americano con queso cheddar fundido, tocino ahumado crocante y salsa barbacoa servido directo en tu butaca Prime.',
    price: 34.0,
    socioPrice: 29.0,
    badge: 'Nuevo Prime',
    accentColor: '#B8860B',
    imageUrl: '/images/dulceria-hotdog-americano.jpg',
    itemsIncluded: ['1 Hot Dog Americano', 'Cheddar & Tocino', 'Bebida 22 oz'],
  },
  {
    id: 'canchita-gigante-mix',
    name: 'Canchita Gigante Mixta',
    category: 'Canchita',
    description:
      'Lo mejor de dos mundos en un solo balde: mitad dulce acaramelada recién hecha y mitad salada con mantequilla.',
    price: 25.0,
    socioPrice: 21.0,
    accentColor: '#0050B2',
    imageUrl: '/images/dulceria-canchita-mixta.jpg',
    itemsIncluded: ['1 Balde Gigante Mixto'],
  },
  {
    id: 'nachos-queso',
    name: 'Nachos con Doble Queso Cheddar',
    category: 'Snacks y Bebidas',
    description:
      'Totopos crujientes de maíz acompañados de dos pocillos de salsa de queso cheddar tibio y rodajas de jalapeños.',
    price: 19.5,
    socioPrice: 16.5,
    accentColor: '#D97706',
    imageUrl: '/images/dulceria-nachos-queso.jpg',
    itemsIncluded: ['Totopos de maíz', '2 Salsas Cheddar + Jalapeños'],
  },
  {
    id: 'combo-familiar',
    name: 'Combo Familiar 4',
    category: 'Combos',
    description:
      'Para vivir la experiencia completa en familia: 2 Canchitas Gigantes + 4 Bebidas 22 oz + 1 Nachos con Queso.',
    price: 78.0,
    socioPrice: 67.5,
    badge: 'Ahorra 15%',
    accentColor: '#E50246',
    imageUrl: '/images/dulceria-combo-familiar.jpg',
    itemsIncluded: ['2 Canchitas Gigantes', '4 Gaseosas 22 oz', '1 Nachos con Queso'],
  },
  {
    id: 'bebida-grande',
    name: 'Gaseosa Grande 32 oz',
    category: 'Snacks y Bebidas',
    description:
      'Inca Kola, Coca-Cola, Sprite o Fanta bien helada. Opción Sin Azúcar disponible en todos los cines.',
    price: 13.5,
    socioPrice: 11.5,
    accentColor: '#004A8C',
    imageUrl: '/images/dulceria-bebida-grande.jpg',
    itemsIncluded: ['1 Vaso 32 oz a elección'],
  },
];
