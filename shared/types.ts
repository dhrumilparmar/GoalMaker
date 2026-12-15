export type TicketStatus =
  | "Backlog"
  | "Ready"
  | "In Progress"
  | "In Review"
  | "Done";

export type TicketPriority = "Critical" | "High" | "Medium" | "Low";

export interface SmarterFields {
  specific: string;
  measurable: string;
  achievable: string;
  relevant: string;
  timeBound: string;
  emotion: string;
  reviewed: string;
}

export interface Subtask {
  text: string;
  done: boolean;
}

export interface TicketEvidence {
  url?: string;
  metric?: string;
  notes?: string;
}

export interface Ticket {
  id: string;
  phase: string;
  timeline: string;
  days: number;
  points: number;
  priority: TicketPriority;
  status: TicketStatus;
  title: string;
  fact: string;
  smarter: SmarterFields;
  subtasks: Subtask[];
  evidence: TicketEvidence;
}

export interface Goal {
  id: string;
  title: string;
  category: string;
  accentColor: string;
  timeframe: string;
  startDate: string;
  targetDate: string;
  prefix: string;
  status: string;
  outcome: string;
  emotion: string;
  phases: string[];
  auditChecks: Record<string, boolean>;
  tickets: Ticket[];
}

export interface PortfolioExport {
  goals: Goal[];
}
