'use client';

import { use } from 'react';
import EquipmentForm from '@/components/ui/EquipmentForm';

export default function EditEquipmentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <EquipmentForm equipmentId={id} />;
}
