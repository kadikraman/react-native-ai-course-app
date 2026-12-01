// Formats shared by the Convex functions and the app.

// 32 random bytes as hex.
export const HOUSEHOLD_ID_LENGTH = 64;

// No 0, O, 1, I or L, so a code read out loud is easy to type. 31 characters.
export const INVITE_CODE_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
export const INVITE_CODE_LENGTH = 8;

export const MEMBER_NAME_MAX_LENGTH = 40;

const HOUSEHOLD_ID_PATTERN = new RegExp(`^[0-9a-f]{${HOUSEHOLD_ID_LENGTH}}$`);
const INVITE_CODE_PATTERN = new RegExp(`^[${INVITE_CODE_ALPHABET}]{${INVITE_CODE_LENGTH}}$`);

export function isHouseholdId(value: string) {
  return HOUSEHOLD_ID_PATTERN.test(value);
}

export function isInviteCode(value: string) {
  return INVITE_CODE_PATTERN.test(value);
}

// Upper case, with spaces and dashes removed. "k7qm-4xtr" becomes "K7QM4XTR".
export function normalizeInviteCode(value: string) {
  return value.toUpperCase().replace(/[\s-]/g, '');
}
