/**
 * useIsMobile hook: tells components if the viewport is below the mobile breakpoint (768px).
 * Used by shadcn/ui components (e.g. sidebar) for responsive behaviour.
 */
import * as React from "react";

const MOBILE_BREAKPOINT = 768;

/** Returns true when window width < 768px; updates live on resize. */
export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined);

  // Runs once on mount: sets the initial value and listens for viewport changes.
  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
    const onChange = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    };
    mql.addEventListener("change", onChange);
    setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return !!isMobile;
}
