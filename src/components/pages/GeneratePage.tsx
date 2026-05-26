'use client';

import { getAllEquipment } from '@/lib/store';
import { Equipment } from '@/lib/types';
import { useEffect, useState, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import BarcodeDisplay from '@/components/ui/BarcodeDisplay';
import QRDisplay from '@/components/ui/QRDisplay';
import { Download, Printer, QrCode, Barcode, ChevronDown } from 'lucide-react';

export default function GeneratePage() {
  const searchParams  = useSearchParams();
  const preselect     = searchParams.get('id') ?? '';
  const labelRef      = useRef<HTMLDivElement>(null);

  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [selectedId, setSelected] = useState(preselect);
  const [codeType, setCodeType]   = useState<'barcode' | 'qrcode'>('barcode');
  const [labelStyle, setStyle]    = useState<'compact' | 'full'>('full');

  useEffect(() => { getAllEquipment().then(setEquipment); }, []);
  useEffect(() => { if (preselect) setSelected(preselect); }, [preselect]);

  const selected = equipment.find(e => e.id === selectedId) ?? null;
  const detailUrl = typeof window !== 'undefined' && selected
    ? `${window.location.origin}/equipment/${selected.id}`
    : selected?.id ?? '';

  const handlePrint = () => window.print();

  const handleDownloadSVG = () => {
    const svg = labelRef.current?.querySelector('svg');
    if (!svg) return;
    const blob = new Blob([svg.outerHTML], { type: 'image/svg+xml' });
    const a    = document.createElement('a');
    a.href     = URL.createObjectURL(blob);
    a.download = `${selected?.id ?? 'label'}.svg`;
    a.click();
  };

  return (
    <div className="flex flex-col gap-6 fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Generate Codes</h1>
        <p className="text-sm text-slate-500 mt-1">Create printable barcode & QR labels for lab equipment</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Controls */}
        <div className="glass rounded-2xl p-6 flex flex-col gap-5">
          {/* Equipment selector */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-400">Select Equipment</label>
            <div className="relative">
              <select
                id="eq-select"
                value={selectedId}
                onChange={e => setSelected(e.target.value)}
                className="w-full px-3 py-2.5 pr-9 rounded-xl bg-slate-800/60 border border-white/8 text-white text-sm appearance-none focus:border-blue-500/50 transition-all cursor-pointer"
              >
                <option value="">— Choose equipment —</option>
                {equipment.map(e => (
                  <option key={e.id} value={e.id}>{e.name} ({e.id})</option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
            </div>
          </div>

          {/* Code type */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-400">Code Type</label>
            <div className="flex gap-2">
              {[
                { v: 'barcode', label: 'Barcode', icon: <Barcode size={14} /> },
                { v: 'qrcode',  label: 'QR Code', icon: <QrCode size={14} /> },
              ].map(({ v, label, icon }) => (
                <button key={v} onClick={() => setCodeType(v as 'barcode' | 'qrcode')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                    codeType === v
                      ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-600/25'
                      : 'border-white/8 text-slate-400 hover:text-white hover:bg-white/5'
                  }`}>
                  {icon}{label}
                </button>
              ))}
            </div>
          </div>

          {/* Label style */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-slate-400">Label Style</label>
            <div className="flex gap-2">
              {[
                { v: 'compact', label: 'Compact' },
                { v: 'full',    label: 'Full Details' },
              ].map(({ v, label }) => (
                <button key={v} onClick={() => setStyle(v as 'compact' | 'full')}
                  className={`flex-1 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                    labelStyle === v
                      ? 'bg-indigo-600 border-indigo-600 text-white'
                      : 'border-white/8 text-slate-400 hover:text-white hover:bg-white/5'
                  }`}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            <button onClick={handleDownloadSVG} disabled={!selected}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border border-white/10 text-slate-400 text-sm hover:text-white hover:bg-white/5 transition-all disabled:opacity-40 disabled:cursor-not-allowed">
              <Download size={14} /> Download SVG
            </button>
            <button onClick={handlePrint} disabled={!selected}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-medium hover:from-blue-500 hover:to-indigo-500 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-blue-600/25">
              <Printer size={14} /> Print Label
            </button>
          </div>
        </div>

        {/* Preview */}
        <div className="glass rounded-2xl p-6 flex flex-col gap-4">
          <h2 className="text-sm font-semibold text-slate-300">Label Preview</h2>
          {!selected ? (
            <div className="flex-1 flex items-center justify-center py-16 text-slate-600 text-sm">
              Select equipment to preview
            </div>
          ) : (
            <div ref={labelRef}
              className="flex-1 border-2 border-dashed border-slate-700 rounded-xl p-5 flex flex-col items-center gap-3 bg-white">
              {/* Label content — printed as-is */}
              <div className="w-full flex flex-col items-center gap-1 text-center">
                <p className="font-bold text-black text-sm leading-tight">{selected.name}</p>
                {labelStyle === 'full' && (
                  <>
                    <p className="text-xs text-gray-500">{selected.labName}</p>
                    <p className="text-xs text-gray-400 font-mono">S/N: {selected.serialNumber}</p>
                  </>
                )}
              </div>
              {codeType === 'barcode'
                ? <BarcodeDisplay value={selected.id} height={60} width={2} displayValue className="max-w-full" />
                : <QRDisplay value={detailUrl} size={120} />
              }
              <p className="text-xs text-black font-mono font-bold">{selected.id}</p>
              {labelStyle === 'full' && (
                <p className="text-[10px] text-gray-400">Scan QR to view details</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bulk section */}
      <div className="glass rounded-2xl p-6">
        <h2 className="font-semibold text-slate-300 text-sm mb-4">All Equipment Labels</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {equipment.map(eq => (
            <button key={eq.id} onClick={() => setSelected(eq.id)}
              className={`p-3 rounded-xl border text-left transition-all hover:border-blue-500/40 ${
                selectedId === eq.id
                  ? 'border-blue-500/60 bg-blue-500/10'
                  : 'border-white/5 bg-slate-800/40 hover:bg-slate-800/60'
              }`}>
              <p className="text-xs font-medium text-white truncate">{eq.name}</p>
              <p className="text-xs font-mono text-slate-500 mt-0.5">{eq.id}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
