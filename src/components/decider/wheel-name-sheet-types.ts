// The contract of the New wheel / Rename sheet (wheel-name-sheet.tsx).
// See docs/design/handoff/docs/screens.md, 7.2 New wheel.

export type WheelNameSheetProps = {
  visible: boolean;
  /** 'create': title "New wheel", the Ideas chips and "Create". 'rename': title "Rename", no chips, "Save". */
  mode: 'create' | 'rename';
  /** The name in the field when the sheet opens (rename). */
  initialName?: string;
  /** Called with the trimmed name. The sheet shows an error message if it throws. */
  onSubmit: (name: string) => Promise<void>;
  onClose: () => void;
};
