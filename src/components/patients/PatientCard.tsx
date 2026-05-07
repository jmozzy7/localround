import { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useNavigate } from 'react-router-dom';
import type { Patient } from '../../types';
import { useJobStore } from '../../store/jobStore';
import { usePatientStore } from '../../store/patientStore';

const COLOURS = [
  { dot: 'bg-blue-500',   border: 'border-l-blue-500'   },
  { dot: 'bg-green-500',  border: 'border-l-green-500'  },
  { dot: 'bg-yellow-400', border: 'border-l-yellow-400' },
  { dot: 'bg-orange-500', border: 'border-l-orange-500' },
  { dot: 'bg-red-500',    border: 'border-l-red-500'    },
];

interface Props { patient: Patient }

export function PatientCard({ patient }: Props) {
  const navigate = useNavigate();
  const jobs = useJobStore(s => s.jobs);
  const update = usePatientStore(s => s.update);
  const [showPicker, setShowPicker] = useState(false);

  const pendingJobs = jobs.filter(j => j.patientId === patient.id && j.status !== 'done' && j.status !== 'deferred').length;

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: patient.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };

  const location = [patient.ward, patient.bed].filter(Boolean).join(' · Bed ');

  const colourIdx = (patient.colour ?? 0) - 1;
  const colourCfg = colourIdx >= 0 ? COLOURS[colourIdx] : null;
  const borderClass = colourCfg ? colourCfg.border : 'border-l-transparent';

  const handleColourSelect = async (e: React.MouseEvent, colour: number | undefined) => {
    e.stopPropagation();
    await update(patient.id, { colour });
    setShowPicker(false);
  };

  return (
    <div ref={setNodeRef} style={style} className={`bg-white rounded-xl border border-slate-100 border-l-4 shadow-sm overflow-hidden ${borderClass}`}>
      <div className="flex items-stretch">
        <div className="flex flex-col items-center justify-center px-2.5 gap-2">
          <button
            {...attributes}
            {...listeners}
            className="text-slate-300 hover:text-slate-500 cursor-grab active:cursor-grabbing touch-none p-0.5"
            aria-label="Drag to reorder"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path d="M7 2a2 2 0 110 4 2 2 0 010-4zm6 0a2 2 0 110 4 2 2 0 010-4zM7 8a2 2 0 110 4 2 2 0 010-4zm6 0a2 2 0 110 4 2 2 0 010-4zm-6 6a2 2 0 110 4 2 2 0 010-4zm6 0a2 2 0 110 4 2 2 0 010-4z" />
            </svg>
          </button>
          <button
            onClick={e => { e.stopPropagation(); setShowPicker(v => !v); }}
            className={`w-3 h-3 rounded-full ${colourCfg ? colourCfg.dot : 'bg-slate-200'}`}
            aria-label="Set colour"
          />
        </div>

        <button
          onClick={() => navigate(`/patient/${patient.id}`)}
          className="flex-1 text-left px-3 py-3 min-w-0"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                {location && (
                  <span className="font-semibold text-slate-800 text-sm">{location}</span>
                )}
                {patient.identifier && (
                  <span className="text-xs text-slate-400">{patient.identifier}</span>
                )}
                <span className="text-xs text-slate-400">
                  {patient.age}{patient.sex !== 'Other' ? patient.sex : ''}
                </span>
              </div>
              <p className="text-sm text-slate-600 truncate mt-0.5">{patient.primaryProblem}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {pendingJobs > 0 && (
                <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-orange-100 text-orange-600 text-xs font-semibold">
                  {pendingJobs}
                </span>
              )}
              <svg className="w-4 h-4 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </div>
        </button>
      </div>

      {showPicker && (
        <div
          className="flex items-center gap-2.5 px-3 pb-2.5"
          onClick={e => e.stopPropagation()}
        >
          <button
            onClick={e => handleColourSelect(e, undefined)}
            className={`w-5 h-5 rounded-full bg-slate-100 border-2 ${!patient.colour ? 'border-slate-400' : 'border-transparent'}`}
            aria-label="Clear colour"
          />
          {COLOURS.map((c, i) => (
            <button
              key={i}
              onClick={e => handleColourSelect(e, i + 1)}
              className={`w-5 h-5 rounded-full ${c.dot} border-2 ${patient.colour === i + 1 ? 'border-slate-600' : 'border-transparent'}`}
              aria-label={`Colour ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
