import { useEffect } from 'react';
import { useLocation } from 'react-router';

const LAST_ROUTE_KEY = 'helmrank:lastRoute';
const ERROR_PATHS = new Set(['/500', '/server-error']);

export function useTrackLastRoute() {
  const location = useLocation();

  useEffect(() => {
    const currentPath = `${location.pathname}${location.search}`;
    if (!ERROR_PATHS.has(location.pathname)) {
      sessionStorage.setItem(LAST_ROUTE_KEY, currentPath);
    }
  }, [location.pathname, location.search]);
}
