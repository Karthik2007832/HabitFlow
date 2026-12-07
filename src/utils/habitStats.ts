import { DaySummary, Habit, HabitCategory, HabitFrequency } from '../types/habit';
import { addDays, DAY_SHORT_NAMES, getCurrentWeekDates, getTodayKey, parseLocalDateKey, toLocalDateKey } from './dateUtils';

export function getDaysForFrequency(frequency: HabitFrequency, customDays: number[]): number[] {
  switch (frequency) {
    case 'daily':
      return [0, 1, 2, 3, 4, 5, 6];
    case 'weekdays':
      return [1, 2, 3, 4, 5];
    case 'weekends':
      return [0, 6];
    case 'custom':
      return customDays.length > 0 ? [...customDays].sort((a, b) => a - b) : [1, 2, 3, 4, 5];
  }
}

export function isHabitScheduledForDate(habit: Habit, dateKey: string): boolean {
  const day = parseLocalDateKey(dateKey).getDay();
  return habit.daysOfWeek.includes(day);
}

export function isHabitCompletedOnDate(habit: Habit, dateKey: string): boolean {
  return habit.completedDates.includes(dateKey);
}

export function getDailyProgress(habits: Habit[], dateKey: string): {
  completed: number;
  total: number;
  percentage: number;
} {
  const scheduled = habits.filter((h) => isHabitScheduledForDate(h, dateKey));
  if (scheduled.length === 0) {
    return { completed: 0, total: 0, percentage: 0 };
  }
  const completed = scheduled.filter((h) => isHabitCompletedOnDate(h, dateKey)).length;
  const percentage = Math.round((completed / scheduled.length) * 100);
  return { completed, total: scheduled.length, percentage };
}

export function calculateCurrentStreak(habit: Habit, referenceDateKey: string = getTodayKey()): number {
  const completedSet = new Set(habit.completedDates);
  const refDate = parseLocalDateKey(referenceDateKey);
  let streak = 0;

  for (let offset = 0; offset < 365; offset++) {
    const checkDate = addDays(refDate, -offset);
    const key = toLocalDateKey(checkDate);
    const scheduled = isHabitScheduledForDate(habit, key);

    if (!scheduled) {
      continue;
    }

    if (completedSet.has(key)) {
      streak++;
    } else {
      // Allow today to remain uncompleted without breaking an active streak from yesterday
      if (offset === 0) {
        continue;
      }
      break;
    }
  }

  return streak;
}

export function calculateBestStreak(habit: Habit): number {
  if (habit.completedDates.length === 0) return 0;

  const sorted = [...habit.completedDates].sort();
  const earliest = parseLocalDateKey(sorted[0]);
  const today = parseLocalDateKey(getTodayKey());
  const completedSet = new Set(sorted);

  let best = 0;
  let current = 0;

  for (let cursor = new Date(earliest); cursor <= today; cursor = addDays(cursor, 1)) {
    const key = toLocalDateKey(cursor);
    if (!isHabitScheduledForDate(habit, key)) {
      continue;
    }
    if (completedSet.has(key)) {
      current++;
      if (current > best) best = current;
    } else {
      current = 0;
    }
  }

  return best;
}

export function getWeeklySummaries(
  habits: Habit[],
  weekStartsOn: 'monday' | 'sunday',
  anchorDateKey?: string
): DaySummary[] {
  const todayKey = getTodayKey();
  const weekDates = getCurrentWeekDates(weekStartsOn, anchorDateKey);

  return weekDates.map((date) => {
    const dateKey = toLocalDateKey(date);
    const { completed, total, percentage } = getDailyProgress(habits, dateKey);
    return {
      dateKey,
      shortLabel: DAY_SHORT_NAMES[date.getDay()],
      dayNumber: date.getDate(),
      completed,
      total,
      percentage,
      isToday: dateKey === todayKey,
      isFuture: dateKey > todayKey,
    };
  });
}

export function getCategoryBreakdown(
  habits: Habit[],
  weekSummaries: DaySummary[]
): Array<{
  category: HabitCategory;
  habitCount: number;
  completedCount: number;
  scheduledCount: number;
  percentage: number;
}> {
  const categories: HabitCategory[] = ['Study', 'Classes', 'Fitness', 'Wellness'];
  const pastAndToday = weekSummaries.filter((d) => !d.isFuture);

  return categories.map((category) => {
    const catHabits = habits.filter((h) => h.category === category);
    let completedCount = 0;
    let scheduledCount = 0;

    for (const day of pastAndToday) {
      for (const habit of catHabits) {
        if (isHabitScheduledForDate(habit, day.dateKey)) {
          scheduledCount++;
          if (isHabitCompletedOnDate(habit, day.dateKey)) {
            completedCount++;
          }
        }
      }
    }

    return {
      category,
      habitCount: catHabits.length,
      completedCount,
      scheduledCount,
      percentage: scheduledCount > 0 ? Math.round((completedCount / scheduledCount) * 100) : 0,
    };
  });
}

export function getLastSevenDaysDots(habit: Habit): Array<{ dateKey: string; label: string; done: boolean; scheduled: boolean }> {
  const today = parseLocalDateKey(getTodayKey());
  return Array.from({ length: 7 }, (_, idx) => {
    const date = addDays(today, idx - 6);
    const dateKey = toLocalDateKey(date);
    return {
      dateKey,
      label: DAY_SHORT_NAMES[date.getDay()].slice(0, 1),
      done: isHabitCompletedOnDate(habit, dateKey),
      scheduled: isHabitScheduledForDate(habit, dateKey),
    };
  });
}
