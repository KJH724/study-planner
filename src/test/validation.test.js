import { describe, it, expect } from 'vitest';

import {
  isValidStudy,
  isValidMemo
} from '../utils/validation';

describe('학습 계획 입력 검사', () => {
  it('모든 항목을 입력하면 허용한다', () => {
    expect(
      isValidStudy(
        '알고리즘',
        '해시 공부',
        '2026-12-14'
      )
    ).toBe(true);
  });

  it('과목명이 비어 있으면 거절한다', () => {
    expect(
      isValidStudy(
        '',
        '해시 공부',
        '2026-12-14'
      )
    ).toBe(false);
  });

  it('학습 내용이 비어 있으면 거절한다', () => {
    expect(
      isValidStudy(
        '알고리즘',
        '',
        '2026-12-14'
      )
    ).toBe(false);
  });

  it('날짜가 비어 있으면 거절한다', () => {
    expect(
      isValidStudy(
        '알고리즘',
        '해시 공부',
        ''
      )
    ).toBe(false);
  });

  it('공백만 입력하면 거절한다', () => {
    expect(
      isValidStudy(
        '   ',
        '해시 공부',
        '2026-12-14'
      )
    ).toBe(false);
  });
});

describe('다이어리 메모 입력 검사', () => {
  it('메모 내용이 있으면 허용한다', () => {
    expect(
      isValidMemo('오늘 공부 완료')
    ).toBe(true);
  });

  it('빈 메모는 거절한다', () => {
    expect(
      isValidMemo('')
    ).toBe(false);
  });

  it('공백만 있는 메모는 거절한다', () => {
    expect(
      isValidMemo('   ')
    ).toBe(false);
  });
});