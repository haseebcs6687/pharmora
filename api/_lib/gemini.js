import { HttpError } from './http.js';

const DEFAULT_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.8-flash'];
const TIMEOUT_MS = 8_000;

/** Asks Gemini for JSON that matches `schema`. Tries the next model if one fails. */
export async function generateJson({ system, user, schema }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new HttpError(503, 'AI is not configured on this server.');

  const models = process.env.GEMINI_MODEL ? [process.env.GEMINI_MODEL] : DEFAULT_MODELS;
  for (const model of models) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: 'POST',
          // The key goes in a header so that it never shows up in a logged URL.
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: system }] },
            contents: [{ role: 'user', parts: [{ text: user }] }],
            generationConfig: {
              temperature: 0,
              responseMimeType: 'application/json',
              responseSchema: schema,
            },
          }),
          signal: AbortSignal.timeout(TIMEOUT_MS),
        },
      );
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      const parts = data?.candidates?.[0]?.content?.parts || [];
      return JSON.parse(parts.map((part) => part.text || '').join(''));
    } catch (error) {
      console.error(`Gemini model ${model} failed: ${error.message}`);
    }
  }
  throw new HttpError(502, 'The AI service is not available right now.');
}
