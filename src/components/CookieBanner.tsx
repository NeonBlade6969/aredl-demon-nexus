import React from 'react';
import { Cookie, ShieldCheck, X } from 'lucide-react';
import { CookieConsentState } from '../utils/cookies';

interface CookieBannerProps {
  consent: CookieConsentState;
  onAccept: () => void;
  onDecline: () => void;
}

export const CookieBanner: React.FC<CookieBannerProps> = ({
  consent,
  onAccept,
  onDecline,
}) => {
  if (consent !== 'pending') return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-3xl animate-fade-in">
      <div className="glass-panel rounded-2xl border border-rose-500/30 p-4 sm:p-5 shadow-2xl shadow-purple-950/60">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500/25 to-purple-600/30 border border-rose-400/30 text-rose-300">
              <Cookie className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-sm font-bold text-white sm:text-base">
                Would you like to accept cookies so we can store your profile data?
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-zinc-300 sm:text-sm">
                We use browser cookies strictly to save your beaten demons, progress percentages,
                attempts, wishlist, and profile stats locally—no tracking or third-party ads.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5 self-end sm:self-center">
            <button
              type="button"
              onClick={onDecline}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-900/80 px-3.5 py-2 text-xs font-medium text-zinc-300 transition hover:border-zinc-600 hover:bg-zinc-800 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
              Decline
            </button>
            <button
              type="button"
              onClick={onAccept}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-purple-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-rose-900/40 transition hover:from-rose-500 hover:to-purple-500"
            >
              <ShieldCheck className="h-4 w-4" />
              Accept Cookies
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
