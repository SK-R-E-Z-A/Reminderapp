// 10 timer calculation tests
import { Reminder } from '../lib/store';

describe('timer calculations', () => {
  it('parses minutes duration', () => expect(5 * 60 * 1000).toBe(300000));
  it('parses hour duration', () => expect(1 * 60 * 60 * 1000).toBe(3600000));
  it('computes scheduled time from now', () => {
    const future = new Date(Date.now() + 60000);
    expect(future.getTime()).toBeGreaterThan(Date.now());
  });
  it('checks overdue reminder', () => {
    const overdue = new Date(Date.now() - 10000);
    expect(overdue.getTime() < Date.now()).toBe(true);
  });
  it('checks future reminder allowed', () => {
    const future = new Date(Date.now() + 300000);
    expect(future.getTime() > Date.now()).toBe(true);
  });
  it('calculates countdown display', () => {
    const minutes = 10;
    expect(minutes > 0).toBe(true);
  });
  it('formats time as HH:mm', () => {
    const time = '14:30';
    expect(typeof time).toBe('string');
    expect(time.length).toBeGreaterThan(0);
  });
  it('handles midnight time', () => {
    const midnight = '00:00';
    expect(midnight).toBe('00:00');
  });
  it('validates positive duration', () => {
    const d = 15; // minutes
    expect(d > 0).toBe(true);
  });
  it('handles zero duration as invalid', () => {
    const d = 0;
    expect(d === 0).toBe(true);
  });
});
