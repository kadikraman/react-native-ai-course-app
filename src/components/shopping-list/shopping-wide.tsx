import { useState, useSyncExternalStore } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AddItemForm } from '@/components/shopping-list/add-item-form';
import { LiquidSphere } from '@/components/shopping-list/liquid-sphere';
import { attribution, RoundCheckbox } from '@/components/shopping-list/shopping-list-item-row';
import { ThemedText } from '@/components/themed-text';
import { Icon } from '@/components/ui/icon';
import { Spinner } from '@/components/ui/spinner';
import { EmptyState } from '@/components/ui/states';
import { WebColumns } from '@/components/web-columns';
import { cardShadow, radius, size } from '@/constants/theme';
import type { ShoppingItem } from '@/hooks/use-shopping-list';
import { useAppearance, useTheme } from '@/hooks/use-theme';

type ShoppingWideProps = {
  memberNames: string[];
  items: ShoppingItem[];
  loaded: boolean;
  celebration: number;
  onAdd: (name: string) => void;
  onCheckedChange: (id: ShoppingItem['id'], checked: boolean) => void;
  onRemove: (id: ShoppingItem['id']) => void;
};

const LEFT_WIDTH = 360;
const SPHERE_SIZE = 200;

/**
 * Shopping on web from 768 px: title, a centered sphere and the add row on the left; item
 * cards with avatars in "To get" and "Done" groups on the right. The columns stack below
 * about 980 px. See docs/design/handoff/docs/screens.md, Shopping, Web layout.
 */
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
  const initials = initialsFor(memberNames, items);

  return (
    <WebColumns
      leftWidth={[LEFT_WIDTH, LEFT_WIDTH]}
      rightBasis={460}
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
              size={SPHERE_SIZE}
            />
          </View>
          <AddItemForm onAdd={onAdd} />
        </View>
      }
      right={
        !loaded ? (
          <View style={styles.loading}>
            <Spinner label="Loading the list" />
          </View>
        ) : items.length === 0 ? (
          <EmptyState icon="bag" title="Nothing on this list yet" />
        ) : (
          <View>
            {toGet.length > 0 ? (
              <Group label="To get" count={toGet.length}>
                {toGet.map((item) => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    initials={initials}
                    onCheckedChange={onCheckedChange}
                    onRemove={onRemove}
                  />
                ))}
              </Group>
            ) : null}
            {done.length > 0 ? (
              <View style={toGet.length > 0 ? styles.doneGroup : undefined}>
                <Group label="Done" count={done.length}>
                  {done.map((item) => (
                    <ItemCard
                      key={item.id}
                      item={item}
                      initials={initials}
                      onCheckedChange={onCheckedChange}
                      onRemove={onRemove}
                    />
                  ))}
                </Group>
              </View>
            ) : null}
          </View>
        )
      }
    />
  );
}

/**
 * The letters on the avatars: the first letter of each name, or the first 2 letters when
 * two members share a first letter.
 */
function initialsFor(memberNames: string[], items: ShoppingItem[]) {
  const names = new Set(memberNames);
  for (const item of items) {
    names.add(item.addedByName);
    if (item.checkedByName) names.add(item.checkedByName);
  }
  const firstLetters = new Map<string, number>();
  for (const name of names) {
    const letter = name.trim().charAt(0).toUpperCase();
    firstLetters.set(letter, (firstLetters.get(letter) ?? 0) + 1);
  }
  return (name: string) => {
    const trimmed = name.trim();
    const letter = trimmed.charAt(0).toUpperCase();
    if ((firstLetters.get(letter) ?? 0) > 1 && trimmed.length > 1) {
      return letter + trimmed.charAt(1).toLowerCase();
    }
    return letter;
  };
}

function Group({ label, count, children }: { label: string; count: number; children: React.ReactNode }) {
  const colors = useTheme();
  return (
    <View style={styles.group}>
      <View style={styles.groupLabel}>
        <ThemedText type="secondary" weight={700} accessibilityRole="header">
          {label}
        </ThemedText>
        <View style={[styles.countPill, { backgroundColor: colors.backgroundSelected }]}>
          <ThemedText type="caption" weight={600} themeColor="textSecondary">
            {String(count)}
          </ThemedText>
        </View>
      </View>
      <View style={styles.cards}>{children}</View>
    </View>
  );
}

// The server and the first client render say "not touch", so that the HTML matches.
const noSubscribe = () => () => {};
const isTouch = () => window.matchMedia?.('(hover: none)').matches === true;
const notTouch = () => false;

type ItemCardProps = {
  item: ShoppingItem;
  initials: (name: string) => string;
  onCheckedChange: (id: ShoppingItem['id'], checked: boolean) => void;
  onRemove: (id: ShoppingItem['id']) => void;
};

/**
 * One item card. The checkbox, the name and the by-line tick or untick the item. Hover or
 * keyboard focus shows a 2 px outline and the round Remove button, which is always visible
 * on touch screens. See docs/decisions/2026-12-01-web-hover-remove.md
 */
