import { Tabs, TabList, TabSlot, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import { useState } from 'react';
import { Pressable, type PressableProps, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { AppMark } from '@/components/ui/app-mark';
import { WebDialogHost } from '@/components/web-dialog-host';
import { Icon, type IconName } from '@/components/ui/icon';
import { FEATURES } from '@/constants/features';
import { cardShadow } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useHousehold } from '@/hooks/use-household';
import { useAppearance } from '@/hooks/use-theme';

/**
 * Web navigation. From 768 px: a top bar with the app mark, the feature links and the
 * household menu. Below 768 px: a tab bar at the bottom, as on the phone.
 * See docs/decisions/2026-12-01-web-top-bar-two-columns.md
 */
export default function AppTabs() {
  const { colors } = useAppearance();
  const breakpoint = useBreakpoint();
  const wide = breakpoint !== 'phone';

  return (
    <Tabs style={[styles.tabs, { backgroundColor: colors.background }]}>
      {wide ? (
        <TabList asChild>
          <TopBar>
            {FEATURES.map((feature) => (
              <TabTrigger key={feature.name} name={feature.name} href={feature.href} asChild>
                <TopLink>{feature.label}</TopLink>
              </TabTrigger>
            ))}
          </TopBar>
        </TabList>
      ) : null}
      <TabSlot style={styles.slot} />
      {wide ? null : (
        <TabList asChild>
          <BottomBar>
            {FEATURES.map((feature) => (
              <TabTrigger key={feature.name} name={feature.name} href={feature.href} asChild>
                <BottomTab icon={feature.icon}>{feature.label}</BottomTab>
              </TabTrigger>
            ))}
          </BottomBar>
        </TabList>
      )}
      <WebDialogHost />
    </Tabs>
  );
}

function TopBar({ children, ...props }: { children: React.ReactNode }) {
  const { colors } = useAppearance();
  return (
    <View
      {...props}
      role="navigation"
      style={[styles.topBar, { borderBottomColor: colors.separator, backgroundColor: colors.background }]}>
      <View style={styles.brand}>
        <AppMark size={34} />
        <ThemedText type="body" weight={700} style={styles.brandText}>
          My Home
        </ThemedText>
      </View>
      <View style={styles.links}>{children}</View>
      <HouseholdMenu />
    </View>
  );
}

function TopLink({ children, isFocused, ...props }: TabTriggerSlotProps) {
  const { colors } = useAppearance();
  return (
    // The slot's `ref` type from expo-router/ui does not match Pressable's ref type.
    <Pressable
      {...(props as PressableProps)}
      style={({ hovered }) => [styles.link, hovered && !isFocused && { backgroundColor: colors.backgroundSelected }]}>
      <View style={[styles.linkInner, isFocused && { borderBottomColor: colors.accent }]}>
        <ThemedText
          type="secondary"
          weight={isFocused ? 700 : 500}
          themeColor={isFocused ? 'text' : 'textSecondary'}
          style={styles.linkText}>
          {children}
        </ThemedText>
      </View>
    </Pressable>
  );
}

/** The current household's members, with a menu to switch households. */
function HouseholdMenu() {
  const { colors } = useAppearance();
  const household = useHousehold();
  const [open, setOpen] = useState(false);
  if (household.status !== 'ready') return <View style={styles.menuPlaceholder} />;

  return (
    <View style={styles.menuAnchor}>
      <Pressable
        accessibilityRole="button"
        aria-expanded={open}
        aria-haspopup="menu"
        accessibilityLabel={`Household: ${household.memberNames.join(', ')}`}
        onPress={() => setOpen((value) => !value)}
        style={({ hovered }) => [
          styles.menuButton,
          { backgroundColor: hovered ? colors.backgroundSelected : colors.backgroundElement, boxShadow: cardShadow },
        ]}>
        <Icon name="people" size={18} color={colors.textSecondary} />
        <ThemedText type="secondary" weight={600} numberOfLines={1} style={styles.menuText}>
          {household.memberNames.join(', ')}
        </ThemedText>
        <Icon name="chevronDown" size={16} color={colors.textSecondary} />
      </Pressable>
      {open ? (
        <View
          role="menu"
          style={[styles.menu, { backgroundColor: colors.backgroundElement, borderColor: colors.separator }]}>
          {household.households.map((item) => {
            const current = item.householdId === household.householdId;
            return (
              <Pressable
                key={item.householdId}
                role="menuitem"
                onPress={() => {
                  household.switchTo(item.householdId);
                  setOpen(false);
                }}
                style={({ hovered }) => [styles.menuRow, (hovered || current) && { backgroundColor: colors.backgroundSelected }]}>
                <ThemedText type="secondary" weight={600} numberOfLines={1} style={styles.menuText}>
                  {item.memberNames.join(', ')}
                </ThemedText>
                {current ? (
                  <ThemedText type="caption" weight={700} themeColor="accent">
                    Current
                  </ThemedText>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

function BottomBar({ children, ...props }: { children: React.ReactNode }) {
  const { colors } = useAppearance();
  return (
    <View
      {...props}
      role="navigation"
      style={[
        styles.bottomBar,
        { backgroundColor: colors.backgroundElement, borderColor: colors.separator, boxShadow: cardShadow },
      ]}>
      {children}
    </View>
  );
}

function BottomTab({ children, isFocused, icon, ...props }: TabTriggerSlotProps & { icon: IconName }) {
  const { colors } = useAppearance();
  const color = isFocused ? colors.accent : colors.text;
  return (
    <Pressable
      {...(props as PressableProps)}
      style={[styles.bottomTab, isFocused && { backgroundColor: colors.backgroundSelected }]}>
      <Icon name={icon} size={22} color={color} />
      <ThemedText type="caption" weight={600} style={{ color, fontSize: 12 }}>
        {children}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tabs: {
    flex: 1,
  },
  slot: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 32,
    paddingVertical: 14,
    paddingHorizontal: 48,
    borderBottomWidth: 1,
    zIndex: 10,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandText: {
    fontSize: 20,
    lineHeight: 26,
  },
  links: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  link: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: 999,
  },
  linkInner: {
    borderBottomWidth: 2.5,
    borderBottomColor: 'transparent',
    paddingVertical: 4,
  },
  linkText: {
    fontSize: 16,
  },
  menuAnchor: {
    position: 'relative',
  },
  menuPlaceholder: {
    width: 44,
    height: 44,
  },
  menuButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 44,
    maxWidth: 320,
    paddingHorizontal: 16,
    borderRadius: 999,
  },
  menuText: {
    flexShrink: 1,
  },
  menu: {
    position: 'absolute',
    top: 52,
    right: 0,
    minWidth: 260,
    padding: 6,
    borderRadius: 20,
    borderWidth: 1,
    boxShadow: '0 12px 32px rgba(40,28,16,0.18)',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: 14,
  },
  bottomBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 16,
    flexDirection: 'row',
    padding: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  bottomTab: {
    flex: 1,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    borderRadius: 999,
  },
});
