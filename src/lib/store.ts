'use client';

import { Equipment, RepairRecord, EquipmentStatus } from './types';
import { apiFetch } from './api';

// ── Status helpers (kept synchronous for UI) ──────────────────────────────────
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

// ── Equipment ─────────────────────────────────────────────────────────────────
export async function getAllEquipment(): Promise<Equipment[]> {
  try {
    const res = await apiFetch<{ success: boolean; data: Equipment[] }>('/equipment');
    return res.data ?? [];
  } catch { return []; }
}

export async function getEquipmentById(id: string): Promise<Equipment | null> {
  try {
    const res = await apiFetch<{ success: boolean; data: Equipment & { repairs: RepairRecord[] } }>(`/equipment/${id}`);
    return res.data ?? null;
  } catch { return null; }
}

export async function addEquipment(
  data: Omit<Equipment, 'id' | 'createdAt' | 'updatedAt'>
): Promise<Equipment> {
  const res = await apiFetch<{ success: boolean; data: Equipment }>('/equipment', {
    method: 'POST',
    body: JSON.stringify(data),
  });
  return res.data;
}

export async function updateEquipment(
  id: string,
  data: Partial<Equipment>
): Promise<Equipment | null> {
  try {
    const res = await apiFetch<{ success: boolean; data: Equipment }>(`/equipment/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return res.data;
  } catch { return null; }
}

export async function deleteEquipment(id: string): Promise<boolean> {
  try {
    await apiFetch(`/equipment/${id}`, { method: 'DELETE' });
    return true;
  } catch { return false; }
}

// ── Repairs ───────────────────────────────────────────────────────────────────
export async function getAllRepairs(equipmentId?: string): Promise<RepairRecord[]> {
  try {
    const query = equipmentId ? `?equipmentId=${equipmentId}` : '';
    const res = await apiFetch<{ success: boolean; data: RepairRecord[] }>(`/repairs${query}`);
    return res.data ?? [];
  } catch { return []; }
}

export async function getRepairsByEquipment(equipmentId: string): Promise<RepairRecord[]> {
  return getAllRepairs(equipmentId);
}

export async function addRepair(
  data: Omit<RepairRecord, 'id' | 'createdAt'>
): Promise<RepairRecord> {
  // API expects `description` field, returns `problemDescription`
  const payload = {
    equipmentId:    data.equipmentId,
    description:    data.problemDescription,
    repairDate:     data.repairDate,
    technicianName: data.technicianName,
    cost:           data.cost,
    status:         data.status,
    notes:          data.notes,
  };
  const res = await apiFetch<{ success: boolean; data: RepairRecord }>('/repairs', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateRepair(
  id: string,
  data: Partial<RepairRecord>
): Promise<RepairRecord | null> {
  try {
    // Map problemDescription → description for API
    const payload: Record<string, any> = { ...data };
    if (payload.problemDescription) {
      payload.description = payload.problemDescription;
      delete payload.problemDescription;
    }
    const res = await apiFetch<{ success: boolean; data: RepairRecord }>(`/repairs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    return res.data;
  } catch { return null; }
}

export async function deleteRepair(id: string): Promise<boolean> {
  try {
    await apiFetch(`/repairs/${id}`, { method: 'DELETE' });
    return true;
  } catch { return false; }
}
