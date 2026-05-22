'use client';

import { Equipment, RepairRecord, EquipmentStatus } from './types';
import { v4 as uuidv4 } from 'uuid';

const EQUIPMENT_KEY = 'lab_equipment';
const REPAIRS_KEY   = 'lab_repairs';

// ── Seed Data ─────────────────────────────────────────────────────────────────
const SEED_EQUIPMENT: Equipment[] = [
  {
    id: 'EQ-001',
    name: 'Digital Oscilloscope',
    serialNumber: 'OSC-2024-XK9',
    labName: 'Electronics Lab A',
    purchaseDate: '2023-03-15',
    warrantyExpiry: '2026-03-15',
    status: 'active',
    manufacturer: 'Tektronix',
    model: 'TBS2000B',
    purchaseCost: 1200,
    location: 'Shelf 3, Row 2',
    description: '200 MHz, 4-channel digital storage oscilloscope for signal analysis.',
    createdAt: '2023-03-15T10:00:00Z',
    updatedAt: '2023-03-15T10:00:00Z',
  },
  {
    id: 'EQ-002',
    name: 'DC Power Supply',
    serialNumber: 'PSU-2023-QM1',
    labName: 'Electronics Lab A',
    purchaseDate: '2022-09-10',
    warrantyExpiry: '2025-09-10',
    status: 'active',
    manufacturer: 'Keysight',
    model: 'E3631A',
    purchaseCost: 870,
    location: 'Bench 1',
    description: 'Triple-output DC power supply 0-6V/2.5A, ±25V/1A.',
    createdAt: '2022-09-10T09:30:00Z',
    updatedAt: '2022-09-10T09:30:00Z',
  },
  {
    id: 'EQ-003',
    name: 'Function Generator',
    serialNumber: 'FG-2024-RT5',
    labName: 'Physics Lab B',
    purchaseDate: '2024-01-20',
    warrantyExpiry: '2027-01-20',
    status: 'under_repair',
    manufacturer: 'Rigol',
    model: 'DG1022Z',
    purchaseCost: 320,
    location: 'Shelf 1',
    description: '25 MHz dual-channel arbitrary function generator.',
    createdAt: '2024-01-20T11:00:00Z',
    updatedAt: '2024-06-01T08:00:00Z',
  },
  {
    id: 'EQ-004',
    name: 'Digital Multimeter',
    serialNumber: 'DMM-2021-PQ7',
    labName: 'Electronics Lab B',
    purchaseDate: '2021-05-05',
    warrantyExpiry: '2024-05-05',
    status: 'inactive',
    manufacturer: 'Fluke',
    model: '87V',
    purchaseCost: 450,
    location: 'Drawer 5',
    description: 'Industrial true-RMS digital multimeter.',
    createdAt: '2021-05-05T14:00:00Z',
    updatedAt: '2024-05-06T09:00:00Z',
  },
];

const SEED_REPAIRS: RepairRecord[] = [
  {
    id: 'REP-001',
    equipmentId: 'EQ-003',
    repairDate: '2024-06-01',
    problemDescription: 'Output waveform distorted at frequencies above 10 MHz. Possible capacitor fault.',
    technicianName: 'Ahmed Khan',
    cost: 85,
    status: 'in_progress',
    notes: 'Waiting for replacement capacitors from supplier.',
    createdAt: '2024-06-01T08:00:00Z',
  },
  {
    id: 'REP-002',
    equipmentId: 'EQ-001',
    repairDate: '2023-11-12',
    problemDescription: 'Probe calibration drift noticed. Recalibrated all 4 channels.',
    technicianName: 'Sara Malik',
    cost: 0,
    status: 'completed',
    notes: 'Routine calibration. No parts replaced.',
    createdAt: '2023-11-12T10:00:00Z',
  },
];

// ── Initialise ────────────────────────────────────────────────────────────────
function initStore() {
  if (typeof window === 'undefined') return;
  if (!localStorage.getItem(EQUIPMENT_KEY)) {
    localStorage.setItem(EQUIPMENT_KEY, JSON.stringify(SEED_EQUIPMENT));
  }
  if (!localStorage.getItem(REPAIRS_KEY)) {
    localStorage.setItem(REPAIRS_KEY, JSON.stringify(SEED_REPAIRS));
  }
}

