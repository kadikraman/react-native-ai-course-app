import { useMutation, useQuery } from 'convex/react';
import { ConvexError } from 'convex/values';
import { createContext, type ReactNode, useCallback, useEffect, useRef, useState } from 'react';

import { api } from '../../convex/_generated/api';
import { makeHouseholdId, makeInviteCode } from '@/lib/household-random';
import {
  forgetHouseholdId,
  loadDeviceId,
  loadHouseholdId,
  saveHouseholdId,
} from '@/lib/household-storage';

export type JoinResult =
  | { kind: 'joined' }
  | { kind: 'wrongCode' }
  | { kind: 'ownHousehold' }
  | { kind: 'tooManyTries'; retryAfter: number };

export type HouseholdState =
  | { status: 'loading' }
  | { status: 'error'; retry: () => void }
  | {
      status: 'ready';
      householdId: string;
      inviteCode: string;
      join: (inviteCode: string) => Promise<JoinResult>;
    };

export const HouseholdContext = createContext<HouseholdState>({ status: 'loading' });

const CREATE_TRIES = 3;

/**
 * Finds this device's household, or creates one on first open.
 * The ID is saved on the device only after Convex has the household, so that a failed
 * create cannot make the device create households in a loop.
 */
export function HouseholdProvider({ children }: { children: ReactNode }) {
  const createHousehold = useMutation(api.households.create);
  const joinMutation = useMutation(api.households.join);
  const [householdId, setHouseholdId] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const creating = useRef(false);
  // The ID that the device uses now. Async work checks it, so that an old result cannot
  // replace a newer household.
  const currentId = useRef<string | null>(null);
  // True while a join runs. The join deletes the old household, so `get` returns null for
  // it before the new ID is set. That must not start a new household.
  const joining = useRef(false);

  const applyHouseholdId = useCallback((id: string | null) => {
    currentId.current = id;
    setHouseholdId(id);
  }, []);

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
          applyHouseholdId(id);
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
  }, [createHousehold, applyHouseholdId]);

  // First open: load the saved ID, or create a household.
  useEffect(() => {
    let cancelled = false;
    loadHouseholdId().then((saved) => {
      if (cancelled) return;
      if (saved) applyHouseholdId(saved);
      else startNewHousehold();
    });
    return () => {
      cancelled = true;
    };
  }, [startNewHousehold, applyHouseholdId]);

  // The saved household does not exist (for example, another device deleted it):
  // forget it and start a new, empty household.
  // startNewHousehold replaces householdId when the new household exists; until then the
  // state stays "loading".
  // The effect can run after a join has already set a new ID, so it checks that the gone
  // ID is still the current one.
  const goneId = householdId !== null && household === null ? householdId : null;
  useEffect(() => {
    if (goneId && goneId === currentId.current && !joining.current) {
      forgetHouseholdId().then(startNewHousehold);
    }
  }, [goneId, startNewHousehold]);

  const join = useCallback(
    async (inviteCode: string): Promise<JoinResult> => {
      if (!householdId) throw new Error('No household yet');
      joining.current = true;
      try {
        const result = await joinMutation({
          inviteCode,
          deviceId: await loadDeviceId(),
          currentSecretId: householdId,
        });
        if (result.kind !== 'joined') return result;
        currentId.current = result.householdId;
        await saveHouseholdId(result.householdId);
        applyHouseholdId(result.householdId);
        return { kind: 'joined' };
      } finally {
        joining.current = false;
      }
    },
    [householdId, joinMutation, applyHouseholdId],
  );

  let state: HouseholdState;
  if (failed) state = { status: 'error', retry: startNewHousehold };
  else if (householdId && household) {
    state = { status: 'ready', householdId, inviteCode: household.inviteCode, join };
  } else state = { status: 'loading' };

  return <HouseholdContext value={state}>{children}</HouseholdContext>;
}
