const LONG_PRESS_DELAY = 500;
const MOVE_TOLERANCE = 10;

/**
 * Calls back when a single finger is held still on the element. iOS never fires
 * `contextmenu` for touches, so this stands in for a right click.
 *
 * @returns A function that removes the listeners.
 */
export const onLongPress = (element: HTMLElement, callback: (clientX: number, clientY: number) => void): (() => void) => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let startX = 0;
  let startY = 0;

  let fired = false;

  const cancel = () => clearTimeout(timer);

  const handleStart = (e: TouchEvent) => {
    cancel();
    fired = false;
    if (e.touches.length !== 1) {
      return;
    }
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    timer = setTimeout(() => {
      fired = true;
      callback(startX, startY);
    }, LONG_PRESS_DELAY);
  };

  const handleMove = (e: TouchEvent) => {
    const { clientX, clientY } = e.touches[0];
    if (Math.hypot(clientX - startX, clientY - startY) > MOVE_TOLERANCE) {
      cancel();
    }
  };

  // Suppress the emulated mouse events, which would count as a click outside
  // and dismiss whatever the long press opened.
  const handleEnd = (e: TouchEvent) => {
    cancel();
    if (fired && e.cancelable) {
      e.preventDefault();
    }
  };

  element.addEventListener('touchstart', handleStart, { passive: true });
  element.addEventListener('touchmove', handleMove, { passive: true });
  element.addEventListener('touchend', handleEnd, { passive: false });
  element.addEventListener('touchcancel', cancel);

  return () => {
    cancel();
    element.removeEventListener('touchstart', handleStart);
    element.removeEventListener('touchmove', handleMove);
    element.removeEventListener('touchend', handleEnd);
    element.removeEventListener('touchcancel', cancel);
  };
};
