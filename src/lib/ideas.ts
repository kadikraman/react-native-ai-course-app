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
  'Homemade pizza on flatbreads, with everyone picking their toppings.',
  'Vegetable fried rice with an egg on top.',
  'Baked potatoes with beans and cheese.',
  'Chicken fajitas with peppers and onions.',
  'A big pot of lentil soup with crusty bread.',
  'Salmon, new potatoes and green beans.',
  'Breakfast for dinner: pancakes and fruit.',
  'Chilli con carne with rice.',
  'Halloumi and vegetable skewers.',
  'Noodle stir fry with whatever vegetables need using up.',
  'Shepherd’s pie with a green salad.',
  'Chickpea and spinach curry with naan.',
  'Burgers with sweet potato wedges.',
  'Risotto with mushrooms and peas.',
  'Omelettes with cheese, ham and tomato.',
  'Quesadillas with beans, corn and cheese.',
  'A cheese and cold meat platter with bread and pickles.',
];

const KIDS: string[] = [
  'Build a blanket fort in the living room.',
  'Have a picnic on the floor.',
  'Go on a walk and collect five different leaves.',
  'Bake cookies together.',
  'Make a treasure hunt with clues around the house.',
  'Put on a puppet show with socks.',
  'Build the tallest tower you can from cardboard boxes.',
  'Go to the library and each pick a new book.',
  'Have a dance party in the kitchen.',
  'Draw a map of your street.',
  'Plant some seeds in a pot.',
  'Make paper aeroplanes and see whose flies furthest.',
  'Do a jigsaw puzzle together.',
  'Make a bird feeder from a pine cone.',
  'Have a board game afternoon.',
  'Make a time capsule to open next year.',
  'Go on a bike or scooter ride to the park.',
  'Build an obstacle course in the garden or hallway.',
  'Make up a story where everyone adds one sentence.',
  'Paint rocks and hide them on a walk.',
];

// Index 0 is January. Northern hemisphere.
const SEASONAL: string[][] = [
  // January
  [
    'Check that pipes in cold spots, like the loft, are lagged.',
    'Bleed the radiators if they are cold at the top.',
    'Test your smoke and carbon monoxide alarms.',
    'Clear ice and leaves from outside drains.',
  ],
  // February
  [
    'Check window and door seals for draughts.',
    'Look for damp or mould in corners and wipe it away.',
    'Sharpen and oil garden tools before spring.',
    'Check the loft for leaks after winter storms.',
  ],
  // March
  [
    'Clean the windows inside and out.',
    'Check the roof for loose or missing tiles.',
    'Service the lawnmower before the first cut.',
    'Clear out gutters after the winter.',
  ],
  // April
  [
    'Clean and oil outdoor furniture.',
    'Check the outside taps and hoses for leaks.',
    'Wash the fridge seals and clean behind the fridge.',
    'Repaint or treat the fence and shed.',
  ],
  // May
  [
    'Clean the extractor fan filters in the kitchen.',
    'Check the window screens and repair any holes.',
    'Wash the barbecue grill before summer.',
    'Clear weeds from paths and patios.',
  ],
  // June
  [
    'Clean the ceiling fans and air vents.',
    'Check the garden for wasp nests near the house.',
    'Water the garden in the evening, not at midday.',
    'Wash curtains and blinds.',
  ],
  // July
  [
    'Check that the shed and garage doors lock properly.',
    'Defrost the freezer while ice packs keep food cold.',
    'Clean the washing machine filter and seal.',
    'Keep blinds closed on sunny sides to keep rooms cool.',
  ],
  // August
  [
    'Check decking for loose boards or nails.',
    'Clean out kitchen cupboards and check use-by dates.',
    'Wash the outside of the bins.',
    'Plan any big outdoor jobs before the autumn rain.',
  ],
  // September
  [
    'Book the boiler service before the heating goes on.',
    'Bleed the radiators before the cold weather.',
    'Check the chimney or flue if you have a fire.',
    'Bring in garden cushions and store them dry.',
  ],
  // October
  [
    'Clear fallen leaves from gutters and drains.',
    'Check the loft insulation.',
    'Test the heating before it gets cold.',
    'Put draught excluders at doors.',
  ],
  // November
  [
    'Turn off and drain outside taps before the frost.',
    'Check the batteries in the smoke alarms.',
    'Clean the gutters again after the last leaves fall.',
    'Make sure you know where the water stop tap is.',
  ],
  // December
  [
    'Check outdoor lights and cables for damage before you put them up.',
    'Keep the heating on low when you go away, so pipes do not freeze.',
    'Test smoke alarms, especially near the tree and candles.',
    'Have salt or grit ready for icy paths.',
  ],
];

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
