// UI-002 단계 정의. 편집칸이 "같은 자리·같은 모양"인지는 누르기 전·후 카드 그림을 픽셀로 비교해 확인
import { expect } from '@playwright/test';
import { test as base, createBdd } from 'playwright-bdd';

// biome-ignore lint/correctness/noEmptyPattern: Playwright 픽스처는 구조 분해 인자가 필요
export const test = base.extend({ ctx: async ({}, use) => use({}) });
const { Given, When, Then } = createBdd(test);

const card = (page) => page.locator('.cvwrap');
const field = (page) => page.locator('#inl');
/** 열린 글 도구: 넓은 화면은 카드 위 막대, 휴대폰은 아래 시트 */
const tools = (page) => page.locator('#itb:not([hidden]), #sheet:not([hidden])');

/** 아무 글자나 눌러 칸을 연 뒤 고칠 칸 탭으로 제목을 고르고, 제목 자리(카드 안 비율)를 돌려준다 */
async function findTitle(page) {
  const box = await card(page).boundingBox();
  for (let y = 0.08; y < 0.95 && (await field(page).isHidden()); y += 0.04)
    await page.mouse.click(box.x + box.width / 2, box.y + box.height * y);
  await tools(page).locator('[data-f="title"]').click();
  const f = await field(page).boundingBox();
  const b = await card(page).boundingBox();
  const at = { x: (f.x + f.width / 2 - b.x) / b.width, y: (f.y + Math.min(f.height / 2, 40) - b.y) / b.height };
  await closeField(page);
  return at;
}

async function closeField(page) {
  const done = page.locator('#idone:visible, #shDone:visible');
  await done.first().click();
  await expect(field(page)).toBeHidden();
}

/** 편집칸 자리(카드 안 비율)에서 두 그림의 글자 픽셀이 얼마나 다른지 (0 = 같음). dx: 뒤 그림만 옆으로 민 비율(대조용) */
async function inkDiff(page, before, after, rect, dx = 0) {
  return page.evaluate(
    async ({ before, after, rect, dx }) => {
      const load = (b64) =>
        new Promise((ok) => {
          const im = new Image();
          im.onload = () => ok(im);
          im.src = `data:image/png;base64,${b64}`;
        });
      const W = 600;
      const pixels = (im, shift = 0) => {
        const sx = (rect.x + shift) * im.width;
        const sy = rect.y * im.height;
        const sw = rect.w * im.width;
        const sh = rect.h * im.height;
        const H = Math.max(1, Math.round((W * sh) / sw));
        const c = new OffscreenCanvas(W, H);
        const g = c.getContext('2d');
        g.drawImage(im, sx, sy, sw, sh, 0, 0, W, H);
        return g.getImageData(0, 0, W, H).data;
      };
      const [ia, ib] = await Promise.all([load(before), load(after)]);
      const a = pixels(ia);
      const b = pixels(ib, dx);
      const away = (p, i, q, j) =>
        Math.max(Math.abs(p[i] - q[j]), Math.abs(p[i + 1] - q[j + 1]), Math.abs(p[i + 2] - q[j + 2])) > 64;
      // 글자 가장자리 안티에일리어싱·축소 차이는 허용: 이웃 5×5(약 1px) 안에 같은 색이 있으면 같은 픽셀
      const H = a.length / 4 / W;
      const near = (i) => {
        const x = (i / 4) % W;
        const y = Math.floor(i / 4 / W);
        for (let dy = -2; dy <= 2; dy++)
          for (let ex = -2; ex <= 2; ex++) {
            const nx = x + ex;
            const ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < W && ny < H && !away(a, i, b, (ny * W + nx) * 4)) return true;
          }
        return false;
      };
      let ink = 0;
      let diff = 0;
      for (let i = 0; i < a.length; i += 4) {
        if (away(a, i, a, 0) || away(b, i, a, 0)) ink++; // 왼쪽 위 픽셀 = 카드 바탕
        if (!near(i)) diff++;
      }
      return { ink, diff, ratio: ink ? diff / ink : 1 };
    },
    { before: before.toString('base64'), after: after.toString('base64'), rect, dx },
  );
}

Given('폭 {int}px 화면에서 {string} 템플릿으로 편집기를 열었다', async ({ page }, width, tpl) => {
  await page.setViewportSize({ width, height: width > 900 ? 900 : 844 });
  await page.addInitScript(() => localStorage.setItem('cardnews-tour2', '1')); // 처음 안내 건너뜀
  await page.goto(`/editor/?tpl=${tpl}`);
  await expect(card(page)).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300); // 글꼴이 온 뒤 다시 그린 카드
});

When('카드의 제목 글자를 누르면', async ({ page, ctx }) => {
  const at = await findTitle(page);
  ctx.before = await card(page).screenshot();
  const b = await card(page).boundingBox();
  await page.mouse.click(b.x + b.width * at.x, b.y + b.height * at.y);
  await expect(field(page)).toBeVisible();
  await expect(tools(page).locator('[data-f="title"]')).toHaveAttribute('aria-selected', 'true');
});

Then('편집칸 글자가 누르기 전 카드 글자와 겹쳐 보인다', async ({ page, ctx }) => {
  // 테두리·캐럿·도구는 빼고 글자만 비교
  const hide = await page.addStyleTag({
    content: '.ring,.itb,.sheet{visibility:hidden!important}#inl{caret-color:transparent!important}',
  });
  await page.waitForTimeout(200);
  const after = await card(page).screenshot();
  const f = await field(page).boundingBox();
  const b = await card(page).boundingBox();
  const rect = { x: (f.x - b.x) / b.width, y: (f.y - b.y) / b.height, w: f.width / b.width, h: f.height / b.height };
  const r = await inkDiff(page, ctx.before, after, rect);
  const off = await inkDiff(page, ctx.before, after, rect, 6 / b.width); // 6px 어긋난 경우(대조군)
  await hide.evaluate((e) => e.remove());
  process.stdout.write(`글자 픽셀 차이: 제자리 ${r.ratio.toFixed(3)}, 6px 어긋남 ${off.ratio.toFixed(3)}\n`);
  expect(r.ink, '비교할 글자가 있어야 한다').toBeGreaterThan(200);
  expect(r.ratio, '편집칸 글자가 카드 글자와 겹쳐야 한다').toBeLessThan(0.1);
  expect(off.ratio, '비교가 6px 어긋남을 잡아낼 만큼 민감해야 한다').toBeGreaterThan(Math.max(0.2, r.ratio * 3));
  await expect(field(page)).not.toContainText('*');
});

Then('글 도구의 버튼끼리 겹치지 않는다', async ({ page }) => {
  const rects = await tools(page)
    .locator('button:visible, select:visible')
    .evaluateAll((els) =>
      els.map((e) => ({
        name: e.textContent.trim() || e.getAttribute('aria-label') || e.id,
        r: e.getBoundingClientRect().toJSON(),
      })),
    );
  const hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
  const overlaps = [];
  for (let i = 0; i < rects.length; i++)
    for (let j = i + 1; j < rects.length; j++)
      if (hit(rects[i].r, rects[j].r)) overlaps.push(`${rects[i].name} ↔ ${rects[j].name}`);
  expect(rects.length).toBeGreaterThan(2);
  expect(overlaps).toEqual([]);
});

Then('화면이 옆으로 넘치지 않는다', async ({ page }) => {
  const [sw, w] = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  expect(sw).toBeLessThanOrEqual(w + 1);
});
