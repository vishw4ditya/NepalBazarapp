import React from 'react';
import { WifiOff } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import BottomNavigation from './BottomNavigation';
import { Toast } from './ui/Feedback';

export default function AppShell({ children, hideBottomNav = false }) {
  const { isOffline, setIsOffline } = useStore();

  return (
    /* Outer desktop showcase backdrop: only visible on lg+ screens */
    <div className="min-h-screen w-full lg:h-screen lg:overflow-hidden lg:bg-gradient-to-br lg:from-[#F2EFE8] lg:via-[#E9E4DA] lg:to-[#E2DDD2] lg:flex lg:items-center lg:justify-center lg:p-4">
      {/*
        Device Frame:
        - Mobile & Tablet (< lg): full viewport, zero phone frame
        - Laptop & Desktop (lg+): centered ~390x844 smartphone frame with realistic bezel & shadow
      */}
      <div
        id="app-viewport"
        className="w-full min-h-screen lg:min-h-0 lg:w-[390px] lg:h-[844px] lg:max-h-[calc(100vh-32px)] lg:rounded-[48px] lg:bg-[#18181B] lg:p-[10px] lg:shadow-[0_32px_72px_-16px_rgba(24,24,27,0.32),0_0_0_1px_rgba(24,24,27,0.08)] flex flex-col relative"
      >
        {/* Subtle Phone Dynamic Island / Speaker (Desktop frame only) */}
        <div className="hidden lg:flex items-center justify-center absolute top-[18px] left-1/2 -translate-x-1/2 z-40 pointer-events-none">
          <div className="w-[92px] h-[24px] bg-[#18181B] rounded-full flex items-center justify-end pr-2.5 shadow-inner">
            <div className="w-2.5 h-2.5 rounded-full bg-[#27272A] ring-1 ring-white/10" />
          </div>
        </div>

        {/* Inner App Screen */}
        <div className="flex-1 w-full min-h-screen lg:min-h-0 lg:h-full bg-[#FAF9F6] lg:rounded-[38px] overflow-hidden flex flex-col relative">
          {/* Desktop status bar spacer for Dynamic Island */}
          <div className="hidden lg:flex items-center justify-between px-6 pt-3 pb-1 text-[11px] font-semibold text-[#18181B] bg-[#FAF9F6] shrink-0 select-none">
            <span>9:41</span>
            <div className="flex items-center gap-1.5">
              <span className="inline-block w-3.5 h-2.5 border border-[#18181B] rounded-[3px] relative">
                <span className="absolute inset-0.5 bg-[#18181B] rounded-[1px]" />
              </span>
            </div>
          </div>

          {/* Offline Banner */}
          {isOffline && (
            <div className="bg-[#18181B] text-white px-4 py-2 flex items-center justify-between text-xs shrink-0 z-30">
              <div className="flex items-center gap-2">
                <WifiOff className="w-3.5 h-3.5 text-amber-400" />
                <span>You are offline. Browsing cached catalog.</span>
              </div>
              <button
                type="button"
                onClick={() => setIsOffline(false)}
                className="underline font-semibold text-[11px]"
              >
                Retry
              </button>
            </div>
          )}

          {/* Main Scrollable Viewport */}
          <main className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar flex flex-col">
            {children}
          </main>

          {/* Bottom Navigation */}
          {!hideBottomNav && <BottomNavigation />}

          {/* Floating Toast */}
          <Toast />
        </div>
      </div>
    </div>
  );
}
