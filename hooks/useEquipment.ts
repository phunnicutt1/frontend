import { useState, useMemo } from 'react';
import { Equipment, Signature, Vector } from '../lib/types';
import { groupEquipmentByVectors, generateSignatureName } from '../lib/api';

export function useEquipmentState(equipment: Equipment[], vectors: Vector[]) {
  // Group equipment by feature vectors (signatures)
  const [selectedSignature, setSelectedSignature] = useState<string | null>(null);
  const [selectedEquipment, setSelectedEquipment] = useState<string | null>(null);
  const [mappings, setMappings] = useState<Record<string, string>>({}); // equipmentId -> targetId

  // Compute signatures
  const signatures: Signature[] = useMemo(() => {
    const groups = groupEquipmentByVectors(equipment, vectors);
    return Object.entries(groups).map(([vectorKey, eqIds], i) => {
      const eq = equipment.find(e => e.id === eqIds[0]);
      const keyPoints = eq ? eq.points.map(p => p.normalizedName) : [];
      return {
        id: `sig-${i}`,
        name: eq ? generateSignatureName(eq.type, keyPoints) : `Signature ${i+1}`,
        description: `${eqIds.length} equipment, ${keyPoints.length} points`,
        pointNames: keyPoints,
        equipmentIds: eqIds,
        confidence: 1.0,
      };
    });
  }, [equipment, vectors]);

  return {
    selectedSignature,
    setSelectedSignature,
    selectedEquipment,
    setSelectedEquipment,
    mappings,
    setMappings,
    signatures,
  };
} 