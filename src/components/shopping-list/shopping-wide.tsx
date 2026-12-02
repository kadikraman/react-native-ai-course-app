import { useState, useSyncExternalStore } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AddItemForm } from '@/components/shopping-list/add-item-form';
import { LiquidSphere } from '@/components/shopping-list/liquid-sphere';
import { RoundCheckbox } from '@/components/shopping-list/shopping-list-item-row';
import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Spinner } from '@/components/ui/spinner';
import { EmptyState } from '@/components/ui/states';
import { WebColumns } from '@/components/web-columns';
import { size } from '@/constants/theme';
import type { ShoppingItem } from '@/hooks/use-shopping-list';
import { useTheme } from '@/hooks/use-theme';

type ShoppingWideProps = {
  memberNames: string[];
  items: ShoppingItem[];
  loaded: boolean;
  celebration: number;
  onAdd: (name: string) => void;
  onCheckedChange: (id: ShoppingItem['id'], checked: boolean) => void;
  onRemove: (id: ShoppingItem['id']) => void;
};

/** Shopping on web from 768 px: title, sphere and add row on the left, the item table on the right. */
export function ShoppingWide({
  memberNames,
  items,
  loaded,
  celebration,
  onAdd,
  onCheckedChange,
  onRemove,
}: ShoppingWideProps) {
  const toGet = items.filter((item) => !item.checked);
  const done = items.filter((item) => item.checked);

  return (
    <WebColumns
      leftWidth={[380, 380]}
      left={
        <View style={styles.left}>
          <ThemedText type="label" themeColor="textSecondary" numberOfLines={2}>
            {memberNames.join(', ')}
          </ThemedText>
          <ThemedText type="titleDesktop" accessibilityRole="header">
            Shopping list
          </ThemedText>
          <View style={styles.sphere}>
            <LiquidSphere
              ticked={done.length}
              total={items.length}
              celebration={celebration}
              loading={!loaded}
              size={size.sphere.desktop}
            />
          </View>
          <AddItemForm onAdd={onAdd} />
        </View>
      }
      right={
        <Card radius={28} style={styles.tableCard}>
          {!loaded ? (
            <View style={styles.loading}>
              <Spinner label="Loading the list" />
            </View>
          ) : items.length === 0 ? (
            <EmptyState icon="bag" title="Nothing on this list yet" />
          ) : (
            // A narrow window scrolls the table sideways inside its card.
            <ScrollView horizontal contentContainerStyle={styles.tableScroll}>
              <View style={styles.table} role="table">
                <HeaderRow />
                {toGet.map((item) => (
                  <ItemRow key={item.id} item={item} onCheckedChange={onCheckedChange} onRemove={onRemove} />
                ))}
                {done.length > 0 ? (
                  <>
                    <View style={styles.doneLabel}>
                      <ThemedText type="label" themeColor="textSecondary">
                        Done
                      </ThemedText>
                    </View>
                    <Separator />
                    {done.map((item) => (
                      <ItemRow key={item.id} item={item} onCheckedChange={onCheckedChange} onRemove={onRemove} />
                    ))}
                  </>
                ) : null}
              </View>
            </ScrollView>
          )}
        </Card>
      }
    />
  );
}

function Separator() {
  const colors = useTheme();
  return <View style={[styles.separator, { backgroundColor: colors.separator }]} />;
}

function HeaderRow() {
  return (
    <>
      <View style={styles.headerRow} role="row">
        <View style={styles.checkCol} />
        <ThemedText type="label" themeColor="textSecondary" style={styles.itemCol}>
          Item
        </ThemedText>
        <ThemedText type="label" themeColor="textSecondary" style={styles.byCol}>
          Added by
        </ThemedText>
        <ThemedText type="label" themeColor="textSecondary" style={styles.byCol}>
          Done by
        </ThemedText>
        <View style={styles.removeCol} />
      </View>
      <Separator />
    </>
  );
}

// The server and the first client render say "not touch", so that the HTML matches.
const noSubscribe = () => () => {};
const isTouch = () => window.matchMedia?.('(hover: none)').matches === true;
const notTouch = () => false;

type ItemRowProps = {
  item: ShoppingItem;
  onCheckedChange: (id: ShoppingItem['id'], checked: boolean) => void;
  onRemove: (id: ShoppingItem['id']) => void;
};

/**
 * One row. The whole row ticks the item. The round Remove button shows on hover or
 * keyboard focus, and always on touch screens. See docs/decisions/2026-12-01-web-hover-remove.md
 */
function ItemRow({ item, onCheckedChange, onRemove }: ItemRowProps) {
  const colors = useTheme();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const touch = useSyncExternalStore(noSubscribe, isTouch, notTouch);
  const active = hovered || focused;

  return (
    <View
      role="row"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={[styles.row, active && { backgroundColor: colors.backgroundSelected }]}>
      <Pressable
        role="checkbox"
        aria-checked={item.checked}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: item.checked }}
        accessibilityLabel={item.name}
        onPress={() => onCheckedChange(item.id, !item.checked)}
        style={styles.tickArea}>
        <View style={styles.checkCol}>
          <RoundCheckbox checked={item.checked} />
        </View>
        <ThemedText
          type="body"
          numberOfLines={2}
          style={[
            styles.itemCol,
            item.checked && { color: colors.textSecondary, textDecorationLine: 'line-through' },
          ]}>
          {item.name}
        </ThemedText>
        <ThemedText type="secondary" themeColor="textSecondary" numberOfLines={1} style={styles.byCol}>
          {item.addedByName}
        </ThemedText>
        <ThemedText type="secondary" themeColor="textSecondary" numberOfLines={1} style={styles.byCol}>
          {item.checked ? (item.checkedByName ?? '') : ''}
        </ThemedText>
      </Pressable>
      <View style={styles.removeCol}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Remove ${item.name}`}
          onPress={() => onRemove(item.id)}
          style={({ pressed }) => [
            styles.removeButton,
            {
              backgroundColor: pressed ? colors.backgroundSelected : colors.backgroundElement,
              opacity: touch || active ? 1 : 0,
            },
          ]}>
          <Icon name="trash" size={20} color={colors.danger} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  left: {
    gap: 8,
  },
  sphere: {
    // Centered in the left column, in line with the add row below it.
    alignSelf: 'center',
    marginVertical: 44,
  },
  tableCard: {
    padding: 24,
  },
  loading: {
    paddingVertical: 48,
  },
  tableScroll: {
    flexGrow: 1,
  },
  table: {
    flex: 1,
    minWidth: 520,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingBottom: 14,
  },
  separator: {
    height: 1,
    marginBottom: 4,
  },
  doneLabel: {
    paddingHorizontal: 12,
    paddingTop: 28,
    paddingBottom: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 60,
    borderRadius: 16,
    paddingHorizontal: 12,
  },
  tickArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 60,
    cursor: 'pointer',
  },
  checkCol: {
    width: 44,
  },
  itemCol: {
    flex: 1,
    paddingRight: 16,
  },
  byCol: {
    width: 110,
  },
  removeCol: {
    width: 52,
    alignItems: 'flex-end',
  },
  removeButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
  },
});
