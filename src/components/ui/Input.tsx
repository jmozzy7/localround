import type { InputHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
}

const inputClass =
  'block w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500';

export function Input({ label, error, ...props }: InputProps) {
  return (
    <div className="space-y-1">
      <label className="block text-xs font-medium text-slate-600 uppercase tracking-wide">{label}</label>
      <input className={inputClass} {...props} />
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

export function Textarea({ label, error, ...props }: TextareaProps) {
  return (
    <div className="space-y-1">
      <label className="block text-xs font-medium text-slate-600 uppercase tracking-wide">{label}</label>
      <textarea className={`${inputClass} resize-y min-h-24`} {...props} />
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

export function Select({ label, error, children, ...props }: SelectProps) {
  return (
    <div className="space-y-1">
      <label className="block text-xs font-medium text-slate-600 uppercase tracking-wide">{label}</label>
      <select className={inputClass} {...props}>{children}</select>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
