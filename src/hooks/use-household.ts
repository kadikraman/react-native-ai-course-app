import { use } from 'react';

import { HouseholdContext } from '@/components/household-provider';

export function useHousehold() {
  return use(HouseholdContext);
}
