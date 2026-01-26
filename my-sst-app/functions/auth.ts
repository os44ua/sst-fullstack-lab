import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { db } from './db/index';
import * as schema from './db/schema';

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: schema,
  }),

  secret:
    process.env.BETTER_AUTH_SECRET ||
    'LAB_STAGE_SECRET_KEY_FOR_OLGA_2026_PROJECT',

  baseURL: 'https://7bscux9m8a.execute-api.us-east-1.amazonaws.com/api/auth',

  trustedOrigins: [
    'https://sst-fullstack-lab.vercel.app',
    'http://localhost:3000',
  ],

  socialProviders: {
    github: {
      clientId: 'Ov23liSMRCYk5fM4fCnn',
      clientSecret: 'd0a77a425d17a11a359b5061b71a672528cc9f37',
    },
  },
});
