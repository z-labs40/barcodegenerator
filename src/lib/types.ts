export type EquipmentStatus = 'active' | 'inactive' | 'under_repair' | 'retired';

export interface Equipment {
  id: string;
  name: string;
  serialNumber: string;
  labName: string;
  purchaseDate: string;
  warrantyExpiry: string;
  status: EquipmentStatus;
  description?: string;
  manufacturer?: string;
  model?: string;
  purchaseCost?: number;
  location?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RepairRecord {
  id: string;
  equipmentId: string;
  repairDate: string;
  problemDescription: string;
  technicianName: string;
  cost: number;
  status: 'pending' | 'in_progress' | 'completed';
  notes?: string;
  createdAt: string;
}

export interface User {
  id: string;
  username: string;
  role: 'admin' | 'viewer';
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}
