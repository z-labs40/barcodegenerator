'use client';

import { addEquipment, updateEquipment, getEquipmentById } from '@/lib/store';
import { Equipment, EquipmentStatus } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Save, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

interface Props { equipmentId?: string; }

const STATUSES: { value: EquipmentStatus; label: string }[] = [
  { value: 'active',       label: 'Active' },
  { value: 'inactive',     label: 'Inactive' },
  { value: 'under_repair', label: 'Under Repair' },
  { value: 'retired',      label: 'Retired' },
];

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-medium text-slate-400">{label}</label>
      {children}
    </div>
  );
}

const inputCls = "w-full px-3 py-2.5 rounded-xl bg-slate-800/60 border border-white/8 text-white text-sm placeholder:text-slate-600 focus:border-blue-500/50 focus:bg-slate-800/80 transition-all";

// Convert ISO date string "2023-11-01T00:00:00.000Z" → "2023-11-01" for <input type="date">
function toDateInput(val: string | undefined): string {
  if (!val) return '';
  return val.split('T')[0];
}

export default function EquipmentForm({ equipmentId }: Props) {
  const router  = useRouter();
  const isEdit  = !!equipmentId;
  const [saving, setSaving] = useState(false);
  const [error,  setError]  = useState('');

  const [form, setForm] = useState({
    name: '', serialNumber: '', labName: '', purchaseDate: '',
    warrantyExpiry: '', status: 'active' as EquipmentStatus,
    description: '', manufacturer: '', model: '',
    purchaseCost: '', location: '',
  });

  useEffect(() => {
    if (equipmentId) {
      getEquipmentById(equipmentId).then(eq => {
        if (eq) setForm({
          name: eq.name, serialNumber: eq.serialNumber, labName: eq.labName,
          purchaseDate: toDateInput(eq.purchaseDate),
          warrantyExpiry: toDateInput(eq.warrantyExpiry),
          status: eq.status, description: eq.description ?? '',
          manufacturer: eq.manufacturer ?? '', model: eq.model ?? '',
          purchaseCost: eq.purchaseCost?.toString() ?? '', location: eq.location ?? '',
        });
      });
    }
  }, [equipmentId]);

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.name || !form.serialNumber || !form.labName) {
      setError('Name, serial number and lab name are required.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        purchaseCost: form.purchaseCost ? parseFloat(form.purchaseCost) : undefined,
      };
      if (isEdit) await updateEquipment(equipmentId, payload);
      else        await addEquipment(payload as Omit<Equipment, 'id' | 'createdAt' | 'updatedAt'>);
      router.push('/equipment');
    } catch (err: any) {
      setError(err.message || 'Failed to save equipment.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto fade-in">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/equipment" className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-all">
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-white">{isEdit ? 'Edit Equipment' : 'Add Equipment'}</h1>
          <p className="text-xs text-slate-500 mt-0.5">{isEdit ? 'Update equipment details' : 'Register a new lab equipment item'}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="glass rounded-2xl p-6 flex flex-col gap-5">
        {/* Section: Basic */}
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">Basic Information</p>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Equipment Name *">
              <input id="eq-name" value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Digital Oscilloscope" className={inputCls} required />
            </Field>
            <Field label="Serial Number *">
              <input id="eq-serial" value={form.serialNumber} onChange={e => set('serialNumber', e.target.value)} placeholder="e.g. OSC-2024-XK9" className={inputCls} required />
            </Field>
            <Field label="Lab Name *">
              <input id="eq-lab" value={form.labName} onChange={e => set('labName', e.target.value)} placeholder="e.g. Electronics Lab A" className={inputCls} required />
            </Field>
            <Field label="Status">
              <select id="eq-status" value={form.status} onChange={e => set('status', e.target.value)} className={inputCls}>
                {STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </Field>
            <Field label="Location">
              <input id="eq-location" value={form.location} onChange={e => set('location', e.target.value)} placeholder="e.g. Shelf 3, Row 2" className={inputCls} />
            </Field>
            <Field label="Description">
              <input id="eq-desc" value={form.description} onChange={e => set('description', e.target.value)} placeholder="Short description…" className={inputCls} />
            </Field>
          </div>
        </div>

        {/* Section: Manufacturer */}
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">Manufacturer &amp; Purchase</p>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Manufacturer">
              <input value={form.manufacturer} onChange={e => set('manufacturer', e.target.value)} placeholder="e.g. Tektronix" className={inputCls} />
            </Field>
            <Field label="Model">
              <input value={form.model} onChange={e => set('model', e.target.value)} placeholder="e.g. TBS2000B" className={inputCls} />
            </Field>
            <Field label="Purchase Date">
              <input id="eq-purchase" type="date" value={form.purchaseDate} onChange={e => set('purchaseDate', e.target.value)} className={inputCls} />
            </Field>
            <Field label="Warranty Expiry">
              <input id="eq-warranty" type="date" value={form.warrantyExpiry} onChange={e => set('warrantyExpiry', e.target.value)} className={inputCls} />
            </Field>
            <Field label="Purchase Cost (₹)">
              <input type="number" value={form.purchaseCost} onChange={e => set('purchaseCost', e.target.value)} placeholder="0.00" className={inputCls} min={0} step={0.01} />
            </Field>
          </div>
        </div>

        {error && <p className="text-xs text-red-400 bg-red-400/10 border border-red-400/20 rounded-xl px-4 py-2">{error}</p>}

        <div className="flex gap-3 pt-2">
          <Link href="/equipment"
            className="flex-1 py-2.5 rounded-xl border border-white/10 text-slate-400 text-sm text-center hover:bg-white/5 transition-all">
            Cancel
          </Link>
          <button id="save-equipment" type="submit" disabled={saving}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold hover:from-blue-500 hover:to-indigo-500 transition-all disabled:opacity-60 shadow-lg shadow-blue-600/25">
            <Save size={14} />
            {saving ? 'Saving…' : (isEdit ? 'Update' : 'Save Equipment')}
          </button>
        </div>
      </form>
    </div>
  );
}
