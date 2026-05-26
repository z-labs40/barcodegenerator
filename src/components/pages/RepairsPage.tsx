'use client';

import { getAllRepairs, getAllEquipment, addRepair, updateRepair, deleteRepair } from '@/lib/store';
import { RepairRecord, Equipment } from '@/lib/types';
import { useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { PlusCircle, Wrench, Trash2, ChevronDown } from 'lucide-react';

type RepairStatus = 'pending' | 'in_progress' | 'completed';

const STATUS_CLS: Record<RepairStatus, string> = {
  pending:     'text-slate-400 border-slate-400/30 bg-slate-400/10',
  in_progress: 'text-amber-400 border-amber-400/30 bg-amber-400/10',
  completed:   'text-green-400 border-green-400/30 bg-green-400/10',
};

const inputCls = "w-full px-3 py-2.5 rounded-xl bg-slate-800/60 border border-white/8 text-white text-sm placeholder:text-slate-600 focus:border-blue-500/50 transition-all";

export default function RepairsPage() {
  const searchParams = useSearchParams();
  const preId        = searchParams.get('equipmentId') ?? '';

  const [repairs,   setRepairs]   = useState<RepairRecord[]>([]);
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [showForm,  setShowForm]  = useState(!!preId);
  const [filter,    setFilter]    = useState<'all' | RepairStatus>('all');
  const [saving,    setSaving]    = useState(false);

  const [form, setForm] = useState({
    equipmentId:        preId,
    repairDate:         new Date().toISOString().split('T')[0],
    problemDescription: '',
    technicianName:     '',
    cost:               '0',
    status:             'pending' as RepairStatus,
    notes:              '',
  });

  const refresh = async () => {
    const [rp, eq] = await Promise.all([getAllRepairs(), getAllEquipment()]);
    setRepairs(rp);
    setEquipment(eq);
  };

  useEffect(() => { refresh(); }, []);

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.equipmentId || !form.problemDescription || !form.technicianName) return;
    setSaving(true);
    try {
      await addRepair({ ...form, cost: parseFloat(form.cost) || 0 });
      setForm({ equipmentId: '', repairDate: new Date().toISOString().split('T')[0], problemDescription: '', technicianName: '', cost: '0', status: 'pending', notes: '' });
      setShowForm(false);
      await refresh();
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (r: RepairRecord) => {
    const next: RepairStatus[] = ['pending', 'in_progress', 'completed'];
    const idx = next.indexOf(r.status as RepairStatus);
    await updateRepair(r.id, { status: next[(idx + 1) % 3] });
    await refresh();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this repair record?')) return;
    await deleteRepair(id);
    await refresh();
  };

  const eqName = (id: string) => equipment.find(e => e.id === id)?.name ?? id;

  const filtered = useMemo(() =>
    filter === 'all' ? repairs : repairs.filter(r => r.status === filter),
    [repairs, filter]
  );

  return (
    <div className="flex flex-col gap-6 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Repair History</h1>
          <p className="text-sm text-slate-500 mt-1">{repairs.length} records · {repairs.filter(r => r.status !== 'completed').length} open</p>
        </div>
        <button id="add-repair-btn" onClick={() => setShowForm(s => !s)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-medium hover:from-blue-500 hover:to-indigo-500 transition-all shadow-lg shadow-blue-600/25">
          <PlusCircle size={15} />
          {showForm ? 'Cancel' : 'Add Repair'}
        </button>
      </div>

      {/* Add form */}
      {showForm && (
        <div className="glass rounded-2xl p-6 fade-in">
          <h2 className="font-semibold text-slate-300 text-sm mb-5">New Repair Record</h2>
          <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-slate-400">Equipment *</label>
              <div className="relative">
                <select value={form.equipmentId} onChange={e => set('equipmentId', e.target.value)} className={inputCls} required>
                  <option value="">— Select equipment —</option>
                  {equipment.map(e => <option key={e.id} value={e.id}>{e.name} ({e.id})</option>)}
                </select>
                <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-slate-400">Repair Date *</label>
              <input type="date" value={form.repairDate} onChange={e => set('repairDate', e.target.value)} className={inputCls} required />
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label className="text-xs font-medium text-slate-400">Problem Description *</label>
              <textarea value={form.problemDescription} onChange={e => set('problemDescription', e.target.value)}
                placeholder="Describe the issue…" rows={2}
                className={`${inputCls} resize-none`} required />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-slate-400">Technician Name *</label>
              <input value={form.technicianName} onChange={e => set('technicianName', e.target.value)} placeholder="e.g. Ahmed Khan" className={inputCls} required />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-slate-400">Cost (₹)</label>
              <input type="number" value={form.cost} onChange={e => set('cost', e.target.value)} min={0} step={0.01} className={inputCls} />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-slate-400">Status</label>
              <select value={form.status} onChange={e => set('status', e.target.value)} className={inputCls}>
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-slate-400">Notes</label>
              <input value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Optional notes…" className={inputCls} />
            </div>

            <div className="sm:col-span-2 flex gap-3 pt-1">
              <button type="button" onClick={() => setShowForm(false)}
                className="flex-1 py-2.5 rounded-xl border border-white/10 text-slate-400 text-sm hover:bg-white/5 transition-all">
                Cancel
              </button>
              <button id="save-repair" type="submit" disabled={saving}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold hover:from-blue-500 hover:to-indigo-500 transition-all shadow-lg shadow-blue-600/25 disabled:opacity-60">
                {saving ? 'Saving…' : 'Save Record'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {(['all', 'pending', 'in_progress', 'completed'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
              filter === f
                ? 'bg-blue-600 border-blue-600 text-white'
                : 'border-white/8 text-slate-400 hover:text-white hover:bg-white/5'
            }`}>
            {f === 'all' ? 'All' : f.replace('_', ' ')}
            <span className="ml-1.5 text-[10px] opacity-70">
              {f === 'all' ? repairs.length : repairs.filter(r => r.status === f).length}
            </span>
          </button>
        ))}
      </div>

      {/* Records list */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-20 text-center">
          <Wrench size={32} className="text-slate-700" />
          <p className="text-slate-500 text-sm">No repair records found.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.slice().reverse().map(r => (
            <div key={r.id} className="glass rounded-2xl p-5 flex flex-col gap-3 hover:border-white/10 transition-all">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <Link href={`/equipment/${r.equipmentId}`}
                    className="font-semibold text-white text-sm hover:text-blue-300 transition-colors">
                    {eqName(r.equipmentId)}
                  </Link>
                  <p className="text-xs font-mono text-slate-500 mt-0.5">{r.id} · {r.repairDate?.toString().split('T')[0]}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => toggleStatus(r)}
                    className={`text-xs px-2.5 py-1 rounded-full border cursor-pointer hover:opacity-80 transition-all ${STATUS_CLS[r.status as RepairStatus]}`}>
                    {r.status.replace('_', ' ')}
                  </button>
                  <button onClick={() => handleDelete(r.id)}
                    className="p-1.5 text-slate-600 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              <p className="text-sm text-slate-300">{r.problemDescription}</p>

              <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                <span>👷 {r.technicianName}</span>
                <span>💰 ₹{r.cost?.toLocaleString('en-IN')}</span>
                {r.notes && <span>📝 {r.notes}</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
