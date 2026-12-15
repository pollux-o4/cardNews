// design/tokens.json(원본) → app/tokens.css, DESIGN.md 머리말. --check 는 둘이 원본과 같은지만 본다 (CI)
import { readFileSync, writeFileSync } from 'node:fs';

const ROOT = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, ROOT), 'utf8');
const T = JSON.parse(read('design/tokens.json'));

/** 색 토큰 하나 → CSS 값. 밝음·어두움이 있으면 light-dark() */
const colorValue = (c) => c.value ?? `light-dark(${c.light},${c.dark})`;

export function css(t = T) {
  const vars = [
    ...Object.entries(t.color).map(([k, c]) => [k, colorValue(c)]),
    ...Object.entries(t.brand).flatMap(([b, v]) =>
      Object.entries(v)
        .filter(([k]) => k !== 'role')
        .map(([k, x]) => [`${b}-${k}`, x]),
    ),
    ...Object.entries(t.radius).map(([k, v]) => [`r-${k}`, v]),
    ...Object.entries(t.shadow).map(([k, v]) => [`shadow-${k}`, v]),
    ['font', t.font.sans],
    ...Object.entries(t.motion).map(([k, v]) => [k, v]),
  ];
  return `/* 자동 생성: design/tokens.json 을 고치고 npm run tokens 를 실행하세요 */\n:root{color-scheme:light dark;\n${vars.map(([k, v]) => `  --${k}:${v};`).join('\n')}\n}\n`;
}

const q = (v) => (typeof v === 'number' ? v : JSON.stringify(v));
export function frontmatter(t = T) {
  const c = t.color;
  const lines = [
    '---',
    'name: 카드뉴스 메이커',
    'colors:',
    `  primary: ${q(c.acc.value)}`,
    `  on-primary: ${q(c.accInk.value)}`,
    ...['bg', 'soft', 'ink', 'sub', 'line'].flatMap((k) => [
      `  ${k}: ${q(c[k].light)}`,
      `  ${k}-dark: ${q(c[k].dark)}`,
    ]),
    `  paper: ${q(c.paper.value)}`,
    `  paper-ink: ${q(c.paperInk.value)}`,
    'typography:',
    ...Object.entries(t.font.size).flatMap(([k, s]) => [
      `  ${k}:`,
      `    fontFamily: ${q(t.font.sans)}`,
      `    fontSize: ${q(s)}`,
      `    fontWeight: ${k.startsWith('h') ? t.font.weight.display : t.font.weight.body}`,
    ]),
    'rounded:',
    ...Object.entries(t.radius).map(([k, v]) => `  ${k}: ${q(v)}`),
    'spacing:',
    ...Object.entries(t.space).map(([k, v]) => `  ${k}: ${q(v)}`),
    '---',
  ];
  return `${lines.join('\n')}\n`;
}

const FM = /^---\n[\s\S]*?\n---\n/;
const targets = {
  'app/tokens.css': () => css(),
  'DESIGN.md': () => read('DESIGN.md').replace(FM, frontmatter()),
};

if (import.meta.url === `file://${process.argv[1]}`) {
  const check = process.argv.includes('--check');
  const stale = [];
  for (const [path, make] of Object.entries(targets)) {
    let cur = '';
    try {
      cur = read(path);
    } catch {}
    const next = make();
    if (cur === next) continue;
    if (check) stale.push(path);
    else writeFileSync(new URL(path, ROOT), next);
  }
  if (stale.length) {
    console.error(`디자인 토큰과 다름: ${stale.join(', ')} → npm run tokens`);
    process.exit(1);
  }
}
