# TASK-025 — 실전 세팅 세대 탭·폼 매핑

## CR-025-KO-NATURE-ITEM — 실전 성격·도구 한국어 표시 (2026-12-02)

- 사용자 승인: 앞서 API 누락 도구 48개 번역을 요청했고, 이번에 `성격이랑 도구 한글로 바꿔줘`라고 지시했다. 기존 기술·특성 번역에 성격·도구를 추가하며 이전 CR의 도구·성격 영문 유지 조건은 이번 변경부터 대체한다. 이전 검증·QA 원문은 당시 범위의 기록으로 보존한다.
- TASK-025 / owner 성윤우(@yoonwoo2002) / 구현 Codex / FR-17·18, DR-03·08, NFR-08 / TC-06·08·09. 기준 develop `587e521`, 기존 C: 작업 폴더 `task025-ko-moves-abilities`에서 연속 작업한다. 중앙 정책의 팀 합의나 TASK 전체 완료를 대신하지 않는다.
- allowed_paths: `src/features/battle-tools/TASK-025.md`, `src/features/battle-tools/components/SmogonSetCard.tsx`, `src/features/battle-tools/model/localizedNames.ts`, `src/features/battle-tools/data/build-smogon-names-ko.mjs`, `src/features/battle-tools/data/smogon-names-ko.json`, 새 보충 번역 근거 `src/features/battle-tools/data/smogon-items-ko-supplement.json`, `tests/integration/battle-tools/SmogonSetCard.test.tsx`, `tests/integration/battle-tools/SmogonSetsSection.test.tsx`, `tests/e2e/battle-tools/smogon.spec.ts`. 같은 기능 소유 테스트의 성격·도구 표시, 선택 후보, 미확인 원문, 원본 불변 회귀 변경 요청을 이 카드에 기록한다.
- restricted_paths: 다른 feature·테스트, shared/app, 공통 scripts·설정·패키지·인덱스, 중앙 정책, 기존 독립 QA 원문. D: 원래 작업 폴더와 사용자의 5175·5176 서버 및 선택은 보존한다. 새 자체·Claude QA 증거는 `.qa/task025-ko-nature-item-20261202/`에 분리한다.
- 데이터: 기존 고정 PokéAPI 공식 커밋의 성격·도구 CSV와 실제 API 응답을 확인해 이름 표를 확장한다. 앞서 작성한 누락 48개 보충 표는 출처·검증 상태를 보존하며 API 이름에 우선하지 않는다. 공식 이름 미확인 provisional 갓스톤은 영문 원문을 유지한다. 새로운 런타임 API·백엔드·패키지는 추가하지 않는다.
- 인수 조건: 성격과 도구의 모든 후보를 한국어로 표시한다. No Item은 도구 없음, Z크리스털은 지닌 도구와 가방 항목의 같은 검증 이름으로 연결하고 로셀열매의 빈 중복 API 항목이 유효 이름을 덮지 않는다. 미확인 값은 원문·lang=en, 한국어는 lang=ko. 세팅명, 원본 응답·정규화·캐시·쿼리 키 및 사용자의 세대·폼·포맷 직접 선택을 보존한다.
- 검증 계획: 표시 회귀 검사, 공식 표의 출처·재생성 재현성 및 4세대 Smogon 데이터 이름 커버리지, lint/typecheck/test/build, 원래 E2E 설정과 실제 PC/320px 화면 확인, Claude 독립 QA. 사람 승인·커밋·푸시·PR·병합·배포는 별도다.

### 성격·도구 한국어 표시 — 자체 검증

- CR-025-KO-NATURE-ITEM 상태 SELF_TESTED, 독립 QA·사람 승인 대기. 변경은 기존 표시 함수/카드와 정적 이름 표 확장, 생성기·보충 이름 근거·같은 기능의 표시 테스트다. 세팅명과 Smogon 원본·정규화·캐시·키·선택 로직은 유지한다.
- 고정 공식 CSV 9개의 URL·SHA-256과 보충 JSON SHA-256을 포함하고 재생성 결과가 바이트 단위로 동일하다. 성격 25개, API 한국어가 있는 도구 2,175/2,223개와 보충 47개를 연결했다. 미확인 provisional God Stone은 영문을 유지한다. 같은 영문에 서로 다른 한국어가 있는 Basement Key/Contest Costume/Nidoran Candy도 원문으로 남기며 출처 메타데이터에 충돌을 기록한다. 이 항목들은 검증한 일반 실전 세팅에 등장하지 않았다.
- 구현 전 표시 회귀는 **3실패·2통과**, 종료 1이다. 첫 생성 시 동일 영문 Basement Key의 서로 다른 한국어와 영문 이름 없는 보충 2항목에서 실패했고, 중복 값 임의 선택을 막는 규칙과 식별자 보충으로 수정했다. 생성 미완료 상태의 관련 검사도 7실패·4통과였으며 통과로 집계하지 않는다. 수정 후 관련 2파일 **11/11**, 전체 60파일 **531/531**, lint/typecheck/build 모두 종료 0이다.
- 최초 전체 E2E는 **83통과·2실패·1flaky**, 종료 1이었다. 원인은 자체 데이터 검사에서 Vite SSR 서버를 생성하면서 NODE_ENV가 미설정→development로 바뀌고 이후 자식 빌드에 전달된 검증 스크립트 문제다(runner-diagnosis.json). 개발용 React가 포함되어 StrictMode 초기 요청이 두 번 발생했다. 제품·테스트·설정은 완화하지 않고 검사 환경을 복구했다. 원래 Playwright 설정과 production 환경의 새 빌드로 전체 E2E를 다시 실행한 결과 **85통과·1flaky·실패 0·SKIPPED 0**, 종료 0이다. 기존 pokedex list-return.spec.ts:17의 상세 진입 직후 scrollY 검사가 최초 실패 후 retry에서 통과한 것이며 해당 영역은 수정하지 않았다. 최초 실패 로그·JSON·trace는 보존한다. 번역·캐시 공유 검사는 정상 production에서 통과하며 320px 검사는 모든 이름 후보/lang, 영문 세팅명, 직접 포맷 선택 및 가로 넘침 없음을 확인한다.
- 실제 gen9·8·7·6 원본 스냅샷을 앱의 정규화/번역 함수로 처리해 등장하는 기술 654종·특성 189종·성격 23종·도구 251종을 모두 연결했다. 원본 SHA-256은 coverage.json에 있으며 미래 데이터의 전수 보장은 아니다. 실제 API 8건(Jolly/Impish/Timid/Modest/Adamant·Rocky Helmet/Loaded Dice/Focus Sash)도 HTTP 200 한국어 이름을 확인했다.
- 실제 5176 한카리아스 9세대 BATTLESTADIUMSINGLES 화면에서 명랑·장난꾸러기, 속임수주사위·기합의띠·울퉁불퉁멧·구애스카프 등을 확인하고 PC/320px 캡처를 직접 시각 검토했다. 새 탭에서 포맷 선택 전 카드가 없음을 확인했으며 320px scrollWidth 305로 넘침이 없었다. 기존 사용자 서버는 유지했고 검증 탭은 PC 크기로 돌렸다.
- 기존 500kB 청크 경고는 유지된다. 정상 production 이름 표 확장으로 main JS는 840.52kB → 921.43kB(gzip 294.00kB)다. 앞선 개발 환경 빌드 1,206.23kB를 최종 빌드로 집계하지 않는다. 실행 중 이름 조회용 네트워크·패키지·백엔드 추가는 없다. 실기기·Safari·배포 origin은 미검증이다.
- 증거: `.qa/task025-ko-nature-item-20261202/`의 before/focused/lint/typecheck/test/build/e2e 로그, production-build/e2e 로그·JSON, 원본 CSV·API 응답, checks.json·vitest.json·e2e.json·coverage.json, 실제 PC/320px 캡처. 기존 기술·특성 Claude QA 보고서 SHA-256이 그대로임을 확인했다. 독립 QA 결과는 별도로 기록하며 TASK 전체·중앙 정책·커밋·푸시·PR·병합·배포 상태는 변경하지 않는다.

### 성격·도구 한국어 표시 — Claude 독립 QA

- CR-025-KO-NATURE-ITEM 상태 **QA_PASS — 변경분 독립 검증 통과, 사람 확인·커밋·PR 단계 대기**. Orca Claude 작업 QA-TASK-025-KO-NATURE-ITEM-20261202(ctx_2febc22a6cef/task_3957100c98c7)가 제품·테스트 9파일 입력 SHA-256을 시작/종료에 직접 대조하고 해당 변경분 PASS, 새 결함 없음을 보고했다. 결과 수신 후 구현자도 입력 9파일·원문 해시·실제 결과 JSON을 대조했다.
- Claude 직접 재실행: lint/typecheck/build 종료 0, 관련 2파일 **11/11**, 전체 60파일 **531/531**, 원래 Playwright 설정의 production CI=1 E2E **86/86·SKIPPED 0·flaky 0·실패 0**, 종료 0이다. 정상 빌드 main JS 921.43kB(gzip 294.00kB), 기존 500kB 경고 유지. 자체 실행의 최초 환경 오류와 기존 스크롤 flaky 기록은 위 자체 결과에 그대로 보존한다.
- 고정 공식 CSV 9개 직접 재조회·SHA-256, 별도 임시 디렉터리의 생성기 바이트 재현성, 실제 성격·도구 API 4건, canonical/중복/모호 이름 규칙, gen9·8·7·6 데이터의 기술654·특성189·성격23·도구251 커버리지를 독립 재현했다.
- 새 production preview 4178에서 실제 한카리아스 9세대 BATTLESTADIUMSINGLES PC/320px을 검증하고 화면을 직접 시각 검토했다. 성격·도구와 기존 기술·특성 한국어/lang=ko, 영문 세팅명/lang=en, 포맷 직접 선택, 가로 넘침 없음·콘솔 오류 0을 확인했다. 자신의 4178 프로세스만 정리했고 사용자 5175·5176 서버는 유지했다.
- 독립 원문: `.qa/task025-ko-nature-item-20261202/claude-qa.md`, SHA-256 `b2370c9bb40bfbb62ef857a63b02d2a6860b7e1b395d2283556d157f380bf228`. 명령별 claude-*.log, claude-vitest/e2e/coverage-recheck/browser-report.json 및 claude-garchomp-pc/320px.png를 보존한다. 기존 기술·특성 QA 원문도 변경 없다. QA 후 이 카드의 결과 기록만 추가했으며 제품·테스트 8파일은 입력과 동일하다.
- 범위 한계: 보충표의 reference/naming-rule/translation 41건은 기존 참고 출처·명명 규칙을 활용하며 공식 게임 내 텍스트의 전수 1차 검증을 뜻하지 않는다. provisional God Stone은 영문 유지. 실기기·Safari·스크린리더·배포 origin·미래 데이터는 미검증이다. 이번 PASS는 한국어 표시 변경분이며 전체 TASK-025 상태·중앙 정책·사람 승인·커밋·푸시·PR·병합·배포를 완료 처리하지 않는다.
- QA 원문 §8에 인용된 중앙 문서의 #57·#59 미병합 표기는 과거 기록이다. 이번 결과 수신 후 GitHub에서 #57 MERGED(55c09d4, 2026-12-02 05:39 UTC), #59 MERGED(587e521, 07:32 UTC)를 다시 확인했다. 현재 기준 HEAD는 #59 병합 커밋이며 #57도 조상이다. 원문을 고치지 않고 이 최신 사실을 덧붙이며 전체 인수 상태와 구분한다.

