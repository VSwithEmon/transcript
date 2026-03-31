import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

// Load Inter font — clean and readable
const inter = Inter({ subsets: ['latin'] });

// Page metadata shown in browser tab and search engines
export const metadata: Metadata = {
  title: 'TranscriptAI — YouTube Transcript & Summarizer',
  description: 'Fetch YouTube transcripts and generate AI-powered summaries instantly.',
};

// RootLayout wraps every page in the app
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${inter.className} bg-[#0f0f0f] text-gray-100 min-h-screen antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
