import AsyncStorage from '@react-native-async-storage/async-storage';

import { makeDeviceId } from '@/lib/household-random';

const HOUSEHOLD_ID_KEY = 'household.id';
const DEVICE_ID_KEY = 'household.deviceId';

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
