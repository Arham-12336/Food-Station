import { toSnakeCase } from './snake-naming.strategy.js';

describe('toSnakeCase', () => {
  it.each([
    ['menuItem', 'menu_item'],
    ['MenuItem', 'menu_item'],
    ['taxRatePercent', 'tax_rate_percent'],
    ['branchId', 'branch_id'],
    ['HTMLParser', 'html_parser'],
    ['name', 'name'],
  ])('converts %s to %s', (input, expected) => {
    expect(toSnakeCase(input)).toBe(expected);
  });
});
