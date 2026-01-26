import { createAuthClient } from 'better-auth/react';

export const authClient = createAuthClient({
  // Добавляем проверку: если мы в браузере — используем относительный путь,
  // если на сервере — полный URL из переменной окружения
  baseURL:
    typeof window !== 'undefined'
      ? ''
      : process.env.BETTER_AUTH_URL || 'https://sst-fullstack-lab.vercel.app',
  fetchOptions: {
    credentials: 'include',
  },
});
