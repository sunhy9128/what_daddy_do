import { spawnSync } from 'child_process';
import * as path from 'path';

const SCRIPT = path.resolve(__dirname, '../../../scripts/check-release-env.js');

function runCheck(env: Record<string, string>) {
  return spawnSync(process.execPath, [SCRIPT], {
    env: { NODE_ENV: 'test', PATH: process.env.PATH ?? '', ...env },
    encoding: 'utf-8',
  });
}

describe('release env check', () => {
  it('fails with a clear message when EXPO_PUBLIC_SUPABASE_ANON_KEY is missing', () => {
    const result = runCheck({});
    expect(result.status).not.toBe(0);
    expect(`${result.stdout}${result.stderr}`).toContain('EXPO_PUBLIC_SUPABASE_ANON_KEY');
  });

  it('passes when EXPO_PUBLIC_SUPABASE_ANON_KEY is set', () => {
    const result = runCheck({ EXPO_PUBLIC_SUPABASE_ANON_KEY: 'test-anon-key' });
    expect(result.status).toBe(0);
  });
});
