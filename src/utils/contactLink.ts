import type { Contact, ContactKind } from '@/api/types';
import type { IconName } from '@/components/ui/Icon';

const ICONS: Record<ContactKind, IconName> = {
  phone: 'phone',
  email: 'mail',
  instagram: 'instagram',
  facebook: 'facebook',
};

/**
 * Contacts are stored as plain display strings — a phone number, an address,
 * a social handle. The href is derived here so the admin never has to paste a
 * full URL.
 */
export function contactHref({ kind, value }: Contact): string {
  switch (kind) {
    case 'phone':
      // Strip formatting; `tel:` wants digits and an optional leading +.
      return `tel:${value.replace(/[^\d+]/g, '')}`;
    case 'email':
      return `mailto:${value}`;
    case 'instagram':
      return `https://www.instagram.com/${handle(value)}/`;
    case 'facebook':
      return `https://www.facebook.com/${handle(value)}`;
  }
}

/** Social handles display with the @ the storefront has always shown. */
export function contactLabel({ kind, value }: Contact): string {
  return kind === 'instagram' || kind === 'facebook' ? `@${handle(value)}` : value;
}

export function contactIcon(kind: ContactKind): IconName {
  return ICONS[kind];
}

/** True for links that leave the site and need target/rel. */
export function isExternalContact(kind: ContactKind): boolean {
  return kind === 'instagram' || kind === 'facebook';
}

function handle(value: string): string {
  return value.replace(/^@/, '');
}
