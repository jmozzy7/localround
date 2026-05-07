import { useState } from 'react';
import { Input, Textarea, Select } from '../ui/Input';
import { Button } from '../ui/Button';
import type { Patient } from '../../types';

type FormData = Omit<Patient, 'id' | 'order' | 'createdAt' | 'archivedAt'>;

interface Props {
  initial?: Partial<FormData>;
  onSubmit: (data: FormData) => Promise<void>;
  onCancel: () => void;
  submitLabel?: string;
}

const empty: FormData = {
  ward: '',
  bed: '',
  identifier: '',
  urNumber: '',
  dob: '',
  age: 0,
  sex: 'M',
  primaryProblem: '',
  activeIssues: '',
  relevantBackground: '',
};

export function PatientForm({ initial, onSubmit, onCancel, submitLabel = 'Save' }: Props) {
  const [form, setForm] = useState<FormData>({ ...empty, ...initial });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (key: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const val = key === 'age' ? Number(e.target.value) : e.target.value;
    setForm(f => ({ ...f, [key]: val }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(form);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error saving patient');
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Input label="Ward" value={form.ward} onChange={set('ward')} placeholder="e.g. 6B" autoCapitalize="characters" />
        <Input label="Bed" value={form.bed} onChange={set('bed')} placeholder="e.g. 12" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input label="Name / Initials" value={form.identifier} onChange={set('identifier')} placeholder="e.g. J.S." />
        <Input label="UR Number" value={form.urNumber ?? ''} onChange={set('urNumber')} placeholder="e.g. 123456" inputMode="numeric" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input label="Date of birth" type="date" value={form.dob ?? ''} onChange={set('dob')} />
        <Input label="Age" type="number" min={0} max={120} value={form.age || ''} onChange={set('age')} required />
      </div>
      <Select label="Sex" value={form.sex} onChange={set('sex')}>
        <option value="M">Male</option>
        <option value="F">Female</option>
        <option value="Other">Other</option>
      </Select>
      <Input label="Primary problem" value={form.primaryProblem} onChange={set('primaryProblem')} required placeholder="e.g. Community-acquired pneumonia" />
      <Textarea label="Active issues" value={form.activeIssues} onChange={set('activeIssues')} placeholder="Numbered problem list or free text…" rows={4} />
      <Textarea label="Relevant background" value={form.relevantBackground} onChange={set('relevantBackground')} placeholder="PMH, medications, allergies…" rows={3} />
      {error && <p className="text-sm text-red-500">{error}</p>}
      <div className="flex gap-3 pt-1">
        <Button type="button" variant="secondary" onClick={onCancel} className="flex-1 justify-center">Cancel</Button>
        <Button type="submit" loading={loading} className="flex-1 justify-center">{submitLabel}</Button>
      </div>
    </form>
  );
}
