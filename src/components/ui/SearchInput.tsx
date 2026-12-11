import { forwardRef, type FormEvent, type InputHTMLAttributes } from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from './Icon';
import { cn } from '@/utils/classNames';

export interface SearchInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onSubmit' | 'onChange' | 'value' | 'type'> {
  value: string;
  onChange: (next: string) => void;
  onClear?: () => void;
  onSubmit?: (value: string) => void;
  inputClassName?: string;
}

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput(
  {
    value,
    onChange,
    onClear,
    onSubmit,
    placeholder,
    className,
    inputClassName,
    'aria-label': ariaLabel,
    ...rest
  },
  ref,
) {
  const { t } = useTranslation('common');
  const resolvedPlaceholder = placeholder ?? t('search.placeholder');
  const resolvedAriaLabel = ariaLabel ?? t('search.label');
  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onSubmit?.(value.trim());
  }

  function handleClear() {
    onChange('');
    onClear?.();
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={cn('relative', className)}
    >
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-500">
        <Icon name="search" size={16} />
      </span>
      <input
        ref={ref}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={resolvedPlaceholder}
        aria-label={resolvedAriaLabel}
        className={cn(
          'w-full h-10 pl-9 pr-9 rounded-lg border bg-cream-50/60 text-ink-650 text-sm placeholder:text-ink-400 transition',
          'border-ink-900/12 focus:border-ink-900/40 focus:bg-cream-50 focus:ring-2 focus:ring-ink-900/5',
          // Hide the native clear button — we render our own.
          '[&::-webkit-search-cancel-button]:appearance-none',
          inputClassName,
        )}
        {...rest}
      />
      {value && (
        <button
          type="button"
          onClick={handleClear}
          aria-label={t('search.clearLabel')}
          className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 grid place-items-center rounded-md text-ink-500 hover:bg-cream-100 hover:text-ink-700 transition"
        >
          <Icon name="close" size={14} />
        </button>
      )}
    </form>
  );
});
