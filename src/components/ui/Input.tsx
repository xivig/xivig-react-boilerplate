import { useId, type ComponentPropsWithRef } from 'react';
import { cn } from '@/utils/cn';

export interface InputProps extends ComponentPropsWithRef<'input'> {
  label?: string;
  error?: string;
  helperText?: string;
}

export function Input({
  className,
  type = 'text',
  label,
  error,
  helperText,
  id,
  ref,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? (label ? generatedId : undefined);
  const messageId = inputId ? `${inputId}-message` : undefined;

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="text-sm font-medium leading-none text-slate-700 dark:text-slate-300"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        type={type}
        ref={ref}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || helperText ? messageId : undefined}
        className={cn(
          'flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500',
          error && 'border-rose-500 focus-visible:ring-rose-500',
          className
        )}
        {...props}
      />
      {error && (
        <p id={messageId} role="alert" className="text-xs font-medium text-rose-500">
          {error}
        </p>
      )}
      {helperText && !error && (
        <p id={messageId} className="text-xs text-slate-500 dark:text-slate-400">
          {helperText}
        </p>
      )}
    </div>
  );
}
