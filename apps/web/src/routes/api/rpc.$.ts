import '@/polyfill';

import { RPCHandler } from '@orpc/server/fetch';
import { createFileRoute } from '@tanstack/react-router';
import { refuseLargeBody } from '@/lib/orpc/body-limit';
import { createContext } from '@/lib/orpc/context';
import router from '@/lib/orpc/router';

const handler = new RPCHandler(router);

async function handle({ request }: { request: Request }) {
  const refused = refuseLargeBody(request);
  if (refused) {
    return refused;
  }
  const context = await createContext({ request });

  const { response } = await handler.handle(request, {
    prefix: '/api/rpc',
    context,
  });

  return response ?? new Response('Not Found', { status: 404 });
}

export const Route = createFileRoute('/api/rpc/$')({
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
