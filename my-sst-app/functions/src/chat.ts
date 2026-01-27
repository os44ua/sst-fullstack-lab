import { google } from '@ai-sdk/google';
import { generateText } from 'ai';
// @ts-ignore
import { Resource } from 'sst/resource';

export const handler = async (event: any) => {
  const { messages } = JSON.parse(event.body);

  const result = await generateText({
    model: google('models/gemini-3-flash-preview'),
    // @ts-ignore
    apiKey: Resource.GeminiApiKey.value,
    system:
      'You are a professional CRM assistant. Help the user manage their customers efficiently. Keep your responses concise and professional.',
    messages,
  });

  return {
    statusCode: 200,
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      text: result.text,
    }),
  };
};
