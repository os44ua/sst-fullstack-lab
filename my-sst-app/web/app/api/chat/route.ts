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
import { generateText } from 'ai';

export async function POST(req: Request) {
  const { messages } = await req.json();

  const result = await generateText({
    model: google('gemini-3-flash-preview'),
    messages: [
      {
        role: 'user',
        content:
          'You are a professional CRM assistant. Answer concisely and professionally.',
      },
      ...messages,
    ],
  });

  //  вручную извлекаем текст из Gemini 3
  const text =
    result.responseMessages?.[0]?.content
      ?.map((part: any) => {
        if (typeof part === 'string') return part;
        if (part.text) return part.text;
        if (part.outputText) return part.outputText;
        if (part.type === 'output_text' && part.text) return part.text;
        return '';
      })
      .join('')
      .trim() ?? '';

  console.log('FINAL TEXT:', text);
  console.log(
    'RAW CONTENT:',
    JSON.stringify(result.responseMessages?.[0]?.content, null, 2)
  );

  return new Response(JSON.stringify({ text }), {
    headers: { 'Content-Type': 'application/json' },
  });
}
