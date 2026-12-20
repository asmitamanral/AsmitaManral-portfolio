import { useEffect, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';

type ActiveView = 'portfolio' | 'game';

export default function App() {
  const [view, setView] = useState<ActiveView>('portfolio');
  const portfolioRef = useRef<HTMLIFrameElement | null>(null);

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin) return;
      const data = event.data;
      if (!data || typeof data !== 'object') return;
      if (data.type === 'OPEN_GARDEN') {
        setView('game');
        try {
          portfolioRef.current?.contentWindow?.postMessage(
            { type: 'PORTFOLIO_PAUSE_AUDIO' },
            window.location.origin
          );
        } catch {
          // Ignore cross-frame messaging issues
        }
      } else if (data.type === 'OPEN_PORTFOLIO') {
        setView('portfolio');
      }
    }
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const handleReturnToPortfolio = () => {
    setView('portfolio');
    // Wait a tick for visibility and gently resume Swan Lake music & ambient canvas.
    window.setTimeout(() => {
      try {
        portfolioRef.current?.contentWindow?.postMessage(
          { type: 'PORTFOLIO_RESUME_AUDIO' },
          window.location.origin
        );
      } catch {
        // Ignore cross-frame messaging issues
      }
    }, 120);
  };

  return (
    <main className="relative w-full h-full overflow-hidden bg-[#100b26]">
      {/* Portfolio view stays mounted so scroll position, wishes, and themes persist seamlessly */}
      <iframe
        ref={portfolioRef}
        src="/portfolio.html"
        title="Asmita Manral — Portfolio"
        className={`absolute inset-0 w-full h-full border-0 block ${
          view === 'portfolio'
            ? 'opacity-100 pointer-events-auto visible z-10'
            : 'opacity-0 pointer-events-none invisible z-0'
        }`}
        allow="autoplay; fullscreen; clipboard-write"
      />

      {/* Full-screen 3D Midnight Swan Garden game mounted only when playing so WebGL uses zero idle GPU */}
      {view === 'game' && (
        <div className="absolute inset-0 z-20 bg-[#060916]">
          <iframe
            src="/garden-enhanced.html"
            title="Midnight Swan Garden — Asmita Manral"
            className="w-full h-full border-0 block"
            allow="autoplay; fullscreen"
          />
          <button
            type="button"
            onClick={handleReturnToPortfolio}
            className="washi-btn fixed left-3 bottom-3 sm:left-4 sm:bottom-4 z-30 !shadow-[0_10px_28px_rgba(16,11,38,0.38)]"
            aria-label="Return to portfolio"
          >
            <ArrowLeft className="w-4 h-4 text-[#8a66c9]" />
            <span>Back to portfolio</span>
          </button>
        </div>
      )}
    </main>
  );
}
