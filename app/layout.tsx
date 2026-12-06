tsx
import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'K-Snap Finder | K-Drama & K-Pop Item Search',
  description: 'Find K-Drama outfits, lip tints & snacks from any screenshot.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
