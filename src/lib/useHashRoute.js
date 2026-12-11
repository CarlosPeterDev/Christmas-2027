import { useCallback, useEffect, useState } from 'react';

// Hash routes work on any static host, survive refresh, and work offline.
function read() {
  const h = window.location.hash.replace(/^#\/?/, '');
  return h || '';
}

export function useHashRoute() {
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const on = () => setRoute(read());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const go = useCallback((to) => {
    window.location.hash = to ? `#/${to}` : '#/';
  }, []);
  return [route, go];
}
