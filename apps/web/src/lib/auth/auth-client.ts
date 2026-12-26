import { createAuthClient } from 'better-auth/react';
import { env } from '../../env/client';
import { resolveAuthBaseURL } from './auth-base-url';

const authClient = createAuthClient({
  baseURL: resolveAuthBaseURL(
    typeof window === 'undefined' ? undefined : window.location.origin,
    env.VITE_BETTER_AUTH_URL
  ),
});

export default authClient;
