import { meetupPlace, type Person, type TimeSlot } from '@/data/profiles';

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
  const text = typeText.toLowerCase();
  const words = parseList(typeText).map((item) => item.toLowerCase());
  return theirs.filter((name) => {
    const lowered = name.toLowerCase();
    if (lowered.length > 2 && text.includes(lowered)) {
      return true;
    }
    return words.some(
      (word) => word.length > 2 && (lowered.includes(word) || word.includes(lowered)),
    );
  });
}

export function openSlots(person: Person, mine: string[], skipped: string[]) {
  return person.availability.filter(
    (slot) => mine.includes(slot) && !skipped.includes(`${person.id}:${slot}`),
  );
}

export type PlanReason = 'crush' | 'nearby' | 'alike';
export type PlanStatus = 'needs-time' | 'suggested' | 'waiting' | 'set';

export type Plan = {
  person: Person;
  reason: PlanReason;
  slot?: TimeSlot;
  place?: string;
  status: PlanStatus;
  remainingSwaps: number;
};

export function buildPlan(
  person: Person,
  reason: PlanReason,
  mine: string[],
  skipped: string[],
  confirmed: boolean,
): Plan {
  const slots = openSlots(person, mine, skipped);
  const slot = slots[0];
  if (!slot) {
    return { person, reason, status: 'needs-time', remainingSwaps: 0 };
  }
  const status: PlanStatus = !confirmed ? 'suggested' : person.readyToMeet ? 'set' : 'waiting';
  return {
    person,
    reason,
    slot,
    place: meetupPlace(person.id),
    status,
    remainingSwaps: Math.max(0, slots.length - 1),
  };
}
