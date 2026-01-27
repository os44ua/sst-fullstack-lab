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

  return new Response(
    JSON.stringify({
      text: result.outputText,
    }),
    {
      headers: { 'Content-Type': 'application/json' },
    }
  );
}
