import { useTranslation } from 'react-i18next';
import { Button } from './Button';
import { Icon } from './Icon';

export interface ErrorBlockProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export function ErrorBlock({ title, message, onRetry }: ErrorBlockProps) {
  const { t } = useTranslation('common');
  const displayTitle = title ?? t('errors.defaultTitle');
  const displayMessage = message ?? t('errors.defaultMessage');
  return (
    <div className="rounded-2xl border border-cream-300 p-8 text-center bg-cream-50">
      <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-red-50 text-red-600 mb-4">
        <Icon name="alert" size={24} />
      </div>
      <h3 className="font-display text-2xl mb-1">{displayTitle}</h3>
      <p className="text-sm text-ink-600 mb-6">{displayMessage}</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          {t('errors.retry')}
        </Button>
      )}
    </div>
  );
}