## CR-025-KO-MOVE-ABILITY — 실전 기술·특성 한국어 표시 (2026-12-02)

- 사용자 승인: `그건 사용자가 선택하게하고 기술 .도구 .특성을 api 에 한국어로 있는지 확인해주` 이후 실제 API 조사·현재 화면 확인을 거쳐 `기술 특성만 한국어로 바꿔줘`. 포맷은 직접 선택을 유지하고 실전 카드의 기술·특성 이름만 한국어로 표시한다. 도구·성격·세팅명은 기존 표기를 유지한다.
- TASK-025 / owner 성윤우(@yoonwoo2002) / 구현 Codex / FR-17·18, DR-03·08, NFR-08 / TC-06·08·09. 기준 develop `587e521`, 별도 C: 작업 폴더 `task025-ko-moves-abilities`. 승인된 사용자 표시 선택을 기록하며 중앙 SRS·ADR의 팀 합의를 대신하지 않는다.
- allowed_paths: `src/features/battle-tools/components/SmogonSetCard.tsx`, `src/features/battle-tools/model/localizedNames.ts`, `src/features/battle-tools/data/{build-smogon-names-ko.mjs,smogon-names-ko.json}`, `tests/integration/battle-tools/SmogonSetCard.test.tsx`, `tests/integration/battle-tools/SmogonSetsSection.test.tsx`, `tests/e2e/battle-tools/smogon.spec.ts`, 이 작업 카드. 테스트 변경 요청은 같은 카드 안에 한정한 한국어 표시·영문 유지·원본 캐시 불변·수동 포맷 선택 회귀다.
- restricted_paths: 다른 feature 및 해당 테스트, shared/app, 공통 scripts·설정·패키지·인덱스, 중앙 정책 문서와 기존 QA 원문. 기존 화면·다른 작업 폴더·PR #62 원문을 보존한다.
- 데이터 근거: PokéAPI 공식 커밋 `de6760be38b60a3024f1d9054330ff265f0dc619`의 기술·특성 이름 CSV 및 실제 상세 응답을 조사했다. 기술 938개·본편 특성 314개에 한국어 이름이 있다. 기존 승인 PokéAPI의 공식 원본을 빌드 시 정적 표로 생성하며 새로운 런타임 API·백엔드·의존성은 추가하지 않는다.
- 인수 조건: 기술·특성 후보를 모두 한국어 이름으로 표시하고, 잠재파워 타입은 기존 공통 타입 라벨을 병기한다. 검증되지 않은 이름은 원문을 유지한다. Smogon 원본 응답·정규화 모델·쿼리 키·캐시·세대/폼/포맷 선택은 유지하며 도구·성격·세팅명은 번역하지 않는다. 표시 언어 `lang`을 맞추고 PC/320px을 확인한다.
- 검증 계획: 현재 영문 표시를 회귀 검사로 재현한 뒤 관련·전체 테스트, lint/typecheck/build, 기존 Smogon/다중 세대 E2E와 실데이터 PC/모바일 화면, Claude 독립 QA. 사람 승인 및 커밋·푸시·새 PR 제출·병합·배포는 이번 구현 지시에서 완료로 간주하지 않는다.


### 기술·특성 한국어 표시 — 자체 검증

- 제품 변경은 `SmogonSetCard.tsx`의 표시값과 새 순수 표시 함수·정적 이름 표·재생성 스크립트다. 원본 세팅 및 정규화·쿼리·캐시는 영어 데이터 그대로 유지한다. 표시된 기술·특성에는 `lang="ko"`, 미확인 원문 및 도구·성격·세팅명에는 기존 `lang="en"`을 적용한다.
- 정적 표는 공식 PokéAPI 원본 기술 938개·본편 특성 314개의 이름/식별자에서 생성했고 CSV 5개의 URL·커밋·SHA-256을 포함한다. 재생성은 바이트 단위 동일함을 확인했다. JSON 약 45.8kB, 빌드 JS 840.52kB(기존 802.98kB 대비 증가), 기존 500kB 청크 경고가 있다. 새 런타임 요청이나 패키지는 없다.
- 수정 전 새 회귀 검사: **2개 실패·1개 통과**, 종료 1로 현재 영문 표시를 재현했다. 수정 후 관련 2파일 **9/9**, 전체 **60파일 529/529**, lint/typecheck/build 모두 종료 0이다.
- 원래 Playwright 설정의 `CI=1 npm.cmd run test:e2e -- --workers=2 --reporter=list,json --output=test-results/task025-ko-20261202` → 종료 0, **86/86 통과·SKIPPED 0·flaky 0**. 신규 320px 검사는 기술·특성 한국어/도구·성격 영문/직접 포맷 선택과 가로 넘침을 확인했다.
- 앞서 실제로 받은 gen9·8·7·6 스냅샷을 앱 정규화 함수와 표시 함수에 통과시켜 기술 표기 654개(타입별 잠재파워 13개 포함)·특성 189개 모두 한국어 이름에 연결됨을 확인했다. 당시 원본 전체 종·일반 포맷 기준이며 미래 데이터의 전수 보장을 뜻하지 않는다.
- 실제 API를 사용하는 새 Orca 화면 `http://127.0.0.1:5176/pokefile/#/pokemon/445`에서 사용자가 선택한 9세대 BATTLESTADIUMSINGLES의 까칠한피부·지진·칼춤 등과 영문 도구·성격을 확인하고 화면을 직접 시각 검토했다. 기존 5175 화면·다른 작업 폴더는 보존했다.
- 증거: `.qa/task025-ko-20261202/`의 before/focused/lint/typecheck/test/build/e2e 로그, vitest.json, e2e.json, coverage.json, checks.json, real-garchomp-ko.png. JSON은 Playwright가 정리하는 test-results 밖에 보존한다. `git diff --check` 통과. 독립 QA·사람 승인은 남으며 전체 TASK 상태·중앙 정책·커밋·푸시·PR은 변경하지 않았다.

### 기술·특성 한국어 표시 — Claude 독립 QA

- Orca Claude 독립 작업 `QA-TASK-025-KO-MOVE-ABILITY-20261202`의 판정은 **CR-025-KO-MOVE-ABILITY 변경분 PASS**다. 입력 매니페스트의 8개 파일 SHA-256을 모두 직접 재계산해 일치를 확인하고 허용 경로·원본 캐시/데이터 보존·번역 범위를 검토했다.
- Claude 직접 실행: lint/typecheck/build 종료 0, 관련 2파일 **9/9**, 전체 60파일 **529/529**, 원래 설정의 `CI=1` 전체 E2E **86/86·SKIPPED 0·flaky 0** 통과. 고정 PokéAPI 원본 재조회·이름 표 재생성의 바이트 동일성과 실제 `지진`·`까칠한피부` API 응답도 독립 확인했다.
- 새 빌드의 별도 preview 4177에서 실제 한카리아스 1280px·320px을 직접 검증하고 화면을 시각 검토했다. 포맷 선택 전 카드 0개, 선택 후 기술·특성 한국어/도구·성격·세팅명 영문, 올바른 `lang`, 가로 넘침·콘솔 오류 0을 확인했다. 사용자의 5175·5176 서버는 유지했다.
- 독립 원문: `.qa/task025-ko-20261202/claude-qa.md`, SHA-256 `3942fad412a05fffa5dde47fba977c93ce86e150e1c245360a1dcd3374473da0`. 명령별 `claude-*.log`, `claude-vitest.json`, `test-results/task025-ko-qa/`의 실제 브라우저 증거를 보존한다. 보고서 원문을 변경하지 않고 이 결과 기록만 추가했으며 제품·테스트 7개 파일은 독립 QA 이후 동일하다.
- 새 결함·수정 요청 없음. 빌드 840.52kB 청크 경고는 고지대로 유지한다. 실기기·Safari·스크린리더·배포 origin 및 모든 원본 항목의 UI 전수 노출은 미검증이다. 이번 PASS는 표시 변경분에 한정하며 TASK-025 전체 인수·정식 정책 확정·사람 승인·커밋·푸시·PR·병합·배포를 완료로 처리하지 않는다.

## PR #59 충돌 해결 — 2026-12-02

- 사용자 승인: `pr 57 병합 하고 pr 59 병합 할려니까 충돌 나 pr 59 충돌 안나게 변경해줘`. 기존 PR #59 갱신을 위한 develop 통합·충돌 해결·검증·커밋·푸시 범위다. PR 병합·배포는 포함하지 않는다.
- TASK-025 / owner 성윤우 / 구현 Codex / FR-17·18, DR-08 / TC-06·09. 기준은 PR #59 `1832be2`와 develop `0b4c2a3`이며 #57의 병합 커밋 `55c09d4`를 포함한다.
- 직접 수정 허용 경로는 이 작업 카드뿐이다. 충돌한 다중 세대 설정 기록과 D-05 inheritance 제외 기록을 모두 보존한다. 양쪽 제품·테스트 및 develop의 정책·QA 문서는 원문 그대로 통합한다.
- 인수 조건: 미해결 충돌·충돌 표시가 없고, develop 대비 PR 변경은 기존 4개 파일에 한정한다. #59의 설정·회귀 테스트와 #57의 inheritance 제외를 보존하고 lint/typecheck/test/build 및 관련 E2E와 Claude 독립 QA를 확인한다.

