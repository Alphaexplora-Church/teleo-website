// The one-time message passed in router state ("You're registered…"). It is
// read once, then dropped from the history entry so a reload or Back doesn't
// show it again.
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { readRouteNotice } from './registrationRouteState';

const NOTICE_MS = 6000;

export const useRouteNotice = (): [string | null, (notice: string | null) => void] => {
  const location = useLocation();
  const navigate = useNavigate();
  const [notice, setNotice] = useState<string | null>(() => readRouteNotice(location.state));

  // Syncs with the browser history entry.
  useEffect(() => {
    if (readRouteNotice(location.state)) {
      navigate(`${location.pathname}${location.search}`, { replace: true, state: null });
    }
  }, [location.state, location.pathname, location.search, navigate]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(null), NOTICE_MS);
    return () => window.clearTimeout(timer);
  }, [notice]);

  return [notice, setNotice];
};
