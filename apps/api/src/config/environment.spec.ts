import { validateEnvironment } from './environment.js';

const VALID_ENVIRONMENT = {
  POSTGRES_HOST: 'localhost',
  POSTGRES_PORT: '5433',
  POSTGRES_USER: 'food',
  POSTGRES_PASSWORD: 'secret',
  POSTGRES_DB: 'food',
  JWT_SECRET: 'a'.repeat(32),
};

describe('validateEnvironment', () => {
  it('converts numeric strings to numbers', () => {
    const environment = validateEnvironment({
      ...VALID_ENVIRONMENT,
      API_PORT: '4100',
    });

    expect(environment.POSTGRES_PORT).toBe(5433);
    expect(environment.API_PORT).toBe(4100);
  });

  it('defaults the API port to 4000 when it is not set', () => {
    expect(validateEnvironment(VALID_ENVIRONMENT).API_PORT).toBe(4000);
  });

  it('throws when a database variable is missing', () => {
    const { POSTGRES_PASSWORD: _omitted, ...withoutPassword } =
      VALID_ENVIRONMENT;

    expect(() => validateEnvironment(withoutPassword)).toThrow(
      /Invalid environment configuration/,
    );
  });

  it('defaults to development with a 12 hour session', () => {
    const environment = validateEnvironment(VALID_ENVIRONMENT);

    expect(environment.NODE_ENV).toBe('development');
    expect(environment.SESSION_TTL_HOURS).toBe(12);
  });

  it('throws when the JWT secret is shorter than 32 characters', () => {
    expect(() =>
      validateEnvironment({ ...VALID_ENVIRONMENT, JWT_SECRET: 'short' }),
    ).toThrow(/Invalid environment configuration/);
  });

  it('throws when the port is not a number', () => {
    expect(() =>
      validateEnvironment({ ...VALID_ENVIRONMENT, POSTGRES_PORT: 'abc' }),
    ).toThrow(/Invalid environment configuration/);
  });
});
