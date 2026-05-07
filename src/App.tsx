import { useEffect } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { usePatientStore } from './store/patientStore';
import { useJobStore } from './store/jobStore';
import { useEncounterStore } from './store/encounterStore';
import { useSettingsStore } from './store/settingsStore';
import { VaultSetup } from './components/vault/VaultSetup';
import { VaultUnlock } from './components/vault/VaultUnlock';
import { AutoLock } from './components/AutoLock';
import { PatientList } from './components/patients/PatientList';
import { PatientDetail } from './components/patients/PatientDetail';

function DataLoader({ children }: { children: React.ReactNode }) {
  const loadPatients = usePatientStore(s => s.load);
  const loadJobs = useJobStore(s => s.load);
  const loadEncounters = useEncounterStore(s => s.load);
  const loadSettings = useSettingsStore(s => s.load);

  useEffect(() => {
    Promise.all([loadPatients(), loadJobs(), loadEncounters(), loadSettings()]);
  }, []);

  return <>{children}</>;
}

export function App() {
  const { status, checkVault } = useAuthStore();

  useEffect(() => { checkVault(); }, []);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-slate-400 text-sm">Loading…</div>
      </div>
    );
  }

  if (status === 'needs-setup') return <VaultSetup />;
  if (status === 'locked') return <VaultUnlock />;

  return (
    <DataLoader>
      <AutoLock />
      <HashRouter>
        <Routes>
          <Route path="/" element={<PatientList />} />
          <Route path="/patient/:id" element={<PatientDetail />} />
        </Routes>
      </HashRouter>
    </DataLoader>
  );
}

export default App;
