import type { GenerateMetadataFunction } from 'expo-router/server';

import { Bullets, LegalPage, LegalSection, MailLink, P, PageLink } from '@/components/legal-page';
import {
  APP_NAME,
  DELETE_REQUEST_DAYS,
  DEVELOPER_NAME,
  EFFECTIVE_DATE,
  EXPO_PRIVACY_URL,
  RATE_LIMIT_RETENTION_TEXT,
  SUPPORT_EMAIL,
} from '@/constants/legal';

const TITLE = 'Privacy Policy';

// The page title and description in the HTML from the server, before JavaScript runs.
// Docs: https://docs.expo.dev/router/web/server-rendering/
export const generateMetadata: GenerateMetadataFunction = () => ({
  title: `${TITLE} | ${APP_NAME}`,
  description: `How ${APP_NAME} collects, uses and deletes your data.`,
});

export default function PrivacyScreen() {
  return (
    <LegalPage
      title={TITLE}
      meta={[`${APP_NAME}, by ${DEVELOPER_NAME}`, `Effective date: ${EFFECTIVE_DATE}`]}>
      <P>
        This policy tells you which data the {APP_NAME} app collects, why it collects the data, who receives the
        data, and how you can delete it. The developer of {APP_NAME} is {DEVELOPER_NAME}, an individual.
      </P>

      <LegalSection title="Contact">
        <P>
          For questions about your privacy or your data, send an email to <MailLink email={SUPPORT_EMAIL} />.
        </P>
      </LegalSection>

      <LegalSection title="Data the app collects, and why">
        <P>The app sends this data to its servers:</P>
        <Bullets
          items={[
            'The name that you type. Your household sees it next to the items that you add and tick off.',
            'Your household content: shopping items, wheels, wheel options and spin results. The app also keeps which member added, ticked or spun them.',
            'A random member ID and a random household ID. The app makes them, saves them on your device, and sends them with each request, so that the server can find your household. They are not your name, your phone number or your email address.',
            'The invite code of each household. Other people use it to join your household.',
            'Your IP address, when you use the ideas feature. The app uses it to limit the number of requests (rate limiting).',
            'A random device ID, when you type an invite code. The app makes this ID and saves it on the device. The app uses it to limit the number of tries, so that nobody can guess invite codes.',
          ]}
        />
        <P>
          The app uses this data only to make the app work, and the device ID and the IP address also for security.{' '}
          {RATE_LIMIT_RETENTION_TEXT}
        </P>
        <P>
          When the app checks for app updates, it sends Expo a random installation ID, the platform (iOS or Android)
          and the app version. The update library makes this ID on the device. The ID changes when you install the
          app again.
        </P>
        <P>
          Expo also receives the IP address of each request to the web app, the API routes and the update service.
          Expo uses it to run these services. Expo Hosting keeps request records, for example the status, the
          browser, the region and the duration. The developer can see the request records and the error logs of the
          API routes in the Expo dashboard. For how Expo keeps this data, read the Expo privacy policy at{' '}
          <PageLink href={EXPO_PRIVACY_URL}>{EXPO_PRIVACY_URL}</PageLink>.
        </P>
      </LegalSection>

      <LegalSection title="Data that stays on your device">
        <P>The app keeps this data only on your device. It does not send it to a server:</P>
        <Bullets
          items={[
            'Your appearance setting.',
            'Motion sensor data for the animation of the liquid. The app does not save it.',
            'The data of the home screen widget.',
          ]}
        />
      </LegalSection>

      <LegalSection title="What the app does not do">
        <Bullets
          items={[
            'No ads.',
            'No tracking across apps or websites.',
            'No analytics.',
            'No sale of your data.',
          ]}
        />
      </LegalSection>

      <LegalSection title="Who receives your data">
        <P>Two service providers process data for the developer:</P>
        <Bullets
          items={[
            'Convex, the database. It keeps the data that the app collects.',
            'Expo, for the web hosting, the API routes and the app updates.',
          ]}
        />
        <P>
          They process the data only for the developer, and they protect it in the same way as this policy says. The
          developer does not share your data with other parties.
        </P>
      </LegalSection>

      <LegalSection title="Security">
        <P>The app sends all data over HTTPS, so the data is encrypted in transit.</P>
      </LegalSection>

      <LegalSection title="How long the data stays">
        <P>
          Your data stays while you are a member of a household. When the last member leaves a household, the app
          deletes the household with its list and its wheels. {RATE_LIMIT_RETENTION_TEXT}
        </P>
      </LegalSection>

      <LegalSection title="Your choices">
        <Bullets
          items={[
            'Leave a household in Settings.',
            'Delete a household for everyone in Settings.',
            'Delete your data in Settings, with "Delete my data". This deletes your name and your memberships at once, and the app forgets the saved IDs and the device ID on your device.',
            <>
              Send a request by email to <MailLink email={SUPPORT_EMAIL} />. The developer answers within{' '}
              {DELETE_REQUEST_DAYS} days.
            </>,
          ]}
        />
        <P>
          After &quot;Delete my data&quot;, the items and the wheel options that you added to a household that other
          members still use stay in that household. They show &quot;Added by a former member&quot;. For the
          details, read <PageLink href="/delete-data">Delete your data</PageLink>.
        </P>
      </LegalSection>

      <LegalSection title="Changes to this policy">
        <P>
          When this policy changes, the new policy is on this page with a new effective date. The date of the last
          change is at the top of the page.
        </P>
      </LegalSection>
    </LegalPage>
  );
}
