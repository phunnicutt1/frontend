import { Equipment, Vector, VectorData } from './types';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:5001/api';
const TIMEOUT = 8000;
const RETRIES = 2;

function timeoutPromise<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Request timed out')), ms);
    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

async function fetchWithRetry<T>(url: string, options?: RequestInit, retries = RETRIES): Promise<T> {
  try {
    const res = await timeoutPromise(fetch(url, options), TIMEOUT);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    if (retries > 0) return fetchWithRetry<T>(url, options, retries - 1);
    throw err;
  }
}

export class ApiClient {
  static async getEquipment(): Promise<Equipment[]> {
    return await fetchWithRetry<Equipment[]>(`${API_BASE}/equipment`);
  }

  static async getPoints(): Promise<string[]> {
    return await fetchWithRetry<string[]>(`${API_BASE}/points`);
  }

  static async getVectors(): Promise<VectorData[]> {
    return await fetchWithRetry<VectorData[]>(`${API_BASE}/vectors`);
  }

  static async processData(): Promise<{ status: string }> {
    return await fetchWithRetry<{ status: string }>(`${API_BASE}/process`, { method: 'POST' });
  }

  static async healthCheck(): Promise<{ status: string }> {
    return await fetchWithRetry<{ status: string }>(`${API_BASE}/health`);
  }
}

// Data transformation utilities
export function groupEquipmentByVectors(equipment: Equipment[], vectors: Vector[]): Record<string, string[]> {
  // Group equipment by identical feature vectors (stringified)
  const groups: Record<string, string[]> = {};
  equipment.forEach((eq, i) => {
    const key = JSON.stringify(vectors[i]);
    if (!groups[key]) groups[key] = [];
    groups[key].push(eq.id);
  });
  return groups;
}

export function generateSignatureName(type: string, keyPoints: string[]): string {
  return `${type.toUpperCase()} (${keyPoints.slice(0, 3).join(', ')}${keyPoints.length > 3 ? ', ...' : ''})`;
} 