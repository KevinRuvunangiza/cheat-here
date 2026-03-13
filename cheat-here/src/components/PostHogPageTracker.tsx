import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useTracking } from "../hooks/useTracking";

/**
 * Drop this once inside the router tree (in App.tsx, above <Routes>).
 * It fires Page_Viewed whenever the pathname changes — no props needed.
 */
export default function PostHogPageTracker() {
  const location = useLocation();
  const { trackPageView } = useTracking();

  useEffect(() => {
    // Small defer so document.title has updated before we capture it
    const id = setTimeout(trackPageView, 0);
    return () => clearTimeout(id);
  }, [location.pathname, trackPageView]);

  return null; // renders nothing
}