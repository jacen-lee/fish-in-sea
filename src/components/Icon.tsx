import Svg, { Path } from 'react-native-svg';
import { colors } from '@/theme';

export type IconName =
  | 'spark'
  | 'heart'
  | 'calendar'
  | 'user'
  | 'chat'
  | 'bell'
  | 'shield'
  | 'flag'
  | 'block'
  | 'gear'
  | 'chevron'
  | 'close'
  | 'check'
  | 'pin'
  | 'up'
  | 'down'
  | 'send'
  | 'more'
  | 'lock'
  | 'help'
  | 'doc';

const paths: Record<IconName, string[]> = {
  spark: ['M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z', 'M18.5 16l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2z'],
  heart: ['M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z'],
  calendar: ['M5 6h14a1 1 0 011 1v12a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1z', 'M4 10h16', 'M8 4v4', 'M16 4v4'],
  user: ['M12 12a4 4 0 100-8 4 4 0 000 8z', 'M4.5 20a7.5 7.5 0 0115 0'],
  chat: ['M5 5h14a1 1 0 011 1v9a1 1 0 01-1 1h-7l-4 3.5V16H5a1 1 0 01-1-1V6a1 1 0 011-1z'],
  bell: ['M6 16V11a6 6 0 0112 0v5l1.5 2h-15L6 16z', 'M10 20.5a2 2 0 004 0'],
  shield: ['M12 3l7 3v5.5c0 4.2-3 7.7-7 9.5-4-1.8-7-5.300-7-9.500V6l7-3z', 'M9 12l2 2 4-4'],
  flag: ['M6 21V4', 'M6 5h11l-2 4 2 4H6'],
  block: ['M12 21a9 9 0 100-18 9 9 0 000 18z', 'M5.600 5.600l12.800 12.800'],
  gear: ['M12 15a3 3 0 100-6 3 3 0 000 6z', 'M19.400 13a7.600 7.600 0 000-2l2-1.500-2-3.400-2.300.9a7.500 7.500 0 00-1.700-1L15 3.500h-4l-.4 2.500a7.500 7.500 0 00-1.700 1l-2.300-.9-2 3.400 2 1.500a7.600 7.600 0 000 2l-2 1.500 2 3.400 2.300-.9a7.500 7.500 0 001.700 1l.4 2.500h4l.4-2.500a7.500 7.500 0 001.700-1l2.300.9 2-3.400-2-1.500z'],
  chevron: ['M9 5l7 7-7 7'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  check: ['M5 12.500l4.500 4.500L19 7.500'],
  pin: ['M12 21s6-5.400 6-11a6 6 0 10-12 0c0 5.600 6 11 6 11z', 'M12 12a2 2 0 100-4 2 2 0 000 4z'],
  up: ['M6 14l6-6 6 6'],
  down: ['M6 10l6 6 6-6'],
  send: ['M4 12l16-8-6 16-3-7-7-1z'],
  more: ['M6 12h.01', 'M12 12h.01', 'M18 12h.01'],
  lock: ['M6 11h12a1 1 0 011 1v7a1 1 0 01-1 1H6a1 1 0 01-1-1v-7a1 1 0 011-1z', 'M8 11V8a4 4 0 018 0v3'],
  help: ['M12 21a9 9 0 100-18 9 9 0 000 18z', 'M9.500 9.500a2.500 2.500 0 114 2c-.9.600-1.500 1.100-1.500 2', 'M12 17h.01'],
  doc: ['M7 3h7l5 5v12a1 1 0 01-1 1H7a1 1 0 01-1-1V4a1 1 0 011-1z', 'M14 3v5h5', 'M9 13h6', 'M9 17h6'],
};

export function Icon({
  name,
  size = 22,
  color = colors.foam,
  strokeWidth = 1.8,
  filled = false,
}: {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
  filled?: boolean;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {paths[name].map((d) => (
        <Path
          key={d}
          d={d}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill={filled ? color : 'none'}
        />
      ))}
    </Svg>
  );
}
