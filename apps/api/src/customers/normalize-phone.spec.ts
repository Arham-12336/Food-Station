import { normalizePhone, PHONE_PATTERN } from './normalize-phone.js';

describe('normalizePhone', () => {
  it.each([
    ['0300-1234567', '03001234567'],
    [' 0300 123 4567 ', '03001234567'],
    ['+92 (300) 123-4567', '+923001234567'],
    ['051.555.1234', '0515551234'],
  ])('turns %j into %j', (input, expected) => {
    expect(normalizePhone(input)).toBe(expected);
    expect(PHONE_PATTERN.test(normalizePhone(input))).toBe(true);
  });

  it.each(['12345', 'abc1234567', '03001234567890123', '++923001234567'])(
    'leaves %j invalid',
    (input) => {
      expect(PHONE_PATTERN.test(normalizePhone(input))).toBe(false);
    },
  );
});
