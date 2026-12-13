'use client';

import { motion, useReducedMotion } from 'motion/react';

/** Fades and rises a block in once as it scrolls into view (Motion). */
export default function Reveal({ as = 'div', delay = 0, className, children, ...rest }) {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      initial={reduce ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1], delay }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
