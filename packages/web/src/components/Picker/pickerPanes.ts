import { CSSProperties } from 'react';
import { LayoutMode } from '../../hooks/useLayoutMode';
import { PickerPane } from '../../stores/sidebar/types';

export type PickerPaneStyles = Record<PickerPane, CSSProperties | undefined>;

const FILL: CSSProperties = { position: 'absolute', inset: 0 };
// Hidden panes keep a real size, so the charts inside never resize to zero.
const HIDDEN: CSSProperties = { ...FILL, visibility: 'hidden' };
// The leading pane ends at the hinge when the browser reports one (see index.css).
const LEADING: CSSProperties = { flexGrow: 0, flexShrink: 0, flexBasis: 'var(--picker-lead)', marginRight: 'var(--fold-gap)' };
const TRAILING: CSSProperties = { flexGrow: 1, flexShrink: 1, flexBasis: 0 };

/**
 * Styles that override the resizable panels below the desktop breakpoint. Only
 * styles change between modes: the panes stay mounted, so folding or unfolding
 * a device keeps the loaded signals and any pick in progress.
 */
export const getPickerPaneStyles = (mode: LayoutMode, pane: PickerPane, hasHelicorder = true): PickerPaneStyles => {
  if (mode === 'expanded') {
    return { helicorder: undefined, seismogram: undefined, sidebar: undefined };
  }

  const active = pane === 'helicorder' && !hasHelicorder ? 'seismogram' : pane;

  if (mode === 'compact') {
    return {
      helicorder: active === 'helicorder' ? FILL : HIDDEN,
      seismogram: active === 'seismogram' ? FILL : HIDDEN,
      sidebar: active === 'sidebar' ? FILL : HIDDEN,
    };
  }

  // Medium: the seismogram is always visible, next to one companion pane.
  if (active === 'sidebar' || !hasHelicorder) {
    return { helicorder: HIDDEN, seismogram: LEADING, sidebar: TRAILING };
  }
  return { helicorder: LEADING, seismogram: TRAILING, sidebar: HIDDEN };
};
