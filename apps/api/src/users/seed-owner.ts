import { MIN_PASSWORD_LENGTH } from '@food/shared';
import { parseArgs } from 'node:util';
import { normalizeUsername } from '../auth/normalize-username.js';
import { hashPassword } from '../auth/password-hashing.js';
import dataSource from '../database/data-source.js';
import { User } from './user.entity.js';

const USAGE =
  'Usage: node apps/api/dist/users/seed-owner.js --username <name> --password <password> --full-name "<full name>"';

interface OwnerSeed {
  username: string;
  password: string;
  fullName: string;
}

function readOwnerSeed(): OwnerSeed {
  const { values } = parseArgs({
    options: {
      username: { type: 'string' },
      password: { type: 'string' },
      'full-name': { type: 'string' },
    },
  });
  const username = values.username ? normalizeUsername(values.username) : '';
  const password = values.password ?? '';
  const fullName = values['full-name']?.trim() ?? '';
  if (!username || !fullName || password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(
      `${USAGE}\nThe password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
    );
  }
  return { username, password, fullName };
}

async function seedOwner(seed: OwnerSeed): Promise<void> {
  const users = dataSource.getRepository(User);
  if (await users.existsBy({ username: seed.username })) {
    console.log(`User "${seed.username}" already exists; nothing to do.`);
    return;
  }
  await users.insert({
    username: seed.username,
    passwordHash: await hashPassword(seed.password),
    fullName: seed.fullName,
    role: 'Owner',
    branchId: null,
  });
  console.log(`Owner "${seed.username}" created.`);
}

const seed = readOwnerSeed();
await dataSource.initialize();
try {
  await seedOwner(seed);
} finally {
  await dataSource.destroy();
}
