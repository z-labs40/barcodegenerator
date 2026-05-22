'use client';

import { Equipment } from '@/lib/types';
import { STATUS_COLORS, STATUS_LABELS } from '@/lib/store';
import Link from 'next/link';
import { Calendar, MapPin, Wrench, Eye } from 'lucide-react';
import BarcodeDisplay from '@/components/ui/BarcodeDisplay';

interface Props { equipment: Equipment; }

export default function EquipmentCard({ equipment }: Props) {
  const statusCls = STATUS_COLORS[equipment.status];
  const isWarrantyExpired = new Date(equipment.warrantyExpiry) < new Date();

  return (
    <div className="glass rounded-2xl p-5 flex flex-col gap-4 hover:border-blue-500/20 transition-all duration-200 fade-in group">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-white text-base truncate group-hover:text-blue-300 transition-colors">
            {equipment.name}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5 font-mono">{equipment.id}</p>
        </div>
        <span className={`shrink-0 text-xs font-semibold px-2 py-0.5 rounded-full border ${statusCls}`}>
          {STATUS_LABELS[equipment.status]}
        </span>
      </div>

      {/* Barcode preview */}
      <div className="flex justify-center bg-slate-900/60 rounded-xl py-2 overflow-hidden">
        <BarcodeDisplay value={equipment.id} height={40} width={1.5} displayValue={false} />
      </div>

      {/* Meta */}
      <div className="grid grid-cols-2 gap-2 text-xs text-slate-400">
        <div className="flex items-center gap-1.5">
          <MapPin size={11} className="text-slate-600 shrink-0" />
          <span className="truncate">{equipment.labName}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Calendar size={11} className="text-slate-600 shrink-0" />
          <span className={isWarrantyExpired ? 'text-red-400' : ''}>
            {isWarrantyExpired ? 'Expired' : new Date(equipment.warrantyExpiry).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: '2-digit' })}
          </span>
        </div>
        {equipment.manufacturer && (
          <div className="col-span-2 flex items-center gap-1.5">
            <Wrench size={11} className="text-slate-600 shrink-0" />
            <span className="truncate">{equipment.manufacturer} {equipment.model}</span>
          </div>
        )}
      </div>

      {/* Action */}
      <Link href={`/equipment/${equipment.id}`}
        className="mt-auto flex items-center justify-center gap-1.5 w-full py-2 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-medium hover:bg-blue-500/20 hover:border-blue-500/40 transition-all">
        <Eye size={13} />
        View Details
      </Link>
    </div>
  );
}
