'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { PiCaretLeftBold, PiMinusBold, PiPlusBold, PiXBold } from 'react-icons/pi';
import { usePrefs } from './Prefs';
import { useShell } from './ShellState';
import { useDrag, isDesktop } from '@/lib/useDrag';

/**
 * macOS-style window. On desktop it floats, drags by its title bar, has the
 * close / minimize / zoom buttons on the left, and double-click on the bar
 * zooms. Under 1024px it stays a macOS window (REDESIGN 14.36): inset from the
 * screen edges with rounded corners over the wallpaper, the traffic lights on
 * the left, the dock still visible below. It scales in on open and out on
 * close; there it is not draggable, red and yellow both close it, and green
 * toggles full screen.
 */
const PHONE = '(max-width: 1023.98px)';
export default function WindowFrame({
  id,
  title,
  titleId,
  offset,
  onOffset,
  maximized = false,
  onMaximize,
  onMinimize,
  onClose,
  backHref,
  backLabel,
  onBack,
  hidden = false,
  className = '',
  toolbar,
  children,
}) {
  const { t } = usePrefs();
  const { zOrder, raise } = useShell();
  const [phone, setPhone] = useState(false);
  const [full, setFull] = useState(false);
  const [closing, setClosing] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(PHONE);
    const sync = () => setPhone(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);
  // Closing plays the scale-out first, then runs the real close.
  const leave = (fn) => () => {
    if (!fn) return;
    if (window.matchMedia(PHONE).matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setClosing(true);
      setTimeout(() => {
        fn();
        setClosing(false);
      }, 190);
    } else fn();
  };
  const ref = useRef(null);
  const bounds = useRef(null);
  const w = t.shell.window;
  const z = 20 + Math.max(0, zOrder.indexOf(id));
  const isFront = zOrder[zOrder.length - 1] === id;

  const getStart = useCallback(() => {
    const el = ref.current;
    const area = el.parentElement.getBoundingClientRect();
    const rect = el.getBoundingClientRect();
    bounds.current = { area, rect };
    return offset;
  }, [offset]);

  const clamp = useCallback(
    (v) => {
      const { area, rect } = bounds.current;
      const dx = v.x - offset.x;
      const dy = v.y - offset.y;
      const keep = 140; // px of title bar that must stay on screen
      const minDx = area.left - rect.right + keep;
      const maxDx = area.right - rect.left - keep;
      const minDy = area.top - rect.top;
      const maxDy = area.bottom - rect.top - 48;
      return {
        x: offset.x + Math.min(maxDx, Math.max(minDx, dx)),
        y: offset.y + Math.min(maxDy, Math.max(minDy, dy)),
      };
    },
    [offset]
  );

  const apply = useCallback((v) => {
    ref.current.style.setProperty('--dx', `${v.x}px`);
    ref.current.style.setProperty('--dy', `${v.y}px`);
  }, []);

  const drag = useDrag({
    enabled: useCallback(() => isDesktop() && !maximized, [maximized]),
    getStart,
    apply,
    commit: onOffset,
    clamp,
  });

  const back = backLabel ?? t.apps.home;

  return (
    <section
      ref={ref}
      className={`win ${className}`}
      data-max={maximized || undefined}
      data-full={(phone && full) || undefined}
      data-closing={closing || undefined}
      data-hidden={hidden || undefined}
      data-front={isFront || undefined}
      aria-labelledby={titleId}
      style={{ '--dx': `${offset.x}px`, '--dy': `${offset.y}px`, zIndex: z }}
      onPointerDownCapture={() => raise(id)}
      onFocusCapture={() => raise(id)}
    >
      <div
        className="win__bar"
        title={onMaximize ? w.dragHint : undefined}
        onDoubleClick={(e) => {
          if (onMaximize && isDesktop() && !e.target.closest('button, a')) onMaximize();
        }}
        {...drag}
      >
        <div className="win__lights">
          <button type="button" className="win__light win__light--close" onClick={leave(onClose)} disabled={!onClose} aria-label={w.close}>
            <PiXBold aria-hidden="true" />
          </button>
          <button type="button" className="win__light win__light--min" onClick={phone ? leave(onClose) : onMinimize} disabled={phone ? !onClose : !onMinimize} aria-label={w.minimize}>
            <PiMinusBold aria-hidden="true" />
          </button>
          <button
            type="button"
            className="win__light win__light--zoom"
            onClick={phone ? () => setFull((v) => !v) : onMaximize}
            disabled={phone ? false : !onMaximize}
            aria-label={(phone ? full : maximized) ? w.restore : w.maximize}
          >
            <PiPlusBold aria-hidden="true" />
          </button>
        </div>

        {backHref ? (
          <Link href={backHref} className="win__back">
            <PiCaretLeftBold aria-hidden="true" />
            <span>{back}</span>
          </Link>
        ) : onBack ? (
          <button type="button" className="win__back" onClick={onBack}>
            <PiCaretLeftBold aria-hidden="true" />
            <span>{back}</span>
          </button>
        ) : null}

        <p className="win__title" id={titleId}>
          {title}
        </p>
      </div>
      {toolbar}
      {children}
    </section>
  );
}
