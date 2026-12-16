import { useState } from 'react';
import { Linking } from 'react-native';
import { backend, practiceNote } from '@/logic/backend';
import { authenticate } from '@/logic/providerAuth';
import { isExpired } from '@/logic/session';
import { useSea } from '@/state/sea';

const labels = { meta: 'Meta', x: 'X' } as const;

export function useNetworks() {
  const { meta, x, setNetwork, tokenFor, contactsOn, contactsDenied, connectContacts, disconnectContacts } = useSea();
  const [note, setNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function press(network: 'meta' | 'x') {
    const on = network === 'meta' ? meta : x;
    if (on) {
      setNetwork(network, false);
      setNote(null);
      return;
    }
    if (busy) {
      return;
    }
    const existing = tokenFor(network);
    if (existing && !isExpired(existing)) {
      setNetwork(network, true);
      setNote(backend.live ? null : practiceNote);
      return;
    }
    setBusy(true);
    const result = await authenticate(network);
    setBusy(false);
    if (result.status === 'ok') {
      setNetwork(network, true, result.token);
      if (backend.live && result.token) {
        const people = await backend.importConnections(network, result.token);
        setNote(`Found ${people.length} ${labels[network]} contacts.`);
      } else {
        setNote(practiceNote);
      }
    } else if (result.status === 'practice') {
      setNetwork(network, true);
      setNote(result.note);
    } else if (result.status === 'error') {
      setNote(result.message);
    } else {
      setNote(null);
    }
  }

  async function pressContacts() {
    if (contactsOn) {
      disconnectContacts();
      return;
    }
    await connectContacts();
  }

  return {
    press,
    pressContacts,
    note,
    busy,
    contactsDenied,
    openSettings: () => void Linking.openSettings(),
  };
}
