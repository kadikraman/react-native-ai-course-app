import AsyncStorage from '@react-native-async-storage/async-storage';

import { makeDeviceId, makeSecretId } from '@/lib/household-random';

const HOUSEHOLD_ID_KEY = 'household.id';
const DEVICE_ID_KEY = 'household.deviceId';
const MEMBER_ID_KEY = 'member.secretId';

export function loadHouseholdId() {
  return AsyncStorage.getItem(HOUSEHOLD_ID_KEY);
}

export function saveHouseholdId(id: string) {
  return AsyncStorage.setItem(HOUSEHOLD_ID_KEY, id);
}

export function forgetHouseholdId() {
  return AsyncStorage.removeItem(HOUSEHOLD_ID_KEY);
}

// The key for the per-device rate limit on invite code tries.
export async function loadDeviceId() {
  const saved = await AsyncStorage.getItem(DEVICE_ID_KEY);
  if (saved) return saved;
  const id = makeDeviceId();
  await AsyncStorage.setItem(DEVICE_ID_KEY, id);
  return id;
}

// The secret member ID of this device. See docs/decisions/2026-12-01-member-per-device.md
// It is made on first use and never changes. Convex has the member only after the name screen.
export async function loadMemberSecretId() {
  const saved = await AsyncStorage.getItem(MEMBER_ID_KEY);
  if (saved) return saved;
  const id = makeSecretId();
  await AsyncStorage.setItem(MEMBER_ID_KEY, id);
  return id;
}

// "Delete my data": the device forgets its member, its current household and its device ID.
// The next member ID is new, so the deleted member cannot be found from this device.
export function forgetAllHouseholdData() {
  return AsyncStorage.multiRemove([HOUSEHOLD_ID_KEY, DEVICE_ID_KEY, MEMBER_ID_KEY]);
}
