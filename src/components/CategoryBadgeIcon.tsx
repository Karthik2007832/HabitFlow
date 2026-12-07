import React from 'react';
import { BookOpen, Dumbbell, GraduationCap, HeartPulse } from 'lucide-react';
import { HabitCategory } from '../types/habit';

export const HABIT_CATEGORIES: HabitCategory[] = ['Study', 'Classes', 'Fitness', 'Wellness'];

export function getCategoryIcon(category: HabitCategory, className = 'w-5 h-5') {
  switch (category) {
    case 'Study':
      return <BookOpen className={className} aria-hidden="true" />;
    case 'Classes':
      return <GraduationCap className={className} aria-hidden="true" />;
    case 'Fitness':
      return <Dumbbell className={className} aria-hidden="true" />;
    case 'Wellness':
      return <HeartPulse className={className} aria-hidden="true" />;
  }
}

export function CategoryIconContainer({
  category,
  completed = false,
}: {
  category: HabitCategory;
  completed?: boolean;
}) {
  return (
    <div
      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-state ${
        completed
          ? 'bg-[var(--hf-secondary-container)] text-[var(--hf-on-secondary-container)]'
          : 'bg-[var(--hf-surface-container-low)] text-[var(--hf-primary)]'
      }`}
    >
      {getCategoryIcon(category, 'w-5 h-5')}
    </div>
  );
}
