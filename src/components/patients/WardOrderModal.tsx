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
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useSettingsStore } from '../../store/settingsStore';
import { usePatientStore } from '../../store/patientStore';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

function WardRow({ ward, onRemove }: { ward: string; onRemove: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: ward });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.4 : 1 };

  return (
    <div ref={setNodeRef} style={style} className="flex items-center gap-2 bg-white border border-slate-100 rounded-xl px-3 py-2.5">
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
      <span className="flex-1 text-sm font-medium text-slate-700">{ward}</span>
      <button
        onClick={onRemove}
        className="text-slate-300 hover:text-red-400 p-0.5"
        aria-label={`Remove ${ward}`}
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}

interface Props { onClose: () => void }

export function WardOrderModal({ onClose }: Props) {
  const { wardOrder, saveWardOrder } = useSettingsStore();
  const patients = usePatientStore(s => s.patients);

  // Merge: saved order first, then any patient wards not yet in the list
  const patientWards = [...new Set(
    patients.filter(p => !p.archivedAt && p.ward).map(p => p.ward)
  )];
  const initial = [
    ...wardOrder,
    ...patientWards.filter(w => !wardOrder.includes(w)),
  ];

  const [order, setOrder] = useState<string[]>(initial);
  const [newWard, setNewWard] = useState('');
  const [saving, setSaving] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = order.indexOf(active.id as string);
    const newIdx = order.indexOf(over.id as string);
    setOrder(o => arrayMove(o, oldIdx, newIdx));
  };

  const addWard = () => {
    const name = newWard.trim();
    if (!name || order.includes(name)) return;
    setOrder(o => [...o, name]);
    setNewWard('');
  };

  const save = async () => {
    setSaving(true);
    await saveWardOrder(order);
    setSaving(false);
    onClose();
  };

  return (
    <Modal title="Ward order" onClose={onClose}>
      <div className="space-y-4">
        <p className="text-xs text-slate-500">
          Drag wards into the order you want them to appear on the list. Wards not listed here will appear after, sorted alphabetically.
        </p>

        {order.length === 0 && (
          <p className="text-sm text-slate-400 text-center py-4">No wards added yet.</p>
        )}

        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={order} strategy={verticalListSortingStrategy}>
            <div className="space-y-1.5">
              {order.map(ward => (
                <WardRow
                  key={ward}
                  ward={ward}
                  onRemove={() => setOrder(o => o.filter(w => w !== ward))}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>

        {/* Add new ward */}
        <div className="flex gap-2">
          <input
            className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            placeholder="Add ward (e.g. ICU, ED, 6B)"
            value={newWard}
            onChange={e => setNewWard(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addWard(); } }}
          />
          <Button variant="secondary" onClick={addWard} disabled={!newWard.trim()}>
            Add
          </Button>
        </div>

        <div className="flex gap-3 pt-1">
          <Button variant="secondary" onClick={onClose} className="flex-1 justify-center">Cancel</Button>
          <Button onClick={save} loading={saving} className="flex-1 justify-center">Save order</Button>
        </div>
      </div>
    </Modal>
  );
}
