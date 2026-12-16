import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

const on = Platform.OS === 'ios' || Platform.OS === 'android';

export function tap() {
  if (on) {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }
}

export function select() {
  if (on) {
    void Haptics.selectionAsync();
  }
}

export function success() {
  if (on) {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }
}

export function warn() {
  if (on) {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  }
}
