import { useEffect, useLayoutEffect, useState } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

// --ease from index.css, and an expo-out for the few authored entrances.
export const EASE = [0.22, 1, 0.36, 1];
export const EASE_EXPO = [0.19, 1, 0.22, 1];

/**
 * The end state of an entrance that starts from a transform. The prerendered
 * HTML can't know the visitor's setting, so everyone starts from the same
 * hidden transform; with reduced motion it is undone in one step and the
 * element fades in where it stands.
 */
export const arrive = (reduce, to, { duration, ease, delay = 0 }) =>
  reduce
    ? { ...to, opacity: [0, 1], transition: { duration: 0, delay, opacity: { duration: 0.3, ease, delay } } }
    : { ...to, transition: { duration, ease, delay } };

// The page is prerendered, so layout effects only run in the browser.
export const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(QUERY).matches
  );

  useEffect(() => {
    const mq = window.matchMedia(QUERY);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

export function useMedia(query, fallback = false) {
  const [match, setMatch] = useState(fallback);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const sync = () => setMatch(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [query]);
  return match;
}

export const useFinePointer = () => useMedia('(hover: hover) and (pointer: fine)');
