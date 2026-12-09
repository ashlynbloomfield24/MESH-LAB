import { useEffect, useState } from 'react';
import Footer from './components/Footer';
import Navigation, { type PageId } from './components/Navigation';
import Learn from './pages/Learn';
import References from './pages/References';
import Simulation from './pages/Simulation';

interface Route {
  page: PageId;
  sub: string | null;
  query: string;
}

function parseHash(): Route {
  const raw = window.location.hash.replace(/^#\/?/, '');
  const [path, query = ''] = raw.split('?');
  const [page, sub] = path.split('/');
  const p: PageId = page === 'learn' || page === 'references' ? page : 'simulation';
  return { page: p, sub: sub || null, query };
}

export default function App() {
  const [route, setRoute] = useState<Route>(parseHash);
  useEffect(() => {
    const onHash = () => {
      setRoute(parseHash());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const go = (hash: string) => (window.location.hash = hash);
  return (
    <>
      <Navigation page={route.page} onNavigate={(p) => go(`/${p}`)} />
      {route.page === 'simulation' && <Simulation key={route.query} launchQuery={route.query} />}
      {route.page === 'learn' && <Learn lessonId={route.sub} onOpen={(id) => go(id ? `/learn/${id}` : '/learn')} />}
      {route.page === 'references' && <References />}
      <Footer />
    </>
  );
}
