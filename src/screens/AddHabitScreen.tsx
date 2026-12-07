import React, { useEffect, useState } from 'react';
import { ArrowLeft, Bell, Check, Clock, Sparkles, Target, Trash2 } from 'lucide-react';
import { getCategoryIcon, HABIT_CATEGORIES } from '../components/CategoryBadgeIcon';
import { Button, Card, FilterChip, IconButton, SettingSwitch, TextField } from '../components/ui/MaterialPrimitives';
import { Habit, HabitCategory, HabitFrequency } from '../types/habit';
import { DAY_INITIALS } from '../utils/dateUtils';
import { getDaysForFrequency } from '../utils/habitStats';

interface AddHabitScreenProps {
  editingHabit: Habit | null;
  onSave: (data: {
    id?: string;
    title: string;
    category: HabitCategory;
    targetNote: string;
    frequency: HabitFrequency;
    daysOfWeek: number[];
    reminderEnabled: boolean;
    reminderTime: string;
  }) => void;
  onCancel: () => void;
  onDelete?: (habitId: string) => void;
}

const FREQUENCY_OPTIONS: Array<{ id: HabitFrequency; label: string }> = [
  { id: 'daily', label: 'Daily' },
  { id: 'weekdays', label: 'Weekdays' },
  { id: 'weekends', label: 'Weekends' },
  { id: 'custom', label: 'Custom' },
];

const QUICK_SUGGESTIONS: Array<{ title: string; category: HabitCategory; targetNote: string }> = [
  { title: 'Flashcard review', category: 'Study', targetNote: '20 min' },
  { title: 'Preview next lecture', category: 'Classes', targetNote: '15 min' },
  { title: 'Gym or campus walk', category: 'Fitness', targetNote: '40 min' },
  { title: 'Mindful breathing', category: 'Wellness', targetNote: '10 min' },
];

