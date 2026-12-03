import { Outlet, Route, Routes, useLocation } from 'react-router';
import ErrorBoundary from '@/components/error-boundary';
import Template from '@/layouts/template';
import Home from '@/pages/home';
import NotFound from '@/pages/errors/not-found';
import ServerError from '@/pages/errors/server-error';
import StageList from './pages/stages/stage-list';
import PortList from './pages/ports/port-list';
import StageForm from './pages/stages/stage-form';
import { useEffect } from 'react';
import CrewList from './pages/crews/crew-list';

const LAST_ROUTE_KEY = 'helmrank:lastRoute';

function AppLayout() {
  const location = useLocation();

  useEffect(() => {
    const fullPath = `${location.pathname}${location.search}`;
    if(location.pathname !== '/500') {
      sessionStorage.setItem(LAST_ROUTE_KEY, fullPath);
    }
  }, [location.pathname, location.search]);

  return (
    <Template>
      <ErrorBoundary key={location.pathname}>
        <Outlet />
      </ErrorBoundary>
    </Template>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Home />} />

        <Route path="stages" element={<StageList />} />
        <Route path="ports" element={<PortList />} />
        <Route path="stages/new" element={<StageForm />} />
        <Route path="stages/:id/edit" element={<StageForm />} />
        <Route path="crews" element={<CrewList />} />

        <Route path="500" element={<ServerError />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
