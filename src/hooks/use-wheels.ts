import { useMutation, useQuery } from 'convex/react';
import { useMemo } from 'react';

import { api } from '../../convex/_generated/api';
import type { Id } from '../../convex/_generated/dataModel';
import { useHousehold } from '@/hooks/use-household';

// Decider wheels of the current household, kept in Convex. See docs/plans/007-decider-wheel.md

export type WheelOption = { id: string; label: string; addedByName: string };
export type WheelResult = { optionId: string; label: string; spunByName: string; spunAt: number };
export type DeciderWheel = {
  id: Id<'wheels'>;
  name: string;
  createdAt: number;
  options: WheelOption[];
  lastResult?: WheelResult;
};

/** The current household's access, or null while it loads. */
export function useWheelAccess() {
  const household = useHousehold();
  const ready = household.status === 'ready';
  const householdId = ready ? household.householdId : null;
  const memberSecretId = ready ? household.memberSecretId : null;
  return useMemo(
    () => (householdId && memberSecretId ? { householdId, memberSecretId } : null),
    [householdId, memberSecretId],
  );
}

/**
 * The wheels and the functions that change them. `wheels` is undefined while it loads, and
 * null when the server refused the household.
 */
export function useWheels() {
  const access = useWheelAccess();
  const wheels = useQuery(api.wheels.list, access ?? 'skip');
  const create = useMutation(api.wheels.create);
  const rename = useMutation(api.wheels.rename);
  const remove = useMutation(api.wheels.remove);
  const addOption = useMutation(api.wheels.addOption);
  const removeOption = useMutation(api.wheels.removeOption);
  const spin = useMutation(api.wheels.spin);

  return useMemo(() => {
    function need() {
      if (!access) throw new Error('The household is not ready');
      return access;
    }
    return {
      wheels: wheels as DeciderWheel[] | null | undefined,
      create: (name: string) => create({ ...need(), name }),
      rename: (wheelId: Id<'wheels'>, name: string) => rename({ ...need(), wheelId, name }),
      remove: (wheelId: Id<'wheels'>) => remove({ ...need(), wheelId }),
      addOption: (wheelId: Id<'wheels'>, label: string) => addOption({ ...need(), wheelId, label }),
      removeOption: (wheelId: Id<'wheels'>, optionId: string) =>
        removeOption({ ...need(), wheelId, optionId }),
      spin: (wheelId: Id<'wheels'>) => spin({ ...need(), wheelId }),
    };
  }, [access, wheels, create, rename, remove, addOption, removeOption, spin]);
}

/** "Just now", "5 min ago", "3 h ago", "Yesterday", or a date. (Design copy: "Just now" is PROPOSED.) */
export function timeAgo(time: number, now = Date.now()) {
  const minutes = Math.floor((now - time) / 60_000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  if (hours < 48) return 'Yesterday';
  return new Date(time).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}
