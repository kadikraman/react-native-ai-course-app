import { getRandomValues, randomUUID } from 'expo-crypto';

import {
  HOUSEHOLD_ID_LENGTH,
  INVITE_CODE_ALPHABET,
  INVITE_CODE_LENGTH,
} from '../../convex/lib/formats';

// 32 cryptographically secure random bytes as 64 hex characters. Used for the household ID
// and the member ID.
export function makeSecretId() {
  const bytes = getRandomValues(new Uint8Array(HOUSEHOLD_ID_LENGTH / 2));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

// 8 characters from the invite code alphabet. Bytes that would make some characters
// more likely than others are skipped.
export function makeInviteCode() {
  const size = INVITE_CODE_ALPHABET.length;
  const limit = Math.floor(256 / size) * size;
  let code = '';
  while (code.length < INVITE_CODE_LENGTH) {
    for (const byte of getRandomValues(new Uint8Array(16))) {
      if (byte < limit && code.length < INVITE_CODE_LENGTH) {
        code += INVITE_CODE_ALPHABET[byte % size];
      }
    }
  }
  return code;
}

export function makeDeviceId() {
  return randomUUID();
}
