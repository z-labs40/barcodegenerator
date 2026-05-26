'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { BrowserMultiFormatReader, DecodeHintType, BarcodeFormat } from '@zxing/library';
import { getEquipmentById } from '@/lib/store';
import { Equipment } from '@/lib/types';
import { Camera, ScanLine, CheckCircle, XCircle, RefreshCcw } from 'lucide-react';

type ScanState = 'idle' | 'scanning' | 'found' | 'not_found' | 'error';

export default function ScannerPage() {
  const router      = useRouter();
  const videoRef    = useRef<HTMLVideoElement>(null);
  const readerRef   = useRef<BrowserMultiFormatReader | null>(null);

  const [state,     setState]  = useState<ScanState>('idle');
  const [result,    setResult] = useState('');
  const [equipment, setEquip]  = useState<Equipment | null>(null);
  const [devices,   setDevices] = useState<MediaDeviceInfo[]>([]);
  const [devIdx,    setDevIdx]  = useState(0);

  const stopCamera = useCallback(() => {
    readerRef.current?.reset();
  }, []);

  const startScan = useCallback(async () => {
    setState('scanning');
    setResult('');
    setEquip(null);

    const hints = new Map();
    hints.set(DecodeHintType.POSSIBLE_FORMATS, [
      BarcodeFormat.CODE_128,
      BarcodeFormat.QR_CODE,
      BarcodeFormat.EAN_13,
    ]);

    try {
      const reader = new BrowserMultiFormatReader(hints);
      readerRef.current = reader;

      const devList = await reader.listVideoInputDevices();
      if (devList.length) setDevices(devList);

      const deviceId = devList[devIdx]?.deviceId;

      await reader.decodeFromVideoDevice(
        deviceId ?? undefined,
        videoRef.current!,
        async (res) => {
          if (!res) return;
          const text  = res.getText();
          setResult(text);
          const match = text.match(/EQ-\d+/);
          const id    = match ? match[0] : text;

          const eq = await getEquipmentById(id);

          if (eq) {
            setState('found');
            setEquip(eq);
            stopCamera();
            setTimeout(() => router.push(`/equipment/${eq.id}`), 1500);
          } else {
            setState('not_found');
            stopCamera();
          }
        }
      );
    } catch {
      setState('error');
    }
  }, [devIdx, router, stopCamera]);

  useEffect(() => () => stopCamera(), [stopCamera]);

  const reset = () => { stopCamera(); setState('idle'); setResult(''); setEquip(null); };

  const handleManualLookup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const val = (e.currentTarget.elements.namedItem('mid') as HTMLInputElement).value.trim();
    const eq  = await getEquipmentById(val);
    if (eq) router.push(`/equipment/${eq.id}`);
    else alert('Equipment not found: ' + val);
  };

  return (
    <div className="max-w-lg mx-auto flex flex-col gap-6 fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Scanner</h1>
        <p className="text-sm text-slate-500 mt-1">Scan barcode or QR code to identify lab equipment</p>
      </div>

      <div className="glass rounded-2xl overflow-hidden">
        <div className="relative bg-black aspect-video flex items-center justify-center">
          <video ref={videoRef} className="w-full h-full object-cover" muted playsInline />

          {state === 'idle' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-900/80">
              <Camera size={40} className="text-slate-600" />
              <p className="text-slate-500 text-sm">Camera is off</p>
            </div>
          )}

          {state === 'scanning' && (
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-6 left-6 w-8 h-8 border-t-2 border-l-2 border-blue-400 rounded-tl" />
              <div className="absolute top-6 right-6 w-8 h-8 border-t-2 border-r-2 border-blue-400 rounded-tr" />
              <div className="absolute bottom-6 left-6 w-8 h-8 border-b-2 border-l-2 border-blue-400 rounded-bl" />
              <div className="absolute bottom-6 right-6 w-8 h-8 border-b-2 border-r-2 border-blue-400 rounded-br" />
              <div className="absolute left-8 right-8 h-0.5 bg-gradient-to-r from-transparent via-blue-400 to-transparent scan-line" />
            </div>
          )}

          {state === 'found' && equipment && (
            <div className="absolute inset-0 bg-green-900/80 flex flex-col items-center justify-center gap-2">
              <CheckCircle size={48} className="text-green-400" />
              <p className="text-white font-semibold">{equipment.name}</p>
              <p className="text-green-300 text-xs">Redirecting…</p>
            </div>
          )}

          {state === 'not_found' && (
            <div className="absolute inset-0 bg-red-900/80 flex flex-col items-center justify-center gap-2 p-4 text-center">
              <XCircle size={48} className="text-red-400" />
              <p className="text-white font-semibold">Equipment not found</p>
              <p className="text-red-300 text-xs font-mono break-all">{result}</p>
            </div>
          )}

          {state === 'error' && (
            <div className="absolute inset-0 bg-slate-900/90 flex flex-col items-center justify-center gap-2 p-6 text-center">
              <XCircle size={40} className="text-red-400" />
              <p className="text-white font-medium">Camera access denied</p>
              <p className="text-slate-400 text-xs">Allow camera permissions in browser settings.</p>
            </div>
          )}
        </div>

        <div className="p-4 flex items-center gap-3">
          {(state === 'idle' || state === 'not_found' || state === 'error') && (
            <button id="start-scan" onClick={startScan}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold hover:from-blue-500 hover:to-indigo-500 transition-all shadow-lg shadow-blue-600/25">
              <ScanLine size={15} />
              {state === 'not_found' ? 'Scan Again' : 'Start Scanning'}
            </button>
          )}

          {state === 'scanning' && (
            <>
              <button onClick={reset}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border border-white/10 text-slate-400 text-sm hover:text-white hover:bg-white/5 transition-all">
                <RefreshCcw size={14} /> Stop
              </button>
              {devices.length > 1 && (
                <button onClick={() => { reset(); setDevIdx(i => (i + 1) % devices.length); setTimeout(startScan, 150); }}
                  className="p-2.5 rounded-xl border border-white/10 text-slate-400 hover:text-white hover:bg-white/5 transition-all"
                  title="Switch camera">
                  <RefreshCcw size={16} />
                </button>
              )}
            </>
          )}

          {state === 'found' && (
            <div className="flex-1 text-center text-green-400 text-sm font-medium">Redirecting…</div>
          )}
        </div>
      </div>

      <div className="glass-light rounded-2xl p-4 text-xs text-slate-500">
        <p className="font-medium text-slate-400 mb-2">💡 Tips</p>
        <ul className="list-disc list-inside space-y-1">
          <li>Hold the code steady inside the corner brackets</li>
          <li>Ensure good lighting for faster detection</li>
          <li>Supports CODE128 barcodes and QR codes</li>
        </ul>
      </div>

      <div className="glass rounded-2xl p-4 flex flex-col gap-3">
        <p className="text-sm font-medium text-slate-400">Manual Lookup</p>
        <form className="flex gap-2" onSubmit={handleManualLookup}>
          <input id="manual-id" name="mid" type="text" placeholder="Enter ID e.g. EQ-001"
            className="flex-1 px-3 py-2 rounded-xl bg-slate-800/60 border border-white/8 text-white text-sm placeholder:text-slate-600 focus:border-blue-500/50 transition-all" />
          <button type="submit"
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 transition-all">
            Go
          </button>
        </form>
      </div>
    </div>
  );
}
