export const TOPICS = ['dinner', 'kids', 'seasonal'] as const;

export type Topic = (typeof TOPICS)[number];

export type Idea = {
  id: string;
  topic: Topic;
  text: string;
};

const DINNER: string[] = [
  'Tacos with whatever is in the fridge.',
  'A big tray bake of sausages and vegetables.',
  'Pasta with pesto and peas.',
];

const KIDS: string[] = [
  'Build a blanket fort in the living room.',
  'Have a picnic on the floor.',
  'Go on a walk and collect five different leaves.',
];

// Index 0 is January. Northern hemisphere.
const SEASONAL: string[][] = Array.from({ length: 12 }, (_, month) => [
  `Sample tip A for month ${month + 1}.`,
  `Sample tip B for month ${month + 1}.`,
]);

function toIdeas(topic: Topic, texts: string[], prefix: string): Idea[] {
  return texts.map((text, index) => ({ id: `${prefix}-${index + 1}`, topic, text }));
}

const DINNER_IDEAS = toIdeas('dinner', DINNER, 'dinner');
const KIDS_IDEAS = toIdeas('kids', KIDS, 'kids');
const SEASONAL_IDEAS = SEASONAL.map((texts, month) =>
  toIdeas('seasonal', texts, `seasonal-${month + 1}`),
);

export function isTopic(value: string | null): value is Topic {
  return value !== null && (TOPICS as readonly string[]).includes(value);
}

/** All ideas for a topic. `month` is 1 to 12 and is used only for `seasonal`. */
export function ideasFor(topic: Topic, month: number): Idea[] {
  if (topic === 'dinner') return DINNER_IDEAS;
  if (topic === 'kids') return KIDS_IDEAS;
  return SEASONAL_IDEAS[month - 1] ?? [];
}

/**
 * A random idea for the topic that is not `excludeId`.
 * If the excluded idea is the only one, it is returned.
 */
export function pickIdea(
  topic: Topic,
  month: number,
  excludeId: string | null,
  random: () => number = Math.random,
): Idea | undefined {
  const all = ideasFor(topic, month);
  const others = all.filter((idea) => idea.id !== excludeId);
  const pool = others.length > 0 ? others : all;
  return pool[Math.floor(random() * pool.length)];
}