export function AddHabitScreen({
  editingHabit,
  onSave,
  onCancel,
  onDelete,
}: AddHabitScreenProps) {
  const [title, setTitle] = useState(editingHabit?.title ?? '');
  const [category, setCategory] = useState<HabitCategory>(editingHabit?.category ?? 'Study');
  const [targetNote, setTargetNote] = useState(editingHabit?.targetNote ?? '');
  const [frequency, setFrequency] = useState<HabitFrequency>(editingHabit?.frequency ?? 'daily');
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>(
    editingHabit?.daysOfWeek ?? [0, 1, 2, 3, 4, 5, 6]
  );
  const [reminderEnabled, setReminderEnabled] = useState(
    editingHabit?.reminderEnabled ?? true
  );
  const [reminderTime, setReminderTime] = useState(editingHabit?.reminderTime ?? '09:00');
  const [titleError, setTitleError] = useState('');
  const [daysError, setDaysError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    setTitle(editingHabit?.title ?? '');
    setCategory(editingHabit?.category ?? 'Study');
    setTargetNote(editingHabit?.targetNote ?? '');
    setFrequency(editingHabit?.frequency ?? 'daily');
    setDaysOfWeek(editingHabit?.daysOfWeek ?? [0, 1, 2, 3, 4, 5, 6]);
    setReminderEnabled(editingHabit?.reminderEnabled ?? true);
    setReminderTime(editingHabit?.reminderTime ?? '09:00');
    setTitleError('');
    setDaysError('');
    setConfirmDelete(false);
  }, [editingHabit]);

  const handleFrequencyChange = (nextFreq: HabitFrequency) => {
    setFrequency(nextFreq);
    setDaysError('');
    if (nextFreq !== 'custom') {
      setDaysOfWeek(getDaysForFrequency(nextFreq, daysOfWeek));
    }
  };

  const toggleDay = (dayIdx: number) => {
    setDaysError('');
    setFrequency('custom');
    setDaysOfWeek((prev) => {
      if (prev.includes(dayIdx)) {
        return prev.filter((d) => d !== dayIdx);
      }
      return [...prev, dayIdx].sort((a, b) => a - b);
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setTitleError('Please enter a habit name.');
      return;
    }
    if (daysOfWeek.length === 0) {
      setDaysError('Select at least one day of the week.');
      return;
    }

    onSave({
      id: editingHabit?.id,
      title: trimmedTitle,
      category,
      targetNote: targetNote.trim(),
      frequency,
      daysOfWeek,
      reminderEnabled,
      reminderTime,
    });
  };

  const isEditing = Boolean(editingHabit);

  return (
    <div className="animate-surface-enter flex flex-col gap-5">
      {/* Header */}
      <header className="flex items-center gap-3">
        <IconButton label="Go back to Home" variant="tonal" onClick={onCancel}>
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
        </IconButton>
        <div>
          <h1 className="font-display text-[24px] font-bold leading-[30px] tracking-[-0.25px] text-[var(--hf-on-surface)]">
            {isEditing ? 'Edit Habit' : 'Add New Habit'}
          </h1>
          <p className="text-[13px] text-[var(--hf-on-surface-variant)]">
            {isEditing
              ? 'Update your habit schedule, target, or reminder.'
              : 'Create a consistent routine tailored to your semester.'}
          </p>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        {/* Quick Student Presets when creating */}
        {!isEditing && (
          <div className="flex flex-col gap-2">
            <span className="text-[12px] font-semibold text-[var(--hf-on-surface-variant)] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[var(--hf-primary)]" aria-hidden="true" />
              Quick student templates
            </span>
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {QUICK_SUGGESTIONS.map((preset) => (
                <FilterChip
                  key={preset.title}
                  active={title === preset.title}
                  onClick={() => {
                    setTitle(preset.title);
                    setCategory(preset.category);
                    setTargetNote(preset.targetNote);
                    setTitleError('');
                  }}
                >
                  {preset.title}
                </FilterChip>
              ))}
            </div>
          </div>
        )}

        {/* Core Habit Info Card */}
        <Card variant="elevated" className="p-5 flex flex-col gap-4">
          <TextField
            label="Habit name"
            placeholder="e.g., Review Algorithms lecture"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (titleError) setTitleError('');
            }}
            error={titleError}
            maxLength={64}
            required
          />

          <TextField
            label="Daily target or note (optional)"
            placeholder="e.g., 30 mins, 2 chapters, 2.5L"
            icon={<Target className="w-4 h-4" aria-hidden="true" />}
            value={targetNote}
            onChange={(e) => setTargetNote(e.target.value)}
            maxLength={40}
          />

          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-semibold text-[var(--hf-on-surface)]">
              Category
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {HABIT_CATEGORIES.map((cat) => (
                <FilterChip
                  key={cat}
                  active={category === cat}
                  icon={getCategoryIcon(cat, 'w-4 h-4')}
                  onClick={() => setCategory(cat)}
                  className="w-full"
                >
                  {cat}
                </FilterChip>
              ))}
            </div>
          </div>
        </Card>

        {/* Schedule & Frequency Card */}
        <Card variant="elevated" className="p-5 flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-semibold text-[var(--hf-on-surface)]">
              Repeat schedule
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {FREQUENCY_OPTIONS.map((opt) => (
                <FilterChip
                  key={opt.id}
                  active={frequency === opt.id}
                  onClick={() => handleFrequencyChange(opt.id)}
                  className="w-full"
                >
                  {opt.label}
                </FilterChip>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-[var(--hf-on-surface)]">
                Active days
              </span>
              <span className="text-[12px] tabular-nums text-[var(--hf-on-surface-variant)]">
                {daysOfWeek.length} {daysOfWeek.length === 1 ? 'day' : 'days'} / week
              </span>
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {DAY_INITIALS.map((initial, idx) => {
                const selected = daysOfWeek.includes(idx);
                const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
                return (
                  <button
                    key={dayNames[idx]}
                    type="button"
                    aria-label={dayNames[idx]}
                    aria-pressed={selected}
                    onClick={() => toggleDay(idx)}
                    className={`min-h-[44px] h-11 rounded-full font-display text-[14px] font-bold transition-state cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hf-primary)] ${
                      selected
                        ? 'bg-[var(--hf-primary)] text-[var(--hf-on-primary)]'
                        : 'bg-[var(--hf-surface-container-low)] text-[var(--hf-on-surface-variant)] border border-[var(--hf-outline-variant)] hover:bg-[var(--hf-surface-container)]'
                    }`}
                  >
                    {initial}
                  </button>
                );
              })}
            </div>
            {daysError && (
              <p className="text-[12px] font-medium text-[var(--hf-error)]">{daysError}</p>
            )}
          </div>
        </Card>

        {/* Reminder Card */}
        <Card variant="elevated" className="p-5 flex flex-col gap-4">
          <SettingSwitch
            checked={reminderEnabled}
            onChange={setReminderEnabled}
            label="Daily reminder"
            description="Show a reminder time badge on your daily dashboard"
            icon={<Bell className="w-5 h-5" aria-hidden="true" />}
          />

          {reminderEnabled && (
            <div className="pt-2 border-t border-[color-mix(in_srgb,var(--hf-outline-variant)_40%,transparent)] flex items-center justify-between gap-4">
              <label
                htmlFor="hf-reminder-time"
                className="flex items-center gap-2 text-[14px] font-medium text-[var(--hf-on-surface)]"
              >
                <Clock className="w-4 h-4 text-[var(--hf-primary)]" aria-hidden="true" />
                <span>Reminder time</span>
              </label>
              <input
                id="hf-reminder-time"
                type="time"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
                className="min-h-[44px] px-3.5 rounded-[12px] bg-[var(--hf-surface-container-low)] border border-[var(--hf-outline-variant)] font-mono-tabular text-[14px] text-[var(--hf-on-surface)] focus:outline-none focus:border-[var(--hf-primary)]"
              />
            </div>
          )}
        </Card>

        {/* Submit & Action Buttons */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
          <Button
            type="submit"
            variant="primary"
            fullWidth
            icon={<Check className="w-4 h-4" aria-hidden="true" />}
          >
            {isEditing ? 'Save Habit' : 'Add Habit'}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel} className="sm:w-auto">
            Cancel
          </Button>
        </div>

        {/* Delete Habit Option when editing */}
        {isEditing && editingHabit && onDelete && (
          <Card variant="tonal" className="p-4 mt-1 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[14px] font-semibold text-[var(--hf-on-surface)]">
                Delete this habit
              </p>
              <p className="text-[12px] text-[var(--hf-on-surface-variant)]">
                Removes the habit and its completion history.
              </p>
            </div>
            {confirmDelete ? (
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setConfirmDelete(false)}
                  className="!min-h-[38px] !px-3"
                >
                  Keep
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  onClick={() => onDelete(editingHabit.id)}
                  className="!min-h-[38px] !px-3.5"
                >
                  Confirm
                </Button>
              </div>
            ) : (
              <Button
                type="button"
                variant="danger"
                icon={<Trash2 className="w-4 h-4" aria-hidden="true" />}
                onClick={() => setConfirmDelete(true)}
                className="!min-h-[40px]"
              >
                Delete
              </Button>
            )}
          </Card>
        )}
      </form>
    </div>
  );
}
