import { useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { PinPad } from './PinPad';

export function VaultUnlock() {
  const { unlock, unlockPin, error, hasPin } = useAuthStore();
  const [mode, setMode] = useState<'pin' | 'passphrase'>(hasPin ? 'pin' : 'passphrase');
  const [pass, setPass] = useState('');
  const [loading, setLoading] = useState(false);

  const submitPassphrase = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await unlock(pass);
    setLoading(false);
    if (!useAuthStore.getState().dek) setPass('');
  };

  const submitPin = async (pin: string) => {
    setLoading(true);
    await unlockPin(pin);
    setLoading(false);
  };

  const clearError = () => useAuthStore.setState({ error: null });

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-slate-800">LocalRound</h1>
          <p className="text-sm text-slate-500 mt-1">
            {mode === 'pin' ? 'Enter your PIN to unlock' : 'Enter your passphrase to unlock'}
          </p>
        </div>

        {mode === 'pin' ? (
          <PinPad
            onComplete={submitPin}
            onCancel={() => { setMode('passphrase'); clearError(); }}
            loading={loading}
            error={error}
            cancelLabel="Use passphrase instead"
          />
        ) : (
          <form onSubmit={submitPassphrase} className="space-y-4">
            <Input
              label="Passphrase"
              type="password"
              value={pass}
              onChange={e => setPass(e.target.value)}
              required
              autoFocus
              autoComplete="current-password"
            />
            {error && <p className="text-sm text-red-500">{error}</p>}
            <Button type="submit" loading={loading} className="w-full justify-center">
              {loading ? 'Unlocking…' : 'Unlock'}
            </Button>
            {hasPin && (
              <button
                type="button"
                onClick={() => { setMode('pin'); clearError(); }}
                className="w-full text-center text-sm text-slate-400 hover:text-slate-600 py-1"
              >
                Use PIN instead
              </button>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
