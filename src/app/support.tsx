import type { GenerateMetadataFunction } from 'expo-router/server';

import { Bullets, LegalPage, LegalSection, MailLink, P, PageLink } from '@/components/legal-page';
import { APP_NAME, DEVELOPER_NAME, SUPPORT_EMAIL } from '@/constants/legal';

const TITLE = 'Support';

// The page title and description in the HTML from the server, before JavaScript runs.
// Docs: https://docs.expo.dev/router/web/server-rendering/
export const generateMetadata: GenerateMetadataFunction = () => ({
  title: `${TITLE} | ${APP_NAME}`,
  description: `Help with ${APP_NAME}, and how to contact the developer.`,
});

export default function SupportScreen() {
  return (
    <LegalPage title={TITLE} meta={[`${APP_NAME}, by ${DEVELOPER_NAME}`]}>
      <LegalSection title="Contact">
        <P>
          For help, questions or problems, send an email to <MailLink email={SUPPORT_EMAIL} />.
        </P>
      </LegalSection>

      <LegalSection title="Join a household">
        <P>Ask a member of the household for its invite code. They find it in Settings, under Invite code.</P>
        <Bullets
          items={[
            'Open Settings.',
            'Type the invite code in "Join a household".',
            'Tap Join.',
          ]}
        />
      </LegalSection>

      <LegalSection title="Switch households">
        <P>
          Open Settings. Under &quot;Your households&quot;, tap a household. The Shopping list shows the current
          household.
        </P>
      </LegalSection>

      <LegalSection title="Leave a household">
        <P>
          Open Settings. Under &quot;Invite code&quot;, tap &quot;Leave household&quot;. When the last member
          leaves, the app deletes the household with its list and its wheels.
        </P>
      </LegalSection>

      <LegalSection title="Delete your data">
        <P>
          Open Settings. Under &quot;Privacy and data&quot;, tap &quot;Delete my data&quot;. For the details, or to
          delete your data without the app, read <PageLink href="/delete-data">Delete your data</PageLink>.
        </P>
      </LegalSection>

      <LegalSection title="Add the widget">
        <P>The Shopping list widget shows how many items are left on your shopping list.</P>
        <Bullets
          items={[
            'iPhone: touch and hold an empty area of the Home Screen, then tap Edit and Add Widget. Find My Home.',
            'Android: touch and hold an empty area of the home screen, then tap Widgets. Find My Home.',
          ]}
        />
      </LegalSection>

      <LegalSection title="Privacy">
        <P>
          Read the <PageLink href="/privacy">Privacy Policy</PageLink>.
        </P>
      </LegalSection>
    </LegalPage>
  );
}
