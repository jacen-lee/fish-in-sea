import { useCallback, useEffect, useRef, useState } from 'react';
import { warn } from '@/logic/haptics';

export type Message = {
  id: string;
  from: 'me' | 'them';
  text: string;
  at: string;
};

export type AlertKind = 'match' | 'sawme' | 'message' | 'plan' | 'safety';

export type AppAlert = {
  id: string;
  kind: AlertKind;
  text: string;
  personId?: string;
  at: string;
  read: boolean;
};

export type ReportReason =
  | 'Fake profile or spam'
  | 'Inappropriate photos'
  | 'Harassment or abusive messages'
  | 'Underage'
  | 'Feels unsafe'
  | 'Something else';

export const reportReasons: ReportReason[] = [
  'Fake profile or spam',
  'Inappropriate photos',
  'Harassment or abusive messages',
  'Underage',
  'Feels unsafe',
  'Something else',
];

export type Report = {
  id: string;
  personId: string;
  reason: ReportReason;
  note: string;
  at: string;
};

const practiceReplies = [
  'That sounds good to me.',
  'I was hoping you would write.',
  'Saturday afternoon works if you are free.',
  'Coffee by the harbor?',
  'See you there.',
];

function minutesAgo(minutes: number) {
  return new Date(Date.now() - minutes * 60 * 1000).toISOString();
}

function seedThreads(): Record<string, Message[]> {
  return {
    mina: [
      { id: 'm1', from: 'them', text: 'Hi. I think we both noticed each other.', at: minutesAgo(190) },
      { id: 'm2', from: 'me', text: 'We did. Are you free this week?', at: minutesAgo(172) },
      { id: 'm3', from: 'them', text: 'Weekday evening works for me.', at: minutesAgo(41) },
    ],
    sasha: [{ id: 's1', from: 'them', text: 'Nice to match with you.', at: minutesAgo(900) }],
  };
}

function seedAlerts(): AppAlert[] {
  return [
    { id: 'a1', kind: 'match', text: 'Mina Chen also has a crush on you.', personId: 'mina', at: minutesAgo(200), read: false },
    { id: 'a2', kind: 'message', text: 'Mina sent you a message.', personId: 'mina', at: minutesAgo(41), read: false },
    {
      id: 'a3',
      kind: 'safety',
      text: 'Meeting someone new? Pick a public place and tell a friend where you will be.',
      at: minutesAgo(1500),
      read: true,
    },
  ];
}

export function useSocial() {
  const [blockedIds, setBlockedIds] = useState<string[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [threads, setThreads] = useState<Record<string, Message[]>>(seedThreads);
  const [unread, setUnread] = useState<Record<string, number>>({ mina: 1 });
  const [alerts, setAlerts] = useState<AppAlert[]>(seedAlerts);
  const active = useRef<string | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach(clearTimeout);
    };
  }, []);

  function addAlert(kind: AlertKind, text: string, personId?: string) {
    setAlerts((current) => [
      { id: `${Date.now()}-${current.length}`, kind, text, personId, at: new Date().toISOString(), read: false },
      ...current,
    ]);
  }

  function sendMessage(id: string, text: string, name: string) {
    const body = text.trim();
    if (body.length === 0) {
      return;
    }
    const mine: Message = { id: `me-${Date.now()}`, from: 'me', text: body, at: new Date().toISOString() };
    setThreads((current) => ({ ...current, [id]: [...(current[id] ?? []), mine] }));
    const timer = setTimeout(() => {
      const reply: Message = {
        id: `them-${Date.now()}`,
        from: 'them',
        text: practiceReplies[Math.floor(Math.random() * practiceReplies.length)],
        at: new Date().toISOString(),
      };
      setThreads((current) => ({ ...current, [id]: [...(current[id] ?? []), reply] }));
      if (active.current !== id) {
        setUnread((current) => ({ ...current, [id]: (current[id] ?? 0) + 1 }));
        addAlert('message', `${name.split(' ')[0]} sent you a message.`, id);
      }
    }, 1600);
    timers.current.push(timer);
  }

  const openThread = useCallback((id: string | null) => {
    active.current = id;
    if (id) {
      setUnread((current) => {
        if (!current[id]) {
          return current;
        }
        const next = { ...current };
        delete next[id];
        return next;
      });
    }
  }, []);

  const markAlertsRead = useCallback(
    () => setAlerts((current) => (current.some((item) => !item.read) ? current.map((item) => ({ ...item, read: true })) : current)),
    [],
  );

  return {
    blockedIds,
    reports,
    threads,
    unread,
    alerts,
    unreadAlerts: alerts.filter((item) => !item.read).length,
    unreadMessages: Object.values(unread).reduce((sum, count) => sum + count, 0),
    sendMessage,
    addAlert,
    openThread,
    markAlertsRead,
    clearAlerts: () => setAlerts([]),
    blockPerson: (id: string) => {
      warn();
      setBlockedIds((current) => (current.includes(id) ? current : [...current, id]));
    },
    unblockPerson: (id: string) => setBlockedIds((current) => current.filter((item) => item !== id)),
    reportPerson: (personId: string, reason: ReportReason, note: string) =>
      setReports((current) => [
        { id: `${Date.now()}`, personId, reason, note: note.trim(), at: new Date().toISOString() },
        ...current,
      ]),
    dropThread: (id: string) => {
      setThreads((current) => {
        const next = { ...current };
        delete next[id];
        return next;
      });
      setUnread((current) => {
        const next = { ...current };
        delete next[id];
        return next;
      });
    },
    resetSocial: () => {
      setBlockedIds([]);
      setReports([]);
      setThreads(seedThreads());
      setUnread({ mina: 1 });
      setAlerts(seedAlerts());
    },
  };
}
