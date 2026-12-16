import { profiles, selfieAt, type Gender, type Person } from '@/data/profiles';
import { milesBetween } from '@/logic/meet';

const blockMiles = 0.5;
const windowMs = 2 * 60 * 60 * 1000;

export function peopleAtSighting(sighting: {
  gender: Gender;
  at: string;
  latitude: number | null;
  longitude: number | null;
}): Person[] {
  if (sighting.latitude == null || sighting.longitude == null) {
    return [];
  }
  const when = Date.parse(sighting.at);
  const pin = { latitude: sighting.latitude, longitude: sighting.longitude };
  return profiles.filter((person) => {
    const seen = selfieAt[person.id];
    if (!seen || person.gender !== sighting.gender) {
      return false;
    }
    if (milesBetween(pin, person) > blockMiles) {
      return false;
    }
    return Math.abs(Date.parse(seen) - when) <= windowMs;
  });
}
