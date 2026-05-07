import { useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

export function VaultSetup() {
  const { setup, error } = useAuthStore();
  const [pass, setPass] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [pin, setPin] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [mismatch, setMismatch] = useState(false);
  const [pinMismatch, setPinMismatch] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pass !== confirm) { setMismatch(true); return; }
    setMismatch(false);
    if (showPin && pin !== pinConfirm) { setPinMismatch(true); return; }
    setPinMismatch(false);
    setLoading(true);
    await setup(pass, showPin && pin.length >= 4 ? pin : undefined);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-slate-800">Create your vault</h1>
          <p className="text-sm text-slate-500 mt-1">All patient data is encrypted with this passphrase.</p>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 text-sm text-amber-800">
          <strong>Important:</strong> If you lose this passphrase, your data cannot be recovered. There is no reset option.
        </div>

        <form onSubmit={submit} className="space-y-4">
          <Input
            label="Passphrase"
            type="password"
            value={pass}
            onChange={e => setPass(e.target.value)}
            required
            minLength={10}
            autoComplete="new-password"
          />
          <Input
            label="Confirm passphrase"
            type="password"
            value={confirm}
            onChange={e => setConfirm(e.target.value)}
            required
            error={mismatch ? 'Passphrases do not match' : undefined}
            autoComplete="new-password"
          />

          {/* Optional PIN section */}
          <div className="border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setShowPin(v => !v)}
              className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700"
            >
              <span className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${showPin ? 'bg-blue-600 border-blue-600' : 'border-slate-300'}`}>
                {showPin && (
                  <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </span>
              Set up a quick unlock PIN (optional)
            </button>

            {showPin && (
              <div className="mt-3 space-y-3">
                <Input
                  label="PIN (4–8 digits)"
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]{4,8}"
                  value={pin}
                  onChange={e => setPin(e.target.value.replace(/\D/g, '').slice(0, 8))}
                  placeholder="····"
                  autoComplete="new-password"
                />
                <Input
                  label="Confirm PIN"
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]{4,8}"
                  value={pinConfirm}
                  onChange={e => setPinConfirm(e.target.value.replace(/\D/g, '').slice(0, 8))}
                  placeholder="····"
                  error={pinMismatch ? 'PINs do not match' : undefined}
                  autoComplete="new-password"
                />
              </div>
            )}
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}
          <Button type="submit" loading={loading} className="w-full justify-center">
            {loading ? 'Deriving key…' : 'Create vault'}
          </Button>
        </form>
      </div>
    </div>
  );
}
