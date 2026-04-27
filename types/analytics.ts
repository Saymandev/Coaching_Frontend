export interface DashboardStats {
  revenue: number;
  projectedRevenue: number;
  collectedRevenue: number;
  enrollments: number;
  pendingDoubts: number;
  examsCount: number;
  passRate: string;
  activeEngagement: string;
  dropoutRiskCount: number;
  attendanceRate: string;
  studentCount: number;
}

export interface RevenueTrend {
  _id: string; // Date string: YYYY-MM-DD
  amount: number;
}

export interface StudentPulse {
  trend: {
    name: string;
    score: number;
    passed: boolean;
    date: string;
  }[];
  mastery: string;
  totalAssessments: number;
}
