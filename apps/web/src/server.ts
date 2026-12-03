import { setupI18n } from '@lingui/core';
import {
  createStartHandler,
  defaultStreamHandler,
  requestHandler,
} from '@tanstack/react-start/server';
import { loadMessages } from './lib/lingui/i18n';
import { getLocaleFromRequest } from './lib/lingui/i18n-server';
import { createRouter } from './router';

const loadedMessages = new Map<
  string,
  Awaited<ReturnType<typeof loadMessages>>
>();

// Build the start handler ONCE, when the server boots. Creating it inside the
// request callback (as the template used to) allocates a new handler, and its
// router/stream plumbing, on every request, and under load those were never
// released: ~0.13 MiB per page view.
const startHandler = createStartHandler({
  // Runs once per request. It must stay synchronous, so the catalog for the
  // request's locale is loaded (memoized) in the wrapper below first.
  createRouter: () => {
    const locale = getLocaleFromRequest();
    const i18n = setupI18n({ locale, messages: {} });
    i18n.loadAndActivate({
      locale,
      messages: loadedMessages.get(locale) ?? {},
    });
    return createRouter({ i18n });
  },
})(defaultStreamHandler);

export default requestHandler(async (ctx) => {
  const locale = getLocaleFromRequest();
  if (!loadedMessages.has(locale)) {
    loadedMessages.set(locale, await loadMessages(locale));
  }
  return startHandler(ctx);
});
