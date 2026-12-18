import { type FormEvent, useState } from 'react';
import { ArrowLeft, Check, Cloud, Eye, EyeOff, KeyRound, LogOut, Sun } from 'lucide-react';
import {
  isValidPinFormat,
  sanitizePinInput,
  type AvailabilityState,
} from '../utils/availability';

interface AdminPanelProps {
  status: AvailabilityState;
  onChangeStatus: (next: AvailabilityState) => Promise<void>;
  onSavePin: (newPin: string) => Promise<void>;
  onBackToClient: () => void;
  cloudUserEmail: string | null;
  isCloudAdmin: boolean;
  isSavingStatus: boolean;
  onConnectCloud: () => Promise<void>;
  onDisconnectCloud: () => Promise<void>;
}

export function AdminPanel({
  status,
  onChangeStatus,
  onSavePin,
  onBackToClient,
  cloudUserEmail,
  isCloudAdmin,
  isSavingStatus,
  onConnectCloud,
  onDisconnectCloud,
}: AdminPanelProps) {
  const [newPin, setNewPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [pinFeedback, setPinFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [isSavingPin, setIsSavingPin] = useState(false);
  const [cloudError, setCloudError] = useState('');

  const handlePinSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isValidPinFormat(newPin)) {
      setPinFeedback({
        type: 'error',
        message: 'Inserisci esattamente 4 cifre numeriche.',
      });
      return;
    }

    setIsSavingPin(true);
    setPinFeedback(null);
    try {
      await onSavePin(newPin);
      setNewPin('');
      setPinFeedback({
        type: 'success',
        message: 'PIN aggiornato con successo.',
      });
    } catch {
      setPinFeedback({
        type: 'error',
        message: 'Impossibile salvare il PIN. Riprova.',
      });
    } finally {
      setIsSavingPin(false);
    }
  };

  const handleCloudConnect = async () => {
    setCloudError('');
    try {
      await onConnectCloud();
    } catch {
      setCloudError('Accesso Google annullato o non riuscito.');
    }
  };

  return (
    <div
      data-testid="admin-panel"
      className="min-h-[100dvh] w-full bg-[#F7F8FA] text-slate-900 flex flex-col"
    >
      {/* Top Bar */}
      <header className="w-full border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="font-display text-base font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
              Luancer &amp; Co.
            </span>
            <span aria-hidden="true" className="hidden sm:inline text-slate-300">
              ·
            </span>
            <span className="hidden sm:inline text-sm text-slate-500 truncate">
              Gestione Stato
            </span>
          </div>

          <button
            type="button"
            onClick={onBackToClient}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-xl bg-white border border-slate-200 text-sm font-medium text-slate-700 hover:text-slate-950 hover:border-slate-300 active:scale-[0.98] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.8} />
            <span>Torna alla vista cliente</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-6 py-8 sm:py-12 space-y-6">
        {/* Status Switcher Card */}
        <section className="rounded-2xl bg-white border border-slate-200/80 p-6 sm:p-8 shadow-[0_2px_12px_-4px_rgba(15,23,42,0.05)]">
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
            <h1 className="font-display text-xl font-semibold tracking-tight text-slate-900">
              Stato attuale per i clienti
            </h1>
            <p className="text-sm text-slate-500">Cambio rapido con un tocco</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
            <button
              type="button"
              disabled={isSavingStatus}
              aria-pressed={status === 'available'}
              onClick={() => void onChangeStatus('available')}
              className={`min-h-[96px] p-5 rounded-2xl border text-left transition-all duration-200 flex items-center justify-between gap-4 cursor-pointer active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                status === 'available'
                  ? 'bg-emerald-50/90 border-emerald-500/45 text-emerald-950 shadow-[0_8px_24px_-8px_rgba(16,185,129,0.25)]'
                  : 'bg-slate-50/50 border-slate-200/90 text-slate-700 hover:bg-white hover:border-slate-300'
              }`}
            >
              <div className="space-y-1">
                <span className="block font-display text-base font-semibold tracking-tight">
                  Disponibile a lavoro
                </span>
                <span
                  className={`block text-xs ${
                    status === 'available' ? 'text-emerald-800/80' : 'text-slate-500'
                  }`}
                >
                  {status === 'available' ? 'Stato attivo' : 'Tocca per attivare'}
                </span>
              </div>
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                  status === 'available'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-400'
                }`}
              >
                <Check className="w-5 h-5" strokeWidth={2.2} />
              </div>
            </button>

            <button
              type="button"
              disabled={isSavingStatus}
              aria-pressed={status === 'vacation'}
              onClick={() => void onChangeStatus('vacation')}
              className={`min-h-[96px] p-5 rounded-2xl border text-left transition-all duration-200 flex items-center justify-between gap-4 cursor-pointer active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${
                status === 'vacation'
                  ? 'bg-amber-50/90 border-amber-500/50 text-amber-950 shadow-[0_8px_24px_-8px_rgba(245,158,11,0.25)]'
                  : 'bg-slate-50/50 border-slate-200/90 text-slate-700 hover:bg-white hover:border-slate-300'
              }`}
            >
              <div className="space-y-1">
                <span className="block font-display text-base font-semibold tracking-tight">
                  Indisponibile cause vacanze
                </span>
                <span
                  className={`block text-xs ${
                    status === 'vacation' ? 'text-amber-800/80' : 'text-slate-500'
                  }`}
                >
                  {status === 'vacation' ? 'Stato attivo' : 'Tocca per attivare'}
                </span>
              </div>
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                  status === 'vacation'
                    ? 'bg-amber-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-400'
                }`}
              >
                <Sun className="w-5 h-5" strokeWidth={2} />
              </div>
            </button>
          </div>
        </section>

        {/* Secondary Management Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* PIN Customization */}
          <section className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-[0_2px_12px_-4px_rgba(15,23,42,0.05)] flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2.5">
                <KeyRound className="w-4 h-4 text-slate-500" strokeWidth={1.8} />
                <h2 className="font-display text-base font-semibold tracking-tight text-slate-900">
                  Personalizza PIN
                </h2>
              </div>
              <p className="text-sm text-slate-500 mt-1.5">
                Imposta un nuovo codice numerico a 4 cifre per accedere al pannello.
              </p>

              <form onSubmit={(e) => void handlePinSubmit(e)} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="new-pin-input"
                    className="block text-xs font-medium text-slate-600 mb-1.5"
                  >
                    Nuovo PIN a 4 cifre
                  </label>
                  <div className="relative">
                    <input
                      id="new-pin-input"
                      type={showPin ? 'text' : 'password'}
                      inputMode="numeric"
                      autoComplete="off"
                      maxLength={4}
                      value={newPin}
                      onChange={(event) => {
                        setPinFeedback(null);
                        setNewPin(sanitizePinInput(event.target.value));
                      }}
                      placeholder="••••"
                      className="w-full h-12 pl-4 pr-12 rounded-xl border border-slate-200 bg-slate-50/70 text-lg font-medium text-slate-900 tabular-nums tracking-[0.35em] focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/15 focus:border-slate-400 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPin((prev) => !prev)}
                      aria-label={showPin ? 'Nascondi PIN' : 'Mostra PIN'}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
                    >
                      {showPin ? (
                        <EyeOff className="w-4 h-4" strokeWidth={1.8} />
                      ) : (
                        <Eye className="w-4 h-4" strokeWidth={1.8} />
                      )}
                    </button>
                  </div>
                </div>

                {pinFeedback && (
                  <p
                    role="status"
                    className={`text-xs font-medium ${
                      pinFeedback.type === 'success' ? 'text-emerald-700' : 'text-red-600'
                    }`}
                  >
                    {pinFeedback.message}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSavingPin}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-medium active:scale-[0.99] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
                >
                  {isSavingPin ? 'Salvataggio...' : 'Salva nuovo PIN'}
                </button>
              </form>
            </div>
          </section>

          {/* Cloud Synchronization */}
          <section className="rounded-2xl bg-white border border-slate-200/80 p-6 shadow-[0_2px_12px_-4px_rgba(15,23,42,0.05)] flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2.5">
                <Cloud className="w-4 h-4 text-slate-500" strokeWidth={1.8} />
                <h2 className="font-display text-base font-semibold tracking-tight text-slate-900">
                  Sincronizzazione Cloud
                </h2>
              </div>

              {isCloudAdmin && cloudUserEmail ? (
                <div className="mt-3 space-y-4">
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Sincronizzazione Firebase attiva. Ogni modifica viene aggiornata in tempo reale su tutti i dispositivi.
                  </p>
                  <div className="text-xs text-slate-500 pt-1 border-t border-slate-100">
                    Account collegato: <span className="font-medium text-slate-800">{cloudUserEmail}</span>
                  </div>
                </div>
              ) : cloudUserEmail ? (
                <p className="text-sm text-amber-800 mt-3 leading-relaxed">
                  L&apos;account <span className="font-medium">{cloudUserEmail}</span> non è abilitato alla scrittura cloud. È attivo il salvataggio locale.
                </p>
              ) : (
                <p className="text-sm text-slate-500 mt-3 leading-relaxed">
                  Collega il tuo account Google per sincronizzare stato e PIN nel cloud su tutti i dispositivi. In assenza di accesso è attivo il salvataggio locale.
                </p>
              )}

              {cloudError && (
                <p role="status" className="text-xs font-medium text-red-600 mt-3">
                  {cloudError}
                </p>
              )}
            </div>

            <div className="mt-5">
              {cloudUserEmail ? (
                <button
                  type="button"
                  onClick={() => void onDisconnectCloud()}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-slate-950 text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
                >
                  <LogOut className="w-4 h-4" strokeWidth={1.8} />
                  <span>Disconnetti account</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleCloudConnect()}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 text-slate-800 hover:text-slate-950 text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
                >
                  <Cloud className="w-4 h-4" strokeWidth={1.8} />
                  <span>Connetti Cloud (Google)</span>
                </button>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
