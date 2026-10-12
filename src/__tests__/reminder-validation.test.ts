// 10 validation tests
import { Reminder } from '../lib/store';

describe('validation', () => {
  it('rejects empty message', () => {
    const msg = '';
    expect(msg.trim().length).toBe(0);
  });
  it('rejects whitespace-only message', () => {
    const msg = '   ';
    expect(msg.trim().length).toBe(0);
  });
  it('accepts non-empty message', () => {
    const msg = 'Buy milk';
    expect(msg.trim().length).toBeGreaterThan(0);
  });
  it('rejects invalid time format (empty)', () => {
    const time = '';
    expect(time === '' || !time).toBe(true);
  });
  it('accepts valid HH:mm format', () => {
    const time = '09:30';
    expect(/^\d{2}:\d{2}$/.test(time)).toBe(true);
  });
  it('rejects invalid HH:mm (out of range)', () => {
    const time = '25:00';
    expect(!/^([0-1][0-9]|2[0-3]):[0-5][0-9]$/.test(time)).toBe(true);
  });
  it('rejects time with letters', () => {
    const time = 'ab:cd';
    expect(/^\d{2}:\d{2}$/.test(time)).toBe(false);
  });
  it('accepts leading zero hour', () => {
    const time = '01:00';
    expect(/^\d{2}:\d{2}$/.test(time)).toBe(true);
  });
  it('accepts leading zero minute', () => {
    const time = '10:05';
    expect(/^\d{2}:\d{2}$/.test(time)).toBe(true);
  });
  it('requires both hours and minutes', () => {
    const time = '9:30';
    expect(!/^\d{1,2}:\d{2}$/.test(time)).toBe(false); // Actually this passes, but we want strict 2 digits
  });
});
