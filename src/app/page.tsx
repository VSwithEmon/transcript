'use client'; // This page uses React state, so it must run on the client

import { useState } from 'react';
import TranscriptBox from '@/components/TranscriptBox';
import SummaryBox from '@/components/SummaryBox';
import LoadingSpinner from '@/components/LoadingSpinner';

// The three summary lengths the user can choose from
type SummaryLength = 'short' | 'medium' | 'long';

export default function Home() {
  // --- State ---
  const [url, setUrl] = useState('');                           // The YouTube URL the user typed
  const [transcript, setTranscript] = useState('');             // The full transcript text
  const [summary, setSummary] = useState('');                   // The generated summary text
  const [summaryLength, setSummaryLength] = useState<SummaryLength | null>(null); // Which length was last requested
  const [transcriptLoading, setTranscriptLoading] = useState(false);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [transcriptError, setTranscriptError] = useState('');
  const [summaryError, setSummaryError] = useState('');

  // --- Fetch transcript from the backend ---
  const handleGetTranscript = async () => {
    if (!url.trim()) {
      setTranscriptError('Please enter a YouTube URL.');
      return;
    }

    // Reset previous results
    setTranscriptLoading(true);
    setTranscriptError('');
    setTranscript('');
    setSummary('');
    setSummaryLength(null);

    try {
      const response = await fetch('/api/transcript', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });

      const data = await response.json();

      if (!response.ok) {
        setTranscriptError(data.error || 'Failed to fetch transcript.');
      } else {
        setTranscript(data.transcript);
      }
    } catch {
      setTranscriptError('Network error. Please check your connection and try again.');
    } finally {
      setTranscriptLoading(false);
    }
  };

  // --- Generate a summary of a given length ---
  const handleSummarize = async (length: SummaryLength) => {
    setSummaryLoading(true);
    setSummaryError('');
    setSummary('');
    setSummaryLength(length);

    try {
      const response = await fetch('/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript, length }),
      });

      const data = await response.json();

      if (!response.ok) {
        setSummaryError(data.error || 'Failed to generate summary.');
      } else {
        setSummary(data.summary);
      }
    } catch {
      setSummaryError('Network error. Please check your connection and try again.');
    } finally {
      setSummaryLoading(false);
    }
  };

  return (
    <main className="max-w-4xl mx-auto px-4 py-12">

      {/* ── Header ── */}
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold text-white mb-3 tracking-tight">
          Transcript<span className="text-blue-500">AI</span>
        </h1>
        <p className="text-gray-400 text-lg">
          Paste a YouTube URL to fetch its transcript and generate an AI-powered summary.
        </p>
      </div>

      {/* ── URL Input Bar ── */}
      <div className="flex gap-3 mb-4">
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          // Allow pressing Enter to submit
          onKeyDown={(e) => e.key === 'Enter' && !transcriptLoading && handleGetTranscript()}
          placeholder="https://www.youtube.com/watch?v=..."
          className="flex-1 bg-[#1a1a1a] border border-gray-700 rounded-lg px-4 py-3 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors text-sm"
        />
        <button
          onClick={handleGetTranscript}
          disabled={transcriptLoading}
          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold px-6 py-3 rounded-lg transition-colors flex items-center gap-2 whitespace-nowrap"
        >
          {transcriptLoading ? (
            <>
              <LoadingSpinner size="sm" />
              <span>Fetching…</span>
            </>
          ) : (
            'Get Transcript'
          )}
        </button>
      </div>

      {/* ── Transcript Error Message ── */}
      {transcriptError && (
        <div className="bg-red-900/30 border border-red-700/60 text-red-300 px-4 py-3 rounded-lg mb-6 text-sm">
          {transcriptError}
        </div>
      )}

      {/* ── Transcript + Summary Section (only shown after a transcript loads) ── */}
      {transcript && (
        <>
          {/* Transcript Display */}
          <TranscriptBox transcript={transcript} />

          {/* ── Summary Length Buttons ── */}
          <div className="mt-6 mb-2">
            <p className="text-gray-400 text-sm mb-3 font-medium">
              Generate a summary:
            </p>
            <div className="flex gap-3">
              {(['short', 'medium', 'long'] as SummaryLength[]).map((len) => {
                const isActive = summaryLength === len && summary;
                return (
                  <button
                    key={len}
                    onClick={() => handleSummarize(len)}
                    disabled={summaryLoading}
                    className={`flex-1 py-3 rounded-lg font-semibold capitalize transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed ${
                      isActive
                        ? 'bg-blue-600 text-white border border-blue-500'
                        : 'bg-[#1a1a1a] border border-gray-700 text-gray-300 hover:border-blue-500/70 hover:text-white'
                    }`}
                  >
                    {summaryLoading && summaryLength === len ? (
                      <span className="flex items-center justify-center gap-2">
                        <LoadingSpinner size="sm" />
                        Generating…
                      </span>
                    ) : (
                      len
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── Summary Error Message ── */}
          {summaryError && (
            <div className="bg-red-900/30 border border-red-700/60 text-red-300 px-4 py-3 rounded-lg mt-4 text-sm">
              {summaryError}
            </div>
          )}

          {/* ── Summary Output ── */}
          {summary && <SummaryBox summary={summary} length={summaryLength!} />}
        </>
      )}

      {/* ── Footer ── */}
      <p className="text-center text-gray-600 text-xs mt-16">
        TranscriptAI — Powered by Claude AI
      </p>
    </main>
  );
}
