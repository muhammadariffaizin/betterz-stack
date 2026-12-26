import { createServerOnlyFn } from '@tanstack/react-start';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { tanstackStartCookies } from 'better-auth/tanstack-start';
import { env } from '../../env/server';
import { db } from '../db';
import { generateUUID } from '../db/schema';
import { account, session, user, verification } from '../db/schema/auth';

const getAuthConfig = createServerOnlyFn(() => {
  return betterAuth({
    baseURL: env.BETTER_AUTH_URL || 'http://localhost:3000',
    database: drizzleAdapter(db, {
      provider: 'pg',
      schema: {
        user,
        session,
        account,
        verification,
      },
    }),

    // https://www.better-auth.com/docs/integrations/tanstack#usage-tips
    plugins: [tanstackStartCookies()],

    // https://www.better-auth.com/docs/concepts/session-management#session-caching
    // session: {
    //   cookieCache: {
    //     enabled: true,
    //     maxAge: 5 * 60, // 5 minutes
    //   },
    // },

    // https://www.better-auth.com/docs/concepts/oauth
    socialProviders: {
      // github: {
      //   clientId: env.GITHUB_CLIENT_ID,
      //   clientSecret: env.GITHUB_CLIENT_SECRET,
      // },
      // google: {
      //   clientId: env.GOOGLE_CLIENT_ID,
      //   clientSecret: env.GOOGLE_CLIENT_SECRET,
      // },
    },

    // https://www.better-auth.com/docs/authentication/email-password
    emailAndPassword: {
      enabled: true,
    },

    // Slows down password guessing and mass sign-ups. Always on (Better Auth
    // only enables it in production by default). Counted per client IP, in
    // memory: fine for a single app container. Use secondaryStorage (Redis)
    // once there is more than one.
    rateLimit: {
      enabled: true,
      window: 60,
      max: 100,
      customRules: {
        '/sign-in/email': { window: 60, max: 5 },
        '/sign-up/email': { window: 60 * 60, max: 5 },
        '/change-password': { window: 60, max: 5 },
      },
    },

    // An empty string is not a valid origin and makes Better Auth reject the
    // first request, so only list the origin when it is configured.
    trustedOrigins: env.CORS_ORIGIN ? [env.CORS_ORIGIN] : [],
    secret: env.BETTER_AUTH_SECRET,
    advanced: {
      database: {
        generateId: generateUUID,
      },
      // The app runs behind a reverse proxy, which passes the client address
      // in x-forwarded-for. The proxy must overwrite (not append to) client-
      // supplied values, or rate limits could be dodged by faking the header.
      ipAddress: {
        ipAddressHeaders: ['x-forwarded-for', 'x-real-ip'],
      },
    },
  });
});

export const auth = getAuthConfig();
