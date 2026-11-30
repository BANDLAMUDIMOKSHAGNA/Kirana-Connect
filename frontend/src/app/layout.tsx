import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { FloatingVoiceAssistant } from "../components/FloatingVoiceAssistant";
import { LanguageProvider } from "../context/LanguageContext";
import { AuthProvider } from "../context/AuthContext";
import { VoiceAssistantProvider } from "../context/VoiceAssistantContext";

export const metadata: Metadata = {
  title: "Kirana Connect | Local Neighbourhood Grocers Online",
  description: "Order groceries from your trusted local Kirana stores with multilingual voice ordering in Telugu, Hindi & English.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900 antialiased">
        <LanguageProvider>
          <AuthProvider>
            <VoiceAssistantProvider>
              <Navbar />
              <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6">
                {children}
              </main>
              <Footer />
              <FloatingVoiceAssistant />
            </VoiceAssistantProvider>
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
