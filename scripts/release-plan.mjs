#!/usr/bin/env node
// 출시 버전은 package.json이 정한다(docs/release.md). 이미 태그가 있는 버전은 다시 출시하지 않는다.
import { execFileSync } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';

const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const tag = `v${version}`;
let exists = false;
try {
  execFileSync('git', ['rev-parse', '-q', '--verify', `refs/tags/${tag}`], { stdio: 'ignore' });
  exists = true;
} catch {}
if (exists) {
  console.error(`${tag}은 이미 출시된 버전이에요. dev에서 package.json 버전을 올린 뒤 다시 병합해 주세요.`);
  process.exit(1);
}
console.log(`출시할 버전: ${tag}`);
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `tag=${tag}\nversion=${version}\n`);
