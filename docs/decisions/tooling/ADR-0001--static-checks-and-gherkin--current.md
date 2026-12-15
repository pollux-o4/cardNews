# 정적 검사와 거킨 실행 도구

- ID: `ADR-0001` · 상태: current · 범위: 저장소 전체의 검사·테스트 도구 · 대체: 없음

## 맥락

- 편집기는 원래 아티팩트 한 파일이라 관심사가 섞여 있었고, 나눈 뒤에도 층이 다시 섞이지 않게 지킬 장치가 없었다
- 기능 파일(`features/*.feature`)은 문서로만 있어 코드와 따로 놀았다
- 같은 계정의 bitten(C2 컨테이너 문서)과 memoivy가 이미 쓰는 도구가 있다. 두 저장소와 맞추면 익히는 비용이 적다
- 이 작업 환경은 Playwright 브라우저 내려받기가 막혀 있다

## 대안 비교

| 대안 | 들이는 노력 대비 효과 | 이 저장소와 맞음 | 판단 |
| --- | --- | --- | --- |
| **Biome** (린트·포맷) | 설정 한 파일, 빠름 | bitten·memoivy와 같음 | **채택** |
| **knip** (안 쓰는 파일·내보내기) | 리팩토링 뒤 남은 찌꺼기를 바로 찾음 | bitten·memoivy와 같음 | **채택** |
| **dependency-cruiser** (의존 방향) | `lib/cards`가 맨 아래 층인 규칙을 강제 | bitten C2 문서의 방식 | **채택** |
| **@amiceli/vitest-cucumber** (거킨 실행) | 기존 Vitest 위에서 기능 파일을 그대로 실행, 한국어 키워드 지원 | bitten과 같음 | **채택** |
| Playwright (브라우저 끝단 테스트) | 화면 확인에 좋음 | 이 환경에서 브라우저 내려받기가 막힘 | 보류 → CI에서 채택(ADR-0003) |
| Stryker (변이 테스트) | 테스트 품질 측정 | 시나리오가 아직 적어 효과가 작음 | 보류 |
| TypeScript 전환 | 타입 안정성 | 파일 전부를 바꿔야 해 이번 범위를 넘음 | 보류 |
| jscpd, Storybook, lefthook | 중복 탐지·컴포넌트 문서·로컬 훅 | 컴포넌트 수가 적고 CI가 이미 커밋 규칙을 검사 | 제외 |

## 결정

- `npm run static` = Biome 검사 + knip + dependency-cruiser, `npm run check` = static + 테스트
- 행동 계약은 ID 하나에 기능 파일 하나(`features/ID.feature`, 첫 줄 `@ID` 태그)를 두고 `test/ID.feature.test.js`가 그대로 실행한다. 같은 내용을 단위 테스트로 한 번 더 쓰지 않는다
- 의존 방향: `lib/cards` → (없음), `lib` → `app`·`components` 금지, `components` → `app` 금지, 순환 금지

## 결과

- 장점: 층이 섞이거나 안 쓰는 코드가 남으면 바로 드러난다. 기능 파일이 곧 테스트라 문서와 코드가 어긋나지 않는다
- 한계: Biome 포맷은 아직 `lib/cards`와 `test`에만 적용했다. 나머지 파일의 옛 서식이 남아 있어 CI에는 knip과 dependency-cruiser만 넣고 `npm run lint`는 넣지 않았다. 화면 확인은 브라우저 끝단 테스트 대신 Cloudflare 미리보기를 눈으로 본다

## 재검토 조건

- ~~브라우저 내려받기가 되는 환경이 생기면 Playwright로 EDIT-001의 주요 흐름을 끝단 테스트로 옮긴다~~ → ADR-0003(CI에서 실행)
- 저장소 전체 포맷을 맞추면 CI 단계를 `npm run static`으로 바꾼다
