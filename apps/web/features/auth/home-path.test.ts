import { describe, expect, it } from 'vitest';
import { homePathForRole } from './home-path';

describe('homePathForRole', () => {
  it('sends the owner to the admin area', () => {
    expect(homePathForRole('Owner')).toBe('/admin');
  });

  it('sends a cashier to the POS', () => {
    expect(homePathForRole('Cashier')).toBe('/pos');
  });
});
