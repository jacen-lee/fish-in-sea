import { useEffect, useRef, useState } from 'react';
import { Image, PanResponder, StyleSheet, View } from 'react-native';
import * as Location from 'expo-location';

const tileSize = 256;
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
  const frame = useRef({ x: 0, y: 0, width: 0, height: 0 });
  const moved = useRef(false);
  const start = useRef({ x: 0, y: 0, cx: 0, cy: 0 });
  const centerRef = useRef(project(pin ?? harbor));
  const touched = useRef(false);
  const [center, setCenter] = useState(centerRef.current);
  const [size, setSize] = useState({ width: 0, height: 0 });

  function moveCenter(next: { x: number; y: number }) {
    centerRef.current = next;
    setCenter(next);
  }

  const interactive = onPin !== undefined;
  useEffect(() => {
    if (!interactive) {
      return;
    }
    let live = true;
    void (async () => {
      try {
        const permission = await Location.requestForegroundPermissionsAsync();
        if (!live || permission.status !== 'granted' || touched.current) {
          return;
        }
        const position = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        if (!live || touched.current) {
          return;
        }
        moveCenter(project({ latitude: position.coords.latitude, longitude: position.coords.longitude }));
      } catch {
        // The harbor stays on screen when location is unavailable.
      }
    })();
    return () => {
      live = false;
    };
  }, [interactive]);

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (event) => {
        touched.current = true;
        moved.current = false;
        start.current = {
          x: event.nativeEvent.pageX,
          y: event.nativeEvent.pageY,
          cx: centerRef.current.x,
          cy: centerRef.current.y,
        };
      },
      onPanResponderMove: (event) => {
        const dx = event.nativeEvent.pageX - start.current.x;
        const dy = event.nativeEvent.pageY - start.current.y;
        if (Math.hypot(dx, dy) > 8) {
          moved.current = true;
        }
        moveCenter({ x: start.current.cx - dx, y: start.current.cy - dy });
      },
      onPanResponderRelease: (event) => {
        if (moved.current || !onPin) {
          return;
        }
        const lx = event.nativeEvent.locationX;
        const ly = event.nativeEvent.locationY;
        const worldX = centerRef.current.x - frame.current.width / 2 + lx;
        const worldY = centerRef.current.y - frame.current.height / 2 + ly;
        onPin(unproject(worldX, worldY));
      },
    }),
  ).current;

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
        frame.current = { x: 0, y: 0, width: layout.width, height: layout.height };
        setSize({ width: layout.width, height: layout.height });
      }}
      {...(onPin ? pan.panHandlers : {})}
    >
      {tiles.map((tile) => (
        <Image
          key={`${tile.x}:${tile.y}`}
          source={{ uri: `https://basemaps.cartocdn.com/rastertiles/voyager/${zoom}/${wrap(tile.x)}/${tile.y}.png` }}
          style={[styles.tile, { left: tile.left, top: tile.top }]}
        />
      ))}
      {marker ? (
        <View pointerEvents="none" style={[styles.pin, { left: marker.left, top: marker.top }]}>
          <View style={styles.pinHead} />
          <View style={styles.pinStem} />
        </View>
      ) : null}
    </View>
  );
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
    backgroundColor: '#D5E2DE',
  },
  tile: {
    position: 'absolute',
    width: tileSize,
    height: tileSize,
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
    backgroundColor: '#E36A4F',
    borderWidth: 2,
    borderColor: '#F4EFE4',
  },
  pinStem: {
    width: 2,
    height: 10,
    backgroundColor: '#E36A4F',
  },
});
