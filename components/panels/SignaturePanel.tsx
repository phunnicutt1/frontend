import React, { useState } from 'react';
import { Signature } from '../../lib/types';
import { CheckCircle, ChevronDown, ChevronUp } from 'lucide-react';

interface SignaturePanelProps {
  signatures: Signature[];
  selectedSignature: string | null;
  setSelectedSignature: (id: string) => void;
}

export const SignaturePanel: React.FC<SignaturePanelProps> = ({ signatures, selectedSignature, setSelectedSignature }) => {
  const [expandedSignatures, setExpandedSignatures] = useState<Record<string, boolean>>({});

  const toggleExpanded = (signatureId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    setExpandedSignatures(prev => ({ ...prev, [signatureId]: !prev[signatureId] }));
  };

  return (
    <div className="panel panel-signature overflow-y-auto">
      <h2 className="text-xl font-bold mb-4">Signature Templates</h2>
      <p className="text-sm text-gray-300 mb-4">Discovered clusters with proposed equipment signatures. Select a template to view its equipment instances.</p>
      <div className="space-y-3">
        {signatures.map(sig => (
          <div
            key={sig.id}
            className={`rounded-lg p-4 border cursor-pointer ${selectedSignature === sig.id ? 'border-blue-500 bg-gray-200' : 'border-panelBorder bg-panelBg'}`}
            onClick={() => setSelectedSignature(sig.id)}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <div className={`font-semibold text-lg flex items-center gap-2 ${selectedSignature === sig.id ? 'text-gray-900' : 'text-white'}`}>
                  {sig.name}
                  {selectedSignature === sig.id && <CheckCircle className="text-blue-500 w-5 h-5" />}
                </div>
                <div className={`text-sm mt-1 ${selectedSignature === sig.id ? 'text-gray-700' : 'text-gray-300'}`}>{sig.description}</div>
                {!expandedSignatures[sig.id] && (
                  <div className={`text-sm mt-2 ${selectedSignature === sig.id ? 'text-gray-900' : 'text-white'}`}>
                    <span className="bg-orange-100 text-orange-700 rounded px-2 py-0.5 text-xs font-medium">
                      {sig.pointNames.length} Points
                    </span>
                  </div>
                )}
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="bg-blue-100 text-blue-700 rounded px-2 py-0.5 text-xs font-medium">{sig.equipmentIds.length} Equip</span>
                <span className="bg-green-100 text-green-700 rounded px-2 py-0.5 text-xs font-medium">Conf: {(sig.confidence * 100).toFixed(0)}%</span>
                <button 
                  className={`p-1 rounded hover:bg-gray-600 ${selectedSignature === sig.id ? 'text-gray-700 hover:bg-gray-300' : 'text-gray-300 hover:text-white'}`}
                  onClick={(e) => toggleExpanded(sig.id, e)}
                >
                  {expandedSignatures[sig.id] ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>
            </div>
            
            {expandedSignatures[sig.id] && (
              <div className={`border-t pt-3 ${selectedSignature === sig.id ? 'border-gray-400' : 'border-gray-200'}`}>
                <div className={`text-sm font-semibold mb-2 ${selectedSignature === sig.id ? 'text-gray-900' : 'text-white'}`}>Key Points:</div>
                {sig.pointNames && sig.pointNames.length > 0 ? (
                  <ul className={`text-sm space-y-1 ${selectedSignature === sig.id ? 'text-black' : 'text-gray-300'}`}>
                    {sig.pointNames.map((point, index) => (
                      <li key={index} className="flex items-start">
                        <span className="text-blue-500 mr-2 mt-0.5">•</span>
                        <span className="font-mono">{point}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className={`text-sm ${selectedSignature === sig.id ? 'text-black' : 'text-gray-300'}`}>
                    No points defined
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}; 