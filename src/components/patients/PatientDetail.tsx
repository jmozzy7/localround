import { useState, type ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { usePatientStore } from '../../store/patientStore';
import { useJobStore } from '../../store/jobStore';
import { PatientForm } from './PatientForm';
import { JobItem } from '../jobs/JobItem';
import { JobForm } from '../jobs/JobForm';
import { EncounterList } from '../encounters/EncounterList';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

type Tab = 'overview' | 'jobs' | 'notes';

export function PatientDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { patients, update, archive } = usePatientStore();
  const { jobs } = useJobStore();

  const patient = patients.find(p => p.id === id);
  const [tab, setTab] = useState<Tab>('overview');
  const [editing, setEditing] = useState(false);
  const [addingJob, setAddingJob] = useState(false);
  const [confirmArchive, setConfirmArchive] = useState(false);

  if (!patient) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center text-slate-400">
          <p>Patient not found.</p>
          <button onClick={() => navigate('/')} className="text-blue-600 text-sm mt-2">Back to list</button>
        </div>
      </div>
    );
  }

  const patientJobs = jobs.filter(j => j.patientId === id).sort((a, b) => a.createdAt - b.createdAt);
  const pendingJobs = patientJobs.filter(j => j.status !== 'done' && j.status !== 'deferred');

  const handleArchive = async () => {
    await archive(patient.id);
    navigate('/');
  };

  const tabClass = (t: Tab) =>
    `flex-1 py-2.5 text-sm font-medium transition-colors ${tab === t ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-400 hover:text-slate-600'}`;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-100 px-4 py-3 sticky top-0 z-20">
        <div className="max-w-xl mx-auto flex items-center gap-3">
          <button onClick={() => navigate('/')} className="p-1.5 -ml-1.5 text-slate-400 hover:text-slate-600">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              {(patient.ward || patient.bed) && (
                <h1 className="text-base font-bold text-slate-800">
                  {[patient.ward, patient.bed].filter(Boolean).join(' · Bed ')}
                </h1>
              )}
              {patient.identifier && (
                <span className="text-sm text-slate-500 truncate">{patient.identifier}</span>
              )}
              <span className="text-xs text-slate-400 shrink-0">
                {patient.dob ? formatDob(patient.dob) : `${patient.age}yo`}
                {patient.sex !== 'Other' ? ` ${patient.sex}` : ''}
              </span>
              {patient.urNumber && (
                <span className="text-xs text-slate-400 shrink-0">UR {patient.urNumber}</span>
              )}
            </div>
            <p className="text-xs text-slate-500 truncate">{patient.primaryProblem}</p>
          </div>
          <button
            onClick={() => setEditing(true)}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg"
            aria-label="Edit patient"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="max-w-xl mx-auto flex border-t border-slate-50 mt-2 -mb-3">
          <button className={tabClass('overview')} onClick={() => setTab('overview')}>Overview</button>
          <button className={tabClass('jobs')} onClick={() => setTab('jobs')}>
            Jobs {pendingJobs.length > 0 && <span className="ml-1 text-xs bg-orange-100 text-orange-600 px-1.5 py-0.5 rounded-full">{pendingJobs.length}</span>}
          </button>
          <button className={tabClass('notes')} onClick={() => setTab('notes')}>Notes</button>
        </div>
      </header>

      <main className="max-w-xl mx-auto w-full px-4 py-5 flex-1">
        {tab === 'overview' && (
          <div className="space-y-4">
            {(patient.dob || patient.urNumber) && (
              <div className="bg-white rounded-xl border border-slate-100 px-4 py-3 flex flex-wrap gap-x-6 gap-y-1">
                {patient.dob && (
                  <div>
                    <span className="text-xs text-slate-400 uppercase tracking-wide mr-1.5">DOB</span>
                    <span className="text-sm text-slate-700">{formatDob(patient.dob)}</span>
                  </div>
                )}
                {patient.urNumber && (
                  <div>
                    <span className="text-xs text-slate-400 uppercase tracking-wide mr-1.5">UR</span>
                    <span className="text-sm text-slate-700 font-mono">{patient.urNumber}</span>
                  </div>
                )}
              </div>
            )}
            <Section title="Active issues">
              <p className="text-sm text-slate-700 whitespace-pre-wrap">{patient.activeIssues || <span className="text-slate-400">None recorded</span>}</p>
            </Section>
            <Section title="Background">
              <p className="text-sm text-slate-700 whitespace-pre-wrap">{patient.relevantBackground || <span className="text-slate-400">None recorded</span>}</p>
            </Section>
            {!patient.archivedAt && (
              <Button variant="secondary" onClick={() => setConfirmArchive(true)} className="w-full justify-center text-slate-500">
                Discharge from list
              </Button>
            )}
          </div>
        )}

        {tab === 'jobs' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400 uppercase tracking-wide">Jobs</span>
              <Button variant="ghost" onClick={() => setAddingJob(true)} className="text-blue-600 text-xs px-2 py-1">
                + Add job
              </Button>
            </div>
            {patientJobs.length === 0 && (
              <p className="text-sm text-slate-400 text-center py-6">No jobs for this patient.</p>
            )}
            {patientJobs.map(j => <JobItem key={j.id} job={j} />)}
          </div>
        )}

        {tab === 'notes' && (
          <EncounterList patientId={patient.id} />
        )}
      </main>

      {editing && (
        <Modal title="Edit patient" onClose={() => setEditing(false)}>
          <PatientForm
            initial={patient}
            onSubmit={async (data) => { await update(patient.id, data); setEditing(false); }}
            onCancel={() => setEditing(false)}
            submitLabel="Save changes"
          />
        </Modal>
      )}

      {addingJob && (
        <Modal title="Add job" onClose={() => setAddingJob(false)}>
          <JobForm patientId={patient.id} onDone={() => setAddingJob(false)} />
        </Modal>
      )}

      {confirmArchive && (
        <Modal title="Discharge patient" onClose={() => setConfirmArchive(false)}>
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              Remove <strong>{patient.identifier}</strong> from the active ward round list?
              Their data will be retained in the archive.
            </p>
            <div className="flex gap-3">
              <Button variant="secondary" onClick={() => setConfirmArchive(false)} className="flex-1 justify-center">Cancel</Button>
              <Button variant="danger" onClick={handleArchive} className="flex-1 justify-center">Discharge</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

function formatDob(dob: string): string {
  const d = new Date(dob + 'T00:00:00');
  return d.toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' });
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="bg-white rounded-xl border border-slate-100 p-4 space-y-2">
      <h3 className="text-xs font-medium text-slate-400 uppercase tracking-wide">{title}</h3>
      {children}
    </div>
  );
}
