import React, { useState } from 'react';
import { Equipment, Signature } from '../../lib/types';
import { CheckCircle, ChevronDown, ChevronUp } from 'lucide-react';

interface EquipmentPanelProps {
  equipment: Equipment[];
  selectedEquipment: string | null;
  setSelectedEquipment: (id: string) => void;
  bulkSelect?: boolean;
  selectedSignature: string | null;
  signatures: Signature[];
}

export const EquipmentPanel: React.FC<EquipmentPanelProps> = ({ equipment, selectedEquipment, setSelectedEquipment, bulkSelect, selectedSignature, signatures }) => {
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  const [selected, setSelected] = useState<Record<string, boolean>>({});

  // Debug: Check for equipment items without proper IDs
  React.useEffect(() => {
    const itemsWithoutId = equipment.filter(eq => !eq.id);
    if (itemsWithoutId.length > 0) {
      console.warn('Equipment items without ID:', itemsWithoutId);
    }
    
    // Check for duplicate IDs
    const ids = equipment.map(eq => eq.id);
    const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
    if (duplicateIds.length > 0) {
      console.warn('Equipment items with duplicate IDs:', duplicateIds);
    }
    
    console.log('Equipment IDs:', equipment.map(eq => ({ name: eq.name, id: eq.id })).slice(0, 5));
  }, [equipment]);

  const toggleExpand = (index: number, event?: React.MouseEvent) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    setExpanded(prev => ({ ...prev, [index]: !prev[index] }));
  };
  
  const toggleSelect = (id: string) => {
    setSelected(prev => ({ ...prev, [id]: !prev[id] }));
  };
  
  // Filter equipment based on selected signature - only show equipment when signature is selected
  const filteredEquipment = selectedSignature 
    ? equipment.filter(eq => {
        const signature = signatures.find(sig => sig.id === selectedSignature);
        return signature?.equipmentIds.includes(eq.id);
      })
    : []; // Empty array when no signature selected

  const selectAll = () => setSelected(Object.fromEntries(filteredEquipment.map(eq => [eq.id, true])));
  const deselectAll = () => setSelected({});

  return (
    <div className="panel panel-equipment overflow-y-auto">
      <div className="mb-3">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-bold text-white">Equipment Instances</h2>
          {bulkSelect && (
            <div className="flex gap-1">
              <button 
                className="text-xs bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700" 
                onClick={selectAll}
              >
                All
              </button>
              <button 
                className="text-xs bg-gray-600 text-white px-2 py-1 rounded hover:bg-gray-700" 
                onClick={deselectAll}
              >
                None
              </button>
            </div>
          )}
        </div>
        <p className="text-xs text-gray-300">
          {selectedSignature 
            ? `Equipment belonging to the selected signature template. Review and confirm mappings.`
            : `Select a signature template from Panel 1 to view its equipment instances.`
          }
        </p>
      </div>
      
      {!selectedSignature ? (
        <div className="flex items-center justify-center h-64 text-center">
          <div className="text-gray-400">
            <div className="text-4xl mb-2">📋</div>
            <h3 className="text-lg font-medium text-gray-300 mb-1">No Signature Selected</h3>
            <p className="text-sm text-gray-500">Choose a signature template from the left panel to view its equipment instances</p>
          </div>
        </div>
      ) : (
        <div className="space-y-1">
          {filteredEquipment.map((eq, equipmentIndex) => (
          <div 
            key={eq.id || `equipment-${equipmentIndex}-${eq.name || 'unknown'}`} 
            className={`rounded border transition-colors ${
              selectedEquipment === eq.id 
                ? 'border-yellow-500 bg-gray-200' 
                : 'border-panelBorder bg-panelBg hover:border-gray-500 hover:bg-gray-700'
            }`}
          >
            <div className="flex items-center justify-between p-2 gap-2">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <input 
                  type="checkbox" 
                  checked={!!selected[eq.id]} 
                  onChange={(e) => {
                    e.stopPropagation();
                    toggleSelect(eq.id);
                  }}
                  className="w-3 h-3 flex-shrink-0"
                />
                <span className="font-semibold text-sm text-white truncate">{eq.name}</span>
                <span className="text-xs bg-blue-600 text-white rounded px-1 py-0.5 flex-shrink-0">
                  {eq.type}
                </span>
                <span className="text-xs text-gray-300 flex-shrink-0">
                  {eq.points.length}p
                </span>
                {selectedEquipment === eq.id && (
                  <CheckCircle className="text-yellow-600 w-4 h-4 flex-shrink-0" />
                )}
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <button 
                  className="text-xs bg-yellow-500 text-white px-2 py-1 rounded hover:bg-yellow-600" 
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setSelectedEquipment(eq.id);
                    console.log('Selected equipment:', { name: eq.name, id: eq.id });
                  }}
                >
                  Select
                </button>
                                  <button 
                  className="p-1 text-gray-300 hover:text-blue-400 hover:bg-gray-700 rounded" 
                  onClick={(e) => toggleExpand(equipmentIndex, e)}
                >
                  {expanded[equipmentIndex] ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>
            </div>
            
            {expanded[equipmentIndex] && (
              <div className="border-t border-gray-400 bg-gray-200 p-2">
                <div className="text-xs text-white mb-2 bg-slate-600 p-1 rounded text-center font-medium">
                  {eq.file} | {eq.project}
                </div>
                <div className="bg-gray-200 rounded border border-gray-400 max-h-96 overflow-y-auto">
                  <div className="p-2">
                    <div className="text-xs font-semibold text-black mb-2">Points:</div>
                    <div className="space-y-1">
                      {eq.points.map((pt, index) => (
                        <div 
                          key={`${eq.id}-${pt.id || pt.name || pt.normalizedName || index}`}
                          className="text-xs leading-relaxed"
                        >
                          <span className="font-mono text-blue-700 font-semibold">{pt.name}</span>
                          {pt.normalizedName !== pt.name && (
                            <span className="text-black font-medium"> → {pt.normalizedName}</span>
                          )}
                          {(pt.bacnetCur || pt.bacnetDesc || pt.bacnetHis || pt.dis) && (
                            <span className="ml-2">
                              {pt.bacnetCur && <span className="text-green-700 font-medium">C:{pt.bacnetCur}</span>}
                              {pt.bacnetDesc && <span className="text-blue-700 ml-1 font-medium">D:{pt.bacnetDesc}</span>}
                              {pt.bacnetHis && <span className="text-purple-700 ml-1 font-medium">H:{pt.bacnetHis}</span>}
                              {pt.dis && <span className="text-orange-700 ml-1 font-medium">{pt.dis}</span>}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
        </div>
      )}
    </div>
  );
}; 