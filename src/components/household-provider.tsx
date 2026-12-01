import { useMutation, useQuery } from 'convex/react';
import { ConvexError } from 'convex/values';
import { createContext, type ReactNode, useCallback, useEffect, useRef, useState } from 'react';

import { api } from '../../convex/_generated/api';
import { makeHouseholdId, makeInviteCode } from '@/lib/household-random';
import { forgetHouseholdId, loadHouseholdId, saveHouseholdId } from '@/lib/household-storage';

export type HouseholdState =
  | { status: 'loading' }
  | { status: 'error'; retry: () => void }
  | { status: 'ready'; householdId: string; inviteCode: string };

export const HouseholdContext = createContext<HouseholdState>({ status: 'loading' });

const CREATE_TRIES = 3;

/**
 * Finds this device's household, or creates one on first open.
 * The ID is saved on the device only after Convex has the household, so that a failed
 * create cannot make the device create households in a loop.
 */
export function HouseholdProvider({ children }: { children: ReactNode }) {
  const createHousehold = useMutation(api.households.create);
  const [householdId, setHouseholdId] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const creating = useRef(false);

  const household = useQuery(api.households.get, householdId ? { secretId: householdId } : 'skip');

  const startNewHousehold = useCallback(async () => {
    if (creating.current) return;
    creating.current = true;
    setFailed(false);
    try {
      for (let attempt = 1; ; attempt++) {
        const id = makeHouseholdId();
        try {
          await createHousehold({ secretId: id, inviteCode: makeInviteCode() });
          await saveHouseholdId(id);
          setHouseholdId(id);
          return;
        } catch (error) {
          // A used code (or, very unlikely, a used ID): try again with new values.
          const taken =
            error instanceof ConvexError &&
            (error.data?.kind === 'codeTaken' || error.data?.kind === 'idTaken');
          if (!taken || attempt >= CREATE_TRIES) throw error;
        }
      }
    } catch (error) {
      console.warn('Could not create a household', error);
      setFailed(true);
    } finally {
      creating.current = false;
    }
  }, [createHousehold]);

  // First open: load the saved ID, or create a household.
  useEffect(() => {
    let cancelled = false;
    loadHouseholdId().then((saved) => {
      if (cancelled) return;
      if (saved) setHouseholdId(saved);
      else startNewHousehold();
    });
    return () => {
      cancelled = true;
    };
  }, [startNewHousehold]);

  // The saved household does not exist (for example, another device deleted it):
  // forget it and start a new, empty household.
  // startNewHousehold replaces householdId when the new household exists; until then the
  // state stays "loading".
  const householdGone = householdId !== null && household === null;
  useEffect(() => {
    if (householdGone) {
      forgetHouseholdId().then(startNewHousehold);
    }
  }, [householdGone, startNewHousehold]);

  let state: HouseholdState;
  if (failed) state = { status: 'error', retry: startNewHousehold };
  else if (householdId && household) {
    state = { status: 'ready', householdId, inviteCode: household.inviteCode };
  } else state = { status: 'loading' };

  return <HouseholdContext value={state}>{children}</HouseholdContext>;
}
