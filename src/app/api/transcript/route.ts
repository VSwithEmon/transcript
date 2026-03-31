// API Route: POST /api/transcript
// Accepts a YouTube URL, extracts the video ID, fetches captions, and returns the full transcript text.
// This runs on the server — the user never calls YouTube directly from the browser.

import { NextRequest, NextResponse } from 'next/server';
import { YoutubeTranscript } from 'youtube-transcript';

/**
 * Extracts the YouTube video ID from several common URL formats:
 *   - https://www.youtube.com/watch?v=VIDEO_ID
 *   - https://youtu.be/VIDEO_ID
 *   - https://www.youtube.com/shorts/VIDEO_ID
 *
 * Returns null if the URL is not a recognised YouTube format.
 */
function extractVideoId(url: string): string | null {
  try {
    const parsed = new URL(url.trim());

    // Standard watch URL: youtube.com/watch?v=...
    if (parsed.hostname.includes('youtube.com')) {
      // Handle /watch?v=
      const v = parsed.searchParams.get('v');
      if (v) return v;

      // Handle /shorts/VIDEO_ID
      const shortMatch = parsed.pathname.match(/^\/shorts\/([a-zA-Z0-9_-]+)/);
      if (shortMatch) return shortMatch[1];
    }

    // Short URL: youtu.be/VIDEO_ID
    if (parsed.hostname === 'youtu.be') {
      const id = parsed.pathname.slice(1).split('?')[0];
      if (id) return id;
    }

    return null;
  } catch {
    // URL parsing failed — not a valid URL at all
    return null;
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url } = body;

    // Validate that a URL was provided
    if (!url || typeof url !== 'string') {
      return NextResponse.json({ error: 'No URL provided.' }, { status: 400 });
    }

    // Try to parse the video ID from the URL
    const videoId = extractVideoId(url);

    if (!videoId) {
      return NextResponse.json(
        {
          error:
            'Invalid YouTube URL. Supported formats: youtube.com/watch?v=..., youtu.be/..., or youtube.com/shorts/...',
        },
        { status: 400 }
      );
    }

    // Fetch transcript segments from YouTube's caption data
    const segments = await YoutubeTranscript.fetchTranscript(videoId);

    if (!segments || segments.length === 0) {
      return NextResponse.json(
        {
          error:
            'No transcript found for this video. The video may not have captions enabled.',
        },
        { status: 404 }
      );
    }

    // Join all caption segments into one readable string
    const transcript = segments
      .map((seg) => seg.text.trim())
      .filter(Boolean)
      .join(' ');

    return NextResponse.json({ transcript });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);

    // youtube-transcript throws a descriptive error when no transcript exists
    if (
      message.includes('Could not get transcripts') ||
      message.includes('Transcript is disabled') ||
      message.includes('No transcripts')
    ) {
      return NextResponse.json(
        { error: 'This video does not have transcripts available. Try a different video.' },
        { status: 404 }
      );
    }

    console.error('[/api/transcript] Unexpected error:', message);
    return NextResponse.json(
      { error: 'Failed to fetch transcript. Please check the URL and try again.' },
      { status: 500 }
    );
  }
}
