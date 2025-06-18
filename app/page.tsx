'use client';

import React, { useState, useEffect } from 'react';
import { Equipment, Signature } from '../lib/types';
import { ApiClient } from '../lib/api';
import { EquipmentPanel } from '../components/panels/EquipmentPanel';
import { SignaturePanel } from '../components/panels/SignaturePanel';
import { TargetPanel } from '../components/panels/TargetPanel';

// Mock signature data generator
function generateMockSignatures(equipment: Equipment[]): Signature[] {
  const types = Array.from(new Set(equipment.map(eq => eq.type)));
  
  return types.map((type, index) => {
    // Get actual points from equipment of this type
    const typeEquipment = equipment.filter(eq => eq.type === type);
    
    const allTypePoints = typeEquipment.flatMap(eq => 
      eq.points.map(p => p.normalizedName || p.name || p.dis)
    ).filter((name): name is string => typeof name === 'string' && name.length > 0); // Remove any null/undefined values
    
    const typePoints = Array.from(new Set(allTypePoints)).slice(0, 8); // Take up to 8 representative points
    
    return {
      id: `sig-${type}-${index}`,
      name: `${type.toUpperCase()} Standard`,
      description: `Standard signature for ${type} equipment`,
      pointNames: typePoints,
      equipmentIds: typeEquipment.map(eq => eq.id),
      confidence: 0.85 + (Math.random() * 0.1)
    };
  });
}

export default function Home() {
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [signatures, setSignatures] = useState<Signature[]>([]);
  const [selectedEquipment, setSelectedEquipment] = useState<string | null>(null);
  const [selectedSignature, setSelectedSignature] = useState<string | null>(null);
  const [mappings, setMappings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setError(null);
        
        // Load equipment data from backend
        const equipmentData = await ApiClient.getEquipment();
        setEquipment(equipmentData);
        
        // Generate mock signatures based on equipment
        const mockSignatures = generateMockSignatures(equipmentData);
        setSignatures(mockSignatures);
        
        console.log('Loaded equipment:', equipmentData.length);
        console.log('Generated signatures:', mockSignatures.length);
        
      } catch (err) {
        console.error('Failed to load data:', err);
        setError(err instanceof Error ? err.message : 'Failed to load data');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-700">Loading Equipment Data...</h2>
          <p className="text-gray-500">Connecting to backend server</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold text-red-700 mb-2">Connection Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-white border-b border-panelBorder px-6 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">
            Equipment-Point Signature Mapping
          </h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500">
              {equipment.length} Equipment | {signatures.length} Signatures
            </span>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-sm text-gray-600">Backend Connected</span>
            </div>
          </div>
        </div>
      </header>

      {/* Three-panel layout */}
      <main className="three-panel-grid">
        <SignaturePanel
          signatures={signatures}
          selectedSignature={selectedSignature}
          setSelectedSignature={setSelectedSignature}
        />
        
        <EquipmentPanel
          equipment={equipment}
          selectedEquipment={selectedEquipment}
          setSelectedEquipment={setSelectedEquipment}
          bulkSelect={true}
          selectedSignature={selectedSignature}
          signatures={signatures}
        />
        
        <TargetPanel
          equipment={equipment}
          mappings={mappings}
          setMappings={setMappings}
          selectedEquipment={selectedEquipment}
        />
      </main>
    </div>
  );
}
