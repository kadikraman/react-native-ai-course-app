import { Link, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PageTitle } from '@/components/page-title';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Card } from '@/components/ui/card';
import { APP_NAME } from '@/constants/legal';
import { spacing } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';

/** The width of a line of text that is easy to read. */
const READING_WIDTH = 720;

type LegalPageProps = {
  title: string;
  /** Short lines under the title, for example the app name and the date. */
  meta?: string[];
  children: ReactNode;
};

/**
 * A page of plain text with headings: the Privacy Policy, Support and Delete data pages.
 * One column, at most 720 px wide, on the phone and on the web.
 * See docs/plans/009-support-privacy-pages.md
 */
export function LegalPage({ title, meta, children }: LegalPageProps) {
  const insets = useSafeAreaInsets();
  const wide = useBreakpoint() !== 'phone';

  return (
    <ThemedView style={styles.container}>
      <PageTitle title={`${title} | ${APP_NAME}`} />
      <ScrollView
        contentContainerStyle={
          wide
            ? styles.wideContent
            : // On the phone, the Stack header is above the page and handles the top inset.
            [styles.content, { paddingTop: spacing.sm, paddingBottom: insets.bottom + spacing.md }]
        }>
        <View style={styles.column}>
          <View style={styles.header}>
            <ThemedText type={wide ? 'titleDesktop' : 'titlePhone'} role="heading" aria-level={1}>
              {title}
            </ThemedText>
            {meta?.map((line) => (
              <ThemedText key={line} type="secondary" themeColor="textSecondary">
                {line}
              </ThemedText>
            ))}
          </View>
          <Card style={[styles.card, wide && styles.cardWide]}>{children}</Card>
          <LegalFooter />
        </View>
      </ScrollView>
    </ThemedView>
  );
}

/** A section with a heading. */
export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <ThemedText type="dialogTitle" role="heading" aria-level={2}>
        {title}
      </ThemedText>
      {children}
    </View>
  );
}

/** A paragraph. */
export function P({ children }: { children: ReactNode }) {
  return (
    <ThemedText type="secondary" style={styles.paragraph}>
      {children}
    </ThemedText>
  );
}

/** A list with a bullet before each item. */
export function Bullets({ items }: { items: ReactNode[] }) {
  return (
    <View role="list" style={styles.list}>
      {items.map((item, index) => (
        <View key={index} role="listitem" style={styles.listItem}>
          <ThemedText type="secondary" style={styles.paragraph} aria-hidden>
            {'•'}
          </ThemedText>
          <ThemedText type="secondary" style={[styles.paragraph, styles.listText]}>
            {item}
          </ThemedText>
        </View>
      ))}
    </View>
  );
}

/** An email address that opens the mail app. */
export function MailLink({ email }: { email: string }) {
  return (
    <Link href={`mailto:${email}`} style={styles.link}>
      <ThemedText type="secondary" weight={600} themeColor="accent" style={[styles.paragraph, styles.underline]}>
        {email}
      </ThemedText>
    </Link>
  );
}

/** A link to another page of the app, or to a web page. */
export function PageLink({ href, children }: { href: Href; children: string }) {
  return (
    <Link href={href} style={styles.link}>
      <ThemedText type="secondary" weight={600} themeColor="accent" style={[styles.paragraph, styles.underline]}>
        {children}
      </ThemedText>
    </Link>
  );
}

function LegalFooter() {
  return (
    <View role="navigation" style={styles.footer}>
      <PageLink href="/support">Support</PageLink>
      <PageLink href="/privacy">Privacy Policy</PageLink>
      <PageLink href="/delete-data">Delete your data</PageLink>
      <PageLink href="/">Open My Home</PageLink>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.md,
  },
  wideContent: {
    paddingTop: 56,
    paddingHorizontal: 48,
    paddingBottom: 120,
  },
  column: {
    width: '100%',
    maxWidth: READING_WIDTH,
    alignSelf: 'center',
    gap: spacing.lg - 8,
  },
  header: {
    gap: spacing.xxs,
    paddingHorizontal: 6,
  },
  card: {
    padding: spacing.screen,
    gap: spacing.lg,
  },
  cardWide: {
    padding: 40,
  },
  section: {
    gap: spacing.sm,
  },
  paragraph: {
    fontSize: 16,
    lineHeight: 24,
  },
  list: {
    gap: spacing.xs,
  },
  listItem: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  listText: {
    flex: 1,
  },
  link: {
    alignSelf: 'flex-start',
  },
  underline: {
    textDecorationLine: 'underline',
  },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: spacing.md,
    rowGap: spacing.xs,
    paddingHorizontal: 6,
  },
});
