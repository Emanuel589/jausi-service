import { validateEnv } from './env.js';

const valid = {
  DB_HOST: 'localhost',
  DB_NAME: 'jausi_dev',
  DB_USER: 'jausi',
  DB_PASSWORD: 'secret',
};

describe('validateEnv', () => {
  it('applies defaults and converts numbers', () => {
    const env = validateEnv({ ...valid, DB_PORT: '6543' });
    expect(env).toMatchObject({
      NODE_ENV: 'development',
      PORT: 3000,
      DB_PORT: 6543,
    });
  });

  it('lists every missing required variable', () => {
    expect(() => validateEnv({ DB_HOST: 'localhost' })).toThrow(
      /DB_NAME[\s\S]*DB_USER[\s\S]*DB_PASSWORD/,
    );
  });

  it('rejects an invalid port', () => {
    expect(() => validateEnv({ ...valid, PORT: 'abc' })).toThrow(/PORT/);
  });

  it('rejects an unknown NODE_ENV', () => {
    expect(() => validateEnv({ ...valid, NODE_ENV: 'prod' })).toThrow(
      /NODE_ENV/,
    );
  });
});