### 충돌 해결본 검증·Claude 독립 QA

- `npm.cmd ci --no-audit --no-fund` 종료 0. 기존 lockfile 기준으로 C:의 별도 작업 폴더에 설치했으며 패키지·lockfile 변경은 없다.
- 자체 검증: `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd test`(JSON reporter 포함), `npm.cmd run build` 모두 종료 0. 전체 단위·통합 **59파일 526/526 통과**. 원래 Playwright 설정의 `CI=1 npm.cmd run test:e2e -- tests/e2e/battle-tools/smogon.spec.ts tests/e2e/battle-tools/smogon-generations.spec.ts --workers=1 --reporter=list,json`도 종료 0, **7/7 통과·SKIPPED 0·flaky 0**다.
- 파일 보존 검사 및 `git diff --cached --check` 종료 0. develop 대비 변경은 기존 4개 파일이며 설정 2개·세대 회귀 테스트는 원래 #59와 blob이 같다. #57의 `smogon.ts`·`forms.test.ts`와 나머지 파일은 develop과 같다. 양쪽 작업 기록과 공통 이력 원문을 보존했다.
- Claude 독립 작업 `QA-TASK-025-PR59-CONFLICT-20261202` 판정: **이번 충돌 해결 통합 변경분 PASS**. 별도 Claude가 diff·제품/테스트 blob·양쪽 기록 보존을 직접 대조하고 lint/typecheck/build, 관련 **16파일 182/182**, 같은 원래 설정의 Smogon E2E **7/7**을 각각 독립 재실행해 종료 0을 확인했다.
- 로컬 증거: `test-results/pr59-conflict-20261202/`의 integrity.json, checks.json, vitest.json, e2e.json 및 명령별 로그. 독립 보고서 `claude-qa.md` SHA-256: `9d27f7a71eb4cd736718552b76106b5856bc5430b3c46fe1a885b88e643d50e9`. QA 원문은 유지하고 이 결과 기록만 추가했으며 QA 이후 제품·테스트 변경은 없다.
- 기존 jsdom scrollTo 안내·약 803kB 빌드 청크 경고가 있다. 이번에는 전체 E2E 85개·실제 API·수동 UI·배포 origin을 재검증하지 않았다. 앞선 원본 설정 변경의 검증 이력과 이번 관련 E2E 7개 결과를 구분하며, TASK-025 전체 인수·C-01 F-01·사람 승인을 PASS로 바꾸지 않는다.

## CR-025-SMOGON-SCOPE 적용 — 2026-12-01

- 사용자 승인: 남은 작업으로 공통 설정의 9·8·7·6세대 승인·적용을 설명한 뒤 `task025 다중세대 진행해줘`라는 지시를 받았다. 기존 CR-025-SMOGON-SCOPE 두 파일 변경의 실행 승인으로 기록한다. 커밋·푸시·PR 생성·병합·배포 승인은 포함하지 않는다.
- TASK-025 / CR-025-SMOGON-SCOPE, 구현 Codex. 실전 세팅 owner 성윤우, 공통 설정 owner 김형균을 유지한다. 요구사항 FR-17·18, DR-03·08, NFR-02·04·07·08 / 테스트 TC-06·08·09.
- 기준: develop `91a5164`, 작업 브랜치 `feat/TASK-025-enable-generations`. 추적 파일은 clean이며 기존 로컬 수정과 충돌 원본은 별도 stash·백업에 보관돼 있다. 그 변경을 다시 적용하지 않는다.
- allowed_paths: `src/shared/config/scope.json`, `src/shared/config/scope.ts`, `tests/unit/battle-tools/generations.test.ts`, 이 작업 카드. restricted_paths: 다른 공통 파일, 상세·비교·목록·즐겨찾기 feature, 검색 인덱스·생성기, 패키지·lockfile·빌드/CI 설정, SRS·DESIGN·OWNERSHIP·TEST_PLAN 및 기존 독립 QA 원문.
- 테스트 변경 요청: 기존 세대 단위 테스트는 mock 설정만 검사하므로, 실제 공통 설정을 읽었을 때 9·8·7·6세대가 활성화되는 회귀 검사를 같은 파일에 추가한다. 기존 다중 세대 E2E 3건은 설정 변경으로 skip 조건이 해제되는지 원래 설정 그대로 실행한다.
- 인수 조건: `smogon.generations`의 단일 원본은 JSON이며 값은 `[9, 8, 7, 6]`이다. `generation: 6`과 `SMOGON_FORMAT_GEN`의 기존 단일 세대 계약을 유지한다. 실제 앱에서 데이터가 있는 최신 세대를 기본으로 선택하고, 메가는 7·6세대로 제한한다. 부분 실패·재시도 후 사용자 선택·세대 캐시 공유·320px 키보드 이동을 유지한다.
- 검증 계획: 새 회귀 검사의 수정 전 실패 확인, 관련·전체 단위/통합 검사, lint/typecheck/build, 실제 공통 설정의 E2E 3건 및 기존 회귀 검사. 실제 API 데이터·PC/320px 화면 확인 결과는 fixture 검사와 분리한다. 독립 QA·기능 오너 사람 승인 및 정식 TASK 상태 갱신은 별도 조건으로 남긴다.

### 다중 세대 설정 적용·자체 검증 결과

- 제품 변경은 공통 설정 2개 파일이다. JSON에 `generations: [9, 8, 7, 6]`을 추가하고 `Scope.smogon`에 읽기 전용 세대 배열 타입을 선언했다. `generation: 6`, `SMOGON_FORMAT_GEN`, 기존 단일 세대 API는 유지했다. 이미 구현된 세대 탭·선택·메가 제한·캐시·부분 실패 로직을 실제 설정으로 활성화했다.
- 추적 변경은 위 제품 2개, 실제 설정 회귀 테스트 1개, 이 작업 기록의 총 4개다. 포켓몬 범위·검색 인덱스·기술 표·비교·inheritance 필터는 변경하지 않았다.

| 명령·검증 | 결과 |
|---|---|
| 설정 변경 전 `npm.cmd test -- tests/unit/battle-tools/generations.test.ts` | 종료 1, **1개 실패·3개 통과**. 실제 세대가 `[6]`인 문제를 새 회귀 검사로 재현 |
| 설정 변경 후 `npm.cmd test -- tests/unit/shared/scope.test.ts tests/unit/battle-tools tests/integration/battle-tools` | 종료 0, **16파일·182/182 통과** |
| `npm.cmd run lint` | 최종 종료 0, 모듈 경계 통과. 기존 StatFilter 및 다른 작업 사본·QA 유틸 경고가 남음 |
| `npm.cmd run typecheck` | 종료 0 |
| `npm.cmd test -- --reporter=default --reporter=json --outputFile=.qa/task025-enable-generations-20261201/vitest.json` | 종료 0, **59파일·526/526 통과** |
| `npm.cmd run build` | 종료 0, 기존 JS 802.55kB 청크 크기 경고 |
| 실제 공통 설정에서 `CI=1 npm.cmd run test:e2e -- --workers=2 --reporter=list,json` (로그·결과 경로 지정) | 네트워크 허용 환경 종료 0, **85개 통과·0개 SKIPPED·0개 재시도**. 기존에 건너뛰던 다중 세대 3건의 최신 기본 선택·전환·메가 제한·캐시 공유·부분 실패 복구·320px 키보드 검사 포함 |
| `node tests/integration/battle-tools/verify-live-smogon.mjs` | 네트워크 허용 환경 종료 0. 실제 4세대 파일 HTTP 200·CORS `*`, 대표 폼 매핑 15건·361폼 × 4세대 조회·캐시 불변 확인 |
| `node .qa/task025-enable-generations-20261201/verify-browser.mjs` | 종료 0. 실제 API·원래 공통 설정·이번 빌드로 1280/320px × 기본/메가X **4경로 통과**. 기본 9·8·7·6 및 9세대 선택, 메가 7·6 및 7세대 선택, 세대 파일 각 1회 요청, 문서 가로 넘침·페이지 JS 오류 없음 |
| `git diff --check` 및 허용 경로 확인 | 성공 |

- 실패 이력: 최초 lint는 앞선 충돌 정리의 원본 백업 `.ts` 파일까지 검사해 충돌 표시를 발견했다. 그 백업 26개 파일을 원래 SHA-256과 대조한 뒤 `.snapshot` 확장자로 보존하고 manifest에 실제 백업 경로를 추가했다. 제품·lint 설정은 바꾸지 않고 재실행해 통과했다. 최초 실제 API 조회는 샌드박스 네트워크의 `EACCES`로 실패했다. 최초 전체 E2E도 실제 PokéAPI 사례가 실패했고 종료 처리가 지연돼 중단(종료 1)했다. 동일 설정의 네트워크 허용 재실행이 위 85개 전부 통과한 결과다. 실패·중단 실행을 PASS로 세지 않는다.
- 증거: `.qa/task025-enable-generations-20261201/`에 lint/typecheck/test/build 로그, `vitest.json`, `e2e-network.{log,json}`, `live-smogon.log`, `browser-report.json`, 실제 PC·320px 화면 4장 및 원래 실패 로그를 보관했다. 실제 PC 기본·320px 메가 화면과 E2E의 320px 키보드 화면을 직접 시각 검토했다. preview 서버는 각 검증 종료 시 정리했다.
- 상태는 **SELF_TESTED**다. `claude auth status`가 `loggedIn: false`여서 별도 Claude 독립 QA는 미실행이며 사람 승인은 남아 있다. 실제 모바일 기기·Safari·화면 낭독기·배포 origin은 미검증이다. 기존 QA 원문과 정식 TASK 상태는 변경하지 않았고 커밋·푸시·PR 생성·병합·배포는 수행하지 않았다. C-01 F-01 및 별도 PR #57의 반영은 이번 설정 활성화의 완료 여부와 별도로 추적한다.

### Claude 독립 QA 및 PR 제출 — 2026-12-01

