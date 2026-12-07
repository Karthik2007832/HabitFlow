export type HabitCategory = 'Study' | 'Classes' | 'Fitness' | 'Wellness';

export type HabitFrequency = 'daily' | 'weekdays' | 'weekends' | 'custom';

export type AppTab = 'home' | 'add' | 'stats' | 'profile';

export interface Habit {
  id: string;
  title: string;
  category: HabitCategory;
  targetNote: string;
  frequency: HabitFrequency;
  daysOfWeek: number[]; // 0 (Sun) - 6 (Sat)
  reminderEnabled: boolean;
  reminderTime: string; // HH:mm
  completedDates: string[]; // YYYY-MM-DD local dates
  createdAt: string;
}

export interface UserProfile {
  name: string;
  major: string;
  academicYear: string;
  dailyGoalPercent: number;
  darkMode: boolean;
  notificationsEnabled: boolean;
  weekStartsOn: 'monday' | 'sunday';
  moveCompletedToBottom: boolean;
}

export interface DaySummary {
  dateKey: string;
  shortLabel: string;
  dayNumber: number;
  completed: number;
  total: number;
  percentage: number;
  isToday: boolean;
  isFuture: boolean;
}
