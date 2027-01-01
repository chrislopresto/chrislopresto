import { useEffect, useLayoutEffect } from 'react';
import { MOTION_PREFERENCE_KEY, PREFERS_REDUCED_MOTION_QUERY, useMotionPreference } from './styles/motion-preference';
import { COLOR_MODE_KEY, useColorMode } from './styles/color-mode';
import { DEFAULT_PALETTE, PALETTE_KEY, paletteIds, paletteStylesheet, usePalette } from './styles/palette';
import { systemScaleStylesheet } from '../theme/system-scales';
import { css } from '../styled-system/css';

import { isRouteErrorResponse, Links, Meta, Outlet, Scripts, ScrollRestoration, useLocation } from 'react-router';

import type { Route } from './+types/root';
import stylesheet from './app.css?url';
import motionStylesheet from './styles/motion-preference.css?url';

import { Provider } from 'jotai';
import { Wordmark } from './components/wordmark/wordmark';

export const links: Route.LinksFunction = () => [
  { rel: 'stylesheet', href: stylesheet },
  { rel: 'stylesheet', href: motionStylesheet },
  { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg?v=cl' },
  { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32.png?v=cl' },
  { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png?v=cl' },
];

function App() {
  const { colorMode } = useColorMode();
  const { palette } = usePalette();
  const { motion } = useMotionPreference();
  const location = useLocation();
  useLayoutEffect(() => {
    if (!colorMode) return;
    const root = document.documentElement;
    const modeChanged = root.dataset.colorMode !== colorMode;
    const paletteChanged = root.dataset.palette !== palette;
    // Set the transition policy before committing both matching colors.
    // Initial load never animates; the script already applied saved values.
    if (root.dataset.themeReady && (modeChanged || paletteChanged)) {
      root.dataset.themeChange = modeChanged ? 'mode' : 'palette';
    }
    root.dataset.colorMode = colorMode;
    root.dataset.palette = palette;
    const timer = window.setTimeout(() => delete root.dataset.themeChange, 250);
    return () => window.clearTimeout(timer);
  }, [colorMode, palette]);

  // Establish the stored theme before permitting any animated changes.
  useEffect(() => {
    let secondFrame = 0;
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => {
        document.documentElement.dataset.themeReady = 'true';
      });
    });
    return () => {
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);
    };
  }, []);
  return (
    <html lang="en" suppressHydrationWarning {...(motion ? { 'data-motion': motion } : {})}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="apple-mobile-web-app-title" content="Chris LoPresto" />
        <Meta />
        <link rel="canonical" href={new URL(location.pathname, 'https://chrislopresto.com').href} />
        <Links />
        <style>{paletteStylesheet + '\n' + systemScaleStylesheet}</style>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if (typeof window !== 'undefined') {
                const colorSchemeMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
                const preferredColorMode = colorSchemeMediaQuery.matches ? 'dark' : 'light';
                let storedColorMode, storedPalette;
                try {
                  storedColorMode = JSON.parse(localStorage.getItem('${COLOR_MODE_KEY}') || 'null');
                  storedPalette = JSON.parse(localStorage.getItem('${PALETTE_KEY}') || 'null');
                } catch {}
                const resolvedColorMode = ['light', 'dark'].includes(storedColorMode) ? storedColorMode : preferredColorMode;
                const palette = ${JSON.stringify(paletteIds)}.includes(storedPalette) ? storedPalette : '${DEFAULT_PALETTE}';
                document.documentElement.setAttribute('data-color-mode', resolvedColorMode);
                document.documentElement.setAttribute('data-palette', palette);
                let storedMotion;
                try {
                  storedMotion = JSON.parse(localStorage.getItem('${MOTION_PREFERENCE_KEY}') || 'null');
                } catch {}
                const systemMotion = window.matchMedia('${PREFERS_REDUCED_MOTION_QUERY}').matches ? 'reduced' : 'on';
                const resolvedMotion = ['reduced', 'on'].includes(storedMotion) ? storedMotion : systemMotion;
                document.documentElement.setAttribute('data-motion', resolvedMotion);
              }
            `,
          }}
        />
      </head>
      <body className={css({ minWidth: '320px', textStyle: 'body', bg: 'background' })}>
        <Outlet />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function WrappedApp() {
  return (
    <Provider>
      <App />
    </Provider>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  const title = notFound ? 'Page not found' : 'Something went wrong';

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content="noindex" />
        <title>{title + ' | Chris LoPresto'}</title>
        <Links />
        <style>{paletteStylesheet + '\n' + systemScaleStylesheet}</style>
      </head>
      <body className={css({ textStyle: 'body', bg: 'background' })}>
        <main
          style={{
            maxWidth: '36rem',
            marginInline: 'auto',
            minHeight: '100vh',
            padding: 'clamp(1.5rem, 6vw, 4rem)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'flex-start',
            gap: '1rem',
          }}
        >
          <Wordmark variant="name-registration" />
          <h1 className="page-title">{title}.</h1>
          <p>{notFound ? 'This page may have moved or no longer exists.' : 'Please try again in a moment.'}</p>
          <a href="/" style={{ color: 'var(--site-link)', textDecoration: 'underline', textUnderlineOffset: '0.2em' }}>
            Back to the homepage
          </a>
        </main>
        <Scripts />
      </body>
    </html>
  );
}
