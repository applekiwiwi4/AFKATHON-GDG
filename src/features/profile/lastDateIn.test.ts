import { describe, expect, it } from 'vitest';
import { lastDateIn, ruleExtract } from './ruleExtract';

// 연도 없는 마감일: 오늘에서 가장 가까운 해로 읽는다
describe('lastDateIn without a year', () => {
  const dec5 = new Date(2026, 11, 5);

  it('reads "1월 5일 마감" pasted in December as next January, not last January', () => {
    expect(lastDateIn('1월 5일 마감', dec5)).toBe('2027-01-05');
    expect(lastDateIn('마감: 1/5', dec5)).toBe('2027-01-05');
    expect(lastDateIn('~ 01.05(화) 까지', dec5)).toBe('2027-01-05');
  });

  it('handles a range that crosses the year end', () => {
    expect(lastDateIn('접수 기간: 12월 20일 ~ 1월 5일', dec5)).toBe('2027-01-05');
    expect(lastDateIn('접수 기간: 2026.12.20 ~ 1.5', dec5)).toBe('2027-01-05');
    expect(lastDateIn('접수 기간: 12월 20일 ~ 1월 5일', new Date(2027, 0, 3))).toBe('2027-01-05');
  });

  it('keeps a deadline that passed a few days ago in the past instead of moving it a year ahead', () => {
    expect(lastDateIn('12월 1일 마감', dec5)).toBe('2026-12-01');
    expect(lastDateIn('11월 30일 마감', dec5)).toBe('2026-11-30');
    expect(lastDateIn('1월 2일 마감', new Date(2027, 0, 5))).toBe('2027-01-02');
  });

  it('reads today and later dates in the current year', () => {
    expect(lastDateIn('12월 5일 마감', dec5)).toBe('2026-12-05');
    expect(lastDateIn('12월 31일 마감', dec5)).toBe('2026-12-31');
    expect(lastDateIn('3월 15일 마감', new Date(2026, 1, 1))).toBe('2026-03-15');
  });

  it('reads a two-digit year written with dots', () => {
    expect(lastDateIn('접수 마감: 26.12.24', dec5)).toBe('2026-12-24');
    expect(lastDateIn('접수 기간: 26.12.20 ~ 27.01.05', dec5)).toBe('2027-01-05');
  });

  it('feeds ruleExtract', () => {
    expect(ruleExtract('백엔드 개발자\n필수: Python\n1월 5일 마감', dec5).deadline).toBe('2027-01-05');
  });
});
