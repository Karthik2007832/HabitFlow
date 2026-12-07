import React, { useMemo, useState } from 'react';
import { Award, Calendar, CheckCircle2, ChevronLeft, ChevronRight, Flame } from 'lucide-react';
import { CategoryIconContainer } from '../components/CategoryBadgeIcon';
import { Card, IconButton } from '../components/ui/MaterialPrimitives';
import { Habit, UserProfile } from '../types/habit';
import { addDays, formatReadableDate, getTodayKey, parseLocalDateKey, toLocalDateKey } from '../utils/dateUtils';
import {
  calculateBestStreak,
  calculateCurrentStreak,
  getCategoryBreakdown,
  getLastSevenDaysDots,
  getWeeklySummaries,
} from '../utils/habitStats';

interface StatisticsScreenProps {
  habits: Habit[];
  profile: UserProfile;
}

export function StatisticsScreen({ habits, profile }: StatisticsScreenProps) {
  const [weekOffset, setWeekOffset] = useState(0);
  const [inspectedDayKey, setInspectedDayKey] = useState<string>(getTodayKey());

  const anchorKey = useMemo(() => {
    const today = parseLocalDateKey(getTodayKey());
    return toLocalDateKey(addDays(today, weekOffset * 7));
  }, [weekOffset]);

  const weeklySummaries = useMemo(
    () => getWeeklySummaries(habits, profile.weekStartsOn, anchorKey),
    [habits, profile.weekStartsOn, anchorKey]
  );

  const selectedBar = useMemo(() => {
    return (
      weeklySummaries.find((d) => d.dateKey === inspectedDayKey) ||
      weeklySummaries.find((d) => d.isToday) ||
      weeklySummaries[0]
    );
  }, [weeklySummaries, inspectedDayKey]);

  const weeklyTotals = useMemo(() => {
    const activeDays = weeklySummaries.filter((d) => !d.isFuture && d.total > 0);
    const completed = activeDays.reduce((sum, d) => sum + d.completed, 0);
    const scheduled = activeDays.reduce((sum, d) => sum + d.total, 0);
    const average = scheduled > 0 ? Math.round((completed / scheduled) * 100) : 0;
    return { completed, scheduled, average };
  }, [weeklySummaries]);

  const streakMetrics = useMemo(() => {
    const todayKey = getTodayKey();
    let bestCurrent = 0;
    let allTimeBest = 0;
    let totalCheckIns = 0;

    for (const h of habits) {
      const curr = calculateCurrentStreak(h, todayKey);
      const best = calculateBestStreak(h);
      if (curr > bestCurrent) bestCurrent = curr;
      if (best > allTimeBest) allTimeBest = best;
      totalCheckIns += h.completedDates.length;
    }

    return { bestCurrent, allTimeBest, totalCheckIns };
  }, [habits]);

  const categoryBreakdown = useMemo(
    () => getCategoryBreakdown(habits, weeklySummaries),
    [habits, weeklySummaries]
  );

  const weekRangeLabel = useMemo(() => {
    if (weeklySummaries.length === 0) return '';
    const first = formatReadableDate(weeklySummaries[0].dateKey);
    const last = formatReadableDate(weeklySummaries[weeklySummaries.length - 1].dateKey);
    return `${first} – ${last}`;
  }, [weeklySummaries]);

  return (
    <div className="animate-surface-enter flex flex-col gap-5">
      {/* Header */}
      <header>
        <h1 className="font-display text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-[var(--hf-on-surface)]">
          Statistics
        </h1>
        <p className="mt-0.5 text-[14px] text-[var(--hf-on-surface-variant)]">
          Weekly consistency, completion rates, and habit streaks.
        </p>
      </header>

      {/* Top 4 KPI Summary Cards */}
      <section aria-label="Key habit metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card variant="elevated" className="p-4">
          <div className="flex items-center justify-between text-[var(--hf-primary)]">
            <span className="text-[12px] font-semibold text-[var(--hf-on-surface-variant)]">
              Weekly Rate
            </span>
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-[28px] font-bold leading-none tabular-nums text-[var(--hf-on-surface)]">
            {weeklyTotals.average}%
          </p>
          <p className="mt-1.5 text-[12px] tabular-nums text-[var(--hf-on-surface-variant)]">
            {weeklyTotals.completed} of {weeklyTotals.scheduled} scheduled
          </p>
        </Card>

        <Card variant="elevated" className="p-4">
          <div className="flex items-center justify-between text-[var(--hf-primary)]">
            <span className="text-[12px] font-semibold text-[var(--hf-on-surface-variant)]">
              Active Streak
            </span>
            <Flame className="w-4 h-4 shrink-0" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-[28px] font-bold leading-none tabular-nums text-[var(--hf-on-surface)]">
            {streakMetrics.bestCurrent}
            <span className="text-[15px] font-semibold ml-1 text-[var(--hf-on-surface-variant)]">
              days
            </span>
          </p>
          <p className="mt-1.5 text-[12px] tabular-nums text-[var(--hf-on-surface-variant)]">
            Best ever: {streakMetrics.allTimeBest} days
          </p>
        </Card>

        <Card variant="elevated" className="p-4">
          <div className="flex items-center justify-between text-[var(--hf-primary)]">
            <span className="text-[12px] font-semibold text-[var(--hf-on-surface-variant)]">
              All Check-ins
            </span>
            <Award className="w-4 h-4 shrink-0" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-[28px] font-bold leading-none tabular-nums text-[var(--hf-on-surface)]">
            {streakMetrics.totalCheckIns}
          </p>
          <p className="mt-1.5 text-[12px] text-[var(--hf-on-surface-variant)]">
            Completed sessions
          </p>
        </Card>

        <Card variant="elevated" className="p-4">
          <div className="flex items-center justify-between text-[var(--hf-primary)]">
            <span className="text-[12px] font-semibold text-[var(--hf-on-surface-variant)]">
              Active Habits
            </span>
            <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-[28px] font-bold leading-none tabular-nums text-[var(--hf-on-surface)]">
            {habits.length}
          </p>
          <p className="mt-1.5 text-[12px] tabular-nums text-[var(--hf-on-surface-variant)]">
            Goal: {profile.dailyGoalPercent}% daily
          </p>
        </Card>
      </section>

      {/* Weekly Progress Bar Chart */}
      <Card variant="elevated" className="p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-[18px] font-semibold text-[var(--hf-on-surface)]">
              Weekly Progress
            </h2>
            <p className="text-[12px] tabular-nums text-[var(--hf-on-surface-variant)]">
              {weekRangeLabel}
            </p>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <IconButton
              label="Previous week"
              variant="tonal"
              onClick={() => setWeekOffset((w) => w - 1)}
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </IconButton>
            <IconButton
              label="Next week"
              variant="tonal"
              disabled={weekOffset >= 0}
              onClick={() => setWeekOffset((w) => Math.min(0, w + 1))}
              className={weekOffset >= 0 ? 'opacity-40 pointer-events-none' : ''}
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </IconButton>
          </div>
        </div>

        {/* Selected Bar Readout */}
        {selectedBar && (
          <div className="rounded-[12px] bg-[var(--hf-surface-container-low)] px-3.5 py-2.5 flex items-center justify-between gap-2 text-[13px]">
            <span className="font-semibold text-[var(--hf-on-surface)]">
              {formatReadableDate(selectedBar.dateKey)}
              {selectedBar.isToday ? ' (Today)' : ''}
            </span>
            <span className="font-mono-tabular font-medium text-[var(--hf-primary)]">
              {selectedBar.isFuture
                ? 'Upcoming'
                : `${selectedBar.completed}/${selectedBar.total} · ${selectedBar.percentage}%`}
            </span>
          </div>
        )}

        {/* 7-Bar Vertical Chart */}
        <div className="grid grid-cols-7 gap-2 sm:gap-3 pt-2 items-end h-[180px]">
          {weeklySummaries.map((day) => {
            const isSelected = selectedBar?.dateKey === day.dateKey;
            const heightPercent = day.isFuture ? 0 : Math.max(day.percentage, day.completed > 0 ? 10 : 0);

            return (
              <button
                key={day.dateKey}
                type="button"
                onClick={() => setInspectedDayKey(day.dateKey)}
                aria-label={`${day.shortLabel} ${day.dayNumber}: ${day.percentage}% completed`}
                className="h-full flex flex-col items-center justify-end gap-2 cursor-pointer group focus-visible:outline-2 focus-visible:outline-[var(--hf-primary)] rounded-lg"
              >
                <span className="font-mono-tabular text-[11px] font-medium text-[var(--hf-on-surface-variant)]">
                  {day.isFuture ? '–' : `${day.percentage}%`}
                </span>
                <div
                  className={`w-full max-w-[34px] h-[116px] rounded-full p-1 flex items-end overflow-hidden transition-state ${
                    isSelected
                      ? 'bg-[var(--hf-secondary-container)] ring-2 ring-[var(--hf-primary)]'
                      : 'bg-[var(--hf-surface-container-low)] group-hover:bg-[var(--hf-secondary-container)]/60'
                  }`}
                >
                  <div
                    className={`w-full rounded-full transition-progress ${
                      day.percentage === 100
                        ? 'bg-[var(--hf-primary)]'
                        : 'bg-[var(--hf-primary-container)] dark:bg-[var(--hf-primary)]'
                    }`}
                    style={{ height: `${heightPercent}%` }}
                  />
                </div>
                <span
                  className={`text-[12px] font-semibold ${
                    day.isToday || isSelected
                      ? 'text-[var(--hf-primary)]'
                      : 'text-[var(--hf-on-surface-variant)]'
                  }`}
                >
                  {day.shortLabel.slice(0, 3)}
                </span>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Category Breakdown & Habit Streaks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Category Consistency */}
        <Card variant="elevated" className="p-5 flex flex-col gap-4">
          <h2 className="font-display text-[18px] font-semibold text-[var(--hf-on-surface)]">
            Category Consistency
          </h2>
          <div className="flex flex-col gap-3.5">
            {categoryBreakdown.map((item) => (
              <div key={item.category} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="font-semibold text-[var(--hf-on-surface)]">
                    {item.category}
                    <span className="ml-1.5 font-normal text-[var(--hf-on-surface-variant)] tabular-nums">
                      ({item.habitCount})
                    </span>
                  </span>
                  <span className="font-mono-tabular text-[var(--hf-on-surface-variant)]">
                    {item.scheduledCount > 0
                      ? `${item.completedCount}/${item.scheduledCount} · ${item.percentage}%`
                      : 'No data'}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[var(--hf-secondary-container)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--hf-primary)] transition-progress"
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Individual Habit Streaks & 7-Day Matrix */}
        <Card variant="elevated" className="p-5 flex flex-col gap-4">
          <h2 className="font-display text-[18px] font-semibold text-[var(--hf-on-surface)]">
            Habit Streaks (Last 7 Days)
          </h2>
          {habits.length === 0 ? (
            <p className="text-[14px] text-[var(--hf-on-surface-variant)]">
              Add habits to track individual streaks and 7-day consistency.
            </p>
          ) : (
            <div className="flex flex-col divide-y divide-[color-mix(in_srgb,var(--hf-outline-variant)_40%,transparent)]">
              {habits.map((habit) => {
                const curr = calculateCurrentStreak(habit);
                const best = calculateBestStreak(habit);
                const dots = getLastSevenDaysDots(habit);

                return (
                  <div
                    key={habit.id}
                    className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <CategoryIconContainer category={habit.category} completed={curr > 0} />
                      <div className="min-w-0">
                        <p className="text-[14px] font-semibold text-[var(--hf-on-surface)] truncate">
                          {habit.title}
                        </p>
                        <p className="text-[12px] font-mono-tabular text-[var(--hf-on-surface-variant)]">
                          {curr}d current · {best}d best
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0" aria-label="Last 7 days">
                      {dots.map((dot) => (
                        <span
                          key={dot.dateKey}
                          title={`${formatReadableDate(dot.dateKey)}: ${
                            dot.done ? 'Completed' : dot.scheduled ? 'Missed' : 'Off schedule'
                          }`}
                          className={`w-5 h-5 rounded-[6px] text-[10px] font-semibold flex items-center justify-center ${
                            dot.done
                              ? 'bg-[var(--hf-primary)] text-[var(--hf-on-primary)]'
                              : dot.scheduled
                              ? 'bg-[var(--hf-surface-container)] text-[var(--hf-on-surface-variant)]'
                              : 'bg-transparent text-[var(--hf-outline)] border border-dashed border-[var(--hf-outline-variant)]'
                          }`}
                        >
                          {dot.label}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
