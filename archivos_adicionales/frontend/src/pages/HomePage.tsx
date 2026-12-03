import { HeroCarousel } from '../components/home/HeroCarousel';
import { QuickFilterBar } from '../components/home/QuickFilterBar';
import { MoviesSection } from '../components/home/MoviesSection';
import { DulceriaShowcase } from '../components/home/DulceriaShowcase';
import { SocioBanners } from '../components/home/SocioBanners';

export function HomePage() {
  return (
    <div>
      <HeroCarousel />
      <QuickFilterBar />
      <MoviesSection />
      <DulceriaShowcase />
      <SocioBanners />
    </div>
  );
}
