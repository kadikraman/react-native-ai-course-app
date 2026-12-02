import Head from 'expo-router/head';

/**
 * Sets the browser tab title after the page opens in the browser, also after a link inside the
 * app. The title in the HTML from the server comes from `generateMetadata` in the route.
 * Docs: https://docs.expo.dev/router/web/static-rendering/
 */
export function PageTitle({ title }: { title: string }) {
  return (
    <Head>
      <title>{title}</title>
    </Head>
  );
}
