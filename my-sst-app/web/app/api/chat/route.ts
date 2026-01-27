/*mport { streamText } from 'ai';
import { google } from '@ai-sdk/google';

export const runtime = 'edge';

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    const result = await streamText({
      // @ts-ignore
      model: google('gemini-3-flash-preview'),
      messages,
      system: 'You are a helpful business assistant for a CRM system.',
    });

    return result.toTextStreamResponse();
  } catch (error: any) {
    console.error('Chat API error:', error);
    return new Response(
      JSON.stringify({
        error: 'Failed to process chat request',
        details: error.message,
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}*/
/*
import { google } from '@ai-sdk/google';
import { generateText } from 'ai';

export async function POST(req: Request) {
  console.log('--- /api/chat called ---');

  const body = await req.json();
  console.log('Request body:', JSON.stringify(body, null, 2));

  console.log('GOOGLE_API_KEY exists:', !!process.env.GOOGLE_API_KEY);
  console.log('GOOGLE_API_KEY length:', process.env.GOOGLE_API_KEY?.length);

  let result;
  try {
    result = await generateText({
      model: google('gemini-3-flash-preview'),
      messages: [
        {
          role: 'user',
          content:
            'You are a professional CRM assistant. Answer concisely and professionally.',
        },
        ...body.messages,
      ],
    });
  } catch (err) {
    console.error('generateText ERROR:', err);
    return new Response(JSON.stringify({ error: 'generateText failed' }), {
      status: 500,
    });
  }

  console.log('AI result keys:', Object.keys(result));
  console.log('AI result:', result);
  console.log('AI outputText:', result.outputText);
  console.log('AI text:', (result as any).text);

  return new Response(
    JSON.stringify({
      text: result.outputText,
    }),
    {
      headers: { 'Content-Type': 'application/json' },
    }
  );
}
*/

import { google } from '@ai-sdk/google';
import { streamText } from 'ai';

export const runtime = 'edge';

export async function POST(req: Request) {
  console.log('--- [START] /api/chat called ---');

  try {
    const body = await req.json();
    const { messages } = body;

    console.log('1. Incoming messages:', JSON.stringify(messages, null, 2));

    // Проверка наличия ключа (выводим только первые символы для безопасности)
    const apiKey =
      process.env.GOOGLE_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    console.log(
      '2. API Key status:',
      apiKey ? `Exists (starts with: ${apiKey.substring(0, 4)}...)` : 'MISSING'
    );

    console.log('3. Initializing streamText with model: gemini-1.5-flash');

    const result = await streamText({
      model: google('gemini-1.5-flash'), // Если снова будет 404, попробуй поменять на 'gemini-3-flash-preview'
      messages: [
        {
          role: 'system',
          content:
            'You are a professional CRM assistant. Answer concisely and professionally in English.',
        },
        ...messages,
      ],
      // Добавляем колбэки для логирования событий стрима
      onFinish({ text, usage, finishReason }) {
        console.log('--- [STREAM FINISHED] ---');
        console.log('Final Text length:', text.length);
        console.log('Finish Reason:', finishReason);
        console.log('Tokens used:', usage);
      },
    });

    console.log(
      '4. Stream initialized successfully, returning toDataStreamResponse'
    );

    return result.toDataStreamResponse({
      // Дополнительные заголовки, если нужно отладить CORS или кэширование
      headers: {
        'x-ai-model': 'gemini-1.5-flash',
      },
    });
  } catch (error: any) {
    console.error('--- [CRITICAL ERROR] ---');
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);

    // Пытаемся вытащить детали ошибки от Google (если они есть)
    if (error.data) {
      console.error(
        'Error data from provider:',
        JSON.stringify(error.data, null, 2)
      );
    }

    return new Response(
      JSON.stringify({
        error: 'Internal Server Error',
        details: error.message,
        type: error.name,
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}
