import { createAuthClient } from 'better-auth/react';

export const authClient = createAuthClient({
  // baseURL — это адрес твоего бэкенда.
  // На Vercel он возьмется из настроек, а локально — из SST.
  baseURL: process.env.NEXT_PUBLIC_API_URL,
});
