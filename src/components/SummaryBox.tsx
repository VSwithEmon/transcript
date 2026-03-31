// SummaryBox — Displays the AI-generated summary in a highlighted card

interface Props {
  summary: string;
  length: 'short' | 'medium' | 'long';
}

// Human-readable label for each length type
const LABELS: Record<string, string> = {
  short: 'Short Summary (3–5 sentences)',
  medium: 'Medium Summary',
  long: 'Detailed Summary',
};

export default function SummaryBox({ summary, length }: Props) {
  return (
    <div className="bg-[#1a1a1a] border border-blue-800/60 rounded-lg overflow-hidden mt-4">
      {/* Header bar — blue accent to distinguish from transcript */}
      <div className="px-4 py-3 border-b border-blue-800/40 bg-blue-950/20">
        <h2 className="text-xs font-semibold text-blue-400 uppercase tracking-wider">
          {LABELS[length]}
        </h2>
      </div>

      {/* Summary text */}
      <div className="px-4 py-5">
        <p className="text-gray-200 text-sm leading-relaxed whitespace-pre-wrap">
          {summary}
        </p>
      </div>
    </div>
  );
}
