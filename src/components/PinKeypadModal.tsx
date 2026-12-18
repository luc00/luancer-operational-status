import { useCallback, useEffect, useState } from 'react';
import { Delete, Lock } from 'lucide-react';

interface PinKeypadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVerifyPin: (pin: string) => Promise<boolean>;
  onSuccess: () => void;
}

const KEYPAD_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
] as const;

export function PinKeypadModal({
  isOpen,
  onClose,
  onVerifyPin,
  onSuccess,
}: PinKeypadModalProps) {
  const [digits, setDigits] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [shaking, setShaking] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  const resetModal = useCallback(() => {
    setDigits('');
    setErrorMsg('');
    setShaking(false);
    setIsVerifying(false);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      resetModal();
    }
  }, [isOpen, resetModal]);

  const submitPin = useCallback(
    async (pinCandidate: string) => {
      setIsVerifying(true);
      try {
        const isValid = await onVerifyPin(pinCandidate);
        if (isValid) {
          onSuccess();
          return;
        }
        setErrorMsg('PIN non valido. Riprova.');
        setShaking(true);
        setTimeout(() => {
          setShaking(false);
          setDigits('');
          setIsVerifying(false);
        }, 380);
      } catch {
        setErrorMsg('Errore di verifica PIN.');
        setDigits('');
        setIsVerifying(false);
      }
    },
    [onSuccess, onVerifyPin],
  );

  const handleAppendDigit = useCallback(
    (digit: string) => {
      if (isVerifying || digits.length >= 4) return;
      setErrorMsg('');
      const next = `${digits}${digit}`;
      setDigits(next);
      if (next.length === 4) {
        setTimeout(() => {
          void submitPin(next);
        }, 90);
      }
    },
    [digits, isVerifying, submitPin],
  );

  const handleBackspace = useCallback(() => {
    if (isVerifying || digits.length === 0) return;
    setErrorMsg('');
    setDigits((prev) => prev.slice(0, -1));
  }, [digits.length, isVerifying]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (/^\d$/.test(event.key)) {
        event.preventDefault();
        handleAppendDigit(event.key);
        return;
      }
      if (event.key === 'Backspace') {
        event.preventDefault();
        handleBackspace();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleAppendDigit, handleBackspace, isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pin-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/15 backdrop-blur-2xl"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-[356px] rounded-[32px] bg-white/95 backdrop-blur-2xl border border-black/[0.06] shadow-[0_24px_64px_-16px_rgba(15,23,42,0.20)] px-6 py-8 flex flex-col items-center">
        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 mb-3">
          <Lock className="w-4 h-4" strokeWidth={2} />
        </div>

        <h2
          id="pin-modal-title"
          className="font-display text-lg font-semibold tracking-tight text-slate-900"
        >
          Accesso Amministratore
        </h2>
        <p className="text-sm text-slate-500 mt-1">Inserisci il PIN a 4 cifre</p>

        {/* 4-dot PIN indicator */}
        <div
          aria-live="polite"
          aria-label={`Inserite ${digits.length} di 4 cifre`}
          className={`flex items-center justify-center gap-4 mt-6 mb-2 ${
            shaking ? 'animate-pin-shake' : ''
          }`}
        >
          {[0, 1, 2, 3].map((index) => {
            const filled = index < digits.length;
            return (
              <span
                key={index}
                className={`w-3.5 h-3.5 rounded-full border transition-all duration-150 ${
                  errorMsg
                    ? 'border-red-500 bg-red-500/20'
                    : filled
                      ? 'border-slate-900 bg-slate-900 scale-110'
                      : 'border-slate-300 bg-transparent'
                }`}
              />
            );
          })}
        </div>

        <p
          role="status"
          className="h-5 text-xs font-medium text-red-600 mt-1 mb-4 text-center"
        >
          {errorMsg}
        </p>

        {/* iOS-style 3x4 keypad */}
        <div className="grid grid-cols-3 gap-x-5 gap-y-3.5 w-full max-w-[260px] place-items-center">
          {KEYPAD_ROWS.flat().map((digit) => (
            <button
              key={digit}
              type="button"
              disabled={isVerifying}
              onClick={() => handleAppendDigit(digit)}
              aria-label={`Cifra ${digit}`}
              className="w-[70px] h-[70px] rounded-full bg-slate-100/95 hover:bg-slate-200/85 active:bg-slate-300/80 active:scale-95 text-[26px] font-normal text-slate-900 tabular-nums transition-all duration-150 flex items-center justify-center select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
            >
              {digit}
            </button>
          ))}

          <button
            type="button"
            onClick={onClose}
            className="min-h-[70px] min-w-[70px] rounded-full text-sm font-medium text-slate-500 hover:text-slate-900 active:scale-95 transition-all duration-150 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 whitespace-nowrap"
          >
            Annulla
          </button>

          <button
            type="button"
            disabled={isVerifying}
            onClick={() => handleAppendDigit('0')}
            aria-label="Cifra 0"
            className="w-[70px] h-[70px] rounded-full bg-slate-100/95 hover:bg-slate-200/85 active:bg-slate-300/80 active:scale-95 text-[26px] font-normal text-slate-900 tabular-nums transition-all duration-150 flex items-center justify-center select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
          >
            0
          </button>

          <button
            type="button"
            disabled={isVerifying || digits.length === 0}
            onClick={handleBackspace}
            aria-label="Cancella cifra"
            className="w-[70px] h-[70px] rounded-full text-slate-500 hover:text-slate-900 hover:bg-slate-100/70 active:scale-95 disabled:opacity-30 disabled:pointer-events-none transition-all duration-150 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
          >
            <Delete className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </div>
  );
}
