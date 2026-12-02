export interface TimePoint {
  period: string;
  incoming: number;
  completed: number;
  investigations: number;
}

export interface SectorSlice {
  sector: string;
  count: number;
  share: number;
}

export interface CrimeSlice {
  crime: string;
  count: number;
  share: number;
}

export interface YearSeries {
  year: string;
  incoming: number;
  completed: number;
}
