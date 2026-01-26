import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { db } from './db/index';
import * as schema from './db/schema';

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: schema,
  }),
  secret: 'VERY_SECRET_STRING_HERE',
  trustedOrigins: [
    'https://sst-fullstack-lab.vercel.app',
    'http://localhost:3000',
  ],
  emailAndPassword: {
    enabled: true,
  },
});
