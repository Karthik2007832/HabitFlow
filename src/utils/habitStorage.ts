import { Habit, UserProfile } from '../types/habit';
import { addDays, getTodayKey, parseLocalDateKey, toLocalDateKey } from './dateUtils';

const HABITS_KEY = 'habitflow_habits_v1';
const PROFILE_KEY = 'habitflow_profile_v1';
const INITIALIZED_KEY = 'habitflow_initialized_v1';

export const DEFAULT_PROFILE: UserProfile = {
  name: 'Alex Rivera',
  major: 'Computer Science',
  academicYear: 'Junior',
  dailyGoalPercent: 80,
  darkMode: false,
  notificationsEnabled: true,
  weekStartsOn: 'monday',
  moveCompletedToBottom: true,
};

function daysAgoKey(daysAgo: number): string {
  const today = parseLocalDateKey(getTodayKey());
  return toLocalDateKey(addDays(today, -daysAgo));
}

export function createSeedHabits(): Habit[] {
  return [
    {
      id: 'habit-review-notes',
      title: 'Review lecture notes',
      category: 'Study',
      targetNote: '30 min active recall',
      frequency: 'weekdays',
      daysOfWeek: [1, 2, 3, 4, 5],
      reminderEnabled: true,
      reminderTime: '17:30',
      completedDates: [0, 1, 2, 3, 4, 5, 7, 8].map(daysAgoKey),
      createdAt: daysAgoKey(14),
    },
    {
      id: 'habit-attend-lab',
      title: 'Prep lab & problem sets',
      category: 'Classes',
      targetNote: '1 module',
      frequency: 'daily',
      daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
      reminderEnabled: true,
      reminderTime: '09:00',
      completedDates: [0, 1, 2, 4, 5, 6].map(daysAgoKey),
      createdAt: daysAgoKey(14),
    },
    {
      id: 'habit-campus-run',
      title: 'Campus track workout',
      category: 'Fitness',
      targetNote: '4 km or 35 min',
      frequency: 'custom',
      daysOfWeek: [1, 3, 5, 6, 0],
      reminderEnabled: true,
      reminderTime: '07:30',
      completedDates: [1, 2, 3, 5, 6, 8].map(daysAgoKey),
      createdAt: daysAgoKey(14),
    },
    {
      id: 'habit-hydration',
      title: 'Hydrate 2.5L water',
      category: 'Wellness',
      targetNote: '2.5 liters',
      frequency: 'daily',
      daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
      reminderEnabled: false,
      reminderTime: '14:00',
      completedDates: [0, 1, 2, 3, 4, 5, 6, 7].map(daysAgoKey),
      createdAt: daysAgoKey(14),
    },
    {
      id: 'habit-sleep-winddown',
      title: 'Screens off before sleep',
      category: 'Wellness',
      targetNote: '11:30 PM cutoff',
      frequency: 'daily',
      daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
      reminderEnabled: true,
      reminderTime: '23:15',
      completedDates: [1, 3, 4, 6].map(daysAgoKey),
      createdAt: daysAgoKey(10),
    },
  ];
}

export function loadHabits(): Habit[] {
  try {
    const initialized = localStorage.getItem(INITIALIZED_KEY);
    const raw = localStorage.getItem(HABITS_KEY);
    if (!initialized && !raw) {
      const seeded = createSeedHabits();
      saveHabits(seeded);
      localStorage.setItem(INITIALIZED_KEY, 'true');
      return seeded;
    }
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return createSeedHabits();
  }
}

export function saveHabits(habits: Habit[]): void {
  try {
    localStorage.setItem(HABITS_KEY, JSON.stringify(habits));
    localStorage.setItem(INITIALIZED_KEY, 'true');
  } catch {
    // Ignore storage quota issues safely
  }
}

export function loadProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) {
      const prefersDark =
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-color-scheme: dark)').matches;
      const initial = { ...DEFAULT_PROFILE, darkMode: prefersDark };
      saveProfile(initial);
      return initial;
    }
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_PROFILE, ...parsed };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota issues safely
  }
}
