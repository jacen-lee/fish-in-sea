import type { ImageSourcePropType } from 'react-native';

export function photoSource(photo: string | ImageSourcePropType): ImageSourcePropType {
  return typeof photo === 'string' ? { uri: photo } : photo;
}
