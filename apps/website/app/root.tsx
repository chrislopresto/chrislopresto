import { COLOR_MODE_KEY, useColorMode } from './styles/color-mode';
import { DEFAULT_PALETTE, PALETTE_KEY, paletteIds, paletteStylesheet, usePalette } from './styles/palette';
import { systemScaleStylesheet } from '../theme/system-scales';
import { css } from '../styled-system/css';

import { Links, Meta, Outlet, Scripts, ScrollRestoration } from 'react-router';

import type { Route } from './+types/root';
import stylesheet from './app.css?url';

import { Provider } from 'jotai';

export const links: Route.LinksFunction = () => [{ rel: 'stylesheet', href: stylesheet }];

function App() {
  const { colorMode } = useColorMode();
  const { palette } = usePalette();
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-palette={palette}
      {...(colorMode ? { 'data-color-mode': colorMode } : {})}
    >
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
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
