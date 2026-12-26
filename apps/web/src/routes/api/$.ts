import '@/polyfill';

import { SmartCoercionPlugin } from '@orpc/json-schema';
import { OpenAPIHandler } from '@orpc/openapi/fetch';
import { OpenAPIReferencePlugin } from '@orpc/openapi/plugins';
import { onError } from '@orpc/server';
import { ZodToJsonSchemaConverter } from '@orpc/zod/zod4';
import { createFileRoute } from '@tanstack/react-router';
import { createContext } from '@/lib/orpc/context';
import router from '@/lib/orpc/router';

// The API description (/api/spec.json) and its docs page (/api) map every
// endpoint, so they are served in development only. In production those
// paths fall through to the router like any other unknown path (404).
const docsPlugins =
  process.env.NODE_ENV === 'production'
    ? []
    : [
        new OpenAPIReferencePlugin({
          schemaConverters: [new ZodToJsonSchemaConverter()],
          specGenerateOptions: {
            info: {
              title: 'API',
              version: '1.0.0',
            },
            commonSchemas: {
              UndefinedError: { error: 'UndefinedError' },
            },
          },
        }),
      ];

const handler = new OpenAPIHandler(router, {
  interceptors: [
    onError((_error) => {
      // TODO: Add proper error handling
    }),
  ],
  plugins: [
    new SmartCoercionPlugin({
      schemaConverters: [new ZodToJsonSchemaConverter()],
    }),
    ...docsPlugins,
  ],
});

async function handle({ request }: { request: Request }) {
  const context = await createContext({ request });

  const { response } = await handler.handle(request, {
    prefix: '/api',
    context,
  });

  return response ?? new Response('Not Found', { status: 404 });
}

export const Route = createFileRoute('/api/$')({
  server: {
    handlers: {
      HEAD: handle,
      GET: handle,
      POST: handle,
      PUT: handle,
      PATCH: handle,
      DELETE: handle,
    },
  },
});
