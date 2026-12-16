import type { Person } from '@/data/profiles';
import { bestMeeting, coffeeShop, meetingOptions, type DateWindow } from '@/logic/meet';

export function parseList(text: string) {
  return text
    .split(/[,|\n]/)
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

export function sharedWords(mine: string[], theirs: string[]) {
  const wanted = new Set(mine.map((item) => item.toLowerCase()));
  return theirs.filter((item) => wanted.has(item.toLowerCase()));
}

export function sharedType(typeText: string, theirs: string[]) {
  const wanted = new Set(parseList(typeText).map((item) => item.toLowerCase()));
  return theirs.filter((name) => wanted.has(name.toLowerCase()));
}

export type PlanReason = 'crush' | 'nearby' | 'saw' | 'alike';
export type PlanStatus = 'needs-time' | 'suggested' | 'waiting' | 'set';
export type DateOrigin = 'Spark' | 'Private Crush' | 'I saw' | 'Saw me';

export type Plan = {
  person: Person;
  reason: PlanReason;
  from: DateOrigin;
  slot?: string;
  slotKey?: string;
  place?: string;
  status: PlanStatus;
  remainingSwaps: number;
  timePending?: boolean;
  conflicts?: { key: string; label: string; name: string }[];
};

export function buildPlan(
  person: Person,
  reason: PlanReason,
  from: DateOrigin,
  windows: DateWindow[],
  pick: number,
  confirmed: boolean,
  spot: { latitude: number; longitude: number },
  taken?: ReadonlySet<string>,
  lockedKey?: string,
): Plan {
  const options = meetingOptions(windows, person);
  const locked = lockedKey ? options.find((item) => item.key === lockedKey) : undefined;
  const meeting = locked
    ? {
        label: locked.label,
        key: locked.key,
        remaining: options.filter((item) => item.key === locked.key || !taken?.has(item.key)).length,
      }
    : bestMeeting(windows, person, pick, taken);
  if (!meeting) {
    return { person, reason, from, status: 'needs-time', remainingSwaps: 0 };
  }
  const status: PlanStatus = !confirmed ? 'suggested' : person.readyToMeet ? 'set' : 'waiting';
  return {
    person,
    reason,
    from,
    slot: meeting.label,
    slotKey: meeting.key,
    place: coffeeShop(person.id, spot),
    status,
    remainingSwaps: meeting.remaining,
  };
}
