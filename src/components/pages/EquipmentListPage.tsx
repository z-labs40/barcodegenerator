'use client';

import { getAllEquipment } from '@/lib/store';
import { Equipment, EquipmentStatus } from '@/lib/types';
import { useEffect, useState, useMemo } from 'react';
import EquipmentCard from '@/components/ui/EquipmentCard';
import Link from 'next/link';
import { PlusCircle, Search, SlidersHorizontal } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const STATUSES: { value: string; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'under_repair', label: 'Under Repair' },
  { value: 'retired', label: 'Retired' },
];

export default function EquipmentListPage() {
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [query, setQuery]         = useState('');
  const [statusFilter, setStatus] = useState('all');
  const [labFilter, setLab]       = useState('all');
  const { isAdmin }               = useAuth();

  useEffect(() => { getAllEquipment().then(setEquipment); }, []);

  const labs = useMemo(() =>
    ['all', ...Array.from(new Set(equipment.map(e => e.labName)))], [equipment]);

  const filtered = useMemo(() => {
    return equipment.filter(e => {
      const matchQuery  = !query || [e.name, e.id, e.serialNumber, e.manufacturer ?? '', e.model ?? '']
        .join(' ').toLowerCase().includes(query.toLowerCase());
      const matchStatus = statusFilter === 'all' || e.status === statusFilter;
      const matchLab    = labFilter === 'all' || e.labName === labFilter;
      return matchQuery && matchStatus && matchLab;
    });
  }, [equipment, query, statusFilter, labFilter]);

  return (
    <div className="flex flex-col gap-6 fade-in">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Equipment</h1>
          <p className="text-sm text-slate-500 mt-1">{equipment.length} items registered</p>
        </div>
        {isAdmin && (
          <Link href="/equipment/new"
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-medium hover:from-blue-500 hover:to-indigo-500 transition-all shadow-lg shadow-blue-600/25">
            <PlusCircle size={15} />
            Add Equipment
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="glass rounded-2xl p-4 flex flex-wrap items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            id="equipment-search"
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search by name, ID, serial…"
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-800/60 border border-white/8 text-white text-sm placeholder:text-slate-600 focus:border-blue-500/50 transition-all"
          />
        </div>

        <div className="flex items-center gap-2">
          <SlidersHorizontal size={14} className="text-slate-500" />

          {/* Status filter */}
          <select
            value={statusFilter}
            onChange={e => setStatus(e.target.value)}
            className="py-2 px-3 rounded-xl bg-slate-800/60 border border-white/8 text-sm text-slate-300 focus:border-blue-500/50 transition-all appearance-none cursor-pointer"
          >
            {STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>

          {/* Lab filter */}
          <select
            value={labFilter}
            onChange={e => setLab(e.target.value)}
            className="py-2 px-3 rounded-xl bg-slate-800/60 border border-white/8 text-sm text-slate-300 focus:border-blue-500/50 transition-all appearance-none cursor-pointer"
          >
            {labs.map(l => <option key={l} value={l}>{l === 'all' ? 'All Labs' : l}</option>)}
          </select>
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-20 text-center">
          <p className="text-slate-500 text-sm">No equipment matches your filters.</p>
          {query && (
            <button onClick={() => setQuery('')} className="text-xs text-blue-400 hover:text-blue-300">
              Clear search
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map(eq => <EquipmentCard key={eq.id} equipment={eq} />)}
        </div>
      )}
    </div>
  );
}
