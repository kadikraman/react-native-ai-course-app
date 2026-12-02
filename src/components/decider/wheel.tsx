// On iOS and Android, Skia is ready when the app starts. Web loads it first: see wheel.web.tsx.
export { WheelCanvas as Wheel } from '@/components/decider/wheel-canvas';
export type { WheelController, WheelProps } from '@/components/decider/wheel-canvas';
