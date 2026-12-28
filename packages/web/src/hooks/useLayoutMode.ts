import { useSyncExternalStore } from 'react';

/**
 * - `compact`: phones and folded foldables, one pane at a time.
 * - `medium`: unfolded foldables, phones in landscape and small tablets, two panes.
 * - `expanded`: desktop layout.
 *
 * The breakpoints match the Tailwind `sm` and `lg` screens.
 */
export type LayoutMode = 'compact' | 'medium' | 'expanded';

const COMPACT_QUERY = '(max-width: 639.98px)';
const BELOW_EXPANDED_QUERY = '(max-width: 1023.98px)';

const getLayoutMode = (): LayoutMode => {
  if (window.matchMedia(COMPACT_QUERY).matches) {
    return 'compact';
  }
  return window.matchMedia(BELOW_EXPANDED_QUERY).matches ? 'medium' : 'expanded';
};

const subscribe = (onChange: () => void) => {
  const queries = [COMPACT_QUERY, BELOW_EXPANDED_QUERY].map((query) => window.matchMedia(query));
  queries.forEach((query) => query.addEventListener('change', onChange));
  return () => queries.forEach((query) => query.removeEventListener('change', onChange));
};

export const useLayoutMode = (): LayoutMode => useSyncExternalStore(subscribe, getLayoutMode);
