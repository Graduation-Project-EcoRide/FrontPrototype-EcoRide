/** Fakes for the phone's location (expo-location) and the map (react-native-maps), installed by __tests__/setup.ts. */
import React from "react";
import { View } from "react-native";

/**
 * A replacement for `expo-location` in the smoke tests (installed by __tests__/setup.ts): the permission and the phone's
 * position are set by the test. `mockLocation.permission` is what "Allow" and the Settings row see.
 */
type Permission = "granted" | "denied" | "undetermined";

let permission: Permission = "undetermined";
let position: { longitude: number; latitude: number } | null = { longitude: 35.9066, latitude: 31.964 };
let asked = 0;
let background: "granted" | "denied" = "granted";
let watcher: ((location: unknown) => void) | null = null;
const started: string[] = [];

export const mockLocation = {
  /** The permission now. Asking while "undetermined" answers `answerWhenAsked`. */
  set(next: { permission?: Permission; position?: { lng: number; lat: number } | null }) {
    if (next.permission) permission = next.permission;
    if (next.position !== undefined) position = next.position ? { longitude: next.position.lng, latitude: next.position.lat } : null;
  },
  /** What the user answers when the permission is asked. */
  answerWhenAsked: "granted" as "granted" | "denied",
  asked: (): number => asked,
  /** "Allow all the time": the answer of the background permission. */
  setBackground(answer: "granted" | "denied") {
    background = answer;
  },
  /** Play the phone's GPS: the foreground watch receives this fix (Expo Go has no background task in the tests, like on Android). */
  fix(point: { lng: number; lat: number; accuracy?: number }) {
    watcher?.({ coords: { longitude: point.lng, latitude: point.lat, accuracy: point.accuracy ?? 8 }, timestamp: Date.now() });
  },
  watching: (): boolean => watcher !== null,
  backgroundTasks: (): string[] => [...started],
  reset() {
    permission = "undetermined";
    position = { longitude: 35.9066, latitude: 31.964 };
    asked = 0;
    background = "granted";
    watcher = null;
    started.length = 0;
    mockLocation.answerWhenAsked = "granted";
  },
};

const state = () => ({ granted: permission === "granted", canAskAgain: permission === "undetermined", status: permission });

export const locationMock = {
  getForegroundPermissionsAsync: async () => state(),
  requestForegroundPermissionsAsync: async () => {
    asked += 1;
    if (permission === "undetermined") permission = mockLocation.answerWhenAsked;
    return state();
  },
  Accuracy: { Balanced: 3, High: 4 },
  requestBackgroundPermissionsAsync: async () => ({ granted: background === "granted", canAskAgain: false, status: background }),
  // like Expo Go on Android: the background task cannot run, so the app falls back to the foreground watch
  startLocationUpdatesAsync: async (task: string) => {
    started.push(task);
    throw new Error("Background location is not available in Expo Go");
  },
  stopLocationUpdatesAsync: async () => undefined,
  watchPositionAsync: async (_options: unknown, callback: (location: unknown) => void) => {
    watcher = callback;
    return { remove: () => { watcher = null; } };
  },
  getCurrentPositionAsync: async () => {
    if (!position) throw new Error("no position");
    return { coords: { ...position, accuracy: 10 }, timestamp: 0 };
  },
};

/**
 * A replacement for `react-native-maps` in the smoke tests (installed by __tests__/setup.ts). A real map cannot render
 * in Jest, so the map is a plain view that lists what it was asked to draw: `mockMaps.drawn()` has the markers (their
 * titles), the lines (how many points) and the tile address of the last render.
 */

type Coordinate = { latitude: number; longitude: number };
const drawn = { markers: [] as { title?: string; coordinate: Coordinate }[], lines: [] as number[], tiles: [] as string[], fits: 0 };

export const mockMaps = {
  /** What the maps drew in this test: marker titles with their points, polyline sizes, tile templates, fit calls. */
  drawn: () => drawn,
  reset() {
    drawn.markers = [];
    drawn.lines = [];
    drawn.tiles = [];
    drawn.fits = 0;
  },
};

const MapView = React.forwardRef<{ fitToCoordinates: () => void }, { children?: React.ReactNode; accessibilityLabel?: string }>((props, ref) => {
  React.useImperativeHandle(ref, () => ({
    fitToCoordinates: () => {
      drawn.fits += 1;
    },
  }));
  return <View accessibilityLabel={props.accessibilityLabel}>{props.children}</View>;
});
MapView.displayName = "MockMapView";

export const mapsMock = {
  __esModule: true,
  default: MapView,
  Marker: (props: { title?: string; coordinate: Coordinate }) => {
    drawn.markers.push({ ...(props.title ? { title: props.title } : {}), coordinate: props.coordinate });
    return null;
  },
  Polyline: (props: { coordinates: Coordinate[] }) => {
    drawn.lines.push(props.coordinates.length);
    return null;
  },
  UrlTile: (props: { urlTemplate: string }) => {
    drawn.tiles.push(props.urlTemplate);
    return null;
  },
};

/** expo-task-manager: a task is only recorded (the background location task cannot run in the tests). */
export const taskManagerMock = { defineTask: () => undefined, isTaskRegisteredAsync: async () => false };
