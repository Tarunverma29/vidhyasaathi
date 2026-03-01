import './globals.css';
import Sidebar from '@/components/Sidebar';

export const metadata = {
  title: 'VidyaSaathi — AI-Powered Learning Companion',
  description: 'Your personal AI tutor that speaks your language. Snap textbook pages, get step-by-step explanations in 10+ Indian languages, study smarter with spaced repetition, and ace your exams.',
  keywords: 'AI tutor, Indian languages, education, learning, study planner, Gemini AI, multilingual',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#0a0a12" />
      </head>
      <body>
        <div className="app-container">
          <Sidebar />
          <main className="main-content">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
