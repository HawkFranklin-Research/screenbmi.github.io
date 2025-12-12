export interface Measurement {
  label: string;
  value: string;
  unit: string;
}

export interface BmiAnalysis {
  bmiIndex: number;
  category: string;
  confidenceScore?: number;
  estimatedMeasurements: {
    shoulderWidth: string;
    waistCircumference: string;
    hipCircumference: string;
  };
  bodyShape: string;
  healthTips: string[];
  disclaimer: string;
}

export enum AnalysisStatus {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export interface User {
  id: string;
  email: string;
  name: string;
}

export interface HistoryItem {
  id: string;
  date: string;
  analysis: BmiAnalysis;
}
