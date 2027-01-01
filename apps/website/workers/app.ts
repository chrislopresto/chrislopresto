import { createRequestHandler, type ServerBuild } from 'react-router';
import { runSession } from 'session-context';

import { getLoadContext } from './context';
// @ts-expect-error This file won’t exist if it hasn’t yet been built
import * as build from '../build/server';

const requestHandler = createRequestHandler(build as unknown as ServerBuild);

export default {
  async fetch(request, env, ctx) {
    return runSession(async () => {
      try {
        const loadContext = getLoadContext({
          request,
          context: {
            cloudflare: {
              ctx: {
                waitUntil: ctx.waitUntil.bind(ctx),
                passThroughOnException: ctx.passThroughOnException.bind(ctx),
              },
              cf: request.cf as never,
              caches,
              env,
            },
          },
        });
        const response = await requestHandler(request, loadContext);
        // Workers Builds preview URLs remain publicly shareable, but only the
        // canonical production host should appear in search results.
        if (new URL(request.url).hostname !== 'chrislopresto.com') {
          const headers = new Headers(response.headers);
          headers.set('X-Robots-Tag', 'noindex');
          return new Response(response.body, {
            status: response.status,
            statusText: response.statusText,
            headers,
          });
        }
        return response;
      } catch (error) {
        console.log(error);
        return new Response('An unexpected error occurred', { status: 500 });
      }
    });
  },
} satisfies ExportedHandler<Env>;
