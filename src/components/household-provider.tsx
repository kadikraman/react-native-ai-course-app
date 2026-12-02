import { useMutation, useQuery } from 'convex/react';
import { ConvexError } from 'convex/values';
import { createContext, type ReactNode, useCallback, useEffect, useRef, useState } from 'react';

import { api } from '../../convex/_generated/api';
import { makeInviteCode, makeSecretId } from '@/lib/household-random';
import {
  forgetAllHouseholdData,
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

export type HouseholdSummary = {
  householdId: string;
  inviteCode: string;
  memberNames: string[];
};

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
      households: HouseholdSummary[];
      join: (inviteCode: string) => Promise<JoinResult>;
      switchTo: (householdId: string) => void;
      leave: () => Promise<void>;
      deleteHousehold: () => Promise<void>;
      deleteMyData: () => Promise<void>;
      setName: (name: string) => Promise<void>;
    };

export const HouseholdContext = createContext<HouseholdState>({ status: 'loading' });

const CREATE_TRIES = 3;

/**
 * Finds this device's member and households. On first open, the app asks for the name
 * (status "needsName"), then creates the member and a household.
 *
 * The list of households comes from the member's memberships in Convex. The device saves
 * only the ID of its current household. When that household is not in the list (it was
 * left or deleted), the oldest household in the list is current. When the list is empty,
 * the app creates a new, empty household.
 */
export function HouseholdProvider({ children }: { children: ReactNode }) {
  const createHousehold = useMutation(api.households.create);
  const joinMutation = useMutation(api.households.join);
  const leaveMutation = useMutation(api.households.leave);
  const removeMutation = useMutation(api.households.remove);
  const registerMember = useMutation(api.members.register);
  const removeMember = useMutation(api.members.remove);
  const [memberSecretId, setMemberSecretId] = useState<string | null>(null);
  // The saved current household. It can name a household that is no longer in the list.
  const [savedId, setSavedId] = useState<string | null>(null);
  const [savedLoaded, setSavedLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  // The ID of a household that was just created, until the list shows it. While it is set,
  // an empty list is old data and must not start one more household.
  const pendingCreateId = useRef<string | null>(null);

  useEffect(() => {
    loadMemberSecretId().then(setMemberSecretId);
    loadHouseholdId().then((id) => {
      setSavedId(id);
      setSavedLoaded(true);
    });
  }, []);

  // undefined while it loads, null when the device has no member (no name) yet.
  const member = useQuery(api.members.get, memberSecretId ? { memberSecretId } : 'skip');
  const memberReady = member !== undefined && member !== null;
  const households = useQuery(
    api.households.listMine,
    memberSecretId && memberReady ? { memberSecretId } : 'skip',
  );

  const current =
    households?.find((household) => household.householdId === savedId) ?? households?.[0];

  const switchTo = useCallback((householdId: string) => {
    setSavedId(householdId);
    saveHouseholdId(householdId);
  }, []);

  const startNewHousehold = useCallback(async () => {
    if (pendingCreateId.current || !memberSecretId) return;
    try {
      for (let attempt = 1; ; attempt++) {
        const id = makeSecretId();
        pendingCreateId.current = id;
        try {
          await createHousehold({ secretId: id, inviteCode: makeInviteCode(), memberSecretId });
          switchTo(id);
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
      pendingCreateId.current = null;
      console.warn('Could not create a household', error);
      setFailed(true);
    }
  }, [createHousehold, memberSecretId, switchTo]);

  // The new household is in the list: an empty list from now on is real again.
  useEffect(() => {
    if (
      pendingCreateId.current &&
      households?.some((household) => household.householdId === pendingCreateId.current)
    ) {
      pendingCreateId.current = null;
    }
  }, [households]);

  // No household at all (first open, or the device left or lost its last one): create one.
  const noHouseholds = households !== undefined && households !== null && households.length === 0;
  useEffect(() => {
    // startNewHousehold sets state only after it awaits Convex, never during this effect.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (noHouseholds && savedLoaded && !failed) startNewHousehold();
  }, [noHouseholds, savedLoaded, failed, startNewHousehold]);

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
      switchTo(result.householdId);
      return { kind: result.kind };
    },
    [memberSecretId, joinMutation, switchTo],
  );

  // Leaves the current household. The oldest other household becomes current, or a new
  // household is created when none is left.
  const currentId = current?.householdId;
  const leave = useCallback(async () => {
    if (!memberSecretId || !currentId) return;
    await leaveMutation({ secretId: currentId, memberSecretId });
  }, [memberSecretId, currentId, leaveMutation]);

  // Deletes the current household for every member. Like a leave, the oldest other
  // household becomes current, or a new household is created when none is left.
  const deleteHousehold = useCallback(async () => {
    if (!memberSecretId || !currentId) return;
    await removeMutation({ secretId: currentId, memberSecretId });
  }, [memberSecretId, currentId, removeMutation]);

  // "Delete my data": deletes the member and its memberships in Convex, then the device
  // forgets its IDs and starts again with a new member ID, so the app asks for a name.
  // See docs/decisions/2026-12-02-delete-my-data.md
  const deleteMyData = useCallback(async () => {
    if (!memberSecretId) return;
    await removeMember({ memberSecretId });
    await forgetAllHouseholdData();
    pendingCreateId.current = null;
    setSavedId(null);
    setMemberSecretId(await loadMemberSecretId());
  }, [memberSecretId, removeMember]);

  let state: HouseholdState;
  // "Try again": clearing the error lets the effect above create the household again.
  if (failed) state = { status: 'error', retry: () => setFailed(false) };
  else if (member === null) state = { status: 'needsName', registerName };
  else if (memberSecretId && member && households && current) {
    state = {
      status: 'ready',
      householdId: current.householdId,
      memberSecretId,
      name: member.name,
      inviteCode: current.inviteCode,
      memberNames: current.memberNames,
      households,
      join,
      switchTo,
      leave,
      deleteHousehold,
      deleteMyData,
      setName,
    };
  } else state = { status: 'loading' };

  return <HouseholdContext value={state}>{children}</HouseholdContext>;
}
