export interface PrintRecord {
  date: string;
  user_type: string;
  department: string;
  pages_per_sheet: number;
  total_pages: number;
  copies: number;
  sheet_used: number;
}

export interface DeptEfficiency {
  name: string;
  totalSheets: number;
  doubleSidedCount: number;
  greenScore: number; // Percentage of 2-sided or N-up printing
}

export interface ImpactMetrics {
  trees: number;
  co2kg: number;
  cost: number; // Estimated cost
  waterLiters: number;
}

export interface AggregatedData {
  totalSheets: number;
  totalRequests: number;
  pieData: { name: string; value: number; fill: string }[];
  barData: { name: string; sheets: number }[];
  lineData: { date: string; sheets: number }[];
  trendType: 'Yearly' | 'Monthly';
  impact: ImpactMetrics;
  deptEfficiency: DeptEfficiency[];
}

export interface DashboardStats {
  totalSheets: number;
  totalRequests: number;
  averageSheetsPerRequest: number;
  mostActiveDepartment: string;
}