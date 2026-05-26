'use client';

import { getAllEquipment, getAllRepairs, STATUS_LABELS } from '@/lib/store';
import { Equipment, EquipmentStatus } from '@/lib/types';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Package, Wrench, AlertTriangle, CheckCircle, TrendingUp, BarChart3, PlusCircle, Eye
} from 'lucide-react';
import BarcodeDisplay from '@/components/ui/BarcodeDisplay';

interface StatCardProps {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
  sub?: string;
}

function StatCard({ label, value, icon, color, sub }: StatCardProps) {
  return (
    <div className="glass rounded-2xl p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-2xl font-bold text-white">{value}</p>
        <p className="text-xs text-slate-500">{label}</p>
        {sub && <p className="text-xs text-slate-600 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [equipment, setEquipment]         = useState<Equipment[]>([]);
  const [repairCount, setRepairCount]     = useState(0);
  const [pendingRepairs, setPending]      = useState(0);

  useEffect(() => {
    (async () => {
      const [eq, rp] = await Promise.all([getAllEquipment(), getAllRepairs()]);
      setEquipment(eq);
      setRepairCount(rp.length);
      setPending(rp.filter(r => r.status !== 'completed').length);
    })();
  }, []);

  const byStatus = (status: EquipmentStatus) => equipment.filter(e => e.status === status).length;
  const recent = equipment.slice(-4).reverse();

  return (
    <div className="flex flex-col gap-8 fade-in">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">Overview of your laboratory equipment</p>
        </div>
        <Link href="/equipment/new"
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-medium hover:from-blue-500 hover:to-indigo-500 transition-all shadow-lg shadow-blue-600/25">
          <PlusCircle size={15} />
          Add Equipment
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Equipment" value={equipment.length} icon={<Package size={20} className="text-blue-400" />} color="bg-blue-500/10" />
        <StatCard label="Active Units" value={byStatus('active')} icon={<CheckCircle size={20} className="text-green-400" />} color="bg-green-500/10" />
        <StatCard label="Under Repair" value={byStatus('under_repair')} icon={<Wrench size={20} className="text-amber-400" />} color="bg-amber-500/10" />
        <StatCard label="Open Repairs" value={pendingRepairs} icon={<AlertTriangle size={20} className="text-red-400" />} color="bg-red-500/10" sub={`${repairCount} total`} />
      </div>

      {/* Status breakdown + recent */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Status breakdown */}
        <div className="glass rounded-2xl p-5 flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <BarChart3 size={16} className="text-slate-400" />
            <h2 className="font-semibold text-slate-300 text-sm">Status Breakdown</h2>
          </div>
          <div className="flex flex-col gap-3">
            {(['active', 'inactive', 'under_repair', 'retired'] as EquipmentStatus[]).map(status => {
              const count = byStatus(status);
              const pct   = equipment.length ? Math.round((count / equipment.length) * 100) : 0;
              const bar: Record<EquipmentStatus, string> = {
                active: 'bg-green-500',
                inactive: 'bg-slate-500',
                under_repair: 'bg-amber-500',
                retired: 'bg-red-500',
              };
              return (
                <div key={status}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">{STATUS_LABELS[status]}</span>
                    <span className="text-slate-500">{count}</span>
                  </div>
                  <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div className={`h-full ${bar[status]} rounded-full transition-all`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent equipment */}
        <div className="lg:col-span-2 glass rounded-2xl p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp size={16} className="text-slate-400" />
              <h2 className="font-semibold text-slate-300 text-sm">Recently Added</h2>
            </div>
            <Link href="/equipment" className="text-xs text-blue-400 hover:text-blue-300">View all →</Link>
          </div>
          <div className="flex flex-col gap-2">
            {recent.length === 0 && (
              <p className="text-sm text-slate-600 text-center py-6">No equipment yet.</p>
            )}
            {recent.map(eq => (
              <div key={eq.id} className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/40 hover:bg-slate-800/60 transition-colors">
                <div className="shrink-0 bg-slate-900/60 rounded-lg px-2 py-1 overflow-hidden">
                  <BarcodeDisplay value={eq.id} height={24} width={1} displayValue={false} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{eq.name}</p>
                  <p className="text-xs text-slate-500">{eq.labName} · {eq.id}</p>
                </div>
                <Link href={`/equipment/${eq.id}`}
                  className="shrink-0 p-1.5 text-slate-500 hover:text-blue-400 hover:bg-blue-400/10 rounded-lg transition-all">
                  <Eye size={14} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick links */}
      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { href: '/generate', label: 'Generate Codes', desc: 'Create barcode & QR labels', color: 'from-blue-600/20 to-indigo-600/20 border-blue-500/20 hover:border-blue-500/40' },
          { href: '/scan',     label: 'Scan Equipment', desc: 'Use webcam to scan codes',   color: 'from-green-600/20 to-emerald-600/20 border-green-500/20 hover:border-green-500/40' },
          { href: '/repairs',  label: 'Repair History', desc: 'Track maintenance records',  color: 'from-amber-600/20 to-orange-600/20 border-amber-500/20 hover:border-amber-500/40' },
        ].map(item => (
          <Link key={item.href} href={item.href}
            className={`glass-light bg-gradient-to-br ${item.color} rounded-2xl p-5 border transition-all duration-200 hover:scale-[1.01]`}>
            <p className="font-semibold text-white text-sm">{item.label}</p>
            <p className="text-xs text-slate-500 mt-1">{item.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
