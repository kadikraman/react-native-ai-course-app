import type { IconName } from '@/components/ui/icon';

/**
 * The tabs of the app, in order. A new feature is one more entry here and one more route.
 * The phone shows at most 5 tabs; more features will need a "More" tab (not built yet).
 * See docs/design/handoff/docs/layout-and-navigation.md
 */
export const FEATURES = [
  { name: 'index', href: '/', label: 'Shopping', icon: 'house', sf: 'house', md: 'home' },
  { name: 'idea-jar', href: '/idea-jar', label: 'Idea jar', icon: 'lightbulb', sf: 'lightbulb', md: 'lightbulb' },
  { name: 'decide', href: '/decide', label: 'Decide', icon: 'dice', sf: 'die.face.5', md: 'casino' },
  { name: 'settings', href: '/settings', label: 'Settings', icon: 'gear', sf: 'gearshape', md: 'settings' },
] as const satisfies readonly {
  name: string;
  href: string;
  label: string;
  icon: IconName;
  sf: string;
  md: string;
}[];
