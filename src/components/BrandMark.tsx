import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

export type BrandName = 'google' | 'apple' | 'meta' | 'facebook' | 'instagram' | 'x' | 'contacts';

export function BrandMark({
  name,
  size = 22,
  onDark = false,
}: {
  name: BrandName;
  size?: number;
  onDark?: boolean;
}) {
  if (name === 'google') {
    return <GoogleMark size={size} />;
  }
  if (name === 'apple') {
    return <AppleMark size={size} color={onDark ? '#E7F3EF' : '#000000'} />;
  }
  if (name === 'meta') {
    return <MetaMark size={size} />;
  }
  if (name === 'facebook') {
    return <FacebookMark size={size} />;
  }
  if (name === 'instagram') {
    return <InstagramMark size={size} />;
  }
  if (name === 'x') {
    return <XMark size={size} color={onDark ? '#E7F3EF' : '#000000'} />;
  }
  return <ContactsMark size={size} onDark={onDark} />;
}

function GoogleMark({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Path
        fill="#FFC107"
        d="M43.611 20.083H42V20H24v8h11.303C33.654 32.657 29.083 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"
      />
      <Path
        fill="#FF3D00"
        d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"
      />
      <Path
        fill="#4CAF50"
        d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"
      />
      <Path
        fill="#1976D2"
        d="M43.611 20.083H42V20H24v8h11.303a12.04 12.04 0 0 1-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"
      />
    </Svg>
  );
}

function AppleMark({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        fill={color}
        d="M16.37 12.47c.02 2.18 1.91 2.9 1.93 2.91-.02.05-.3 1.03-1 2.04-.6.88-1.23 1.75-2.21 1.77-.97.02-1.28-.57-2.39-.57-1.11 0-1.45.55-2.37.59-.95.04-1.67-.95-2.28-1.82-1.24-1.8-2.19-5.08-.91-7.3.63-1.1 1.76-1.8 2.99-1.82.93-.02 1.81.63 2.39.63.57 0 1.64-.78 2.77-.66.47.02 1.8.19 2.65 1.44-.07.04-1.58.92-1.57 2.79zM14.7 6.2c.5-.61.84-1.46.75-2.3-.72.03-1.6.48-2.12 1.09-.46.54-.87 1.4-.76 2.22.81.06 1.63-.41 2.13-1.01z"
      />
    </Svg>
  );
}

function MetaMark({ size }: { size: number }) {
  const width = size;
  const height = Math.round(size * 0.64);
  return (
    <Svg width={width} height={height} viewBox="0 0 64 40">
      <Path
        fill="#0081FB"
        d="M18 6c-7.2 0-13 5.2-13 14s5.8 14 13 14c4.6 0 8-2.2 11.2-6.2L32 23l2.8 4.8C38 31.8 41.4 34 46 34c7.2 0 13-5.2 13-14S53.2 6 46 6c-4.6 0-8 2.2-11.2 6.2L32 17l-2.8-4.8C24 8.2 22.6 6 18 6zm0 6c2.6 0 4.6 1.6 7 5l2.2 3.8L25 25c-2.4 3.4-4.4 5-7 5-3.8 0-7-3.4-7-8s3.2-8 7-8zm28 0c3.8 0 7 3.4 7 8s-3.2 8-7 8c-2.6 0-4.6-1.6-7-5l-2.2-3.8L39 15c2.4-3.4 4.4-5 7-5z"
      />
    </Svg>
  );
}

function FacebookMark({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Rect width="24" height="24" rx="6" fill="#0866FF" />
      <Path
        fill="#fff"
        d="M15.4 13.1h-2.1v7H10.4v-7H8.7v-2.6h1.7V9c0-1.9 1.1-2.9 2.8-2.9.8 0 1.5.1 1.5.1v1.9h-.9c-.9 0-1.1.5-1.1 1.1v1.3h2.1l-.4 2.6z"
      />
    </Svg>
  );
}

function InstagramMark({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Defs>
        <LinearGradient id="ig" x1="0" y1="1" x2="1" y2="0">
          <Stop offset="0" stopColor="#FEDA75" />
          <Stop offset="0.35" stopColor="#FA7E1E" />
          <Stop offset="0.65" stopColor="#D62976" />
          <Stop offset="1" stopColor="#4F5BD5" />
        </LinearGradient>
      </Defs>
      <Rect x="1" y="1" width="22" height="22" rx="6" fill="url(#ig)" />
      <Rect x="6.2" y="6.2" width="11.6" height="11.6" rx="3.4" stroke="#fff" strokeWidth="1.6" fill="none" />
      <Circle cx="12" cy="12" r="2.5" stroke="#fff" strokeWidth="1.6" fill="none" />
      <Circle cx="16.7" cy="7.4" r="1" fill="#fff" />
    </Svg>
  );
}

function XMark({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        fill={color}
        d="M17.6 3H21l-7.4 8.5L22 21h-6.3l-4.9-6.4L5.6 21H2.2l7.9-9.1L2 3h6.4l4.4 5.9L17.6 3zm-1.1 16.2h1.8L7.6 4.7H5.7l10.8 14.5z"
      />
    </Svg>
  );
}

function ContactsMark({ size, onDark }: { size: number; onDark: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx="12" cy="12" r="12" fill={onDark ? '#E7F3EF' : '#12282E'} />
      <Circle cx="12" cy="9.2" r="3" fill={onDark ? '#12282E' : '#F4EFE4'} />
      <Path
        d="M6.4 18.4c.9-2.7 3-4.2 5.6-4.2s4.7 1.5 5.6 4.2"
        fill={onDark ? '#12282E' : '#F4EFE4'}
      />
    </Svg>
  );
}
