import coreWebVitals from 'eslint-config-next/core-web-vitals';

/**
 * Next.js 16 flat config — run with `npm run lint` (or `npx eslint .`).
 *
 * `next/core-web-vitals` plus two React 19 compiler rules downgraded to
 * "warn". They flag patterns this codebase uses on purpose and correctly:
 * reading localStorage / matchMedia inside an effect (the server cannot know
 * those values, so it must happen after hydration), resetting state when a
 * window closes, and measuring the DOM in a layout effect. None of them are
 * bugs, but with the default "error" level they drown out real problems.
 */
const config = [
  { ignores: ['node_modules/**', '.next/**', 'public/**', 'out/**'] },
  ...coreWebVitals,
  {
    rules: {
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/refs': 'warn',
    },
  },
];

export default config;
