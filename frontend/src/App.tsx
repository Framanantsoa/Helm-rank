import { Outlet, Route, Routes } from 'react-router';
import ErrorBoundary from '@/components/error-boundary';
import Template from '@/layouts/template';
import Home from '@/pages/home';
import NotFound from '@/pages/errors/not-found';
import ServerError from '@/pages/errors/server-error';
import StageList from './pages/stages/stage-list';
import PortList from './pages/ports/port-list';

function AppLayout() {
  return (
    <Template>
      <ErrorBoundary>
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

        <Route path="500" element={<ServerError />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
