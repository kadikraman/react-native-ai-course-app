import { useRef, useState } from 'react';

export type ShoppingItem = {
  id: number;
  name: string;
  checked: boolean;
  createdAt: number;
};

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
export function ticksOffLastItem(items: ShoppingItem[], id: number, checked: boolean) {
  if (!checked) return false;
  const target = items.find((item) => item.id === id);
  if (!target || target.checked) return false;
  return items.every((item) => item.id === id || item.checked);
}

export function useShoppingList() {
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const nextId = useRef(1);

  function addItem(name: string) {
    const trimmed = name.trim();
    if (!trimmed) return;
    const item: ShoppingItem = {
      id: nextId.current++,
      name: trimmed,
      checked: false,
      createdAt: Date.now(),
    };
    setItems((current) => [...current, item]);
  }

  function setChecked(id: number, checked: boolean) {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, checked } : item)));
  }

  function removeItem(id: number) {
    setItems((current) => current.filter((item) => item.id !== id));
  }

  return { items: sortItems(items), addItem, setChecked, removeItem };
}
