import Navbar from "../Components/Navbar";
import "./globals.css";

import { AuthContextProvider } from "../app/context/AuthContext";
import { DarkModeProvider } from "./DarkModeContext";

import Script from "next/script";

export const metadata = {
  title: "BiteBox",
  description: "Explore recipes, share your own dishes and cook with the BiteBox community.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Script id="dark-mode-script" strategy="beforeInteractive">
          {`
          (function() {
            try {
              const savedMode = localStorage.getItem('darkMode');
              const darkMode = savedMode ? savedMode === 'true' : window.matchMedia('(prefers-color-scheme: dark)').matches;
              if (darkMode) {
                document.documentElement.classList.add('dark');
              }
            } catch (e) {}
          })();
        `}
        </Script>
        <AuthContextProvider>
          <DarkModeProvider>
            <div className="relative min-h-screen">
              <Navbar />
              {children}
            </div>
          </DarkModeProvider>
        </AuthContextProvider>
      </body>
    </html>
  );
}
