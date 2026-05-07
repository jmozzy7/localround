import { useState } from 'react';
import { useJobStore } from '../../store/jobStore';
import { Input, Select } from '../ui/Input';
import { Button } from '../ui/Button';
import type { JobPriority } from '../../types';

interface Props {
  patientId: string | null;
  onDone: () => void;
}

export function JobForm({ patientId, onDone }: Props) {
  const { add } = useJobStore();
  const [text, setText] = useState('');
  const [priority, setPriority] = useState<JobPriority>('routine');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setLoading(true);
    await add({ patientId, text: text.trim(), status: 'pending', priority });
    setLoading(false);
    onDone();
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <Input
        label="Job"
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder="e.g. Repeat UEC tomorrow"
        required
        autoFocus
      />
      <Select label="Priority" value={priority} onChange={e => setPriority(e.target.value as JobPriority)}>
        <option value="routine">Routine</option>
        <option value="urgent">Urgent</option>
        <option value="stat">Stat</option>
      </Select>
      <div className="flex gap-3">
        <Button type="button" variant="secondary" onClick={onDone} className="flex-1 justify-center">Cancel</Button>
        <Button type="submit" loading={loading} className="flex-1 justify-center">Add job</Button>
      </div>
    </form>
  );
}
