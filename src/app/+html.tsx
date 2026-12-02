import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';
import { Children, isValidElement, type PropsWithChildren, type ReactNode } from 'react';

// The root HTML of every web page. It runs only on the server, so it has no browser APIs.
// It keeps the tags of the default root HTML, and adds the title, the description and the
// share preview (Open Graph and Twitter card) for links to the web app.
// Docs: https://docs.expo.dev/router/web/static-rendering/#root-html

const SITE_URL = 'https://my-home-app.expo.app';
const TITLE = 'My Home';
const DESCRIPTION = 'Shopping lists and dinner ideas, shared with everyone you live with.';
// A share preview needs an absolute URL. The file is public/og-image.png (1200 x 630).
const OG_IMAGE = `${SITE_URL}/og-image.png`;
const OG_IMAGE_ALT = 'The My Home app icon, a house over three people, next to the name My Home.';

/** The tags from a route's `generateMetadata`, so that the defaults below do not repeat them. */
function routeMetadata(nodes: ReactNode) {
  let title = false;
  let description = false;
  Children.forEach(nodes, (node) => {
    if (!isValidElement<{ name?: string }>(node)) return;
    if (node.type === 'title') title = true;
    if (node.type === 'meta' && node.props.name === 'description') description = true;
  });
  return { title, description };
}

export default function Root({ children }: PropsWithChildren) {
  const { headNodes, bodyNodes, htmlAttributes, bodyAttributes } = useServerDocumentContext();
  // A browser uses the first <title>, so the default title shows only on pages without their own.
  const route = routeMetadata(headNodes);

  return (
    <html lang="en" {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />

        {route.title ? null : <title>{TITLE}</title>}
        {/* Expo builds /favicon.ico from `web.favicon` in app.json. The PNG is sharper on
            high-density screens, and iOS uses the touch icon for "Add to Home Screen".
            Files: public/favicon.png and public/apple-touch-icon.png. */}
        <link rel="icon" href="/favicon.ico" sizes="32x32" />
        <link rel="icon" type="image/png" href="/favicon.png" sizes="256x256" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        {route.description ? null : <meta name="description" content={DESCRIPTION} />}

        <meta property="og:type" content="website" />
        <meta property="og:site_name" content={TITLE} />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESCRIPTION} />
        <meta property="og:url" content={`${SITE_URL}/`} />
        <meta property="og:image" content={OG_IMAGE} />
        <meta property="og:image:type" content="image/png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content={OG_IMAGE_ALT} />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={TITLE} />
        <meta name="twitter:description" content={DESCRIPTION} />
        <meta name="twitter:image" content={OG_IMAGE} />
        <meta name="twitter:image:alt" content={OG_IMAGE_ALT} />

        {/* Disables body scrolling, so that ScrollView works as on the phone (default behavior). */}
        <ScrollViewStyleReset />
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}
