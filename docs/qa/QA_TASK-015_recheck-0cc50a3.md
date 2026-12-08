# TASK-015 수정본 독립 재QA — 0cc50a3

- QA 작업 ID: QA-TASK-015-R3-20261201.
- 기능 담당: 임지섭(MianShang) / 교차 확인 담당: 성윤우(yoonwoo2002).
- 구현 도구: Claude Code / 독립 재검증: Codex.
- 승인 근거: 사용자의 TASK-015 수정본 재QA 진행 지시.
- 문서 게시 작업: DOC-QA-TASK-015-R3 / 담당 성윤우. 사용자 지시로 `docs/qa/QA_TASK-015_recheck-0cc50a3.md`, 기존 `docs/qa/QA_TASK-015_PR-48.md`의 최신 결과 링크, `docs/qa/evidence/TASK-015-0cc50a3/**`만 반영한다. 인수 조건은 대상 SHA·PASS 근거·실패 이력·미검증 항목 보존과 증거 링크 확인이다. 제품·기존 테스트·공통 설정·중앙 TASK는 변경하지 않는다.
- 대상: PR #48 수정 커밋 **0cc50a3f46c3cf35c614320ea9bb62504f074257**의 정확한 사본.
- 인수 조건: D-015-01-R1(물수리검 분류), D-015-02-R1(내 게임 왕복)의 수정 확인 및 기존 D-015-01·03 회귀, 관련 자동 검증.
- 요구사항: FR-26·27 / TC-12, 관련 TC-08·09 / ADR-020·OQ-23은 제안·팀 확인 대기 상태를 유지한다.
- 환경·일자: Windows, Node v24.19.0, npm 11.17.0, Chromium, 실제 PokéAPI/Showdown 원문, 2026-12-01.
- **판정: PASS — 지정 수정 커밋의 재QA 범위.** 사람 승인·TASK-015 전체 인수·DONE 판정은 아니다.

## 결함별 결과

| 항목 | 재검증 결과 | 판정 |
|---|---|---|
| D-015-01-R1: 물수리검 분류 | 실제 개굴닌자 X·Y의 Lv.36·Lv.75 행이 물리. ORAS도 물리, 썬·문 및 SV는 특수. 다시 X·Y로 돌아가면 물리. Showdown gen6 원문의 Physical과 모델·실제 화면을 대조 | 해결 |
| D-015-02-R1: 내 게임 왕복 | 레드 → 기술 표에서 SV 수동 선택 → 내 게임 실드 → 레드. 헤더·URL·안내·표가 각 단계에 맞게 전환. 실드→레드를 한 번 더 반복해도 정상, 새로고침 후에도 레드·블루 유지 | 해결 |
| 선택 해제·재선택 | 레드에서 SV 수동 선택 → 내 게임 해제 시 실제 최신 목록의 LEGENDS Z-A → 레드 재선택 시 레드·블루. 같은 판에 속하는 레드→블루 전환도 SV 선택을 되살리지 않음 | PASS |
| D-015-01 최초 사례 | 레드·블루 화염방사 행은 위력 95. 모델에서 X·Y부터 90. 하이드로펌프 120→110, 물기 노말→악, 번개펀치 3세대 특수→4세대 물리, 저주 4세대까지 ???→5세대 고스트도 확인 | PASS(표본) |
| D-015-03 기록 위치 | 정확한 수정 커밋에서 OQ-18은 OPEN, ADR-020 기술 표 제안은 OQ-23에 유지됨. 승인 상태를 변경하지 않음 | PASS |
| 모바일·테마 | 320·390px × 라이트/다크에서 X·Y 물수리검 물리 표시, 문서 폭=뷰포트 폭. 표 내부는 overflow-x:auto, 320px에서 client 254/scroll 383, 390px에서 client 324/scroll 383 | PASS(에뮬레이션) |

[관측 JSON](evidence/TASK-015-0cc50a3/results.json), [실행 스크립트](evidence/TASK-015-0cc50a3/scripts/recheck.mjs), [화면 캡처](evidence/TASK-015-0cc50a3/screenshots/).
실제 UI는 응답 필드를 바꾸지 않은 PokéAPI로 확인했다. 모델의 세대 경계 검사에서는 변환 함수를 단독 호출하기 위한 최소 learnset을 구성했다. 그 합성 learnset과 실제 게임의 기술 습득 가능 범위는 구분한다.

## 실행 결과

| 명령 | 결과 | 로그 |
|---|---|---|
| npm.cmd run lint | 종료 0, 모듈 경계 통과. 기존 StatFilter.tsx:16 경고 1건 | [lint](evidence/TASK-015-0cc50a3/logs/lint.log) |
| npm.cmd run typecheck | 종료 0 | [typecheck](evidence/TASK-015-0cc50a3/logs/typecheck.log) |
| npm.cmd test | 종료 0, **49파일·400/400** | [vitest](evidence/TASK-015-0cc50a3/logs/vitest.log) |
| npm.cmd run build | **환경 실패**, 종료 1. D: node_modules/.vite-temp에 설정 번들을 쓸 공간이 없어 ENOSPC | [최초 build](evidence/TASK-015-0cc50a3/logs/build.log) |
| npm.cmd run build -- --configLoader runner | 종료 0. 동일 커밋·설정의 tsc 및 Vite 빌드 통과. 기존 청크 크기 경고 | [재실행 build](evidence/TASK-015-0cc50a3/logs/build-runner.log) |
| CI=1 npm.cmd run test:e2e -- --config=e2e.qa.config.ts --workers=4 | 종료 0, **72/72 통과**, 26.6초. 건너뜀·flaky 없음 | [Playwright](evidence/TASK-015-0cc50a3/logs/playwright.log) |
| node recheck.mjs | 종료 0, 추가 독립 검사 **11/11** | [추가 QA](evidence/TASK-015-0cc50a3/logs/recheck.log), [JSON](evidence/TASK-015-0cc50a3/results.json) |

