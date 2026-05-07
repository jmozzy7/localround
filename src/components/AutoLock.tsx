import { useEffect, useRef } from 'react';
import { useAuthStore } from '../store/authStore';

const IDLE_MS = 5 * 60 * 1000;

export function AutoLock() {
  const lock = useAuthStore(s => s.lock);
  const status = useAuthStore(s => s.status);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const reset = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(lock, IDLE_MS);
  };

  useEffect(() => {
    if (status !== 'unlocked') return;

    const onHide = () => { if (document.hidden) lock(); };
    const onBlur = () => lock();

    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('blur', onBlur);

    const events = ['mousemove', 'keydown', 'pointerdown', 'touchstart'];
    events.forEach(e => document.addEventListener(e, reset, { passive: true }));

    reset();

    return () => {
      clearTimeout(timer.current);
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('blur', onBlur);
      events.forEach(e => document.removeEventListener(e, reset));
    };
  }, [status, lock]);

  return null;
}
