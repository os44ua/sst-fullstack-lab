import { google } from '@ai-sdk/google';
import { streamText } from 'ai';
// @ts-ignore
import { Resource } from 'sst/resource';

export const handler = async (event: any) => {
  const { messages } = JSON.parse(event.body);

  const result = await streamText({
    // @ts-ignore
    model: google('gemini-3-flash-preview'),
    // @ts-ignore
    apiKey: Resource.GeminiApiKey.value,
    system:
      'You are a professional CRM assistant. Help the user manage their customers efficiently. Keep your responses concise and professional.',
    messages,
  });

  return result.toTextStreamResponse();
};
