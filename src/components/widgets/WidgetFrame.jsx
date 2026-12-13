'use client';

import { useCallback, useRef } from 'react';
import { useShell, WIDGETS } from '../shell/ShellState';
import { useDrag, isDesktop } from '@/lib/useDrag';

/**
 * Desktop: absolutely placed, draggable from any non-interactive spot, and the
 * position is saved. Mobile: flows in the home-screen stack.
 */
export default function WidgetFrame({ id, label, className = '', children }) {
  const { widgets, moveWidget } = useShell();
  const ref = useRef(null);
  const bounds = useRef(null);
  const def = WIDGETS.find((w) => w.id === id);
  const pos = widgets[id];

  const getStart = useCallback(() => {
    bounds.current = ref.current.parentElement.getBoundingClientRect();
    return { x: pos.x, y: pos.y };
  }, [pos.x, pos.y]);

  const clamp = useCallback(
    (v) => {
      const area = bounds.current;
      return {
        x: Math.round(Math.min(area.width - def.w, Math.max(0, v.x))),
        y: Math.round(Math.min(area.height - 48, Math.max(0, v.y))),
      };
    },
    [def.w]
  );

  const apply = useCallback((v) => {
    ref.current.style.setProperty('--x', `${v.x}px`);
    ref.current.style.setProperty('--y', `${v.y}px`);
  }, []);

  const drag = useDrag({
    enabled: isDesktop,
    getStart,
    apply,
    commit: useCallback((v) => moveWidget(id, v.x, v.y), [id, moveWidget]),
    clamp,
  });

  if (!pos.visible) return null;

  return (
    <section
      ref={ref}
      className={`widget widget--${id} ${def.mobile ? '' : 'widget--desktop-only'} ${className}`}
      aria-label={label}
      style={{ '--x': `${pos.x}px`, '--y': `${pos.y}px`, '--w': `${def.w}px`, '--h': `${def.h}px` }}
      {...drag}
    >
      {children}
    </section>
  );
}