모든 자동 검증은 이번에 정확한 0cc50a3 사본에서 새로 실행했다. 최신 develop의 525개 테스트나 #59의 526개 테스트 결과와 섞지 않았다. 이 커밋의 전체 E2E는 72개이며 이후 추가된 테스트를 건너뛴 결과가 아니다.

공간 부족을 피하기 위해 Vite 설정 로더만 runner로 바꿨다. 원래 React 플러그인을 포함한 프로젝트 설정은 로드했고 제품 파일은 수정하지 않았다. E2E는 임시 설정에서 같은 runner 빌드를 다시 실행한 뒤 별도 4193 포트에서 해당 dist를 제공했다. preview 스크립트는 configFile:false와 원래 base=/pokefile/로 정적 산출물만 제공한다. 독립 UI/모델 검사는 4192 포트에서 실행했고, 모델 SSR의 별칭·캐시는 C: 임시 경로에 명시했다. 원래 Playwright 설정·테스트는 변경하지 않았다.

## 코드·출처 검토

- moves.ts가 선택 판 이후 변경의 이전 값을 적용하며, 추가한 pastClass도 damageClass에 반영하는 것을 확인했다. 물수리검은 sun-moon 이전 physical 튜플을 저장한다.
- MovesSection.tsx는 chosenFor와 실제 내 게임 값이 달라지는 렌더에서 chosenGame을 지운다. 값이 과거 게임으로 돌아와도 이전 수동 선택을 보관하지 않는 구조이며 실제 왕복 검사와 일치한다.
- [Showdown gen6 원문](evidence/TASK-015-0cc50a3/data/showdown-gen6-moves.ts.txt)의 watershuriken category=Physical, [현재 PokéAPI 원문](evidence/TASK-015-0cc50a3/data/water-shuriken.json)의 damage_class=special을 저장했다. 현재 값과 과거 분류의 출처를 구분한다.
- 화염방사·하이드로펌프·번개펀치·물기·저주의 현재 값 및 API past_values를 저장된 정적 데이터와 대조했다. [API 원문 폴더](evidence/TASK-015-0cc50a3/data/).
- 조회 시점 origin/develop과 비교했을 때 moves.ts·moves.json 및 해당 단위/통합 회귀 테스트는 동일했다. MovesSection에는 이후 C-01의 formResource prop·조회 인자 추가가 있다. 이번 PASS는 정확한 0cc50a3의 결과로, 후속 C-01 코드 전체를 재QA한 것은 아니다.

## 제한과 후속 절차

- QA 실행 당시 D: 여유 공간이 0이어서 결과를 승인받은 C: 임시 폴더에 보존했다. 이후 사용자의 진행 지시로 이전 TASK-015 QA 소스 사본 두 개를 C:에 SHA-256 대조 후 보관하고 기존 경로는 junction으로 유지해 공간을 확보했다. 이 문서 작업에서 보고서와 증거를 PR 전용 작업 공간에 반영한다. 기존 다른 작업의 파일·캐시·백업은 삭제하지 않았다.
- 기존 QA 보고서의 최초 FAIL 및 5dc5046 FAIL은 해당 시점의 역사적 기록으로 유지된다. 이번 결과는 그 뒤 0cc50a3 수정의 두 결함을 해소한 재검증이다.
- 모든 기술·게임의 역사적 값 전수 정확성, 교배 기술, 모든 폼 전수, 실제 휴대전화·Safari/Firefox·화면 낭독기·배포 origin은 미검증이다. 자동 테스트의 기존 fixture 범위와 이번 실제 API 표본을 구분한다.
- ADR-020/OQ-23의 기능 범위·정적 데이터·출처 정책 팀 확인, 성윤우의 사람 검토 및 임지섭의 기능 인수는 별도다. AI가 사람 명의 승인을 제출하거나 중앙 TASK 상태를 변경하지 않았다.
- QA 실행 시점에 생성한 것은 신규 QA 스크립트·임시 설정·보고서·증거뿐이었다. 이후 별도 사용자 지시로 결과 게시용 문서 커밋·푸시·PR을 준비한다. 제품·기존 테스트 수정, 사람 명의 리뷰 제출·병합·배포·팀원 메시지 발송은 수행하지 않는다.

**인계:** D-015-01-R1과 D-015-02-R1은 수정 확인 완료. 이번 재QA PASS를 검토한 뒤 사람 승인 및 문서 상태 동기화를 진행한다.
