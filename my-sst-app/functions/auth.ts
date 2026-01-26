import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { db } from './db/index';
import * as schema from './db/schema';

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: schema,
  }),
  secret: process.env.BETTER_AUTH_SECRET || 'VERY_SECRET_STRING_HERE',
  trustedOrigins: [
    'https://sst-fullstack-lab.vercel.app',
    'http://localhost:3000',
  ],
  advanced: {
    cookiePrefix: 'better-auth',
    useSecureCookies: true, // Обязательно для https (Vercel/AWS)
    skipStateCookieCheck: true,
  },
  socialProviders: {
    github: {
      clientId: process.env.GITHUB_CLIENT_ID || '',
      clientSecret: process.env.GITHUB_CLIENT_SECRET || '',
      // ДОБАВЬ СЮДА:
      mapUser: (user) => ({ ...user }),
      disableStateCheck: true, // В некоторых версиях параметр называется так
      // Или попробуй официальный вариант из документации внутри github:
      account: {
        skipStateCookieCheck: true,
      },
    },
  },
  emailAndPassword: {
    enabled: true,
  },
});
