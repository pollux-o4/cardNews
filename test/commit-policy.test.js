import { describe, expect, test } from 'vitest';
import { issueLinks, messageErrors } from '../scripts/commit-policy.mjs';

describe('커밋 메시지 규칙', () => {
  test('type(scope): 명사형 한국어 제목은 통과', () => {
    expect(messageErrors('docs(release): 브랜치 전략과 커밋 규칙 정리')).toEqual([]);
    expect(messageErrors('refactor: 편집기 저장 경로 단순화')).toEqual([]);
    expect(messageErrors('feat(auth): 카카오 로그인 추가\n\nIssue: none')).toEqual([]);
  });
  test('서술형 끝맺음·영어 제목·형식 없는 제목은 거부', () => {
    for (const m of [
      'feat(auth): 카카오 로그인을 추가했다\n\nIssue: none',
      'fix: 저장 오류를 고칩니다\n\nIssue: none',
      'docs: 설명을 바꿨어요',
      'docs: update readme',
      '로그인 추가',
      'feature(auth): 로그인 추가\n\nIssue: none',
    ]) {
      expect(messageErrors(m).length).toBeGreaterThan(0);
    }
  });
  test('feat·fix·perf는 이슈 연결이나 Issue: none이 있어야 한다', () => {
    expect(messageErrors('fix(editor): 저장 누락 수정')).toHaveLength(1);
    expect(messageErrors('fix(editor): 저장 누락 수정\n\nCloses: #3')).toEqual([]);
    expect(issueLinks('x\n\nCloses: #3\nRefs: #5')).toEqual({ closes: [3], refs: [5], none: false });
  });
  test('병합·출시·Dependabot 커밋은 검사하지 않는다', () => {
    expect(messageErrors("Merge remote-tracking branch 'origin/main' into dev")).toEqual([]);
    expect(messageErrors('release: 카드뉴스 메이커 0.1.0')).toEqual([]);
    expect(messageErrors('build(deps): bump next from 16.5.1 to 16.5.2')).toEqual([]);
  });
});
