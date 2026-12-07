import React, { useMemo, useState } from 'react';
import {
  Check,
  Flame,
  Moon,
  Pencil,
  Plus,
  RotateCcw,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { CategoryIconContainer, HABIT_CATEGORIES } from '../components/CategoryBadgeIcon';
import { CircularProgressRing } from '../components/CircularProgressRing';
import { Button, Card, FilterChip, IconButton } from '../components/ui/MaterialPrimitives';
import { Habit, HabitCategory, UserProfile } from '../types/habit';
import {
  formatReadableDate,
  formatTime12h,
  getTimeGreeting,
  getTodayKey,
} from '../utils/dateUtils';
import {
  calculateCurrentStreak,
  getDailyProgress,
  getWeeklySummaries,
  isHabitCompletedOnDate,
  isHabitScheduledForDate,
} from '../utils/habitStats';

interface HomeDashboardScreenProps {
  habits: Habit[];
  profile: UserProfile;
  selectedDateKey: string;
  onSelectDate: (dateKey: string) => void;
  onToggleHabit: (habitId: string, dateKey: string) => void;
  onEditHabit: (habit: Habit) => void;
  onDeleteHabit: (habitId: string) => void;
  onAddNewClick: () => void;
  onToggleDarkMode: () => void;
}

export function HomeDashboardScreen({
  habits,
  profile,
  selectedDateKey,
  onSelectDate,
  onToggleHabit,
  onEditHabit,
  onDeleteHabit,
  onAddNewClick,
  onToggleDarkMode,
}: HomeDashboardScreenProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | HabitCategory>('All');
  const [showOffSchedule, setShowOffSchedule] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const todayKey = getTodayKey();
  const isViewingToday = selectedDateKey === todayKey;
  const isViewingFuture = selectedDateKey > todayKey;

  const firstName = profile.name.trim().split(/\s+/)[0] || 'Student';
  const greeting = getTimeGreeting();

  const weekDays = useMemo(
    () => getWeeklySummaries(habits, profile.weekStartsOn, todayKey),
    [habits, profile.weekStartsOn, todayKey]
  );

  const dailyProgress = useMemo(
    () => getDailyProgress(habits, selectedDateKey),
    [habits, selectedDateKey]
  );

  const scheduledForDate = useMemo(
    () => habits.filter((h) => isHabitScheduledForDate(h, selectedDateKey)),
    [habits, selectedDateKey]
  );

  const offScheduleCount = habits.length - scheduledForDate.length;

  const visibleHabits = useMemo(() => {
    const base = showOffSchedule ? habits : scheduledForDate;
    const byCat =
      selectedCategory === 'All'
        ? base
        : base.filter((h) => h.category === selectedCategory);

    if (!profile.moveCompletedToBottom) {
      return byCat;
    }

    return [...byCat].sort((a, b) => {
      const aDone = isHabitCompletedOnDate(a, selectedDateKey) ? 1 : 0;
      const bDone = isHabitCompletedOnDate(b, selectedDateKey) ? 1 : 0;
      return aDone - bDone;
    });
  }, [
    habits,
    scheduledForDate,
    showOffSchedule,
    selectedCategory,
    profile.moveCompletedToBottom,
    selectedDateKey,
  ]);

  const progressMessage = useMemo(() => {
    if (dailyProgress.total === 0) {
      return 'No habits scheduled for this day yet.';
    }
    if (dailyProgress.percentage === 100) {
      return 'All scheduled habits done. Great focus today!';
    }
    if (dailyProgress.percentage >= profile.dailyGoalPercent) {
      return `Goal reached (${profile.dailyGoalPercent}% target). Keep the momentum!`;
    }
    const remaining = dailyProgress.total - dailyProgress.completed;
    return `${remaining} ${remaining === 1 ? 'habit' : 'habits'} left to reach 100%.`;
  }, [dailyProgress, profile.dailyGoalPercent]);

  return (
    <div className="animate-surface-enter flex flex-col gap-5">
      {/* Top Header */}
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[13px] font-medium text-[var(--hf-on-surface-variant)] tabular-nums">
            <span>{formatReadableDate(selectedDateKey)}</span>
            {!isViewingToday && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => onSelectDate(todayKey)}
                  className="inline-flex items-center gap-1 text-[var(--hf-primary)] font-semibold hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Back to Today</span>
                </button>
              </>
            )}
          </div>
          <h1 className="mt-0.5 font-display text-[28px] sm:text-[32px] font-bold leading-[34px] tracking-[-0.25px] text-[var(--hf-on-surface)] text-balance">
            {greeting}, {firstName}
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <IconButton
            label={profile.darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            variant="tonal"
            onClick={onToggleDarkMode}
          >
            {profile.darkMode ? (
              <Sun className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Moon className="w-5 h-5" aria-hidden="true" />
            )}
          </IconButton>

          <Button
            variant="primary"
            icon={<Plus className="w-4 h-4" aria-hidden="true" />}
            onClick={onAddNewClick}
            className="hidden sm:inline-flex"
          >
            Add Habit
          </Button>
        </div>
      </header>

      {/* Weekly 7-Day Interactive Strip */}
      <section aria-label="Week days" className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {weekDays.map((day) => {
          const isSelected = day.dateKey === selectedDateKey;
          return (
            <button
              key={day.dateKey}
              type="button"
              onClick={() => onSelectDate(day.dateKey)}
              aria-pressed={isSelected}
              className={`min-h-[64px] py-2 px-1 rounded-[16px] flex flex-col items-center justify-between transition-state cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hf-primary)] ${
                isSelected
                  ? 'bg-[var(--hf-primary)] text-[var(--hf-on-primary)] shadow-sm'
                  : day.isToday
                  ? 'bg-[var(--hf-secondary-container)] text-[var(--hf-on-secondary-container)]'
                  : 'bg-[var(--hf-surface-container-lowest)] text-[var(--hf-on-surface-variant)] border border-[color-mix(in_srgb,var(--hf-outline-variant)_45%,transparent)] hover:bg-[var(--hf-surface-container-low)]'
              }`}
            >
              <span className="text-[11px] font-semibold tracking-[0.2px]">
                {day.shortLabel.slice(0, 3)}
              </span>
              <span className="font-display text-[15px] font-bold tabular-nums leading-none">
                {day.dayNumber}
              </span>
              <span
                aria-hidden="true"
                className={`h-1.5 w-4 rounded-full transition-state ${
                  day.total === 0 || day.isFuture
                    ? 'bg-transparent'
                    : isSelected
                    ? day.percentage === 100
                      ? 'bg-[var(--hf-on-primary)]'
                      : 'bg-[var(--hf-on-primary)]/45'
                    : day.percentage === 100
                    ? 'bg-[var(--hf-primary)]'
                    : day.percentage > 0
                    ? 'bg-[var(--hf-primary)]/45'
                    : 'bg-[var(--hf-outline-variant)]'
                }`}
              />
            </button>
          );
        })}
      </section>

      {/* Daily Progress Summary Card (card-elevated, 20px radius) */}
      <Card variant="elevated" className="p-5 flex items-center justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-semibold uppercase tracking-[0.4px] text-[var(--hf-primary)]">
            {isViewingToday ? "Today's Progress" : `${formatReadableDate(selectedDateKey)} Progress`}
          </p>
          <h2 className="mt-1 font-display text-[20px] font-semibold leading-[26px] text-[var(--hf-on-surface)] tabular-nums">
            {dailyProgress.completed} of {dailyProgress.total}{' '}
            {dailyProgress.total === 1 ? 'habit' : 'habits'} completed
          </h2>
          <p className="mt-1.5 text-[14px] leading-[20px] text-[var(--hf-on-surface-variant)]">
            {progressMessage}
          </p>
        </div>

        <CircularProgressRing percentage={dailyProgress.percentage} />
      </Card>

      {/* Category Filter Bar */}
      <section aria-label="Filter habits by category" className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
            <FilterChip
              active={selectedCategory === 'All'}
              onClick={() => setSelectedCategory('All')}
            >
              All
            </FilterChip>
            {HABIT_CATEGORIES.map((category) => (
              <FilterChip
                key={category}
                active={selectedCategory === category}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </FilterChip>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-[18px] font-semibold text-[var(--hf-on-surface)]">
            {showOffSchedule ? 'All Habits' : isViewingToday ? "Today's Habits" : 'Scheduled Habits'}
            <span className="ml-2 text-[14px] font-medium tabular-nums text-[var(--hf-on-surface-variant)]">
              ({visibleHabits.length})
            </span>
          </h2>

          {offScheduleCount > 0 && (
            <button
              type="button"
              onClick={() => setShowOffSchedule((prev) => !prev)}
              className="text-[13px] font-semibold text-[var(--hf-primary)] hover:underline cursor-pointer whitespace-nowrap"
            >
              {showOffSchedule ? 'Scheduled only' : `Show all (${habits.length})`}
            </button>
          )}
        </div>
      </section>

      {/* Habit List */}
      <section aria-label="Habit list" className="flex flex-col gap-3">
        {visibleHabits.length === 0 ? (
          <Card variant="tonal" className="p-6 text-center flex flex-col items-center gap-3">
            <p className="font-display text-[17px] font-semibold text-[var(--hf-on-surface)]">
              {habits.length === 0
                ? 'Start building your routine'
                : 'No habits match this view'}
            </p>
            <p className="text-[14px] text-[var(--hf-on-surface-variant)] max-w-sm">
              {habits.length === 0
                ? 'Add your first study block, workout, or wellness habit to track your daily streak.'
                : 'Try switching categories or add a new habit for this schedule.'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 mt-1">
              {selectedCategory !== 'All' && (
                <Button variant="outline" onClick={() => setSelectedCategory('All')}>
                  Clear Filter
                </Button>
              )}
              <Button
                variant="primary"
                icon={<Plus className="w-4 h-4" aria-hidden="true" />}
                onClick={onAddNewClick}
              >
                Add Habit
              </Button>
            </div>
          </Card>
        ) : (
          visibleHabits.map((habit) => {
            const isCompleted = isHabitCompletedOnDate(habit, selectedDateKey);
            const isScheduled = isHabitScheduledForDate(habit, selectedDateKey);
            const currentStreak = calculateCurrentStreak(habit, todayKey);
            const isConfirmingDelete = confirmDeleteId === habit.id;

            const metadataParts = [
              habit.category,
              habit.targetNote.trim() || null,
              profile.notificationsEnabled && habit.reminderEnabled && habit.reminderTime
                ? formatTime12h(habit.reminderTime)
                : null,
              !isScheduled ? 'Off schedule' : null,
            ].filter(Boolean);

            return (
              <Card
                key={habit.id}
                variant="interactive"
                className={`p-3.5 sm:p-4 transition-state ${
                  isCompleted ? 'bg-[var(--hf-surface-container-low)]' : ''
                }`}
              >
                <div className="flex items-center gap-2.5 sm:gap-3">
                  {/* Completion Checkbox Button (44px+ hitbox) */}
                  <button
                    type="button"
                    disabled={isViewingFuture}
                    onClick={() => onToggleHabit(habit.id, selectedDateKey)}
                    aria-label={
                      isViewingFuture
                        ? `Cannot complete ${habit.title} for a future date`
                        : isCompleted
                        ? `Mark ${habit.title} as incomplete`
                        : `Mark ${habit.title} as completed`
                    }
                    aria-pressed={isCompleted}
                    className="min-w-[44px] min-h-[44px] w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-state cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hf-primary)]"
                  >
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-state ${
                        isCompleted
                          ? 'bg-[var(--hf-primary)] border-[var(--hf-primary)] text-[var(--hf-on-primary)] scale-100'
                          : 'border-[var(--hf-outline)] bg-transparent hover:border-[var(--hf-primary)]'
                      }`}
                    >
                      {isCompleted && <Check className="w-4 h-4" strokeWidth={3} aria-hidden="true" />}
                    </span>
                  </button>

                  {/* Category Icon */}
                  <div className="hidden sm:block">
                    <CategoryIconContainer category={habit.category} completed={isCompleted} />
                  </div>

                  {/* Title & Clean Unboxed Metadata */}
                  <button
                    type="button"
                    disabled={isViewingFuture}
                    onClick={() => onToggleHabit(habit.id, selectedDateKey)}
                    className="flex-1 min-w-0 text-left cursor-pointer disabled:cursor-default focus-visible:outline-none"
                  >
                    <p
                      className={`text-[15px] font-semibold leading-[20px] line-clamp-2 transition-state ${
                        isCompleted
                          ? 'line-through text-[var(--hf-on-surface-variant)]'
                          : 'text-[var(--hf-on-surface)]'
                      }`}
                    >
                      {habit.title}
                    </p>
                    <p className="mt-0.5 text-[12px] sm:text-[13px] leading-[17px] text-[var(--hf-on-surface-variant)] truncate">
                      {metadataParts.join(' · ')}
                    </p>
                  </button>

                  {/* Streak Count + Edit/Delete Controls */}
                  <div className="flex items-center gap-0.5 shrink-0">
                    <div
                      title={`Current streak: ${currentStreak} days`}
                      className="px-2 flex items-center gap-1 font-mono-tabular text-[13px] font-medium text-[var(--hf-primary)]"
                    >
                      <Flame className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{currentStreak}d</span>
                    </div>

                    <IconButton
                      label={`Edit ${habit.title}`}
                      onClick={() => onEditHabit(habit)}
                    >
                      <Pencil className="w-4 h-4" aria-hidden="true" />
                    </IconButton>

                    <IconButton
                      label={`Delete ${habit.title}`}
                      variant="danger"
                      onClick={() =>
                        setConfirmDeleteId(isConfirmingDelete ? null : habit.id)
                      }
                    >
                      {isConfirmingDelete ? (
                        <X className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      )}
                    </IconButton>
                  </div>
                </div>

                {/* Inline Safe Delete Confirmation */}
                {isConfirmingDelete && (
                  <div className="mt-3 pt-3 border-t border-[color-mix(in_srgb,var(--hf-outline-variant)_45%,transparent)] flex items-center justify-between gap-3">
                    <span className="text-[13px] font-medium text-[var(--hf-error)]">
                      Remove this habit and its streak history?
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        variant="ghost"
                        onClick={() => setConfirmDeleteId(null)}
                        className="!min-h-[36px] !px-3 !py-1 text-[13px]"
                      >
                        Cancel
                      </Button>
                      <Button
                        variant="danger"
                        onClick={() => {
                          onDeleteHabit(habit.id);
                          setConfirmDeleteId(null);
                        }}
                        className="!min-h-[36px] !px-3.5 !py-1 text-[13px]"
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            );
          })
        )}
      </section>

      {/* Mobile Floating Add Habit CTA above bottom bar */}
      <div className="sm:hidden pt-1">
        <Button
          variant="primary"
          fullWidth
          icon={<Plus className="w-4 h-4" aria-hidden="true" />}
          onClick={onAddNewClick}
        >
          Add Habit
        </Button>
      </div>
    </div>
  );
}
