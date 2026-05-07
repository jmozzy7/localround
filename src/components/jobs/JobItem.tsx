import { useJobStore } from '../../store/jobStore';
import type { Job, JobStatus } from '../../types';

const statusConfig: Record<JobStatus, { label: string; color: string; next: JobStatus }> = {
  'pending':     { label: 'Pending',     color: 'bg-slate-100 text-slate-600',   next: 'in-progress' },
  'in-progress': { label: 'In progress', color: 'bg-blue-100 text-blue-700',     next: 'done' },
  'done':        { label: 'Done',        color: 'bg-green-100 text-green-700',   next: 'pending' },
  'deferred':    { label: 'Deferred',    color: 'bg-amber-100 text-amber-700',   next: 'pending' },
};

const priorityDot: Record<Job['priority'], string> = {
  routine: 'bg-slate-300',
  urgent:  'bg-orange-400',
  stat:    'bg-red-500',
};

interface Props { job: Job }

export function JobItem({ job }: Props) {
  const { setStatus, remove } = useJobStore();
  const cfg = statusConfig[job.status];

  return (
    <div className={`flex items-start gap-3 p-3 rounded-xl border ${job.status === 'done' ? 'opacity-50 border-slate-100 bg-slate-50' : 'bg-white border-slate-100'}`}>
      <div className="flex items-center gap-1.5 pt-0.5">
        <span className={`w-2 h-2 rounded-full flex-shrink-0 ${priorityDot[job.priority]}`} />
        <button
          onClick={() => setStatus(job.id, cfg.next)}
          className={`text-xs px-2 py-0.5 rounded-full font-medium whitespace-nowrap ${cfg.color}`}
          title="Click to advance status"
        >
          {cfg.label}
        </button>
      </div>
      <span className={`flex-1 text-sm text-slate-700 ${job.status === 'done' ? 'line-through text-slate-400' : ''}`}>
        {job.text}
      </span>
      <div className="flex gap-1">
        {job.status !== 'done' && (
          <button
            onClick={() => setStatus(job.id, 'deferred')}
            className="p-1 text-slate-300 hover:text-amber-500"
            title="Defer"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </button>
        )}
        <button
          onClick={() => remove(job.id)}
          className="p-1 text-slate-300 hover:text-red-500"
          title="Delete"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}
