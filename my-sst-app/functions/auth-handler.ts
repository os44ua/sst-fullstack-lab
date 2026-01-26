import { auth } from './auth';

export const handler = async (event: any) => {
  console.log('Full Event:', JSON.stringify(event));
  try {
    // 1. Собираем правильный URL для Better-Auth из данных Lambda
    const protocol = event.headers['x-forwarded-proto'] || 'https';
    const host = event.headers['host'];
    const url = `${protocol}://${host}${event.rawPath}${
      event.rawQueryString ? '?' + event.rawQueryString : ''
    }`;

    // 2. Создаем стандартный Web Request, который Better-Auth обожает
    const request = new Request(url, {
      method: event.requestContext.http.method,
      headers: new Headers(event.headers as any),
      body: event.body
        ? event.isBase64Encoded
          ? Buffer.from(event.body, 'base64')
          : event.body
        : undefined,
    });

    // 3. Отдаем запрос Better-Auth и получаем стандартный Response
    const response = await auth.handler(request);

    // 4. Превращаем Web Response обратно в формат, понятный AWS Lambda
    return {
      statusCode: response.status,
      headers: {
        ...Object.fromEntries(response.headers.entries()),
        'Access-Control-Allow-Origin': 'https://sst-fullstack-lab.vercel.app',
        'Access-Control-Allow-Credentials': 'true',
        'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      },
      body: await response.text(),
    };
  } catch (error) {
    console.error('AUTH_ERROR:', error);
    return { statusCode: 500, body: JSON.stringify(error) };
  }
};
