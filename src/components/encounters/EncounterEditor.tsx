import { useState } from 'react';
import { useEncounterStore } from '../../store/encounterStore';
import { Textarea } from '../ui/Input';
import { Button } from '../ui/Button';
import type { Encounter } from '../../types';

interface Props {
  patientId: string;
  existing?: Encounter;
  onDone: () => void;
}

export function EncounterEditor({ patientId, existing, onDone }: Props) {
  const { add, update } = useEncounterStore();
  const [note, setNote] = useState(existing?.finalNote ?? '');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    if (existing) {
      await update(existing.id, { finalNote: note });
    } else {
      await add({ patientId, finalNote: note });
    }
    setLoading(false);
    onDone();
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Textarea
        label={existing ? 'Edit note' : 'Progress note'}
        value={note}
        onChange={e => setNote(e.target.value)}
        rows={12}
        placeholder={"S: \nO: \nA: \nP: "}
        autoFocus
      />
      <div className="flex gap-3">
        <Button type="button" variant="secondary" onClick={onDone} className="flex-1 justify-center">Cancel</Button>
        <Button type="submit" loading={loading} className="flex-1 justify-center">
          {existing ? 'Update' : 'Save note'}
        </Button>
      </div>
    </form>
  );
}
