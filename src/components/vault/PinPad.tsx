import { useState } from 'react';

interface Props {
  onComplete: (pin: string) => void;
  onCancel?: () => void;
  loading?: boolean;
  error?: string | null;
  cancelLabel?: string;
  maxLength?: number;
}

export function PinPad({ onComplete, onCancel, loading, error, cancelLabel = 'Use passphrase', maxLength = 8 }: Props) {
  const [pin, setPin] = useState('');

  const push = (d: string) => {
    if (loading) return;
    setPin(p => p.length < maxLength ? p + d : p);
  };

  const pop = () => {
    if (loading) return;
    setPin(p => p.slice(0, -1));
  };

  const submit = () => {
    if (loading || pin.length < 4) return;
    onComplete(pin);
    setPin('');
  };

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Dot indicators */}
      <div className="flex gap-3">
        {Array.from({ length: maxLength }).map((_, i) => (
          <div
            key={i}
            className={`w-3 h-3 rounded-full transition-colors ${i < pin.length ? 'bg-slate-800' : 'bg-slate-200'}`}
          />
        ))}
      </div>

      {error && <p className="text-sm text-red-500 -mt-2">{error}</p>}

      {/* Keypad */}
      <div className="grid grid-cols-3 gap-3 w-full max-w-[240px]">
        {keys.map(k => (
          <button
            key={k}
            onClick={() => push(k)}
            disabled={!!loading}
            className="h-14 rounded-2xl bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-xl font-semibold text-slate-800 transition-colors disabled:opacity-40"
          >
            {k}
          </button>
        ))}
        {/* Bottom row: backspace / 0 / submit */}
        <button
          onClick={pop}
          disabled={!!loading || pin.length === 0}
          className="h-14 rounded-2xl bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-500 transition-colors disabled:opacity-30 flex items-center justify-center"
          aria-label="Backspace"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M3 12l6.414 6.414a2 2 0 001.414.586H19a2 2 0 002-2V7a2 2 0 00-2-2h-8.172a2 2 0 00-1.414.586L3 12z" />
          </svg>
        </button>
        <button
          onClick={() => push('0')}
          disabled={!!loading}
          className="h-14 rounded-2xl bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-xl font-semibold text-slate-800 transition-colors disabled:opacity-40"
        >
          0
        </button>
        <button
          onClick={submit}
          disabled={!!loading || pin.length < 4}
          className="h-14 rounded-2xl bg-slate-800 hover:bg-slate-700 active:bg-slate-900 text-white transition-colors disabled:opacity-30 flex items-center justify-center"
          aria-label="Unlock"
        >
          {loading ? (
            <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          )}
        </button>
      </div>

      {onCancel && (
        <button onClick={onCancel} className="text-sm text-slate-400 hover:text-slate-600">
          {cancelLabel}
        </button>
      )}
    </div>
  );
}
