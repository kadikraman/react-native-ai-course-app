import { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AddItemForm } from '@/components/shopping-list/add-item-form';
import { LiquidSphere } from '@/components/shopping-list/liquid-sphere';
import { ShoppingListItem } from '@/components/shopping-list/shopping-list-item';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, Spacing } from '@/constants/theme';
import { ticksOffLastItem, useShoppingList } from '@/hooks/use-shopping-list';
import { useTheme } from '@/hooks/use-theme';

export default function ShoppingScreen() {
  const { items, addItem, setChecked, removeItem } = useShoppingList();
  const theme = useTheme();
  // Goes up by one each time the last item gets ticked off. Drives the bubble burst in the sphere.
  const [celebration, setCelebration] = useState(0);

  function handleCheckedChange(id: number, checked: boolean) {
    if (ticksOffLastItem(items, id, checked)) {
      setCelebration((count) => count + 1);
    }
    setChecked(id, checked);
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.form}>
          <ThemedText type="subtitle" accessibilityRole="header">
            Shopping list
          </ThemedText>
          <LiquidSphere
            ticked={items.filter((item) => item.checked).length}
            total={items.length}
            celebration={celebration}
          />
          <AddItemForm onAdd={addItem} />
        </View>
        <FlatList
          data={items}
          keyExtractor={(item) => String(item.id)}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <ThemedText themeColor="textSecondary" style={styles.empty}>
              Nothing on this list yet
            </ThemedText>
          }
          ItemSeparatorComponent={() => (
            <View style={[styles.separator, { backgroundColor: theme.backgroundSelected }]} />
          )}
          renderItem={({ item }) => (
            <ShoppingListItem
              item={item}
              onCheckedChange={(checked) => handleCheckedChange(item.id, checked)}
              onRemove={() => removeItem(item.id)}
            />
          )}
        />
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  form: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.two,
    gap: Spacing.three,
  },
  listContent: {
    paddingBottom: BottomTabInset + Spacing.three,
  },
  empty: {
    textAlign: 'center',
    paddingTop: Spacing.five,
    paddingHorizontal: Spacing.three,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: Spacing.three + 24 + Spacing.three,
  },
});
