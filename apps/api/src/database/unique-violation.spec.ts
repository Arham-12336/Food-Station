import { QueryFailedError } from 'typeorm';
import { isUniqueViolation } from './unique-violation.js';

function queryError(driverError: Record<string, unknown>): QueryFailedError {
  return new QueryFailedError(
    'INSERT ...',
    [],
    Object.assign(new Error('db'), driverError),
  );
}

describe('isUniqueViolation', () => {
  it('matches a unique violation on the named constraint', () => {
    expect(
      isUniqueViolation(
        queryError({ code: '23505', constraint: 'UQ_one' }),
        'UQ_one',
      ),
    ).toBe(true);
  });

  it('ignores a unique violation on another constraint', () => {
    expect(
      isUniqueViolation(
        queryError({ code: '23505', constraint: 'UQ_other' }),
        'UQ_one',
      ),
    ).toBe(false);
  });

  it('ignores other database errors and non-database errors', () => {
    expect(
      isUniqueViolation(
        queryError({ code: '23503', constraint: 'UQ_one' }),
        'UQ_one',
      ),
    ).toBe(false);
    expect(isUniqueViolation(new Error('boom'), 'UQ_one')).toBe(false);
  });
});
