import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt) as (
  password: string,
  salt: Buffer,
  keyLength: number,
) => Promise<Buffer>;

const ALGORITHM = 'scrypt';
const SALT_BYTES = 16;
const KEY_LENGTH = 64;
const SEPARATOR = '$';

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_BYTES);
  const key = await scryptAsync(password, salt, KEY_LENGTH);
  return [ALGORITHM, salt.toString('base64'), key.toString('base64')].join(
    SEPARATOR,
  );
}

export async function verifyPassword(
  password: string,
  storedHash: string,
): Promise<boolean> {
  const [algorithm, saltBase64, keyBase64] = storedHash.split(SEPARATOR);
  if (algorithm !== ALGORITHM || !saltBase64 || !keyBase64) {
    return false;
  }
  const expectedKey = Buffer.from(keyBase64, 'base64');
  if (expectedKey.length !== KEY_LENGTH) {
    return false;
  }
  const actualKey = await scryptAsync(
    password,
    Buffer.from(saltBase64, 'base64'),
    KEY_LENGTH,
  );
  return timingSafeEqual(actualKey, expectedKey);
}
