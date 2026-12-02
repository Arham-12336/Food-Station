import { hashPassword, verifyPassword } from './password-hashing.js';

describe('password hashing', () => {
  it('verifies the password it hashed', async () => {
    const hash = await hashPassword('correct horse');

    await expect(verifyPassword('correct horse', hash)).resolves.toBe(true);
  });

  it('rejects a wrong password', async () => {
    const hash = await hashPassword('correct horse');

    await expect(verifyPassword('wrong horse', hash)).resolves.toBe(false);
  });

  it('produces a different hash each time for the same password', async () => {
    const [first, second] = await Promise.all([
      hashPassword('same'),
      hashPassword('same'),
    ]);

    expect(first).not.toBe(second);
  });

  it.each(['', 'plain-text', 'bcrypt$abc$def', 'scrypt$c2FsdA==$c2hvcnQ='])(
    'rejects a malformed stored hash %j',
    async (storedHash) => {
      await expect(verifyPassword('anything', storedHash)).resolves.toBe(false);
    },
  );
});
