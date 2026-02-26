import './globals.css';
import Script from 'next/script';
import type { ReactNode } from 'react';

export const metadata = {
  title: 'SUQCD React'
};

export const viewport = {
  width: 'device-width',
  initialScale: 1
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <head>
        <Script id="theme-init" strategy="beforeInteractive">
          {`(function() {
            try {
              const savedTheme = localStorage.getItem('theme') || 'system';
              const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
              const shouldUseDark = savedTheme === 'dark' || (savedTheme === 'system' && prefersDark);
              document.documentElement.classList.toggle('dark', shouldUseDark);
            } catch (e) {}
          })();`}
        </Script>
      </head>
      <body className="h-full bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors duration-300">
        <div
          id="globalApiStatus"
          className="fixed top-20 right-4 z-[9999] px-4 py-3 rounded-lg shadow-lg text-white hidden"
        >
          <div className="flex items-center gap-2">
            <span id="globalApiStatusText"></span>
            <button id="globalApiStatusClose" className="ml-2 text-white hover:text-gray-200">×</button>
          </div>
        </div>
        {children}
      </body>
    </html>
  );
}