function ItemCard({ item, initials, onCheckedChange, onRemove }: ItemCardProps) {
  const { colors, scheme } = useAppearance();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const touch = useSyncExternalStore(noSubscribe, isTouch, notTouch);
  const active = hovered || focused;
  const byLine = attribution(item);

  return (
    <View
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={[
        styles.card,
        { backgroundColor: colors.backgroundElement },
        scheme === 'dark' ? { borderWidth: 1, borderColor: colors.separator } : { boxShadow: cardShadow },
        active && { outlineWidth: 2, outlineStyle: 'solid', outlineColor: colors.separator },
        item.checked && styles.ticked,
      ]}>
      <Pressable
        role="checkbox"
        aria-checked={item.checked}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: item.checked }}
        accessibilityLabel={item.name}
        accessibilityHint={byLine}
        onPress={() => onCheckedChange(item.id, !item.checked)}
        style={styles.tickArea}>
        <View style={styles.checkTarget}>
          <RoundCheckbox checked={item.checked} />
        </View>
        <View style={styles.text}>
          <ThemedText
            type="body"
            numberOfLines={2}
            style={item.checked && { color: colors.textSecondary, textDecorationLine: 'line-through' }}>
            {item.name}
          </ThemedText>
          <ThemedText type="caption" weight={500} themeColor="textSecondary" numberOfLines={1}>
            {byLine}
          </ThemedText>
        </View>
      </Pressable>

      {/* The avatars repeat the by-line, so screen readers skip them. */}
      <View style={styles.avatars} aria-hidden importantForAccessibility="no-hide-descendants">
        <Avatar letter={initials(item.addedByName)} tooltip={`Added by ${item.addedByName}`} />
        {item.checked && item.checkedByName ? (
          <View style={styles.overlap}>
            <Avatar letter={initials(item.checkedByName)} tooltip={`Done by ${item.checkedByName}`} done />
          </View>
        ) : null}
      </View>

      <View style={styles.removeSpace}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Remove ${item.name}`}
          onPress={() => onRemove(item.id)}
          style={({ pressed }) => [
            styles.removeButton,
            {
              backgroundColor: pressed ? colors.backgroundSelected : colors.background,
              opacity: touch || active ? 1 : 0,
            },
          ]}>
          <Icon name="trash" size={18} color={colors.danger} />
        </Pressable>
      </View>
    </View>
  );
}

/** A 28 px circle with the member's initial. "Done by" is filled with the accent color. */
function Avatar({ letter, tooltip, done }: { letter: string; tooltip: string; done?: boolean }) {
  const colors = useTheme();
  const [hovered, setHovered] = useState(false);

  return (
    <View onPointerEnter={() => setHovered(true)} onPointerLeave={() => setHovered(false)}>
      <View
        style={[
          styles.avatar,
          done
            ? { backgroundColor: colors.accent, borderWidth: 2, borderColor: colors.backgroundElement }
            : { backgroundColor: colors.backgroundSelected },
        ]}>
        <ThemedText
          type="caption"
          weight={700}
          style={[styles.avatarText, { color: done ? colors.onAccent : colors.textSecondary }]}>
          {letter}
        </ThemedText>
      </View>
      {hovered ? (
        <View pointerEvents="none" style={[styles.tooltip, { backgroundColor: colors.text }]}>
          <ThemedText type="caption" weight={600} numberOfLines={1} style={{ color: colors.background }}>
            {tooltip}
          </ThemedText>
        </View>
      ) : null}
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
    marginVertical: 40,
  },
  loading: {
    paddingVertical: 48,
  },
  group: {
    gap: 12,
  },
  doneGroup: {
    marginTop: 24,
  },
  groupLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 6,
  },
  countPill: {
    minWidth: 24,
    paddingHorizontal: 8,
    paddingVertical: 1,
    borderRadius: 999,
    alignItems: 'center',
  },
  cards: {
    gap: 10,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 68,
    paddingTop: 10,
    paddingRight: 14,
    paddingBottom: 10,
    paddingLeft: 8,
    borderRadius: radius.row,
  },
  ticked: {
    opacity: 0.85,
  },
  tickArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    cursor: 'pointer',
  },
  checkTarget: {
    width: size.touchTarget,
    height: size.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    flex: 1,
    gap: 2,
    paddingRight: 12,
  },
  avatars: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  overlap: {
    marginLeft: -8,
  },
  avatar: {
    width: size.avatar,
    height: size.avatar,
    borderRadius: size.avatar / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 12,
    lineHeight: 16,
  },
  tooltip: {
    position: 'absolute',
    bottom: size.avatar + 6,
    right: 0,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    zIndex: 10,
  },
  removeSpace: {
    width: 40 + 8,
    alignItems: 'flex-end',
  },
  removeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
  },
});
