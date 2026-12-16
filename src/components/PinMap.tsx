import { useEffect, useState } from 'react';
import { Image, PanResponder, StyleSheet, Text, View } from 'react-native';
import * as Location from 'expo-location';
import { colors } from '@/theme';

const tileSize = 256;
const tileUrl = process.env.EXPO_PUBLIC_TILE_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const zoom = 15;
const world = tileSize * 2 ** zoom;
const harbor = { latitude: 37.8084, longitude: -122.4102 };

export type Pin = {
  latitude: number;
  longitude: number;
};

export function PinMap({
  pin,
  onPin,
  height = 220,
}: {
  pin: Pin | null;
  onPin?: (pin: Pin) => void;
  height?: number;
}) {
  const [initialCenter] = useState(() => project(pin ?? harbor));
  const [center, setCenter] = useState(initialCenter);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [gesture] = useState(() => createGesture(initialCenter, setCenter));

  useEffect(() => {
    gesture.setOnPin(onPin);
  });

  const interactive = onPin !== undefined;
  useEffect(() => {
    if (!interactive) {
      return;
    }
    let live = true;
    void (async () => {
      try {
        const permission = await Location.requestForegroundPermissionsAsync();
        if (!live || permission.status !== 'granted' || gesture.wasTouched()) {
          return;
        }
        const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        if (!live || gesture.wasTouched()) {
          return;
        }
        gesture.moveTo(project({ latitude: position.coords.latitude, longitude: position.coords.longitude }));
      } catch {
        // The harbor stays on screen when location is unavailable.
      }
    })();
    return () => {
      live = false;
    };
  }, [interactive, gesture]);

  const pan = gesture.pan;

  const left = center.x - size.width / 2;
  const top = center.y - size.height / 2;
  const tiles =
    size.width === 0
      ? []
      : tilesFor(left, top, size.width, size.height).map((tile) => ({
          ...tile,
          left: tile.x * tileSize - left,
          top: tile.y * tileSize - top,
        }));
  const marker = pin
    ? {
        left: project(pin).x - left - 11,
        top: project(pin).y - top - 28,
      }
    : null;

  return (
    <View
      style={[styles.map, { height }]}
      onLayout={(event) => {
        const layout = event.nativeEvent.layout;
        gesture.setFrame(layout.width, layout.height);
        setSize({ width: layout.width, height: layout.height });
      }}
      {...(onPin ? pan.panHandlers : {})}
    >
      {tiles.map((tile) => (
        <Image
          key={`${tile.x}:${tile.y}`}
          pointerEvents="none"
          source={{ uri: tileUrl.replace('{z}', String(zoom)).replace('{x}', String(wrap(tile.x))).replace('{y}', String(tile.y)) }}
          style={[styles.tile, { left: tile.left, top: tile.top }]}
        />
      ))}
      <View pointerEvents="none" style={styles.credit}>
        <Text style={styles.creditLabel}>© OpenStreetMap contributors</Text>
      </View>
      {marker ? (
        <View pointerEvents="none" style={[styles.pin, { left: marker.left, top: marker.top }]}>
          <View style={styles.pinHead} />
          <View style={styles.pinStem} />
        </View>
      ) : null}
    </View>
  );
}

function createGesture(initial: { x: number; y: number }, onCenter: (center: { x: number; y: number }) => void) {
  let center = initial;
  let frame = { width: 0, height: 0 };
  let start = { x: 0, y: 0, cx: 0, cy: 0 };
  let moved = false;
  let touched = false;
  let choose: ((pin: Pin) => void) | undefined;

  function moveTo(next: { x: number; y: number }) {
    center = next;
    onCenter(next);
  }

  const pan = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: (event) => {
      touched = true;
      moved = false;
      start = { x: event.nativeEvent.pageX, y: event.nativeEvent.pageY, cx: center.x, cy: center.y };
    },
    onPanResponderMove: (event) => {
      const dx = event.nativeEvent.pageX - start.x;
      const dy = event.nativeEvent.pageY - start.y;
      if (Math.hypot(dx, dy) > 8) {
        moved = true;
      }
      moveTo({ x: start.cx - dx, y: start.cy - dy });
    },
    onPanResponderRelease: (event) => {
      if (moved || !choose) {
        return;
      }
      const worldX = center.x - frame.width / 2 + event.nativeEvent.locationX;
      const worldY = center.y - frame.height / 2 + event.nativeEvent.locationY;
      choose(unproject(worldX, worldY));
    },
  });

  return {
    pan,
    moveTo,
    wasTouched: () => touched,
    setFrame: (width: number, height: number) => {
      frame = { width, height };
    },
    setOnPin: (next: ((pin: Pin) => void) | undefined) => {
      choose = next;
    },
  };
}

function project(pin: Pin) {
  const x = ((pin.longitude + 180) / 360) * world;
  const radians = (pin.latitude * Math.PI) / 180;
  const y =
    ((1 - Math.log(Math.tan(radians) + 1 / Math.cos(radians)) / Math.PI) / 2) * world;
  return { x, y };
}

function unproject(x: number, y: number): Pin {
  const longitude = (x / world) * 360 - 180;
  const latitude =
    (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / world))) * 180) / Math.PI;
  return { latitude, longitude };
}

function tilesFor(left: number, top: number, width: number, height: number) {
  const x0 = Math.floor(left / tileSize) - 1;
  const x1 = Math.floor((left + width) / tileSize) + 1;
  const y0 = Math.max(0, Math.floor(top / tileSize) - 1);
  const y1 = Math.min(2 ** zoom - 1, Math.floor((top + height) / tileSize) + 1);
  const tiles: { x: number; y: number }[] = [];
  for (let x = x0; x <= x1; x += 1) {
    for (let y = y0; y <= y1; y += 1) {
      tiles.push({ x, y });
    }
  }
  return tiles;
}

function wrap(x: number) {
  const span = 2 ** zoom;
  return ((x % span) + span) % span;
}

const styles = StyleSheet.create({
  map: {
    overflow: 'hidden',
    borderRadius: 18,
    backgroundColor: colors.line,
  },
  tile: {
    position: 'absolute',
    width: tileSize,
    height: tileSize,
  },
  credit: {
    position: 'absolute',
    right: 6,
    bottom: 4,
    backgroundColor: 'rgba(255,255,255,0.75)',
    borderRadius: 4,
    paddingHorizontal: 4,
  },
  creditLabel: {
    fontSize: 9,
    color: colors.ink,
  },
  pin: {
    position: 'absolute',
    width: 22,
    alignItems: 'center',
  },
  pinHead: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.coral,
    borderWidth: 2,
    borderColor: colors.card,
  },
  pinStem: {
    width: 2,
    height: 10,
    backgroundColor: colors.coral,
  },
});
