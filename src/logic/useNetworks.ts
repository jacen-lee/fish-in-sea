import { useState } from 'react';
import { authenticate } from '@/logic/providerAuth';
import { useSea } from '@/state/sea';

export function useNetworks() {
  const { meta, x, toggleMeta, toggleX } = useSea();
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function press(network: 'meta' | 'x') {
    const on = network === 'meta' ? meta : x;
    const toggle = network === 'meta' ? toggleMeta : toggleX;
    if (on) {
      toggle();
      setNote(null);
      return;
    }
    if (busy) {
      return;
    }
    setBusy(true);
    const result = await authenticate(network);
    setBusy(false);
    if (result.status === 'ok') {
      toggle();
      setNote(null);
    } else if (result.status === 'practice') {
      toggle();
      setNote(result.note);
    } else if (result.status === 'error') {
      setNote(result.message);
    }
  }

  return { press, note, busy };
}
