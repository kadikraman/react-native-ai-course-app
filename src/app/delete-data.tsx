import type { GenerateMetadataFunction } from 'expo-router/server';

import { Bullets, LegalPage, LegalSection, MailLink, P, PageLink } from '@/components/legal-page';
import { APP_NAME, DELETE_REQUEST_DAYS, DEVELOPER_NAME, SUPPORT_EMAIL } from '@/constants/legal';

const TITLE = 'Delete your data';

// The page title and description in the HTML from the server, before JavaScript runs.
// Docs: https://docs.expo.dev/router/web/server-rendering/
export const generateMetadata: GenerateMetadataFunction = () => ({
  title: `${TITLE} | ${APP_NAME}`,
  description: `How to delete your ${APP_NAME} data, in the app or by email.`,
});

export default function DeleteDataScreen() {
  return (
    <LegalPage title={TITLE} meta={[`${APP_NAME}, by ${DEVELOPER_NAME}`]}>
      <P>
        You can delete your {APP_NAME} data in the app. If you do not have the app any more, you can ask the
        developer to delete it.
      </P>

      <LegalSection title="In the app">
        <Bullets
          items={[
            'Open Settings.',
            'Under "Privacy and data", tap "Delete my data".',
            'Confirm.',
          ]}
        />
        <P>
          The app deletes your name and your memberships at once. Then the app starts fresh, as on the first
          open.
        </P>
      </LegalSection>

      <LegalSection title="Without the app">
        <P>
          Send an email to <MailLink email={SUPPORT_EMAIL} />. Include your name as it shows in the app, and the
          invite code of your household. The developer deletes your data within {DELETE_REQUEST_DAYS} days.
        </P>
      </LegalSection>

      <LegalSection title="What is deleted">
        <Bullets
          items={[
            'Your name.',
            'Your memberships of households.',
            'Each household where you are the last member, with its shopping list and its wheels.',
            'The rate-limit records (the IP address and the random device ID). They are deleted automatically within two days.',
          ]}
        />
      </LegalSection>

      <LegalSection title="What is kept">
        <P>
          The items and the wheel options that you added to a household that other members still use stay in that
          household. They show &quot;Added by a former member&quot;, not your name.
        </P>
      </LegalSection>

      <LegalSection title="More information">
        <P>
          Read the <PageLink href="/privacy">Privacy Policy</PageLink>, or get help on the{' '}
          <PageLink href="/support">Support</PageLink> page.
        </P>
      </LegalSection>
    </LegalPage>
  );
}
