import { JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageTransition from "@/components/PageTransition";
import StairTransition from "@/components/StairTransition";
import { AudioProvider } from "@/components/AudioContext";
import { Suspense } from "react";
import dynamic from 'next/dynamic'

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800"],
  variable: "--font-jetbrainsMono",
});

// The wave is fixed to the bottom of the screen, so it needs no placeholder space
const VoiceWave = dynamic(() => import("@/components/VoiceWave"), {
  ssr: false,
  loading: () => null
})

export const metadata = {
  title: "Tingyu Zhang | Neural Motion",
  description: "Portfolio of Tingyu (Robert) Zhang, founding cloud architect at Neural Motion.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={jetbrainsMono.variable}>
        <AudioProvider>
          <div className="relative min-h-screen flex flex-col">
            <Suspense>
              <Header />
            </Suspense>
            <Suspense fallback={null}>
              <main className="flex-1 relative z-10">
                <PageTransition>
                  <StairTransition />
                  {children}
                </PageTransition>
              </main>
            </Suspense>
            <Footer />
            <Suspense fallback={null}>
              <VoiceWave />
            </Suspense>
          </div>
        </AudioProvider>
      </body>
    </html>
  );
}
