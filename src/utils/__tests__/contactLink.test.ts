import { describe, expect, it } from 'vitest';
import { contactHref, contactLabel, isExternalContact } from '../contactLink';

describe('contactHref', () => {
  it('strips phone formatting down to digits and a leading +', () => {
    expect(contactHref({ kind: 'phone', value: '+374 77 55-37 (99)' })).toBe(
      'tel:+37477553799',
    );
  });

  it('builds mailto for email', () => {
    expect(contactHref({ kind: 'email', value: 'hi@example.com' })).toBe(
      'mailto:hi@example.com',
    );
  });

  it('builds social URLs from a handle, with or without the @', () => {
    expect(contactHref({ kind: 'instagram', value: '@nukarmenia' })).toBe(
      'https://www.instagram.com/nukarmenia/',
    );
    expect(contactHref({ kind: 'instagram', value: 'nukarmenia' })).toBe(
      'https://www.instagram.com/nukarmenia/',
    );
    expect(contactHref({ kind: 'facebook', value: '@nukarmenia' })).toBe(
      'https://www.facebook.com/nukarmenia',
    );
  });
});

describe('contactLabel', () => {
  it('shows social handles with exactly one @', () => {
    expect(contactLabel({ kind: 'instagram', value: 'nukarmenia' })).toBe('@nukarmenia');
    expect(contactLabel({ kind: 'facebook', value: '@nukarmenia' })).toBe('@nukarmenia');
  });

  it('leaves phone and email untouched', () => {
    expect(contactLabel({ kind: 'phone', value: '+374 77 55 37 99' })).toBe(
      '+374 77 55 37 99',
    );
    expect(contactLabel({ kind: 'email', value: 'hi@example.com' })).toBe(
      'hi@example.com',
    );
  });
});

describe('isExternalContact', () => {
  it('only social links leave the site', () => {
    expect(isExternalContact('instagram')).toBe(true);
    expect(isExternalContact('facebook')).toBe(true);
    expect(isExternalContact('phone')).toBe(false);
    expect(isExternalContact('email')).toBe(false);
  });
});
