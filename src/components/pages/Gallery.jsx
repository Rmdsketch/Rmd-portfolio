'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { PiCaretLeftBold, PiCaretRightBold } from 'react-icons/pi';
import { fmt } from '@/lib/format';

/** One screenshot at a time. Controls only appear when there is more than one. */
export default function Gallery({ images, title, labels, sizes, priority = false, device, focus, animated = false }) {
  const [i, setI] = useState(0);
  // Slide: the picture that is leaving stays for one transition, then goes.
  const [slide, setSlide] = useState({ from: null, dir: 1 });
  const [paused, setPaused] = useState(false);
  const n = images.length;
  const go = (d) => {
    setSlide({ from: i, dir: d });
    setI((v) => (v + d + n) % n);
  };
  const to = (k) => {
    if (k === i) return;
    setSlide({ from: i, dir: k > i ? 1 : -1 });
    setI(k);
  };
  const img = images[i];
  // An animated picture (GIF or animated WebP) must skip the image optimizer,
  // which would flatten it to one frame; static pictures still use it.
  const isGif = animated || img.src.endsWith('.gif');
  // 'phone' and 'laptop' draw the screenshot inside a device frame (14.26/14.27).
  const framed = device === 'phone' || device === 'laptop' || device === 'notebook';
  const phone = framed;
  const turb = useRef(null);
  const x0 = useRef(null);
  const wide = device === 'phone' && img.width / img.height > 0.8;

  useEffect(() => {
    if (slide.from === null) return;
    const id = setTimeout(() => setSlide((v) => ({ ...v, from: null })), 600);
    return () => clearTimeout(id);
  }, [slide, i]);

  // Auto-advance (REDESIGN 14.28): with more than one picture the gallery
  // slides on by itself every 4.5 s. The timer restarts after every change
  // (so a manual click is never followed by an instant second slide) and
  // stops while the pointer or focus is inside, in a hidden tab, and for
  // visitors who ask for reduced motion (WCAG 2.2.2).
  useEffect(() => {
    if (n < 2 || paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setTimeout(() => {
      if (!document.hidden) go(1);
      else setI((v) => v);
    }, 4500);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, paused, n]);

  // Hand-drawn outline that "boils" (from the reference portfolio): the SVG
  // noise seed changes a few times a second. Off for reduced motion, a hidden
  // tab, and Safari (slow SVG filter redraws, so the lines stay wobbly, still).
  useEffect(() => {
    if (!phone || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (/^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent)) return;
    let seed = 1;
    const id = setInterval(() => {
      if (!document.hidden) turb.current?.setAttribute('seed', (seed = (seed % 6) + 1));
    }, 160);
    return () => clearInterval(id);
  }, [phone]);

  return (
    <div
      className="gallery"
      role={n > 1 ? 'group' : undefined}
      aria-roledescription={n > 1 ? 'carousel' : undefined}
      aria-label={n > 1 ? `${labels.gallery}: ${title}` : undefined}
      // Only a real mouse or keyboard focus pauses: on a touch screen a tap
      // would leave the slideshow stopped for good.
      onPointerEnter={(e) => e.pointerType === 'mouse' && setPaused(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setPaused(false)}
      onFocus={(e) => e.target.matches(':focus-visible') && setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={(e) => {
        if (n < 2) return;
        if (e.key === 'ArrowRight') go(1);
        if (e.key === 'ArrowLeft') go(-1);
      }}
    >
      <div
        className={`gallery__frame${framed ? ` gallery__frame--${device}` : ''}`}
        data-wide={wide || undefined}
        title={phone && n > 1 ? labels.next : undefined}
        onClick={phone && n > 1 ? () => go(1) : undefined}
        onTouchStart={phone && n > 1 ? (e) => (x0.current = e.touches[0].clientX) : undefined}
        onTouchEnd={
          phone && n > 1
            ? (e) => {
                const dx = e.changedTouches[0].clientX - (x0.current ?? e.changedTouches[0].clientX);
                x0.current = null;
                if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
              }
            : undefined
        }
      >
        {phone && (
          <svg width="0" height="0" className="gallery__defs" aria-hidden="true" focusable="false">
            <filter id="wobble">
              <feTurbulence ref={turb} type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="1" />
              <feDisplacementMap in="SourceGraphic" scale="3" />
            </filter>
          </svg>
        )}
        {slide.from !== null && slide.from !== i && (
          <Image
            key={`out-${images[slide.from].src}`}
            src={images[slide.from]}
            alt=""
            sizes={sizes}
            className="gallery__img gallery__img--out"
            style={focus?.[slide.from] ? { objectPosition: `50% ${focus[slide.from] === 'center' ? '50%' : focus[slide.from]}` } : undefined}
            data-dir={slide.dir}
            unoptimized={isGif}
            placeholder="empty"
            aria-hidden="true"
          />
        )}
        <Image
          key={img.src}
          src={img}
          alt={fmt(labels.imageOf, { i: i + 1, n, title })}
          sizes={sizes}
          className={`gallery__img${slide.from !== null ? ' gallery__img--in' : ''}`}
          style={focus?.[i] ? { objectPosition: `50% ${focus[i] === 'center' ? '50%' : focus[i]}` } : undefined}
          data-dir={slide.dir}
          priority={priority && i === 0}
          unoptimized={isGif}
          placeholder={isGif ? 'empty' : 'blur'}
        />
      </div>
      {n > 1 && (
        <div className="gallery__controls">
          <button type="button" className="icon-btn" onClick={() => go(-1)} aria-label={labels.prev}>
            <PiCaretLeftBold aria-hidden="true" />
          </button>
          <div className="gallery__dots">
            {images.map((_, k) => (
              <button
                key={k}
                type="button"
                className="gallery__dot"
                aria-label={fmt(labels.goTo, { i: k + 1 })}
                aria-current={k === i ? 'true' : undefined}
                onClick={() => to(k)}
              />
            ))}
          </div>
          <span className="gallery__count mono" aria-live="polite">
            {i + 1}/{n}
          </span>
          <button type="button" className="icon-btn" onClick={() => go(1)} aria-label={labels.next}>
            <PiCaretRightBold aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
