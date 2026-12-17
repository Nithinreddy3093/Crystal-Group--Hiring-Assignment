export type UserRole = "manager" | "employee";

export type Department =
  | "Cold Storage Ops"
  | "Fleet & Dispatch"
  | "Quality & Compliance"
  | "Client Fulfillment";

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  title: string;
  department: Department | "Leadership";
  avatarInitials: string;
}

export interface PerformanceReview {
  id: string;
  employee_id: string;
  employee_name: string;
  employee_role: string;
  department: string;
  manager_name: string;
  review_month: string; // YYYY-MM
  output_quality: number; // 1-5
  attendance: number; // 1-5
  teamwork: number; // 1-5
  overall_score: number;
  comment: string;
  ai_enhanced: boolean;
  created_at: string;
  updated_at?: string;
}

export interface ReviewDraftAnalysis {
  alignmentStatus: "aligned" | "minor_gap" | "mismatch";
  alignmentNote: string;
  clarityScore: number; // 1-10
  missingDimensions: string[];
  improvedComment: string;
  actionItems: string[];
  provider: string;
}

export interface TeamPulseReport {
  headline: string;
  attentionNeeded: Array<{
    employeeId: string;
    employeeName: string;
    reason: string;
    suggestedAction: string;
  }>;
  topPerformers: Array<{
    employeeName: string;
    highlight: string;
  }>;
  lowestDimension: string;
  managerTalkingPoints: string[];
  provider: string;
}

export interface EmployeeCoachingReport {
  trajectorySummary: string;
  topStrength: string;
  focusArea: string;
  nextMonthGoals: string[];
  oneOnOneQuestions: string[];
  provider: string;
}
