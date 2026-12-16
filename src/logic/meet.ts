import type { Person, TimeSlot } from '@/data/profiles';

export type MeetDay =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday';

export type DateWindow = {
  id: string;
  day: MeetDay;
  start: number;
  end: number;
};

export const meetDays: { id: MeetDay; label: string; short: string }[] = [
  { id: 'monday', label: 'Monday', short: 'Mon' },
  { id: 'tuesday', label: 'Tuesday', short: 'Tue' },
  { id: 'wednesday', label: 'Wednesday', short: 'Wed' },
  { id: 'thursday', label: 'Thursday', short: 'Thu' },
  { id: 'friday', label: 'Friday', short: 'Fri' },
  { id: 'saturday', label: 'Saturday', short: 'Sat' },
  { id: 'sunday', label: 'Sunday', short: 'Sun' },
];

const dayOrder: MeetDay[] = meetDays.map((day) => day.id);
const weekdays: MeetDay[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];

const slotRanges: Record<TimeSlot, { days: MeetDay[]; start: number; end: number }> = {
  'Weekday morning': { days: weekdays, start: 8 * 60, end: 11 * 60 + 30 },
  'Weekday evening': { days: weekdays, start: 17 * 60 + 30, end: 21 * 60 },
  'Friday night': { days: ['friday'], start: 19 * 60, end: 22 * 60 + 30 },
  'Saturday afternoon': { days: ['saturday'], start: 12 * 60 + 30, end: 17 * 60 },
  'Sunday morning': { days: ['sunday'], start: 9 * 60, end: 12 * 60 + 30 },
  'Sunday evening': { days: ['sunday'], start: 17 * 60, end: 20 * 60 + 30 },
};

const cafes = [
  { name: 'Harbor Coffee', area: 'Harbor Steps', latitude: 37.8082, longitude: -122.4098 },
  { name: 'Salt & Co', area: 'Salt Market', latitude: 37.8018, longitude: -122.4012 },
  { name: 'Jetty Cup', area: 'North Jetty', latitude: 37.8114, longitude: -122.4146 },
  { name: 'Lantern Coffee', area: 'Lantern Hill', latitude: 37.7986, longitude: -122.4182 },
  { name: 'Window Seat', area: 'Ferry Building', latitude: 37.7956, longitude: -122.3934 },
];

export const harborSpot = { latitude: 37.8084, longitude: -122.4102 };

