import { useMutation, useQuery } from 'convex/react';
import { ConvexError } from 'convex/values';
import { createContext, type ReactNode, useCallback, useEffect, useRef, useState } from 'react';

import { api } from '../../convex/_generated/api';
import { makeInviteCode, makeSecretId } from '@/lib/household-random';
import {
  forgetHouseholdId,
  loadDeviceId,
  loadHouseholdId,
  loadMemberSecretId,
  saveHouseholdId,
} from '@/lib/household-storage';

export type JoinResult =
  | { kind: 'joined' }
  | { kind: 'alreadyMember' }
  | { kind: 'wrongCode' }
  | { kind: 'tooManyTries'; retryAfter: number };

export type HouseholdState =
  | { status: 'loading' }
  | { status: 'error'; retry: () => void }
  | { status: 'needsName'; registerName: (name: string) => Promise<void> }
  | {
      status: 'ready';
      householdId: string;
      memberSecretId: string;
      name: string;
      inviteCode: string;
      memberNames: string[];
      join: (inviteCode: string) => Promise<JoinResult>;
      setName: (name: string) => Promise<void>;
    };

export const HouseholdContext = createContext<HouseholdState>({ status: 'loading' });

const CREATE_TRIES = 3;

/**
 * Finds this device's member and household. On first open, the app asks for the name
 * (status "needsName"), then creates the member and a household.
 * The household ID is saved on the device only after Convex has the household, so that a
 * failed create cannot make the device create households in a loop.
 */
export function HouseholdProvider({ children }: { children: ReactNode }) {
  const createHousehold = useMutation(api.households.create);
  const joinMutation = useMutation(api.households.join);
  const registerMember = useMutation(api.members.register);
  const [memberSecretId, setMemberSecretId] = useState<string | null>(null);
  const [householdId, setHouseholdId] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const creating = useRef(false);
  const started = useRef(false);
  // The ID that the device uses now. Async work checks it, so that an old result cannot
  // replace a newer household.
  const currentId = useRef<string | null>(null);

  const applyHouseholdId = useCallback((id: string | null) => {
    currentId.current = id;
    setHouseholdId(id);
  }, []);

  useEffect(() => {
    loadMemberSecretId().then(setMemberSecretId);
  }, []);

  // undefined while it loads, null when the device has no member (no name) yet.
  const member = useQuery(api.members.get, memberSecretId ? { memberSecretId } : 'skip');
  const memberReady = member !== undefined && member !== null;

  const household = useQuery(
    api.households.get,
    householdId && memberSecretId && memberReady
      ? { secretId: householdId, memberSecretId }
      : 'skip',
  );

  const startNewHousehold = useCallback(async () => {
    if (creating.current || !memberSecretId) return;
    creating.current = true;
    setFailed(false);
    try {
      for (let attempt = 1; ; attempt++) {
        const id = makeSecretId();
        try {
          await createHousehold({ secretId: id, inviteCode: makeInviteCode(), memberSecretId });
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
  }, [createHousehold, applyHouseholdId, memberSecretId]);

  // When the member exists: load the saved household, or create one.
  useEffect(() => {
    if (!memberReady || started.current) return;
    started.current = true;
    loadHouseholdId().then((saved) => {
      if (saved) applyHouseholdId(saved);
      else startNewHousehold();
    });
  }, [memberReady, startNewHousehold, applyHouseholdId]);

  // The saved household does not exist (for example, another device deleted it), or this
  // member is not in it: forget it and start a new, empty household. The effect can run
  // after a join has already set a new ID, so it checks that the gone ID is still current.
  const goneId = householdId !== null && household === null ? householdId : null;
  useEffect(() => {
    if (goneId && goneId === currentId.current) {
      forgetHouseholdId().then(startNewHousehold);
    }
  }, [goneId, startNewHousehold]);

  // First name: a household saved before members existed gets its membership in the same
  // transaction. See docs/decisions/2026-12-01-ask-name-first-open.md
  const registerName = useCallback(
    async (name: string) => {
      if (!memberSecretId) return;
      const saved = await loadHouseholdId();
      await registerMember({ memberSecretId, name, householdId: saved ?? undefined });
    },
    [memberSecretId, registerMember],
  );

  const setName = useCallback(
    async (name: string) => {
      if (!memberSecretId) return;
      await registerMember({ memberSecretId, name });
    },
    [memberSecretId, registerMember],
  );

  const join = useCallback(
    async (inviteCode: string): Promise<JoinResult> => {
      if (!memberSecretId) throw new Error('No member yet');
      const result = await joinMutation({
        inviteCode,
        deviceId: await loadDeviceId(),
        memberSecretId,
      });
      if (result.kind !== 'joined' && result.kind !== 'alreadyMember') return result;
      currentId.current = result.householdId;
      await saveHouseholdId(result.householdId);
      applyHouseholdId(result.householdId);
      return { kind: result.kind };
    },
    [memberSecretId, joinMutation, applyHouseholdId],
  );

  let state: HouseholdState;
  if (failed) state = { status: 'error', retry: startNewHousehold };
  else if (member === null) state = { status: 'needsName', registerName };
  else if (memberSecretId && member && householdId && household) {
    state = {
      status: 'ready',
      householdId,
      memberSecretId,
      name: member.name,
      inviteCode: household.inviteCode,
      memberNames: household.memberNames,
      join,
      setName,
    };
  } else state = { status: 'loading' };

  return <HouseholdContext value={state}>{children}</HouseholdContext>;
}
