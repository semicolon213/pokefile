# 독립 QA 보고서 — TASK-006 재검증

- QA 작업: QA-TASK-006-R2 / 기능 담당 임지섭(@MianShang), 교차 확인 담당 성윤우(@yoonwoo2002).
- 승인 근거: 사용자의 TASK-006 QA 진행 요청. 구현은 하지 않고 읽기 전용 검증과 보고서 작성을 수행했다.
- 허용 쓰기 경로: 이 보고서, `docs/qa/evidence/TASK-006-91a5164/**`, `.qa/task006-20261201/**`, 승인받은 Windows 임시 QA 폴더. 제품·기존 테스트·공통 설정·중앙 TASK 상태는 변경하지 않는다.
- 인수 조건: FR-15·16·18, TC-05·08·09·12의 관련 동작, lint/typecheck/test/build, 기존 D-1 E2E 회귀 확인. 현재 지원 범위는 ADR-016의 #1~#1025·1~9세대이며 최초 TASK 표의 6세대 제한은 이력으로 취급한다.
- 대상 SHA: **`91a5164c183a77b03a4753bbfae9f898e5ceb2cd`**, 2026-12-01 `git fetch origin develop` 후 확인한 최신 develop. PR #2·#38 및 후속 통합 수정이 들어간 현재 버전의 TASK-006을 검증했다. PR #2 당시 커밋 자체를 재실행한 것은 아니다.
- 구현: 임지섭 / Claude(PR #2·#38 본문 기준). 독립 검증: **Codex**, 구현과 다른 도구. 이번 QA는 성윤우의 사람 승인을 대신하지 않는다.
- 환경: Windows / Node v24.19.0 / npm 11.17.0 / Playwright Chromium / 실제 PokéAPI 및 명시한 합성 응답.
- 검증일: 2026-12-01.
- 결과: **PASS — TASK-006의 이번 검증 범위.** 사람 승인·DONE·전체 프로젝트 QA PASS를 뜻하지 않는다.

## 실행 결과

| 명령·절차 | 결과 | 증거 |
|---|---|---|
| `npm.cmd run lint` | PASS, 종료 0. 모듈 경계 통과. 기존 타 영역 `StatFilter.tsx:16` 경고 1건 | [lint.log](evidence/TASK-006-91a5164/lint.log) |
| `npm.cmd run typecheck` | PASS, 종료 0 | [typecheck.log](evidence/TASK-006-91a5164/typecheck.log) |
| `npm.cmd test` | PASS, 종료 0. **59파일·525/525** | [vitest.log](evidence/TASK-006-91a5164/vitest.log) |
| `npm.cmd run build` | PASS, 종료 0. 기존 500kB 청크 경고 | [build.log](evidence/TASK-006-91a5164/build.log) |
| `CI=1 npm.cmd run test:e2e -- --config=e2e.qa.config.ts --workers=4` | PASS, 종료 0. **82 통과·3 건너뜀**, 34.6초. TASK-006 관련 건너뜀·재시도 없음 | [playwright-isolated.log](evidence/TASK-006-91a5164/playwright-isolated.log), [임시 포트 설정](evidence/TASK-006-91a5164/scripts/e2e.qa.config.ts) |
| `node D:\claude\pokefile\.qa\task006-20261201\browser-qa.mjs` | PASS, 종료 0. 추가 독립 브라우저 검사 **14/14** | [browser-results.json](evidence/TASK-006-91a5164/browser-results.json), [실행 로그](evidence/TASK-006-91a5164/browser.log), [검증 스크립트](evidence/TASK-006-91a5164/scripts/browser-qa.mjs) |
| 캡처 시각 검토 | 1280px 이브이 전체 분기, 320px 다크 진화·출현, 390px 라이트 출현 캡처를 직접 열어 확인 | [캡처 폴더](evidence/TASK-006-91a5164/screenshots/) |
| `git diff --check` | PASS, 종료 0. 새 보고서·증거는 별도로 파일 존재·참조 검사 | 아래 검증 범위·제한 참조 |

E2E의 3개 건너뜀은 `battle-tools/smogon-generations.spec.ts`의 기존 TASK-025 항목이다. 해당 파일은 공통 다중 세대 설정 승인 대기를 이유로 `test.skip`한다. 건너뜀을 통과 건수에 포함하지 않았다.

## 요구사항별 확인

| 항목 | 실제 검증 | 판정 |
|---|---|---|
| FR-15 / TC-05 진화 분기·현재 종·이동 | 실제 API 이브이 체인과 화면의 9개 링크(#133·134·135·136·196·197·470·471·700)를 대조. 현재 종 `aria-current=page` 1개. 님피아 클릭 후 #700 제목 확인 | PASS |
| FR-15 / ADR-016 9세대 지원 | 절각참 트리의 자망칼·절각참·대도각참을 확인하고 #983 링크 클릭 후 대도각참 제목 확인. 기존 E2E도 통과 | PASS |
| FR-15 진화 없음 | 켄타로스 #128에 ‘진화하지 않는 포켓몬입니다.’ 표시 | PASS |
| FR-16 / TC-05 장소·세대·방법·레벨 | 실제 #25 레드의 상록숲 `풀숲·동굴 Lv.3~5`, 발전소 `풀숲·동굴 Lv.20~24`. 상록숲 레벨은 저장한 API 응답과 비교. 게임별 세대 표시는 기존 통합 테스트로 확인 | PASS |
| FR-16 구역 합치기·최솟값/최댓값 | 합성 응답의 달맞이산 1F/B1F/B2F를 1행 `Lv.7~12`로 합치며 방법 중복 제거. 미등록 장소는 영문, 미등록 방법은 ‘기타’, 지원 밖 red-japan은 제외 | PASS(합성 응답) |
| FR-16 / ADR-016 확장팩 | 실제 #79의 `the-isle-of-armor-sword` 기록이 소드 카드 ‘인사의 들판’으로 표시됨. 같은 이름의 장소 중복 없음 | PASS |
| FR-18 데이터 미지원 게임 | 실제 #79에서 BD·SP·LEGENDS 아르세우스·스칼렛·바이올렛·LEGENDS Z-A 선택 시 ‘이 게임의 출현 장소 데이터가 없습니다.’. ‘야생에서 만날 수 없습니다’로 오표시하지 않음 | PASS |
| FR-18 / TC-09 빈 응답·404 | 합성 `[]`와 404는 부재 안내, 오류 alert 없음 | PASS(합성 응답) |
| NFR-02·03·07 / TC-09 로딩·오류·복구 | 출현 응답 지연→500에서 로딩→오류를 확인. 기본 제목·진화는 사용 가능. 다시 시도 후 레드 카드 복구. 진화 체인 500에서도 출현 카드는 유지되고 재시도 후 진화 복구 | PASS(합성 실패 주입) |
| FR-26 / TC-12 게임 선택·저장 | 레드를 고르면 골드 카드 제외. 새로고침 후 레드 유지. ‘모든 게임 보기’로 골드 복원. 기존 내 게임 E2E 3건도 통과 | PASS |
| NFR-08 / TC-08 키보드 | 출현 카드 버튼에 Enter로 열기, Space로 닫기. `aria-expanded`와 실제 목록 가시성이 함께 변경됨 | PASS |
| NFR-01 / TC-08 모바일·테마 | 320·390px × 라이트·다크에서 이브이 진화 9개 링크가 화면 폭 안에 있고 문서 폭=뷰포트 폭. 출현 카드도 열어 캡처 | PASS(Chromium 에뮬레이션) |
| 기존 QA D-1 E2E 실패 | 피카츄 상세 직접 진입·새로고침과 한국어/Pikachu/25 검색→상세 이동이 전체 E2E에서 모두 통과 | 해결 확인 |

실데이터 원문: [이브이 종](evidence/TASK-006-91a5164/data/species-133.json), [이브이 체인](evidence/TASK-006-91a5164/data/chain-eevee.json), [피카츄 출현](evidence/TASK-006-91a5164/data/encounters-25.json), [야돈 출현](evidence/TASK-006-91a5164/data/encounters-79.json). 합성 구역·미등록 방법·500/404 응답은 실제 데이터에서 발견한 사례로 주장하지 않는다.

## 코드 검토 및 남은 항목

- `model/evolution.ts`의 범위 검사와 재귀 변환은 지원 범위 안 분기를 유지한다. `model/encounters.ts`는 scope 게임·includes를 기준으로 구역을 합치고 긴 장소 키부터 매칭한다. 화면의 출현 실패·빈 응답 처리는 별도 섹션으로 격리돼 있다.
- 이번 TASK-006 범위에서 새 Blocker/Major 결함은 발견하지 못했다. `QA_TASK-005-006.md`의 최초 FAIL 기록은 보존하며 현재 재검증 결과를 이 보고서로 추가한다.
- 기존 D-2(인덱스 Query Key 중복)는 코드상 별도 키(`pokedex/search-index`, `pokemon-detail/pokedex-index`)가 남아 있다. 이번에는 중복 네트워크 요청을 측정하지 않았으며 공통 영역 후속 사항으로 남긴다. D-3 타입 라벨은 현재 `EvolutionSection`이 shared 공개 API를 사용하지만 전체 중복 표 전수 검사는 하지 않았다.
- OQ-18은 중앙 문서에 OPEN으로 남아 있으나, PR #38의 [관리자 댓글](https://github.com/semicolon213/pokefile/pull/38#issuecomment-6969019452)에 한국어 표기·위키 데이터 포함 승인이 있다. 승인 범위를 전원 합의로 확대하지 않았으며 문서 정합성은 별도 DOC-TASK로 정리해야 한다.
- TASK 표의 6세대 문구, 현재 범위 ADR-016, 후속 TASK-024와 겹치는 영역의 상태 정리는 문서 담당이 수행한다. QA가 요구사항이나 상태를 바꾸지 않았다.
- 장소·만나는 방법 번역 전체의 공식 표기 전수 검수, 모든 포켓몬·게임의 데이터 완전성, 진화 조건(FR-28)의 전수 정확성은 이번 범위가 아니다. 일부 캡처의 조건 이름 ‘…’은 비동기 이름 조회 도중 촬영된 것으로, 조건명 로딩 완료 판정의 증거로 쓰지 않는다.
- 실제 휴대전화·Safari/Firefox·화면 낭독기·배포 origin 검증은 미실행. 모바일 결과는 Chromium 뷰포트 에뮬레이션이다. 사람 검토·승인은 아직 없다.

## 실행 중 실패와 재실행

1. D: 작업 드라이브의 여유 공간이 없어 최초 압축 해제(`Expand-Archive`, 이어서 `tar`)가 실패했다. 이번 QA가 생성한 불완전한 임시 폴더만 제거한 뒤, 승인받은 C: Windows 임시 폴더 `pokefile-task006-20261201/source`에 같은 SHA를 `git archive`로 추출했다. 기존 수정 파일과 다른 QA·작업 폴더는 보존했다.
2. 첫 전체 E2E는 기존 4173 서버와 충돌하여 **테스트 시작 전 실패**했다([원본 로그](evidence/TASK-006-91a5164/playwright.log)). 임시 `e2e.qa.config.ts`로 서버/baseURL만 4187로 분리해 다시 실행했다. 저장소의 원래 Playwright 설정·테스트는 수정하지 않았다. 추가 브라우저 검사는 별도 4186 포트를 사용했다.
3. 모든 검증은 깨끗한 커밋 복사본에서 실행했다. 현재 작업 폴더의 TASK-025·shared 미커밋 수정은 검증 입력에 섞지 않았다. 의존성은 기존 `node_modules`를 junction으로 연결했으며 재설치는 하지 않았다.
4. 로그의 PowerShell `NativeCommandError` 표시는 npm의 stderr 경고를 리다이렉트한 래퍼 출력이 포함된 것이다. lint/typecheck/test/build 및 최종 E2E·브라우저 프로세스 종료 코드는 각각 0으로 확인했다. 초기 환경 실패를 PASS로 바꾸지 않았다.

## 결론과 인계

**TASK-006 독립 QA PASS.** 지정 SHA에서 진화 관계·출현 장소·부재/실패 구분과 관련 회귀가 확인됐다. 이전 완료 증거 점검 보고서의 ‘TASK-006 독립 재QA 필요’는 이번 보고서로 보완된다.

성윤우의 사람 검토와 기능 오너 임지섭의 확인, 이후 WORKFLOW §8의 별도 문서 상태 동기화가 남아 있다. AI가 사람 명의 승인을 제출하거나 `QA_PASS`·`HUMAN_APPROVED`·`DONE`으로 중앙 상태를 바꾸지는 않았다.

변경 파일: 이 보고서 및 증거 폴더(로그·JSON·캡처·QA 스크립트). 제품·기존 테스트 변경 없음. 커밋·푸시·PR·리뷰 제출·병합·배포는 수행하지 않았다.
