'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { PiDotsThreeBold } from 'react-icons/pi';

/** Small options menu: button + list, closes on Escape, outside click, or choice. */
export default function Menu({ label, items }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const btnRef = useRef(null);
  const listId = useId();
  const listRef = useRef(null);

  // Keep the list inside the screen: it is anchored to the button's right
  // edge, which on a narrow card in the left column pushed it off-screen.
  useLayoutEffect(() => {
    const el = listRef.current;
    if (!open || !el) return;
    el.style.translate = '';
    const r = el.getBoundingClientRect();
    const margin = 8;
    const over = margin - r.left;
    const under = r.right - (window.innerWidth - margin);
    if (over > 0) el.style.translate = `${over}px 0`;
    else if (under > 0) el.style.translate = `${-under}px 0`;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    rootRef.current?.querySelector('[role="menuitem"]')?.focus();
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const onListKey = (e) => {
    const els = [...rootRef.current.querySelectorAll('[role="menuitem"]')];
    const i = els.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      els[(i + 1) % els.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      els[(i - 1 + els.length) % els.length]?.focus();
    }
  };

  return (
    <div className="menu" ref={rootRef} data-nodrag>
      <button
        ref={btnRef}
        type="button"
        className="icon-btn"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((v) => !v)}
      >
        <PiDotsThreeBold aria-hidden="true" />
      </button>
      {open && (
        <ul ref={listRef} className="menu__list" role="menu" id={listId} onKeyDown={onListKey}>
          {items.map((item) => (
            <li key={item.label} role="none">
              <button
                type="button"
                role="menuitem"
                className="menu__item"
                onClick={() => {
                  setOpen(false);
                  btnRef.current?.focus();
                  item.onSelect();
                }}
              >
                <span>{item.label}</span>
                {item.hint && <span className="menu__hint">{item.hint}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
