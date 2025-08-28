'use client';

import Script from 'next/script';

export default function ClientThemeScript() {
  const themeScript = `
    (function() {
      const savedTheme = localStorage.getItem('theme') || 'system';
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const shouldUseDark = savedTheme === 'dark' || (savedTheme === 'system' && prefersDark);
      document.documentElement.classList.toggle('dark', shouldUseDark);
    })();
  `;

  return (
    <Script
      id="theme-script"
      strategy="beforeInteractive"
      dangerouslySetInnerHTML={{
        __html: themeScript,
      }}
    />
  );
}