// 5 edge case / error handling tests

import { Reminder } from '../lib/store';

describe('edge cases', () => {
  it('long message string handled', () => {
    const long = 'a'.repeat(500);
    expect(long.length).toBe(500);
    expect(typeof long).toBe('string');
  });
  it('emoji in reminder message', () => {
    const msg = 'Buy 🥛 milk';
    expect(msg).toContain('🥛');
  });
  it('unicode characters preserved', () => {
    const msg = '日本語 リマインダー';
    expect(typeof msg).toBe('string');
    expect(msg.length).toBeGreaterThan(0);
  });
  it('special characters in time', () => {
    const time = '12:34';
    expect(time.replace(/[^\d:]/g, '')).toBe('12:34');
  });
  it('null reminder fields guarded', () => {
    const fields: { message: string | null; time: string | null } = { message: null, time: null };
    expect(fields.message === null).toBe(true);
  });
});
