// Equipment-point mapping system types

export interface Point {
  id: string;
  name: string;
  normalizedName: string;
  bacnetCur?: string;
  bacnetDesc?: string;
  bacnetHis?: string;
  dis?: string;
}

export interface Equipment {
  id: string;
  name: string;
  type: string;
  points: Point[];
  project: string;
  file: string;
}

export interface Signature {
  id: string;
  name: string;
  description: string;
  pointNames: string[];
  equipmentIds: string[];
  confidence: number;
}

export interface VectorData {
  equipment: string;
  type: string;
  vector: number[];
}

export type Vector = number[];

export interface ApiResponse<T> {
  data: T;
  error?: string;
}

export interface ErrorResponse {
  error: string;
  status?: number;
} 