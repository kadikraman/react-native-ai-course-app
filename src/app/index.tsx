import { useMemo, useState } from 'react';
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AddItemForm } from '@/components/shopping-list/add-item-form';
import { LiquidSphere } from '@/components/shopping-list/liquid-sphere';
import { ShoppingListItem } from '@/components/shopping-list/shopping-list-item';
import { ShoppingWide } from '@/components/shopping-list/shopping-wide';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Icon } from '@/components/ui/icon';
import { Spinner } from '@/components/ui/spinner';
import { EmptyState, ErrorState } from '@/components/ui/states';
import { BottomTabInset, size, spacing } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { type ShoppingItem, ticksOffLastItem, useShoppingList } from '@/hooks/use-shopping-list';
import { useHousehold } from '@/hooks/use-household';
import { useTheme } from '@/hooks/use-theme';

// The compact bar of a scrolled list: "Shopping list", the count and a 44 pt sphere.
const COMPACT_HEIGHT = 56;

export default function ShoppingScreen() {
  const colors = useTheme();
  const insets = useSafeAreaInsets();
  const breakpoint = useBreakpoint();
  const household = useHousehold();
  const ready = household.status === 'ready';
  const householdId = ready ? household.householdId : null;
  const memberSecretId = ready ? household.memberSecretId : null;
  const access = useMemo(
    () => (householdId && memberSecretId ? { householdId, memberSecretId } : null),
    [householdId, memberSecretId],
  );
  const { items, loaded, addItem, setChecked, removeItem } = useShoppingList(access);
  // Goes up by one each time the last item gets ticked off. Drives the bubble burst in the sphere.
  const [celebration, setCelebration] = useState(0);

  // The large header (title and sphere) scrolls away. The add row stays, under a compact bar.
  const [bigHeight, setBigHeight] = useState(150);
  const [addHeight, setAddHeight] = useState(68);
  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.set(event.contentOffset.y);
  });
  const collapse = Math.max(0, bigHeight - COMPACT_HEIGHT);

  const headerStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: -interpolate(scrollY.get(), [0, collapse], [0, collapse], Extrapolation.CLAMP) },
    ],
  }));
  const bigStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.get(), [0, collapse * 0.7], [1, 0], Extrapolation.CLAMP),
  }));
  const compactStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.get(), [collapse * 0.6, collapse], [0, 1], Extrapolation.CLAMP),
  }));

  if (household.status === 'loading' || household.status === 'needsName') {
    return (
      <ThemedView style={[styles.container, styles.centered]}>
        <Spinner size={40} label="Loading your household" />
      </ThemedView>
    );
  }

  if (household.status === 'error') {
    return (
      <ThemedView style={[styles.container, { paddingTop: insets.top + spacing.md }]}>
        <ThemedText type="titlePhone" accessibilityRole="header" style={styles.side}>
          Shopping list
        </ThemedText>
        <View style={styles.centered}>
          <ErrorState message="Could not reach the server." onRetry={household.retry} />
        </View>
      </ThemedView>
    );
  }

  function handleCheckedChange(id: ShoppingItem['id'], checked: boolean) {
    if (ticksOffLastItem(items, id, checked)) {
      setCelebration((count) => count + 1);
    }
    setChecked(id, checked);
  }

  // Web from 768 px. See docs/decisions/2026-12-01-web-top-bar-two-columns.md
  if (breakpoint !== 'phone') {
    return (
      <ThemedView style={styles.container}>
        <ShoppingWide
          memberNames={household.memberNames}
          items={items}
          loaded={loaded}
          celebration={celebration}
          onAdd={addItem}
          onCheckedChange={handleCheckedChange}
          onRemove={removeItem}
        />
      </ThemedView>
    );
  }

  const ticked = items.filter((item) => item.checked).length;
  const headerTop = insets.top;

  return (
    <ThemedView style={styles.container}>
      <Animated.FlatList
        data={items}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={[
          styles.listContent,
          { paddingTop: headerTop + bigHeight + addHeight + spacing.xs },
        ]}
        ItemSeparatorComponent={() => <View style={styles.gap} />}
        ListEmptyComponent={
          loaded ? (
            <EmptyState icon="bag" title="Nothing on this list yet" />
          ) : (
            <View style={styles.listLoading}>
              <Spinner label="Loading the list" />
            </View>
          )
        }
        renderItem={({ item }) => (
          <ShoppingListItem
            item={item}
            onCheckedChange={(checked) => handleCheckedChange(item.id, checked)}
            onRemove={() => removeItem(item.id)}
          />
        )}
      />

      <Animated.View
        style={[styles.header, { paddingTop: headerTop, backgroundColor: colors.background }, headerStyle]}>
        <Animated.View style={[styles.big, bigStyle]} onLayout={(e: LayoutChangeEvent) => setBigHeight(e.nativeEvent.layout.height)}>
          <View style={styles.titleBlock}>
            <ThemedText type="titlePhone" accessibilityRole="header">
              Shopping list
            </ThemedText>
            <View style={styles.members}>
              <Icon name="people" size={16} color={colors.textSecondary} />
              <ThemedText type="secondary" weight={600} themeColor="textSecondary" numberOfLines={2} style={styles.flex}>
                {household.memberNames.join(', ')}
              </ThemedText>
            </View>
          </View>
          <LiquidSphere ticked={ticked} total={items.length} celebration={celebration} loading={!loaded} />
        </Animated.View>
        <View
          style={styles.addRow}
          onLayout={(e: LayoutChangeEvent) => setAddHeight(e.nativeEvent.layout.height)}>
          <AddItemForm onAdd={addItem} />
        </View>
        <Animated.View
          pointerEvents="none"
          importantForAccessibility="no-hide-descendants"
          accessibilityElementsHidden
          style={[
            styles.compact,
            { top: headerTop + collapse, height: COMPACT_HEIGHT },
            compactStyle,
          ]}>
          <ThemedText type="body" weight={700} style={[styles.flex, styles.compactTitle]}>
            Shopping list
          </ThemedText>
          <ThemedText type="secondary" weight={600} themeColor="textSecondary">
            {loaded ? `${ticked}/${items.length}` : '…'}
          </ThemedText>
          <LiquidSphere
            ticked={ticked}
            total={items.length}
            celebration={celebration}
            loading={!loaded}
            compact
            size={size.sphere.compact}
          />
        </Animated.View>
        <Animated.View style={[styles.line, { backgroundColor: colors.separator }, compactStyle]} />
      </Animated.View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  side: {
    paddingHorizontal: spacing.screen,
  },
  flex: {
    flex: 1,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  big: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.sm,
    paddingBottom: spacing.screen,
  },
  titleBlock: {
    flex: 1,
    minWidth: 180,
    gap: spacing.xxs,
  },
  members: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  addRow: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
  },
  compact: {
    position: 'absolute',
    left: spacing.screen,
    right: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  compactTitle: {
    fontSize: 20,
    lineHeight: 26,
  },
  line: {
    height: StyleSheet.hairlineWidth,
  },
  listContent: {
    paddingHorizontal: spacing.md,
    paddingBottom: BottomTabInset + spacing.md,
  },
  gap: {
    height: spacing.xs,
  },
  listLoading: {
    paddingTop: spacing.lg,
  },
});
