import { Analytics } from "@vercel/analytics/next";
import Navbar from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { RevealObserver } from "@/components/site/RevealObserver";
import { PageTracker } from "@/components/site/PageTracker";
import { CommandPalette } from "@/components/search/CommandPalette";
import { AIAssistant } from "@/components/assistant/AIAssistant";
import { getSettings } from "@/lib/data/public";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:bg-acid focus:px-4 focus:py-2 focus:text-acid-ink"
      >
        Lewati ke konten
      </a>
      <Navbar />
      <main id="main">{children}</main>
      <Footer settings={settings} />
      <AIAssistant />
      <CommandPalette />
      <RevealObserver />
      <PageTracker />
      <Analytics />
    </>
  );
}
