import { cloudflareDevProxy } from '@react-router/dev/vite/cloudflare';
import { reactRouter } from '@react-router/dev/vite';
import { defineConfig } from 'vite';
import mdx from '@mdx-js/rollup';
const isStorybook = (process.argv[1] ?? '').split(/[\\/]/).includes('storybook');

export default defineConfig({
  // Storybook 11 copies Vite's public directory, but its output already lives inside it.
  publicDir: isStorybook ? false : undefined,
  build: { minify: true },
  ssr: {
    target: 'webworker',
    noExternal: true,
    resolve: {
      conditions: ['workerd', 'browser'],
    },
    optimizeDeps: {
      include: [
        'react',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
        'react-dom',
        'react-dom/server',
        'react-router',
        '@base-ui/react > use-sync-external-store/shim',
        '@base-ui/react > use-sync-external-store/shim/with-selector',
      ],
    },
  },
  plugins: [
    { enforce: 'pre', ...mdx({ exclude: /\.docs\.mdx$/ }) },
    cloudflareDevProxy({
      getLoadContext({ context }) {
        return { cloudflare: context.cloudflare };
      },
    }),
    !isStorybook && reactRouter(),
  ],
});
