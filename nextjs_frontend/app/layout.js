import "./globals.css";
import { AuthProvider } from '../contexts/AuthContext';
import { ThemeProvider } from '../contexts/ThemeContext';
import { ToastProvider } from '../contexts/ToastContext';
import UniversalNavbar from '../components/UniversalNavbar';
import ClientThemeScript from '../components/ClientThemeScript';

export const metadata = {
  title: "SUQCD Quality Control",
  description: "Quality Control Dashboard for 7up Beverage Production",
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full">
      <head>
        <ClientThemeScript />
      </head>
      <body className="h-full bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors duration-300">
        <ThemeProvider>
          <AuthProvider>
            <ToastProvider>
              <UniversalNavbar />
              <main className="h-full">
                {children}
              </main>
            </ToastProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
