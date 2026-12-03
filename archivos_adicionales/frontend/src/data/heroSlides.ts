import type { HeroSlide } from '../types/cinema';

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-salas-prime',
    eyebrow: 'NUEVOS LANZAMIENTOS EN',
    title: 'Salas Prime',
    highlight: 'Hot Dog Charrúa & Americano',
    description:
      'Disfruta nuestra nueva carta gourmet directo en tu butaca reclinable en CP San Miguel, Alcázar Miraflores y Salaverry.',
    ctaLabel: 'Ver Dulcería Prime',
    ctaTo: '/dulceria',
    secondaryLabel: 'Ver Cartelera',
    secondaryTo: '/peliculas',
    imageUrl: '/images/hero-salas-prime.jpg',
    theme: 'prime',
  },
  {
    id: 'slide-amanecer-cosecha',
    eyebrow: 'ESTRENO EXCLUSIVO · XTREME & SCREENX',
    title: 'Los Juegos del Hambre',
    highlight: 'Amanecer en la Cosecha',
    description:
      'El quincuagésimo Vasallaje de los Veinticinco llega a las pantallas gigantes de Lima. Asegura tus mejores butacas hoy.',
    ctaLabel: 'Comprar entradas',
    ctaTo: '/peliculas/los-juegos-del-hambre-amanecer-en-la-cosecha',
    secondaryLabel: 'Ver horarios',
    secondaryTo: '/peliculas/los-juegos-del-hambre-amanecer-en-la-cosecha',
    imageUrl: '/images/hero-blockbuster.jpg',
    theme: 'blockbuster',
  },
  {
    id: 'slide-gran-sangre',
    eyebrow: 'ORGULLO CINE PERUANO · ESTRENO',
    title: 'La Gran Sangre',
    highlight: 'Ojo x Ojo',
    description:
      'Dragón, Mandril y Tony Blades vuelven a las calles de Lima en la película de acción más esperada del año.',
    ctaLabel: 'Comprar entradas',
    ctaTo: '/peliculas/la-gran-sangre-ojo-x-ojo',
    secondaryLabel: 'Ver cines Lima',
    secondaryTo: '/cines',
    imageUrl: '/images/poster-gran-sangre.jpg',
    theme: 'noir',
  },
];
