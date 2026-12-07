import React, { useMemo, useState } from 'react';
import {
  Bell,
  CalendarDays,
  Check,
  Download,
  ListChecks,
  Moon,
  Pencil,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { Button, Card, FilterChip, SettingSwitch, TextField } from '../components/ui/MaterialPrimitives';
import { Habit, UserProfile } from '../types/habit';
import { toLocalDateKey } from '../utils/dateUtils';
import { calculateBestStreak } from '../utils/habitStats';

interface ProfileScreenProps {
  profile: UserProfile;
  habits: Habit[];
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onResetSampleData: () => void;
  onClearAllHabits: () => void;
}

export function ProfileScreen({
  profile,
  habits,
  onUpdateProfile,
  onResetSampleData,
  onClearAllHabits,
}: ProfileScreenProps) {
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [nameDraft, setNameDraft] = useState(profile.name);
  const [majorDraft, setMajorDraft] = useState(profile.major);
  const [yearDraft, setYearDraft] = useState(profile.academicYear);
  const [goalDraft, setGoalDraft] = useState(String(profile.dailyGoalPercent));
  const [confirmAction, setConfirmAction] = useState<'reset' | 'clear' | null>(null);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  const initials = useMemo(() => {
    const parts = profile.name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'HF';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }, [profile.name]);

  const summaryStats = useMemo(() => {
    const totalCheckIns = habits.reduce((sum, h) => sum + h.completedDates.length, 0);
    const longestStreak = habits.reduce(
      (max, h) => Math.max(max, calculateBestStreak(h)),
      0
    );
    return {
      habitCount: habits.length,
      totalCheckIns,
      longestStreak,
    };
  }, [habits]);

  const showNotice = (msg: string) => {
    setFeedbackBanner(msg);
    window.setTimeout(() => {
      setFeedbackBanner((curr) => (curr === msg ? null : curr));
    }, 3000);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedGoal = Math.min(100, Math.max(10, Number(goalDraft) || 80));
    onUpdateProfile({
      name: nameDraft.trim() || 'Student',
      major: majorDraft.trim() || 'General Studies',
      academicYear: yearDraft.trim() || 'Undergraduate',
      dailyGoalPercent: parsedGoal,
    });
    setIsEditingProfile(false);
    showNotice('Profile preferences saved.');
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      app: 'HabitFlow',
      profile,
      habits,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `habitflow-backup-${toLocalDateKey(new Date())}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showNotice('Backup JSON exported.');
  };

  return (
    <div className="animate-surface-enter flex flex-col gap-5">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-[28px] font-bold leading-[34px] tracking-[-0.25px] text-[var(--hf-on-surface)]">
            Profile
          </h1>
          <p className="mt-0.5 text-[14px] text-[var(--hf-on-surface-variant)]">
            Manage your student profile, theme, and saved habit data.
          </p>
        </div>
      </header>

      {feedbackBanner && (
        <div
          role="status"
          className="rounded-[12px] bg-[var(--hf-secondary-container)] text-[var(--hf-on-secondary-container)] px-4 py-3 text-[13px] font-semibold flex items-center gap-2"
        >
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{feedbackBanner}</span>
        </div>
      )}

      {/* Student Profile Card */}
      <Card variant="elevated" className="p-5 flex flex-col gap-5">
        {!isEditingProfile ? (
          <>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-14 h-14 rounded-full bg-[var(--hf-primary-container)] text-[var(--hf-on-primary-container)] font-display text-[20px] font-bold flex items-center justify-center shrink-0">
                  {initials}
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-[20px] font-bold text-[var(--hf-on-surface)] truncate">
                    {profile.name}
                  </h2>
                  <p className="text-[14px] text-[var(--hf-on-surface-variant)] truncate">
                    {profile.major} · {profile.academicYear}
                  </p>
                </div>
              </div>

              <Button
                variant="outline"
                icon={<Pencil className="w-4 h-4" aria-hidden="true" />}
                onClick={() => {
                  setNameDraft(profile.name);
                  setMajorDraft(profile.major);
                  setYearDraft(profile.academicYear);
                  setGoalDraft(String(profile.dailyGoalPercent));
                  setIsEditingProfile(true);
                }}
                className="!px-3.5"
              >
                Edit
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-4 border-t border-[color-mix(in_srgb,var(--hf-outline-variant)_40%,transparent)]">
              <div>
                <p className="font-display text-[22px] font-bold tabular-nums text-[var(--hf-on-surface)]">
                  {summaryStats.habitCount}
                </p>
                <p className="text-[12px] text-[var(--hf-on-surface-variant)]">Habits</p>
              </div>
              <div>
                <p className="font-display text-[22px] font-bold tabular-nums text-[var(--hf-on-surface)]">
                  {summaryStats.totalCheckIns}
                </p>
                <p className="text-[12px] text-[var(--hf-on-surface-variant)]">Check-ins</p>
              </div>
              <div>
                <p className="font-display text-[22px] font-bold tabular-nums text-[var(--hf-primary)]">
                  {summaryStats.longestStreak}d
                </p>
                <p className="text-[12px] text-[var(--hf-on-surface-variant)]">Best streak</p>
              </div>
            </div>
          </>
        ) : (
          <form onSubmit={handleSaveProfile} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <TextField
                label="Full name"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                maxLength={40}
              />
              <TextField
                label="Major / Field of study"
                value={majorDraft}
                onChange={(e) => setMajorDraft(e.target.value)}
                maxLength={48}
              />
              <TextField
                label="Academic year"
                value={yearDraft}
                onChange={(e) => setYearDraft(e.target.value)}
                maxLength={24}
              />
              <TextField
                label="Daily completion target (%)"
                type="number"
                min={10}
                max={100}
                value={goalDraft}
                onChange={(e) => setGoalDraft(e.target.value)}
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEditingProfile(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Save Profile
              </Button>
            </div>
          </form>
        )}
      </Card>

      {/* Appearance & Preferences Card */}
      <Card variant="elevated" className="p-5 flex flex-col gap-5">
        <h2 className="font-display text-[18px] font-semibold text-[var(--hf-on-surface)]">
          Preferences
        </h2>

        <SettingSwitch
          checked={profile.darkMode}
          onChange={(next) => onUpdateProfile({ darkMode: next })}
          label="Dark mode"
          description="Botanical dark theme for evening study sessions"
          icon={<Moon className="w-5 h-5" aria-hidden="true" />}
        />

        <div className="border-t border-[color-mix(in_srgb,var(--hf-outline-variant)_40%,transparent)] pt-4">
          <SettingSwitch
            checked={profile.notificationsEnabled}
            onChange={(next) => onUpdateProfile({ notificationsEnabled: next })}
            label="Habit reminders"
            description="Show scheduled reminder times on your habit cards"
            icon={<Bell className="w-5 h-5" aria-hidden="true" />}
          />
        </div>

        <div className="border-t border-[color-mix(in_srgb,var(--hf-outline-variant)_40%,transparent)] pt-4">
          <SettingSwitch
            checked={profile.moveCompletedToBottom}
            onChange={(next) => onUpdateProfile({ moveCompletedToBottom: next })}
            label="Move completed habits down"
            description="Keep remaining habits at the top of Today's Dashboard"
            icon={<ListChecks className="w-5 h-5" aria-hidden="true" />}
          />
        </div>

        <div className="border-t border-[color-mix(in_srgb,var(--hf-outline-variant)_40%,transparent)] pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[var(--hf-surface-container-low)] text-[var(--hf-primary)] flex items-center justify-center shrink-0">
              <CalendarDays className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-[15px] font-semibold text-[var(--hf-on-surface)]">
                Week starts on
              </p>
              <p className="text-[13px] text-[var(--hf-on-surface-variant)]">
                Controls the 7-day strip and weekly statistics chart
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <FilterChip
              active={profile.weekStartsOn === 'monday'}
              onClick={() => onUpdateProfile({ weekStartsOn: 'monday' })}
            >
              Monday
            </FilterChip>
            <FilterChip
              active={profile.weekStartsOn === 'sunday'}
              onClick={() => onUpdateProfile({ weekStartsOn: 'sunday' })}
            >
              Sunday
            </FilterChip>
          </div>
        </div>
      </Card>

      {/* Data Management Card */}
      <Card variant="elevated" className="p-5 flex flex-col gap-4">
        <div>
          <h2 className="font-display text-[18px] font-semibold text-[var(--hf-on-surface)]">
            Data & Storage
          </h2>
          <p className="text-[13px] text-[var(--hf-on-surface-variant)]">
            All habits and streaks are saved locally in your browser.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="secondary"
            icon={<Download className="w-4 h-4" aria-hidden="true" />}
            onClick={handleExportJson}
          >
            Export Backup
          </Button>
          <Button
            variant="outline"
            icon={<RotateCcw className="w-4 h-4" aria-hidden="true" />}
            onClick={() => setConfirmAction('reset')}
          >
            Restore Sample Habits
          </Button>
          <Button
            variant="danger"
            icon={<Trash2 className="w-4 h-4" aria-hidden="true" />}
            onClick={() => setConfirmAction('clear')}
          >
            Clear All Habits
          </Button>
        </div>

        {confirmAction && (
          <div className="rounded-[12px] bg-[var(--hf-surface-container-low)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-[13px] font-medium text-[var(--hf-on-surface)]">
              {confirmAction === 'reset'
                ? 'Replace current habits with the 5 sample student habits?'
                : 'Delete all saved habits and completion history?'}
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant="ghost"
                onClick={() => setConfirmAction(null)}
                className="!min-h-[38px] !px-3"
              >
                Cancel
              </Button>
              <Button
                variant={confirmAction === 'clear' ? 'danger' : 'primary'}
                onClick={() => {
                  if (confirmAction === 'reset') {
                    onResetSampleData();
                    showNotice('Sample student habits restored.');
                  } else {
                    onClearAllHabits();
                    showNotice('All habits cleared.');
                  }
                  setConfirmAction(null);
                }}
                className="!min-h-[38px] !px-3.5"
              >
                Confirm
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