export function formatClock(total: number) {
  const minutes = Math.max(0, Math.min(24 * 60 - 1, Math.round(total)));
  const hour24 = Math.floor(minutes / 60);
  const minute = minutes % 60;
  const period = hour24 >= 12 ? 'PM' : 'AM';
  const hour = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour}:${minute.toString().padStart(2, '0')} ${period}`;
}

const jsWeekday: Record<MeetDay, number> = {
  sunday: 0,
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
};

export function nextDate(day: MeetDay, atMinutes?: number, from = new Date()) {
  const date = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  let delta = (jsWeekday[day] - date.getDay() + 7) % 7;
  if (delta === 0 && atMinutes != null) {
    const now = from.getHours() * 60 + from.getMinutes();
    if (atMinutes <= now) {
      delta = 7;
    }
  }
  date.setDate(date.getDate() + delta);
  return date;
}

export function formatMonthDay(date: Date) {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function dayName(day: MeetDay, which: 'label' | 'short') {
  return meetDays.find((item) => item.id === day)?.[which] ?? day;
}

function datePhrase(days: MeetDay[], atMinutes: number) {
  const dated = days
    .map((day) => ({ day, date: nextDate(day, atMinutes) }))
    .sort((a, b) => a.date.getTime() - b.date.getTime());
  if (dated.length === 1) {
    return `${dayName(dated[0].day, 'label')}, ${formatMonthDay(dated[0].date)}`;
  }
  const contiguous = dated.every((item, index) => {
    if (index === 0) {
      return true;
    }
    const previous = dated[index - 1].date;
    const next = new Date(previous.getFullYear(), previous.getMonth(), previous.getDate() + 1);
    return next.toDateString() === item.date.toDateString();
  });
  if (contiguous) {
    return `${formatMonthDay(dated[0].date)}–${formatMonthDay(dated[dated.length - 1].date)}`;
  }
  return dated.map((item) => `${dayName(item.day, 'short')} ${formatMonthDay(item.date)}`).join(', ');
}

export function formatMeeting(day: MeetDay, start: number) {
  return `${dayName(day, 'label')}, ${formatMonthDay(nextDate(day, start))}, ${formatClock(start)}`;
}

export function formatWindow(window: DateWindow) {
  const when = `${formatMonthDay(nextDate(window.day, window.start))}, ${formatClock(window.start)}–${formatClock(window.end)}`;
  return `${dayName(window.day, 'label')}, ${when}`;
}

export type OpenTime = {
  id: string;
  label: string;
  windows: { day: MeetDay; start: number; end: number }[];
};

export function openTimes(slots: TimeSlot[]): OpenTime[] {
  return slots.map((slot) => {
    const range = slotRanges[slot];
    const clock = `${formatClock(range.start)}–${formatClock(range.end)}`;
    return {
      id: slot,
      label: `${datePhrase(range.days, range.start)}, ${clock}`,
      windows: range.days.map((day) => ({ day, start: range.start, end: range.end })),
    };
  });
}

export function formatAvailability(slots: TimeSlot[]) {
  return openTimes(slots).map((time) => time.label);
}

export type Opening = {
  day: MeetDay;
  start: number;
  date: Date;
};

export function theirOpenings(slots: TimeSlot[]): Opening[] {
  const seen = new Set<string>();
  const options: Opening[] = [];
  for (const slot of slots) {
    const range = slotRanges[slot];
    for (const day of range.days) {
      for (let minute = range.start; minute + 15 <= range.end; minute += 15) {
        const key = `${day}:${minute}`;
        if (seen.has(key)) {
          continue;
        }
        seen.add(key);
        options.push({ day, start: minute, date: nextDate(day, minute) });
      }
    }
  }
  options.sort((a, b) => a.date.getTime() - b.date.getTime() || a.start - b.start);
  return options;
}

export function toMinutes(hour: number, minute: number, period: 'AM' | 'PM') {
  const normalized = (hour % 12) + (period === 'PM' ? 12 : 0);
  return normalized * 60 + minute;
}

export type MeetingOption = {
  day: MeetDay;
  start: number;
  key: string;
  label: string;
};

export function meetingOptions(mine: DateWindow[], person: Person): MeetingOption[] {
  const options: MeetingOption[] = [];
  const seen = new Set<string>();
  for (const window of mine) {
    for (const slot of person.availability) {
      const range = slotRanges[slot];
      if (!range.days.includes(window.day)) {
        continue;
      }
      const start = Math.ceil(Math.max(window.start, range.start) / 15) * 15;
      const end = Math.min(window.end, range.end);
      for (let minute = start; minute + 15 <= end; minute += 15) {
        const key = `${window.day}:${minute}`;
        if (seen.has(key)) {
          continue;
        }
        seen.add(key);
        options.push({ day: window.day, start: minute, key, label: formatMeeting(window.day, minute) });
      }
    }
  }
  options.sort((a, b) => dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day) || a.start - b.start);
  return options;
}

export function bestMeeting(
  mine: DateWindow[],
  person: Person,
  pick: number,
  taken?: ReadonlySet<string>,
) {
  const options = meetingOptions(mine, person).filter((item) => !taken?.has(item.key));
  if (options.length === 0) {
    return null;
  }
  const index = ((pick % options.length) + options.length) % options.length;
  const best = options[index];
  return {
    label: best.label,
    key: best.key,
    remaining: options.length,
  };
}

export function repairBooked(
  booked: Record<string, string>,
  windows: DateWindow[],
  people: Person[],
) {
  const next: Record<string, string> = {};
  const taken = new Set<string>();
  for (const [id, key] of Object.entries(booked)) {
    const person = people.find((item) => item.id === id);
    if (!person) {
      continue;
    }
    const options = meetingOptions(windows, person).filter((item) => !taken.has(item.key));
    const keep = options.find((item) => item.key === key) ?? options[0];
    if (!keep) {
      continue;
    }
    next[id] = keep.key;
    taken.add(keep.key);
  }
  return next;
}

export function sameBooked(left: Record<string, string>, right: Record<string, string>) {
  const keys = Object.keys(left);
  return keys.length === Object.keys(right).length && keys.every((key) => left[key] === right[key]);
}

export function coffeeShop(personId: string, mine: { latitude: number; longitude: number }) {
  const them = spotFor(personId);
  const mid = {
    latitude: (mine.latitude + them.latitude) / 2,
    longitude: (mine.longitude + them.longitude) / 2,
  };
  const cafe = [...cafes].sort((a, b) => distance(a, mid) - distance(b, mid))[0];
  return `${cafe.name}, ${cafe.area}`;
}

function spotFor(id: string) {
  const n = [...id].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
  return {
    latitude: 37.794 + (n % 30) / 1500,
    longitude: -122.421 + (n % 28) / 1500,
  };
}

export function milesBetween(
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number },
) {
  const north = (a.latitude - b.latitude) * 69;
  const east = (a.longitude - b.longitude) * 54;
  return Math.hypot(north, east);
}

export function formatDistance(miles: number) {
  if (miles < 0.1) {
    return 'Nearby';
  }
  const rounded = miles < 10 ? Math.round(miles * 10) / 10 : Math.round(miles);
  const shown = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  return `${shown} ${rounded === 1 ? 'mile' : 'miles'} away`;
}

function distance(
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number },
) {
  return milesBetween(a, b);
}
