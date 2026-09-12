import { useTranslation } from 'react-i18next';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Icon } from '@/components/ui/Icon';

export default function NotFoundPage() {
  const { t } = useTranslation('common');
  return (
    <div className="max-w-[700px] mx-auto px-3 py-14 sm:px-6 sm:py-32 text-center">
      <div className="font-display text-7xl mb-4">404</div>
      <p className="text-ink-600 mb-8">
        {t('notFound.message')}
      </p>
      <ButtonLink to="/" variant="accent" size="lg">
        {t('notFound.backHome')} <Icon name="chevron-right" size={16} />
      </ButtonLink>
    </div>
  );
}
