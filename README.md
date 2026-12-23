# 리버스: 1999 파티 조합 추천 — 사이트 저장소

리버스: 1999 4인 파티의 DPR·레이드 추천·MMR을 정리한 **비공식 팬 도구**입니다.

- 사이트: <https://cherryburimi.github.io/>
- 정적 페이지: [/dpr/](https://cherryburimi.github.io/dpr/) · [/raid/](https://cherryburimi.github.io/raid/) · [/mmr/](https://cherryburimi.github.io/mmr/)
- 배포: GitHub Pages(`cherryburimi.github.io`) 전용 — 2026-12-20부터 앱 내 미니앱 동기화는 중단
- 데이터 판본: **v10.6-r43** (스키마 1.5.2 · 정본은 `data/current/manifest.json`)
- 화면 갱신: 2026-12-21

## 화면 구성 (8탭)

| 탭 | 내용 |
|---|---|
| 01 보유 캐릭터 관리 | 보유/애정캐/즐겨찾기, 프로필(본계·부계·테스트), **파티 자동완성(MMR v6 416/1,471 · `명함 제한 없음` 토글)** |
| 02 명함 레이드 랭킹 | **v6 통합**(4인 파티 단위 · 버전 통합) — 보스별 통합 랭킹·3보스 합산(딜러별 보기) · `명함 제한 없음` 토글 · `랭킹 영상만` 보조 필터 |
| 03 명함 DPR | 폭우과산일기 평가표 — 수동일반 10턴 / 수동레이드 15턴 / 자동 / 구간 DPR(3.3·3.2) |
| 04 명함 수동 DPR | 아이스후드 판본 — 일반·레이드 4.1~ / ~4.0, 판본 합본 |
| 05 풀형상 수동 DPR | 기린Kt 판본 — 상성/비상성 총피해 |
| 06 실측 표본 | 레이드 실측 표본 3,987행, 버전·보스·전투방식·상태·중복 필터 |
| 07 MMR 부록 | **MMR v6**(기본 CONFIRMED_P0 · v6-miss-1 · `명함 제한 없음` 토글) · 참고/레거시: v14 정식 98팀 · MMR v5 하이브리드 |
| 08 비고 | 캐릭터 한·중·영·일 명칭, 레이드 버전·방 대조, 용어 대조표 |

## 07 MMR v6 — 순수 4인 파티 (2026-12-23 · 제미나이 4단계 조건부 승인)

- 기본(OFF) = **CONFIRMED_P0** 정식: valid06∧CONFIRMED_P0 1,302표본 · **416조합** · `LCB_pen = θ̂ − 1.2816·SE − P_miss`(v6-miss-1 · α_miss 0.12 · P_cap 0.60 · n_cap 3) · 배지 `CONFIRMED_P0 / MISS_PENALTY / LOW_N` · Prior μ0 −0.0369 · σ 0.8456 · τ 0.7981.
- **`명함 제한 없음` 토글(ON)** = 별도 엔진 `mmr_v6_unrestricted`: valid06 3,987표본 · **1,471조합** 전부 랭킹 · 별도 Prior(μ0 0.1227 · σ 1.137 · τ 1.1326) · 모든 행 `UNRESTRICTED` 배지 강제. 정식 CONFIRMED_P0 점수·순위와 **절대 혼합 금지**(`score_comparable_across_engines:false`).
- 02 통합 데이터도 같은 토글 이름 `명함 제한 없음`을 씁니다(OFF = CONFIRMED_P0 최고점 + 출처 + 영상 / ON = valid06 전체 최고점 + 출처 + 영상).
- 데이터 파일: `data/inline/mmr_v6.js` · `data/inline/mmr_v6_unrestricted.js` · `data/inline/tab02_v6.js` (빌더 `work/mmr_v6_r43_build_20261223/build_v6_data.py`, 스테이징 `work/r43_staging_20261223/`).
- 검증 수치: ρ(v6_pen, v14) 0.6427 · ρ(v6_pen, v6_raw) 0.9527 · 상위 20 교체율 15.0% · CV MAE 0.7536 · PI80 83.64% · 감점 390/416 · P_cap(0.60) 포화 **339/416** · q076 무감점 1위 → 4위(하락 주원인: P_cap 포화) — `V6_VALIDATION_REPORT.md` 참조.
- v14 정식 98팀(`v14_mmr.js`)·MMR v5(`mmr_v5.js`)·`mmr_v4.js`·`r26_ref.js`는 **무수정 보존**(참고/레거시).

## 01 파티 자동완성 — MMR v6 연동 (2026-12-23)

- 01 자동완성 우주: 옛 `D.parties`(정식 108 + 확장 84) → **MMR v6** `data/inline/mmr_v6.js`(CONFIRMED_P0 **416조합** · v6-miss-1 `LCB_pen`) + `data/inline/mmr_v6_unrestricted.js`(valid06 **1,471조합**). `D.parties`·`v14_mmr.js`·`mmr_v5.js`·`mmr_v4.js`·`r26_ref.js` 데이터는 무수정 보존.
- **`명함 제한 없음` 전역 상태**를 01·02·07이 공유(`v6_un_on`, 구 키 `r6_on`·`mv6_on` 호환) — 어느 탭에서 켜고 꺼도 세 탭이 함께 바뀝니다. 01 상단에 같은 이름의 체크박스를 두었고, 옛 `실측 확장 포함 (84)`(`PT.ext`) 체크박스는 제거했습니다.
- **OFF(기본)**: CONFIRMED_P0 416조합을 `LCB_pen` 순위로 최우선(최대 36장) + 1,471에만 있는 1,055조합은 `참고 · 비명함/미확인` 배지로 후순위(최대 12장).
- **ON(`명함 제한 없음`)**: 1,471조합을 unrestricted 순위로 정렬하고 모든 카드에 `UNRESTRICTED` 배지. 정식 CONFIRMED_P0와 점수를 섞지 않습니다.
- 카드마다 `#순위 · LCB_pen · 표본 · n_eff · 결측 · 딜러`와 `MISS_PENALTY / LOW_N` 배지. 보유 필터(`miss ≤ 0/1`)·잠금(편성)·♥ 애정캐·지역·광상·태그 필터 유지. 계열 태그는 기존 108팀 매핑을 우선 쓰고, 매핑이 없는 조합은 `파티 실측`으로 표기합니다.
- r26 참고 풀(`R26_REF`, 옛 r29 대리값)은 v6 참고 1,055조합과 전부 겹쳐 01에서는 숨김(코드·데이터 보존).

## 07 MMR v5 (Prior–Empirical Hybrid) — 실배포 완료 (제미나이 총괄 R2 FINAL APPROVED)

2026-12-20 제미나이 총괄 R1·R1b 확정 설계로 구현해 2026-12-21 실배포한 07 MMR v5 표시입니다. **정식 98팀 순위(`v14_mmr.js`)는 무수정**이며, 기존 `mmr_v4.js`·`r26_ref.js`·`data/current/` 원장도 무수정입니다.

- 산식: `μ_post = w·μ_theory_cal + (1−w)·μ_emp` · `w = clip(n0/(n0+n_eff), 0.10, 1.00)` · `n_eff = Σ_c n_c/(1+(n_c−1)·ICC0.5)·exp(−λ·Δv_c)` · `Δv_c = max(0, 4.2−v_c)×10` · `(n0,λ)=(6, 0.30)` (Nested CV Outer LOO 51 · Inner Grouped 5-fold `version|primary_boss`, 전 outer fold 동일)
- **TIER1 51**: R1b-FIX 실측 신뢰도 게이트(실측 v2e LOO 혼합이 LOO MAE 악화: 46.735→47.881)로 `w=1.00` 고정 → `μ_post = μ_theory_cal`(C1 mmr2 actual-masked 이론-only LOO). **유지 PASS 5항목 그대로 충족**: MAE 46.735 · 적중 41/51(80.39%) · ρ +0.8933 · min anchor 3 · 평균폭 125.621. 개선 PASS 조건은 미충족(참고, R1b: 유지 PASS 완전 충족 시 승인 대상). `n_eff<1` TIER1 22팀은 숨김 없이 `[이론 앵커 / 실측 표본 대기]` 배지.
- **TIER2 47**: 이론 null → `w=0` → `μ_post = μ_emp`(v2e 앙상블 LOO) · 참고 구간 · 정식 순위 편입 금지. `n_eff<1` 9팀(`q110·q112·q113·q123·q121·q048·q069·q068·q117`)은 HOLD(비노출 — "버전 감쇠 및 표본 수 부족으로 유효 표본(n_eff)이 1.0 미만인 팀은 신뢰성 확보를 위해 구간 산출이 보류(HOLD)되었습니다.") · 비-HOLD 38팀 MAE 70.77 · 적중률 89.47% · 평균폭 322.391 · ρ 0.5378.
- 검증: Paired Bootstrap B=2,000(ΔMAE 안정) · Leave-One-Version 13그룹/Leave-One-Boss 13그룹 제외 잔여 스트레스 최악 MAE 49.976/50.1 · ρ ≥0.872 · 커버리지 ≥79.07% — 전건 PASS (`artifacts/mmr_v5_gate_report.json`).
- 파일: `data/inline/mmr_v5.js`(인라인 데이터) · `scripts/build_mmr_v5.py` · `scripts/verify_mmr_v5.py` · `scripts/v5_reference/` · `artifacts/mmr_v5_build.json` · `artifacts/mmr_v5_gate_report.json` · `index.html` `#v4mmr` 블록 — r39에서 `[기존 v4 보기]` 토글을 제거하고 **v5 단일 보기**로 정리.
- `data/current/manifest.json`(원장 정본)은 v5 작업으로 수정하지 않았습니다 — 원장 데이터·검증기 불변 유지, v5 산식 메타는 `mmr_v5.js`·`artifacts/`에 기록.

## 구조

```
index.html            화면 본체(스크립트 12개 로드)
data/current/         정본 데이터(데이터셋·표본·SSOT·도감·manifest)
data/inline/          화면용 데이터 조각(data·sample·v85·cand07·v14_mmr 등)
dpr/ raid/ mmr/       검색용 정적 페이지(같은 데이터에서 생성)
portraits/ portraits_ssot/ bosses/ images/   이미지 자산
sitemap.xml robots.txt
```

- 폴더명은 버전 중립(`data/current/`)입니다. 판본은 `manifest.json`과 푸터가 정본입니다.
- 화면 상태는 주소 해시(`#tab03?sub=br&dm=graph`)에 남습니다 — 링크·새로고침으로 같은 화면을 재현합니다.
- 데이터 값은 임의로 고치지 않습니다. 값 변경은 `data/current/` 원장 갱신과 `manifest.json` 판본 표기로만 합니다.
- 원장 규격은 `data/current/SCHEMA.md`(SCHEMA 1.5.2 — 7단계 화면 `screen_type`·`track`·`ui_lang`, 형상 `portray_source`·`is_assist`·`portray_exempt`(5★ 이하 면제 · 6★ 0명 파티 P0 · 대여 포함 P0), 광상 `PRE_RELEASE`)를 따릅니다.

## 배포

1. `main`에 커밋 → GitHub Pages가 자동 반영됩니다.
2. (2026-12-20 중단) 앱 내 미니앱 동기화는 하지 않습니다 — GitHub Pages만 배포합니다.
3. 배포 후 확인: 콘솔 오류 0 · `/dpr/`·`/raid/`·`/mmr/` 200 · 정적 상위 8행 ↔ 메인 03 상위 8 일치 · 사용자 저장값 유지.

## 이전 기록

2026-12-16 이전의 개발 일지는 [`CHANGELOG.md`](CHANGELOG.md)로 옮겼습니다. 원장 개정 이력은 `data/current/CHANGELOG.md`에 있습니다.
