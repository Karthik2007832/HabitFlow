import React, { useEffect, useMemo, useState } from 'react';
import { AppNavigation } from './components/AppNavigation';
import { AddHabitScreen } from './screens/AddHabitScreen';
import { HomeDashboardScreen } from './screens/HomeDashboardScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { StatisticsScreen } from './screens/StatisticsScreen';
import { AppTab, Habit, HabitCategory, HabitFrequency, UserProfile } from './types/habit';
import { getTodayKey } from './utils/dateUtils';
import { getDailyProgress } from './utils/habitStats';
import {
  createSeedHabits,
  loadHabits,
  loadProfile,
  saveHabits,
  saveProfile,
} from './utils/habitStorage';

export default function App() {
  const [habits, setHabits] = useState<Habit[]>(() => loadHabits());
  const [profile, setProfile] = useState<UserProfile>(() => loadProfile());
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [selectedDateKey, setSelectedDateKey] = useState<string>(() => getTodayKey());
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);

  // Sync dark mode class with documentElement and persist profile
  useEffect(() => {
    const root = document.documentElement;
    if (profile.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveProfile(profile);
  }, [profile]);

  // Persist habits whenever they change
  useEffect(() => {
    saveHabits(habits);
  }, [habits]);

  const todayKey = getTodayKey();
  const todayProgress = useMemo(
    () => getDailyProgress(habits, todayKey),
    [habits, todayKey]
  );

  const handleToggleHabit = (habitId: string, dateKey: string) => {
    setHabits((prev) =>
      prev.map((habit) => {
        if (habit.id !== habitId) return habit;
        const alreadyDone = habit.completedDates.includes(dateKey);
        const completedDates = alreadyDone
          ? habit.completedDates.filter((d) => d !== dateKey)
          : [...habit.completedDates, dateKey];
        return { ...habit, completedDates };
      })
    );
  };

  const handleSaveHabit = (data: {
    id?: string;
    title: string;
    category: HabitCategory;
    targetNote: string;
    frequency: HabitFrequency;
    daysOfWeek: number[];
    reminderEnabled: boolean;
    reminderTime: string;
  }) => {
    if (data.id) {
      setHabits((prev) =>
        prev.map((h) =>
          h.id === data.id
            ? {
                ...h,
                title: data.title,
                category: data.category,
                targetNote: data.targetNote,
                frequency: data.frequency,
                daysOfWeek: data.daysOfWeek,
                reminderEnabled: data.reminderEnabled,
                reminderTime: data.reminderTime,
              }
            : h
        )
      );
    } else {
      const newHabit: Habit = {
        id: `habit-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: data.title,
        category: data.category,
        targetNote: data.targetNote,
        frequency: data.frequency,
        daysOfWeek: data.daysOfWeek,
        reminderEnabled: data.reminderEnabled,
        reminderTime: data.reminderTime,
        completedDates: [],
        createdAt: getTodayKey(),
      };
      setHabits((prev) => [newHabit, ...prev]);
    }

    setEditingHabit(null);
    setActiveTab('home');
  };

  const handleDeleteHabit = (habitId: string) => {
    setHabits((prev) => prev.filter((h) => h.id !== habitId));
    if (editingHabit?.id === habitId) {
      setEditingHabit(null);
      setActiveTab('home');
    }
  };

  const handleSelectTab = (tab: AppTab) => {
    if (tab !== 'add') {
      setEditingHabit(null);
    } else if (activeTab !== 'add') {
      setEditingHabit(null);
    }
    setActiveTab(tab);
  };

  const handleStartEdit = (habit: Habit) => {
    setEditingHabit(habit);
    setActiveTab('add');
  };

  const handleStartCreate = () => {
    setEditingHabit(null);
    setActiveTab('add');
  };

  const handleUpdateProfile = (patch: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  };

  return (
    <div className="min-h-dvh bg-[var(--hf-background)] text-[var(--hf-on-background)] flex flex-col md:flex-row">
      <AppNavigation
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        todayCompletionPercent={todayProgress.percentage}
        todayCompletedCount={todayProgress.completed}
        todayTotalCount={todayProgress.total}
      />

      <main className="flex-1 min-w-0 px-5 pt-5 pb-24 md:px-8 md:py-8">
        <div className="max-w-4xl mx-auto">
          {activeTab === 'home' && (
            <HomeDashboardScreen
              habits={habits}
              profile={profile}
              selectedDateKey={selectedDateKey}
              onSelectDate={setSelectedDateKey}
              onToggleHabit={handleToggleHabit}
              onEditHabit={handleStartEdit}
              onDeleteHabit={handleDeleteHabit}
              onAddNewClick={handleStartCreate}
              onToggleDarkMode={() =>
                handleUpdateProfile({ darkMode: !profile.darkMode })
              }
            />
          )}

          {activeTab === 'add' && (
            <AddHabitScreen
              editingHabit={editingHabit}
              onSave={handleSaveHabit}
              onCancel={() => {
                setEditingHabit(null);
                setActiveTab('home');
              }}
              onDelete={handleDeleteHabit}
            />
          )}

          {activeTab === 'stats' && (
            <StatisticsScreen habits={habits} profile={profile} />
          )}

          {activeTab === 'profile' && (
            <ProfileScreen
              profile={profile}
              habits={habits}
              onUpdateProfile={handleUpdateProfile}
              onResetSampleData={() => setHabits(createSeedHabits())}
              onClearAllHabits={() => setHabits([])}
            />
          )}
        </div>
      </main>
    </div>
  );
}
