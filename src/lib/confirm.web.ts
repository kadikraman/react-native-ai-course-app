// In react-native-web, Alert.alert() does nothing, so web shows its own dialog.
// <WebDialogHost /> (in app-tabs.web.tsx) renders the dialog that these functions request.
// See docs/decisions/2026-12-01-web-custom-dialog.md

export type DialogRequest = {
  title: string;
  message: string;
  /** The danger action, for example "Leave". Without it the dialog shows only "OK". */
  confirmLabel?: string;
  onConfirm?: () => void;
};

type Listener = (request: DialogRequest) => void;
let listener: Listener | null = null;

/** Called by the dialog host when it mounts. Returns a function that removes it. */
export function setDialogListener(next: Listener) {
  listener = next;
  return () => {
    if (listener === next) listener = null;
  };
}

type ConfirmOptions = {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
};

export function confirmDestructive(options: ConfirmOptions) {
  if (listener) listener(options);
  else if (window.confirm(`${options.title}\n\n${options.message}`)) options.onConfirm();
}

export function notify(title: string, message: string) {
  if (listener) listener({ title, message });
  else window.alert(`${title}\n\n${message}`);
}
