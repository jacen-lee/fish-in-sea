import { Image, type ImageSourcePropType, type StyleProp, type ImageStyle } from 'react-native';

export function Portrait({
  source,
  size = 56,
  style,
}: {
  source: ImageSourcePropType;
  size?: number;
  style?: StyleProp<ImageStyle>;
}) {
  return (
    <Image
      source={source}
      style={[{ width: size, height: size, borderRadius: size / 2 }, style]}
    />
  );
}
