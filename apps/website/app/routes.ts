import { type RouteConfig, route, index, layout } from '@react-router/dev/routes';

export default [
  layout('./layouts/main.tsx', [
    index('./routes/home.tsx'),
    route('/design-system', './routes/design-system.tsx'),
    route('/design-system/studies', './routes/design-studies.tsx'),
    route('/good-things', './routes/good-things.tsx'),
    route('/music', './music/route.tsx'),
    route('/contact', './routes/contact.tsx'),
    route('/press-kit', './routes/press-kit.tsx'),
    route('/press-kit/portrait-tuner', './routes/portrait-tuner.tsx'),
    route('/thoughts/tap-to-play', './routes/thoughts/tap-to-play.tsx'),
    route('/thoughts', './routes/thoughts.tsx'),
    route(
      '/thoughts/hot-swapping-our-rails-front-end-in-secret',
      './routes/thoughts/hot-swapping-our-rails-front-end-in-secret/index.tsx',
    ),
    route(
      '/thoughts/hot-swapping-our-rails-front-end-in-secret/transcript',
      './routes/thoughts/hot-swapping-our-rails-front-end-in-secret/transcript.tsx',
    ),

    route(
      '/thoughts/living-style-guide-driven-development',
      './routes/thoughts/living-style-guide-driven-development/index.tsx',
    ),
    route(
      '/thoughts/living-style-guide-driven-development/transcript',
      './routes/thoughts/living-style-guide-driven-development/transcript.tsx',
    ),
  ]),
  route('/sitemap.xml', './routes/sitemap.ts'),
  route('/good-things/overview', './routes/good-things-review.tsx'),
  route(
    '/thoughts/hot-swapping-our-rails-front-end-in-secret/slides',
    './routes/thoughts/hot-swapping-our-rails-front-end-in-secret/slides.tsx',
  ),
  route(
    '/thoughts/living-style-guide-driven-development/slides',
    './routes/thoughts/living-style-guide-driven-development/slides.tsx',
  ),
] satisfies RouteConfig;
