import { ButtonLink } from '@/components/ui/ButtonLink';
import { Icon } from '@/components/ui/Icon';

export default function NotFoundPage() {
  return (
    <div className="max-w-[700px] mx-auto px-6 py-32 text-center">
      <div className="font-display text-7xl mb-4">404</div>
      <p className="text-ink-600 mb-8">
        This page wandered off. Probably looking for the pacifier.
      </p>
      <ButtonLink to="/" variant="accent" size="lg">
        Back home <Icon name="chevron-right" size={16} />
      </ButtonLink>
    </div>
  );
}
