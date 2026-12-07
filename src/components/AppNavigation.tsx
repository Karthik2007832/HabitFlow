import React from 'react';
import { BarChart3, Home, PlusCircle, Sprout, User } from 'lucide-react';
import { AppTab } from '../types/habit';

interface AppNavigationProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  todayCompletionPercent: number;
  todayCompletedCount: number;
  todayTotalCount: number;
}

const NAV_ITEMS: Array<{
  id: AppTab;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}> = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'add', label: 'Add Habit', icon: PlusCircle },
  { id: 'stats', label: 'Statistics', icon: BarChart3 },
  { id: 'profile', label: 'Profile', icon: User },
];

export function AppNavigation({
  activeTab,
  onSelectTab,
  todayCompletionPercent,
  todayCompletedCount,
  todayTotalCount,
}: AppNavigationProps) {
  return (
    <>
      {/* Desktop / Tablet Material 3 Navigation Rail */}
      <aside
        aria-label="Primary navigation"
        className="hidden md:flex md:flex-col md:w-64 md:shrink-0 md:sticky md:top-0 md:h-dvh bg-[var(--hf-surface-container-lowest)] border-r border-[color-mix(in_srgb,var(--hf-outline-variant)_50%,transparent)] px-4 py-6 justify-between"
      >
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-3 px-3">
            <div className="w-10 h-10 rounded-[12px] bg-[var(--hf-primary-container)] text-[var(--hf-on-primary-container)] flex items-center justify-center shrink-0">
              <Sprout className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <span className="font-display text-[20px] font-bold tracking-[-0.2px] text-[var(--hf-on-surface)] block leading-tight">
                HabitFlow
              </span>
              <span className="text-[12px] text-[var(--hf-on-surface-variant)]">
                Student Planner
              </span>
            </div>
          </div>

          <nav className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`min-h-[48px] px-4 py-2.5 rounded-full flex items-center gap-3 text-[14px] font-semibold transition-state cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hf-primary)] ${
                    isActive
                      ? 'bg-[var(--hf-secondary-container)] text-[var(--hf-on-secondary-container)]'
                      : 'text-[var(--hf-on-surface-variant)] hover:bg-[var(--hf-surface-container-low)] hover:text-[var(--hf-on-surface)]'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" strokeWidth={isActive ? 2.4 : 2} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="rounded-[16px] bg-[var(--hf-surface-container-low)] p-4">
          <p className="text-[12px] font-semibold text-[var(--hf-on-surface-variant)]">
            Today&apos;s Momentum
          </p>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="font-display text-[24px] font-bold tabular-nums text-[var(--hf-primary)]">
              {todayCompletionPercent}%
            </span>
            <span className="text-[12px] tabular-nums text-[var(--hf-on-surface-variant)]">
              {todayCompletedCount}/{todayTotalCount} done
            </span>
          </div>
          <div className="mt-2.5 h-2 w-full rounded-full bg-[var(--hf-secondary-container)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--hf-primary)] transition-progress"
              style={{ width: `${todayCompletionPercent}%` }}
            />
          </div>
        </div>
      </aside>

      {/* Android Material 3 Fixed Bottom Navigation Bar */}
      <nav
        aria-label="Bottom navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--hf-surface-container-lowest)] border-t border-[color-mix(in_srgb,var(--hf-outline-variant)_55%,transparent)] px-2 pt-1.5 pb-[max(8px,env(safe-area-inset-bottom))]"
      >
        <div className="max-w-[430px] mx-auto grid grid-cols-4 gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className="min-h-[52px] flex flex-col items-center justify-center gap-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--hf-primary)] rounded-xl"
              >
                <span
                  className={`w-14 h-7 rounded-full flex items-center justify-center transition-state ${
                    isActive
                      ? 'bg-[var(--hf-secondary-container)] text-[var(--hf-on-secondary-container)]'
                      : 'text-[var(--hf-on-surface-variant)]'
                  }`}
                >
                  <Icon className="w-5 h-5" strokeWidth={isActive ? 2.4 : 1.9} />
                </span>
                <span
                  className={`text-[11px] leading-[14px] tracking-[0.2px] whitespace-nowrap ${
                    isActive
                      ? 'font-semibold text-[var(--hf-on-surface)]'
                      : 'font-medium text-[var(--hf-on-surface-variant)]'
                  }`}
                >
                  {item.label === 'Add Habit' ? 'Add' : item.label === 'Statistics' ? 'Stats' : item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
