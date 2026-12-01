import { useMutation, useQuery } from 'convex/react';
import { useCallback, useMemo } from 'react';

import { api } from '../../convex/_generated/api';
import type { Id } from '../../convex/_generated/dataModel';

export type ShoppingItem = {
  id: Id<'shoppingItems'>;
  name: string;
  checked: boolean;
  createdAt: number;
  addedByName: string;
  checkedByName?: string;
};

// The household and member that the list belongs to, or null while they load.
type ListAccess = { householdId: string; memberSecretId: string } | null;

// Items that are not ticked come first, then ticked items. Newest first in each group.
function sortItems(items: ShoppingItem[]) {
  return [...items].sort((a, b) => {
    if (a.checked !== b.checked) return a.checked ? 1 : -1;
    return b.createdAt - a.createdAt;
  });
}

/**
 * True when ticking off item `id` makes every item ticked off.
 * Only the tick itself counts: a list that opens fully ticked, or that becomes fully
 * ticked because an item is removed, returns false.
 */
export function ticksOffLastItem(items: ShoppingItem[], id: ShoppingItem['id'], checked: boolean) {
  if (!checked) return false;
  const target = items.find((item) => item.id === id);
  if (!target || target.checked) return false;
  return items.every((item) => item.id === id || item.checked);
}

/**
 * The shopping list of the current household, kept in Convex. Every device in the household
 * sees each change at once. See docs/decisions/2026-12-01-household-data-convex.md
 */
export function useShoppingList(access: ListAccess) {
  const result = useQuery(api.shoppingItems.list, access ?? 'skip');
  const addMutation = useMutation(api.shoppingItems.add);
  const setCheckedMutation = useMutation(api.shoppingItems.setChecked).withOptimisticUpdate(
    // The row and the sphere change at once; Convex replaces this with the real result.
    (store, { householdId, memberSecretId, itemId, checked }) => {
      const current = store.getQuery(api.shoppingItems.list, { householdId, memberSecretId });
      if (!current) return;
      store.setQuery(
        api.shoppingItems.list,
        { householdId, memberSecretId },
        current.map((item) =>
          item.id === itemId
            ? { ...item, checked, checkedByName: checked ? item.checkedByName : undefined }
            : item,
        ),
      );
    },
  );
  const removeMutation = useMutation(api.shoppingItems.remove);

  const items = useMemo(() => sortItems(result ?? []), [result]);

  const addItem = useCallback(
    (name: string) => {
      const trimmed = name.trim();
      if (!trimmed || !access) return;
      addMutation({ ...access, name: trimmed }).catch((error) =>
        console.warn('Could not add the item', error),
      );
    },
    [access, addMutation],
  );

  const setChecked = useCallback(
    (id: ShoppingItem['id'], checked: boolean) => {
      if (!access) return;
      setCheckedMutation({ ...access, itemId: id, checked }).catch((error) =>
        console.warn('Could not tick the item', error),
      );
    },
    [access, setCheckedMutation],
  );

  const removeItem = useCallback(
    (id: ShoppingItem['id']) => {
      if (!access) return;
      removeMutation({ ...access, itemId: id }).catch((error) =>
        console.warn('Could not remove the item', error),
      );
    },
    [access, removeMutation],
  );

  return { items, loaded: result !== undefined, addItem, setChecked, removeItem };
}
