import type { Metadata } from 'next';
import './globals.css';
import { FocusgramAuthProvider, FocusgramAuthGuard } from '@/context/FocusgramAuthContext';

export const metadata: Metadata = {
  title: 'Simulation Arena By Code+ Academy — 3D STEM Virtual Laboratories',
  description: 'Interactive 3D educational simulation platform by Code+ Academy & Kapse Toppers Academy. Rigorous physics, cellular division, human reproductive biology, chemistry, and mathematics simulations for NEET, JEE, and university curricula.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="light" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function() {
              try {
                var saved = localStorage.getItem('theme') || localStorage.getItem('bio_explorer_theme');
                if (saved === 'dark') {
                  document.documentElement.classList.add('dark');
                  document.documentElement.classList.remove('light');
                } else {
                  document.documentElement.classList.add('light');
                  document.documentElement.classList.remove('dark');
                }
              } catch (e) {}
            })()`,
          }}
        />
      </head>
      <body className="min-h-screen bg-slate-50 text-slate-900 dark:bg-canvas-dark dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
        <FocusgramAuthProvider>
          <FocusgramAuthGuard>
            {children}
          </FocusgramAuthGuard>
        </FocusgramAuthProvider>
      </body>
    </html>
  );
}
