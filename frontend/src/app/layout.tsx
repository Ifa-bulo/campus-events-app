import type { Metadata } from 'next';

import Navbar from '@/components/Navbar';
import './globals.css';

export const metadata: Metadata = {
  title: 'Campus Events | Discover campus life',
  description: 'Discover what is happening on campus.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Navbar />

        <main>{children}</main>

        <footer className="footer">
          <div className="footer-brand">✦ CampusEvents</div>
          <span>Campus events, all in one place.</span>
        </footer>
      </body>
    </html>
  );
}