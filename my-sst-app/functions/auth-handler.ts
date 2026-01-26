import { auth } from './auth';

export const handler = async (event: any) => {
  // Определяем, откуда пришел запрос (Vercel или localhost)
  const origin = event.headers.origin || 'https://sst-fullstack-lab.vercel.app';

  // Обработка Preflight запроса (OPTIONS) - РЕШАЕТ ТВОЮ ОШИБКУ CORS
  if (event.requestContext.http.method === 'OPTIONS') {
    return {
      statusCode: 204,
      headers: {
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Credentials': 'true',
        'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
        'Access-Control-Allow-Headers':
          'Content-Type, Authorization, x-requested-with',
      },
      body: '',
    };
  }

  try {
    const protocol = event.headers['x-forwarded-proto'] || 'https';
    const host = event.headers['host'];
    const url = `${protocol}://${host}${event.rawPath}${
      event.rawQueryString ? '?' + event.rawQueryString : ''
    }`;

    const request = new Request(url, {
      method: event.requestContext.http.method,
      headers: new Headers(event.headers as any),
      body: event.body
        ? event.isBase64Encoded
          ? Buffer.from(event.body, 'base64')
          : event.body
        : undefined,
    });

    const response = await auth.handler(request);
    const responseHeaders = Object.fromEntries(response.headers.entries());

    // Возвращаем ответ в AWS, добавляя CORS заголовки вручную
    return {
      statusCode: response.status,
      headers: {
        ...responseHeaders,
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Credentials': 'true',
      },
      body: await response.text(),
    };
  } catch (error) {
    console.error('AUTH_ERROR:', error);
    return {
      statusCode: 500,
      headers: { 'Access-Control-Allow-Origin': origin },
      body: JSON.stringify({ message: 'Internal Error' }),
    };
  }
};
