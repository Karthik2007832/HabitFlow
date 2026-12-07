import React from 'react';

/* ── Cards (card-elevated, card-interactive) ─────────────────────────── */

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'elevated' | 'interactive' | 'tonal';
  children: React.ReactNode;
}

export function Card({ variant = 'elevated', className = '', children, ...rest }: CardProps) {
  const base =
    variant === 'elevated'
      ? 'rounded-[20px] bg-[var(--hf-surface-container-lowest)] border border-[color-mix(in_srgb,var(--hf-outline-variant)_45%,transparent)] shadow-[var(--hf-shadow-card)]'
      : variant === 'tonal'
      ? 'rounded-[16px] bg-[var(--hf-surface-container-low)] border border-[color-mix(in_srgb,var(--hf-outline-variant)_35%,transparent)]'
      : 'rounded-[16px] bg-[var(--hf-surface-container-lowest)] border border-[color-mix(in_srgb,var(--hf-outline-variant)_45%,transparent)] shadow-[var(--hf-shadow-card)] transition-state';

  return (
    <div className={`${base} ${className}`} {...rest}>
      {children}
    </div>
  );
}

/* ── Buttons (button-primary, button-icon, button-with-icon) ─────────── */

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
  icon?: React.ReactNode;
  fullWidth?: boolean;
}

export function Button({
  variant = 'primary',
  icon,
  fullWidth = false,
  className = '',
  children,
  ...rest
}: ButtonProps) {
  const styles: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary:
      'bg-[var(--hf-primary)] text-[var(--hf-on-primary)] hover:opacity-95 active:scale-[0.98]',
    secondary:
      'bg-[var(--hf-secondary-container)] text-[var(--hf-on-secondary-container)] hover:opacity-90 active:scale-[0.98]',
    outline:
      'bg-transparent text-[var(--hf-on-surface)] border border-[var(--hf-outline-variant)] hover:bg-[var(--hf-surface-container-low)] active:scale-[0.98]',
    danger:
      'bg-[var(--hf-error-container)] text-[var(--hf-on-error-container)] hover:opacity-90 active:scale-[0.98]',
    ghost:
      'bg-transparent text-[var(--hf-on-surface-variant)] hover:bg-[var(--hf-surface-container-low)] active:scale-[0.98]',
  };

  return (
    <button
      className={`min-h-[44px] px-5 py-2.5 rounded-[12px] text-[14px] font-semibold leading-5 inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-state cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hf-primary)] ${
        fullWidth ? 'w-full' : ''
      } ${styles[variant]} ${className}`}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}

interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  variant?: 'default' | 'tonal' | 'danger';
  children: React.ReactNode;
}

export function IconButton({
  label,
  variant = 'default',
  className = '',
  children,
  ...rest
}: IconButtonProps) {
  const styles =
    variant === 'tonal'
      ? 'bg-[var(--hf-surface-container-low)] text-[var(--hf-on-surface)] hover:bg-[var(--hf-surface-container)]'
      : variant === 'danger'
      ? 'bg-transparent text-[var(--hf-error)] hover:bg-[var(--hf-error-container)]/50'
      : 'bg-transparent text-[var(--hf-on-surface-variant)] hover:bg-[var(--hf-surface-container-low)]';

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`min-w-[44px] min-h-[44px] w-11 h-11 rounded-full inline-flex items-center justify-center shrink-0 transition-state cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hf-primary)] ${styles} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

/* ── Interactive Chips (chip-action, chip-with-icon) ─────────────────── */

interface FilterChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  icon?: React.ReactNode;
  children: React.ReactNode;
}

export function FilterChip({
  active = false,
  icon,
  className = '',
  children,
  ...rest
}: FilterChipProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={`min-h-[40px] px-4 py-2 rounded-full text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-state cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hf-primary)] ${
        active
          ? 'bg-[var(--hf-secondary-container)] text-[var(--hf-on-secondary-container)] border border-transparent'
          : 'bg-[var(--hf-surface-container-lowest)] text-[var(--hf-on-surface-variant)] border border-[var(--hf-outline-variant)] hover:bg-[var(--hf-surface-container-low)]'
      } ${className}`}
      {...rest}
    >
      {icon}
      <span>{children}</span>
    </button>
  );
}

/* ── Input Fields (input-field-text, input-field-icon) ───────────────── */

interface TextFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: React.ReactNode;
  error?: string;
  helperText?: string;
}

export function TextField({
  label,
  icon,
  error,
  helperText,
  id,
  className = '',
  ...rest
}: TextFieldProps) {
  const inputId = id || `hf-field-${label.toLowerCase().replace(/\s+/g, '-')}`;
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={inputId}
        className="text-[13px] font-semibold text-[var(--hf-on-surface)] tracking-[0.1px]"
      >
        {label}
      </label>
      <div
        className={`flex items-center gap-2.5 min-h-[48px] px-3.5 rounded-[12px] bg-[var(--hf-surface-container-low)] border transition-state focus-within:border-[var(--hf-primary)] focus-within:bg-[var(--hf-surface-container-lowest)] ${
          error ? 'border-[var(--hf-error)]' : 'border-[var(--hf-outline-variant)]'
        }`}
      >
        {icon && <span className="text-[var(--hf-on-surface-variant)] shrink-0">{icon}</span>}
        <input
          id={inputId}
          className={`w-full bg-transparent text-[15px] text-[var(--hf-on-surface)] placeholder:text-[var(--hf-outline)] focus:outline-none ${className}`}
          {...rest}
        />
      </div>
      {error ? (
        <p className="text-[12px] font-medium text-[var(--hf-error)]">{error}</p>
      ) : helperText ? (
        <p className="text-[12px] text-[var(--hf-on-surface-variant)]">{helperText}</p>
      ) : null}
    </div>
  );
}

/* ── Material 3 Toggle Switch (toggle-standard, toggle-description) ──── */

interface SwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
  icon?: React.ReactNode;
}

export function SettingSwitch({ checked, onChange, label, description, icon }: SwitchProps) {
  const id = `switch-${label.toLowerCase().replace(/\s+/g, '-')}`;
  return (
    <div className="flex items-center justify-between gap-4 min-h-[52px]">
      <div className="flex items-center gap-3 min-w-0">
        {icon && (
          <div className="w-10 h-10 rounded-full bg-[var(--hf-surface-container-low)] text-[var(--hf-primary)] flex items-center justify-center shrink-0">
            {icon}
          </div>
        )}
        <div className="min-w-0">
          <label
            htmlFor={id}
            className="block text-[15px] font-semibold text-[var(--hf-on-surface)] cursor-pointer"
          >
            {label}
          </label>
          {description && (
            <p className="text-[13px] text-[var(--hf-on-surface-variant)] leading-[18px]">
              {description}
            </p>
          )}
        </div>
      </div>

      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex items-center w-[52px] h-[32px] rounded-full shrink-0 transition-state cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hf-primary)] ${
          checked
            ? 'bg-[var(--hf-primary)] border-2 border-[var(--hf-primary)]'
            : 'bg-[var(--hf-surface-container-highest)] border-2 border-[var(--hf-outline)]'
        }`}
      >
        <span
          className={`inline-block rounded-full transition-state transform ${
            checked
              ? 'w-6 h-6 translate-x-[22px] bg-[var(--hf-on-primary)]'
              : 'w-4 h-4 translate-x-[6px] bg-[var(--hf-outline)]'
          }`}
        />
      </button>
    </div>
  );
}
