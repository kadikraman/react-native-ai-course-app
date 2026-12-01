import { frame } from '@expo/ui/swift-ui/modifiers';

// Makes a native label fill its button, so that its text is centered.
export const FULL_WIDTH_TEXT = [frame({ maxWidth: 10000, alignment: 'center' })];
