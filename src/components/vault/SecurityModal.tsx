import { useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

interface Props { onClose: () => void }

export function SecurityModal({ onClose }: Props) {
  const { hasPin, setupPin, removePin, error } = useAuthStore();
  const [view, setView] = useState<'menu' | 'setup' | 'remove'>('menu');
  const [passphrase, setPassphrase] = useState('');
  const [pin, setPin] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [pinMismatch, setPinMismatch] = useState(false);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const reset = () => {
    setPassphrase('');
    setPin('');
    setPinConfirm('');
    setPinMismatch(false);
    setDone(false);
    useAuthStore.setState({ error: null });
  };

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pin !== pinConfirm) { setPinMismatch(true); return; }
    setPinMismatch(false);
    setLoading(true);
    await setupPin(passphrase, pin);
    setLoading(false);
    if (!useAuthStore.getState().error) {
      setDone(true);
    }
  };

  const handleRemove = async () => {
    setLoading(true);
    await removePin();
    setLoading(false);
    onClose();
  };

  const goBack = () => { reset(); setView('menu'); };

  return (
    <Modal title="Security" onClose={onClose}>
      {view === 'menu' && (
        <div className="space-y-3">
          <p className="text-sm text-slate-500">
            {hasPin
              ? 'A quick unlock PIN is currently active.'
              : 'No quick unlock PIN is set. You can add one to unlock faster after auto-lock.'}
          </p>
          {hasPin ? (
            <>
              <Button className="w-full justify-center" onClick={() => { reset(); setView('setup'); }}>
                Change PIN
              </Button>
              <Button variant="secondary" className="w-full justify-center" onClick={() => setView('remove')}>
                Remove PIN
              </Button>
            </>
          ) : (
            <Button className="w-full justify-center" onClick={() => { reset(); setView('setup'); }}>
              Set up PIN
            </Button>
          )}
        </div>
      )}

      {view === 'setup' && (
        <form onSubmit={handleSetup} className="space-y-4">
          {done ? (
            <div className="text-center py-4 space-y-3">
              <p className="text-sm text-green-600 font-medium">PIN {hasPin ? 'updated' : 'set up'} successfully.</p>
              <Button className="w-full justify-center" onClick={onClose}>Done</Button>
            </div>
          ) : (
            <>
              <p className="text-xs text-slate-500">
                Enter your passphrase to verify identity, then set a new 4–8 digit PIN.
              </p>
              <Input
                label="Passphrase"
                type="password"
                value={passphrase}
                onChange={e => setPassphrase(e.target.value)}
                required
                autoFocus
                autoComplete="current-password"
              />
              <Input
                label="New PIN (4–8 digits)"
                type="tel"
                inputMode="numeric"
                pattern="[0-9]{4,8}"
                value={pin}
                onChange={e => setPin(e.target.value.replace(/\D/g, '').slice(0, 8))}
                placeholder="····"
                required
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
              {error && <p className="text-sm text-red-500">{error}</p>}
              <div className="flex gap-3">
                <Button variant="secondary" className="flex-1 justify-center" onClick={goBack} type="button">
                  Cancel
                </Button>
                <Button type="submit" loading={loading} className="flex-1 justify-center">
                  {loading ? 'Saving…' : 'Save PIN'}
                </Button>
              </div>
            </>
          )}
        </form>
      )}

      {view === 'remove' && (
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Remove the quick unlock PIN? You will need to enter your full passphrase every time the app locks.
          </p>
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1 justify-center" onClick={goBack}>
              Cancel
            </Button>
            <Button loading={loading} className="flex-1 justify-center" onClick={handleRemove}>
              {loading ? 'Removing…' : 'Remove PIN'}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
