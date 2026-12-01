import { Alert } from 'react-native';

// The phone uses native alerts. Web has its own version in confirm.web.ts.
// See docs/decisions/2026-12-01-web-confirm-dialogs.md

type ConfirmOptions = {
  title: string;
  message: string;
  // The label of the destructive button, for example "Leave".
  confirmLabel: string;
  onConfirm: () => void;
};

export function confirmDestructive({ title, message, confirmLabel, onConfirm }: ConfirmOptions) {
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: confirmLabel, style: 'destructive', onPress: onConfirm },
  ]);
}

export function notify(title: string, message: string) {
  Alert.alert(title, message);
}
