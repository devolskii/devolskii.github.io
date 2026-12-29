import { useEffect, useState } from 'react';

// The open panel lives in the browser history entry, so Back closes it
// (and Forward or a reload brings it back) without changing the URL.
const current = () => window.history.state?.panel ?? null;

export function usePanelHistory() {
  const [panel, setPanel] = useState(current);

  useEffect(() => {
    const sync = () => setPanel(current());
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  function open(next) {
    window.history.pushState({ panel: next }, '');
    setPanel(next);
  }

  // Goes back over the entry added by open(), so closed panels don't pile up in history.
  function close() {
    if (current()) window.history.back();
  }

  return [panel, open, close];
}
