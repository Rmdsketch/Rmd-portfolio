'use client';

import { useCallback, useRef } from 'react';

const INTERACTIVE = 'button, a, input, textarea, select, iframe, [data-nodrag]';

/**
 * Pointer drag with a 4px threshold so clicks still work. While dragging, the
 * position is written straight to the element (no React render per frame);
 * the final value is committed once on release.
 */
export function useDrag({ enabled, getStart, apply, commit, clamp = (v) => v }) {
  const drag = useRef(null);

  const onPointerDown = useCallback(
    (e) => {
      if (!enabled() || e.button !== 0 || e.target.closest(INTERACTIVE)) return;
      drag.current = {
        id: e.pointerId,
        sx: e.clientX,
        sy: e.clientY,
        start: getStart(),
        moved: false,
        value: null,
      };
    },
    [enabled, getStart]
  );

  const onPointerMove = useCallback(
    (e) => {
      const d = drag.current;
      if (!d || d.id !== e.pointerId) return;
      const dx = e.clientX - d.sx;
      const dy = e.clientY - d.sy;
      if (!d.moved) {
        if (Math.hypot(dx, dy) < 4) return;
        d.moved = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        e.currentTarget.dataset.dragging = 'true';
      }
      d.value = clamp({ x: d.start.x + dx, y: d.start.y + dy });
      apply(d.value);
    },
    [apply, clamp]
  );

  const end = useCallback(
    (e) => {
      const d = drag.current;
      drag.current = null;
      if (!d || !d.moved) return;
      delete e.currentTarget.dataset.dragging;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
      commit(d.value);
    },
    [commit]
  );

  return { onPointerDown, onPointerMove, onPointerUp: end, onPointerCancel: end };
}

export function isDesktop() {
  return typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches;
}