- 사용자 후속 지시 `pr 해야 해야지 않아?`에 따라 이 변경의 커밋·푸시·develop 대상 PR 제출을 진행한다. 이어진 `잠시만`, `클로드로 qa 진행 해야지` 요청에 따라 PR 작업을 보류하고 Claude 독립 QA를 먼저 수행했다. 병합·배포는 승인 범위에 포함하지 않는다.
- Orca Claude 독립 작업 `QA-TASK-025-SMOGON-SCOPE-20261201`의 판정은 **CR-025-SMOGON-SCOPE 변경분 PASS**다. 별도 Claude가 4개 파일의 diff와 실제 소비 경로를 읽고 직접 검증했다. 보고서 `.qa/task025-enable-generations-20261201/claude-qa.md`. QA 입력 manifest와 원본 4개 파일의 SHA-256 일치를 확인한 뒤, 이 결과 기록만 추가했다. 제품 2개·회귀 테스트의 QA 이후 변경은 없다.
- Claude 직접 실행: lint/typecheck/build 종료 0, 관련 검사 182/182·전체 단위/통합 526/526, Smogon E2E 7/7(다중 세대 3개 포함, SKIPPED 0), 실제 API 4세대·대표 매핑 15건·361폼 × 4세대 캐시 불변, 실제 PC/320px 기본·메가X 4경로 모두 통과.
- **전체 E2E 제약**: Claude의 전체 실행은 84개 통과·기존 `pokedex/list-return.spec.ts:24` 1개 실패로 종료 1이었다. 해당 스크롤 검사는 격리 재실행 2/2 통과했으며 기존 flaky로 보고됐다. 원래 전체 실행을 85개 PASS로 바꾸지 않는다. 또한 D: 여유 공간 부족(`ENOSPC`)으로 `CI=1` 표준 webServer 재빌드 실행이 실패해, 독립적으로 만든 이번 빌드의 수동 preview에서 검사했다. 구현자의 앞선 원래 설정 `CI=1` 전체 85/85 통과 기록과 이 결과를 구분한다.
- Claude QA 중 제품·테스트·기존 증거는 변경되지 않았다. 다른 작업자의 미추적 TASK-006 QA·완료 근거 문서는 이번 PR에서 제외한다. 로컬 디스크 공간 확보, Safari·실기기·스크린리더·배포 origin 및 기능 오너 사람 승인은 남아 있다. C-01 F-01·별도 PR #57과 TASK-025 전체 인수를 이번 설정 변경의 PASS로 대체하지 않는다.

## D-05 로컬 변경 정리 및 이식 — 2026-11-25

