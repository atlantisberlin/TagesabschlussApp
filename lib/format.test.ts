import { describe, expect, it } from 'vitest';
import { fmt, fmtPlain, parseDE } from './format';

describe('parseDE', () => {
  it('parses thousands-dot + comma-decimal', () => {
    expect(parseDE('1.245,50')).toBe(1245.5);
  });
  it('parses comma-decimal without thousands separator', () => {
    expect(parseDE('1245,50')).toBe(1245.5);
  });
  it('strips currency symbol and whitespace', () => {
    expect(parseDE(' 1.200,00 € ')).toBe(1200);
  });
  it('treats empty/nullish input as 0', () => {
    expect(parseDE('')).toBe(0);
    expect(parseDE(null)).toBe(0);
    expect(parseDE(undefined)).toBe(0);
  });
  it('treats malformed input as 0 (NaN guard)', () => {
    expect(parseDE('abc')).toBe(0);
  });
  it('passes numbers through unchanged', () => {
    expect(parseDE(42.5)).toBe(42.5);
  });
});

describe('fmt / fmtPlain', () => {
  it('formats with thousands separator, comma decimal, trailing €', () => {
    expect(fmt(1245.5)).toBe('1.245,50 €');
  });
  it('formats zero and negative values', () => {
    expect(fmt(0)).toBe('0,00 €');
    expect(fmt(-12.3)).toBe('-12,30 €');
  });
  it('fmtPlain omits the currency symbol', () => {
    expect(fmtPlain(259.7)).toBe('259,70');
  });
});
