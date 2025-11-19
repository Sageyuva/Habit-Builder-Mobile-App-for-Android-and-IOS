export interface Task {
  id: string;
  name: string;
  xp: number;
  estimatedTime?: number; // in minutes
  dueTime?: string; // ISO date string
  completed: boolean;
  completedAt?: string; // ISO date string
  createdAt: string; // ISO date string
  scheduledDate?: string; // ISO date string for specific day
  priority?: 'low' | 'medium' | 'high';
  recurrence?: {
    type: 'daily' | 'weekly' | 'none';
    daysOfWeek?: number[]; // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  };
}

export interface QuestHistory {
  id: string;
  taskId: string;
  taskName: string;
  xpEarned: number;
  completedAt: string; // ISO date string
  date: string; // ISO date string (date only)
}

export interface FineRecord {
  id: string;
  taskId: string;
  taskName: string;
  fineAmount: number;
  dueTime?: string; // ISO date string
  missedAt: string; // ISO date string when fine was applied
  date: string; // ISO date string (date only)
}

export interface User {
  xp: number;
  level: number;
  totalXp: number; // cumulative XP across all levels
  totalFines: number; // total fines paid
}

export interface DailyGoals {
  xpTarget: number;
  taskTarget: number;
}

export interface AppData {
  user: User;
  tasks: Task[];
  goals: DailyGoals;
  lastResetDate: string; // ISO date string for daily reset
  questHistory: QuestHistory[]; // All completed quests history
  fineHistory: FineRecord[]; // All fines applied
}

