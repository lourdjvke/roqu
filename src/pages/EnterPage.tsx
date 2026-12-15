import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { ROUTES } from '../routes/routes';
import { BrandMark } from '../components/BrandMark';

export const EnterPage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedMode, setSelectedMode] = useState<'anonymous' | 'open' | null>(null);

  useEffect(() => {
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', '#6E134B');
    }
  }, []);

  const handleSelectMode = (mode: 'anonymous' | 'open') => {
    setSelectedMode(mode);
    window.setTimeout(() => {
      navigate(ROUTES.TIMELINE);
    }, 280);
  };

  return (
    <main className="relative w-full h-[100dvh] overflow-hidden bg-[#6E134B] text-white flex flex-col justify-between px-5 pb-[var(--safe-bottom)]">
      {/* Top safe notch header */}
      <header className="pt-safe-notch pb-3 flex items-center justify-between max-w-[460px] w-full mx-auto">
        <button
          type="button"
          onClick={() => navigate(ROUTES.ONBOARDING)}
          aria-label="Back to onboarding"
          className="min-w-[44px] min-h-[44px] -ml-2 flex items-center justify-center rounded-full text-white/85 hover:text-white active:scale-95 transition-transform cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <BrandMark theme="dark" />
        <div className="w-[44px]" aria-hidden="true" />
      </header>

      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-[460px] mx-auto my-auto flex flex-col items-center text-center"
      >
        <h1 className="font-display text-[28px] font-bold leading-[1.18] tracking-[-0.02em] text-balance">
          How would you like to step in?
        </h1>
        <p className="mt-3 text-[14px] leading-[1.55] text-white/85 max-w-[300px]">
          You can shift between anonymous and open at any moment once you are inside.
        </p>

        <div className="mt-8 w-full flex flex-col gap-3">
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => handleSelectMode('anonymous')}
            className={`w-full min-h-[56px] px-5 py-4 rounded-[18px] flex items-center gap-3.5 text-left transition-all cursor-pointer ${
              selectedMode === 'anonymous'
                ? 'bg-white text-[#6E134B] shadow-[0_10px_28px_rgba(0,0,0,0.2)]'
                : 'bg-white/12 text-white hover:bg-white/18'
            }`}
          >
            <EyeOff className="w-5 h-5 shrink-0" />
            <div>
              <span className="block font-display text-[15px] font-bold leading-tight">
                Come Anonymous
              </span>
              <span
                className={`block text-[12.5px] mt-0.5 ${
                  selectedMode === 'anonymous' ? 'text-[#6E134B]/80' : 'text-white/75'
                }`}
              >
                Start with voice, prompts, and quiet sparks
              </span>
            </div>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => handleSelectMode('open')}
            className={`w-full min-h-[56px] px-5 py-4 rounded-[18px] flex items-center gap-3.5 text-left transition-all cursor-pointer ${
              selectedMode === 'open'
                ? 'bg-white text-[#6E134B] shadow-[0_10px_28px_rgba(0,0,0,0.2)]'
                : 'bg-white/12 text-white hover:bg-white/18'
            }`}
          >
            <Eye className="w-5 h-5 shrink-0" />
            <div>
              <span className="block font-display text-[15px] font-bold leading-tight">
                Come Open
              </span>
              <span
                className={`block text-[12.5px] mt-0.5 ${
                  selectedMode === 'open' ? 'text-[#6E134B]/80' : 'text-white/75'
                }`}
              >
                Lead with your photos and everyday world
              </span>
            </div>
          </motion.button>
        </div>
      </motion.section>

      <footer className="max-w-[460px] w-full mx-auto pb-3 text-center">
        <button
          type="button"
          onClick={() => navigate(ROUTES.TIMELINE)}
          className="min-h-[44px] px-4 text-[13px] font-medium text-white/85 hover:text-white underline underline-offset-4 cursor-pointer"
        >
          Jump straight to Community
        </button>
      </footer>
    </main>
  );
};
