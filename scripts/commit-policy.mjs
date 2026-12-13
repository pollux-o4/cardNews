#!/usr/bin/env node
// 커밋 메시지 규칙 한 곳(docs/release.md): 커밋 훅과 CI가 함께 쓴다.
// 형식: type(scope): 명사형 한국어 설명. 사용자에게 보이는 변경(feat·fix·perf)은 `Closes: #N`·`Refs: #N`·`Issue: none` 중 하나를 적는다.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const TYPES = ['feat', 'fix', 'docs', 'refactor', 'test', 'chore', 'ci', 'perf', 'build', 'release'];
// 병합·되돌리기·출시 커밋과 Dependabot이 영어로 만드는 커밋은 검사하지 않는다.
const EXEMPT = /^(Merge |Revert |fixup!|squash!|release: 카드뉴스 메이커 \d+\.\d+\.\d+$|build\(deps(-dev)?\): )/;
const SUBJECT = new RegExp(`^(${TYPES.join('|')})(\\([a-z0-9-]+\\))?!?: .*\\p{Script=Hangul}`, 'u');
// "~하다", "~합니다", "~해요" 같은 서술형 끝맺음은 받지 않는다 (예: "추가했다" 대신 "추가").
const DECLARATIVE_ENDING = /(다|니다|어요|아요|해요|세요|까요)\.?\s*$/;
const NEEDS_ISSUE = /^(feat|fix|perf)(\([a-z0-9-]+\))?!?: /;
const LINK = /^(Closes|Refs): #(\d+)\s*$/gm;
const NONE = /^Issue: none\s*$/m;

/** 메시지의 이슈 연결. */
export function issueLinks(message) {
  const links = { closes: [], refs: [], none: NONE.test(message) };
  for (const [, kind, number] of message.matchAll(LINK)) links[kind === 'Closes' ? 'closes' : 'refs'].push(Number(number));
  return links;
}

/** 규칙 위반 사유 목록. 비어 있으면 통과. */
export function messageErrors(message) {
  const subject = message.split(/\r?\n/, 1)[0] ?? '';
  if (EXEMPT.test(subject)) return [];
  const errors = [];
  if (!SUBJECT.test(subject) || DECLARATIVE_ENDING.test(subject)) {
    errors.push(`제목 형식: type(scope): 명사형 한국어 설명 (예: feat(editor): 템플릿 고르기 추가) · 현재: ${subject}`);
  }
  if (NEEDS_ISSUE.test(subject)) {
    const links = issueLinks(message);
    if (!links.none && links.closes.length + links.refs.length === 0) {
      errors.push('feat·fix·perf는 본문 끝에 `Closes: #N`·`Refs: #N`·`Issue: none` 중 하나를 적는다');
    }
  }
  return errors;
}

function rangeMessages(range) {
  const out = execFileSync('git', ['log', '--no-merges', '--format=%H%x00%B%x1e', range], { encoding: 'utf8' });
  return out.split('\x1e').map((e) => e.trim()).filter(Boolean).map((e) => e.split('\x00'));
}

function report(label, errors) {
  for (const error of errors) console.error(`${label}: ${error}`);
  return errors.length === 0;
}

function main([mode, value]) {
  if (mode === '--message-file') return report('커밋 메시지', messageErrors(readFileSync(value, 'utf8')));
  if (mode === '--range') {
    let ok = true;
    for (const [sha, message] of rangeMessages(value)) ok = report(sha.slice(0, 7), messageErrors(message)) && ok;
    return ok;
  }
  console.error('사용법: commit-policy.mjs --message-file <파일> | --range <A..B>');
  return false;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) process.exitCode = main(process.argv.slice(2)) ? 0 : 1;
