import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { BookingProvider } from './context/BookingContext';
import { Layout } from './components/layout/Layout';
import { HomePage } from './pages/HomePage';
import { MoviesPage } from './pages/MoviesPage';
import { MovieDetailPage } from './pages/MovieDetailPage';
import { BookingPage } from './pages/BookingPage';
import { CinemasPage } from './pages/CinemasPage';
import { DulceriaPage } from './pages/DulceriaPage';
import { SocioPage } from './pages/SocioPage';
import { PromotionsPage } from './pages/PromotionsPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

export function App() {
  return (
    <BookingProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/peliculas" element={<MoviesPage />} />
            <Route path="/peliculas/:slug" element={<MovieDetailPage />} />
            <Route path="/compra" element={<BookingPage />} />
            <Route path="/cines" element={<CinemasPage />} />
            <Route path="/dulceria" element={<DulceriaPage />} />
            <Route path="/socio" element={<SocioPage />} />
            <Route path="/promociones" element={<PromotionsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </BookingProvider>
  );
}

export default App;
