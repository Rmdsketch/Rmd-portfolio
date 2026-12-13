'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';
import SkillIcon from '@/components/pages/SkillIcon';
import { stackIcons } from '@/content/skills';
import { descriptionPoints, isBulleted } from '@/lib/text';
import geoait from '@/assets/logos/geoait.svg';
import mitech from '@/assets/logos/mitech.svg';
import unjaya from '@/assets/logos/unjaya.svg';

// Logos are traced/redrawn as SVG from the files in ~/Pictures/assets (see
// REDESIGN 14.31). Matched by organisation name.
const LOGOS = [
  [/geo ai twinverse/i, geoait],
  [/mitech/i, mitech],
  [/achmad yani/i, unjaya],
];
export const logoFor = (org) => LOGOS.find(([re]) => re.test(org))?.[1] ?? null;

// The page scrolls inside the window body (desktop) or the desktop area
// (phone), not the document, so the scroll progress must be read from that
// element. Walk up to the nearest scrollable ancestor.
function scrollParent(el) {
  for (let p = el?.parentElement; p; p = p.parentElement) {
    const o = getComputedStyle(p).overflowY;
    if ((o === 'auto' || o === 'scroll') && p.scrollHeight > p.clientHeight) return p;
  }
  return null;
}

/**
 * Track record: a line draws itself down the timeline as the visitor scrolls,
 * each entry rises in when it arrives and its dot lights up. Motion (Framer
 * Motion 12). With reduced motion everything is simply shown, line complete.
 */
export default function ExperienceTimeline({ items }) {
  const reduce = useReducedMotion();
  const listRef = useRef(null);
  const scroller = useRef(null);
  // The pill keeps its button, but the tooltip belongs to the hover alone:
  // clicking a pill takes the tooltip away until the pointer comes back.
  const [dismissed, setDismissed] = useState(null);
  useLayoutEffect(() => {
    const root = listRef.current;
    scroller.current = scrollParent(root);
    if (!root) return undefined;

    // The line must span exactly from the first dot to the last one: it used
    // to run past the final entry whenever that entry was expanded. Layout
    // numbers (offsetTop) are used on purpose — the dots carry an entrance
    // scale animation, and getBoundingClientRect would read the scaled box.
    const measure = () => {
      const entries = root.querySelectorAll('.timeline__item');
      const first = entries[0];
      const last = entries[entries.length - 1];
      const firstDot = first?.querySelector('.timeline__dot');
      const lastDot = last?.querySelector('.timeline__dot');
      if (!firstDot || !lastDot) return;
      const centre = (entry, dot) => entry.offsetTop + dot.offsetTop + dot.offsetHeight / 2;
      root.style.setProperty('--line-top', `${centre(first, firstDot)}px`);
      root.style.setProperty('--line-bottom', `${root.offsetHeight - centre(last, lastDot)}px`);
    };

    measure();
    // Anything that moves the dots (an entry opening, a resize, webfonts
    // settling) changes the list box, so one observer covers them all.
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    container: scroller,
    target: listRef,
    offset: ['start 75%', 'end 55%'],
  });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.4 });

  return (
    <ol className="timeline" ref={listRef}>
      <span className="timeline__track" aria-hidden="true" />
      <motion.span className="timeline__fill" aria-hidden="true" style={{ scaleY: reduce ? 1 : fill }} />
      {items.map((item, i) => {
        const logo = logoFor(item.org);
        return (
          <motion.li
            key={item.role}
            className="timeline__item"
            initial={reduce ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1], delay: reduce ? 0 : 0.05 }}
          >
            <motion.span
              className="timeline__dot"
              aria-hidden="true"
              initial={reduce ? false : { scale: 0.4 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ type: 'spring', stiffness: 380, damping: 18 }}
            />
            <details className="timeline__details" open={i === 0}>
              <summary>
                {logo && (
                  <span className="timeline__logo">
                    <Image src={logo} alt="" width={40} height={40} unoptimized />
                  </span>
                )}
                <span className="timeline__text">
                  <span className="timeline__role">{item.role}</span>
                  <span className="timeline__org">
                    {item.org} · {item.type}
                  </span>
                  <span className="timeline__when">
                    {item.period} · {item.place}
                  </span>
                </span>
              </summary>
              <div className="timeline__body">
                {item.description &&
                  (isBulleted(item.description) ? (
                    <ul className="timeline__points">
                      {descriptionPoints(item.description).map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="prewrap">{item.description}</p>
                  ))}
                {item.skills?.length > 0 && (
                  <ul className="skillpills">
                    {item.skills.map((s) => {
                      const icon = stackIcons[s];
                      if (!icon) {
                        return (
                          <li key={s} className="tag tag--small">
                            {s}
                          </li>
                        );
                      }
                      const openKey = `${i}:${s}`;
                      const off = dismissed === openKey;
                      return (
                        <li
                          key={s}
                          className={off ? 'skillpill is-off' : 'skillpill'}
                          onMouseEnter={() => setDismissed(null)}
                        >
                          <button
                            type="button"
                            className="skillpill__btn"
                            aria-label={s}
                            onClick={() => setDismissed(openKey)}
                          >
                            <SkillIcon name={icon} />
                          </button>
                          <span className="tech__tip" aria-hidden="true">
                            {s}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </details>
          </motion.li>
        );
      })}
    </ol>
  );
}
