'use client';

import { use } from 'react';
import { getEquipmentById, deleteEquipment, getRepairsByEquipment, STATUS_COLORS, STATUS_LABELS } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  ArrowLeft, Edit, Trash2, QrCode, Barcode, PrinterCheck, Calendar,
  MapPin, DollarSign, Tag, Wrench, PlusCircle, AlertTriangle
} from 'lucide-react';
import { Equipment, RepairRecord } from '@/lib/types';
import BarcodeDisplay from '@/components/ui/BarcodeDisplay';
import QRDisplay from '@/components/ui/QRDisplay';
import { useAuth } from '@/contexts/AuthContext';

export default function EquipmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id }   = use(params);
  const router   = useRouter();
  const printRef = useRef<HTMLDivElement>(null);
  const { user, isAdmin } = useAuth();

  const [equipment, setEquipment] = useState<Equipment | null>(null);
  const [repairs, setRepairs]     = useState<RepairRecord[]>([]);
  const [codeType, setCodeType]   = useState<'barcode' | 'qrcode'>('barcode');
  const [deleting, setDeleting]   = useState(false);
  const [confirm,  setConfirm]    = useState(false);

  useEffect(() => {
    (async () => {
      const eq = await getEquipmentById(id);
      if (!eq) { router.replace(user ? '/equipment' : '/scan'); return; }
      setEquipment(eq);
      const rp = await getRepairsByEquipment(id);
      setRepairs(rp);
    })();
  }, [id, router, user]);

  if (!equipment) return (
    <div className="flex justify-center items-center h-64">
      <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const detailUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/equipment/${id}`;
  const statusCls = STATUS_COLORS[equipment.status];
  const isExpired = new Date(equipment.warrantyExpiry) < new Date();

  const handleDelete = async () => {
    if (!confirm) { setConfirm(true); return; }
    setDeleting(true);
    await deleteEquipment(id);
    router.push('/equipment');
  };

  const handlePrint = () => window.print();

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6 fade-in">
      {/* Back + actions */}
      <div className="flex items-center justify-between flex-wrap gap-3 no-print">
        <div className="flex items-center gap-3">
          <Link href={user ? "/equipment" : "/scan"} className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-all">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-white">{equipment.name}</h1>
            <p className="text-xs text-slate-500 font-mono mt-0.5">{equipment.id}</p>
          </div>
        </div>
        {isAdmin && (
          <div className="flex items-center gap-2">
            <button onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 border border-white/8 text-sm transition-all">
              <PrinterCheck size={14} /> Print
            </button>
            <Link href={`/equipment/${id}/edit`}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-blue-400 hover:text-blue-300 bg-blue-400/10 border border-blue-400/20 text-sm transition-all">
              <Edit size={14} /> Edit
            </Link>
            <button onClick={handleDelete} disabled={deleting}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm transition-all border ${
                confirm
                  ? 'text-white bg-red-600 border-red-600 animate-pulse'
                  : 'text-red-400 hover:text-red-300 bg-red-400/10 border-red-400/20'
              }`}>
              <Trash2 size={14} />
              {deleting ? 'Deleting…' : confirm ? 'Confirm?' : 'Delete'}
            </button>
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Code Panel */}
        <div className="glass rounded-2xl p-5 flex flex-col items-center gap-4">
          {/* Toggle */}
          <div className="flex gap-1 bg-slate-800/60 rounded-xl p-1 w-full no-print">
            {[
              { v: 'barcode', label: 'Barcode', icon: <Barcode size={13} /> },
              { v: 'qrcode',  label: 'QR Code', icon: <QrCode size={13} /> },
            ].map(({ v, label, icon }) => (
              <button key={v} onClick={() => setCodeType(v as 'barcode' | 'qrcode')}
                className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  codeType === v ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}>
                {icon}{label}
              </button>
            ))}
          </div>

          {/* Code display */}
          <div ref={printRef} className="w-full flex flex-col items-center gap-2">
            <div className="print-only mb-2">
              <p className="font-bold text-center text-black text-sm">{equipment.name}</p>
              <p className="text-center text-xs text-gray-600">{equipment.id}</p>
            </div>
            {codeType === 'barcode'
              ? <BarcodeDisplay value={equipment.id} height={70} width={2} className="max-w-full" />
              : <QRDisplay value={detailUrl} size={150} />
            }
            <p className="text-xs text-slate-500 text-center font-mono">{equipment.id}</p>
          </div>

          {isAdmin && (
            <Link href={`/generate?id=${equipment.id}`}
              className="no-print mt-auto w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-medium hover:bg-blue-500/20 transition-all">
              <QrCode size={13} /> Generate Label
            </Link>
          )}
        </div>

        {/* Details Panel */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          {/* Status */}
          <div className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-slate-300 text-sm">Equipment Details</h2>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${statusCls}`}>
                {STATUS_LABELS[equipment.status]}
              </span>
            </div>
            <div className="grid sm:grid-cols-2 gap-x-6 gap-y-3">
              {[
                { icon: <Tag size={13} />,      label: 'Serial Number', value: equipment.serialNumber },
                { icon: <MapPin size={13} />,    label: 'Lab', value: equipment.labName },
                { icon: <MapPin size={13} />,    label: 'Location', value: equipment.location || '—' },
                { icon: <Wrench size={13} />,    label: 'Manufacturer', value: equipment.manufacturer || '—' },
                { icon: <Wrench size={13} />,    label: 'Model', value: equipment.model || '—' },
                { icon: <DollarSign size={13} />,label: 'Purchase Cost', value: equipment.purchaseCost ? `₹${equipment.purchaseCost.toLocaleString('en-IN')}` : '—' },
                { icon: <Calendar size={13} />,  label: 'Purchase Date', value: equipment.purchaseDate ? new Date(equipment.purchaseDate).toLocaleDateString('en-IN') : '—' },
                { icon: <Calendar size={13} />,  label: 'Warranty Expiry', value: equipment.warrantyExpiry ? new Date(equipment.warrantyExpiry).toLocaleDateString('en-IN') : '—', cls: isExpired ? 'text-red-400' : '' },
              ].map(({ icon, label, value, cls }) => (
                <div key={label} className="flex items-start gap-2">
                  <span className="text-slate-600 mt-0.5 shrink-0">{icon}</span>
                  <div>
                    <p className="text-xs text-slate-500">{label}</p>
                    <p className={`text-sm text-slate-200 font-medium mt-0.5 ${cls ?? ''}`}>{value}</p>
                  </div>
                </div>
              ))}
            </div>
            {equipment.description && (
              <div className="mt-4 pt-4 border-t border-white/5">
                <p className="text-xs text-slate-500 mb-1">Description</p>
                <p className="text-sm text-slate-300">{equipment.description}</p>
              </div>
            )}
            {isExpired && (
              <div className="mt-4 flex items-center gap-2 text-xs text-amber-400 bg-amber-400/10 border border-amber-400/20 rounded-xl px-3 py-2">
                <AlertTriangle size={13} /> Warranty has expired
              </div>
            )}
          </div>

          {/* Repairs */}
          <div className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-slate-300 text-sm">Repair History</h2>
              {isAdmin && (
                <Link href={`/repairs?equipmentId=${id}`}
                  className="flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 transition-colors">
                  <PlusCircle size={13} /> Add Record
                </Link>
              )}
            </div>
            {repairs.length === 0 ? (
              <p className="text-sm text-slate-600 text-center py-4">No repair records.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {repairs.map(r => (
                  <div key={r.id} className="p-3 rounded-xl bg-slate-800/40 flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-slate-500">{r.repairDate}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full border ${
                        r.status === 'completed' ? 'text-green-400 border-green-400/30 bg-green-400/10'
                        : r.status === 'in_progress' ? 'text-amber-400 border-amber-400/30 bg-amber-400/10'
                        : 'text-slate-400 border-slate-400/30 bg-slate-400/10'
                      }`}>{r.status.replace('_', ' ')}</span>
                    </div>
                    <p className="text-sm text-slate-300">{r.problemDescription}</p>
                    <div className="flex gap-4 text-xs text-slate-500">
                      <span>Tech: {r.technicianName}</span>
                      <span>Cost: ₹{r.cost}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
