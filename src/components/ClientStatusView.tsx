import { Check, Lock, Sun } from 'lucide-react';
import { STATUS_COPY, type AvailabilityState } from '../utils/availability';

interface ClientStatusViewProps {
  status: AvailabilityState;
  onOpenAdminPrompt: () => void;
}

export function ClientStatusView({ status, onOpenAdminPrompt }: ClientStatusViewProps) {
  const isAvailable = status === 'available';
  const copy = STATUS_COPY[status];

  return (
    <div
      data-testid="client-status-view"
      data-status={status}
      className={`min-h-[100dvh] w-full relative overflow-hidden flex flex-col justify-between items-center px-6 py-8 transition-colors duration-500 ${
        isAvailable ? 'bg-[#F2F7F4]' : 'bg-[#FCF7F0]'
      }`}
    >
      {/* Ambient soft diffused glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          background: isAvailable
            ? 'radial-gradient(58% 50% at 50% 48%, rgba(16, 185, 129, 0.24) 0%, rgba(52, 211, 153, 0.10) 45%, rgba(242, 247, 244, 0) 100%)'
            : 'radial-gradient(58% 50% at 50% 48%, rgba(245, 158, 11, 0.26) 0%, rgba(251, 146, 60, 0.11) 45%, rgba(252, 247, 240, 0) 100%)',
        }}
      />

      {/* Top spacer for balanced optical centering */}
      <div aria-hidden="true" className="h-11 w-full shrink-0" />

      {/* Central serene focus — only brand mark and status message */}
      <main className="relative z-10 w-full max-w-xl flex flex-col items-center text-center my-auto py-8">
        <div className="mb-8 rounded-2xl overflow-hidden border border-black/[0.06] shadow-[0_8px_28px_-10px_rgba(15,23,42,0.10)] bg-[#E4EFE9]">
          <img
            src="/assets/aistudio/IMG_2059_c14d7c47.jpeg"
            alt="Luancer and Co. — Quality you can trust"
            referrerPolicy="no-referrer"
            className="w-44 sm:w-48 h-28 sm:h-32 object-cover object-center scale-[1.22] select-none pointer-events-none block"
          />
        </div>

        <div className="flex flex-col items-center gap-5">
          <div
            aria-hidden="true"
            className={`w-12 h-12 rounded-2xl flex items-center justify-center border transition-colors duration-300 ${
              isAvailable
                ? 'bg-emerald-500/14 border-emerald-600/20 text-emerald-700 shadow-[0_8px_36px_-6px_rgba(16,185,129,0.34)]'
                : 'bg-amber-500/16 border-amber-600/25 text-amber-700 shadow-[0_8px_36px_-6px_rgba(245,158,11,0.36)]'
            }`}
          >
            {isAvailable ? (
              <Check className="w-5 h-5" strokeWidth={2.2} />
            ) : (
              <Sun className="w-5 h-5" strokeWidth={2} />
            )}
          </div>

          <h1
            aria-label={copy.ariaDescription}
            className={`font-display text-[clamp(2rem,4.5vw,3.125rem)] font-semibold tracking-[-0.03em] leading-[1.12] [text-wrap:balance] transition-colors duration-300 ${
              isAvailable ? 'text-[#0B2E1E]' : 'text-[#3D2006]'
            }`}
          >
            {copy.headline}
          </h1>
        </div>
      </main>

      {/* Ultra-discreet bottom lock trigger */}
      <footer className="relative z-10 w-full flex justify-center pt-4">
        <button
          type="button"
          onClick={onOpenAdminPrompt}
          aria-label="Accesso amministratore"
          title="Accesso amministratore"
          className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full opacity-25 hover:opacity-75 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 transition-opacity duration-200 cursor-pointer ${
            isAvailable
              ? 'text-emerald-950 focus-visible:ring-emerald-700/40'
              : 'text-amber-950 focus-visible:ring-amber-700/40'
          }`}
        >
          <Lock className="w-4 h-4" strokeWidth={1.75} />
        </button>
      </footer>
    </div>
  );
}