- 담당 성윤우(@yoonwoo2002), 구현 Codex / TASK-025·D-05 / FR-17·18, DR-08 / TC-06.
- 승인 근거: 원래 작업 카드의 D-05 ‘제외 하자’ 결정 및 사용자의 최신 develop과 대조 후 필요한 변경만 정리·검증·커밋·푸시 지시. 기존 소유권은 유지한다.
- 기준 develop: `9a9a629046248c708c6cd401049d46bd556e4eaf`(#45·48·51·54 포함). 별도 작업 트리에서 원래 HEAD `0c61659`의 미커밋 소스 29개와 비교했다. 원래 파일은 로컬 `.qa/reconcile-local-20261125/`에 해시·사본·패치로 보존한다.
- 허용 경로: `model/smogon.ts`, `tests/unit/battle-tools/forms.test.ts`, 이 작업 카드. 다른 제품·테스트·공통 설정·정책 문서·패키지는 변경하지 않는다.
- 인수 조건: 기존 변칙 포맷 9종에 `inheritance`를 추가해 정규화 단계에서 제외한다. OU·AG 등 일반 포맷, 기존 폼 매핑·메가 6/7세대 제한·데이터 계약을 유지한다. 제외 포맷만 남는 경우 기존 부재 안내로 연결한다.
- CR-025-D05-TEST: 기존 혼합 포맷 fixture에 `inheritance`를 추가해 일반 포맷 유지까지 함께 검사한다. 구현 반영 전 실패를 확인하고 관련 테스트·lint/typecheck/test/build를 실행한다.
- 이식 제외: 이미 병합된 D-02·03·04/C-01, 파밀리쥐 상세 표시 예외와 그 테스트, 종족값 필드·기술 표·폼 선택 상자·공유 조회 계약을 과거 상태로 돌리는 차이. 검증 산출물·중첩 저장소도 제출하지 않는다.
- 현재 상태: **SELF_TESTED**. 독립 QA·사람 승인·ADR-016 제외 목록의 별도 문서 합의는 남아 있다. 공통 Smogon 설정은 변경하지 않으며 TASK-025 전체 인수 BLOCKED와 구분한다.

### D-05 이식 검증

| 명령·검사 | 결과 |
|---|---|
| 구현 반영 전 `npm test -- tests/unit/battle-tools/forms.test.ts` | 종료 1, 1개 실패·28개 통과. `inheritance`가 일반 포맷과 함께 남는 것을 재현 |
| `npm run lint` | 종료 0, 경계 검사 통과. 기존 범위 밖 StatFilter React 경고 1개 |
| `npm run typecheck` | 종료 0 |
| `npm test` | 종료 0, 59개 파일 **525/525 통과** |
| `npm run build` | 종료 0, 기존 500kB 청크 경고 |
| `CI=true npx playwright test tests/e2e/battle-tools --workers=2` | 종료 0, **19개 통과·3개 SKIPPED**. 다중 세대 설정 대기 3건은 PASS가 아님 |
| 원본 보존·범위 검사 | 원래 폴더의 추적/미추적 소스 29개 SHA-256 일치. 이식 변경은 제품·단위 테스트·이 기록 3개 파일뿐 |
| 최신 인덱스 보존 | 1,025종·361폼, 1,025종의 종족값 필드 유지. 로컬 사본에는 종족값이 없어 그대로 덮어쓰지 않음 |
| `git diff --check` | 종료 0 |

- E2E의 모든 사례 완료 후 Windows preview 종료가 지연됐다. 명령 경로가 이 작업 트리이고 포트가 4173인 프로세스만 확인·정리한 뒤 Playwright가 요약과 종료 0을 반환했다. 기존 개발 서버 5174는 유지했다. 제품·테스트·공통 설정의 종료 동작을 수정하지 않았다.
- 로그·원본 사본·정합성 결과는 `.qa/reconcile-local-20261125/`의 로컬 산출물이다. 이전 C-01/QA 수치와 이번 이식 실행을 구분하며, 자체 검증을 독립 QA PASS로 바꾸지 않는다. 배포 origin·실기기·새 실데이터 전수 조회는 이번에 수행하지 않았다.

## CR-025-C01-PR48 — 기술 표와 추가 폼 통합 수정 (2026-11-25)

- 사용자 승인: `pr48을 병합할경우 54랑 충돌나서 기존에 변경사항이 바뀌게 되는데 pr48을 변경해서 생기는 오류나 변경사항을 p54에서 수정하자`. 기존 C-01의 공통·상세·비교 승인과 이번 지시에 따라 PR #54에서 #48과의 통합 오류를 수정하고 검증·커밋·푸시·PR 본문 갱신한다. #48 원격 수정·develop/PR 병합·배포는 포함하지 않는다.
- TASK-025 / C-01 및 TASK-015 연결, 구현 Codex. 기존 소유자 임지섭(상세·기술 표), 김형균(공통), 성윤우(실전 세팅)를 유지한다. FR-11~12·17~18·27, DR-03·04·08, NFR-03~04·07 / TC-04·06·09·12.
- 기준: PR #54 `83035a7`에 최신 develop `28fa33a`와 #48 `5dc5046`을 각각 정상 merge했다. 양쪽 코드는 자동 병합됐으며 원래 루트 및 다른 작업 사본은 변경하지 않는다. #48이 develop에 먼저 병합되면 #54의 후속 커밋으로 통합 수정을 검토할 수 있다. 병합으로 가져온 정책·타인 파일은 원문을 유지하며 직접 수정하지 않는다.
- 변경 요청·허용 경로: `src/features/pokemon-detail/hooks/{useDetailQueries.ts,useMoves.ts}`, `src/features/pokemon-detail/components/MovesSection.tsx`, `src/features/pokemon-detail/pages/PokemonDetailPage.tsx`, `tests/integration/shared/additional-form-fixtures.ts`, `tests/integration/pokemon-detail/AdditionalFormMoves.test.tsx`, `tests/e2e/pokemon-detail/additional-forms.spec.ts`, 이 기록. #48 기술 표의 리소스 해석과 C-01의 pokemon-form 해석을 같은 조회 계약으로 연결하기 위해 상세 오너 경로를 이번 승인 범위에 포함한다.
- 인수 조건: 기본 정보와 기술 표가 같은 폼 리소스·쿼리 함수를 공유한다. 35개 추가 폼은 연결된 기본 pokemon의 기술 기록을 사용하고 pokemon-form 타입·이미지를 유지한다. 최초 진입·전환·무효화 재조회·실패 후 재시도에서 `/pokemon/arceus-fire` 같은 404 경로를 요청하지 않으며, 기본 폼 캐시·기술 표·Smogon 연결을 덮어쓰지 않는다. 기존 pokemon 변형 경로와 #48의 내 게임·기술 표 동작을 보존한다.
- 테스트 변경 요청: C-01 fixture에 기술 표 검증용 학습 기록을 추가하고, 기본 정보·기술 표 동시 조회/재조회·실패 복구·폼 전환 및 PC/320px 브라우저 회귀를 추가한다. 테스트 기준·공통 설정·패키지는 변경하지 않는다. #48 자체의 D-015-01-R1·02-R1 및 C-01 QA F-01은 이 통합 문제와 구분하고 원본 FAIL 보고서를 유지한다.

### PR #48 통합 수정·자체 검증 결과

- 원인: `usePokemonForm`과 `usePokemonMoves`가 같은 폼 Query Key에 서로 다른 queryFn을 등록했다. 기본 정보는 C-01 pokemon-form 메타데이터를 사용하지만 기술 표는 `/pokemon/arceus-fire` 등 존재하지 않는 경로를 만들어 최초 조회·무효화 재조회·재시도에서 기본 정보와 기술 표가 함께 실패할 수 있었다.
- 수정: `usePokemonFormQueryOptions`로 원본 응답 조회 계약을 공유하고 각 소비자는 기본 정보/학습 기술의 select만 분리한다. `PokemonDetailPage → MovesSection → usePokemonMoves`에 선택 폼 resource를 전달한다. 일반 pokemon 변형은 기존 리소스를, 추가 폼은 연결된 기본 pokemon의 moves와 폼별 타입·이미지를 사용하며 기본 캐시는 유지한다.
- 직접 수정 파일 8개: 위 허용 경로의 제품 4개, fixture 1개, 신규 통합 검사 1개, 기존 C-01 E2E 1개, 이 기록. 다른 제품·정책·패키지·공통 설정·QA 원문은 직접 수정하지 않았다. 두 merge 커밋에서 가져온 develop/#48 변경은 선행 코드로 구분한다.

| 명령·검증 | 결과 |
|---|---|
| 수정 전 `npm.cmd test -- tests/integration/pokemon-detail/AdditionalFormMoves.test.tsx` (JSON reporter 포함) | 종료 1, 새 5개 검사 모두 실패로 추가 폼 기술 표 조회 오류 재현 |
| 수정 후 관련 상세·기술 표 통합 4파일 실행 | 종료 0, **46/46 통과**. 3종 재조회·기술 표 선행 조회·실패/복구·기본 복귀·기본 pokemon 요청 공유 검증 |
| `npm.cmd run typecheck` | 종료 0 |
| `npm.cmd run lint` | 종료 0, 모듈 경계 통과. 기존 StatFilter 경고 1건 |
| `npm.cmd test` (JSON reporter 포함) | 종료 0, **59파일 523/523 통과**. 기존 jsdom scrollTo 미구현 안내 있음 |
| `npm.cmd run build` | 종료 0, JS 802.51kB 청크 크기 경고 있음 |
| CI=1·원래 설정 상속·이번 빌드 별도 preview로 전체 E2E | 종료 0, **82개 통과·3개 SKIPPED**. 새 실패 후 재시도와 기존 C-01/기술 표/Smogon 회귀 포함. SKIPPED는 공통 다중 세대 설정 대기 3건 |
| `node test-results/pr48-integration/verify-browser.mjs` | 종료 0, 실제 전체 pokemon 응답·기술 데이터·폼 이미지로 1280/320px × 3종 = 6개 경로 통과. 기술머신 행 수 각각 114·50·31, 폼 타입/이미지·새로고침·비교 선택 유지·잘못된 `/pokemon/{추가 폼}` 요청 0·가로 넘침/페이지 JS 오류 없음 |
| `git diff --check` | 종료 0 |

- 실패 이력: 첫 수정 후 통합 검사 1건은 실제 앱과 달리 staleTime=0인 테스트 클라이언트에서 기본 복귀 재요청 2회를 1회로 단정했다. 앱 기본 5분 캐시를 적용하고 강제 무효화 검사는 유지한 뒤 통과했다. 신규 테스트의 Testing Library role 옵션에 없는 exact 3건도 정리 후 typecheck를 재실행했다. 실제 브라우저 첫 시도는 이전 축약 스냅샷에 moves가 없어 대기 실패했고, 전체 pokemon 응답 3개를 새로 받아 보완한 후 위 6건을 통과했다. 실패 실행을 PASS로 기록하지 않는다.
- 증거: 원래 루트 `test-results/task025-c01-pr/pr48-{before,focused,focused-final,all-tests}.json`, 이 작업 사본 `test-results/pr48-integration/{e2e-run.json,e2e.log,browser-report.json,pokemon-with-moves.json,verify-browser.mjs}` 및 실제 화면 스크린샷 6장. PC 실버디·320px 그우린차 화면을 직접 검토했다. fixture 검증과 실제 응답/이미지 검증을 구분한다.
- 한계: 이번 통합 수정은 자체 검증이며 독립 QA PASS가 아니다. 기존 C-01 F-01과 #48 자체의 과거 기술 분류·내 게임 왕복 결함, 다중 세대 설정, 각 오너 사람 인수는 별도다. QA 원문·정식 TASK 상태·배포는 변경하지 않는다.

### PR #48 최신 `0cc50a3` 추가 통합·최종 재검증

- 제출 직전 #48이 `0cc50a3f46c3cf35c614320ea9bb62504f074257`로 갱신돼 통합 수정 `4085252` 후 정상 merge했다(`13ff3cc`). #48의 과거 기술 분류 보완과 내 게임 왕복 선택 초기화 코드를 그대로 유지하며, MovesSection에는 폼 resource 전달 차이만 추가된다. 위 #48 자체의 두 결함 설명은 이전 `5dc5046` 검증 시점의 이력이고 최신 독립 재QA 판정으로 대체하지 않는다.
- 최종 `npm.cmd test`(JSON reporter 포함) → 종료 0, **59파일 525/525 통과**. `npm.cmd run lint` → 종료 0, 기존 StatFilter 경고 1개·경계 통과. `npm.cmd run build`(tsc 포함) → 종료 0, JS 802.53kB·기술 데이터 108.34kB, 기존 청크 크기 경고.
- 최종 전체 E2E → 종료 0, **81개 통과·1개 flaky(재시도 통과)·3개 SKIPPED**. flaky는 기존 `pokedex/list-return.spec.ts:24`의 상세 진입 직후 스크롤 0 단정이며 해당 제품·테스트 코드를 변경하지 않았다. 추가 폼·기술 표·실패 후 재시도 검사는 통과했다. SKIPPED는 다중 세대 설정 대기 3건이다.
- 최종 빌드의 실제 전체 pokemon 응답·폼 이미지로 PC/320px 6개 경로를 재검증해 종료 0. 3종 기술머신 114/50/31행, 폼 타입·이미지·새로고침·비교 선택 유지, 잘못된 추가 폼 pokemon 요청 0, 페이지 JS 오류·문서 가로 넘침 없음 확인. 최신 생성물은 `test-results/pr48-latest/`, 전체 테스트 JSON은 원래 루트 `test-results/task025-c01-pr/pr48-latest-tests.json`이다. 이전 `pr48-integration` 증거도 보존했다.
- 기존 QA 원문 SHA-256은 유지하며 최신 통합 수정의 독립 QA·사람 인수는 남긴다. C-01 비교 오류 F-01·공통 Smogon 설정은 이 변경에서 수정하지 않았다. 원래 루트 추적 변경·미추적 C-01 파일을 보존하고 #54 브랜치만 갱신한다.

## C-01 새 PR 제출 — 2026-11-25

- 사용자 지시: `새로운 pr 작성해서 올려줘`, `폼체인지 작업한거`, `C-01 구현 코드와 QA 결과를 함께 새 PR로 올리기`. C-01 구현·검증·QA 보고서 사본의 커밋·브랜치 푸시·새 PR 생성을 승인한 것으로 처리한다. 병합·배포는 포함하지 않는다.
- 별도 작업 사본 `.worktrees/task025-c01-pr`, 브랜치 `feat/TASK-025-c01-additional-forms`. 기준은 기존 PR #45의 최신 `1642cc2f04335bfab5b11993107c46cb81dff8c1`이며 최신 develop `4df19f1903d964efd935772d65d3a6c86a6703fa`를 포함한다. 원래 루트의 29개 미커밋 변경은 보존한다.
- 제출 범위는 아래 C-01 승인 경로 22개와 사용자 제공 QA 보고서의 원본 사본 `src/features/battle-tools/QA_TASK-025_C01.md` 1개, 총 23개다. 기존 PR #45의 D-02~04 코드·파밀리쥐 표시 예외 제거와 최신 상세·진화·이미지·종족값 인덱스 변경을 유지한다. 루트의 별도 D-02~05 수정은 이번 C-01 커밋에 덮어쓰지 않는다.
- C-01 이식 시 최신 상세의 `toFormDetail(raw, baseId)` 계약을 유지하고 pokemon-form 추가 폼에는 기본 이미지 대체를 사용하지 않는다. 인덱스는 최신 기준의 1,025종·종족값·지방 도감 등 모든 기존 필드를 유지한 채 #493·773·1013에 35폼만 병합했다. 최신 상세의 많은 폼 선택 상자에 맞춰 C-01 단위/통합·E2E의 선택 동작을 버튼에서 select로 조정했다. 제품의 폼 선택 UI 정책은 변경하지 않는다.
- 독립 QA 원본은 사용자가 제공한 `C:\Users\srsra\Downloads\QA_TASK-025_C01.md`다. 제출 사본은 바이트 단위 동일하며 SHA-256은 `b5b0873dfad041bb431534594a8edbad154768f0e1dbc0e12e6a3b9301b3e5f6`이다. **C-01 FAIL(F-01), 전체 TASK-025 FAIL(F-01 수정 후에도 BLOCKED)** 판정을 그대로 보존한다. F-01(비교의 폼 요청 실패/로딩 시 기본 타입 표시)은 이번 제출에서 수정하지 않았다.
- 이 QA는 원래 루트 `0c61659`와 미커밋 변경을 검사한 이력이다. 이번 최신 기준 이식본의 독립 QA PASS를 뜻하지 않는다. 특히 QA 원문의 선행 D-04 표시 동작은 현재 PR #45의 `1642cc2`에서 제거한 예외와 다르다. 아래 자체 재검증과 원본 QA의 461개 테스트·71개 E2E 결과를 구분한다.
- develop 대상 **초안 PR**로 제출한다. PR #45가 선행 의존성이므로 병합 전까지 develop 대비 전체 diff에는 선행 TASK-025 커밋이 함께 보인다. C-01 자체 변경은 `1642cc2..이 브랜치`로 검토하며, #45 병합 후 이 PR의 독립 변경 범위를 다시 확인해야 한다. 공통 계약·상세·비교 오너 확인, F-01 수정 및 독립 재QA, CR-025-SMOGON-SCOPE, 최종 사람 인수는 남긴다.

### 제출본 자체 검증

- `npm.cmd run lint` → 종료 0, 모듈 경계 통과. 기존 StatFilter 경고 1개.
- `npm.cmd run typecheck` → 종료 0.
- `npm.cmd test -- --reporter=default --reporter=json --outputFile=.../vitest-final.json` → 종료 0, 55파일 **481/481 통과**. 기존 jsdom scrollTo 미구현 안내 있음. 최초 실행은 최신 FormTabs의 선택 상자를 버튼으로 찾은 테스트 1건이 실패했고, 테스트 선택 동작을 맞춘 뒤 전체 재실행했다. 최초 실패 결과도 별도 보존했다.
- `npm.cmd run build` → 종료 0, JS 792.36kB 청크 크기 경고 있음.
- CI=1·원래 Playwright 설정 상속·이번 빌드의 자체 관리 preview로 전체 E2E → 종료 0, **72개 통과·1개 flaky(재시도 통과)·3개 SKIPPED**. flaky는 기존 `pokedex/list-return.spec.ts:24`의 상세 진입 직후 스크롤 0 검사였으며, 제품·테스트 코드는 변경하지 않았다. SKIPPED는 CR-025-SMOGON-SCOPE 대기 중인 다중 세대 3건이다. 이를 최초 실행 전부 PASS 또는 다중 세대 PASS로 표현하지 않는다.
- `git diff --check` → 종료 0. QA 보고서 사본의 SHA-256 일치와 원래 루트의 추적 변경·C-01 미추적 파일 보존을 확인했다. 검증 생성물은 원래 루트 `test-results/task025-c01-pr/` 및 이 작업 사본의 `test-results/task025-c01-pr/`에 보존한다.

## C-01 추가 폼 지원 — 2026-11-25

- 사용자 승인: `c-01 추가 폼 진행해줘`, 범위 확인 후 `공통·상세·비교 포함`으로 명시 승인했다. TASK-025 / C-01, 구현 Codex. 기존 소유자: 성윤우(실전 세팅), 김형균(공통·인덱스·비교), 임지섭(상세). 소유권은 재배정하지 않는다.
- 요구사항: FR-10~12·17~18·24~25, DR-04·08 / TC-04·06·08·09·11. 지원 대상: 아르세우스 비노말 17타입, 실버디 비노말 17타입, 그우린차 걸작 1폼 = 35개. 기존 1,025종·326개 pokemon 변형을 유지하며 인덱스 폼은 361개가 된다. Arceus-Unknown은 현재 지원 18타입 밖이므로 이번 범위가 아니다.
- **CR-025-C01-COMMON / PR 설명용 변경 요청 본문**: PokéAPI의 이 35폼은 species.varieties의 별도 pokemon이 아니라 기본 pokemon의 forms가 참조하는 pokemon-form이다. 기존 인덱스는 varieties만 수집하므로 선택·매핑 경로가 없다. 일반 `/pokemon/arceus-fire`, `/pokemon/silvally-fairy`, `/pokemon/sinistcha-masterpiece`는 실측 HTTP 404였다. 인덱스의 선택적 `resource: { kind: 'pokemon-form', name }` 계약을 추가하고 생성 스크립트·상세·비교가 이를 함께 읽도록 한다. 스키마 version 2와 기존 326폼의 리소스 방식은 유지한다. 폼 타입·이미지는 pokemon-form, 종족값·키·몸무게·특성·울음소리는 연결된 기본 pokemon에서 가져오며 서로 다른 종의 응답은 병합하지 않는다. 공통 설정의 Smogon 활성 세대(CR-025)는 이번 변경과 별개다.
- 인수 조건: 35폼을 상세·비교에서 선택·URL 공유·새로고침 가능, 실제 타입·폼 이미지·기본 종족값 표시, 정확한 Smogon 키 연결, 세팅 부재/폼 요청 실패 시 다른 폼으로 임의 대체 금지, 기존 폼·파밀리쥐 동작 유지, 원본 캐시 비변형. 추가 폼 반영 시 기존 인덱스의 다른 종·필드를 보존한다.
- **허용 경로**: `src/shared/models/pokemon.ts`, `src/shared/api/{index.ts,pokemon-forms.ts}`, `scripts/{build-pokedex-index.mjs,lib/pokemon-form-extensions.mjs,lib/pokemon-form-extensions.d.mts}`, `public/data/pokedex-index.json`, `src/features/pokemon-detail/{hooks/useDetailQueries.ts,pages/PokemonDetailPage.tsx}`, `src/features/compare/{api/pokemon.ts,hooks/useCompareStats.ts,pages/ComparePage.tsx}`, `tests/unit/shared/{forms.test.ts,pokemon-form-extensions.test.ts,pokemon-forms.test.ts}`, `tests/unit/battle-tools/{forms.test.ts,additionalForms.test.ts}`, `tests/integration/shared/additional-form-fixtures.ts`, `tests/integration/pokemon-detail/AdditionalForms.test.tsx`, `tests/integration/compare/AdditionalForms.test.tsx`, `tests/e2e/pokemon-detail/additional-forms.spec.ts`, 이 기록. 검증용 생성물은 test-results에 둔다.
- **CR-025-C01-TEST**: 위 신규 회귀 검사·fixture와 기존 인덱스 수량 검사(326 기존 변형 + 35 추가 폼, other 138 + 35)를 이번 승인 범위에서 갱신한다. 외부 API 검증의 varieties 최소 326개 기준은 다른 집합이므로 유지한다. 정책 문서·테스트 계획·패키지/설정·app/라우터·다른 feature 파일은 수정하지 않는다.
- **로컬 E2E 검증 구성**: 이전 Windows 검증의 npm/cmd 서버 종료 지연을 피하기 위해, 이번 빌드의 vite preview를 직접 실행·종료하고 test-results/task025-c01의 임시 구성에서 원래 Playwright 설정을 상속한다. CI=1의 forbidOnly·재시도·브라우저 설정과 테스트 집합을 유지하고, 자체 관리 서버·검증용 포트·분리된 결과 경로만 사용한다. 저장소 Playwright/CI 설정은 바꾸지 않으며 기존 QA 생성물도 삭제하지 않는다.
- 착수 점검: git fetch origin develop 완료. 현재 루트의 선행 D-02~05 미커밋 수정을 유지한다. 두 별도 작업 사본은 점검 시 clean이었고 C-01 대상의 진행 중 변경은 없었다. 최신 develop과의 전체 통합·독립 QA·각 오너 사람 승인·정식 TASK/ADR 문서 갱신·커밋/푸시/병합은 별도 단계다.

### C-01 구현·자체 검증 결과

- 구현: 인덱스에 `pokemon-form` 리소스 계약을 선택적으로 추가하고 아르세우스 17·실버디 17·그우린차 걸작 1폼을 수집했다. 상세·비교는 기본 pokemon 요청·종족값을 공유하면서 선택 폼의 타입·이미지를 사용한다. URL·새로고침·기존 폼 경로를 유지하며 폼 조회 실패를 기본 폼으로 대체하지 않는다. Smogon 기존 정규화 규칙으로 35폼의 정확한 키를 연결했다.
- 변경 파일은 위 승인 경로의 **22개**다. 제품·생성기·데이터 12개: `src/shared/models/pokemon.ts`, `src/shared/api/{index.ts,pokemon-forms.ts}`, `scripts/{build-pokedex-index.mjs,lib/pokemon-form-extensions.mjs,lib/pokemon-form-extensions.d.mts}`, `public/data/pokedex-index.json`, `src/features/pokemon-detail/{hooks/useDetailQueries.ts,pages/PokemonDetailPage.tsx}`, `src/features/compare/{api/pokemon.ts,hooks/useCompareStats.ts,pages/ComparePage.tsx}`. 테스트·fixture 9개: `tests/unit/shared/{forms.test.ts,pokemon-form-extensions.test.ts,pokemon-forms.test.ts}`, `tests/unit/battle-tools/{forms.test.ts,additionalForms.test.ts}`, `tests/integration/shared/additional-form-fixtures.ts`, `tests/integration/pokemon-detail/AdditionalForms.test.tsx`, `tests/integration/compare/AdditionalForms.test.tsx`, `tests/e2e/pokemon-detail/additional-forms.spec.ts`. 나머지 1개는 이 기록이다. 앞선 D-02~05 수정도 유지했다.

| 명령·검증 | 결과 |
|---|---|
| `npm.cmd run build:index -- --extend-forms` | 종료 0, 1,025종·361폼. 기존 인덱스와 대조해 #493·773·1013의 forms와 generatedAt만 변경 확인 |
| `npm.cmd test` | 종료 0, 전체 55파일·461/461 통과. 기존 jsdom scrollTo 미구현 안내 있음 |
| `npm.cmd test -- tests/unit/shared/pokemon-form-extensions.test.ts tests/unit/shared/pokemon-forms.test.ts tests/unit/shared/forms.test.ts tests/unit/battle-tools/additionalForms.test.ts tests/unit/battle-tools/forms.test.ts tests/integration/pokemon-detail/AdditionalForms.test.tsx tests/integration/compare/AdditionalForms.test.tsx` | 최종 fixture의 Node 런타임 의존성 제거 후 종료 0, 7파일·105/105 통과 |
| `npm.cmd run typecheck` | 최종 재검증 종료 0 |
| `npm.cmd run lint` | 최종 재검증 종료 0, 모듈 경계 통과. 기존 QA·다른 작업 사본의 StatFilter 경고 4개 |
| `npm.cmd run build` | 종료 0, JS 752.95kB 청크 크기 경고 있음 |
| 실제 PokéAPI·Smogon 대조용 `node --input-type=module` 인라인 검증 | 종료 0, 35개 폼 응답·35개 PNG HTTP 200, 35폼 × 4세대 = 140개 조회·캐시 불변 확인 |
| CI=1·원래 설정 상속·이번 빌드의 별도 preview 서버로 전체 Playwright 실행 | 네트워크 허용 환경 재실행 종료 0, **71개 통과·3개 SKIPPED**. C-01 신규 4개 포함. 3개는 CR-025-SMOGON-SCOPE 대기 중인 다중 세대 검사이며 PASS로 세지 않음 |
| `node test-results/task025-c01/verify-browser.mjs` | 종료 0, 실제 폼 응답·이미지·Smogon 원본을 사용한 1280px·320px × 3종 = 6개 상세→비교 경로 통과. 타입·이미지·표·URL·폼 선택·가로 넘침 없음·페이지 JS 오류 없음 확인 |
| `git diff --check` | 종료 0 |
| `claude auth status` | 종료 1, `loggedIn: false`. 독립 QA 미실행 |

- 실제 세팅 보유 폼 수는 gen9 18/35·gen8 22/35·gen7 34/35·gen6 17/35였다(2026-11-25 원본 기준). 나머지는 부재로 처리하며 다른 폼으로 대체하지 않는다. 브라우저 확인에서는 **검증 브라우저에만** [9,8,7,6]을 주입해 아르세우스 불꽃·그우린차 걸작의 gen9, 실버디 페어리의 gen8 화면을 확인했다. 저장소의 실제 공통 설정은 여전히 gen6이므로 다중 세대 실제 설정의 인수 PASS를 뜻하지 않는다.
- 검증 산출물: `test-results/task025-c01/{live-report.json,live-fixtures.json,browser-report.json,verify-browser.mjs,e2e-network-run.json,e2e-network.log}` 및 PC·320px 상세/비교 스크린샷 12장. 대표 PC 아르세우스 상세·320px 실버디 상세·320px 그우린차 비교 화면도 직접 시각 검토했다. 관리 preview는 종료했고 기존 개발 서버 `http://127.0.0.1:5173/pokefile/` HTTP 200을 확인했다.
- 실패 이력: 최초 typecheck는 새 JS 생성기 선언 누락·E2E Buffer 타입 때문에 실패해 선언을 추가하고 SVG 문자열 fixture로 수정했다. 비교 통합 검사의 이미지 role 선택자 2건도 실제 빈 alt 이미지에 맞게 수정했다. 최초 E2E 로더는 fixture가 앱의 JSON 설정을 런타임 import해 실패했으며 fixture를 독립 데이터로 바꾼 뒤 재검증했다. 전체 E2E 첫 실행의 외부 PokéAPI 요청은 trace에서 status -1로 확인됐고 9건 실패했다. 네트워크 허용 환경에서 원래 테스트 집합을 그대로 재실행해 위 71/3 결과를 확보했다. 수동 브라우저 검증의 링크 선택자·정상 포맷 선택 안내를 로딩으로 오인한 대기 조건도 검증 스크립트에서 정정했다. 실패 실행을 PASS로 기록하지 않는다.
- 미검증: 1,025종 전체 인덱스의 원본 재생성은 실행하지 않았다(추가 폼 수집·보존 갱신 모드와 생성기 테스트는 통과). 최신 develop 전체 통합·배포 origin·다른 브라우저/스크린리더·Claude/다른 팀원의 독립 QA·공통/상세/비교 오너 사람 승인은 남아 있다. **구현·자체 검증 상태이며 QA_PASS/DONE이 아니다.** 정책 문서·공통 Smogon 설정·패키지/설정·다른 작업 사본은 수정하지 않았고 커밋·푸시·PR 갱신·병합·배포도 하지 않았다.


## 커밋·푸시·초안 PR 제출 준비 — 2026-11-18

- 사용자 지시 `rp 푸시`를 PR 생성 및 브랜치 푸시 요청으로 해석해 현재 검증한 18개 파일을 커밋·푸시하고 develop 대상 초안 PR로 제출한다. 기존 커밋·푸시 미실행 기록은 이전 단계의 이력이며 이번 지시로 제출 작업이 승인됐다. 병합·배포·정식 TASK 상태 변경은 포함하지 않는다.
- 검증 기준은 `bf6c129`다. 제출 전 fetch에서 최신 origin/develop `65bb03f`가 9커밋 앞섰으며, 추가 변경 경로는 이번 18개와 겹치지 않는다. 검증 대상 제품·테스트 코드를 유지해 제출하고 최신 develop과의 통합은 PR CI에서 별도로 확인한다.
- PR에 D-01 독립 QA PASS, 담당 코드 조건부 PASS, 전체 TASK-025 BLOCKED, CR-025-SMOGON-SCOPE 승인 대기, D-02~D-05·C-01·C-02 오너 판단 대기 및 다중 세대 E2E 3개 SKIPPED를 명시한다. 공통 설정은 수정하지 않는다.

## 독립 QA 재검증 결과 반영 — 2026-11-18

- 사용자가 Claude Cowork의 재검증 결과와 현재 18개 파일 재스테이징·대상 밖 280개 파일의 기준 커밋 blob 비교 지시를 전달했다.
- 원문: `test-results/task025-independent-qa-recheck/QA_TASK-025_recheck.md`. 재검증은 Linux 사본에서 수행됐으며 Windows 직접 실행 기록이 아니다. 보고서·로그·QA 스크립트는 D:에 있고 스크린샷·브라우저 산출물은 세션 종료 시 사라지는 클라우드 임시 저장소에만 있다는 보고를 받았다. 보유하지 않은 이미지·산출물을 저장소에 보존했다고 표현하지 않는다.
- **D-01: 독립 QA PASS(수정 확인)**. 네크로즈마 2종·오거폰 가면 3종의 실데이터 포맷·세팅 일치, 기본·형제 폼 혼입 없음, 다중 세대 mock UI를 검증했다. 담당 코드 판정은 **조건부 PASS**이며 최종 PASS가 아니다.
- **TASK-025 전체 인수: BLOCKED(QA PASS 아님)**. CR-025-SMOGON-SCOPE 승인 대기로 실제 앱은 6세대만 활성이고 다중 세대 E2E 3건·실제 다중 탭 화면·320px 시각 확인은 미검증이다. 공통 설정은 수정하지 않았다.
- 독립 실행 결과: lint/typecheck/build 종료 0, 전체 48개 파일·382개 테스트 및 관련 13개 파일·112개 테스트 통과. 지정 API 검증은 QA 네트워크 차단으로 BLOCKED, 지정 E2E는 설치 브라우저 버전 불일치로 시작 불가. 설치된 Chromium을 지정한 별도 실행은 기존 4개 통과·다중 세대 3개 SKIPPED였다. 실제 API에 성공한 아래 Windows 구현자 기록과 독립 QA의 차단 결과를 구분한다.
- **남은 판단**: D-02~D-05는 기능 오너 결정 대기, D-06은 Trivial 유지. 새 결함 없음. C-01(Arceus·Silvally 타입 폼 및 Sinistcha-Masterpiece의 범위)·C-02(Zygarde Power Construct 매핑)는 사양 확인 사항으로 남긴다. 승인된 요구사항·ADR·공통 모델은 변경하지 않는다.
- 재검증 당시 제출된 18개 중 이번에는 이 작업 기록만 갱신한다. 제품·테스트·원본 FAIL 보고서·재검증 원문·이전 검증 manifest는 변경하지 않는다. 새 파일을 스테이징하지 않고 기존 18개를 유지한다.
- 직접 Git 검증 및 파일 목록은 `test-results/task025-post-recheck/`에 별도로 기록한다. 정식 TASK 상태·커밋·푸시·PR·병합·배포는 변경하지 않는다.

## 독립 QA FAIL 후 D-01 보완 — 2026-11-18

- 사용자가 독립 QA 보고서와 `17 target files plus the docs` 스테이징 지시를 전달했다. 같은 TASK-025 허용 경로 안에서 D-01 수정·반례 테스트·Windows 재검증을 수행하고 대상 파일과 QA 문서를 스테이징한다. 커밋·푸시·병합·배포 승인은 포함하지 않는다.
- Claude Cowork 독립 QA는 수정 전 17개 파일에 대해 **담당 코드 FAIL / 전체 인수 FAIL + 일부 BLOCKED**로 판정했다. 원본 `test-results/task025-independent-qa/QA_TASK-025.md`를 수정하지 않고 `QA_TASK-025_independent.md`에 제출용 사본을 보존했다. 두 보고서 SHA-256: `18a55362365f7269edb0824a94dc2832cf4a0926d561a56c94979f7334a747f4`.
- **D-01 보완**: 네크로즈마 dusk→Dusk-Mane·dawn→Dawn-Wings, 오거폰 가면 3종→Wellspring·Hearthflame·Cornerstone의 검증된 이름 5개를 추가했다. 대상은 `model/smogon.ts`의 매핑표뿐이며 다른 폼으로 대체하는 동작은 추가하지 않았다.
- 반례 테스트를 먼저 추가해 6건 실패를 재현했다. 수정 후 5종 매핑·인덱스의 실제 5종 선택·기본/형제 폼 혼입 방지를 검증했다. 인덱스 전체 326개 폼 × 4세대에서 세팅 부재 시 기본·알 수 없는 폼으로 대체하지 않는 검사를 추가했다. 통합 테스트에는 실제 ID와 폼을 전달하는 UI 회귀 5건을 추가했다. 신규 자동 테스트는 총 12건이다.
- 실데이터 검증은 기존 7건에 D-01의 실제 세대별 세팅 8건을 더해 총 15건으로 늘렸다. 전체 326개 폼 × 4세대 조회 후 캐시 불변도 검사한다. 이는 모든 폼의 의미적 매핑을 완전히 검수했다는 뜻은 아니다.
- **D-02~D-05는 오너 판단 대기**: 늦은 최신 세대 도착 시 포맷 선택 유지 정책, 8세대 National Dex AG 레쿠쟈 해석, Maushold 가족 폼, inheritance 제외 여부를 임의로 확정하지 않았다. D-06의 경미 사항도 이번 D-01 보완에서 수정하지 않았다.
- **CR-025-SMOGON-SCOPE는 여전히 승인 대기**이며 공통 설정은 수정하지 않았다. 실제 앱은 6세대만 활성화한다. 독립 QA 원본의 FAIL을 자체 검증 결과로 PASS로 바꾸지 않는다. 수정분의 독립 QA 재검증·전체 인수·사람 승인은 남아 있다.

### Windows 재검증 결과

| 명령 | 결과 |
|---|---|
| `npm.cmd test -- tests/unit/battle-tools/forms.test.ts` (수정 전 반례) | 종료 1, 6개 실패·18개 통과로 D-01 재현 |
| `npm.cmd test -- tests/unit/battle-tools tests/integration/battle-tools` (수정 후) | 종료 0, 13개 파일·112개 통과 |
| `npm.cmd run lint` | 종료 0, oxlint·모듈 경계 통과 |
| `npm.cmd run typecheck` | 종료 0 |
| `npm.cmd test` | 종료 0, 전체 48개 파일·382개 통과. 기존 jsdom scrollTo 안내 발생 |
| `npm.cmd run build` | 종료 0, 751.32KB 청크 크기 경고 있음 |
| `node tests/integration/battle-tools/verify-live-smogon.mjs` | 종료 0, 4개 세대 정규화·실제 폼 매핑 15건·326개 폼 × 4세대 조회·캐시 불변 |
| `CI=1`로 기존 관련 E2E 명령 실행, output=`test-results/task025-followup/e2e` | 종료 0, 4개 통과·다중 세대 3개 SKIPPED. 새 빌드 및 서버 재사용 금지. 전체 E2E·다중 세대 E2E PASS가 아님 |
| `git diff --check` | 종료 0 |

- 재실행 로그: `test-results/task025-followup/logs/`. 실데이터 4개 파일의 SHA-256은 독립 QA가 보존한 스냅샷과 모두 일치했다. QA에서 차단됐던 API의 Windows 자체 재실행 성공이며, Claude가 직접 재검증했다고 표현하지 않는다.
- 작업 사본: D:의 여유 공간 0으로 기준 커밋 내보내기가 실패해 이번 작업의 미완성 `base.tar` 1개만 제거했다. C:의 임시 폴더에 기준 커밋 `bf6c129518738f22ecd86d765130d808aa3cf005`를 내보내고 현재 PC의 대상 파일을 덮어쓴다. 실제 경로·정합성 결과와 파일별 해시는 `test-results/task025-followup/verification.json`·`overlay-manifest.json`에 기록한다. 원본 QA 39개 파일의 보존 해시도 확인한다.
- 제출 범위는 기존 17개 파일 + 독립 QA 보고서 사본 1개 = **18개**다. 정책 문서·공통 설정·다른 작업 폴더와 QA 원본 39개 파일은 스테이징 대상에 포함하지 않는다.

## 기존 작업 카드·초기 구현 기록

- 사용자 승인: `25 진행해줘` (2026-11-18).
- 담당: 성윤우 / 구현: Codex / 기준: develop `bf6c129`.
- 요구사항: FR-17·18, DR-08, NFR-01~04·07~08 / ADR-016.
- 검증: TC-06·08·09, 관련 단위·통합·E2E, lint/typecheck/test/build.
- 허용 경로: `src/features/battle-tools/**`, `tests/unit/battle-tools/**`, `tests/integration/battle-tools/**`, `tests/e2e/battle-tools/**`.
- 금지 경로: 다른 feature, app, shared, scripts, 정책 문서, 패키지·설정. 아래 공통 변경 요청은 별도 승인 후에만 적용한다.
- 독립 QA: Claude 또는 다른 팀원 / 최종 사람 승인: 기능 오너. 자체 검증만으로 QA PASS·DONE 처리하지 않는다.

## 인수 조건

1. 세팅이 있는 9·8·7·6세대 탭만 최신순으로 표시하고, 최초 조회 및 종·폼 변경 시 가장 최신 세대를 연다.
2. 세대별 요청·캐시를 분리하며 재방문·폼 변경 시 같은 세대 파일을 공유한다. 일부 세대 실패는 부재와 구분하고 재시도할 수 있다.
3. 리전폼·기타 폼은 검증한 Smogon 이름으로 정확히 연결한다. 미지원·최신 메가의 세팅이 없으면 다른 폼으로 대체하지 않는다. 메가 세팅은 ADR-016의 6·7세대 범위에서만 제공한다.
4. 메가레쿠쟈는 anythinggoes 중 Dragon Ascent 기술이 있는 세팅만 표시하고, 기본 레쿠쟈와 분리한다.
5. ADR-016의 변칙 포맷 9종을 제외한다. 기본 대전 포맷·번역 정책(OQ-19)은 기존 사용자 선택 방식을 유지한다.
6. 한국어 상태 안내·키보드·모바일·기존 공개 컴포넌트 연결을 유지한다.

## CR-025-TEST — 관련 테스트

사용자 승인 TASK-025의 위 테스트 경로 안에서 세대 선택·캐시·부분 실패·폼 매핑 회귀를 검증한다. 다른 담당 테스트와 공통 테스트 기준은 변경하지 않는다.

## CR-025-SMOGON-SCOPE — 공통 설정 변경 요청 (승인 대기)

- 이유: TASK-013의 지원 범위 단일 원본 규칙을 지키면서 여러 Smogon 세대를 지원해야 한다.
- 대상: `src/shared/config/scope.json`, `src/shared/config/scope.ts` 두 파일.
- 변경안: JSON의 `smogon`에 `"generations": [9, 8, 7, 6]`을 추가하고 Scope의 smogon 타입에 `generations: readonly number[]`을 추가한다.
- 기존 `generation: 6`과 `SMOGON_FORMAT_GEN`은 유지해 기존 소비자와 테스트의 호환성을 보존한다. 새 기능만 generations를 읽는다.
- 영향: battle-tools의 새 세대별 요청·탭. 검색 인덱스·포켓몬 범위·게임 버전·기존 공개 API에는 변경 없음.
- 공통 책임자: 김형균. 적용 전 명시적 범위 승인 필요(OWNERSHIP §3·4, WORKFLOW §3·7).

## 실행 기록

- 브랜치: `feat/TASK-025-smogon-generations`. 시작 시 `git pull --ff-only origin develop` 성공(이미 최신).
- 다중 세대 API·Query Key·캐시 공유, 지원 데이터가 있는 세대 탭·최신 기본 선택·키보드 이동, 부분 실패·개별 재시도, 리전폼 이름 차이·최신 메가 정확 일치·메가레쿠쟈 분리·변칙 포맷 제외를 구현했다.
- **공통 설정 요청은 승인 대기이며 두 공통 파일은 수정하지 않았다. 실제 앱의 활성 세대는 여전히 6세대다.** 새 기능은 다중 세대 설정과 기존 단일 세대 설정을 모두 읽는다. 단위·통합 검증에서는 공통 설정 mock으로 9·8·7·6세대를 검증했다.
- 변경 파일(17개):
  - 기능·기록 8개: `api/queryKeys.ts`, `api/smogon.ts`, `hooks/useSmogonSets.ts`, `model/smogon.ts`, `model/generations.ts`, `components/SmogonSetsSection.tsx`, `components/SmogonSetsSection.css`, 이 기록.
  - 단위 3개: `tests/unit/battle-tools/{megaSets,forms,generations}.test.ts`.
  - 통합 4개: `tests/integration/battle-tools/fixtures.ts`, `SmogonSetsSection.test.tsx`, `SmogonGenerations.test.tsx`, `verify-live-smogon.mjs`.
  - E2E 2개: `tests/e2e/battle-tools/{smogon,smogon-generations}.spec.ts`.

| 명령 | 결과 |
|---|---|
| `npm.cmd ci --no-audit --no-fund` | 성공, 기존 lockfile 기준 의존성 복구(156개). 패키지·lockfile 변경 없음 |
| `npm.cmd run lint` | 성공, oxlint·모듈 경계 검사 통과 |
| `npm.cmd run typecheck` | 성공 |
| `npm.cmd test -- tests/unit/battle-tools tests/integration/battle-tools` | 성공, 13개 파일·100개 테스트 통과 |
| `npm.cmd test` | 성공, 전체 48개 파일·370개 테스트 통과. 기존 jsdom scrollTo 미구현 안내 발생 |
| `npm.cmd run build` | 성공, 751KB 청크의 500KB 초과 경고 있음 |
| `node tests/integration/battle-tools/verify-live-smogon.mjs` | 성공, 실제 API 4개 세대 파일 정규화·대표 폼 매핑 7건 |
| `npm.cmd run test:e2e -- tests/e2e/battle-tools/smogon.spec.ts tests/e2e/battle-tools/smogon-generations.spec.ts --workers=1 --reporter=list --output=test-results/task025-e2e-recheck` | 종료 0, 기존 4개 통과·새 다중 세대 3개 건너뜀(공통 설정 승인 대기). 전체 E2E 통과 또는 다중 세대 E2E PASS가 아님 |
| `git diff --check` | 성공 |

초기 typecheck는 누락된 Playwright/user-event 의존성으로 실패했고 기존 lockfile 기준 npm ci 후 통과했다. 초기 폼 테스트는 최신 메가 이름 별칭 미적용 1건이 실패했고 정확한 별칭을 적용한 뒤 관련·전체 테스트가 통과했다. 첫 E2E 시도는 JSON import 속성 누락으로 실패했으며 import를 수정했다. 다음 샌드박스 실행은 종료가 지연되어 중단했으므로 PASS로 세지 않는다. 샌드박스 밖 재실행에서 위 종료 0의 결과를 확보했다. API 검증의 최초 네트워크 차단도 별도 권한 실행 후 해소했다.

### 실제 API 근거 (2026-11-18)

- 출처·스키마: [pkmn/smogon](https://github.com/pkmn/smogon), 기존 승인 출처 `https://data.pkmn.cc/sets/gen{N}.json`의 응답을 새 코드로 직접 정규화했다.
- 최종 응답은 `https://pkmn.github.io/smogon/data/sets/gen{N}.json`, 4개 모두 HTTP 200·CORS `*`. 키 수는 gen9 656 / gen8 624 / gen7 830 / gen6 728이다. 배포 origin 브라우저의 CORS 검증은 별도다.
- 실제 세팅을 확인한 폼: gen9 알로라 라이츄·팔데아 켄타로스 블레이즈종·암컷 에써르, gen8 가라르 불비달마, gen7 메가리자몽X·메가레쿠쟈, gen6 메가리자몽Y.
- 이름 예외는 [Pokémon Showdown data/pokedex.ts](https://github.com/smogon/pokemon-showdown/blob/master/data/pokedex.ts)의 정식 키와 대조했다. 새 메가의 특정 세대 세팅 존재를 보장하지 않는다. 데이터가 없으면 부재로 처리한다.

### 남은 검증·승인

1. CR-025-SMOGON-SCOPE의 두 파일 변경 승인·적용 후 다중 세대 E2E 3건과 필요한 회귀 검증.
2. 다중 세대 실제 화면의 PC·320px 모바일 시각 확인, 실제 스크린리더·다른 브라우저·배포 origin은 미검증.
3. Claude/다른 팀원의 독립 QA, 기능 오너 사람 승인. 정식 TASK 상태·정책 문서는 변경하지 않았다.
4. 커밋·푸시·PR·병합·배포는 수행하지 않았다. 기존 다른 작업 폴더·미커밋 파일은 유지했다.
