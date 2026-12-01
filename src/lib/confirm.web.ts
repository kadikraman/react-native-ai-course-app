// In react-native-web, Alert.alert() does nothing, so web uses the browser dialogs.
// See docs/decisions/2026-12-01-web-confirm-dialogs.md

type ConfirmOptions = {
  title: string;
  message: string;
  // The browser dialog shows OK and Cancel, so this label is not used on web.
  confirmLabel: string;
  onConfirm: () => void;
};

export function confirmDestructive({ title, message, onConfirm }: ConfirmOptions) {
  if (window.confirm(`${title}\n\n${message}`)) {
    onConfirm();
  }
}

export function notify(title: string, message: string) {
  window.alert(`${title}\n\n${message}`);
}
