import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Elements Video Studio',
  description: 'Generate cinematic videos from text or image prompts.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
