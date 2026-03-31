// TranscriptBox — Displays the full fetched transcript in a scrollable container

interface Props {
  transcript: string;
}

export default function TranscriptBox({ transcript }: Props) {
  // Count words for the info badge
  const wordCount = transcript.trim().split(/\s+/).length.toLocaleString();

  return (
    <div className="bg-[#1a1a1a] border border-gray-700 rounded-lg overflow-hidden">
      {/* Header bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-700/80">
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          Transcript
        </h2>
        <span className="text-xs text-gray-500 bg-[#111] px-2 py-1 rounded">
          {wordCount} words
        </span>
      </div>

      {/* Scrollable transcript body — max height keeps it compact on the page */}
      <div className="max-h-72 overflow-y-auto px-4 py-4">
        <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">
          {transcript}
        </p>
      </div>
    </div>
  );
}
