import { google } from '@ai-sdk/google';

/**
 * Single source of truth for AI in this app.
 * All features use Gemini via the Vercel AI SDK, streaming enabled.
 *
 * Reads GOOGLE_GENERATIVE_AI_API_KEY from the environment (server-only).
 */
export const GEMINI_MODEL_ID = 'gemini-2.5-flash' as const;

export const geminiModel = google(GEMINI_MODEL_ID);
