import { auth } from './auth';

export const handler = async (event: any) => {
  console.log('=== AUTH HANDLER START ===');
  console.log('Method:', event.requestContext.http.method);
  console.log('Path:', event.rawPath);
  console.log('Query:', event.rawQueryString);
  console.log('Cookies:', event.headers.cookie);

  const origin =
    event.headers.origin ||
    event.headers.Origin ||
    'https://sst-fullstack-lab.vercel.app';

  // CORS Preflight
  if (event.requestContext.http.method === 'OPTIONS') {
    return {
      statusCode: 204,
      headers: {
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Credentials': 'true',
        'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
        'Access-Control-Allow-Headers':
          'Content-Type, Authorization, Cookie, Set-Cookie',
      },
      body: '',
    };
  }

  try {
    const protocol = event.headers['x-forwarded-proto'] || 'https';
    const host = event.headers.host || event.headers.Host;
    const url = `${protocol}://${host}${event.rawPath}${
      event.rawQueryString ? '?' + event.rawQueryString : ''
    }`;

    console.log('📍 URL:', url);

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

    console.log('✅ Status:', response.status);
    console.log('Set-Cookie headers:', responseHeaders['set-cookie']);

    const body = await response.text();

    return {
      statusCode: response.status,
      headers: {
        ...responseHeaders,
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Credentials': 'true',
      },
      body: body,
    };
  } catch (error: any) {
    console.error('❌ ERROR:', error);
    return {
      statusCode: 500,
      headers: {
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Credentials': 'true',
      },
      body: JSON.stringify({
        message: 'Internal Error',
        error: error.message,
      }),
    };
  }
};
