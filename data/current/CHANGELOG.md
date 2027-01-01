# o3v2 · 2027-01-01 (실배포) — 03 이론 전면 재설계 + 오갈(诺格青枝 · 4.2) 명함 DPR 2행 + 04 도감 데이터 142명 정합

- 근거: 부민님 지시 (#73206 · #73222 · #73228 · #73241/#73255 · #73275 · #73363) · 설계 정본 `work/03tab_design_v2_inspect_20270101/03탭_설계.md`(v2) · 이론값 원문 `work/theory_dpr_rednote_20270101/`(暴雨科算日记 2026-12-31 게시 「诺格青枝测评：毒队大加强！统治邮报！」) · 제미나이 총괄 R0(turn) 판정 `work/ui_03tab_v2_local_20270101/gemini/gemini_response_turn_r0.md`.
- **03 이론 재설계**: `data/inline/tab03_v2_20270101.js` 신설 — 갈래 3종(명함·暴雨科算日记 / 명함·Icehood / 풀형상·麒麟Kt), 버튼 1줄 + 줄 끝 톱니(그래프/목록형 · 사진 저장 · 기준 설명 3가지만), 최종 딜 = DPS × 10(일반)/15(레이드), 자동은 15턴 플레이 값 그대로(대표분·DPR 아님), 풀형상 21~23턴 종료 턴 → DPS → ×15, 턴당 딜량(1~10턴/11~15턴 분할) + 데미지 비율(자리별 + 즉흥주문 라임 `#8fd14f` 단색 · 비중 자료 없음 행은 청록 `#19c3ae`) 그래프·범례 화면 상단, 목록형 카드(광상·평점·표본 수), 구간 DPR(3.3·3.2) 폐기. `index.html` 은 03 옛 하위 화면(a·d)을 b로 모으는 1줄 + 새 스크립트 태그 1줄 + 안내 문구 2건.
- **오갈(诺格青枝 · 4.2) 명함 DPR 2행**(0~5형상 표 제외 · `specimens.json` 무관): ① 10턴 수동 신규 1위 **라모나 209**(우편보 793만[환산 후] · 일반 380만 · 라모나·광상 튜즈데이·광상 윌로우·오갈) ② 15턴 자동 **라모나 120**(총딜 14위 · 분산 70,159 · 안정성 33위 · 편성 미기재 → 구성 미상). envB 안정성 33위 이하 기존 행 +1(노티카 33→34) · 노티카 119행은 그대로.
- **04 도감**: `data/inline/note.js` 정적 #noteData 139→**142명**(런타임 SSOT noteChars() 결과와 동일 — 은빛 이글·《호숫가의 여인》 표기 정합 + 글린두르·오갈·보제토 추가) · 버전별 기간 표 4.2 행에 보제토(중섭 12-10)·오갈(중섭 12-31) 추가 · 기준일 2027-01-01.
- **무변**: 실측 원장(`specimens.json`·`parties.json`·`ranking_specimens.json`·`raid_parties.json`) · MMR(`mmr_v62*.js`) · 02 레이드 · 01 보유 데이터 · `ssot_chars.json`·`tab08.json`·`ssot_portraits.json`(런타임 정본) — 이번 배포에서 수정하지 않음.
- **R4**: 즉흥주문 색 `#8fd14f`(라임) 단색(빗금 제거 · 막대·범례 스와치·사진 캔버스 3곳) · 비중 자료 없는 막대 `#19c3ae` 청록 + 범례 「비중 자료 없음」 삭제(범례 5항목 `1번 2번 3번 4번 즉흥주문`) · 단위 문구 `단위: 만•10턴` / `단위: 만•15턴`(「총딜」·「환산」 없음).
- **R5 (배포본)**: 풀형상 버튼 줄에 **「수동」·「레이드」 표시 추가** — `[⇄풀형상] 麒麟Kt 수동 레이드 [⇄상성/비상성] [⚙]` (풀형상은 기본이 레이드 — 21~23턴 종료 → DPS × 15) · 기준 설명 첫 줄·사진 저장 헤더 `풀형상 5형상 · 수동 레이드 15턴 · 공명 15 · 상성(유리) · 21~23턴 → DPS → ×15 = 15턴 환산 최종 딜` · 푸터 「(로컬 미배포)」 삭제 · `VERSION o3v2r5-2027-01-01`.
- sha256: index.html 90df9ed4d6025d8693d56c29adb6508e265b1bf2bbc0d0529a6001e8992d3f97 · data/inline/note.js 6717fc1a3e712288ebfc04379d04e3a7953884f99ca31ab3189a16407ed1bcfd · data/inline/tab03_v2_20270101.js df89efdb4485630755776d989b2ab666414081eee59e510189e4dc0deaaf53ee

# v10.6-r10 (2026-12-14) — 4회차: 사용자 승인 11건 정정 (제미나이 R1 승인)

## v10.6-r43 · MMR v6 — 01 파티 자동완성 연동 (2026-12-23)

- 근거: 부민님 지시("나는 토글 기준 + 기본일때는 1471에만 포함 조합이더라도 자동완성에는 포함 됐으면 해" · "그래 다 해줘") · 작업장 `work/r43_staging_20261223/`.
- **01 자동완성 우주 전환**: `D.parties`(옛 r39 정식 108 + 확장 84) → **MMR v6** — `data/inline/mmr_v6.js`(CONFIRMED_P0 **416조합** · v6-miss-1 `LCB_pen`) + `mmr_v6_unrestricted.js`(valid06 **1,471조합**). `D.parties`·`v14_mmr.js`·`mmr_v5.js`·`mmr_v4.js`·`r26_ref.js`·`tab08`은 무수정 보존.
- **`명함 제한 없음` 전역 상태**(`v6_un_on` · 구 `r6_on`/`mv6_on` 호환)를 01·02·07이 공유 — 어느 탭에서 토글해도 세 탭이 함께 전환. 01 상단 `실측 확장 포함 (84)`(`PT.ext`) 체크박스 제거 → 같은 이름 `명함 제한 없음` 체크박스.
- **OFF(기본)**: CONFIRMED_P0 416조합 `LCB_pen` 순위 최우선(최대 36장) + 1,471 전용 1,055조합은 `참고 · 비명함/미확인` 배지로 후순위(최대 12장). **ON**: 1,471조합 unrestricted 순위 + 전 카드 `UNRESTRICTED` 배지. 카드별 `#순위 · LCB_pen · 표본 · n_eff · 결측 · 딜러` + `MISS_PENALTY / LOW_N` 배지.
- **UX 유지**: 보유 필터(miss ≤ 0/1) · 잠금(편성) · ♥ 애정캐 · 지역 · 광상 · 태그 필터 유지. 계열 태그는 기존 108팀 매핑 우선, 매핑 없는 조합은 `파티 실측`. r26 참고 풀(`R26_REF`)은 v6 참고와 전부 중복이라 01에서 숨김(코드·데이터 보존).
- 파일: `index.html`(`#own-v6`·`#own-v6-note`·`#r43v6_01css`·`v6PartyDefs`/`v6PartyCycle`·`v6_un_on` 전역 상태) · README.
- 검증: `verify_r43_v6_01` **29/29 PASS**(360/390/1280) · 기존 `verify_r43_v6` 28/29(U1은 푸터 `PENDING` 전제라 스탬프 상태에서 불일치) · 원장 6,275·valid06 3,987·P0 1,302 불변 · v14/v5 정식 98 MD5 불변.


## v10.6-r43 · MMR v6 통합 (2026-12-23) — v6-miss-1 + 명함 제한 없음(unrestricted) + 02 통합 · 07 MMR v6 UI

- 근거: 부민님 지시("다시 설계 후 제미나이 무결 받으면 배포까지") · 제미나이 4단계 조건부 승인(통합 배포 허용 · 2026-12-23) · 설계 `work/mmr_pure_party_redesign_20261223/` · 빌드 `work/mmr_v6_r43_build_20261223/` · 스테이징 `work/r43_staging_20261223/repo/`.
- **v6-miss-1**: 출시 후 미사용 조합 감점 `P_miss = min(0.60, 0.12·Σ γ_cov·d_v)` · `LCB_pen = θ̂ − 1.2816·SE − P_miss` · CONFIRMED_P0 **416조합** · 감점 390 · P_cap 도달 339 · q076 무감점 1위 → 4위 · ρ(pen, v14) 0.6427 · MAE 0.7536 · PI80 83.64% · recency_gate=0 유예 4.2·4.1.
- **조건 ① 분모 보스**: version ≥ 4.1 = 상시 10종(`rotation.permanent_10`) ∪ 4.1 이상 ~ version 이하 신규 개방 보스 → 4.1 **13종** · 4.2 **14종**(구보스 탄환의 겨울·자기연민자 혼입 제거).
- **`명함 제한 없음` ON**: 별도 엔진 `mmr_v6_unrestricted` · valid06 3,987표본 · **1,471조합** · `UNRESTRICTED` 배지 강제 · 정식 CONFIRMED_P0와 절대 혼합 금지.
- **02 통합**: 가상값 토글·가상값 행 제거(`rvVirtual=false`) · valid06 전체 4인 파티 단위(버전 통합) · OFF=CONFIRMED_P0 최고점+출처+영상 / ON=valid06 전체 최고점+출처+영상 실시간 전환(대표 변경 156 · 출처 156 · 영상 133번들) · 대표 최고점 툴팁 `version` 병기 · 합산 랭킹 순수 4인 기본 + `딜러별 보기` · 기존 랭킹 영상 전용 표는 `랭킹 영상만` 보조 필터로 축소.
- **07 MMR v6**: 기본 CONFIRMED_P0(v6-miss-1 · LCB_pen·θ̂·SE·n_eff·표본수·배지 `CONFIRMED_P0 / MISS_PENALTY / LOW_N`) · `명함 제한 없음` 토글 · 상위 10위 내 `MISS_PENALTY` 포화 경고(P_cap 0.60 도달 339/416 · 상위 10위 1조합 포화) · v14 정식 98팀·MMR v5는 참고/레거시로 보존(불변).
- 파일: `data/inline/mmr_v6.js` · `mmr_v6_unrestricted.js` · `tab02_v6.js` · `index.html`(`#r6-*`·`#mmr-v6`·`#r43v6css`·`#r43v6uijs`) · 푸터 `데이터 v10.6-r43 · MMR v6`.
- 검증: `verify_r43_v6` 29/29 PASS(360/390/1280) · v1.21 `--ledger-check` PASS FAIL 0 WARN 433 · tab08 sha256 일치 · v14/v5 정식 98 MD5 불변.

## v10.6-r43 (2026-12-23) — r43 정규 9건 편입(SMP-7991~7999 · SMP-8000 HOLD) · 디자인팀 제안 1~4번(#r43css_a·#r43css_b) — 스테이징

- 근거: 부민님 브리프 + 제미나이 총괄 R1 조건부 승인(2026-12-23 · https://gemini.google.com/app/3a88623c2e7ad829) · r43 정규 변환(`work/r43_canonical_10_20261223/REPORT.md`, v1.21 PASS FAIL 0 · WARN 6 → 9건 기준 WARN 4). 작업장 `work/r43_staging_20261223/`(격리 스테이징 전용 — 정본·라이브·공용 마스터 무수정, git push 금지).
- **r43 정규 9건 편입**: `SMP-7991~7999` · `r43_p001~r43_p009` (`SMP-8000 oRlq-rJI6T8` 은 HOLD 분리 — clear_time null(5_result 부재) + 시즌표 미등재(1.7) + 드루비스 vs 콘블룸 4:4 경합(CONTEST), v1.22 반영 후 r43.1). `hold/r43_hold.json`.
- **표본 구성**: server CN 4(7991·7993·7996·7999) · KR 3(7992·7997·7998) · GL 2(7994·7995) — 정확한 집계는 `apply_r43_ledger.json`. mode 수동 8 / 자동 1(7991 제목 '自动挂机' 근거) · card_p0 CONFIRMED_P0 1(`SMP-7992 BPIaK56retc`) / NON_P0_FOUND 8 · 캡처 `.webp` 87장(전건 CAPTURED · sha256)
- **딜러·기믹·저해상도**: `SMP-7996` 딜러 노사전 실측 지분 **6.55%** 유지 + 비캐릭터 기믹 행(即兴咒语 80.14%) 포함으로 1위 아님을 `dealer_share_pct`·`dealer_is_top_share:false`·`dealer_top_mismatch:true`·`note`로 분리(v1.21 무수정 · 원장 딜러 지분 키는 `dealer_share_pct` 단일(구 딜러 피해 키 미도입)). `SMP-7994`(1280×576)·`SMP-7997`(854×474) 캡처 `quality: low_res_verified` + 저해상도 사유 note. `SMP-7999` 5★ 이하 정책② `portray:null + portray_exempt:STAR_LE_5`. `SMP-7992`는 최근 2일 내 클리어(2026-12-19 00:55:52 KR · 05:00 리셋 전 게임일 2026-12-18 · 한섭 4.0).
- **원장 후**: 표본 **6,275**(+9) · 유효 **5,311**(+9) · `rollup_excluded` 964 · `duplicate_of` 276 · 파티 **4,138**(활성 3,999 · deleted 139 · 신규 `r43_p001~009`) · 삭제 92 · `card_p0_status` CONFIRMED_P0 1,671(+1) / NON_P0_FOUND 1,198(+8) / NO_EVIDENCE 699 / null 2,707 · valid06 **3,987**(+9) · valid06∧CONFIRMED_P0 **1,302**(+1) · 01 확장 84(`x42_001~084` 유지) · 07 TIER3 **44 유지**(Gate-B 84 · Gate-A 44 · combos 319 · HOLD 235 — SMP-7992 조합은 정식 108팀 내라 우주 변동 0) · 02 영상 매핑 **458키/545셀**(최고점 동일 · `SMP-7992` alternates 추가) · manifest `v10.6-r43`·schema 1.5.2 · snapshot `8f805ae37fcfbfd818cfd512de5707f3` · `specimen_numbering.last SMP-7999 / next SMP-8000`.
- **CSS(디자인팀 제안 1~4번 — 커밋 단위 분리)**: `#r43css_a` — ① 06 출처 링크 골드색(`.srow .smain span a{color:var(--gold)}`) ② 02 보스 타일 모바일 `height:auto;min-height:106px`(360px 3~6px 잘림 해소) · `#r43css_b` — ③ 08 칩 줄 390px `flex-wrap:wrap` ④ 04 카드 머리글 날짜 `white-space:nowrap`. CSS 전용(값·점수·계산식·정식 98 JS 무수정).
- **검증**: v1.21 `--ledger-check` PASS · FAIL 0 · WARN 433 · `tab08` sha256 `3ad49e88…` 일치 · Playwright 360/390/1280 · 불변 md5(v14_mmr·mmr_v5·mmr_v4·r26_ref·tab08·ssot_chars·raid_parties·SCHEMA) 유지 · 정식 98 MMR md5 불변.

## v10.6-r42 (2026-12-22) — r42 통합: 에3 29레코드 편입(SMP-7962~7990) · 뮤즈 v2/에1·에2·에4 HOLD 이월 · 디자인팀 CSS/문구 2·3·4·5번 — 스테이징

- 근거: 사용자 r42 브리프 + 디자인팀 5번 재확인 · 제미나이 총괄 R1·R2(`work/r42_staging_20261222/gemini_r1_request.md`·`gemini_r1_response.md`·`gemini_r2_response.md`) · 감사 보고서 3종(`r42_fix1_audit`·`r42_muse_fix1_audit`·`design_review_r41`). 작업장 `work/r42_staging_20261222/`(격리 스테이징 전용 — 정본·라이브·공용 마스터·앱 내 미니앱 무수정).
- **에3 r42_fix1 29레코드 정식 편입**: `SMP-7962~7990` · `r42_p001~029` — 4인 완성(원문 직접 표기 `composition_basis:direct`) · 보스 정본 9종 · 버전 전건 있음(1.4~3.2 · `version_verification:POST_DATE`) · mode 수동 27/자동 2 · server GL 19/CN 8/JP 2 · card_p0 CONFIRMED_P0 7 / NON_P0_FOUND 20 / 미판정 2 · captures `PENDING_LOCAL_CAPTURE`(실물 `.webp` 미확보 29건).
- **메타 뮤즈 v2 128건 HOLD 이월(편입 0)**: 잔존 r41 중복 7건 EXCLUDE(KEEP r41 `SMP-7947·7952·7893·7906·7907·7908·7911` — `AG1-R40B-140` C51B FAIL 자동 해소) · 오제외 2건 복원(`SMP-W2B06-041`·`SMP-W2B07-036`, HOLD_NO_GAUGE) · `AG1-R40B-075` slot4 `is_assist:true` 복원(协助 배지 실물 확인). 유효(non-HOLD) 0건.
- **에1 598 · 에2 69 · 에4 680 HOLD 풀 이월**: 전건 `HOLD_NEEDS_CAPTURE`. 교차 중복 정리 — `AG4-R40S17-001` EXCLUDE(KEEP 에1 `AG1-R40B-291`, BV1hxp9zyEpA) · 에2↔에4 26쌍 KEEP 에2 / EXCLUDE 에4. 상세 `hold/r42_hold_list.json`.
- **판정 반영**: `SMP-7902` version null 유지(화면 근거 없음) · `SMP-7904` server null→**JP**(JP UI·일본 스트리머 채널 근거 · r41 `SMP-2439` 선례) · version null 유지 · 단일 딜러 원천 표기 없음(현행 유지) · `SMP-0712` 02 배지 1키(`459→458`) 이월(R1 판정).
- **원장 후**: 표본 **6,266**(+29) · 유효 **5,302**(+29) · `rollup_excluded` 964 · `duplicate_of` 276 · 파티 **4,129**(활성 3,990 · deleted 139 · 신규 `r42_p001~029`) · 삭제 92 · `card_p0_status` CONFIRMED_P0 1,670(+7) / NON_P0_FOUND 1,190(+20) / NO_EVIDENCE 699 / null 2,707 · valid06 **3,978**(+29) · valid06∧CONFIRMED_P0 **1,301**(+7) · 01 확장 84(`x42_001~084`) · 07 TIER3 **43→44**(Gate-B 84 · Gate-A 44 · combos 319 · HOLD n=1 218·단일셀 17) · 02 영상 매핑 458키/545셀 · manifest `v10.6-r42`·schema 1.5.2 · snapshot `e7cf0140351be30968056a4b15b8bd69` · `specimen_numbering.last SMP-7990 / next SMP-7991`.
- **CSS/문구(디자인팀 2·3·4·5번 — `#r42css`)**: 3번 04 카드 펼침(390) `white-space:nowrap` 해제·`.dhead` wrap·`.stamp` wrap → 전 카드 초과 0px(1280 무영향) · 5번 03 단위 글자('만') vs 4번째 얼굴 겹침 → `@media(max-width:719px){.dprbox{width:104px}}` + `.score .unit 11px` → 360/375/390 간격 **+23.08px**(`.face` 기준 · 이전 +3.44px) `elementFromPoint`=`unit` · 2번 특이도 3규칙(`.gwhead .gk`·`.gturnleg .gtl-lab`·`.srow .smain .pnm .bd`) 재선언 + 03/04표/06/08 11px 미만 표 값·라벨 상향(390 lt11: 03 bm detail 1,959→385 · 04 a4 상세 688→195 · 04 a4 표 324→156 · 06 127→1 · 08 440→1) · 4번 `raidBossSpec()` kind `해당 방 기록 그래프`(합산 `raidSumSpec()` 문구 유지).
- **검증**: `v1.20 --ledger-check` PASS · FAIL 0 · WARN 433 · 고정 회귀 · verify_p0video · Playwright 1280/390/375/360 · 불변 md5(v14_mmr·mmr_v5·mmr_v4·r26_ref·tab08·ssot_chars·raid_parties·SCHEMA) 유지.

## v10.6-r41 (2026-12-22) — r41 통합 병합: 뮤즈 1~4차·비리비리 54·64 실물 정정 + 신규 111표본(SMP-7851~7961) + CSS 피드백 3건 — 스테이징

- 근거: 사용자 야간 일괄 위임 브리프 · 제미나이 총괄 R1·R2(`work/r41_staging_20261222/gemini_r1_request.md`·`gemini_r1_response.md`·`gemini_r2_response.md`) · 감사 보고서 8종(`r41_muse36`·`r41_batch2`/`fix`·`r41_batch3`/`fix`·`r41_batch4`·`r41_muse_fix2_check`·`r41_bili54`·`r41_bili64`·`r41_final_handoff_check`). 작업장 `work/r41_staging_20261222/`(격리 스테이징 전용 — 정본·라이브·앱 내 미니앱·공용 마스터 무수정).
- **뮤즈 1차 36건**: p1_mode 20건(기존 `SMP-7553~7636`) total_damage·캡처 반영 · `SMP-7574` 바하무트 단독글 첨부 2장(1,232,790·2024-07-25 12:26:16) · 신규 `AG4-R40N-002·003·004·006·007·009·012·013·014·016` + 005 run1(`SMP-7851~7861`) · 중복 격리 `SMP-7593→5766`·`SMP-7615→7749`.
- **뮤즈 2차 44건+fix**: 기존 `SMP-6070~6110` 14건 정정(6099 slot3 마샤 · 6075 clear_time 2026-03-26 12:18:16·version 3.3 GL · 6072/6081/6095/6101/6104/6110 멤버 순서 · 6070/6071 협력 배지 · JP 7건 version null 유지) · 신규 6건(`SMP-W2B06-052`·058·059·068·`W2B07-003`·`W2-B05-023`).
- **뮤즈 3차 47건 fix**: 멤버 오동정 2건(044·14-017)·순서 3건(024·035·11-028)·`W2B12-005` slot4 키페리나·058 boss 속담 속의 기적 정정 · 035 `UTC+9` 정정 · `SMP-2439` server GL→JP · 046/048 중복 EXCLUDE · 신규 20건.
- **뮤즈 4차 50건 fix3**: `SMP-W2B07-011` NON_P0 [0,1,0,1] · 013 [0,0,2,0] · 020 [0,0,3,0] · 034 9,039,991 · 225 1건 유지(t30 격하·원 4인·04:34:14) · 230 2025-03-02 10:20:08 GL 2.3 · 오동정 6건+null 2건 반영 · 신규 24건.
- **비리비리 54건**: 멤버·슬롯 오류 5건(056·059·060·069·070) 정정 반영(4인 완성 23건 편입) · mode 수동 059 외 null.
- **비리비리 1사이클 64건 fix3**: `AG1-R40B-076` 별개 KEEP(version null) · status/p0 5건 통일 · 137 s1·143 s3·108 s4 · 누락 10건 is_assist 동기화 · 신규 27건.
- **원장 후**: 표본 **6,237**(+111) · 유효 **5,273**(+109) · `rollup_excluded` **964**(+2) · `duplicate_of` **276**(+2) · 파티 **4,100**(활성 3,961 · deleted 139 · 신규 `r41_p001~111`) · 삭제 92 · `card_p0_status` CONFIRMED_P0 1,663 / NON_P0_FOUND 1,170(+8) / NO_EVIDENCE 699 / null 2,705 · valid06 **3,949**(+13) · valid06∧CONFIRMED_P0 1,294 유지 · 01 확장 84(`x41_001~084`) · 07 TIER3 43 유지 · 02 영상 매핑 458키/545셀 · manifest `v10.6-r41`·schema 1.5.2 · snapshot `2ee107f6937bc7bebacd330ecd17f71a` · `specimen_numbering.last SMP-7961 / next SMP-7962`.
- **CSS(사용자 피드백 3건, CSS만)**: 02·03·04 `.gzoom` 터치 높이 약 44px · 390px 표 값 11~12px·라벨 확대 · 04 `.score` 58px→확대·`white-space:nowrap`로 `만 · 10턴 환산` 한 글자 줄바꿈 해소.
- **검증**: `v1.19 --ledger-check` PASS · FAIL 0 · WARN 439 · 단위 v1.19 · verify_r41 · 우주 84/43 · 고정 회귀 106 · verify_p0video · Playwright 1280/390/320 · 불변 md5(v14_mmr·mmr_v5·mmr_v4·r26_ref·tab08·ssot_chars·raid_parties·SCHEMA) 유지.

## v1.19 검증기 · tab08 보강 반영 (2026-12-21) — 데이터 개정 아님(v10.6-r40 유지 · 검증기 v1.19 · tab08 보스 name_en 11건·캐릭터 rarity 142명) — 실배포

- 근거: 제미나이 총괄 R1 승인(`work/v119_design_20261221/gemini/gemini_r1_response.md`) → R2 `FINAL APPROVED`(`gemini_r2_response.md`) → 반영·재검증 후 R3 협업 종료. 작업장 `work/v119_design_20261221/`.
- **검증기 v1.19**(`work/tools/validate_new_sample_v1.19.py` · md5 `bd5db5ad75833825c64ef02de09207d1`): `--ref-dir` 무결성 강제(필수 4종 누락·해시 불일치 exit 2 · `--allow-custom-tab08` 해시 불일치만 우회 · `--allow-no-ref` 전면 우회) · `--dedup-check` 확장(`C63_CROSS_URL_CANDIDATE`·`C64_PARTIAL_PARTY_CANDIDATE`·`C65_VIDEO_LEDGER_MISMATCH`) · `C59` 분리(`C59_MODE_NULL`/`C59_MODE_NONCANON`) · `C1_SAMPLE_ID` 분리(`EXISTS`/`DELETED`/`RESERVED`) · `C58` 루트 금지 키 20종 확장 · `C66_SOURCE_URL_ARRAY` · `C67_CLEAR_TIME_AFTER_POST_DATE` · `C68_RARITY_STAR_MISMATCH` · `C56`/`C53` 유효 등급 `max(tab08 rarity, ssot star)` · 헤더 7키 추가 · 단위 테스트 `test_validator_v19.py` **356/356 OK**.
- **`data/current/tab08.json` 보강**(404,193→410,117 B · md5 `53fe058f…`→`c981be40…`): 보스 `name_en` 11건 추가(BOSS-02·03·05~13 전수, 누락 0 · 근거 `source_urls`·확인일 `notes`) · `characters[].rarity` 정수 142명 전원(6★ 77 · 5★ 31 · 4★ 21 · 3★ 11 · 2★ 2 · ssot star 142/142 일치) · `Depths of Myth` 는 상시 모드 `Reveries in the Rain` 구역명이라 보스 `name_en` 미추가(제미나이 R1 Q8) · `meta.changes_v1_19` 기록.
- **`data/current/manifest.json` 동반 갱신**: `files[]`·`snapshot.files[]` tab08 항목(bytes 410,117 · md5 `c981be40…` · sha256 `3ad49e88…`) · `snapshot.snapshot_id` `70833a8a…`→`d7c0b7cc…` — 그 외 필드 무수정(`v10.6-r40` · schema 1.5.2 유지).
- **불변**: `specimens.json`(6,126) · `parties.json`(3,989) · `v14_mmr.js` · `mmr_v4.js` · `mmr_v5.js` · `r26_ref.js` · `ssot_chars.json` · `raid_parties.json` · `SCHEMA.md` · 정식 98팀 MMR · 앱 내 미니앱 미접촉(GitHub Pages 전용).
- **검증**: `v1.19 --ledger-check --ref-dir data/current` **PASS · FAIL 0 · WARN 321**(C14 15 · C18 1 · C44 12 · `C59_MODE_NULL` 286 · C66 2 · C67 5) · `ref_integrity: OK` · `tab08_hash_match: true` · `tab08_rarity_chars: 142` · `rarity_star_mismatch_count: 0` · `verify_r40` 57/57 · 고정 회귀 106/106 · 라이브 md5 전수 일치 · 제미나이 총괄 R3 `# [v1.19 협업 종료]`.

## v10.6-r40 (2026-12-21) — 1~4순위 전수 감사 통합: 1순위 81표본·뮤즈 p1 31장 · 2순위 3cap/6cap/재제출3cap · 3순위 백로그 62·뮤즈 작업1 3건 병합 · 4순위 W01 847(STAR_LE_5 소급 330슬롯) — 스테이징

- 근거: 제미나이 총괄 R1(`work/r40_staging_20261221/gemini_r1_request.md` / `gemini_r1_response.md`, 2026-12-21, Q1~Q12 전건 승인 — KEEP 3015·Isle Cryptid 정책 A·W01 STAR_LE_5 한정 등) · 감사 보고서 3종(`r40_pre`·`r40_p3`·`r40_w01`) · 사용자 브리프. 작업장 `work/r40_staging_20261221/`(스테이징 전용 — 정본·라이브·앱 내 미니앱·공용 마스터 무수정).
- **1순위(81표본 + 뮤즈 p1 캡처 31장)**: mode 확정 5(`SMP-7637`·`7649`·`7651`·`7661`·`7762`→수동, `mode_evidence` 통일 · 7651 오인용 정정) · 뮤즈 p1 정밀 점수 18행(`score_precision:raw_integer`, `score_raw` 정수 표기) · 캡처 31장 중 표준 28장+`SMP-7680` 3_battle t=2350 등록(파생 크롭·표준 외 화면 제외) · `SMP-7680` 기존 3캡처 경로 실파일 치환(sha 3/3) · 중복 4쌍 격리(`7644→6257`·`7753→5628`·`7757→4195`·`7758→4690`, duplicate_of+rollup_excluded) · `7662↔4474` 비중복 유지 · NGA 2건(`7751`·`7762`) `HOLD_NEEDS_ATTACHMENT_CAPTURE` 통일.
- **2순위**: `SMP-3015` KEEP / `SMP-1581` EXCLUDE(동일 클리어 — damage_share·캡처 승계, `3015` mode 수동·멤버 순서 로페라/레콜레타/피클즈/멜라니아·캡처 6·clear_time 2025-06-04 00:45:43) · `SMP-2957` 4건 정정(mode 수동·clear_time 11:43:04·멤버 순서·피클즈·멜라니아 1광상) + 파티 `K-532-e1` 분리(C3 G-EUPH-CONFLICT 해소) · `CAND-AG4-P2-08-01` EXCLUDE(`SMP-5801` 완전 중복) + `5801` 멤버 순서·네크롤로지스트 `STAR_LE_5`·캡처 4 · `SMP-3313` 정정(CN 3.5→GL 3.2·`source_region` TW·9,833,397·03:41:24·mode null·캡처 4) + `3311`·`3312` version 3.2 통일 + `3315`·`3311`·`3312` `HOLD_REVERIFY_COPY_PASTE_SUSPECTED`(mode null·값 보존) · 6cap(`2382` clear_time·멤버 순서·찰리 STAR_LE_5·캡처 4 / `6258` NON_P0_FOUND·37 portray 2·투스 페어리 바 미표시 정정·캡처 4 / `4485` NON_P0_FOUND·portray 0/0/1/0·캡처 4 / `5869`·`3314` HOLD_NO_GAUGE·캡처) · 재제출 3cap(`2127` version 3.3·clear_time 2026-03-16 16:29:10·이졸데·안조 날라 1광상·캡처 7 / `3175` mode 수동·캡처 3 / `2900` HOLD_NO_EVIDENCE 유지).
- **3순위**: `W2B12-032` EXCLUDE(`SMP-6311` 동일 런) · `SMP-6311` 멤버 충돌(안안 리↔리아논) `HOLD_MEMBER_CONFLICT_RECHECK` · `Isle Cryptid→BOSS-06` 매핑 정책 A(확정 33, `tab08` 무수정, 원장 미편입) · 백로그 62건 `hold/r40_backlog_62_resolved.json`(확정 34 중 W2B15-018 HOLD 제외 33 · HOLD 6 `evidence_detail` 이관) · 뮤즈 작업1 확정 3건 원장 병합 `SMP-7848~7850` · `r40_p001~003`(활성, td/mode null).
- **4순위 W01**: mode `오토→자동` 2(`SMP-5520`·`6115`) · `STAR_LE_5` 소급 330슬롯/209표본(`SMP-5500~6346` 한정, r40 패치 선반영 2슬롯 포함) · HOLD 6건·r39 기적용분 재적용 금지(`hold/r40_w01_holds.json`).
- **원장 후**: 표본 **6,126**(+3) · 유효 **5,164**(+3−5) · `rollup_excluded` **962**(+5) · `duplicate_of` **274**(+5) · 파티 **3,989**(활성 3,850 · deleted 139 · 신규 `K-532-e1`·`r40_p001~003`) · 삭제 92 · `card_p0_status` CONFIRMED_P0 **1,663** / NON_P0_FOUND **1,162**(+2) / NO_EVIDENCE 699 / null 2,602 · `portray_source` text_meta_strict 542 / text_meta_ranking_rule 406 / gauge_screen 84 / thumbnail_meta 1 · mode 수동 3,389 / 자동 877 / null 1,396 / 비정본 464.
- **파생**: valid06 **3,936**(+8) · valid06∧CONFIRMED_P0 **1,294**(+5) · 06 인라인 3,936행(명함 1,333 / 비명함 908 / 미확인 1,695 · 그룹 187 · 이상치 149) · 01 확장 **84**조합(`x40_001~084`, Gate-B) · 07 TIER3 **43** 유지 · 우주 신규 조합 315(n_eff 표본 1,294) · 02 영상 매핑 **458키/545셀**(재빌드 — 1키 감소는 r39 `SMP-0712` 멤버 브룸 개명과 02 팀명 `플러터 페이지` 불일치, 02 데이터 무수정) · manifest `v10.6-r40`·schema 1.5.2 · snapshot `072592e48aa36a564c8399a8b23eac93` · dataset 7분할 재생성 · `specimen_numbering.last SMP-7850 / next SMP-7851`.
- **검증**: `v1.18 --ledger-check` PASS · FAIL 0 · WARN 314(C59 286·C14 15·C44 12·C18 1) · 단위 v1.18 · 불변 md5(v14_mmr·mmr_v4·mmr_v5·tab08·ssot_chars·raid_parties·SCHEMA) 유지 · Playwright 1280/390/320.

## v10.6-r39 (2026-12-21) — Wave02 선별 병합 300(SMP-7548~7847) · HIGH 2건 · r38 원장 정정 4건 · HOLD(10k_unit 42 · 멤버미완 35 · 반올림/서술형 56) · 07 MMR v4 토글 제거 — 스테이징

- 근거: 제미나이 총괄 R1(`work/r39_staging_20261221/gemini_r1_response.md`, 결정 1~6) · R1b(`gemini_r1b_response.md`, Q11~Q16) · 수집팀 2차 대각 검증 4/4 · 뮤즈 작업2(+보완)·작업3·작업1(에3·에4 교차검사) · 에1/에2 교차검사 · 사용자 확정(10k_unit HOLD · 반올림/서술형 score_raw 전 에이전트 HOLD · 뮤즈 작업1 확정 3건 r40 이월, v1.17 + SCHEMA 1.5.2 유지). 작업장 `work/r39_staging_20261221/`(스테이징 전용 — 정본·라이브·앱 내 미니앱·공용 마스터 무수정).
- **병합 300**: 에1 162(161 + action5 정정 레코드 sND1ALYfTDQ 917,611·gauge [0,0,3,0]) · 에2 34 · 에3 76 · 에4 28 → `SMP-7548~7847` · `r39_p001~300` · 전건 `rollup_excluded:false`(활성). `r39_source`에 출처·R4 이력 보존.
- **후속 사용자 확정(2026-12-21)**: 반올림/서술형 `score_raw`(만/萬/억/億/W/M/K 등, `total_damage` null·raw_integer 제외) 전 에이전트 일괄 **HOLD 56건**(에1 19·에2 21·에3 13·에4 3) → 병합 356→**300**. 뮤즈 작업1 확정 3건(`SMP-W2B09-004`·`SMP-W2B09-007`·`W2B12-024`)은 HOLD 기록만 남기고 **r40 이월** — 19표본 `hold/r39_muse_task1_r40.json`(확정 3 r40 이월 · 반올림 4 · 멤버미완 4 · `SMP-W2B09-059` HOLD 되돌림 · HOLD 8).
- **기존 원장 HIGH 2건**: `SMP-5648` source_urls `toGt0D48cDw→IiZtoNsVtZQ`·version_evidence.source_url 치환·captures 실캡처(result t=505) 교체·pre_entry t=520 추가 · `SMP-2778` `card_p0_status NO_EVIDENCE→NON_P0_FOUND`·`portray_source:gauge_screen`·members[3] 루부스카 `portray:1`(원장 슬롯 순서 유지)·detail 캡처(t=2219)·card_evidence.
- **r38 원장 정정 4건**(뮤즈 작업2 보완 4쌍 중복 확정 · 기존 SMP 유지 · AG3 W2B10-042/043/044/045 제외): `SMP-0406` members[0] 코르부스→울리히(CHR-037)·레콜레타 딜러 position·dealer_afflatus_hit true·direct·portray 0×4·portray_source text_meta_ranking_rule·party `K-270b` 분리 · `SMP-0409`·`SMP-0410` members[2] 몰디르→카론(CHR-032)·direct·portray 0×4·K-274 slots 동반 갱신 · `SMP-0712` members[1] 플러터 페이지→브룸(CHR-023)·position 서폿 유지·direct·party `K-186b` 분리(J 1광상·안조 날라 1광상 USER_CONFIRMED 보호, is_assist 미기재 유지). score_precision은 10k_1dp 유지(R1b Q13, 화면 표기 메모만). `SMP-1625`·`1626`은 중복 아님(4인 상이) 판정 + 점수 신뢰성 메모(R1b Q15).
- **원장 미편입(HOLD·중복)**: HOLD 10k_unit 42(에1 19·에3 14·에4 9) · 에2 멤버미완 35 · 반올림/서술형 56 · 뮤즈 작업1 19 · action5 신규 HOLD 4(mrEzh0Hice8·NEW-YT-056 3행) · action5 대조 메모 3 · 중복 8 = 4쌍(042/043/044/045) + W2B10-047(→SMP-0703) + W2B11-001(→SMP-0830) + AG4-R38-100(→SMP-1473, 뮤즈 작업3 DUP_CONFIRMED) + action5 원 후보 CN_YT_sND1ALYfTDQ_01(→정정 레코드 대체). `work/r39_staging_20261221/hold/` 보관.
- **yt38**: 정리본(87행·38편·67캡처 detail) 감사 기록만 — 판정 68/68 현행 원장과 일치(원장 무변경, R1 Q6-A).
- **UI**: 07 MMR `#v4mmr`의 `[기존 v4 보기]` 토글 제거(`#v4tabs`·`#v4tab`·`#v5tab`·`#v4mmr-body`·v4 렌더러 스크립트 삭제) → v5 단일 보기. `mmr_v4.js`·`mmr_v5.js` 데이터·스크립트 태그 무수정.
- **검증**: `v1.17 --ledger-check` PASS · FAIL 0 · WARN 28(C14 15·C44 12·C18 1 — 기준선과 동일) · 단위 304/304 · 06 인라인 3,928행(명함 1,328/비명함 905/미확인 1,695 — SMP-2778 승격 반영) · 02 영상 배지 불변 · 불변 md5 유지 · Playwright 검증 PASS.
- **파생·문서**: manifest `v10.6-r39`·schema 1.5.2 · snapshot `5f29c2b2d3c40c1c1a590670e2653cc5` · dataset 7분할 재생성 · `specimen_numbering.last SMP-7847 / next SMP-7848` · README·CHANGELOG 갱신(SCHEMA.md 무수정).
- **원장 후**: 표본 **6,123**(+300) · 유효 **5,166**(+300) · `rollup_excluded` 957 · 파티 **3,985**(활성 3,846 · deleted 139) · 삭제 92 · `card_p0_status` CONFIRMED_P0 **1,663** / NON_P0_FOUND **1,160** / NO_EVIDENCE 699 / null 2,601 · `portray_source` text_meta_strict 541 / text_meta_ranking_rule 406 / thumbnail_meta 1 / gauge_screen 82.

## 07 MMR v5 실배포 (2026-12-21) — Prior–Empirical Hybrid (제미나이 총괄 R1·R1b 확정 · R2 FINAL APPROVED · 데이터 개정 아님)

- 실배포 완료(2026-12-21 · GitHub Pages · 제미나이 총괄 R2 FINAL APPROVED). 정본·라이브·공용 마스터 폴더 v5 반영 완료. 원장 데이터·`manifest.json`·`v14_mmr.js`·`mmr_v4.js`·`r26_ref.js` md5 불변.
- 신규: `data/inline/mmr_v5.js` · `scripts/build_mmr_v5.py` · `scripts/verify_mmr_v5.py` · `scripts/v5_reference/` · `artifacts/mmr_v5_build.json` · `artifacts/mmr_v5_gate_report.json` · `index.html` 07 블록 `[v5 하이브리드 보기]/[기존 v4 보기]` 토글.
- 산식(R1b-FIX): `μ_post=w·μ_theory_cal+(1−w)·μ_emp` · `w=clip(n0/(n0+n_eff),0.10,1.00)` · `n_eff=Σ n_c/(1+(n_c−1)·0.5)·exp(−λ·Δv_c)` · `Δv_c=max(0,4.2−v_c)×10` · `(n0,λ)=(6,0.30)`.
- TIER1 51: 실측 혼합 LOO MAE 악화(46.735→47.881) → w=1.00 고정 → **유지 PASS** (MAE 46.735 · 적중 41/51 · ρ 0.8933 · min anchor 3 · 평균폭 125.621) · 개선 PASS 미충족(참고) · n_eff<1 22팀 `[이론 앵커 / 실측 표본 대기]`.
- TIER2 47: w=0 μ_post=μ_emp(참고 구간·정식 편입 금지) · n_eff<1 9팀 HOLD · 비-HOLD 38팀 MAE 70.77 · 적중률 89.47% · 평균폭 322.391 · ρ 0.5378.
- 검증: Paired Bootstrap B=2,000 · Leave-One-Version 13그룹/Leave-One-Boss 13그룹 스트레스 최악 MAE 49.976/50.1 · ρ ≥0.872 · 커버리지 ≥79.07% — PASS.

## v10.6-r38 (2026-12-20) — 원장 승격·교정 1,222표본(정책 ①②③) · SCHEMA 1.5.2 · 01 탭 모바일 UI 2건 · GitHub Pages 전용 — 스테이징

- 근거: 제미나이 총괄 R1(`work/r38_staging_20261220/gemini_r1_response.md`, Q1~Q14 전건 승인) · 감사 보고서 7종(`work/r38_handoff_audit_20261220/` — SUPP3·S2·S1·PART1/2·SUPP·MID·A23) · 사용자 확정 정책 3건. 작업장 `work/r38_staging_20261220/`(스테이징 전용 — 정본·라이브·공용 마스터 무수정). **GitHub Pages 전용**(앱 내 미니앱 30MB 제한으로 미니앱 동기화 중단).
- **승격·교정 1,222 고유표본**(원천 합 1,226 − 중복 4 병합: SMP-2164·2165·3159·3160): `CONFIRMED_P0` **388**(텍스트 309 · 게이지 79) + `NON_P0_FOUND` **834**(텍스트 693 · 게이지 141). 텍스트 1,002표본 `portray_source: text_meta_strict`(card_p0_basis·card_evidence quote·url) · 게이지 220표본 실물 `2_detail_party` 캡처(220/220 실재·t·ui_lang 정규화) — P0 게이지 79표본 `gauge_screen` + `card_evidence` + captures 추가. NON은 `card_p0_status`·판정 메타만(기존 필드 보존, r35 선례). `card_judged_by: r38_gemini_r1_verdict` · `card_judged_at: 2026-12-20`.
- **사용자 확정 정책 3건**: ① 6★ 0명(전원 5★ 이하) 파티 P0 인정 — `SMP-4914`·`SMP-5669`·`SMP-6018`(S2 감사의 NON 표기를 정책①로 교정: 디케는 ssot star=5). ② 5★ 이하 슬롯 89표본 125슬롯 `portray: null` + `portray_exempt: "STAR_LE_5"` 통일(게이지 점등이 보인 5573·5669·5763·2978 등 포함) · 6★ 슬롯 1,427 `portray: 0`. ③ 대여(`is_assist: true`) 포함 전원 0칸 P0 — `SMP-4834`(소더비 slot1) + assist NON 5표본(1713·2474·5625·5626·5627) `is_assist: true`.
- **이관·격리·교정**: 논리 격리 4건 — `SMP-4584→1590`(7필드 이관 + version_evidence.clear_time) · `SMP-3414→2063`(8필드 이관) · `SMP-1692→3196`(카드·딜비중 슬롯 재매핑 37→4·6→2·캡처 2장·`video_scan.battle_stat` present t=1668·5★ 벌룬 파티 null+STAR_LE_5) · `SMP-4794→1768`(슬롯1 베릴 오식별 → 1768 NON·Fatutu 1칸). 고아 파티 3개 논리 삭제(`C9-SMP-4794`·`NEW-S2-243`·`C5-SMP-4584`) — 활성 3,547→**3,544**·deleted 136→**139**. `SMP-4441` clear_time `23:15:38→23:13:38`(판정 NON 교정). 멤버 정정 36표본(SUPP 24 + SUPP3 11 대상 35 + `SMP-3258` 아르고스→아브구스트) — `damage_share` 동반 개명 11 · `character_id` 교체 · 단독 파티 34 개명(`q043`·`NEW-S2-027` 공유 파티 불변 — card_notes 메모). `SMP-5844` 승격 취소(NO_EVIDENCE 유지) · 미포함 19표본 r39 이월.
- **SCHEMA 1.5.2 · 검증기 v1.17 무수정**: 정책 ①②③을 SCHEMA.md에 명문화(문서만 — 검증기 규칙 변경 없음). `--ledger-check` **PASS · FAIL 0 · WARN 28**(C14 15 = 기존 12 + 고아 파티 3 · C44 12 신규(기존 damage_share 표본의 battle_stat 캡처 태그 결손) · C18 1 기존) · 단위 테스트 **304/304 OK**.
- **01 탭 모바일 UI 2건**: ① `@media (max-width:760px){#q-own{font-size:16px !important}}`(iOS 자동 확대 방지, 01 전용) ② `#own-region button{min-width:44px;padding-left:10px;padding-right:10px}`(4.2/4.1/4.0 문구·순서 불변).
- **파생·문서**: manifest `v10.6-r38`·schema 1.5.2 · snapshot `0e1362f1574e9ea68bf7fff6385b39cc` · dataset 7분할 재생성 · sample.js **3,928행**(명함 1,328 / 비명함 904 / 미확인 1,696 · dedup 0 · 상한 71 · ≥90M 148 · 수동 3,245) · cand07 42선 · index 정적 문구 v10.6-r38 · 정적 3페이지 r38 스냅샷 · README·CHANGELOG·SCHEMA.
- **불변**: 표본 5,823 · 삭제 92 · `v14_mmr.js`·`mmr_v4.js`·`r26_ref.js`·`raid_parties.json`·`data.js` md5 불변 · 07 정식 98팀·MMR v4 표시값 불변. 민감도 기록(재계산 미실시): v4 S2 공급 official98 +14표본(9 TIER1 파티)·제거 0 · v14 공급 셀 648개 중 29개 변동 가능(NON 승격 제외 효과).
- **원장 후**: 표본 5,823 · 유효 **4,866**(−4) · `rollup_excluded` **957** · 파티 3,683(활성 3,544 · deleted 139) · `card_p0_status` CONFIRMED_P0 1,582 / NON_P0_FOUND 1,055 / NO_EVIDENCE 697 / null 2,489.

## v10.6-r37 (2026-12-20) — 5★ 이하 형상 검증 면제(A안 · SCHEMA 1.5.1 · 검증기 v1.17 · 32건 승격) · 06 샘플팩 실물 51장(36+9+6) 통합(88→139 · 60칸 0장 0칸) · UI 4건(공동 보도 대비/표기 · 01 별표 정리 · 타일 키보드) — 스테이징

- 근거: 제미나이 총괄 R1(`work/r37_staging_20261220/gemini_r1_response.md`, Q1~Q17 확정) · 사용자 승인(`A안 + 오늘 UI 4건 묶어 r37 제미나이 설계·스테이징 착수`) · `R37_HANDOFF_AUDIT_REPORT.md` §5·§7 · 수집팀 r35 통합 회신(45장·메타 정리). 작업장 `work/r37_staging_20261220/`(스테이징 전용 — 정본·라이브·공용 마스터 무수정).
- **5★ 이하 형상 검증 면제 A안(Q1~Q9)**: 5★ 포함 32건(유효 29 + rollup_excluded 3)을 `card_p0_status: null → CONFIRMED_P0` 승격 · `portray_source: text_meta_ranking_rule` · `card_p0_basis:["rule_notice"]` · `card_evidence`(BV별 규칙 카드 quote·t·url·path) · `card_judged_by: r37_lowstar_exemption_gemini_r1` · 6★ 96슬롯 `portray: 0` · 5★ 32슬롯 `portray: null` + `portray_exempt: "STAR_LE_5"`. BV별 승격: `BV16nk6zuEao` 9 · `BV1bkJz61E1L` 8 · `BV13SH56QE7B` 8 · `BV1WiNK66ETZ` 3 · `BV1xa1jzsEx2` 4. 규칙 문구 상충(BV13·BV1xa): 영상 규칙 카드 `1.全6星角色均为0塑。`(t=43/44)를 정본 근거로 채택 — 제목/댓글 全0塑는 5★ 0 근거로 쓰지 않음.
- **SCHEMA 1.5.1 · 검증기 v1.17**: `members[].portray_exempt`(enum `STAR_LE_5`, nullable 선택) 신설 · `portray_source` text_meta_ranking_rule 정의 확장 · `card_p0_status=CONFIRMED_P0` 의미 명문화(파티 단위 0塑) · SCHEMA.md 머리말 상태 정정(적용본) · `C53_P0_PORTAY_SCOPE`(6★ 0·면제 null·enum·6★ 면제 금지) · `C54_PORTRAY_SOURCE_ENUM` 신설. 단위 테스트 `test_validator_v17.py` **304/304 OK**(v1.16 회귀 289 + 신규 15). `--ledger-check` **PASS · FAIL 0 · WARN 13**.
- **승격 근거 보강(2026-12-20 수집팀장 최종 마감 회신 · 체리 독립 검증)**: ① `BV1WiNK66ETZ` **댓글 98/98 전수(로그인 협업)** — Drive `1n6vRRnulhd6RBxrwmNB_eXREu_8Saf-_` `comments_98_full.json`(`1QketXHKqOjZ-ORTXmK8T-s57y4Dn1jgW`, md5 `a00d72e6…`) → `work/r37_comments_verify_20261220/` 독립 검증: 총 98(최상위 43·답글 55) · 고정 댓글 **0/98** · UP주 `射线质态` 댓글·답글 **0/98** · 은빛 이글(`小春雀儿`/Eagle)·5★ 이하 형상 언급 **0/98** · 수정/삭제 흔적 0 · 일반 형상 언급 9건(모두 6★ 팀 맥락) → 해당 3건(`SMP-0282`·`SMP-0283`·`SMP-0284`)에 `card_comments_audit`·`card_notes` 기록 · `meta.r37_apply.evidence_addendum` ② `BV13SH56QE7B`·`BV1xa1jzsEx2` **규칙 범위 확정** — 공식 규칙 카드(`1.全6星角色均为0塑。`)가 기준이며 제목·댓글 약칭(`全0塑造`/`全都是0塑`)이 섞인 것(수집팀 공식 확인) · A안(5★ 이하 형상 검증 제외, 6★ 0塑 충족 시 파티 `CONFIRMED_P0` 승격) 확정 기록 · `SCHEMA.md` §5-2 반영.
- **06 화면 샘플팩 실물 51장(36+9+6) 통합(스테이징)**: 표준 **88 → 139장**(일반 78 · 공동보도 61) · 매트릭스 60칸 **0장 0칸**(1장 5칸 · 충분 55칸) · JP 잔여 6장 최종 추가본(`r37_jp6_addendum_20261220`, `work/r37_jp6_verify_20261220/` — SHA-256·해상도·육안 PASS): `regular/2_detail_party/JP` +3(`regular2jp_01~03` 1920×1080·クイック編成 선택 그리드·5칸 게이지·is_assist=false·방송 오버레이 포함) · `joint/7_psychube_card/JP` +2(`EeO3eMlSmLo`·`MyeIBXKLiyc` 1280×720·神秘術 활성·MyeIBXKLiyc 제목 特別観測 미표기 주의) · `joint/6_battle_stat/JP` +1(`PROV-C-EeO3eMlSmLo-t941` 1280×720·統計データ 활성) · 45장(36+9)분: `quality: low_res_verified` 오용 5건 제거 · `1ym8vIZNUyg_35s` 대표 우선(25s 오버레이 비고) · workA 10건 timestamp 보완 · J0 2건 `legacy_stage=joint_summary` · `SCREEN_TYPE_STANDARD.md` **v1.3**(v1.2 EN 7단계 탭 `Arcane Skill` 단수 정정 · v1.3 8-2 JP 앵커 확정·8-6/8-7 JP 보강·§11 마감·stale `_MISSING.md` 2개 제거) · `verify_pack.py` PASS(139행 · 누락 0 · 손상 0).
- **UI 4건**: ① 06 레이드 인덱스 `.nper.joint b`·`.sidx .ib.joint` 라이트 테마 `#1c5a84`(배경 `#efe5d2` 대비 5.91:1 · 다크 `#4f9dd0` 유지) ② `공동보도 → 공동 보도` 화면 노출 11곳 치환 + 08 ex-samples(`catLab`)·06 인덱스(`verDisp`) 표시 레이어 매핑(데이터 값·필터 키·CSS 클래스 불변) ③ 01 탭 `*` 정리 — 애슐링·드레이크·사냥 서약의 마녀 릴리아·나르키소스 `kr:true`(제거) · 에블린·페르히타 유지 · 보스 `탄환의 겨울` `*` 제거(한섭 4.0 12-17) · 4.1 보스 3종 유지 ④ 01 탭 `.owncard` 키보드 Enter/Space(`#own-grid` keydown 위임 · Space 스크롤 방지 · 파티 자동 모드 재렌더 후 `data-own-id` 초점 복원).
- **파생·문서**: manifest `v10.6-r37`·schema 1.5.1 · snapshot `3b23eab222df1b5a4dcb8de7205c87c7` · dataset 7분할·sample.js(3,931행 · 명함 1,019/218/2,694)·cand07 재생성(행 불변) · 정적 3페이지 r37 스냅샷 · README·푸터 v10.6-r37.
- **불변**: 표본 5,823 · 유효 4,870 · 격리 953 · 파티 3,683(활성 3,547·deleted 136) · 삭제 92 · `v14_mmr.js`·`mmr_v4.js`·`r26_ref.js`·`raid_parties.json` 무수정 · 07 정식 98팀·MMR v4 수치·06 명함 카운트 불변(A안 실증).

## v10.6-r36 (2026-12-20) — 이름 정본 정정(레비스→레이비스) · 02 탭 접근성·칩·한자 정리 · 첫 방문 로딩 경량화 — 스테이징

- 근거: 제미나이 총괄 R1(`work/r36_staging_20261220/gemini_r1_response.md`, Q1~Q5) · 사용자 지시 `"레이비르 정정은 하고 / 보류 후보는 제미나이 총괄 협업"` · 2026-12-20부터 GitHub Pages 전용(앱 내 미니앱 동기화 중단). 작업장 `work/r36_staging_20261220/`(스테이징 전용 — 정본·라이브·마스터 무수정).
- **이름 정본 `레비스 → 레이비스`(CHR-124 Rabies)**: `ssot_chars.json` ko/ko_t08=`레이비스`·ko_old=`레비스`(거꾸로 기록 정정) · `tab08.json` name_ko · `ssot.js` CH 임베드(alias 맵 레비스/레이비스 유지) · `specimens.json` SMP-5883 2곳 · `parties.json` ag4_p383 2곳 · `sample.js`·dataset 7분할 재빌드 · 검증기 `NAME_ALIASES += 레비스→레이비스` + 단위 테스트 1건(289/289 OK).
- **02 탭 접근성·칩·한자(R1 Q2~Q4)**: ① `renderRaidBody()` 재렌더 시 `#raid-body` 내부 활성 컨트롤 초점 복원(태그 칩·보스 타일·버전 칩·문자 선택) ② `#chips-raid` 맨 앞 `전체` 칩 신설 — 필터 없음=`전체`만 pressed, 태그 칩 off, 필터 초기화→`전체` ③ `creditKo()` = `射线质态→서셴즈타이` · `幻化凌风→환화링펑`(한자 괄호 제거, `bilibili` 라틴 유지) · 공유 이미지 `images/og-cover-r18.png` 하단 `데이터 출처 · 샤오홍슈 폭우과산일기`(같은 파일명 덮어쓰기).
- **첫 방문 로딩 경량화(R1 Q5 A+C)**: `dataset_p1~p7`(약 26MB) 첫 로드 defer 7개 제거 → 06 하단 `#snew` 첫 펼침 시 순차 동적 로드 · `ownPhotoPreload` boot 즉시 실행 → load 뒤 `requestIdleCallback`(미지원 2500ms) 지연, 사진 저장 시 즉시 트리거 · 01 첫 화면용 `ai1~ai4` 외 시트·중복 요청 제거. `sample.js`는 현행 유지(B 보류).
- **불변**: 표본 5,823 · 유효 4,870 · 격리 953 · 파티 3,683(활성 3,547·deleted 136) · 삭제 92 · SCHEMA 1.5.0 · snapshot `edbc09f3f90c8f8f27846435b2dff2d9` · `v14_mmr.js`·`mmr_v4.js`·`data.js`·`r26_ref.js`·`raid_parties.json` 무수정 · 07 정식 98팀·MMR v4 수치 불변.

## v10.6-r35 (2026-12-20) — SCHEMA 1.5.0 · 검증기 v1.16(C40~C52) · 7단계 화면 기준 · r35 형상 395건(325+70) · SMP-3099↔6312·SMP-1769↔4826 병합 · 이름 정본 통일(태양의 충신·사냥 서약의 마녀 릴리아) · 글린두르 4성 — 스테이징

- 근거: 제미나이 총괄 R5(`work/r35_dryrun_20261220/gemini_r5_response.md`, 드라이런 APPROVED) · R1(`work/r35_staging_20261220/gemini_r1_response.md`, Q1 SMP-4826 물리삭제 A · Q2 글린두르 4성 · Q3 r26_ref 표시 문자열 치환 · Q4 홈 정적 요약 축약). 작업장 `work/r35_staging_20261220/`(스테이징 전용 — 정본·라이브·미니앱·Drive 무수정).
- 규모: **표본 5,825 → 5,823**(물리 삭제 2) · **유효 4,872 → 4,870** · rollup_excluded **953** 유지 · **파티 3,683(활성 3,547 · deleted 136)** · 스키마 **1.5.0** · snapshot `a83e63d941d42770a296a2ae5f305d75`.
- **SCHEMA 1.5.0 · 검증기 v1.16**: 신규 7종 필드(`screen_type` 8종 · `track` · `ui_lang` 5종 · `discard_reasons` 6종 · `adopted_fields` 10종 · `portray_source` 4종 · `is_assist` Boolean) · `kind` 10종(`raid_clear`·`psychube_card` 추가) · `eidolon` 공식 제거 · `euphoria_status` `PRE_RELEASE` 추가 · C40~C52(필드 존재 트리거, `--ledger-check` WARN 13 유지 · `--handoff` 엄격) · `DELETED_SMP_IDS` **92**(SMP-6312·SMP-4826 추가).
- **드라이런 a~e 정규화**: `card_p0_status` 775→3값(`CONFIRMED_P0` 1,162 · `NON_P0_FOUND` 221 · `NO_EVIDENCE` 1,004 · null 3,437) · `eidolon` 76슬롯 → `portray` 72·`is_assist` true 9·null 4 · `RULE_INFERRED` 335슬롯 null 원복 · `PRE_RELEASE` 유효 62슬롯 · r35 325건(strict 21 · ranking 302 · NON_P0 2) 주입.
- **샤드1 실물 프레임 확정분 +70건 = r35 총 395건**: `SMP-1853`(`CONFIRMED_P0` · `portray_source` `gauge_screen` · 4슬롯 portray 0 · `2_detail_party` t=7.5 · `6_battle_stat` t=578.5 캡처·수치) + `BV13SH56QE7B` 6★ 직접 유효 69건(`text_meta_ranking_rule` · `card_p0_basis` [rule_notice, title] · 규칙 카드 `1.全6星角色均为0塑。`) → `text_meta_ranking_rule` 371 · `text_meta_strict` 20 · `thumbnail_meta` 1 · `gauge_screen` 1. 5★ 29건 보류 유지.
- **확정 데이터**: `SMP-3099 ↔ SMP-6312` 병합(SMP-3099 다중 출처 YouTube primary·Bilibili secondary `role` secondary 정규화 · source_author Neko Gamers · NON_P0_FOUND(All P5 제목) · 시각 10:46:21) · `SMP-1769 ↔ SMP-4826` 병합(SMP-1769 정본: clear_time/server_basis 13:36:14→13:56:14 · `数据总览(전체 데이터)` · damage_share 신설 브룸 7,940,913/74.43% · SMP-4826 물리 삭제) · 고아 파티 `ag4_p813`·`C10-SMP-4826` 논리 삭제 · `SMP-1568` 확정(사용자 "썸네일 p0 auto": 자동 · CONFIRMED_P0 · `thumbnail_meta` · 4슬롯 portray 0) · `MSG-01`/`MSG-08` 확인불가 유지 종결 기록.
- **이름 표기 정본 통일**: `태양의 총신`→`태양의 충신`(specimens 339표본 · tab08 9곳 · parties·raid_parties·ssot_chars/ssot.js·note.js·raidindex.js·r26_ref.js·index.html·raid/index.html) · `사냥 훈장의 마녀 릴리아`→`사냥 서약의 마녀 릴리아`(specimens·parties·raid_parties·r26_ref.js·index.html·06 인라인; `릴리아` 본래 캐릭터는 별도 유지, ssot `ko_old`·alias는 구명칭 기록 보존). `r26_ref.js`는 표시 문자열만 치환(payload 깊은 비교 완전 동일 · md5 `1c4394cc…`→`f840710c…`, R1 Q3 승인).
- **글린두르(CHR-026) star 3→4**: 한국 앱스토어 4.0 버전 기록·인벤·GameWith·yuanaruru 위키·Prydwen·Fandom 전원 4성 확인(R1 Q2 승인). `ssot_chars.json`·`ssot.js`.
- **UI·문서**: 홈 정적 요약(`#seo-summary`) 축약(R1 Q4 승인 — 값·링크·표·면책 유지) · index 별칭맵 자기매핑 제거 · 표기 정리 문구 제거 · README 최신화(v10.6-r35).
- **파생 층**: 06 인라인 유효 **3,933 → 3,931행** · 명함 {미확인 2,694 · 명함 1,019 · 비명함 218} · 상한 71 · ≥90M 148 · 186그룹 · cand07 42선 · dataset 7분할 재생성(p1~p7 3.67~3.94MB, 여유 1.30MB↑) · 정적 3페이지 r35 스냅샷 · manifest v10.6-r35·schema 1.5.0.
- **불변**: `v14_mmr.js`·`mmr_v4.js` 무수정 · 07 정식 98팀 MMR(1388.2/522.5)·07 MMR v4 수치 불변 · `data.js`·저장값 87키 보존.
- 검증: v1.16 `--ledger-check` **PASS · FAIL 0 · WARN 13** · 단위 테스트 **288/288 OK** · 고정 회귀·사진·종합 검증 결과는 `work/r35_staging_20261220/R35_PRE_STAGING_REPORT.md`.

## v10.6-r34 (2026-12-19) — v3 26행 병합(9 삭제·15 유지·2 확인불가) · 3건 정정 · 게이지 P0 SOP · 스테이징

- 근거: 제미나이 총괄 R1 판정(`work/r34_staging_20261219/gemini_r1_response.md`) · 사용자 승인 `[추천] 네! 전체 재료 묶어서 r34 제미나이 설계·스테이징 착수해 줘`. 작업장 `work/r34_staging_20261219/`(스테이징 전용 — 정본·라이브·미니앱·Drive 무수정).
- 규모: **표본 5,834 → 5,825** · **유효 4,881 → 4,872** · rollup_excluded **953** 유지 · **파티 3,683(활성 3,549 · deleted 134)** · 스키마 **1.4.1** · snapshot `689d27444b3f3a88c6364fd809f0b6ed`(Area F·R1d 반영 후 재계산).
- **물리 삭제 9**: `SMP-4279·4165·4828·4154·4024·3132·4577·1932·3237`(동일클리어 병합 delete) · 고아 파티 9개 논리 삭제(`T2-SMP-4279`·`T2-SMP-4165`·`C10-SMP-4828`·`T2-SMP-4154`·`T2-SMP-4024`·`NEW-YT-013`·`C5-SMP-4577`·`q071-e2`·`NEW-S2-066`) · deleted_specimens 누적 **90** · next SMP-7548 유지.
- **정정·백필**: SMP-1697·1711·1736·1895·2069·2252·1923·2270·2149·6063·3251·1949·2033·2038·2034·2037·2019·2250·1193(각 표본 `meta.r34_apply.edited` 참조). `source_primary_url`+`source_metadata` 배열은 다중 URL 표본만.
- **3건**: SMP-6007 total 20,615,199·card_p0 CONFIRMED_P0(로스터 5칸 게이지 0점등)·리아논 euphoria null · SMP-3252 score_capped true·cap 200,000,000·card_p0 NON_P0_FOUND · SMP-3099 cap_quarantine 해제·clear_time 2026-09-24 10:46:21. SMP-3099↔6312 중복 후보 보류.
- **SOP v1.13 §5-8-3 · 검증기 v1.15 C35_P0_GAUGE(WARN)** 신설.
- **광상 버전 원칙(R1d)**: 사용자 스티어링 — SMP-6007(레콜레타·J 1광상 / 리아논·미스 스트레인저 BASE) · SMP-1568(울리히 1광상→BASE, 4.1 > 3.6 GL) · SMP-1949(이졸데 1광상 / 베릴·로렌츠·리아논 BASE) · SMP-2019(투스 페어리 1광상 / 노사전·키페리나·리아논 BASE) · 미구현 10표본 40슬롯 BASE · SMP-6063 note 정리 — 53슬롯.
- **이름 레퍼런스(R1b·R1c)**: `ssot_chars.json` alias 제거·`name_status` 추가(134/3/5)·CHR-003 ko `사냥 서약의 마녀 릴리아` · `tab08.json` CHR-003 name_ko 정정 · CHR-013 rnote 문구 정리 · `ssot.js` 재합성 · 06 슬롯 목록 라벨 통일 · 마스터팩 `character_official_names.json`·`character_aliases.json` 신설.
- **파생 층**: 06 인라인 유효 **3,941 → 3,933행** · `meta.dedup` 7→0 · 명함/비명함/미확인 재계산 · dataset 7분할·정적 3페이지 r34 갱신(스테이징).
- **불변**: `v14_mmr.js`·`mmr_v4.js`·`r26_ref.js`·`tab08.json`·`raid_parties.json` 무수정 · 07 정식 98팀 MMR(1388.2/522.5)·07 MMR v4 수치 불변 · 저장값 87키 보존.

## v10.6-r33 (2026-12-19) — 중복 89쌍 중 81건 원장 물리 삭제 · 고아 파티 81 논리 삭제 · 영상 우선 다중 출처 스키마 · 검증기 v1.14 — 실배포

- 근거: 사용자 승인 `[추천] 81쌍 높은 ID 물리 삭제 + SMP-2240·2268 별개 분리 + 고아 파티 81개 논리 삭제 + 검증기 v1.14 + r33 동시 실배포 진행` · 제미나이 총괄 R1(Q1~Q7)·R2(C1~C5) 승인. 작업장 `work/r33_dup_delete_20261219/`(설계) · `work/r33_deploy_20261219/`(실행).
- 규모: **표본 5,915 → 5,834** · **유효 4,962 → 4,881** · rollup_excluded **953** 유지 · **파티 3,683(활성 3,558 · deleted 125)** · 스키마 **1.4.0** · snapshot `12ae2dc0fe891a6a296576df4eb946f3`.
- **물리 삭제 81건**: 중복 89쌍 중 핵심축 일치 81쌍의 높은 ID 81건(`work/r33_dup_delete_20261219/delete81_ids.txt`)을 `specimens.json` 에서 제거. 삭제 전 keep 표본 빈 필드에 `source_author` **74** · `clear_time` **51**(충돌 3건 SMP-1684·2023·2065 제외) fallback 승계. 광상·딜비중 미세 차이는 keep 정본 유지.
- **상충 8쌍**: 7쌍(높은 ID SMP-4279·4165·4828·4154·4024·3132·4577)은 삭제 보류·원문 위임(06 `r[12]=1` 유지) · **SMP-2240↔2268** 은 별개 클리어 2건으로 분리 확정(둘 다 유지, `r[12]=0`).
- **번호 관리**: `manifest.specimen_numbering.removal_policy="physical_delete"` · `deleted_specimens[81]` · `next` **SMP-7548** 유지 · 재사용·재부여 금지. 검증기 **v1.14** `DELETED_SMP_IDS` 81개 C1_SAMPLE_ID FAIL.
- **고아 파티 81 논리 삭제**: 자동 파티 81개 `status="deleted"`(행·`sample_ids` 보존, `merged_into` 미지정, `r33_note`) · `meta.active_count=3558` · `meta.deleted_count=125`(기준선 38↔실제 44 불일치 시정). K-408 기존 dangling 유지.
- **다중 출처(영상 우선) 스키마 1.4.0**: `source_primary_url` · `source_urls`(영상 우선 정렬) · `source_metadata[{url, kind, platform, role}]`(2개 이상 표본만) · platform enum `youtube|bilibili|arca|naver_cafe|other` · 검증기 v1.14 `C34_SOURCE_MULTI`. 실제 병합은 위임 확인 후 r34+.
- **파생 층**: 06 인라인 유효 **4,022 → 3,941행**(`r[12]` 중복 등재 7 · 명함 1,015 / 비명함 215 / 미확인 2,711 · 상한 72 · ≥90M 150) · dataset 7분할 재생성(v10.6-r33) · 홈 정적 요약·정적 3페이지 스냅샷 문구 r33 갱신 · `smp_id_summary.json` `numbering.deleted` 81 신설.
- **불변**: `v14_mmr.js`·`mmr_v4.js`·`r26_ref.js` 무수정 · `tab08.json`·`raid_parties.json` 무수정 · 07 정식 98팀 MMR(1388.2/522.5)·07 MMR v4 수치 불변 · 명함(P0) 1,015 불변 · 저장값 87키 보존.
- 검증: `validate_new_sample.py v1.14 --ledger-check` **PASS · FAIL 0 · WARN 13** · 삭제 번호 재사용 FAIL·다중 출처 규칙 테스트 PASS · 고정 회귀 **107/107 PASS** · 스테이징·라이브 Playwright(390/360/320/1280) 콘솔 오류 0.

## v10.6-r30 (2026-12-19) — r30 최종 편입 v2(전건 격리) — 실배포

- 근거: 사용자 `[피클 지시문] 제미나이 판정 반영: v1.14 예외 기각 · 전건 격리(rollup_excluded: true) 후 r30 마감` + `[추가 지시문] 에이전트 2 C6_ROTATION·C6_RELEASE 최종 6건 반영`(2026-12-19). 작업장 `work/r30_final_v2_20261219/`.
- 규모: **표본 5,915** · **유효 4,962** · **rollup_excluded 953**(기존 268 + 신규 격리 685) · **파티 3,683(활성 3,639)** · 스키마 **1.3.1**(유지) · snapshot `e53cb88e7b9938dfb44a29c44dee4e84`.
- **전건 격리(신규 685)**: `VERSION_NULL_UNVERIFIED` 25(JP26 중 24 + SMP-4572) · `MODE_NULL_UNVERIFIED` 5(SMP-6883·6885·6887·6890·6891) · `CAPTURES_MISSING` 655(에1 304 + 에2 321 + 에4 30 = 둘 다 미확보 623 + captures만 미확보 B형 32). 격리 표본은 `rollup_exclusion_reason`·`rollup_exclusion_subreason`·`rollup_exclusion_detail` 기록, 유효 집계 제외.
- **편입**: SMP-6877~7547(671 — 에3 16 · 에1 304 · 에2 321 · 에4 30) · JP26·JP3 정정 유지 · SMP-3420·2956·3151·1731 r30 스테이징 반영 유지.
- **스키마 재가공·tab08 정본 매핑 반영(근거 보존)**: 에1 BOSS 매핑 15건 · 에2 BOSS·이름 정본 매핑 · 에4 BOSS 15·이름 42슬롯 — 추정·보간 없음(null→BASE 0). 원 근거는 각 표본 `r30_v2_schema` 에 보존.
- **C6 최종 6건**: 해소 SMP-7478·7479(GL 3.6→3.85 · 7479 clear_time 2026-07-27 17:26:24 복원) · 결과창 부재 보류 SMP-7468·7469(clear_time null 유지 · 7469 4.2 후보 확정 보류) · tab08 풀 점검 메모 SMP-7421·7463(tab08.json 무수정). 잔여 FAIL 10 진단 반영: SMP-4566·4568 베릴 1광상 오기 제거(→null 유지) · SMP-7443 3.8→3.85 · SMP-7229 null 유지.
- **불변**: `v14_mmr.js`·`mmr_v4.js`·`r26_ref.js` 무수정 · `tab08.json` 무수정 · cand_C 미반영 · P1 D1 19건·M4 누락 4파티 미확정 명시 · 최종 동결 선언 보류.
- 검증: `validate_new_sample_v13.py --ledger-check` **PASS · FAIL 0 · WARN 13** · 검증 700행 유효 집계(격리 제외 15행) **FAIL 0 · C1_REQUIRED 0** · 고정 회귀 107/107 · 스테이징 30/30.

## v10.6-r29 (2026-12-19) — 에이전트4 v2 847+5 편입 · mane 편성 정정 4건 · C5 B안 3건 · 07 MMR v4 — 실배포

- 근거: 사용자 `[r29 예약 지시]` · `[야간 조건부 사전 승인]` · 제미나이 총괄 **R2 승인(Q1~Q6)** — `명함(P0) 확정 표본만` 공급 필터 교정. 작업장 `work/r29_staging/` · `work/r29_site/`.
- 규모: **표본 5,244** · **유효 4,977** · **파티 3,011(활성 2,967)** · `rollup_excluded` 267 · 스키마 **1.3.1**(유지) · snapshot `201f6e737327c439ec1104003aa7c842`.
- **편입**: 에이전트4 v2 847(`SMP-5500~6346`, 활성 838 + 격리 9) + 신규 5(`SMP-6347~6351`) · mane 편성 정정 3건(`SMP-2078`·`1482`·`1510`) · `SMP-1540` 편성 확인(명함 unknown 유지) · 원본 확인 4건 clear_time 백필(`2151~2154`) · C5 B안 3건(`SMP-2175` 1.4 · `SMP-2573` 3.3 · `SMP-2586` 3.3).
- **제외(차기 보류)**: mane 525(`SMP-6352~6876` + `mane_p*`) — 배치 검증 FAIL 3,251. 번호 6352~6876 미사용 예약, 다음 번호 `SMP-6877`.
- **07 MMR v4**: 셀 공급 필터를 **명함(P0) 확정 표본만**(S2: `card_p0_status∈{CONFIRMED_P0,P0_CONFIRMED,P0_VERIFIED,ALL_P0}` 또는 구간 `card_status=VERIFIED`)으로 교정 → r28 원장 재계산 `v14_mmr.js` 98/98 diff 0.0 재현. TIER1 51파티 4게이트 PASS(MAE 46.735 · 적중률 80.39% · ρ +0.8933 · min_n_anchor 3) · TIER2 47파티 배지 분리. `data/inline/mmr_v4.js` 신설 · `v14_mmr.js` 무수정.
- 검증: `validate_new_sample.py v1.12 --ledger-check` FAIL 0 · 단위 테스트 ALL OK · Playwright 1280/390/320 통과.

## v10.6-r28 (2026-12-19) — 마스터원장 v3 병합(01a 채택표 · 01b~01d 편입) · QA 백필 9표본 · R27 UI/SEO 잔여 6건 — 실배포

- 근거: 사용자 `[r28 병합·패치 방향 확정 회신]`(2026-12-19) · `[r28 R2 실배포 승인]` · 제미나이 총괄 **R1 승인(Q1~Q8)** · **R2 [협업 종료 선언]**. 작업장 `work/r28_staging/` · `work/r28_site/`.
- 규모: **표본 4,392**(r27 3,118 + 01b 336 · 01c 348 · 01d 590 = 1,274 신규 편입) · **유효 4,134** · **파티 2,158(활성 2,114)** · `rollup_excluded` 258 · 스키마 **1.3.1**(유지) · snapshot `342f2f03b958bba60e28aced750bcf6c`.
- **01a(1,019건) 필드별 채택표**(`r28_01a_field_adoption_table.csv` 242행): r27 정본 베이스 유지 — v3 개선 채택은 clear_time 40 · total_damage 6 · damage_share 신규 47 · capture_path 7. r27 승인분(`euphoria_rule_inferred` 331 · `score_capped` 21→`60` 전체 · `dealer_top_mismatch` 22 · `cap_*` · `euphoria_normalized_from` 531 · `SMP-2278` 근거 note) 전원 보존.
- **보류 유지**: `SMP-2151·2152·2154`(r27 값) · `SMP-2213`(r27 정본 `103,278,556`, `score_capped:false` — 사용자 확정 A) · `SMP-2544`+C5_PERIOD 7건(clear_time r27) · DUAL→REVIEW 슬롯 null. v3 신규 메타 스키마·회원 인적 변경 9표본·damage_share 값 변경 32표본 보류.
- **party_id 재배정 28건 중 27건 수용**(`SMP-2888` 제외 — `K-153-u1` 유지). `C3_EUPH_CONFLICT` 36→4 잔여(`SMP-2114·2249·2254·2320`)는 사용자 결정으로 현행 유지. `SMP-2104` `mode: 공동 보도` 수용.
- **중복 3자 대조**: `01b SMP-3128` = r27 `SMP-1928`, `01b SMP-3121` = r27 `SMP-2044` — 정본 `SMP-1928`·`SMP-2044` 유지, `SMP-2774·2788·3121·3128` `duplicate_of`+`rollup_excluded` 격리.
- **플랫폼 135 QA 백필 9표본**: clear_time 6(`2888·2889·2890·2892·2893·2916`) · damage_share 3(`2858·2863·2895`, `platform_135_QA/…` 경로). `01e_HOLD` 6건은 HOLD 미편입.
- **R27 UI/SEO 잔여 6건**: `data/inline/data.js` 514.6→522.5(8곳) · `sitemap.xml` lastmod 2026-12-19(4) · 정적 3페이지 `<title>`+`og:title` 버전 제거 · `08 bossHTML` alt 보완 · `ownLightSync → own-party-desc` 동기화 · 오탈자 3곳. 버전 표기 `v10.6-r27` → `v10.6-r28` 일괄 갱신.
- **파생 층 재계산**: 06 인라인 **3,195행**(이상치 143 · 원문 직접 2,414·파티 행 상속 781) · dataset.js 5분할(미니앱 5,120KB/파일 제한) · 07 참고 `r26_ref.js` rev r28 · 01 참고 풀 재계산.
- **불변**: `v14_mmr.js`(정식 98팀·정식 MMR) 무수정 · 로컬 저장값 87키 보존 · 정적 3페이지 표 값(r23 스냅샷) 불변(문구·버전만).
- 검증: `validate_new_sample.py v1.12 --ledger-check` **FAIL 0 · WARN 12** · 단위 테스트 **253 OK** · Playwright 스테이징 1280/390/320 통과.

## v10.6-r27 (2026-12-18) — 총괄 심의 5건 · 최신 메타 확보분 · UI 8건·tab08 영문명 통합

- 근거: 사용자 `[총괄 회신] R27 심의 안건 5건 결정 + witness_turns 질의 답변 + 최신 확보분 공유`(2026-12-18 11:59) · 제미나이 총괄 **R1 승인(Q1~Q8 전건)**. 작업장 `work/r27_merged_stage/` · `work/r27_site/` · `work/r27_ui_tab08_staging/`.
- 규모: **표본 3,118 그대로**(신규 없음 · `SMP-2774` 논리 격리) · **유효 2,874**(rollup_excluded 244) · **파티 917(활성 873)** — 구성 변경 1건(`NEW-534`) · 스키마 **1.3.1** · snapshot `3c25c102d8e413468b75a59c48217321`.
- **안건 1 — P0 확정 23표본 50필드**: 육안검증 딜표 7표본(28필드)·30파트 mismatch·체크시트 2건 반영. `SMP-1868`·`SMP-1914`의 흐린 `clear_time`은 **보류 유지**. `total_damage`가 1만 격자가 아닌 3표본(`1457`·`1585`·`1588`)은 `score_precision=raw_integer`로 바꿔 v1.12 C18을 통과시켰다(원문 화면 정수 그대로).
- **안건 2 — 광상 규칙 채움**: `SINGLE→1광상` **331슬롯**만 `euphoria_status=RULE_INFERRED`(+`euphoria_rule_inferred`)로 반영 — **VERIFIED 승격 없음**. `DUAL→REVIEW` 24슬롯(2광상 22·1광상 1·BASE 1)은 총괄 결정대로 **null 보류**(01a 감사본의 REC_APPROVED 확정도 이번에는 반영하지 않았다).
- **안건 3 — 상한 표기 47행**: `score_capped=true` 전수 통일(A 20·B 5·C 22) · `cap_damage`(=표기 상한)·`cap_basis` 기록 · `total_damage` 원문 유지 · 4인 합은 `damage_share_sum` **25행**(A·B)로 보존 · `SMP-2032·2038·3099`는 `cap_quarantine`(4인 합이 상한의 2~6배, 기계적 치환 금지) · B형 5행(`1578·1968·2022·2305·3106`)은 `cap_flag_only`.
- **안건 4 — 딜러≠피해 1위 22표본**: 포지션 교체 없음. `dealer_top_mismatch`·`dealer_top_mismatch_detail` 기록 + 06 표본 행 flags `m`(`1위≠딜러`) 배지(데이터·UI). 07·04 미노출(총괄 Q5).
- **안건 5 — '미광상' 531슬롯 → BASE**: 189표본 531슬롯 정규화, `euphoria_normalized_from`·근거 문구 `→ 광상 없음(BASE)` 통일. `euphoria_status`는 보존(VERIFIED 326·UNVERIFIED 205). `bili_card_r3` 57표본 필드 검사 — 26표본은 표본 내 1·2광상 보유, 31표본은 미보유(카드 축, UNVERIFIED 유지).
- **최신 메타 확보분**(Drive `raid-additional-captures-20261218`·`raid-priority-captures-20261218`, 읽기 전용): `SMP-3087·3090·3092·3093` clear_time 복구 + 3087·3090 전투통계 피해량 4필드 + 캡처 연결 · `SMP-2278` 4인 확정(**키페리나** 4,389/0.03%, 기믹 即興咒語 392,404/2.26% 제외 · `NEW-534` slots·party_name 갱신) · `SMP-2774` `duplicate_of=SMP-1928`+`rollup_excluded`(총점·clear_time·4인 전건 일치) · `SMP-2788`은 팀 SMP-3121 동일 런 비고만.
- **UI 8건 + tab08 영문명**(기존 제미나이 R1 승인분 통합): 04 범위/표 필터, 05·03 범위·0건 안내, 06 통계·cbasis, 07 컷 예시, 홈 정적 요약, `/mmr/` 20위, 02 URL·칩·그래프 라벨·`window.RV`. `tab08` BOSS-25 `name_en=Insatiable Bloodsucker Type II` · BOSS-29 `name_en=Remains of the Era`.
- **파생 층 재계산**: 06 인라인 **2,226행**(이상치 119 · 직접 1,445·상속 781) · 07 참고 `r26_ref.js` rev r27 **265행**(2순위 33·3순위 178·4순위 51·값 없음 3) · 01 참고 풀 4.2 **4**·4.1 **14**·4.0 **32**(광상 정규화로 참고 단위가 등록 파티와 겹쳐 감소 — 총괄 Q7 승인).
- **불변**: `data/inline/data.js`·`v14_mmr.js`(정식 98팀·정식 MMR) 무수정 · 정적 3페이지 표 값(r23 스냅샷) 불변(문구·버전만) · 로컬 저장값 87키 보존.
- **미반영(보류)**: P1 슬롯 순서 11·근거 문구 81·인적 2, 파티 재배정 28표본, C13 추정 17표본 — 총괄 Q8 승인 범위.
- 검증: `validate_new_sample.py v1.12 --ledger-check` **FAIL 0 · WARN 12** · 단위 테스트 253 OK · Playwright 스테이징 60/60 PASS.

## v10.6-r26 (2026-12-17) — r25 premerge_final 병합 + r25 설계 구현 + r24 검수 수정 통합

- 근거: 사용자 최종 지시 2026-12-17 «실배포까지 다 해줘» · «제미나이 권고안이 나의 승인이야» · «둘 다 r26으로 수집팀꺼랑 합쳐서 실배포까지 마쳐». 제미나이 총괄 R1(병합·설계) → R2(무결 검증) 승인 — `work/r26_merged_stage/logs/`.
- 규모: **표본 2,099 → 3118**(`SMP-2101`~`SMP-3119`, 1,019표본 append · 결번·중복 0) · **파티 510 → 917**(K-153-u1 + 신규 최소 파티 406 · 활성 873 · 삭제 44) · RP 328 그대로 · 스키마 **1.3.0**.
- **병합 전 정정 반영**: `SMP-2888` party_id `K-153-base` → **`K-153-u1`**(split_from K-153, 포지션은 원장 K-153과 통일 — 안조 날라 딜러 / 37·플러터 페이지 서폿 / 키페리나 탱커; 37 BASE·안조 날라 null 유지), `SMP-2228` 카카니아 포지션 서폿 → 탱커(격리 표본, 정본 SMP-2472와 통일), `SMP-2472` 캡처 2건 연결, `SMP-2736`·`SMP-2748` 중복 `arcanum` 캡처 제거.
- 신규 표본 captures 경로 `captures/…` → `work/r25_team_handoff_pack/captures/…` 정규화(285건). tab08.json 은 구 보스 `name_ko`·별칭 보완본(작업트리 = r25 수집팀 인계본, md5 `1c21f2c2…`)을 포함.- 신규 파티 406개는 `party_archetype` 미지정·`verification_status` UNVERIFIED 최소 정의(자동 조합 파티명·sample_ids). 기존 정본 2,099행 값·점수·판·모드·보스·4인·상태는 변경 0건.
- **불변**: `data/inline/data.js`·`v14_mmr.js`(정식 98팀·정식 MMR 1순위) 무수정 · 로컬 저장값 87키 보존.
- 검증: `verify_r26.py` + `validate_new_sample.py --ledger-check` — `logs/`.

## v10.6-r24 (2026-12-16) — 배치1+2 보완본 + r24 수용 423행 원장 병합 (샤드 1)

- 근거: 사용자 지시 2026-12-16 «4개 샤드» 중 **샤드 1** · 제미나이 총괄 **R1 승인(Q1~Q12) → R2 `[협업 종료 선언]`** (`work/r24_merged_stage/logs/`). **배포하지 않았다**(실배포는 샤드 4).
- 규모: **표본 1,676 → 2,099**(`SMP-1677`~`SMP-2100`, `SMP-2095` skipped) · **파티 326 → 510**(신규 184 · 활성 466 · 논리 삭제 44) · RP 328 그대로 · 스키마 **1.2.9**.
- **값 무변경**: 정본 1,676행의 `total_damage`·`version`·`mode`·`boss_name`·`raid_name`·`server`·`party_id`·`rank`·`sample_type`·`is_raid_ranking`·`rollup_excluded`·`duplicate_of`·`verification_status`·`score_precision`·`dpr`·`dealer_afflatus_hit`·`assigned_party_id`·`parent_party_id`·`raid_room`·`raid_room_role`·`members` **차이 0건**.
- 입력 1(배치1+2 보완본)은 증거를 더한다 — `damage_share` +1,094 · `damage_share_status` +1,104 · `version_evidence` +727 · `source_author` +752 · `card_p0_*` +644 · `score_evidence` +439 · `captures` 신규 11행 · 로컬 캡처 93장.
- **증거 복원**: 입력 1이 `captures`를 비운 7행의 정본 카드 캡처 8장 복원 · 정본 `note` 353행 보존 병합 · 아카 7행의 단일 `02.webp`는 3장 세트(result/battle_stat/detail)로 대체(중복 증거 방지).
- **`C33_SOURCE_IMAGE` 33건 해소**: 15표본의 `source_images[]` 문자열 → 객체(`url`·`role`·`platform:"arca"`·`original:true`·해상도·`capture_path`).
- **`SMP-1581`·`SMP-1584` `battle_stat_01.webp` 부재 2건 해소**: 원본 영상(2WCVZI3DrzA 1,891.0s · MCLbk28T_Q8 1,215.6s)에서 `전투 데이터/데이터 전체 보기` 패널을 재캡처(1280×720 q92, 37,358B / 46,950B). 화면 판독값이 기록된 `damage_share`와 일치 — **값 변경 없음**.
- **아카 14건 `Σ damage_share ≠ total_damage`**: 값 변경 없이 `damage_share_note`에 배율·성격만 기록(같은 성격이 r24 185행 중 122행 — 결과창 점수와 전투 데이터 누적 피해는 다른 축, 규칙 확정은 후속).
- **`SMP-1914` 정정 반영**: `K-352` 4번 슬롯 `에즈라·탱커·2광상 → 플러터 페이지·서폿·미광상`, 파티명 갱신(`sample_ids` `SMP-1914` 유지).
- **번호**: 수용 423건은 부여 번호 고정. `HOLD-001~117`의 `legacy_sample_id` 97건과 겹치므로 HOLD 승격 시 `SMP-2101`부터 새 번호(재번호 금지 원칙).
- **불변**: 07 MMR `data/inline/v14_mmr.js` 동결 · `/dpr/`·`/raid/`·`/mmr/` 무수정 · 06 화면 원천 `#sampleData` 인라인(983행) 재생성 안 함 → 07 점수·순위·정적 3페이지 상위5 불변.
- **샤드 4 인계 필수 1줄**: `index.html:15594` 의 `reg['v10.6-r23']` 폴백 목록에 `'v10.6-r24'` 추가(06 하단 «신규 등록» 블록이 registry를 읽는다).
- 검증: `verify_r24.py` + `validate_new_sample.py --ledger-check`(FAIL 0) · `--strict-files --allow-existing`(정본 대비 증가 0) — `out/verify_results.json`.

## v10.6-r23 보완 패치 (2026-12-15) — ④번: 빌리빌리 89건 명함(P0) 단서 판정

- 근거: `work/r24_card_check_112/out/shard1_results.json`(45건) + `shard2_results.json`(44건) → `work/r23_patch_bili89/in/bili89_combined.json`. 제미나이 총괄 **R1 승인 → R2 `[협업 종료 선언]`**. **버전 `v10.6-r23` 유지**(보완 패치) · **배포 없음**(본 미니앱·GitHub Pages·`index.html` md5 불변).
- 기준: **SOP v1.8 §5-8** — 원문의 직접 0형상 표기만 인정하고, `低配`·`平民`·공란·«화면만» 으로는 추론하지 않는다. 사용자 확정(2026-12-15)으로 **`塑`가 빠진 약칭 `全0`/`全零` 도 명함으로 인정**한다.
- 결과: **CONFIRMED_P0 83 · NON_P0_FOUND 1 · NO_EVIDENCE 5**(합 89). 기존 `card_status`(카드 판정 신뢰도) 축은 **무변경** — P0 판정은 `card_p0_status` 별도 필드(§5-8-4 금지 5). 표본 수·4인·파티·RP 번호·점수 모두 무변경. 백업 `backup/r23_bili89_pre/`.

### 1. CONFIRMED_P0 83건 (P0-CONFIRMED)
- 직접 표기 66건(제목·설명·태그·업로더 고정댓글) + **약칭 승격 17건**. 표본마다 `card_p0_status`·`card_p0_basis`(근거 필드)·`card_evidence[]`(원문 발췌·번역 금지)·`card_evidence_source`·`card_judged_by=bilibili_text_scan`·`card_judged_at` 기록.
- 약칭 17건(샤드1 11 · 샤드2 6): `SMP-0020`, `SMP-0021`, `SMP-0022`, `SMP-0023`, `SMP-0024`, `SMP-0089`, `SMP-0249`, `SMP-1133`, `SMP-1134`, `SMP-1135`, `SMP-1179`, `SMP-1455`, `SMP-1457`, `SMP-1460`, `SMP-1461`, `SMP-1486`, `SMP-1600`

### 2. NON_P0_FOUND 1건 — `SMP-0088`(q034) (P0-NON)
- 업로더 고정댓글 `塑造一纸其余零` = **纸信圈儿(플러터 페이지) 1형상**, 나머지 0. 제목 `等效全零` 는 «0형상과 동등» 이라는 뜻이라 0형상 표기가 아니다(§5-8-2).
- `card_p0_status=NON_P0_FOUND` · `rollup_excluded=true` · `rollup_note="비명함(플러터 페이지 1형상) 확인으로 제외"`. **표본 자체는 유효** — 삭제·점수 변경 없이 명함 기준 집계에서만 뺀다. q034 는 `raid_parties` 방 연결이 없어 RP 변경도 없다.
- 4인 광상(`euphoria_state`)은 원문 `euphState` 근거(USER_CONFIRMED)를 그대로 보존 — 비명함 확정으로 광상을 덮어쓰지 않는다.

### 3. NO_EVIDENCE 5건 — 기록만 (P0-NOEV)
- 제목·설명·태그·고정댓글에 직접 단서가 없고 화면 판독(전투·결과·전투 데이터)에도 형상 UI 가 없다. **원장 삭제 없이** `card_p0_status=NO_EVIDENCE` 로 미확인 유지 — `SMP-1433`, `SMP-1540`, `SMP-1577`, `SMP-1578`, `SMP-1631`

### 4. 재생성·검증
- `dataset.js`·`dataset_p1/p2.js`·`manifest.json`·`resolution_v11.json` 재생성 · 스냅샷 `47b4f09adbab1101a75a28a3b509ce8d` · 스키마 **1.2.8**(`card_p0_status`·`card_p0_basis`·`card_evidence` 문서화).
- `specimens.meta.card_p0` 에 판정 분포·승격 목록·비명함·미확인 목록 기록. `manifest.counts` 에 `specimens_card_p0_*` 추가.
- 검증: `work/r23_patch_bili89/verify_bili89.py` → `out/verify_results.json` 전건 PASS · `validate_new_sample.py --ledger-check` PASS.


## v10.6-r23 보완 — 유튜브 보류 6건 결과창 재판독 (2026-12-15) — R24 6건 정정·플래그 해제

- 근거: `work/r24_youtube_review6/{findings6.json · report.md}` — 제미나이 총괄 **R1 승인 · R2 `[협업 종료 선언]`**. **버전은 `v10.6-r23` 유지**(R24 승격 아님) · **스키마 1.2.7 유지** · **배포하지 않았다**(본 미니앱·GitHub Pages·`index.html` 무변경).
- 백업: `data/current/backup/r23_yt6_pre/` · 도구: `work/r23_patch_yt6/{apply_yt6.py, verify_yt6.py}`
- 방법: YouTube 전 구간 스토리보드(5~10초 간격)·설명란·고정댓글·결과창 캡처 + maxres 썸네일 대조 → **6편 모두 영상 1편 = 클리어 1회**(BATTLE 1/1) 확인.

| 표본 | 반영 전 total_damage | 반영 후 | 차이 | 해제 플래그 | 결과창 |
|---|---|---|---|---|---|
| `SMP-1575` | 6,626,000 | **6,655,310** | +29,310 | `PENDING_RUN_IDENTIFICATION` | 6,655,310 |
| `SMP-1587` | 45,851,000 | **45,851,239** | +239 | `PENDING_RUN_IDENTIFICATION` | 45,851,239 |
| `SMP-1597` | 49,000,000 | **49,569,268** | +569,268 | `PENDING_RUN_IDENTIFICATION` | 49,569,268 |
| `SMP-1590` | 41,000,000 | **41,261,093** | +261,093 | `PENDING_RUN_IDENTIFICATION` | 41,261,093 |
| `SMP-1582` | 10,048,199 | **12,823,776** | +2,775,577 | `UNVERIFIED_SCREEN` | 12,823,776 |
| `SMP-1580` | 14,700,000 | **14,727,825** | +27,825 | `UNVERIFIED_SCREEN` | 14,727,825 |

### 1. 판독 함정 3종 (원장이 걸렸던 지점)
- **카운트업 애니메이션**: 결과창 숫자는 낮은 값에서 최종값까지 올라간다. `SMP-1575` 는 6:20 이 6,626,408, 6:23 이 6,655,310 — 한 프레임 판독이 중간값을 최종값으로 만든다.
- **정산 전 현재 스코어**: 전투 종료 직후 하단 «현재 스코어» 는 최종 기록이 아니다(1587 +101,330 · 1597 +101,123 · 1590 +28,242). `SMP-1590` 은 `合計 39,261,093 + ボーナス 2,000,000 = 41,261,093` 구조로 **최종 기록에 클리어 보너스가 포함**됨을 보여준다.
- **전투 중 표시값**: `SMP-1582` 의 원장 1004.8 / 10,048,199 은 전투 중 툴팁·평가 표시값(썸네일 장면)이었다.

### 2. 값 처리
- 6건 모두 `total_damage`(1단위 정수) 를 결과창 실측 정수로 두고 `score_precision=raw_integer` 로 올렸다. 만 단위 반올림은 화면 표시에서만 한다(1.2.7 규칙 그대로, 스키마 버전 불변).
- 정정 5건(`1575`·`1597`·`1590`·`1582`·`1580`)은 `score_correction{before, after, delta, cause, audit, evidence}` 로 감사 로그를 병기했다. `SMP-1582` 는 **1282.4 → 1004.8(R19) → 1282.4(R24)** 의 역방향 정정 이력을 그대로 남겼다.
- `SMP-1587` 은 원장값(4585.1)이 결과창 최종 기록과 일치해 **점수 유지** — 플래그가 비교한 45,749,909 는 정산 직전 현재 스코어였다. `total_damage` 만 45,851,000 → 45,851,239(실측 정수)로 정밀도를 올렸다.

### 3. 플래그 6건 해제 + 결과창 캡처
- `FLAG_SCORE_PENDING_RUN_IDENTIFICATION` 4건(`1575`·`1587`·`1590`·`1597`) · `FLAG_SCORE_UNVERIFIED_SCREEN` 2건(`1582`·`1580`) → `score_discrepancy_flag_released{flag_before, screen_final, screen_at, capture, reason, basis}` 로 근거를 남기고 note 에서 해제.
- 결과창 캡처 **6건** 연결(`caps/SMP-1575_sb_0625` · `SMP-1587_sb_2040` · `SMP-1597_sb_2050` · `SMP-1590_result_4503` · `SMP-1582_result_1900` · `SMP-1580_result_2452`) — `work/r24_youtube_review6/caps/`. `SMP-1587` 은 브리프에 캡처 지시가 없었으나 플래그 해제의 직접 물증이라 제미나이 R1 Q4 승인을 받아 같이 연결했다.
- `SMP-1582`·`1580` 의 «영상 내 점수 미노출» 판단은 결과창 부재가 아니라 **구간 확인 누락**이었다.

### 4. 규모·검증
- 표본 1,676(무변경) · total_damage 1단위 정수 10 → **15** 건 · 10k_1dp 1474 → **1469** 건
- `dataset.js`·`dataset_p1/p2.js`·`manifest.json`·`resolution_v11.json` 재생성 · 직전 스냅샷은 `manifest.snapshot_r23_yt6` 로 보존
- `work/tools/validate_new_sample.py --ledger-check --ref-dir work/gh-pages-reverse1999-dpr/data/current` PASS · `work/r23_patch_yt6/verify_yt6.py` 전수 PASS


## v10.6-r23 점수·총 피해량 1단위 일원화 — `current3_total_damage_unify_patch` (2026-12-15)

- 근거: 체리부리미님 지시(handoff `🛠️-레이드-점수-총-피해량-통합-total_damage-일원화`) · 제미나이 총괄 **R1 Q1~Q8 전면 승인**. **버전 `v10.6-r23` 유지** · **스키마 1.2.6 → 1.2.7** · **배포하지 않았다**(본 미니앱·GitHub Pages·`index.html` 무변경).
- 백업: `data/current/backup/r23_total_damage_unify_pre/` · 도구: `work/total_damage_unify/{apply_unify.py, verify_unify.py}`

### 1. 표본 `score` 폐지 · `total_damage` 1단위 정수 일원화
- `score`(만 단위 표시값)를 표본에서 제거하고 `total_damage` 하나로 모았다. 만 단위 표시는 화면에서만 `(total_damage/10000)` 반올림.
- 처리 내역: 1단위 실측 정수 유지 **78건**(`score`×10000 표시값과 일치 68 + `score`보다 정밀 10) · `score`만 있어 ×10000 환산 969건 · `total_damage`가 만 단위라 ×10000 환산 572건 · 값 없음 53건.
- 결과: `total_damage` **1,623건 정수**(null 53건) · 범위 1,026,000~103,422,300.

### 2. `total_damage`가 만 단위로 저장돼 있던 572건
- `ice_long` 218 · `ice_mid` 213 · `raid` 141 — 값이 569~10,342(만)로, 1단위 누적 피해가 아니었다(`raid`는 `extra_scores.b1+b2+b3` 합과 일치). **×10000 환산** 후 `score_precision` 기록.
- 20,000 미만을 만 단위로 판별(1단위 실측 최소 5,690,000 · 만 단위 최대 10,342 → 겹침 0).

### 3. ×1000 오기 4건 정정 (`SMP-1673`~`1676`)
- `SMP-1673` 1,401,000 → **14,010,000** (카드 인쇄 1401W)
- `SMP-1674` 1,332,700 → **13,327,000** (카드 인쇄 1332.7W)
- `SMP-1675` 2,558,900 → **25,589,000** (카드 인쇄 2558.9W)
- `SMP-1676` 1,444,000 → **14,440,000** (카드 인쇄 1444W)
- 원인: `work/r23_patch_part1/apply_part1.py:196` 의 `round(score * 1000, 4)` 곱수 오기(카드 인쇄값×10000 이어야 함). 카드 총점·방 합 검산과 일치하도록 정정하고 `total_damage_before`·`total_damage_fix_basis`·note 에 이력을 남겼다.

### 4. `score_precision` 신설 (출처 정밀도)
- `raw_integer` 10 · `10k_4dp` 1 · `10k_2dp` 138 · `10k_1dp` 1474 · `10k_unit` 0(예약).
- 원문 인쇄값 보존 필드(`extra_scores` 방 점수 · `rank_card` · `video_labels…score_printed`)는 스크린샷 대조용이라 **만 단위 그대로 무변경**.

### 5. RP `rooms[]` 정합
- 방 800곳의 `score`(만) → `total_damage`(1단위 정수) + `score_precision`. 점수 없는 방 78곳은 null 유지. `sample_id=null`(shared_clear) 방도 값은 환산.
- 검증: 연결 표본과의 허용 오차 = 두 격자 중 큰 값(방 100/1,000 · 표본 1/100/1,000).

### 6. 파생물·검증
- `dataset.js`·`dataset_p1/p2.js`·`manifest.json`·`resolution_v11.json` 재생성 · 직전 스냅샷은 `manifest.snapshot_r23_total_damage_unify_pre` 로 보존.
- 검증기 `work/tools/validate_new_sample.py` v1.8 → **v1.9**: C1 템플릿 `total_damage`+`score_precision`, C7 중복 허용 오차를 피해 단위로 환산, **C18_TOTAL_DAMAGE 신설**(정수·precision enum·격자 일치·`score` 잔류·방↔표본 일치). `--ledger-check` FAIL 0 유지.


## v10.6-r23 마감 정비 — `current3_cleanup_patch` (2026-12-15)

- 근거: `work/remaining_unconfirmed_audit/{report.md §7 · items.json}` — 제미나이 총괄 **R1 Q1~Q7 → R2 전건 승인 · `[협업 종료 선언]`**. **버전은 `v10.6-r23` 유지**(R24 승격 아님) · **스키마 1.2.5 → 1.2.6** · **배포하지 않았다**(본 미니앱·GitHub Pages·`index.html` 무변경).
- 백업: `data/current/backup/r23_cleanup_pre/` · 도구: `work/r23_patch_cleanup/{apply_cleanup.py, verify_cleanup.py}`

### 1. 논리 삭제·병합 파티 참조 이관 (LD-01)
- 미격리 **35건** + `SMP-1451` = **36건** `party_id` → `merged_into` 목적 파티. **점수·보스·4인·광상 값 무변경**.
- `SMP-1451` 은 광상 표기 차이(`갈기 모래 BASE ↔ 2광상`)를 note 로 보존하고 이관 · `SMP-1572` 는 표본 `null` 유지(`v85_auto37` 소스 특성).
- 이미 `duplicate_of` 로 격리된 12건은 값·참조 보존 → 집계에 살아 있는 표본이 삭제 파티를 가리키는 건 **0건**.

### 2. RP 단위 «(카드, 팀)» 개편 + 카드 전용 A 미반영 34방 (A-34)
- **RP 23건 신설**(`RP-0306`~) — 34방 전부 «같은 파티·점수·보스·4인» 행이 이미 있어 **신규 표본 0건**.
- 카드 1장 안에서 방마다 팀이 갈리는 카드 6장은 **(카드, 팀) 단위로 분리**. 방 점수는 카드 인쇄값 그대로, 표본 소유는 팀 1곳만 — 다른 팀 RP 는 `shared_clear:<표본>` 로 점수만 공유.
- 기존 RP 가 이미 참조하던 방은 표본 소유만 새 (카드, 팀) RP 로 옮기고 이전 RP 는 `shared_clear` 로 되돌림. 레거시 단일 방 RP 5건은 같은 팀·같은 카드·같은 방의 (카드, 팀) RP 가 정본이 되어 `status=duplicate`(방·표본 기록 보존).
- `SMP-1648`(K-194)·`SMP-1669`(K-181) 4인 «불일치» 는 불일치가 아니었다 — 방 단일 카드의 队伍组成 이 원장 4인과 일치. 두 표본에 **단일 방 RP** 를 붙이고 `RP-0304.b3`·`RP-0305.b2` 는 `shared_clear:<표본>` 으로 복원.

### 3. 상태 어휘 정규화 (3묶음)
- RP `status=null` **33건** → `duplicate` 8건(`RP-0158`→`RP-0157`, `RP-0168`·`RP-0169`→`RP-0166`, 레거시 단일 방 대체 5건) + `active` 25건. `RP-0166` 은 b1·b2·b3 을 모두 갖도록 병합.
- 파티 `CONFLICT` **12건**(6쌍 `q013/q013-base`·`q029`·`q030`·`q053`·`q055`·`q056`) → `VERIFIED`(광상 단계만 다른 별도 파티 · 사용자 확정 2026-12-12 근거 기록).
- 논리 삭제 파티 **36건** `verification_status` → `MERGED`(`verification_status_before_r23_cleanup` 보존).

### 4. 이월 2건
- `SMP-1130`·`SMP-1210` → `version_verification=RANK_CARD`(카페 149894 카드 인쇄값 일치).
- `SMP-1243` — 총점 카드(25.webp)·게시물 표·`raid_data` 가 모두 1381.2, 1309.6W 는 **이전 런 단일 카드** → 원장값 유지 + `[FLAG_SCORE_DISCREPANCY]` 해제. `SMP-1020`·`SMP-1125` 는 정책상 URL 미부착 유지.

### 5. 규모·검증
- 표본 1,676(무변경) · RP 305 → **328**(활성 293 · 중복 35) · 파티 326 · 스키마 **1.2.6**
- `dataset.js`·`dataset_p1/p2.js`·`manifest.json`·`resolution_v11.json` 재생성 · 직전 스냅샷은 `manifest.snapshot_r23_cleanup_pre` 로 보존
- 검증기(`work/tools/validate_new_sample.py` v1.8): `C14_DELETED_PARTY_REF`·`C15_RP_STATUS`·`C16_ROOM_OWNERSHIP`·`C17_RP_CARD_TEAM_DUP` 추가(기존 C1~C7 회귀 유지)


## v10.6-r23 보완 패치 — 중복 5건·RP 37방 (2026-12-15) — R24 준비 C·D·M·N(+B)

- 근거: `work/r24_unconfirmed_judgment/report.md` §4(신규 발견) — 제미나이 총괄 R1·R2 `[협업 종료 선언]`, Q-N1(a)·Q-N2(a)·Q-N3·Q-C(a)·Q-D(조건부 a)·Q-M(a)·Q-B(a). **버전은 `v10.6-r23` 유지**(R24 승격 아님). **배포하지 않았다**(본 미니앱·GitHub Pages·`index.html` 무변경).
- 백업: `data/current/backup/r23_dups37_pre/` · 도구: `work/r23_patch_dups37/apply_dups37.py`·`verify_dups37.py`

### 1. 숨은 중복 5건 격리 (R24-N, SMP-1651~1655)
- `SMP-1652~1655` 의 보스명이 «급성 선홍증·Ⅱ형»(BOSS-25, 3.9 출시)인데, 카드 4장은 전부 «急性猩红症»(Ⅱ型 없음, BOSS-17)를 인쇄한다(`work/evidence_webp/bilibili/BV1EaTy6yEx3/card_16·12·08·04.webp`). 그 1글자 오기가 **같은 클리어의 이중 등재 5건**을 중복 검출 그물에서 빼돌렸다.
- **SMP-1651** → `SMP-1621` 정본 · 보스명 동일 · 모드 불일치 기록(정본 자동)
- **SMP-1652** → `SMP-1622` 정본 · 보스명 «급성 선홍증·Ⅱ형» → «급성 선홍증» · 모드 불일치 기록(정본 자동)
- **SMP-1653** → `SMP-0431` 정본 · 보스명 «급성 선홍증·Ⅱ형» → «급성 선홍증» · 모드 일치
- **SMP-1654** → `SMP-0402` 정본 · 보스명 «급성 선홍증·Ⅱ형» → «급성 선홍증» · 모드 일치
- **SMP-1655** → `SMP-0399` 정본 · 보스명 «급성 선홍증·Ⅱ형» → «급성 선홍증» · 모드 일치
- 처리: `boss_name`·`raid_name` 을 «급성 선홍증»으로 정정(+`name_correction` 기록, `source_record_id`는 카드 식별자라 유지) + `duplicate_of`(선등록 행이 정본) + `rollup_excluded=true` + `rollup_note`. 모드가 갈리는 2건(`1651`·`1652`)은 카드에 모드 표기가 없어 화면 근거가 없으므로 **표본 라벨 유지 + `mode_mismatch_detected`·`mode_conflict` 기록**(Q-N2 a).
- 격리 후 같은 규칙(같은 파티·4인·점수 ±0.2·보스/모드 차이)으로 원장을 다시 훑었을 때 **남은 쌍 0건**.

### 2. `raid_parties.rooms` 보스명 37칸 정정 (R24-C·D)
- 표본 «급성 선홍증» ↔ rooms «급성 선홍증·Ⅱ형» **33칸**(전부 3.8) → 표본 표기로 통일.
- 보스 자체 오기 **4칸**: `RP-0264 b1`, `RP-0264 b2`, `RP-0264 b3`, `RP-0283 b3` — 3.7 정규 보스(지난날의 영광·한계 초월의 죄수·Ⅱ형·탈피의 잔향) / 4.0 정규 보스(탄환의 겨울·태양의 총신·신앙의 이동·Ⅱ형)와 표본이 일치, rooms 는 4.1 보스를 물려받은 오기.
- 정정 흔적은 `rooms[b].boss_name_before` · `boss_name_basis='specimen'` 으로 남긴다. **점수·표본 값은 하나도 바꾸지 않았다.**

### 3. `SMP-1631` 딜 비중(B건)
- 전투 데이터 표 4인 피해 합 **27,031,426** ↔ 결과창 新纪录 **26,329,043** — 차 **702,383**(피해 합의 2.60%). 전 원장에서 이 패턴은 이 1건뿐.
- `damage_share`(tab=total)를 **피해 합 기준** 64.01/29.32/6.14/0.53% 로 채우고(합 100.0), `total_damage` 의미는 그대로 둔다. 차이는 `note`·`damage_share_note` 에 명시.

### 4. 검증기 v1.7 — 구멍 2개 차단 (R24-M·N3)
- `C6_ROOMS`(FAIL): `raid_parties.rooms[b].boss_name` ↔ 연결 표본 `boss_name` 불일치. 기존 C6 는 표본 보스만 봐서 이 37칸을 전부 통과시켰다.
- `C7_DUP_BYPASS`(WARN): 같은 파티(`-base`/`-eN` 무시)·같은 4인·점수 ±0.2(같은 클리어의 인쇄값) 인데 보스명/모드가 달라 기존 C7(보스·모드 동일 전제)을 빠져나간 쌍. 이미 `duplicate_of` 로 연결된 쌍은 침묵. 폭을 ±0.2 로 좁힌 이유: 원장에서 같은 4인·파티인데 점수가 0.6~1.0 다른 쌍 5개가 실제로는 **다른 클리어**여서(예 608.7 vs 607.7) 오탐이 났다.
- `work/tools/test_validate_new_sample.py` 109 → **121건 OK**(두 규칙 회귀 테스트 12건 추가).

### 5. 규모·검증
- 표본 1,676(무변경) · 집계 제외 193 → **198** · 유효 1,483 → **1,478** · RP 305(활성 278)
- `work/r23_patch_dups37/verify_dups37.py --post-apply` 전수 PASS(`out/verify_results.json`).
- `dataset.js`·`dataset_p1/p2.js`·`manifest.json`·`resolution_v11.json` 재생성. 직전 스냅샷은 `manifest.snapshot_r23_dups37` 로 보존.


## v10.6-r23 보완 패치 (2026-12-15) — ③번: 유튜브 23편 라벨 신뢰도 · 보류/플래그 · 4인 텍스트 근거

- 근거: `work/r24_youtube_23/`(`report.md`·`r24_candidates.json`·`findings.jsonl`, 캡처 26장) + 2026-12-15 SMP-1596 브라우저 재검증 — 제미나이 총괄 **승인 → `[협업 종료 선언]`**. **버전 `v10.6-r23` 유지**(보완 패치) · **배포 없음**(본 미니앱·GitHub Pages·`index.html` md5 불변).
- **규모 무변경**: 표본 1,676 · 영상 126편 · 파티/RP 그대로. 값 변경은 **SMP-1596 score·total_damage 뿐**(사용자 확정). 백업 `backup/r23_part3_pre/`.

### 1. 영상 라벨 신뢰도 승격 (P3-LABEL)
- 유튜브 23편을 브라우저로 열어 결과/전투 화면을 캡처(26장) → `video_labels.videos[].confidence` **medium → high**, `frames_not_captured` 플래그 **23건 해제**, `result_screen{status,t,score_printed,verdict}` + `captures` 경로 기록.
- 표본 23건 `video_label_confidence` 도 **high**. 라벨은 전건 `single_party_single_clear`(SMP-1596 포함 — 재검증에서 영상 내 클리어 1회 확인).
- 판독: 일치 14(정정 반영 확인 1581 포함) · 근사 2(1579·1583) · 회차 미특정 4(1575·1587·1597·1590) · 결과창 미노출 2(1580·1582) · **실측 정정 1(SMP-1596)**.

### 2. 보류·플래그 (P3-HOLD·P3-UNVERIFIED·P3-1596)
- **회차 특정 보류 4건 — 원장 score 무변경 + `score_pending_run_identification`**: SMP-1575·1587·1597·1590(화면값 ≠ 원장).
- **SMP-1580·1582**: 결과창 점수 미노출 → 원장 유지 + `score_unverified_screen`.
- **SMP-1596 정정(사용자 확정 A안, 2026-12-15)**: 브라우저로 영상 전 구간을 다시 확인한 결과 **0:00~27:13 이 한 번의 전투**(턴 8/22→31/31, 점수 15.6M→52.36M 단조 증가)이고 결과창은 27:14 한 장(`新記録 52,363,792`·SSS)뿐이었습니다. 앞선 조사의 «2회 플레이·20턴·26,725,662» 는 이 영상에서 재현되지 않아 폐기하고, 제목의 5200万 반올림값이던 원장 score **5,200.0 → 5,236.4**(total_damage 52,363,792)로 정정했습니다. 라벨은 `single_party_single_clear` 유지, 다회 플레이 플래그·신규 표본은 만들지 않았습니다. 증거 `caps/bAJ1Ha_Edmw_run1_end.png`(27:14) + 전투 프레임 3장.
- **SMP-1581**: R23 보완 ② 정정값 **1,123.6** 이 화면 11,236,259(1123.6만)와 일치 — 확인 기록.

### 3. 4인 텍스트 확정 근거 보강 (P3-MEMBERS4)
- `SMP-1582` 전투 데이터 화면(쌍동이·코펠리아·이니그마·리아논 Lv60) · `SMP-1583` 설명란(튜즈데이·소더비·윌로우·카카니아) · `SMP-1584` 설명란(37·6·곡랑·투스 페어리) + 결과창 초상화.

### 4. 재생성·검증
- `dataset.js`·`dataset_p1/p2.js`·`manifest.json`·`resolution_v11.json` 재생성 · 스냅샷 `3d453ec836972c9bde05a56843bbc14e` · 스키마 **1.2.5**(video label 증거 필드 문서화).
- 검증: `work/r23_patch_part3/verify_part3.py` → `out/verify_results.json` 전건 PASS.


## v10.6-r23 보완 패치 — ①번 (2026-12-15) — frame_missing 4방 신설 · 빌리빌리 12편 플래그 해제 · TOP.23 태그 · TOP.7 상충 폐기

- 근거: `work/r24_audit_part1_video/`(report.md·r24_candidates.json) — 제미나이 총괄 R1 승인(Q1~Q6) → 실행. **버전은 `v10.6-r23` 유지**(R24 승격 아님). **배포하지 않았다**(본 미니앱·GitHub Pages·`index.html` 무변경).
- 백업: `data/current/backup/r23_part1_pre/` · 도구: `work/r23_patch_part1/apply_part1.py`·`verify_part1.py`

### 1. `frame_missing` 7방 → 미등록 4방 신설 (R24-P1-NEW4)
- 720p 전 구간 1fps 재캡처로 7방 전건 `队伍组成` 확보. 그중 원장 대응 행 0건(±0.06)인 4방을 신규 표본으로 등록.
- **SMP-1673** — 한계 초월의 죄수·Ⅱ형 1401.0점 · `K-193` 2번방 · RP `RP-0303`
- **SMP-1674** — 한계 초월의 죄수·Ⅱ형 1332.7점 · `q107` 2번방 · RP `RP-0304`
- **SMP-1675** — 지난날의 영광 2558.9점 · `N-006` 1번방 · RP `RP-0157`
- **SMP-1676** — 괴멸의 궤도 1444.0점 · `q031` 3번방 · RP `RP-0305`
- 나머지 3방(`BV1EaTy6yEx3` TOP.23)은 이미 `SMP-1623·1625·1626`으로 등재돼 있어 값 무변경.
- 「카드 1장 = RP 1건」 규칙에 따라 RP 신설(RP-0303, RP-0304, RP-0305) + 기존 `RP-0157`(TOP.20) b1 추가. 같은 카드의 기존 방 행(`SMP-1642·1643·1647·1668`)에는 `raid_party_id`·`raid_room`만 연결(값 무변경). 점수는 같지만 4인이 카드 팀과 다른 행(`SMP-1648`·`SMP-1669`)은 배정하지 않고 사유만 기록.

### 2. 빌리빌리 `result_screen_unconfirmed` 13편 → 12편 해제 (R24-P1-VIDEO)
- 12편 결과창 점수가 원장과 소수 첫째자리까지 일치(`10100·10150` 3편은 鬃毛邮报 표시 상한 1억 캡 표기). 플래그 해제 + `result_screen{status:'confirmed',t,score_printed}` 기록.
- `BV1PkBrBJEc3`만 유지(868초 전편 스캔 — 결과창 없음, 인게임 미터 최대 23,259,202 ≠ 원장 2486.5).

### 3. `BV1EaTy6yEx3` TOP.23 — 단일 카드 정본 + 총점 카드 격리 (R24-P1-TOP23)
- 단일 카드 `2489.2 / 4046.3 / 1440.0`(합 7,975.5)이 정본 — 원장 기존 표본과 상호 일치.
- 총점 카드 `5542.5 = 1836.9+2180.1+1525.5`는 **표본 0건**으로 두고 영상 라벨에 `video_self_inconsistent` 플래그 + `score_conflict` 기록, `RP-0166·0168·0169`에 `video_self_inconsistent` 태그.

### 4. `BV1x1Gx6DEic` TOP.7 상충 폐기 (R24-P1-TOP7)
- 3번째 멤버 상충(card_051 野树莓 vs card_052 图图石子)은 **방별 팀 차이** — 4052W=루부스카, 2781.2/1750.2W=파투투. 원장 수정 없음, `meta.resolved_conflicts` 에 폐기 기록.

### 5. 라벨 표 정리 (R24-P1-TYPO)
- `youtube:s9wp8wK5EnC`(오타·404, `s9wp8K5EnC4` 중복) 제거 → 영상 127 → **126**편, 유튜브 24 → 23.

### 6. 규모·검증
- 표본 1672 → **1676** · RP 302 → **305**(활성 278) · 영상 라벨 127 → **126**편
- `work/r23_patch_part1/verify_part1.py --post-apply` 결과는 `work/r23_patch_part1/out/verify_results.json`(전수 PASS).
- `dataset.js`·`dataset_p1/p2.js`·`manifest.json`·`resolution_v11.json` 재생성. 직전 스냅샷은 `manifest.snapshot_r23_patch1` 로 보존.


## v10.6-r23 보완 패치 (2026-12-15) — ②번: V-1581·1585 · R-UNIDENT 카드 9건 · URL 557건 · 기간표 1.4~3.1

- 근거: `work/r24_audit_part2_meta/` 확정 결과(`r24_candidates.json`·`url_backtrace_557.json`·`report.md`) — 제미나이 총괄 **R1 승인(Q1~Q8)** → 실행 → **R2 `[협업 종료 선언]`**(`work/ledger_apply_r23_patch/logs/`). **버전 번호는 `v10.6-r23` 유지**(보완 패치 — `v10.6-r24` 로 올리지 않는다) · **배포 없음**(본 미니앱·GitHub Pages·`index.html` md5 불변).
- **규모 불변**: 파티 326 · 표본 **1,672** · RP 302 · 유효 1,479 · 스키마 **1.2.3 → 1.2.4**(`source_url_scope` 신설) · 백업 `backup/r23_part2_pre/`(12파일 + md5sums).

### 1. R-UNIDENT 카드 실물 확정 9건 (U-1014·1017·1020·1021·1022·1125·1126·1130·1210)
- **`source_urls` 1순위를 카페 랭킹 글로** 바꾸고 기존 빌리빌리/자체 사이트를 2순위로 병기(`source_url_scope=table_post`). 4.0 자동 카드가 원장에 붙은 빌리빌리 캡처와 **다른 스냅샷**이라 인쇄 카드를 주 출처로 삼았다(총괄 R1 Q2(a)).
  - `SMP-1014` 149803/03 → TOP.1 贝丽尔 · 태양의 총신 **1330.86W** · `SMP-1017` 149803/15 → TOP.5 **1479.43W**
  - `SMP-1021` 149802/44 → TOP.31 可燃伊 **697.99W** · `SMP-1022` 45 → **738.07W** · `SMP-1126` 46 → 신앙의 이동·Ⅱ형 **1084.68W**
  - `SMP-1130` 149894/04 → Top1 梁月(량웨) 신앙 **4855.7W** · `SMP-1210` 149894/17 → Top4 双生舞伶 태양 **4697W**
- **집계행 note 보강**: `SMP-1020`(방 합 2,520.74 = 원장 2,520.73) · `SMP-1125`(b3 1,084.68W).
- **`SMP-1243`은 값 유지 + 플래그**: 카드 인쇄 1309.6W ↔ 원장 1381.2(같은 팀·같은 방, 71.6W 차) → `[FLAG_SCORE_DISCREPANCY: card_shows_1309.6W]`(총괄 R1 Q3).
- **`SMP-0001`·`SMP-0019`는 note 만**: v85 표 전사본 4인 일치·값 동일, 다만 2칸 추정 + 원문 302 로 `composition_direct` 승격 보류(총괄 R1 Q4).

### 2. V-UNK 6건 확정 (V-1581·V-1585·V-REST)
- **`SMP-1581` 판 `미상` → `2.6`**: 게시 2025-06-05 ∈ 한섭 2.6(2025-05-29~07-02) · 2.6 갈기의 게시판 «동굴의 황금» 06-03~07-03 · 파티 레콜레타 한섭 2025-05-29(`POST_DATE` 유지).
- **`SMP-1585` 판 `미상` → `1.4`**: 클리어 2024-04-15 17:36(KST) ∈ 글섭·일섭 1.4(2024-02-29~04-18 04:59) · `version_verification` `OUT_OF_PERIOD_TABLE` → **`CLEAR_TIME`**.
- **`SMP-1576`·`1584`·`1592`·`1593`** 판 무변경 + 근거 문구 보강(신캐 하한·원문 제목·게시일 창).
- **`tab08.version_periods` 1.4~3.1 확장**: 굵은 블록 1줄을 **판별 18줄**(3.1·S01·3.0~1.4, `jp` 병기)로 교체 — 기존 3.2~4.2 12줄 무수정, `coarse_retired` 에 이력 기록. 검증기 C5 «기간표 밖» 경고가 사라진다.

### 3. URL 공백 557건 일괄 복원 (W-557) + R24 규정
- **557/557 복원**: `source_urls` 를 행 단위로 채우고 `source_url_scope` 를 병기 — 고유 URL **12개**(레드노트 표 게시물 10 = 467건 · 카페 3.9 자동 랭킹 글 2 = 90건).
  - `table_post` 455(ice 표) · `room_aggregate` 90(카페, 방 점수로 순위·방 특정) · `table_post_unreadable` 12(v85 표 — 게시물 302).
  - `source_urls` 보유 표본 **976 → 1,533**. 557건의 점수·총피해·4인·`extra_scores`·딜 비중은 **전건 무변경**(출처만 채움).
- **`manifest.policies.source_url` 신설**: «URL·원문 메타데이터는 표본(row) 단위로만 부여, 같은 파티 내 상속 전면 금지»(R1 Q7) — 파티 상속으로 채우면 449/557(81%)이 오답 URL이 된다.

## v10.6-r23 (2026-12-15) — R23 단일 쓰기 회차: RP 재편·135방 표본화·딜 비중·중복 감사·version_verification·영상 라벨

- 근거: 사용자 일괄 승인(2026-12-15) — «RP 141건 방 단위 재지정 + 383행 RP 신설(총점 카드 판독 포함) + 케이스① 13쌍 개별 영상 정본화», 「보류 3건+135방」 R23 반영 승인, 「HOLD 2건」·「재판독·무효카드·K-239·q043」, 「샤드F 제미나이 권고대로 반영」 → 제미나이 총괄 **R1 승인(쟁점 9건 전건)** → 실행 → **R2 `[협업 종료 선언]`**(`work/ledger_apply_r23/logs/`). **배포는 별도 승인**(본 미니앱·GitHub Pages·`index.html` 무수정).
- **규모**: 파티 323 → **326**(활성 279 → 282 · 논리 삭제 44 유지) · 표본 1,632 → **1,672**(집계 제외 19 → **193** · 유효 1,613 → **1,479**) · RP 175 → **302**(활성 275 · 중복 27) · 캐릭터 142 · 보스 29 · 다음 번호 `SMP-1673` · 다음 RP `RP-0303` · 스키마 **1.2.3**

### 1. RP 재편 — «카드 1장 = 팀 1건» (R23-RP-REORG)
- **RP-0001~0141 방 단위 1:1 재지정**: 대상 표본을 `raid` 집계 레코드 → `sampleData` 방 행 3개로 바꾸고 `room_samples{b1,b2,b3}`·`rooms`(방별 보스·인쇄점수·근거)를 신설. 재지정 방 행 **423칸**.
- **신설 RP-0176~0302 127건**(수동 82·자동 45) — 카드 인쇄 순위·총점·방 3값, 방 행 **260칸**.
- **레이드 집계 141건 논리 격리**: `rollup_excluded=true` + `duplicate_of=<b1 방 행>` + `raid_rollup=true`(물리 삭제 없음). 07 MMR 셀은 종전대로 이 레코드의 `extra_scores`가 공급한다.
- **케이스① 13쌍 정본화**: 개별 영상 행을 정본으로, 랭킹 카드 행 13건(`SMP-0845·0743·1227·1224·1250·1167·1247·1172·1159·1449·1491·1450·1499`) 논리 격리.
- **중복 RP 26건 + RP-0301** = 27건은 `status='duplicate'` + `duplicate_of_rp`(물리 삭제 없음). RP-0301은 «카드 없는 composition_only RP가 RP-0246과 같은 행(SMP-1519·1520)을 함께 쓴 계획 내부 중복».
- **방 행에 `is_raid_ranking`을 켜지 않았다**: 카드의 방 열 순서가 판별 보스 로테이션과 달라 `extra_scores`로 셀을 만들면 07 MMR에서 보스가 뒤바뀐다 → `raid_party_id`·`raid_room`·`raid_room_role='room'` 참조만 건다(총괄 R1 Q1 승인).

### 2. 보류 3건 · 카드 전용 135방 · 신규 표본 40건 (R23-HOLD3 · R23-135A · R23-NEW38)
- **`SMP-1248`**: 실제 이중 인쇄로 확정 → **RP-0218 b3** 배정, **RP-0214 b3**는 인쇄값 5,171.4 유지 + `shared_clear:SMP-1248`.
- **`SMP-1519`·`SMP-1520`**: 계획 내부 중복 → **RP-0246 b1·b2** 배정, **RP-0301** 격리.
- **카드 전용 A 방 55방 중 21방**을 기존 원장 행으로 채움(`basis=existing_row`). `RP-0207 b3`는 대상 행 `SMP-0735`가 샤드E로 격리돼 `shared_clear:SMP-0433`로 전환. **34방은 RP 슬롯이 없어 이월**(해당 카드가 신설 RP 127건에 포함되지 않음 — `patch_log.deferred`).
- **신규 표본 40건 `SMP-1633~1672`**: 카드 전용 방 초안 38건(3.7 수동 15·3.85 수동 14·3.8 수동 6·4.0 자동 2·3.9 수동 1) + `SMP-1671`(4.0 자동 4,527.91 · q038, `card_118b` 재판독) + `SMP-1672`(3.7 수동 2,969.7 · q059, 무효 카드 D 구제).
- **신규 파티 3건**: `K-301` 미스 스트레인저 술식(미스 스트레인저·레콜레타·리아논·J) · `K-302` 레콜레타 전력(레콜레타·몰디르·히사베스·키페리나) · `K-303` 에지오 아디토르 추가 행동(에지오 아디토레·카산드라·플러터 페이지·J). 포지션은 원장 다수결 추정(`position_status=INFERRED_R23`), `verification_status=UNVERIFIED`.
- **신규 40건 중 4건은 기존 행과 (파티·보스·모드·점수) 완전 일치** → 샤드E/F «판 간 계승» 규칙(먼저 등록된 행이 정본)으로 신규 쪽을 `rollup_excluded`+`duplicate_of` 처리: `SMP-1650↔1232`·`SMP-1660↔1235`·`SMP-1666↔1165`·`SMP-1670↔0425`.

### 3. 무효 카드 25방 구제 · K-239/q043 · 미격리 13행 (R23-X-SALVAGE · R23-K239-Q043 · R23-13ROWS)
- **무효 28방 재분류 → 25방 구제**(A 8·C1 14·C2 2·D 1), 3방은 집계 카드로 정당 무효. **C1 14방**: `RP-0015·0021·0296·0297·0298·0299`의 `basis`를 `composition_only/value_sig` → 카드 근거로 승격(rank·팀·총점 기입). **`RP-0015 b1` 값 974.64 → 947.64 정정**(단일 카드 2장·방합=총점).
- **`K-239` 폐기/q115 병합**(`status=deleted`·`merged_into=q115`·`MERGED`) · `SMP-1452`·`SMP-1453` → **q115** · `SMP-1241`·`SMP-0733` → **q049**(값 무변경, 격리 유지).
- **미격리 13행 `party_id` 이관**(값·판·보스·점수·4인 무변경) + 중복 5쌍 `rollup_excluded`/`duplicate_of` + `SMP-1362` 방 목록 병합(`['b3']`→`['b1','b2','b3']`).

### 4. 딜 비중 · HOLD 5건 · 개별 정정 (R23-DS45 · R23-DS-BROWSER · R23-HOLD5 · R23-1476 · R23-SHARD-A/D · R23-CARRY4 · R23-SHARD-E/F)
- **`damage_share` 51표본**: 기존 저장 27 + 빌리빌리 재캡처 18 + 유튜브 직접 확보 2(`SMP-1584` 곡랑 59.31·37 32.04·6 6.52·투스 페어리 2.13 / `SMP-1581` 레콜레타 86.49·피클즈 6.37·멜라니아 5.95·로페라 1.19) + HOLD 해소 4(`SMP-1437·1438·1456·1457`). C13 검증 **FAIL·WARN 0**.
- **`SMP-1581` 점수 1,111.0 → 1,123.6 정정**(유튜브 원문 결과창 직접 확보).
- **HOLD 5건**: `SMP-1437`·`SMP-1438` 4행 로페라 정정 + 4인 집합이 `q067` 슬롯과 일치해 `party_id` K-212 → **q067** / `SMP-1455`·`SMP-1456` → **q004**(4인 정정, `SMP-1456` 딜 비중 65.48·16.14·15.32·3.06) / `SMP-1457` → **K-283**(딜 비중 34.84·33.47·25.29·6.40) / `SMP-1259` `damage_share: null` + 사유(4행 높이로 닫힌 원본, 키페리나 행 미인쇄).
- **`SMP-1476` 점수 2,907.5 → 2,912.6**(원문 최종 화면 29,126,443).
- **`SMP-0829` 슬롯 1·2 코르부스/브룸 교환**(결과창 초상 순서) · **`K-156` 3행 출처 원출처 영상 교체**(`SMP-0703`·`0704`·`1151`) · **`SMP-0704` 정본 / `SMP-1152` 격리** · **`K-206-b`·`SMP-1577` «한메이» → 리아논**(업로더 썸네일 4인 카드, 한계 주석 병기).
- **이월 4건**: `RP-0075`·`RP-0076` 값 무변경(원문 카드 总成绩≠방합 18.00·40.00 — 사유만 note) · `SMP-1121`·`RP-0112` `rank` 32 → **30**(인쇄 TOP.30) · `SMP-1224` ↔ `SMP-1182` 동일 클리어 격리.
- **샤드E 9행 + 샤드F 5행** 판 간 계승 중복 논리 제외(태양의 총신 7그룹·지난날의 영광 3그룹·신앙의 이동 1그룹). 원장 전체 «판 간 계승» 감사 종결(13그룹 = 기처리 2 + 샤드E 7 + 샤드F 4).

### 5. version_verification · 영상 라벨 (R23-VV · R23-VIDEO-LABEL)
- **`version_verification` 762건** 기입(확정 69 + 표 근거 693): `POST_DATE` 406+19 · `SOURCE_TABLE` 287 · `UNVERIFIED` 47 · `RANK_CARD` 3. **허용값에 `SOURCE_TABLE`·`RANK_CARD` 신설**하고 검증기(`work/tools/validate_new_sample.py`)·SOP 부록 B·이 문서 3곳 동기화(검증기 109 테스트 통과).
- **영상 4종 라벨 127편**을 원장에 반영: 표본 822건에 `video_label`·`video_labels`·`video_label_confidence`, 카탈로그는 `specimens.meta.video_labels`. 집계 `raid_ranking` 13 · `single_party_single_clear` 113 · `multi_party_multi_clear` 12(랭킹 병기) · `unverified` 1.
- **유튜브 ID 오타 정정**: `s9wp8wK5EnC4` → **`s9wp8K5EnC4`**(YouTube oEmbed 실측 — s9wp8K5EnC4만 유효, Lumin 2.3ver 심연의 그림자 297만).

### 6. 검증·산출물
- `verify_r23.py` **80항목 80 PASS / 0 FAIL**(반영 전 77 PASS + 3 INFO → 사후 80 PASS). 영역: 참조 무결성(RP ID 연속·방 행 1:1·판/모드 일치·점수 일치) · 분리 원칙(표본 값 변형=승인 정정뿐) · 06 가족 통계 변동 범위 · 07 MMR M0 회귀·결정성·셀 변동 범위 · 결정성 · 파생 뷰/검증기 · 안건별 이행 32항목 · manifest/snapshot/2분할 등가성 · 배포 금지(17파일 md5 불변) · C13.
- `resolution_v11.json`·`resolution_v11_summary.js` 재생성(엔진 자체 검사 **PASS**, snapshot `918934e1…` = manifest와 일치).
- `dataset.js`·`dataset_p1.js`·`dataset_p2.js` 재생성(**배포 안 함**) · `SCHEMA.md` 1.2.3 · 백업 `backup/r23_pre/`(10파일 + md5sums).
- **남은 일**: ① 배포는 사용자 승인 뒤 ② `frame_missing` 7방 4인 확보(구간 재캡처) ③ RP 슬롯 없는 카드 전용 A 34방 → «카드→RP 신설» 회차 ④ `RP-0264 b1~b3`·`RP-0283 b3` 보스명 이질(점수 일치) 재확인 ⑤ `급성 선홍증`↔`급성 선홍증·Ⅱ형` 표기 정규화(33방) ⑥ 논리 삭제·병합 파티를 참조하는 표본 52건 정비 ⑦ `K-253`·`K-255` 유효 표본 0(파티 폐기 여부 판단).


## v10.6-r22 (2026-12-15)

- 근거: 사용자 지시 «축약을 원해»(2026-12-15 10:07) · «K-249 파티명 축약(`에지오 추가 행동 파티`)»(10:10) → 제미나이 총괄 R1 승인 · R2 **[협업 종료 선언]** (`work/ledger_apply_r22/logs/`)
- **`K-249` 파티명 축약**: `에지오 아디토레 추가 행동 파티` → **`에지오 추가 행동 파티`** — `party_name` **1필드만** 수정. `party_archetype`(`추가 행동`)·`party_signature`·`dealer_label`·`raw_party_name`(`히사베스 술식 파티`)·슬롯·소속 표본 3건(`SMP-1454`·`SMP-1164`·`SMP-1165`) 전부 불변
- **표기 규칙**: R21 R1 판정 (B)«정본 풀네임 표기»를 이 파티 1건에 한해 사용자 지시(축약)로 대체. 다른 «에지오 아디토레» 파티명(`v114` «에지오 아디토레 추가 행동 파티» 포함)·`v119` 등은 **무수정**
- **동명 파티**: `v114`(에지오·카산드라·플러터 페이지·파투투)는 K-249와 다른 4인이지만 파티명은 종전 그대로 — 원장은 이미 «에지오 아디토레 전력 파티» 3곳·«에지오 아디토레 파티» 2곳처럼 다른 4인에 같은 이름을 쓰는 표기가 있어 이름 중복은 오류가 아니다
- 규모 **무변동**: 파티 323(활성 279·논리 삭제 44) · 표본 1,632(집계 제외 19·유효 1,613) · RP 175 · 캐릭터 142 · 보스 29 · 다음 번호 `SMP-1633` · 스키마 1.2.2(신규 필드 없음)
- 무결 검증 **88항목 0 FAIL**(`work/ledger_apply_r22/`, 사후 검증 포함) · 표본·레이드 파티·`tab08` 값 불변 · 파티 레코드 변동 = `K-249.party_name` 1필드뿐 · `dataset.js`·`dataset_p1/p2` 재생성(**배포 안 함**)
- 백업: `backup/r22_pre/`(parties·specimens·raid_parties·tab08·manifest·dataset.js·dataset_p1/p2·SCHEMA·CHANGELOG + md5sums.txt)
- 남은 일: **배포는 사용자 승인 뒤**(본 미니앱·GitHub Pages·`index.html` 무수정)


## v10.6-r21 (2026-12-15)

- 근거: 사용자 지시 «6쌍 전부 병합하는데 4번항목만 에지오 추가 행동 파티로 수정» · «6의 설명은 레이드 파티 데이터를 분리하고»(2026-12-15) + 조사 `work/pairs_6_check/report.md` → 제미나이 총괄 R1 승인 · R2 **[협업 종료 선언]** (`work/ledger_apply_r21/logs/`)
- **동일 4인+광상 6쌍 전부 병합** (흡수 파티는 **논리 삭제** `status=deleted`·`deleted=true`·`merged_into`·`verification_status=MERGED`, 슬롯·시그니처는 기록 보존)
  - 쌍1 `K-206 → q000` · `SMP-1539`(4.2 수동 · 시대의 유물 4,198.4) 이관 · K-206 stale(`base_character_cn/kr=null`) 청산
  - 쌍2 `K-262 → q004` · `SMP-1462`(4.1 수동 · 신앙의 이동 5,596.9) 이관 · K-262 stale(딜러 루시·브룸) 청산
  - 쌍3 `K-256 → K-156` · **광상 검증 상태 승격**(노티카·제멜바이스·몰디르 `UNVERIFIED`→`VERIFIED`, 값 불변) 뒤 `SMP-1458`(4.1 수동 1,991.4) 이관 · K-156 `UNVERIFIED`→**`VERIFIED`**
  - 쌍4 `K-164 → K-249` · **파티명 `에지오 아디토레 술식 파티` → `에지오 아디토레 추가 행동 파티` · 계열 `술식` → `추가 행동`**(사용자 지시 «에지오 추가 행동 파티» · 표기는 정본 규칙 «풀네임» — 총괄 R1 판정 (B)) · `SMP-1164`·`SMP-1165` 이관 · K-249 stale(딜러 히사베스·노티카, role_evidence 정화광, `forced_dealers=[노티카]`) 청산 · `party_signature` `J:UNK`→`J:1광상`
  - 쌍5 `K-257 → q122` · `SMP-1459`(4.1 수동 1,896.0) 이관 · `dealer_label` `누아르`→`누아르·은빛 이글` · **`SMP-1535` 논리 제외**(`rollup_excluded`+`duplicate_of=SMP-1459`, 물리 삭제 아님)
  - 쌍6 `K-254 → q049` · `SMP-0829`(3.85 수동 5,080.2) 이관 · 기존 4건과 **별개 표본으로 공존**(중복 표시 없음)
- **레이드 파티 데이터 분리 유지(사용자 지시)**: `raid_parties.json` **175건 전건 불변**. SMP-0829·q049 소속 4건은 레이드 랭킹 표본이 아니라 RP가 없고, K-254·q049를 상위로 둔 RP도 0건 → 상위 일반 파티만 병합하고 방(room)·순위·고정 딜러·시그니처는 RP 레코드 단위로 그대로 분리 유지. 사실을 `q049.verification_note`·`SMP-0829.assignment_note`에 기록
- 병합 연쇄 정합: `K-215`(이전 `K-262` 병합) `merged_into` → **`q004`** · `SMP-1443` 편입 정본 `K-262` → **`q004`**
- 소속 표본 집계 문구 재계산 5곳(`q004` 16→11건(기존 표기 오차 포함) · `K-156` 8→9 · `K-249` 1→3 · `q122` 5→6 · `q049` 4→5)
- 규모: 파티 **323**(활성 **285 → 279**·논리 삭제 38→44) · 표본 **1,632**(집계 제외 18→19 · **유효 1,614 → 1,613**) · RP **175 불변** · 신설·번호 변경 0 · 다음 번호 `SMP-1633` · 스키마 **1.2.2**(신규 필드 없음)
- 무결 검증 **84항목 84 PASS / 0 FAIL**(`work/ledger_apply_r21/`, 사후 검증 포함) · 등록 검증기 새 FAIL 0 · `dataset.js`·`dataset_p1/p2` 재생성(**배포 안 함**)
- 백업: `backup/r21_pre/`(parties·specimens·raid_parties·tab08·manifest·dataset.js·dataset_p1/p2·SCHEMA·CHANGELOG + md5sums.txt)
- 남은 일: **배포는 사용자 승인 뒤**(본 미니앱·GitHub Pages·`index.html` 무수정) · `K-156` `source_urls` 3건(자기 사이트) 근거 URL 재수집은 별건


## v10.6-r20 (2026-12-15)

- 근거: 사용자 확정 3건(2026-12-15) → 제미나이 총괄 **R1 전면 승인(판단 갈림점 3건 수용)** (`work/ledger_apply_r20/logs/`)
- **`I-K155`** 딜러 **37 → 윌로우**(사용자 «윌로우가 딜러잖아 화면에도 나오는데») · 파티명 `37 간파 파티` → **`윌로우 중독 파티`**(이름의 계열 단어 = 계열 칸 «중독») · 슬롯 **1 윌로우(딜러)**·2 37(서폿)·3 튜즈데이(서폿)·4 에버에코(탱커)
  - `SMP-1150` 대표 캡처 `card_01`(영상 도입 «观前提醒» 안내 — 카드 아님) → **`card_76.webp`**(t=250 · Top19 · 笃笃骨 · 1340.8W · 太阳的宠臣 · 蓝手帕·回声谣·37) · md5 `5b3cc2498aa75bc771b56c24ba9f1dae`
  - 딜러 상성 재계산: 37(천체) → 윌로우(나무), 보스 `태양의 총신` 약점 천체 → **상성 O → X**
  - 구성 근거(`composition_basis`) 승격은 범위 외로 두었다(별도 지시 항목)
- **`N-SRV-RAID`** raid 표본 **140건 서버 CN 확정** — 8개 자료 묶음(3.8·3.85·3.9·4.0·4.1)의 카드 실물을 직접 판독해 **간체 중국어 UI** 확인 + **판 창 정합**(게시일이 CN 창 안·한섭 창 밖) 대조. 표본별 `server_basis`·`server_evidence` 기재 · **제외 0건** · raid 서버 미상 0(141/141 CN)
  - 3.85는 콜라보 판(양 서버 동시 07-23~08-12)이라 판으로는 서버를 가르지 못해 **한자 UI가 근거**임을 명시
- **`D-AUTOMERGE`** 표본 정리 — **제거 15건**(신규 6: `SMP-1183·1184·1442·0717·1451·1191` + **이미 R16에서 처리된 9건**) · **보류 4건**(`SMP-1182·1441·0715·1179` — 점수·4인 같으나 출처 영상 다름, 감사 §7-3) · **이관 8건**(`party_id` 확정 + `party_id_before_merge` + 슬롯 정합) · **내부 중복 2건**(`SMP-1204→0721` · `SMP-1210→0724`)
  - 제거는 **논리 제외**(`rollup_excluded` + `duplicate_of` + `rollup_note`) — SCHEMA §ID·번호 규칙 3(물리 삭제·번호 재배열 금지). **표본 레코드 1,632 불변**, 집계 제외 **10 → 18**, **유효 표본 1,614**
  - `raid_parties.json` 동시 갱신: `RP-0143`(SMP-1600→`q000`) · `RP-0044`(SMP-0614→`q029-base`) 상위·구성원 슬롯 정합
  - 동일 구성 6쌍(`q000·K-206`·`q004·K-262`·`K-156·K-256`·`K-164·K-249`·`q122·K-257`·`K-254·q049`)은 **병합하지 않음**(사용자 판단 전)
- 파티 323(활성 285·논리삭제 38) · 표본 1,632(유효 1,614) · RP 175 — **집합 불변** · 다음 번호 `SMP-1633` · 스키마 **1.2.2**(신규 필드 없음)
- 무결 검증 **82항목 82 PASS / 0 FAIL**(`work/ledger_apply_r20/`, 사후 검증 포함) · 등록 검증기 새 FAIL 0 · `dataset.js`·`dataset_p1/p2` 재생성(**배포 안 함**)
- 백업: `backup/r20_pre/`(parties·specimens·raid_parties·tab08·manifest·dataset.js·dataset_p1/p2·SCHEMA·CHANGELOG + md5sums.txt)
- 남은 일: **배포는 사용자 승인 뒤**(본 미니앱·GitHub Pages 무수정) · 파티 삭제 없음(대상 15건의 파티는 이미 병합 흡수로 논리 삭제 상태 · 이번 제거로 유효 표본 0이 된 활성 파티 0)


## v10.6-r19 (2026-12-15)

- 근거: 「표본 검증 대장」 사용자 확정 24행(2026-12-14 23:48~2026-12-15 00:20 KST) → 반영 16건 · 제미나이 총괄 **R1 전면 승인(4대 쟁점 전건 수용) → 실행 → R2 `[협업 종료 선언]`** (`work/ledger_apply_r19/logs/`)
- **`F-RULE-RESIDUE`**: 캐릭터 규칙 20종을 원장 빈자리 **48곳**에 적용 — 광상 43(1광상 31 · 미광상 12) · 포지션 5. «출시 전 판은 미광상» 규칙대로 판·시점 대조(2.3·1.7·3.2·3.3 등 / 2024-04-15·2025-06-05). 2광상 캐릭터 11명 계열 재검증 불일치 0
- **`K-206-COMP`** K-206 = 1 노티카(딜러·1광상)·2 제멜바이스(서폿·1광상)·3 애슐링(서폿)·4 루부스카(탱커·1광상) · 계열 **신혈** · SMP-1539 동기 · K-206-b «한메이» 원문 2건 대조 후 PENDING 유지
- **`K-283-DEALER`** J 단독 딜러(브룸 서폿) · 계열 **추가 행동** · «J 추가 행동 파티»
- **`K-298·299·300-SLOTS`** 딜러 아닌 7자리 확정 — 이니그마 `position_dual=['딜러','탱커']` 신설
- **`SMP-1548-EUPH`** 드루비스 **2광상**(«재와 불의 새싹», 3.0) · 계열 승급
- 점수 화면값 정정 3건: `SMP-1582` 1,282.4→**1,004.8**(10,048,199) · `SMP-1432` 5,214.4→**5,117.8**(51,178,217) · `SMP-1579` 1,240.0→**1,243.1**(12,431,101)
- **`SMP-0325-BOSS`** `boss_name` «태양의 충신» **170건 → «태양의 총신»**(합 174건)
- **`D-843`** SMP-0374·SMP-0383 `score_tie`(843.3 동점 병기) 기록 · 값 불변
- **`C-149893`** 카페 37위 방별 3장 = `q106`·`K-173`·`K-174` · 딜러 **A 나이트** · K-174 브룸 서폿 · K-173·K-174 «A 나이트 전력 파티»
- **`R-ROWASSIGN`** 행 배정 오류 0으로 종결(데이터 변경 0) · **`R-UNIDENT`** 17건 미확인 유지
- **`H-B-3.8-3.32`** «3.8.5» **58건 → «3.85»** · «3.3+3.2» 10건은 원본 `per_version` 33=32(동일 수치)라 분리 불가 → `version_note`
- **`V-UNK`** 판 지정 4건(`1576` GL 3.3 · `1584` KR 1.7 · `1592`·`1593` KR 3.8) · `1581`·`1585` 미상 유지 · tab08 기간표에 **1.4~3.1 굵은 블록**(레이드 최초 판 1.4부터, 세부 기간 미확정)
- **`N-COMP-625`** 구성 근거 **direct 97 → 553**(승격 456 · 같은 이미지 그룹 173 · 그룹 내 불일치 0) · `read_status` 4건 `portrait_only → direct_4of4`
- **`D-PARTYNAME`** 기계적 정정만 — 표준 밖 계열 5파티(`나무계시`→계시 2 · `연소`→여광 2 · `반격`→술식 1) · **파티명 불변**
- 스키마 **1.2.1 → 1.2.2**: 파티 `slots[].position_dual`, 표본 `score_tie`·`composition_promoted_from`·`composition_image_group`·`composition_verified_at`·`composition_evidence_level`·`version_alias_before`·`version_note`, tab08 `version_periods.periods[].coarse`
- 파티 323(활성 285·논리삭제 38) · 표본 1,632 · RP 175 — **집합 불변** · 다음 번호 `SMP-1633`
- 무결 검증 **78항목 78 PASS / 0 FAIL**(`work/ledger_apply_r19/`, 사후 검증 포함) · 등록 검증기 새 FAIL 코드 0 · `dataset.js`·`dataset_p1/p2` 재생성(배포 안 함)
- 백업: `backup/r19_pre/`(parties·specimens·raid_parties·tab08·manifest·dataset.js·SCHEMA + md5sums.txt)
- 남은 일(다른 작업): 동일 4인+광상 **6쌍**(`K-254·q049`, `q000·K-206`, `q004·K-262`, `K-156·K-256`, `K-164·K-249`, `q122·K-257`) 병합 판단 — 대장 `D-AUTOMERGE` 회차 · 추가 조사·회신 4건은 병렬 작업

## v10.6-r17 (2026-12-15)

- 근거: 「표본 검증 대장」 행별 단독 캡처·미확인 재조사(`work/row_capture_audit_20261215/`) 중 사용자 승인 1~4건 · 제미나이 총괄 R1 전건 승인(8/8)
- **`N-EUPH-K202` 정정**: `SMP-0325`·`0326`·`0327` — 레굴루스 **서폿 → 딜러(마도구 2광상)**, 4번 자리 미스 스트레인저 → **코펠리아**(빌리빌리 `BV1WiNK66ETZ` 카드 140·142 인쇄 4인). 딜러 정정에 따라 딜러 상성 재계산(`0325` X→O, `0326` O→X)
  - 정정 후 시그니처가 `q020`과 완전 일치 → **`K-202` → `q020` 병합**(논리 삭제 · 표본 3건 귀속 이동)
- **`R-S8-4` 4인 정정**(TapTap 3.3 체계표 해당 행 재판독): `SMP-1543`(에블린→바르카롤라) · `SMP-1545`(노티카→갈라보나) · `SMP-1546`(카론→카산드라) · `SMP-1548`(이졸데·로렐라이→드루비스·아르고스)
  - `K-124` → `v119`, `K-127` → `v114` 병합(정정 후 시그니처 동일) · `K-126`·`K-129`는 정의만 재정의
- **`SMP-1632` 수동 등록**(`R-42-BV1ZN`): 4.2 중섭 · 시대의 유물 · 클리어 2026-12-11 22:14:51 · 점수 1,352.9만(13,528,771) · 울리히·카론·루시·이니그마 — 제목·설명에 자동 표기 없음 → 수동 · 기존 정본 `q011` 편입 · **`RP-0175`** 신설
- **`V-UNK` 판 후보 7건 확정**: `SMP-1565` GL 3.7 · `SMP-1568` GL 3.6 · `SMP-1570` GL 3.2 · `SMP-1574` GL 3.4 · `SMP-1575` GL 3.3 · `SMP-1582` KR 3.7(+ 제목 «오토» → 모드 수동→**자동**) · `SMP-1583` **CN 2.3**(서버 KR→CN)
  - 보류·기간표 밖 6건(`1576`·`1592`·`1593`·`1581`·`1584`·`1585`)은 `미상` 유지
- 표본 1,631 → **1,632** · 파티 323(활성 288 → **285**·논리삭제 35 → **38**) · 레이드용 파티 174 → **175** · 다음 번호 `SMP-1633`
- 무결 검증 **65항목 65 PASS / 0 FAIL**(`work/ledger_apply_r17/`) · 등록 검증기 FAIL 비증가 · 신규 표본 FAIL 0
- 백업: `backup/r17_pre/` (parties·specimens·raid_parties·manifest·dataset.js + md5sums.txt)
- 미적용(다음 회차): `SMP-1582` 점수 불일치(원장 1282.4 vs 원문 10,048,190) · `SMP-0325` 보스명 이형(`태양의 충신`→`태양의 총신`) · `SMP-1548` 드루비스 광상 2광상 후보


## v10.6-r13 (2026-12-14)

- 근거: 제미나이 총괄 R1 추가 승인(`work/evidence_webp/gemini-r14-response.md`) · batch2 R2(`work/new_samples_20261214_batch2/logs/r2_response.md`) · 사용자 `[#28548]` "합류"
- **신규 표본 5건** (`work/new_samples_20261214_batch2/new_samples_batch2.json` 값 그대로, 4.1 CN 자동):
  - `SMP-1627` 신화의 유문 978.59만 — 라모나·튜즈데이·윌로우·마샤
  - `SMP-1628` 신화의 유문 1,184.90만 — 37·카론·리아논·페르히타
  - `SMP-1629` 신화의 유문 1,327.67만 — 누아르·나르키소스·리아논·히사베스
  - `SMP-1630` 사유의 표상 1,075.61만 — 라모나·튜즈데이·윌로우·마샤
  - `SMP-1631` 신화의 유문 2,632.9043만 — 에지오 아디토레·카산드라·리아논·나르키소스 (전투 데이터 표 근거, 광상 표기 없음 → null/MISSING)
- **신규 파티 4개**: `B2-001`(라모나, SMP-1627·1630) · `B2-002`(37) · `B2-003`(누아르) · `B2-004`(에지오 아디토레)
  - `q037`·`q010`은 4인이 같으나 **광상 구성이 달라** SOP §7-1로 분리(`split_from`)
  - 원문에 계열(11태그) 표기가 없어 `party_archetype=null`, 포지션은 딜러만 확정(나머지 `null/UNVERIFIED`)
- 표본 1,626 → **1,631** · 파티 316 → **320** · 다음 번호 `SMP-1632`(4.2 보류 1건 예약)
- 동결: 점수 보강 후보 61건은 원장 미반영(batch2 R2 결정 유지)


## v10.6-r12 (2026-12-14)

- 근거: 제미나이 총괄 R1 승인(`work/evidence_webp/gemini-r13-response.md`) · 사용자 `[#28507]` 6회차
- **판 확정 3건** (`version_verification=CLEAR_TIME`, 서버 값은 유지):
  - `SMP-1598` `미상` → **CN 3.6** — 결과창 클리어 시각 2026-04-26 16:17:51 · 제목 '리버스1999 CN. 레이드 3.6 ver.' · 3.6 시즌 보스 괴멸의 궤도 창(04/23~04/30) 정합
  - `SMP-1559` `미상` → **GL 3.2** — 클리어 2026-01-21 10:01:29 · 영문 UI · CN 3.4(동일 기간)의 신앙의 이동 창 02/03 개시와 충돌 → CN 배제
  - `SMP-1558` `미상` → **GL 3.2** — 클리어 2026-02-04 09:44:24 · 한계 초월의 죄수는 CN 3.4 정규 3종에 없음 → CN 배제
- **score_conflict 해소 1건**: `SMP-1575` — 영상 `New Record 6,626,408` = 원장 662.6 일치. 3회차 썸네일 665.5는 전투 중 러닝 스코어(6,655,310) 오독
- **유튜브 판독 증거 보강 4건**: `SMP-1576`·`1575`·`0625`·`1565` — `video_scan`(점수·보스 일치, 클리어 시각 UNREADABLE) + `captures` 결과 프레임 경로
- 유튜브 **12/12편 판독 완료** · 신규 표본 **0건** · 표본 1,626 · 파티 316 그대로


## v10.6-r11 (2026-12-14)

- 근거: 제미나이 총괄 R1 승인(`work/evidence_webp/gemini-r11-response.md`) · 사용자 `[#28380]` 5회차 실행
- **roster 정정 4건 + 파티 분리**: `SMP-0614`·`0616`·`0617`·`0618` — 148300 TOP20 카드 인쇄 4인 `哑谜·露西·卡戎·小瑞安依`(루시·카론·리아논·이니그마)로 정정, `q004-base` → 신규 `q004-lucy`(루시 전력 파티). `composition_basis=direct`
- **score 정정 1건**: `SMP-1475` 2147.7 → **2148.9**(`total_damage=21489295`, 영상 결과창 21,489,295)
- **score_conflict 해소 1건**: `SMP-1538` — 4회차 판독 19,357,000은 오독, 실제 결과창 19,543,913 = 원장 1954.4 (값 유지, 근거·클리어 시각 2026-11-28 12:13:27 기록)
- 신규 표본 **0건** (카페 신규 후보 2건은 4인 미확인으로 보류)
- 파티 315 → **316** (`q004-lucy`), 표본 1,626 그대로


## 정정 (SMP-0416·0423·0427·0435·0442·1624 / SMP-1621·1622·1623·1625·1626)
- `boss_name` '신앙의 이동' → **'신앙의 이동·Ⅱ형'** (6건): 결과창 헤더 信仰的移位·Ⅱ型 근거(아카라이브 178495080 · BV13SH56QE7B card).
- `version` '4.0' → **'3.8'** (5건): 출처 영상 제목 【3.8版本全塑鬃毛邮报总分排行榜】BV1EaTy6yEx3 근거.
- 근거 필드 병기: `boss_verification`/`boss_evidence`, `version_verification`/`version_evidence`/`version_basis`.
- 목적: C6_ROTATION 오탐 10건 해소(도구 v1.2 정밀화 결과 반영). 검증 결과는 아래.

## 4회차 조사(원장 미반영)
- 카페 글 9편 카드 165장 ↔ 원장 표본 전역 1:1 바인딩(미연결 0). 카페 140 미커버 → 0.
- 카페 3.9·4.0 방별 조합 카드 270장 전량 판독 → 원장 4인 일치 267 / 불일치 3.
- 불일치: SMP-0614/0616/0617/0618(3.9 자동 20위 루시 팀, 원문 4인에 露西 / 원장 울리히) → **roster_conflict 격리, 값 미수정**.
- 원문 글에만 있는 팀 2건(149894 TOP17 木·即兴咒语 8007.7W / 149893 TOP37 未锈铠)은 완결성 미달로 **신규 미등록**(`work/evidence_webp/ledger_proposal_r10/`).
- 신규 표본 0건. `dataset.js`·미니앱·GitHub 무변경.

# v10.6-r9 (2026-12-14) — 3회차 4갈래 병합 신규 표본 14건 등록 (제미나이 R2 [협업 종료 선언] 승인)

## 등록 (SMP-1613~1626, 빌리빌리 랭킹 카드 원문)
- 4.0 자동: SMP-1613(베릴 파티·태양의 총신 1219.55) · SMP-1620(쌍둥이 파티·태양의 총신 4693.9) · SMP-1624(레굴루스 파티·신앙의 이동 2085.9)
- 3.7 수동: SMP-1614·1615(아르고스 파티) · SMP-1616·1617(센티널 파티) · SMP-1618·1619(울리히 파티)
- 3.8 자동: SMP-1621·1622(루시 파티) · SMP-1623·1625·1626(노사전 파티)
- 공통: `sample_type=bili_card_r3` · `read_status=direct_4of4` · `slot_order_confirmed=false`(카드 주석 "이 순서는 실제 전투 站位 순서를 나타내지 않습니다") · `slot_order_source=CARD_NOTICE` · 광상 `미광상/UNVERIFIED`(영상 0塑, 화면 판독 아님 — N-001~004 선례와 동일) · `version_verification=POST_DATE` · `verification_status=UNVERIFIED` · 캡처 kind=`card`·`t` 기록.

## 파티
- 신규 4건: N-005(베릴·J·드레이크·리아논) · N-006(아르고스·리아논·이니그마·카론) · N-007(노사전·리아논·투스 페어리·키페리나) · N-008(레굴루스·리아논·코펠리아·에버에코) — 계열·포지션(딜러 외) 미확인.
- 4인 조합 일치 7건은 기존 전원 BASE 파티에 연결: SMP-1616·1617→K-172 · SMP-1618·1619→q004-base · SMP-1620→q039 · SMP-1621·1622→q029-base.

## 검증·예외
- `work/tools/validate_new_sample.py` 사전 검증: FAIL 14(전부 `C6_ROTATION`) / WARN 70.
- **C6 예외 승인**: 4.1 상시 전환 보스를 4.0·3.8·3.7 판에 쓰는 조합은 기존 원장에도 452건 존재(4.0 신앙의 이동·Ⅱ형 75 · 3.9 급성 선홍증·Ⅱ형 56 등) → 도구 규칙 정비 전까지 신규 14건에 한해 예외(제미나이 R2 승인).
- 백업: `data/current/backup/r9_pre/` (specimens·parties·manifest·CHANGELOG 원본 + md5).

## 미수정
- `dataset.js`·미니앱 배포·GitHub — 반영은 사용자 승인 후 별도 단계(SOP ⑥).

# v10.6-r8 (2026-12-14) — 레이드 결과창 클리어 시각 기준 판정 (제미나이 총괄 R1 Q1~Q7 승인)

## 판정 기준 (상시 원칙)
- 레이드 결과창이 있는 원문(아카라이브·빌리빌리·유튜브)은 **게시·업로드 시각이 아니라 결과창 안의 클리어 시각**으로 서버·판을 판정한다(사용자 지시 2026-12-14 `[#27476]`).
- 판독 불가(가림·크롭·저해상)면 추측하지 않고 «미확인(판독 불가)»로 남긴다.
- 기록: `tab08.json` `version_periods.clear_time_rule`·`note`, 「표본 검증 대장」 원칙 박스.

## 모음글 5건 — 3.85 확정
- SMP-0416·0423·0427·0435·0442: 원문 아카라이브 178495080 결과창 클리어 시각 **2026-07-30 (중섭)** 확인 → 3.85 확정. 값 변경 없음, `version_basis`·`version_evidence` 기록.
- 대장이 판을 의심한 근거 «신앙의 이동은 3.2·3.3·3.4에만 열림»은 결과창으로 반증(3.85 콜라보에서도 클리어 5건).

## 판 확정 14건 (version 미상 → 클리어 시각 기준)
- 4.2: SMP-1577(2026-12-10 10:53:33) · SMP-1578(2026-12-10 23:40:18)
- 3.9: SMP-1587(2026-11-29 19:13:53) · SMP-1596(2026-11-29 14:05:51) · SMP-1597(2026-11-29 20:19:56)
- 3.8: SMP-1594(2026-10-18 17:06:03)
- 3.7: SMP-1588(2026-09-06 02:47:56) · SMP-1589(2026-09-06 12:51:40) · SMP-1590(2026-08-29 14:46:04) · SMP-1591(2026-08-21 00:14:57) · SMP-1595(2026-09-09 15:50:48)
- 3.6: SMP-1579(2026-07-16 21:52:50)
- 3.5: SMP-1580(2026-06-12 15:19:36) · SMP-1586(2026-06-01 09:21:07)
- 필드: `version_basis`·`version_evidence`·`version_verified_at`·`version_verification="CLEAR_TIME"` 신규. `verification_status`는 보수적으로 UNVERIFIED 유지.

## 보류·미확인
- SMP-1583(2024-11-07 17:05:19)·SMP-1585(2024-04-15 17:36:01 UTC+9): 클리어 시각은 읽었으나 **08 기간표(3.2~4.2) 밖**이라 판 이름 미정(`version_verification="OUT_OF_PERIOD_TABLE"`). 기간표 확장은 별건.
- 서버 JP→GL 후보 5건(1587·1590·1595·1596·1597): 결과창이 영문 UI. **server 값은 유지**하고 `server_evidence`에 «글섭 가능성, 사용자 확인 필요»만 기록.
- 판독 불가 15건 유지: 1558·1559·1565·1568·1570·1574·1575·1576·1581·1582·1584(유튜브 썸네일 시각부 가림) · 1592·1593(아카라이브 결과창 우측 잘림) · 1598('…26-12-16' 일부) · SMP-1218(자체 사이트 출처).

## 검증
- 표본 1,612건 유지 · 변경 21행(버전 14 + 모음글 note 5 + 기간표 밖 2)만 diff · parties.json 바이트 동일 → 07 MMR 불변.
- 대장(`a57f99ee…`): 43행 → **24행**(포지션 3 · 버전 17 · 서버 4), 판정 완료 19행 제거·`archived` 보존, 저장값 **78키 100% 동일**, pull md5 일치, 412/1280px 라이트·다크 콘솔 오류 0·가로 넘침 0.
- GitHub(`cherryburimi.github.io`) 무변경(푸시 없음).

# v10.6-r7 (2026-12-14)

## 4.1 상시 전환(로테이션) 기준 날짜·버전 재검증 (제미나이 R1 Q1~Q12 승인)
- 08 비고: 「4.1 상시 전환 레이드 — 10종」 블록을 정규 시즌 레이드와 분리. 표기 `4.1 시작일 (중섭 2026-11-05~ · 한섭 미출시)`.
- 로테이션은 4.1부터 도입 — 4.0 이하 판에는 상시 없음. 4.1·4.2 표본의 상시 10종은 정상으로 판정.
- 08 레이드 87행 중 상시 10종에 `4.1 상시 (중섭 2026-11-05~)` 표기 추가. 검색은 `태양의 충신` 별칭도 인식.
- 버전 기간 표: 한섭 4.0 `2026-12-17~ (예정)`, 한섭 3.9 `2026-11-05~2026-12-16`, 3.65 표기 폐기(3.85 정본).

## 판·서버 정정
- 판 정정 4건: SMP-0251 3.7→3.8 · SMP-0403 3.8→3.7 · SMP-0404 3.8→3.7 · SMP-1192 4.0→3.8 (원문 게시일 근거).
- 서버 정정 21건: KR→CN (아카라이브 184466738·184954699, 태그 중섭 · bilibili 4.0 인용).
- 모음글 5건(SMP-0416·0423·0427·0435·0442): 3.85 유지 + 측정 판 미확인 표시.

## 딜러 경합 5건 (제미나이 R1b 승인)
- K-168 유지. K-186·K-275·K-282·K-283: J 딜러, 안조 날라 서폿.
- K-282 계열 전력→추공(추가 행동). K-283 `자료 오류` 표기(원본 점수 보존).

## 사용자 포지션 확정 6건
- SMP-0088 정화광 서폿 · SMP-0249 레콜레타 딜러 · SMP-0715 로페라 탱커 · SMP-0719 레콜레타 딜러 · SMP-1191 로페라 서폿 · SMP-1260 에지오 아디토레 서폿.

## 검증
- 07 MMR 화면 텍스트 r5와 완전 동일(점수·엔진 무변경). 01~06도 동일, 08만 변경.
- 표본 1,612건 · 파티 310건 · 사용자 저장값 87개 유지.

# 데이터셋 변경 요약 — v10.6-r4 → v10.6-r5

- 데이터셋 버전: **`v10.6-r5`**(`meta.revision`). 폴더명 `data/current/` 유지(내용·버전은 manifest `revision`).
- 생성: 2026-12-14T12:40:00+09:00 · 제미나이 총괄 **R1 Q1~Q13 전면 승인**(`work/v10_6_r5/logs/r1_response.md`)
- 입력: 「표본 검증 대장」(`a57f99ee-930d-47ea-a14d-32d7504fc771`)의 `v14_manual_*` **33키** + 사용자 지시 4건(날짜 2차검증·서버 기입·광상 차이 파티 분리·추론 표본 분리)
- 실행: `work/v10_6_r5/apply_r5.py`(규칙 `work/v10_6_r5/rules5.py`) · 백업 `work/v10_6_r5/backup/`

## v10.6-r5 변경

### F 캐릭터 기본값 (7명)
- 빌라 1광상·탱커 / 누아르 1광상·딜러 / 윈드송 1광상·딜러 / 스파토데아 1광상·딜러 / 멜라니아 1광상·서폿 / 울리히 1광상·기본서폿(딜러 없는 파티면 딜러) / 레굴루스 마도구 2광상·딜러, 계시 1광상·서폿
- 빈 슬롯만 채움: 표본 광상 **47** · 파티 슬롯 상속 **2** · 포지션 **1**. 버전 미상 2건(`SMP-1559`·`SMP-1581`)은 보류

### D·E 포지션
- `N-003`·`N-004` = 딜러/서폿/서폿/탱커
- `K-271` 로렌츠 버터플라이 서폿 · 이졸데 딜러 (사용자 확정)
- `K-160`·`K-149`·`q117`·`K-213` 값 확인(변경 없음 · USER_CONFIRMED)
- `K-248`·`K-263` = 사용자 "모름" → 변경 없음(대장 유지)

### G 구조
- **`K-206` → `q000` 병합**: 구성 정정(노티카1광상/제멜바이스1광상/애슐링/루부스카1광상) 결과 q000과 4인·광상 동일 → 논리 삭제(`merged_into: q000`), `SMP-1539` 이동. `K-206-b`(한메이)는 미해결 유지
- **광상 차이 파티 분리 8건 / 15표본 이동** (사용자 G-EUPH-CONFLICT): `q004`→`q004-base`(6) · `q095`→`q095-base`(3) · `q076`→`q076-e2` · `q121`→`q121-base` · `q013`→`q013-base` · `q022`→`q022-e4`(1603) / `q022-base`(1604) · `q031`→`q031-e4`(1602)
- C축 정정: 표본 판 < 광상 출시 판인데 1광상으로 상속된 **울리히 11슬롯 → 미광상**
- 파티 슬롯 광상 `미상` 193칸 → 소속 표본 전건이 같은 값일 때 역동기화(`UNVERIFIED` 표기)

### H 버전·4인
- `SMP-1603`·`SMP-1604` 3.9 → **4.0**, `SMP-1603` e1 미광상 · e2 37 1광상
- **원문 4인 오기 9건** 반영: `SMP-0088`·`0089`·`0249`·`0715`·`0717`·`0719`·`0829`·`1191`·`1260`
  - 파티 1건짜리 6건은 파티 구성 자체 정정(`q067-base`·`q111-base`·`K-233`·`K-260`·`K-254`·`K-235`)
  - 여러 건짜리 3건은 별도 파티 분리(`K-217-b`·`K-224-b`·`q104-b`)
  - 포지션: 사용자 메모에 적힌 1건만 USER_CONFIRMED, 추론 배치 **6건은 PENDING**(대장 확인 항목)
- **3.8 신앙의 이동 5건**(`SMP-0416`·`0423`·`0427`·`0435`·`0442`): **3.85 · 서버 중섭**으로 정정(원문 arca 178495080, 2026-07-30, 제목 "중섭 …")
- `SMP-0438`: 서버 **한섭** 확정(콜라보 한정캐 예외) + 비고

### 서버 필드
- null 625 → **CN 484**(Icehood 표 455 · v85 29) 기입, `raid` **141건 미상 유지**
- 정정 5건(KR→CN). 결과 **CN 1,409 · KR 42 · GL 9 · JP 6 · 미상 141**

### 구성 근거 분류 (추론 표본 분리)
- `composition_basis`: **direct 14** · **party_row 973**(준검증) · **derived 625**(추론·재판독 대상)
- `composition_evidence`·`composition_direct` 함께 기록. 원장 값은 바꾸지 않고 분류만 부여

### 08 비고
- `tab08.version_periods`(3.2~4.2 중섭·한섭 기간·근거·미확인 표기) · `server_legend` · `composition_legend` 추가
- 본 미니앱 `index.html` 08탭: 버전 기간 표 + 레이드 87행별 기간 + 레이드 인덱스 서버 표기 + 출처 문구

## 검증
- `manifest.json` `verification_summary` **PASS** — 활성 **310** / 파일 311 / 표본 1,612 · 중복 0 · 결번 0 · 양방향 0 · 무딜러 0 · 4슬롯 아님 0 · `merged_into` 유효
- 화면: 8탭 × 412/1280 × 라이트/다크 전수 — 콘솔 오류 0 · 가로 넘침 0 · 08 기간 표 12행 · 레이드 행별 기간 60/60
- 날짜↔버전 2차 검증: 날짜 있는 표본 420건 중 **418 정상 · 2 불일치**(둘 다 4.0 정정으로 해소) · 날짜 없는 1,192건은 대조 불가
- **07 MMR(M1·v14 HOLD)·q030/q095·GitHub `cherryburimi.github.io` 무변경**

---

# 데이터셋 변경 요약 — v10.6-r3 → v10.6-r4

- 데이터셋 버전: **`v10.6-r4`**(`meta.revision`). 폴더명 `data/current/` 유지(내용·버전은 manifest `revision`).
- 생성: 2026-12-14T11:00:00+09:00 · 제미나이 총괄 **R1 전면 승인**(`work/v10_6_r4/logs/r1_response.md`)
- 입력: 「표본 검증 대장 · 리버스 1999」(`a57f99ee-930d-47ea-a14d-32d7504fc771`)의 `v14_manual_*` 30키 중 **29건** 반영(SMP-1603은 값 1개만 보존돼 미확정 유지)
- 실행: `work/v10_6_r4/apply_r4.py`(규칙 `work/v10_6_r4/rules.py`) · 백업 `work/v10_6_r4/backup/`

## v10.6-r4 변경

### G 이름·판
- **이름 정본 통일**: 표본 85슬롯 + 파티 21슬롯 — 실버윙 이글→은빛 이글(37/7) · 사냥 서약의 마녀 릴리아→사냥 훈장의 마녀 릴리아(23/3) · 에지오→에지오 아디토레(9/1) · 이졸드→이졸데(3/2) · 마르샤→마샤(3/2). 파생 필드(`raw_*_characters`·`dealer_assignment`·`euphoria_states_observed`)와 파티명 6건 동시 정정
- **릴리아 → 사냥 훈장의 마녀 릴리아**(사용자 메모: "릴리아는 레이드로 쓰지 않음 — 전부 마녀 릴리아로 추정") 표본 10 + 파티 6. 마녀 릴리아·키페리나는 도감상 1·2광상 미구현이라 빈 광상 18슬롯을 `미광상`/`VERIFIED`로 채움
- **K-210**: `로쿠카` → `키페리나`(도감 CHR-038) · 포지션 `탱커`(USER_CONFIRMED) · 광상 `미광상`
- **K-206 분리**: `SMP-1577` → 신규 파티 `K-206-b`(`split_from: K-206`, 구성 미확인). `K-206` 은 `SMP-1539` 만 남기고 `raw_version` 4.2 확정. 두 표본의 구성 이름이 원장에서 같아 차이는 미확인으로 기록
- **K-216 → q098 병합**: `SMP-1444` 이동(q098 표본 12건) · K-216 `deleted: true` + `merged_into: q098` (활성 파티 302 유지)

### A 새 표본 확정
- `SMP-1599` 수동 · p1 딜러 / p2 탱커(1광상) / p3 서폿 / p4 서폿
- `SMP-1600` 수동 · p1 딜러(1광상) / p2 서폿(1광상) / p3 탱커(1광상) / p4 서폿
- `SMP-1601` 수동
- `SMP-1602` 수동 · e1 1광상 / e3 1광상 / e4 1광상
- 파티 동기화(같은 판에서 성립하는 값만): `N-001` 루부스카 1광상 · `q000-base` 노티카·제멜바이스·루부스카 1광상 · 두 파티 포지션 상태 `PENDING→USER_CONFIRMED`. `q031`(3.7판)은 불변
- `mode` null 4건 해소 → 06 통계·필터에 편입(모드 미상 477건)

### F 캐릭터 기본값
- **광상**: 빈 슬롯 표본 **467** + 파티 **6** → `1광상`(버전 원칙: 광상 출시 판 ≤ 표본·파티 판). 명시적 `BASE`(원문 미광상 표시) 8슬롯은 보존
- **포지션**: 빈 슬롯 표본 **12** + 파티 **1** → 규칙값(고정 딜러/고정 서폿/조건부/윌로우/J 탱커 병행)
- **고정 역할 정정**: `투스 페어리` 탱커→서폿 표본 86 + 파티 7. `몰디르`(K-160)는 이 파티의 유일한 딜러라 보류(`position_rule_hold`)
- 새 상태값 **`USER_CONFIRMED`** 도입(tab08 `status_legend` 1줄 추가) — 사용자 확인·사용자 기본값으로 채운 값

### 기타
- dataset.js 레지스트리 `v10.6-r4` 재생성 · `index.html` 참조 1곳 정정 · snapshot `973aca5e10f8a341c7a486c4213e15fb`
- `downloads/cherryburimi_specimens_v10_6.json`·`…_parties_v10_6.json` 에 같은 규칙 적용(백업 `.bak_20261214_1100`). 단 downloads 파티 파일은 r3 신규 4파티·9개 sample_ids 동기화 이전의 298파티 export 그대로라 구조 불일치(참조 4·양방향 9)는 기존 상태
- **07 MMR 정적 표(M1·v14)·q030/q095 정정·GitHub Pages·본 미니앱(af31d5a7…) 배포는 무변경**

## 검증

- `manifest.json` `verification_summary` — **PASS** (중복 0 · 결번 0 · 양방향 불일치 0 · 무딜러 0 · 4슬롯 아님 0 · `merged_into` 유효 0 · 활성 302 / 파일 303 / 표본 1,612)
- 반영 후 전수조사(`work/v14-audit/build_audit.py`): 광상 의심 546→62 · 파티 광상 의심 259→242 · 표본 포지션 빈 자리 41→22 · 파티 4→3 · 확인 행 73→46

---

# 데이터셋 변경 요약 — v10.6-r2 → v10.6-r3

- 데이터셋 버전: **`v10.6-r3`**(`meta.revision`). 폴더명 `data/current/`는 화면·스크립트 참조 경로를 유지하려고 그대로 두었고, 내용·버전은 manifest `revision`으로 추적한다.
- 생성: 2026-12-14T09:00:00+09:00 · 제미나이 총괄 **`[등록 R1 승인]`**(mode null 유지·06 통계 제외·q000-base 분리·신규 파티 3건·07 MMR 불변)
- 등록: **`SMP-1599~1612` 14건**(추가 수집 없음 — 원장 `downloads/cherryburimi_specimens_v10_6.json` 1,612행 그대로)

## v10.6-r3 변경

- 표본 1,598 → **1,612** · 파티 298 → **302** · 캐릭터 142 · 보스 29
- **`q000-base` 분리**: `SMP-1600`의 4인(노티카·제멜바이스·애슐링·루부스카)이 `q000`과 동일하고 광상 상태만 다름(전원 미광상) → 규칙 5의 `-base` 접미사
- **신규 파티 3건**: `N-001`(센티널·리아논·애슐링·루부스카) · `N-003`(미스 스트레인저·브룸·리아논·J) · `N-004`(누아르·안조 날라·리아논·J). 계열(`party_archetype`)은 `null`, 포지션은 표본 근거가 있는 딜러 외에는 `PENDING`(전역 배치 규칙 근거)·근거 없는 슬롯은 `position: null`
- 기존 9개 파티 `sample_ids`·명함 집계 동기화: `q006`·`q031`·`q022`·`q066`·`q041`·`q009`·`q069`·`q014`·`K-152`
- 표기 정규화: `안조날라` → **`안조 날라`**(tab08 정본), `has_card_party` `true` → `"yes"`(적재 표기)
- `mode: null` 14건은 자동/수동 어느 축에도 넣지 않고 **06 통계(중앙값·상위30%·IQR)·필터·07 MMR 계산에서 제외** — 06 하단 「신규 등록 · 모드 미상 14건」 접힘 블록, 관리(표본 관리) 검색, 08 적재 데이터셋 패널에서 확인
- 기존 `SMP-0001~1598`·기존 298개 파티 레코드는 **추가만**(값 변경 0건, `sample_ids`·명함 집계 갱신 9건 제외)
- 07 MMR 정적 표 `M1·v14` **불변** · `q030`/`q095` 정정 불변 · 사용자 저장값(localStorage) 변경 없음
- 엔진 `SEED_LAST` 1598 → **1612**(다음 채번 `SMP-1613`) · `resolution_v11.json`·`resolution_v11_summary.js` 재생성
- 원장 정정: `downloads/cherryburimi_specimens_v10_6.json` `SMP-1600` `party_id` `N-002` → `q000-base`(백업 `…bak_20261214_before_register14.json`)

## 검증

- `manifest.json` `verification_summary` — **PASS** (중복 0 · 결번 0 · 파티↔표본 양방향 불일치 0 · 노딜러 0 · 4슬롯 아님 0 · snapshot `07aa8e99ed16b5c674f09505a79589b3`)
- 화면: 08 적재 패널 `v10.6-r3 · 검증 PASS`(302·1,612·142·29), 관리 패널 엔진 검증 PASS·리포트 요약 일치, 06 5종 필터 정상·통계 불변, 07 전후 텍스트 동일

---

# 데이터셋 변경 요약 — v10.6 → v10.6-r2

- 데이터셋 버전(직전 판본): `v10.6-r2` (원본 meta.version `v10.6`, revision `v10.6-r2`)
- 스키마 버전: `1.0.0`
- 생성: 2026-12-14T00:40:00+09:00
- 원본: `downloads/cherryburimi_{parties,specimens,tab08}_v10_6.json` (바이트 동일 복사)

## v10.6-r2 변경(원본 meta.changes_current)

- 센츄리온 1광상 계열 정정(변위→술식) 반영 — 7개 센츄리온 슬롯의 euphoria_archetype_note 문구만 갱신
- euphoria_state·euphoria_status·euphoria_archetype·euphoria_archetype_match·euphoria_candidate 값 불변(2광상=변위 유지 · q002·q077·q094·q113·q114·q118 MATCH / K-159 MISMATCH)
- R11 겹침 목록에서 센츄리온 제외(이터니티·릴리아 2명) — 센츄리온 null 슬롯 0이라 후보 10슬롯 유지(총괄 r4 Q4·Q5)

## v10.6 변경(원본 meta.changes_v10_6)

- K-187 레굴루스 슬롯 null+MISSING → 2광상 VERIFIED (원문 raid 3.9 manual rooms_meta.dlk='레굴루스(2광상)')
- K-159 센츄리온 슬롯 null+MISSING → 2광상 VERIFIED (원문 raid 4.0 rooms_meta.dlk='센츄리온(2광상)')
- 2광상 캐릭터 11명 슬롯에 euphoria_archetype · euphoria_archetype_match · euphoria_archetype_note 추가
- 계열 정황(R10) 후보 10슬롯에 euphoria_candidate · euphoria_candidate_evidence 추가 — euphoria_state/status 불변(안 A)
- 광상별 파티 분리 없음(계열 추론은 확정 아님 · R13) · 딜러/포지션/명함/표본 귀속 불변

## 이전 판본(v10.4 · v10.5) 변경

- 노딜러 171건 딜러·포지션 부여 — 사용자 확정 19건 포함 171건 전건 확정
- 슬롯 재배열 딜러 > 서폿 > 탱커 (slot_no 1~4 재부여)
- 사용자 개별 정정: K-128 에즈라 2광상·탱커 / K-265 곡랑 추가 행동 파티(곡랑 딜러·37 서폿) / K-154 이름 유지
- 전역 포지션 규칙: 카카니아·피클즈·네크롤로지스트 서폿 / 메디슨 포켓·나르키소스 탱커 / 에즈라 BASE 서폿·1·2광상 탱커
- 고정 7명(코르부스·루시·쌍둥이·은빛 이글·노티카·sp릴리아·베릴) 전 287파티 딜러 고정 — 교정 4슬롯(q093·q122 실버윙 이글, K-255 릴리아, K-206 노티카)
- dealer_assignment · position_assignment 필드(171건) · forced_dealer_rule(교정 파티)
- 명함(카드) 파티 필드: has_card_party · card_evidence_source · card_judged_by · card_judged_at · card_notes · card_specimen_stats (287건, 표본 집계 동기화)
- 표본 1,598건 파티원 광상(members 4인) 추가 — 1순위 표본 원문 표기 · 2순위 파티 슬롯 상속 · 3순위 탭08 대조
- 파티 슬롯 광상 MISSING 668 → 표본 역동기화로 채움(단일 판정값만), 시점 갈림은 보류·기록
- 광상 상태가 다른 조합을 별도 party_id로 분리(사용자 확정 23:31 · 총괄 r2 Q6) — 접미사 명명(-base/-eN)
- K-262·K-263 사용자 확정(루시·코르부스 2딜러·브룸 서폿) 반영 — user_review 해제
- 분리 파티 명함 집계(has_card_party 등) 재동기화

## 검증

`manifest.json` 의 `verification_summary` 참고(verify_dataset.py 산출).
