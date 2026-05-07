import { useState } from 'react';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import { usePatientStore } from '../../store/patientStore';
import { useAuthStore } from '../../store/authStore';
import { useSettingsStore } from '../../store/settingsStore';
import { PatientCard } from './PatientCard';
import { PatientForm } from './PatientForm';
import { WardOrderModal } from './WardOrderModal';
import { SecurityModal } from '../vault/SecurityModal';
import { Modal } from '../ui/Modal';
import type { Patient } from '../../types';

function sortByWardBed(patients: Patient[], wardOrder: string[]): Patient[] {
  return [...patients].sort((a, b) => {
    const aWard = a.ward ?? '';
    const bWard = b.ward ?? '';
    const aIdx = wardOrder.indexOf(aWard);
    const bIdx = wardOrder.indexOf(bWard);

    if (aIdx !== -1 && bIdx !== -1) {
      if (aIdx !== bIdx) return aIdx - bIdx;
    } else if (aIdx !== -1) {
      return -1;
    } else if (bIdx !== -1) {
      return 1;
    } else {
      const wc = aWard.localeCompare(bWard, undefined, { sensitivity: 'base' });
      if (wc !== 0) return wc;
    }

    const bc = (a.bed ?? '').localeCompare(b.bed ?? '', undefined, { numeric: true, sensitivity: 'base' });
    if (bc !== 0) return bc;
    return a.order - b.order;
  });
}

export function PatientList() {
  const { patients, add, reorder } = usePatientStore();
  const lock = useAuthStore(s => s.lock);
  const wardOrder = useSettingsStore(s => s.wardOrder);
  const [showAdd, setShowAdd] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [showWardOrder, setShowWardOrder] = useState(false);
  const [showSecurity, setShowSecurity] = useState(false);

  const active = sortByWardBed(patients.filter(p => !p.archivedAt), wardOrder);
  const archived = patients.filter(p => p.archivedAt);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active: dragged, over } = event;
    if (!over || dragged.id === over.id) return;
    const oldIndex = active.findIndex(p => p.id === dragged.id);
    const newIndex = active.findIndex(p => p.id === over.id);
    const reordered = arrayMove(active, oldIndex, newIndex);
    reorder(reordered.map(p => p.id));
  };

  const today = new Date().toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' });

  // Build ward groups from already-sorted list
  const wardGroups: { ward: string; patients: Patient[] }[] = [];
  for (const p of active) {
    const label = p.ward || 'No ward';
    const last = wardGroups[wardGroups.length - 1];
    if (last && last.ward === label) {
      last.patients.push(p);
    } else {
      wardGroups.push({ ward: label, patients: [p] });
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-100 px-4 py-3 sticky top-0 z-20">
        <div className="max-w-xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-base font-bold text-slate-800">Ward Round</h1>
            <p className="text-xs text-slate-400">{today}</p>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setShowWardOrder(true)}
              className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              aria-label="Set ward order"
              title="Set ward order"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h10" />
              </svg>
            </button>
            <button
              onClick={() => setShowSecurity(true)}
              className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              aria-label="Security settings"
              title="Security settings"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
              </svg>
            </button>
            <button
              onClick={lock}
              className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              aria-label="Lock"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 py-4">
        {active.length === 0 && (
          <div className="text-center py-12 text-slate-400">
            <p className="text-sm">No patients on the list.</p>
            <p className="text-xs mt-1">Tap + to add the first patient.</p>
          </div>
        )}

        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={active.map(p => p.id)} strategy={verticalListSortingStrategy}>
            {wardGroups.map(group => (
              <div key={group.ward} className="mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {group.ward}
                  </span>
                  <div className="flex-1 h-px bg-slate-200" />
                  <span className="text-xs text-slate-400">{group.patients.length}</span>
                </div>
                <div className="space-y-2">
                  {group.patients.map(p => <PatientCard key={p.id} patient={p} />)}
                </div>
              </div>
            ))}
          </SortableContext>
        </DndContext>

        {archived.length > 0 && (
          <div className="mt-2">
            <button
              onClick={() => setShowArchived(v => !v)}
              className="text-xs text-slate-400 hover:text-slate-600 py-2"
            >
              {showArchived ? '▲' : '▼'} {archived.length} discharged
            </button>
            {showArchived && (
              <div className="space-y-2 mt-1">
                {archived.map(p => (
                  <div key={p.id} className="bg-white rounded-xl border border-slate-100 px-4 py-3 opacity-50">
                    <span className="text-xs text-slate-400 mr-2">
                      {[p.ward, p.bed].filter(Boolean).join(' · Bed ')}
                    </span>
                    <span className="font-semibold text-sm text-slate-600">{p.identifier}</span>
                    <span className="text-xs text-slate-400 ml-2">{p.primaryProblem}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      <button
        onClick={() => setShowAdd(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg flex items-center justify-center text-2xl transition-colors"
        aria-label="Add patient"
      >
        +
      </button>

      {showAdd && (
        <Modal title="Add patient" onClose={() => setShowAdd(false)}>
          <PatientForm
            onSubmit={async (data) => { await add(data); setShowAdd(false); }}
            onCancel={() => setShowAdd(false)}
            submitLabel="Add patient"
          />
        </Modal>
      )}

      {showWardOrder && <WardOrderModal onClose={() => setShowWardOrder(false)} />}
      {showSecurity && <SecurityModal onClose={() => setShowSecurity(false)} />}
    </div>
  );
}
