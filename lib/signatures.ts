import { Equipment, Signature, Vector, VectorData } from './types';

// Jaccard similarity for sets
export function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  const intersection = new Set([...a].filter(x => b.has(x)));
  const union = new Set([...a, ...b]);
  return union.size === 0 ? 1 : intersection.size / union.size;
}

// Cosine similarity for binary vectors
export function cosineSimilarity(a: number[], b: number[]): number {
  const dot = a.reduce((sum, v, i) => sum + v * b[i], 0);
  const magA = Math.sqrt(a.reduce((sum, v) => sum + v * v, 0));
  const magB = Math.sqrt(b.reduce((sum, v) => sum + v * v, 0));
  return magA && magB ? dot / (magA * magB) : 0;
}

// Generate signature name
export function generateSignatureName(type: string, keyPoints: string[]): string {
  return `${type.toUpperCase()} (${keyPoints.slice(0, 3).join(', ')}${keyPoints.length > 3 ? ', ...' : ''})`;
}

// Signature discovery algorithm
type Group = { vector: Vector; equipment: Equipment[] };

export function discoverSignatures(equipment: Equipment[], vectorData: VectorData[]): Signature[] {
  // Create equipment lookup map
  const equipmentMap = new Map(equipment.map(eq => [eq.name, eq]));
  
  // Group by identical vectors
  const groups: Group[] = [];
  vectorData.forEach((vd) => {
    const eq = equipmentMap.get(vd.equipment);
    if (!eq) return; // Skip if equipment not found
    
    const found = groups.find(g => g.vector.every((val, idx) => val === vd.vector[idx]));
    if (found) {
      found.equipment.push(eq);
    } else {
      groups.push({ vector: vd.vector, equipment: [eq] });
    }
  });
  
  // Build signatures
  return groups.map((g, i) => {
    const eq = g.equipment[0];
    const keyPoints = eq.points.map(p => p.normalizedName);
    // Confidence: average pairwise Jaccard and cosine similarity
    let jaccard = 1, cosine = 1;
    if (g.equipment.length > 1) {
      let jacSum = 0, cosSum = 0, pairs = 0;
      for (let a = 0; a < g.equipment.length; a++) {
        for (let b = a + 1; b < g.equipment.length; b++) {
          const setA = new Set(g.equipment[a].points.map(p => p.normalizedName));
          const setB = new Set(g.equipment[b].points.map(p => p.normalizedName));
          jacSum += jaccardSimilarity(setA, setB);
          cosSum += cosineSimilarity(g.vector, g.vector); // identical vectors
          pairs++;
        }
      }
      jaccard = jacSum / pairs;
      cosine = cosSum / pairs;
    }
    const confidence = 0.5 * jaccard + 0.5 * cosine;
    return {
      id: `sig-${i}`,
      name: generateSignatureName(eq.type, keyPoints),
      description: `${g.equipment.length} equipment, ${keyPoints.length} points`,
      pointNames: keyPoints,
      equipmentIds: g.equipment.map(e => e.id),
      confidence,
    };
  });
} 