/**
 * Utility functions to prevent zoom functionality in web browsers
 */

export const preventZoom = (): void => {
  // Prevent zoom shortcuts (Ctrl/Cmd + Plus/Minus/0)
  document.addEventListener('keydown', (event: KeyboardEvent) => {
    if ((event.ctrlKey || event.metaKey) &&
        (event.key === '+' || event.key === '-' || event.key === '0')) {
      event.preventDefault();
      return false;
    }
  });

  // Prevent zoom with mouse wheel
  document.addEventListener('wheel', (event: WheelEvent) => {
    if (event.ctrlKey || event.metaKey) {
      event.preventDefault();
      return false;
    }
  }, { passive: false });

  // Prevent zoom with trackpad gestures (for browsers that support it)
  document.addEventListener('gesturestart', (event: Event) => {
    event.preventDefault();
    return false;
  });

  document.addEventListener('gesturechange', (event: Event) => {
    event.preventDefault();
    return false;
  });

  document.addEventListener('gestureend', (event: Event) => {
    event.preventDefault();
    return false;
  });

  // Prevent double-tap zoom on mobile devices
  let lastTouchEnd = 0;
  document.addEventListener('touchend', (event: TouchEvent) => {
    const now = new Date().getTime();
    if (now - lastTouchEnd <= 300) {
      event.preventDefault();
    }
    lastTouchEnd = now;
  }, false);

  // Additional pinch zoom prevention
  document.addEventListener('touchstart', (event: TouchEvent) => {
    if (event.touches.length > 1) {
      event.preventDefault();
    }
  }, { passive: false });

  document.addEventListener('touchmove', (event: TouchEvent) => {
    if (event.touches.length > 1) {
      event.preventDefault();
    }
  }, { passive: false });
};

export const initializeZoomPrevention = (): void => {
  // Wait for DOM to be ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', preventZoom);
  } else {
    preventZoom();
  }
};