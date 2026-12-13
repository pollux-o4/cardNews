# 개발 이력과 출시 (dev · main)

pollux-o4/memoivy와 같은 방식이다. 1인 개발이라 사용자는 출시 이력만, 개발자는 작업 커밋까지 본다.

## 브랜치
| 브랜치 | 역할 | 사이트 |
| --- | --- | --- |
| `main` | 출시 이력, 기본 브랜치. 커밋 하나가 출시 하나 | Cloudflare Pages 운영 주소 |
| `dev` | 작업 이력. 평소 커밋은 모두 여기에 | Cloudflare Pages 미리보기 주소 |
| `feat/*` 등 | 큰 기능·실험용 단기 브랜치. `dev`에 병합한 뒤 지움 | 미리보기 주소 |

- 두 브랜치만 상시 유지한다. hotfix도 `dev`에서 패치 버전을 올려 같은 길로 낸다.
- 저장소의 "병합 후 브랜치 자동 삭제"는 끈다. 켜 두면 출시 PR 병합 때 `dev`가 지워진다.
- 체크포인트는 브랜치 대신 태그로 남긴다.
- 첫 출시 전에는 Cloudflare Pages의 운영 브랜치(Production branch)를 `dev`로 두고 써 본다. 첫 출시 PR을 병합할 때 `main`으로 바꾼다.

## 출시
1. `dev`에서 `package.json`의 `version`을 올리는 커밋: `chore(release): 버전 0.2.0`
2. `dev → main` PR을 연다. 제목은 `release: 카드뉴스 메이커 0.2.0`.
3. **Squash and merge**로 병합한다. 본문에는 사용자에게 보이는 변경을 명사형으로 한 줄씩 적는다. 이 본문이 GitHub Release 노트가 된다.
   ```
   release: 카드뉴스 메이커 0.2.0

   - 템플릿 페이지의 고르기 칩 추가
   - 저장 중 끊긴 로그인의 다시 연결
   ```
4. `main` 푸시를 받은 `Release` 작업이 `v0.2.0` 태그와 GitHub Release를 만들고, Cloudflare Pages가 운영 주소에 배포한다.
5. 출시 뒤 `main`을 `dev`에 병합해 둘을 맞춘다: `git checkout dev && git merge origin/main`.

이미 태그가 있는 버전은 CI와 `Release` 작업이 거부한다. 같은 버전을 두 번 병합하지 않는다.

## 커밋 메시지
```
type(scope): 명사형 한국어 설명

본문 (선택, 왜 바꿨는지)

Issue: none
```
- 제목은 "~하다", "~했다", "~합니다", "~해요"가 아니라 명사형으로 끝낸다.
  - 좋음: `feat(editor): 템플릿 고르기 추가`, `fix(auth): 로그인 뒤 카드가 사라지던 문제 수정`, `docs(release): 출시 절차 정리`
  - 나쁨: `feat(editor): 템플릿 고르기를 추가했다`, `fix: 고칩니다`, `update readme`
- type: `feat` 기능, `fix` 버그 수정, `perf` 성능, `refactor` 동작 그대로 구조 변경, `test` 테스트, `docs` 문서, `ci` CI, `build` 빌드·의존성, `chore` 그 밖의 잡일, `release` 출시 커밋(`main`에만)
- scope: 소문자·숫자·`-`. 이 저장소에서 쓰는 예: `editor`, `cards`, `auth`, `cloud`, `seo`, `site`, `db`, `release`, `repo`
- `feat`·`fix`·`perf`는 본문 끝에 `Closes: #N`·`Refs: #N`·`Issue: none` 중 하나를 적는다. 빠뜨림과 "이슈 없음"을 구분하려고 `none`도 적는다.
- 병합 커밋, `release: 카드뉴스 메이커 x.y.z`, Dependabot의 `build(deps): ...`는 검사하지 않는다.

규칙은 `scripts/commit-policy.mjs` 한 곳에 있고, `npm install` 때 `.githooks/commit-msg`가 켜져 커밋할 때 검사한다. CI도 PR과 `dev` 푸시에서 같은 규칙으로 검사한다.

## 검사
- `dev` 푸시와 PR: 커밋 규칙, `npm test`, `npm run build` (`.github/workflows/ci.yml`)
- `dev → main` PR: 위에 더해 아직 출시하지 않은 버전인지 확인
