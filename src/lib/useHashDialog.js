import { useCallback, useRef, useSyncExternalStore } from 'react';

const clearHash = () =>
  window.history.replaceState(null, '', window.location.pathname + window.location.search);

const subscribe = (onChange) => {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
};

/**
 * Keeps a dialog's open state in the page's hash, so Back closes it, Forward
 * opens it again and its address can be shared. The prerendered page has it closed.
 */
export function useHashDialog(hash) {
  const open = useSyncExternalStore(subscribe, () => window.location.hash === hash, () => false);

  const leaving = useRef(false);

  const setOpen = useCallback((next) => {
    if (next === (window.location.hash === hash)) return;
    if (next) {
      // Coming back to an address like /#trx, the browser would scroll to that section first.
      if (window.location.hash) clearHash();
      window.location.hash = hash;
      // Marks this history entry as opened from the page, so the page is the entry behind it.
      window.history.replaceState({ openedHere: true }, '');
    } else if (window.history.state?.openedHere) {
      // Going back takes a moment. A second click before it lands would go back twice.
      if (leaving.current) return;
      leaving.current = true;
      window.addEventListener('hashchange', () => { leaving.current = false; }, { once: true });
      window.history.back();
    } else {
      // Opened from a link, so going back would leave the site. Drop the hash instead.
      clearHash();
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    }
  }, [hash]);

  return [open, setOpen];
}
