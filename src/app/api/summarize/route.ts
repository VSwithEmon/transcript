// API Route: POST /api/summarize
// Accepts a transcript and a length ('short' | 'medium' | 'long'),
// sends it to the Claude API, and returns a generated summary.
// The ANTHROPIC_API_KEY is never exposed to the browser — it lives only here on the server.

import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

type SummaryLength = 'short' | 'medium' | 'long';

// System-level instruction — tells Claude to behave as a summarizer
const SYSTEM_PROMPT =
  'You are an expert summarizer. Your job is to read video transcripts and produce clear, accurate, well-written summaries. Write in plain prose — no bullet points unless specifically asked. Do not include phrases like "In this video" or "The speaker says".';

// User-facing prompt for each summary length
const USER_PROMPTS: Record<SummaryLength, string> = {
  short:
    'Write a concise 3–5 sentence summary of the following transcript. Capture the core topic and the single most important takeaway.',
  medium:
    'Write a multi-paragraph summary of the following transcript. Cover the main topics, key arguments, and any important conclusions. Aim for clarity and good organisation.',
  long:
    'Write a detailed, comprehensive summary of the following transcript. Break it into sections by major topic. Cover all significant points, supporting examples, and conclusions. Be thorough yet readable.',
};

// Max tokens to allow in the response — scales with desired length
const MAX_TOKENS: Record<SummaryLength, number> = {
  short: 300,
  medium: 700,
  long: 1500,
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { transcript, length } = body as { transcript: string; length: SummaryLength };

    // Validate inputs
    if (!transcript || typeof transcript !== 'string') {
      return NextResponse.json({ error: 'No transcript provided.' }, { status: 400 });
    }

    if (!length || !USER_PROMPTS[length]) {
      return NextResponse.json(
        { error: 'Invalid summary length. Choose "short", "medium", or "long".' },
        { status: 400 }
      );
    }

    // Make sure the API key is configured
    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json(
        {
          error:
            'Anthropic API key is not configured. Please add ANTHROPIC_API_KEY to your .env.local file and restart the server.',
        },
        { status: 500 }
      );
    }

    // Initialise the Anthropic client — it automatically reads ANTHROPIC_API_KEY from the environment
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

    // Call Claude
    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',         // Latest Claude Sonnet model
      max_tokens: MAX_TOKENS[length],
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `${USER_PROMPTS[length]}\n\nTranscript:\n${transcript}`,
        },
      ],
    });

    // Extract the text content from Claude's response
    const summary = message.content
      .filter((block) => block.type === 'text')
      .map((block) => (block as { type: 'text'; text: string }).text)
      .join('');

    if (!summary) {
      return NextResponse.json(
        { error: 'Claude returned an empty response. Please try again.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ summary });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);

    // Friendly messages for common API errors
    if (message.includes('401') || message.includes('invalid_api_key')) {
      return NextResponse.json(
        { error: 'Invalid Anthropic API key. Please check your .env.local file.' },
        { status: 500 }
      );
    }

    if (message.includes('429') || message.includes('rate_limit')) {
      return NextResponse.json(
        { error: 'API rate limit reached. Please wait a moment and try again.' },
        { status: 500 }
      );
    }

    console.error('[/api/summarize] Unexpected error:', message);
    return NextResponse.json(
      { error: 'Failed to generate summary. Please try again.' },
      { status: 500 }
    );
  }
}
