#!/usr/bin/env node
/**
 * Creates a new demo household with sample data for every feature, for marketing screenshots.
 * See docs/decisions/2026-12-02-demo-household-public-api.md
 *
 * It uses only the public Convex API, as new demo members with new random secret IDs. A
 * member can change only a household that it is in, so the script cannot touch a real
 * household. It runs only against a dev deployment.
 *
 * Run it from the project folder:
 *   node --env-file=.env.local scripts/seed-demo-household.mjs
 *
 * It saves the secret IDs in marketing/demo-household.local.json (not committed). The next run
 * deletes the old demo household first, with the secrets from that file.
 * The app shows the demo household when its device saves these AsyncStorage values:
 *   member.secretId = deviceMemberSecretId, household.id = householdId
 */
import { ConvexHttpClient } from 'convex/browser';
import { anyApi } from 'convex/server';
import { randomBytes, randomInt } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const api = anyApi;
const OUTPUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'marketing', 'demo-household.local.json');

// The same formats as convex/lib/formats.ts.
const INVITE_CODE_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const secretId = () => randomBytes(32).toString('hex');
const inviteCode = () =>
  Array.from({ length: 8 }, () => INVITE_CODE_ALPHABET[randomInt(INVITE_CODE_ALPHABET.length)]).join('');

// The first member is the one that the device shows as "you".
const MEMBERS = ['Maya', 'Sam', 'Leo'];

// [name, who adds it, who ticked it (or null)]. Oldest first.
const ITEMS = [
  ['Oat milk', 'Sam', 'Maya'],
  ['Sourdough bread', 'Maya', 'Sam'],
  ['Bananas', 'Leo', 'Leo'],
  ['Free-range eggs', 'Maya', null],
  ['Avocados', 'Sam', null],
  ['Basil', 'Maya', null],
  ['Parmesan', 'Leo', null],
  ['Cherry tomatoes', 'Maya', null],
  ['Greek yogurt', 'Sam', null],
  ['Coffee beans', 'Leo', null],
  ['Dish soap', 'Sam', null],
  ['Birthday candles', 'Maya', null],
];

// [wheel name, [option, who adds it]..., who spins it]. The last wheel is the newest.
const WHEELS = [
  [
    'Who does the dishes?',
    [['Maya', 'Maya'], ['Sam', 'Sam'], ['Leo', 'Leo']],
    'Leo',
  ],
  [
    'Weekend plans',
    [
      ['Farmers market', 'Maya'],
      ['Hike by the lake', 'Sam'],
      ['Board game night', 'Leo'],
      ['Bike ride', 'Sam'],
      ['Movie marathon', 'Leo'],
    ],
    'Maya',
  ],
  [
    "What's for dinner?",
    [
      ['Tacos', 'Sam'],
      ['Pad thai', 'Maya'],
      ['Pizza', 'Leo'],
      ['Risotto', 'Maya'],
      ['Sushi', 'Sam'],
      ['Curry', 'Maya'],
    ],
    'Sam',
  ],
];

function fail(message) {
  console.error(message);
  process.exit(1);
}

const url = process.env.EXPO_PUBLIC_CONVEX_URL;
const deployment = process.env.CONVEX_DEPLOYMENT ?? '';
if (!url) fail('EXPO_PUBLIC_CONVEX_URL is not set. Run with --env-file=.env.local.');
const deploymentName = deployment.replace(/^dev:/, '').split(' ')[0];
if (!deployment.startsWith('dev:') || new URL(url).hostname !== `${deploymentName}.convex.cloud`) {
  fail(`Refusing to run: ${url} is not the dev deployment in CONVEX_DEPLOYMENT.`);
}

const client = new ConvexHttpClient(url);

// Deletes the demo household of the last run. The secrets work only for that household.
if (existsSync(OUTPUT)) {
  const old = JSON.parse(readFileSync(OUTPUT, 'utf8'));
  if (old.convexUrl === url) {
    try {
      await client.mutation(api.households.remove, {
        secretId: old.householdId,
        memberSecretId: old.deviceMemberSecretId,
      });
      console.log('Deleted the old demo household.');
    } catch {
      console.log('The old demo household is gone already.');
    }
  }
}

const members = Object.fromEntries(MEMBERS.map((name) => [name, secretId()]));
for (const [name, memberSecretId] of Object.entries(members)) {
  await client.mutation(api.members.register, { memberSecretId, name });
}

const householdId = secretId();
let code;
for (let attempt = 1; ; attempt++) {
  code = inviteCode();
  try {
    await client.mutation(api.households.create, {
      secretId: householdId,
      inviteCode: code,
      memberSecretId: members[MEMBERS[0]],
    });
    break;
  } catch (error) {
    if (attempt >= 3) throw error;
  }
}

const deviceId = `demo-${randomBytes(8).toString('hex')}`;
for (const name of MEMBERS.slice(1)) {
  const result = await client.mutation(api.households.join, {
    inviteCode: code,
    deviceId,
    memberSecretId: members[name],
  });
  if (result.kind !== 'joined') fail(`${name} could not join: ${result.kind}`);
}

const as = (name) => ({ householdId, memberSecretId: members[name] });

for (const [name, addedBy] of ITEMS) {
  await client.mutation(api.shoppingItems.add, { ...as(addedBy), name });
}
const items = await client.query(api.shoppingItems.list, as(MEMBERS[0]));
for (const [name, , checkedBy] of ITEMS) {
  if (!checkedBy) continue;
  const item = items.find((i) => i.name === name);
  await client.mutation(api.shoppingItems.setChecked, { ...as(checkedBy), itemId: item.id, checked: true });
}

for (const [name, options, spunBy] of WHEELS) {
  await client.mutation(api.wheels.create, { ...as(MEMBERS[0]), name });
  const wheels = await client.query(api.wheels.list, as(MEMBERS[0]));
  const wheel = wheels.find((w) => w.name === name);
  for (const [label, addedBy] of options) {
    await client.mutation(api.wheels.addOption, { ...as(addedBy), wheelId: wheel.id, label });
  }
  await client.mutation(api.wheels.spin, { ...as(spunBy), wheelId: wheel.id });
}

mkdirSync(dirname(OUTPUT), { recursive: true });
writeFileSync(
  OUTPUT,
  JSON.stringify(
    {
      convexUrl: url,
      householdId,
      inviteCode: code,
      deviceMemberName: MEMBERS[0],
      deviceMemberSecretId: members[MEMBERS[0]],
      memberSecretIds: members,
    },
    null,
    2,
  ) + '\n',
);
console.log(
  `Demo household ready: ${MEMBERS.join(', ')}; ${ITEMS.length} items; ${WHEELS.length} wheels. Invite code ${code}.`,
);
console.log(`Secrets saved in ${OUTPUT}`);
