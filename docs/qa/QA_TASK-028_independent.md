# QA 보고서 — TASK-028 (독립 QA, 2026-12-02)

- 대상 TASK: TASK-028 — 움직임 줄이기에서도 선택 폼 유지(같은 폼 정적 이미지·GIF 정지 프레임, 변환 실패 안내, 기본 모습 대체 고지)
- 요구사항 ID: FR-11, FR-23, NFR-08 (DESIGN §2.2·3.3, ADR-016 이미지 정책 개정안)
- 테스트 ID: **TC-04·TC-08·TC-11 (`docs/TEST_PLAN.md` 현재 매트릭스 기준)**. `docs/SRS.md §8`의 TC-04(FR-11~15, 상세 조회 전반)는 더 오래되고 범위가 다른 번호 체계이며 이번 QA 매핑에는 쓰지 않았다. TEST_PLAN.md 기준: TC-04=FR-10~14(상세 조회), TC-08=NFR-01·08(PC/모바일·키보드), TC-11=FR-23~25(이로치·울음소리 등 선택 기능) — `docs/TASKS.md`·`src/features/battle-tools/TASK-028.md`가 쓰는 번호와 일치한다.
- 베이스라인: `develop` **587e521** (2026-12-02, PR #59 다중 세대 + PR #57 inheritance 제외 모두 포함) — 이 worktree의 HEAD, 작업 시작 시 `git status` clean 확인
- 대상 변경분: **제품 PR #51** head `d193328`, 병합 커밋 `63d7fda`. PR #51의 베이스는 `4df19f1`(PR #50 포함). `git diff 4df19f1..d193328 -- <13개 파일>`로 변경분을 다시 추출했고, `git diff d193328..587e521 -- <같은 13개 파일>`이 빈 결과임을 확인해 베이스라인에 이 파일들의 추가 변경이 없음을 검증했다.
- 구현자 및 도구: 성윤우(@yoonwoo2002) / Codex
- 선행 검토: PR #51 리뷰(MianShang, `pullrequestreview-6051026407`)는 **상세 후보 계약(`isBaseImage` 전달)만 승인**했고 전체 독립 QA를 대체하지 않는다. 성윤우 담당 코드의 김형균 교차 확인은 ADR-014에 따라 별도로 요청된 상태이며 이번 QA로 완료되지 않는다. `docs/TASKS.md`·`docs/DECISIONS.md`(ADR-016 이미지 정책 개정안) 상 TASK-028은 **QA_REVIEW**로 남아 있고, 이 보고서는 그 상태에서 수행한 독립 검증이다.
- 독립 검증자 및 도구: Claude Code(Sonnet 5) 독립 QA 세션, 읽기 전용 모드. 구현 도구(Codex)와 다른 도구.
- 검증 일자: 2026-12-02
- 작업 위치: 로컬 C: 드라이브 git worktree(`…/orca/workspaces/pokefile/task028-independent-qa`), D: 드라이브 작업 공간·다른 worktree·stash·백그라운드 프로세스는 건드리지 않았다.
- 결과: **PASS(구현·테스트 범위, scope 설명 참고)**. TASK-028 전체(QA_PASS/HUMAN_APPROVED/문서 갱신/병합 처리)는 이 보고서만으로 바꾸지 않는다 — §5 참고.

## 1. 범위 확인

- [x] 허용 경로만 검토: `src/features/battle-tools/{components/PokemonImageToggle.tsx,.css, hooks/useReducedMotion.ts, model/stillImage.ts}`, `src/features/pokemon-detail/{model/detail.ts, components/BasicInfoSection.tsx}`, `tests/{unit,integration,e2e}/battle-tools/**`, `tests/{unit/pokemon-detail/detail.test.ts, integration/pokemon-detail/PokemonDetailPage.test.tsx}`, `src/features/battle-tools/TASK-028.md` — TASK-028.md에 적힌 허용 경로와 일치.
- [x] 타인 소유 영역 변경 없음: 상세 연결 2개 파일(`detail.ts`, `BasicInfoSection.tsx`)은 TASK-028 카드에 명시된 CHANGE REQUEST 경로이며 PR #51 리뷰에서 상세 담당(임지섭)이 승인.
- [x] SRS/DESIGN/공통 API 계약 변경 없음: 이번 QA는 제품·테스트·설정·명세 문서를 전혀 수정하지 않았다(읽기 전용). `docs/DESIGN.md §3.3`·`docs/DECISIONS.md`(ADR-016 TASK-028 개정안)는 이미 "제안" 상태로 PR #51과 동일한 내용을 기록하고 있어 재확인만 했다.
- [x] 이번 QA가 쓴 새 파일은 허용된 경로뿐: `docs/qa/QA_TASK-028_independent.md`(이 문서), `docs/qa/evidence/TASK-028-587e521/**`, ignored `test-results/task028-independent-20261202/**`, `.qa/task028-independent-20261202/**`. `git status --porcelain`로 작업 종료 시 이 두 디렉터리 외 추적 파일 변경이 없음을 확인(§3.6).

## 2. 요구사항·인수 조건별 결과

검증 방법 범례: **[코드]** 정적 코드 대조, **[단위/통합]** 기존 자동화 테스트 재실행 결과, **[E2E]** Playwright 재실행 결과, **[실데이터]** 이번 세션이 실제 PokéAPI로 띄운 빌드에서 직접 관찰, **[합성]** 이번 세션이 직접 작성한 독립 모의(mock) 시나리오.

| 인수 조건(과업 설명 §1~7) | 검증 | 증거 | 결과 |
|---|---|---|---|
| 1. OFF: 선택 폼 GIF→PNG→HOME, 존재하지만 실패하는 URL이 기본 폼으로 대체되지 않음, 모두 실패 시 이미지 없음 안내 | [코드]+[단위/통합]+[E2E] | `PokemonImageToggle.tsx:46-49`(`imageCandidates`)는 `base` 플래그를 호출 시점의 `isBaseImage`로 고정하며 실패(`advance`)는 `base`를 바꾸지 않는다. `isBaseImage`는 `detail.ts:69-72`(`formImageUrls`)에서 **선택 폼 URL이 0개일 때만** true — 런타임 로드 성공/실패와 무관하게 정적으로 결정되어 "URL은 있지만 실패"가 기본 폼으로 새지 않는 구조. 통합 테스트 `PokemonImageToggle.test.tsx:120-127`("선택 폼 URL이 있지만 모두 실패하면 기본 모습으로 바꾸지 않는다") PASS. E2E `image-motion.spec.ts:61`("PNG·HOME 먼저 시도 후 실패하면 GIF 정지 프레임") PASS | **PASS** |
| 2. ON: 선택 폼 PNG→HOME→같은 GIF 기본/첫 프레임 정지 PNG, GIF 전용 경계조건의 실제 픽셀·정지 여부, 변환 불가 시 정적 이미지 없음 안내(다른 폼/재생 GIF로 대체 안 함) | [코드]+[단위/통합]+[E2E]+[실데이터]+[합성] | `stillImage.ts`는 `createImageBitmap`으로 Blob을 디코딩(HTML 표준상 애니메이션의 기본/첫 프레임)해 canvas→`toDataURL`로 PNG 변환하고 `finally`에서 `bitmap.close()`. 단위 테스트 `stillImage.test.ts`(4건: 정상 변환·404 구분·CORS/디코딩 실패·canvas 없음/취소) PASS. E2E `image-motion.spec.ts:35`는 2프레임(빨강/파랑) 합성 GIF에서 정지 프레임의 실제 픽셀이 `[255,0,0,255]`(움직이지 않음)임을 캔버스로 직접 읽어 확인 PASS. **[실데이터]** 메가리자몽X(#10034)는 실제로 `front_default`(PNG)·`home`(PNG)·`showdown`(GIF) 모두 존재 — ON에서 PNG가 바로 성공해 변환 자체가 불필요함을 이번 세션이 직접 띄운 빌드로 확인(`real-megax-on-1440-dark.png`, `isDataPng:false`는 "변환 실패"가 아니라 "PNG 후보가 먼저 성공"이라 정상). **[합성]** PNG 없이 GIF만 있고 `createImageBitmap`을 제거한 경우, 실제 브라우저에서 "움직임 줄이기 설정에서 표시할 정적 이미지가 없습니다." 안내만 뜨고 `<img>`가 0개(재생 GIF·다른 폼 대체 없음) 직접 확인(`synthetic-gif-only-unsupported-bitmap-1280.png`, `browser-check-results.json.syntheticGifOnlyUnsupportedBitmap`) | **PASS** |
| 3. 기본 폼 대체는 선택 폼 URL이 전혀 없을 때만, 로드 성공 후 고지, 잘못된 사전 고지 없음 | [코드]+[단위]+[E2E]+[실데이터] | `detail.ts:69-72` 참고(위). `PokemonImageToggle.tsx:73`은 `loaded` true가 된 뒤에만 `기본 모습으로 표시 중`을 표시(`onLoad` 이전엔 안내 없음 → 사전 고지 없음). 단위 `detail.test.ts`(`isBaseImage` true/false 4개 케이스) PASS. **[실데이터]** 코라이돈 `#1007?form=sprinting-build`(실제 PokéAPI: 해당 폼 `front_default`/`showdown`/`home` 모두 null)에서 실제 앱이 기본 폼 GIF로 대체하고 `대신 표시한 기본 모습` alt + `기본 모습으로 표시 중` 안내를 띄움(`real-koraidon-sprinting-build-320-light.png`) — 과업 설명이 예시로 든 실제 관찰 사례를 이번 세션이 직접 재현 | **PASS** |
| 4. 이로치는 일반/기본 폼과 섞지 않음, 모드 전환·실패에도 음원 사용 가능 | [단위/통합] | `PokemonImageToggle.tsx:24` `imageCandidates(images, reducedMotion, !shiny && isBaseImage)` — 이로치(`shiny=true`)일 때 `base`는 항상 false. `PokemonImageToggle.test.tsx:48-57`("이로치 GIF→PNG→없음, 일반과 안 섞임"), `:94-100`(이로치 데이터 없어도 일반 복귀), `:15-32`(재생 컨트롤·언마운트 시 pause) PASS | **PASS** |
| 5. 열린 페이지의 실시간 설정 반영, 취소된 비동기 결과가 현재 선택을 덮어쓰지 않음(object URL 등 자원 정리) | [코드]+[단위]+[실데이터]+[합성] | `useReducedMotion.ts`는 `useSyncExternalStore` + `matchMedia` change 구독으로 즉시 반영. `PortraitSprite`/`StillSprite`의 `key`가 모드·reducedMotion·후보 URL 집합이 바뀌면 전부 바뀌어 React가 이전 인스턴스를 언마운트 → `AbortController.abort()` 호출, `.then` 콜백은 `signal.aborted` 가드로 상태 반영을 막는다. `bitmap.close()`는 `finally`에서 중단 시에도 호출(자원 누수 방지; object URL은 전혀 쓰지 않고 `canvas.toDataURL`의 `data:` URL만 사용해 해제 대상 자체가 없음). 단위 `PokemonImageToggle.test.tsx:155-181`(설정 실시간 반영+구독 해제, 변환 중 이로치 전환 시 이전 결과 무시) PASS. **[실데이터]** 메가X를 ON으로 연 뒤 같은 페이지에서 OFF로 바꾸면 즉시 GIF로 복귀 확인(`realMegaXLiveToggleBackToGif.ok:true`). **[합성]** 일반 모드 GIF 정지 변환 요청을 2초 지연시키고 그 사이 이로치로 전환하면, 지연된 일반 모드 결과가 나중에 도착해도 화면은 이로치 정지 이미지를 유지(`syntheticRaceCondition`: `finalAlt:"메가리자몽X 이로치"`, 덮어쓰지 않음 확인) | **PASS** |
| 6. 접근성·반응형: 키보드 토글, alt/상태 텍스트, 포커스, 320px/데스크톱 라이트·다크 | [코드]+[단위]+[E2E]+[실데이터]+[합성] | 토글은 네이티브 `<button role="switch" aria-checked>` — 이번 세션이 직접 Enter/Space 입력으로 `aria-checked` true/false 전환을 확인(`keyboard-toggle-check.json`). 대체 텍스트는 상태별로 분기(`${alt} 대신 표시한 기본 모습`, `${alt} 정적 이미지가 없습니다` 등). E2E `image-motion.spec.ts:53-56`(320px + 다크 + reduced-motion에서 `scrollWidth <= innerWidth` 확인) PASS. 이번 세션 스크린샷 4장(1280 라이트/1440 다크/320 라이트 ×2)도 가로 넘침 없음을 육안 확인(§3.5) | **PASS** |
| 7. 실제 데이터와 테스트 데이터(GIF 전용 등) 구분 | [코드]+[문서] | `TASK-028.md`·`DECISIONS.md`(ADR-016 개정안)·`image-motion.spec.ts` 주석 모두 "GIF 전용 경계 조건은 테스트 데이터 재현이며 실제 지원 폼에서 발견되지 않았다"고 명시. 이번 세션도 실제 PokéAPI로 메가리자몽X를 조회해 PNG·HOME·GIF가 모두 존재함을 재확인했고(§3.4), 합성 GIF 전용 케이스는 본 보고서에서도 "[합성]"으로 표로 구분했다 | **PASS(정직하게 구분됨)** |

## 3. 실행한 검증

### 3.1 사전 준비
- `git log -1`: HEAD `587e521…`, `git status`: clean (작업 시작 시점). 의존성 없음 → `npm.cmd ci --no-audit --no-fund`(156 packages, 11s), Playwright Chromium 설치(`playwright install chromium --with-deps`).

### 3.2 필수 명령 (새로 실행, 로그·종료 코드·타임스탬프: [`_commands_timestamps.txt`](evidence/TASK-028-587e521/_commands_timestamps.txt))

| 명령 | 시작 시각(KST) | 종료 코드 | 결과 요약 | 로그 |
|---|---|---|---|---|
| `npm.cmd run lint` | 16:44:42 | **0** | 통과 | [01-lint.log](evidence/TASK-028-587e521/01-lint.log) |
| `npm.cmd run typecheck` | 16:44:45 | **0** | 통과 | [02-typecheck.log](evidence/TASK-028-587e521/02-typecheck.log) |
| `npm.cmd test -- --maxWorkers=2 --reporter=json --reporter=default --outputFile=…` | 16:44:56 | **0** | **59 파일 / 526 테스트 전부 통과** (82.6s). TASK-028 관련 파일: `stillImage.test.ts` 4건, `detail.test.ts` 24건, `PokemonImageToggle.test.tsx` 17건, `PokemonDetailPage.test.tsx` 27건 모두 통과 | [03-test.log](evidence/TASK-028-587e521/03-test.log), JSON `test-results/task028-independent-20261202/vitest-results.json`(ignored) |
| `npm.cmd run build` | 16:46:28 | **0** | `tsc -b && vite build` 성공. 기존과 동일한 500kB 청크 경고(새 경고 없음) | [04-build.log](evidence/TASK-028-587e521/04-build.log) |
| `CI=1 PLAYWRIGHT_JSON_OUTPUT_NAME=… npm.cmd run test:e2e -- --workers=2 --reporter=list,json` | 16:46:45 | **0** | 원본 `playwright.config.ts` 그대로 사용(포트 4173이 비어 있어 QA 전용 config 불필요). `reuseExistingServer:false`(CI=1)로 매번 새 빌드+새 `vite preview`. **85 passed, 0 failed, 0 skipped, 0 flaky**(JSON `stats`: `{"expected":85,"skipped":0,"unexpected":0,"flaky":0}`). TASK-028 `image-motion.spec.ts` 5건 전부 포함(`#49` GIF 전용·PNG/HOME 우선·변환 불가 안내·선택 폼 없음 2건), 현재 PR #59 다중 세대 `smogon-generations.spec.ts` 3건도 전부 포함·SKIPPED 0 | [05-e2e.log](evidence/TASK-028-587e521/05-e2e.log), JSON `test-results/task028-independent-20261202/playwright-results.json`(ignored) |
| `git diff --check` | — | **0**(출력 없음) | 공백 오류 없음(작업 트리에 추적 파일 변경 자체가 없음) | — |

과거 TASK-028.md 자체 보고(385/385, 74/74)와 이번 526/85가 다른 것은 **PR #59(다중 세대 3개 E2E·관련 단위) + PR #57(inheritance 제외) + 기타 병합분**이 베이스라인에 들어왔기 때문이며, PR #51 자체의 결함이 아니다(§3.1의 파일별 diff로 PR #51 13개 파일은 병합 이후 추가 변경이 없음을 확인함).

### 3.3 포트·설정
`netstat`으로 4173 포트가 비어 있음을 사전 확인 → 원본 `playwright.config.ts` 그대로 사용(QA 전용 config 불필요, 제한사항 없음). 다른 worktree·프로세스를 종료하거나 포트를 가로채지 않았다.

### 3.4 플레이키 테스트 메모
`list-return.spec.ts:24`(과거 플레이키 이력)는 이번 실행에서 **재시도 없이 1회 통과**(JSON `flaky:0`). 별도 격리 재실행이나 재분류는 하지 않았다(원 실행 결과 그대로 PASS 인정, 지시사항 §과업설명 준수).

### 3.5 독립 브라우저 확인 (이 세션이 직접 작성한 스크립트, Codex 테스트와 별도)
빌드 산출물을 `vite preview --port 4173`으로 띄우고 Playwright로 직접 조작. 스크립트: [qa-browser-check.mjs](evidence/TASK-028-587e521/qa-browser-check.mjs), [qa-keyboard-check.mjs](evidence/TASK-028-587e521/qa-keyboard-check.mjs). 결과 JSON: [browser-check-results.json](evidence/TASK-028-587e521/browser-check-results.json), [keyboard-toggle-check.json](evidence/TASK-028-587e521/keyboard-toggle-check.json).

| 케이스 | 뷰포트/테마 | 실데이터 또는 합성 | 스크린샷(육안 확인함) | 핵심 관찰 |
|---|---|---|---|---|
| 메가리자몽X, OFF(no-preference) | 1280×900, 라이트 | **실데이터**(실제 PokéAPI) | [real-megax-off-1280-light.png](evidence/TASK-028-587e521/real-megax-off-1280-light.png) | `src`가 실제 `showdown/10034.gif`. 스프라이트·타입·종족값·울음소리 재생 컨트롤 정상 렌더 |
| 메가리자몽X, ON(reduce)→실시간 OFF 전환 | 1440×900, 다크 | **실데이터** | [real-megax-on-1440-dark.png](evidence/TASK-028-587e521/real-megax-on-1440-dark.png) | ON에서 실제 PNG 즉시 표시(변환 불필요, 기대대로), 같은 페이지에서 reduced-motion 해제 시 GIF로 즉시 복귀. 다크 테마 대비 육안 확인(흰 글자/배지 가독성 양호) |
| 코라이돈 스프린트빌드(실제로 폼 스프라이트 없음) | 320×760, 라이트 | **실데이터** | [real-koraidon-sprinting-build-320-light.png](evidence/TASK-028-587e521/real-koraidon-sprinting-build-320-light.png) | 폼 탭이 320px에서 2열로 줄바꿈, 가로 넘침 없음(`scrollWidthOk:true`). 기본 모습 대체 alt·안내 문구 DOM에서 확인(스크린샷은 안내 문구 직전까지 보임, 본문 텍스트로 교차 확인) |
| GIF 전용 + `createImageBitmap` 미지원 | 1280×900 | **합성**(지정) | [synthetic-gif-only-unsupported-bitmap-1280.png](evidence/TASK-028-587e521/synthetic-gif-only-unsupported-bitmap-1280.png) | "움직임 줄이기 설정에서 표시할 정적 이미지가 없습니다." 문구만 노출, `<img>` 0개(기본 폼·재생 GIF로 안 바뀜) |
| 변환 지연 중 이로치 전환(경합 조건) | 1280×900 | **합성**(실제 2프레임 GIF fixture 재사용, `createImageBitmap`은 실제 브라우저 구현 사용) | (스크린샷 없음, DOM 단언) | 일반 모드 정지 변환을 2초 지연시키고 그 사이 이로치로 전환 → 지연 응답이 나중에 도착해도 화면은 이로치 정지 이미지 유지(`isShinyStill:true`), 취소된 이전 결과가 현재 선택을 덮어쓰지 않음을 실제 브라우저 디코더로 재확인 |
| 이로치 토글 키보드 조작 | 1280×900 | 실데이터 | — | `Tab`으로 포커스(`aria-label:이로치`), `Enter`→`aria-checked:true`, `Space`→`aria-checked:false` |

위 4장의 스크린샷은 이번 세션이 직접 열어 육안으로 확인했다(레이아웃 넘침·이미지 내용·안내 문구 위치 확인 포함). 모바일 다크(320×다크)와 데스크톱 전체 매트릭스(1280/1440 × 라이트/다크)까지 전수 캡처하지는 않았다 — §5 미검증 항목에 기록.

### 3.6 파일 무결성(수정 전/후)
- 작업 시작: `git status` clean, HEAD `587e521`.
- 작업 종료: `git status --porcelain` → `?? .qa/`, `?? docs/qa/evidence/TASK-028-587e521/` **두 줄만**(모두 이번 QA가 새로 만든 미추적 디렉터리). 추적 파일에 대한 수정(`M`)·삭제(`D`)·스테이지 없음. `git diff --check` 종료 0(차이 자체가 없음).
- PR #51 대상 13개 파일을 `4df19f1`(PR #51 베이스)→`d193328`(PR #51 head)→`587e521`(현재 HEAD) 세 지점에서 비교해 "PR #51 머지 이후 추가 변경 없음"을 재확인(§1 서두).

## 4. 결함 및 확인 사항

**PR #51의 제품 코드·인수 조건 충족 여부에서 새로 발견한 결함은 없다.** 과업설명 §1~7의 적대적 케이스(존재하지만 실패하는 선택 폼 URL, 디코딩/CORS 미지원, 경합 조건, 실데이터-합성 데이터 혼동)를 모두 재현했고 모두 기대대로 동작했다.

| 심각도 | 항목 | 내용 | 담당 |
|---|---|---|---|
| 확인(결함 아님) | 어빌리티 한국어 이름 표시 타이밍 | `real-megax-off-1280-light.png`(라이트)에서는 특성이 영문 `tough-claws`로, `real-megax-on-1440-dark.png`(다크)에서는 한국어 `단단한발톱`으로 표시됨(별도 브라우저 컨텍스트라 캐시·요청 타이밍 차이로 보임). PR #51 변경 범위(`PokemonImageToggle`/`stillImage`/이미지 후보 계약) 밖의 기존 동작이며 TASK-028 인수 조건과 무관. 새 결함으로 보고하지 않고 참고로만 남김 | 상세 담당(임지섭) 참고, 조치 불요 |
| 확인(과업 범위 밖) | TASK-028 전체 승인 상태 | 코드 레벨 PASS와 별개로 (1) 김형균 교차 확인(ADR-014) 미완료, (2) ADR-016 이미지 정책 개정안·ADR-021은 여전히 "제안" 상태(팀 합의 전), (3) 사람 승인 없음 — `docs/TASKS.md`·`docs/DECISIONS.md`가 이미 정확히 이렇게 기록하고 있으며 이번 QA가 바꾸지 않는다 | 성윤우(오너)·김형균(교차 확인)·팀(정책 합의) |

## 5. 결론

- **PASS/BLOCKED 사유**: PR #51이 구현한 `PokemonImageToggle`/`stillImage`/`useReducedMotion`와 상세 연결(`detail.ts`/`BasicInfoSection.tsx`)은 과업설명에 적힌 7개 인수 조건(OFF 순서·실패 시 기본 폼 비대체, ON 순서·정지 변환·실패 안내, 기본 폼 대체의 엄격한 조건과 고지 타이밍, 이로치 비혼합, 실시간 설정 반영과 비동기 취소, 접근성/반응형, 실데이터·테스트데이터 구분)을 모두 충족한다. `lint`·`typecheck`·`test`(526/526)·`build`·전체 Chromium E2E(85/85, SKIPPED 0, flaky 0)가 모두 신선한 실행에서 종료 코드 0이며, 이번 세션이 독립적으로 작성한 실데이터 브라우저 확인(메가리자몽X·코라이돈 스프린트빌드)과 합성 경계 조건(디코더 미지원, 경합 조건)도 코드와 Codex의 자체 보고 그대로 재현됐다. 따라서 **구현·테스트 범위의 독립 QA 결과는 PASS**다.
- **범위 한정**: 이 PASS는 PR #51의 제품 계약과 자동/수동 테스트 범위에 한정된다. `docs/WORKFLOW.md §6`의 QA는 읽기 전용 검증이며, TASK-028을 QA_PASS/HUMAN_APPROVED로 전이하거나 `docs/TASKS.md`·`docs/DECISIONS.md`의 상태 문구를 바꾸는 것은 이번 작업 범위가 아니다(지시사항에 따라 수행하지 않음). 김형균의 ADR-014 교차 확인, ADR-016 개정안·ADR-021의 팀 정책 합의, 기능 오너·인간 승인자의 최종 승인은 **여전히 미완료**다.
- **남은 위험/미검증 항목**: (1) 실제 모바일 기기·Safari·화면 낭독기 미검증(Chromium 에뮬레이션만). (2) 데스크톱 1280/1440 × 라이트/다크 전 조합을 스크린샷으로 전수 캡처하지 않음(각 1장씩만, §3.5). (3) GIF 전용의 "실제 지원 폼"은 이번 세션도 발견하지 못했다 — 과거 PR #44 조사 결과(실제 GIF 전용 지원 폼 없음)와 일치하며, 이는 테스트 데이터로 경계 조건을 재현하는 현재 방식이 타당함을 재확인한다. (4) data.pkmn.cc·PokéAPI 응답은 외부 가변 데이터라 이후 바뀔 수 있다.
- **수정 요청**: 없음(제품 코드 수정 불필요). 프로세스 항목만 남음 — (a) 김형균 교차 확인 완료, (b) ADR-016 개정안·ADR-021 팀 합의, (c) 기능 오너·사람 승인자의 최종 승인과 `docs/TASKS.md`/`docs/DECISIONS.md` 상태 갱신(별도 승인된 DOC-TASK로, 이번 QA 중에는 갱신하지 않음, `docs/WORKFLOW.md §8`).
- **사람 승인자**: 기능 오너 성윤우(@yoonwoo2002), 교차 확인 김형균(@semicolon213, ADR-014), 상세 연결 승인 임지섭(@MianShang, 이미 완료).
- **문서 갱신 별도 TASK**: 이 보고서의 PASS를 근거로 TASK-028 상태를 바꾸는 것은 승인된 별도 DOC-TASK에서 수행한다(`docs/TASKS.md`의 "DOC-TASK-028" 패턴 참고). 이번 세션은 문서를 갱신하지 않았다.
