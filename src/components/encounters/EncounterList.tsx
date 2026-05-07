import { useState } from 'react';
import { useEncounterStore } from '../../store/encounterStore';
import { EncounterEditor } from './EncounterEditor';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import type { Encounter } from '../../types';

interface Props { patientId: string }

export function EncounterList({ patientId }: Props) {
  const { encounters, remove } = useEncounterStore();
  const patientEncounters = encounters
    .filter(e => e.patientId === patientId)
    .sort((a, b) => b.date - a.date);

  const [editing, setEditing] = useState<Encounter | 'new' | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  const formatDate = (ts: number) =>
    new Date(ts).toLocaleString('en-AU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

  const copyNote = (note: string) => navigator.clipboard?.writeText(note);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-400 uppercase tracking-wide">Notes</span>
        <Button variant="ghost" onClick={() => setEditing('new')} className="text-blue-600 text-xs px-2 py-1">
          + New note
        </Button>
      </div>

      {patientEncounters.length === 0 && (
        <p className="text-sm text-slate-400 text-center py-6">No notes yet.</p>
      )}

      {patientEncounters.map(enc => (
        <div key={enc.id} className="bg-white rounded-xl border border-slate-100 overflow-hidden">
          <button
            onClick={() => setExpanded(expanded === enc.id ? null : enc.id)}
            className="w-full flex items-center justify-between px-4 py-3 text-left"
          >
            <span className="text-xs text-slate-400">{formatDate(enc.date)}</span>
            <svg className={`w-4 h-4 text-slate-300 transition-transform ${expanded === enc.id ? 'rotate-90' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>

          {expanded === enc.id && (
            <div className="px-4 pb-4 space-y-3">
              <pre className="text-sm text-slate-700 whitespace-pre-wrap font-sans leading-relaxed border-t border-slate-50 pt-3">
                {enc.finalNote}
              </pre>
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => copyNote(enc.finalNote)} className="text-xs py-1.5">
                  Copy
                </Button>
                <Button variant="ghost" onClick={() => setEditing(enc)} className="text-xs py-1.5">
                  Edit
                </Button>
                <Button variant="ghost" onClick={() => remove(enc.id)} className="text-xs py-1.5 text-red-500 hover:bg-red-50">
                  Delete
                </Button>
              </div>
            </div>
          )}
        </div>
      ))}

      {editing && (
        <Modal
          title={editing === 'new' ? 'New note' : 'Edit note'}
          onClose={() => setEditing(null)}
        >
          <EncounterEditor
            patientId={patientId}
            existing={editing === 'new' ? undefined : editing}
            onDone={() => setEditing(null)}
          />
        </Modal>
      )}
    </div>
  );
}
