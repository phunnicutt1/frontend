import React, { useState } from 'react';
import { Equipment } from '../../lib/types';
import { CheckCircle, Link2, Trash2 } from 'lucide-react';

// Mock CxAlloy targets generator
function generateMockTargets(types: string[], count = 8) {
  return Array.from({ length: count }, (_, i) => ({
    id: `cx-${i}`,
    name: `CxAlloy ${types[i % types.length]} ${i + 1}`,
    type: types[i % types.length],
  }));
}

interface TargetPanelProps {
  equipment: Equipment[];
  mappings: Record<string, string>;
  setMappings: (m: Record<string, string>) => void;
  selectedEquipment: string | null;
}

export const TargetPanel: React.FC<TargetPanelProps> = ({ equipment, mappings, setMappings, selectedEquipment }) => {
  const types = Array.from(new Set(equipment.map(eq => eq.type)));
  const targets = generateMockTargets(types, 10);
  const [confirm, setConfirm] = useState<{ eqId: string; targetId: string } | null>(null);

  const handleMap = (eqId: string, targetId: string) => setConfirm({ eqId, targetId });
  const confirmMap = () => {
    if (confirm) {
      setMappings({ ...mappings, [confirm.eqId]: confirm.targetId });
      setConfirm(null);
    }
  };
  const unmap = (eqId: string) => {
    const newMap = { ...mappings };
    delete newMap[eqId];
    setMappings(newMap);
  };

  return (
    <div className="panel panel-target overflow-y-auto">
      <h2 className="text-xl font-bold mb-4 text-white">CxAlloy Targets</h2>
      <div className="space-y-3">
        {targets.map(target => {
          const mappedEqId = Object.entries(mappings).find(([, tId]) => tId === target.id)?.[0];
          return (
            <div key={target.id} className={`rounded-lg p-4 border flex items-center justify-between ${mappedEqId ? 'border-green-500 bg-green-50' : 'border-panelBorder bg-panelBg'}`}>
              <div>
                <div className={`font-semibold text-lg flex items-center gap-2 ${mappedEqId ? 'text-gray-900' : 'text-white'}`}>
                  {target.name}
                  <span className="text-xs bg-blue-100 text-blue-800 rounded px-2 py-0.5 ml-2 font-medium">{target.type}</span>
                  {mappedEqId && <CheckCircle className="text-green-600 w-5 h-5" />}
                </div>
                <div className={`text-xs rounded px-2 py-0.5 inline-block font-medium ${mappedEqId ? 'bg-gray-100 text-gray-800' : 'bg-gray-700 text-gray-200'}`}>ID: {target.id}</div>
              </div>
              <div className="flex flex-col items-end gap-2">
                {mappedEqId ? (
                  <>
                    <span className="text-xs bg-green-100 text-green-800 rounded px-2 py-0.5 font-medium">Mapped to: {equipment.find(eq => eq.id === mappedEqId)?.name}</span>
                    <button className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1 font-medium" onClick={() => unmap(mappedEqId)}><Trash2 className="w-4 h-4" />Unmap</button>
                  </>
                ) : (
                  <button
                    className={`text-xs bg-blue-600 text-white px-2 py-1 rounded flex items-center gap-1 font-medium hover:bg-blue-700 transition-colors ${!selectedEquipment ? 'opacity-50 cursor-not-allowed' : ''}`}
                    disabled={!selectedEquipment}
                    onClick={() => selectedEquipment && handleMap(selectedEquipment, target.id)}
                  >
                    <Link2 className="w-4 h-4" />Map Selected
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {confirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md relative border border-gray-200">
            <button 
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 text-xl font-semibold w-6 h-6 flex items-center justify-center" 
              onClick={() => setConfirm(null)}
            >
              ×
            </button>
            <h3 className="text-lg font-bold mb-4 text-gray-900">Confirm Mapping</h3>
            <div className="mb-6 text-sm text-gray-800 leading-relaxed">
              Map <span className="font-semibold text-blue-700 bg-blue-50 px-2 py-1 rounded">{equipment.find(eq => eq.id === confirm.eqId)?.name}</span> to <span className="font-semibold text-green-700 bg-green-50 px-2 py-1 rounded">{targets.find(t => t.id === confirm.targetId)?.name}</span>?
            </div>
            <div className="flex gap-3 mt-6">
              <button 
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded font-medium transition-colors" 
                onClick={confirmMap}
              >
                Confirm
              </button>
              <button 
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-2 rounded font-medium border border-gray-300 transition-colors" 
                onClick={() => setConfirm(null)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}; 