// ── Equipment CRUD ────────────────────────────────────────────────────────────
export function getAllEquipment(): Equipment[] {
  initStore();
  try {
    return JSON.parse(localStorage.getItem(EQUIPMENT_KEY) || '[]') as Equipment[];
  } catch { return []; }
}

export function getEquipmentById(id: string): Equipment | null {
  return getAllEquipment().find(e => e.id === id) ?? null;
}

export function addEquipment(data: Omit<Equipment, 'id' | 'createdAt' | 'updatedAt'>): Equipment {
  const equipment = getAllEquipment();
  const seq = equipment.length + 1;
  const newItem: Equipment = {
    ...data,
    id: `EQ-${String(seq).padStart(3, '0')}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  equipment.push(newItem);
  localStorage.setItem(EQUIPMENT_KEY, JSON.stringify(equipment));
  return newItem;
}

export function updateEquipment(id: string, data: Partial<Equipment>): Equipment | null {
  const equipment = getAllEquipment();
  const idx = equipment.findIndex(e => e.id === id);
  if (idx === -1) return null;
  equipment[idx] = { ...equipment[idx], ...data, updatedAt: new Date().toISOString() };
  localStorage.setItem(EQUIPMENT_KEY, JSON.stringify(equipment));
  return equipment[idx];
}

export function deleteEquipment(id: string): boolean {
  const equipment = getAllEquipment().filter(e => e.id !== id);
  localStorage.setItem(EQUIPMENT_KEY, JSON.stringify(equipment));
  // also delete repairs
  const repairs = getAllRepairs().filter(r => r.equipmentId !== id);
  localStorage.setItem(REPAIRS_KEY, JSON.stringify(repairs));
  return true;
}

// ── Repair CRUD ───────────────────────────────────────────────────────────────
export function getAllRepairs(): RepairRecord[] {
  initStore();
  try {
    return JSON.parse(localStorage.getItem(REPAIRS_KEY) || '[]') as RepairRecord[];
  } catch { return []; }
}

export function getRepairsByEquipment(equipmentId: string): RepairRecord[] {
  return getAllRepairs().filter(r => r.equipmentId === equipmentId);
}

export function addRepair(data: Omit<RepairRecord, 'id' | 'createdAt'>): RepairRecord {
  const repairs = getAllRepairs();
  const seq = repairs.length + 1;
  const newRepair: RepairRecord = {
    ...data,
    id: `REP-${String(seq).padStart(3, '0')}`,
    createdAt: new Date().toISOString(),
  };
  repairs.push(newRepair);
  localStorage.setItem(REPAIRS_KEY, JSON.stringify(repairs));
  return newRepair;
}

export function updateRepair(id: string, data: Partial<RepairRecord>): RepairRecord | null {
  const repairs = getAllRepairs();
  const idx = repairs.findIndex(r => r.id === id);
  if (idx === -1) return null;
  repairs[idx] = { ...repairs[idx], ...data };
  localStorage.setItem(REPAIRS_KEY, JSON.stringify(repairs));
  return repairs[idx];
}

export function deleteRepair(id: string): boolean {
  const repairs = getAllRepairs().filter(r => r.id !== id);
  localStorage.setItem(REPAIRS_KEY, JSON.stringify(repairs));
  return true;
}

// ── Status helpers ────────────────────────────────────────────────────────────
export const STATUS_LABELS: Record<EquipmentStatus, string> = {
  active:       'Active',
  inactive:     'Inactive',
  under_repair: 'Under Repair',
  retired:      'Retired',
};

export const STATUS_COLORS: Record<EquipmentStatus, string> = {
  active:       'text-green-400 bg-green-400/10 border-green-400/30',
  inactive:     'text-slate-400 bg-slate-400/10 border-slate-400/30',
  under_repair: 'text-amber-400 bg-amber-400/10 border-amber-400/30',
  retired:      'text-red-400 bg-red-400/10 border-red-400/30',
};
