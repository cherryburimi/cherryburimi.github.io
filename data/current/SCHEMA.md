# v10.6-r35 데이터셋 스키마 초안 (schema 1.5.0) — r35 드라이런용

- **상태**: **초안 · 드라이런 전용 · 원장 미반영** (2026-12-20, `work/r35_dryrun_20261220/` 전용)
  - 이 문서는 `work/gh-pages-reverse1999-dpr/data/current/SCHEMA.md`(schema **1.4.1**)를 기준으로, 사용자가 승인한 제미나이 추천안 A~O(선택지 J: 사각지대 10건 원문 확인 후 처리, 선택지 L: `discard_reasons`는 캡처 파기 사유로 확정)를 반영한 **1.5.0 초안**이다.
  - 원본 원장·`work/tools/validate_new_sample.py`(v1.15)·`tab08.json`·공용 마스터 폴더·라이브 사이트·미니앱은 **무수정**. 모든 검증은 `work/r35_dryrun_20261220/ledger_copy/` 임시 사본에서만 했다.
  - 1.4.1 문서의 나머지 절(파일 목록·로더 계약·탭08·레이드 파티·ID 규칙·표본 등록 규칙·검증)은 그대로 유효하며, 이 문서는 **1.5.0 에서 바뀌는 필드·enum·규칙**을 정의한다.
- **기준선**: v10.6-r34 · SCHEMA 1.4.1 · 검증기 v1.15 (`--ledger-check` PASS · FAIL 0 · WARN 13)
- **참조 설계**: `work/r35_design_20261219/R35_GEMINI_DESIGN_PROPOSAL.md`(R1·R2·R3-Q1~Q3 합성안. R3-Q4·R4 표는 모델 드리프트로 폐기)

---

## 1. 1.5.0 변경 요약

| 구분 | 항목 | 내용 |
|---|---|---|
| 필드 신설(선택·nullable) | `captures[].screen_type` | 7단계 화면 표준 8종 enum (숫자 접두사 snake_case) |
| | `captures[].track` | `regular` \| `joint` — 공동보도 트랙 |
| | `captures[].ui_lang` | `KR` \| `CN` \| `EN` \| `JP` \| `TW` — 번체(TW) 분리 |
| | `captures[].discard_reasons[]` | 캡처 파기 사유 enum 배열(사용자 선택지 L 확정: 캡처 파기 사유) |
| | `captures[].adopted_fields[]` | 캡처에서 채택한 필드 enum 배열 |
| | `specimens[].portray_source` (및 `members[].portray_source`) | 형상 근거 계층 enum 4종 |
| | `members[].is_assist` | Boolean `true`/`false`/`null` (문자열 `unknown` 금지) |
| 필드 의미 명문화 | `members[].portray` | 정수 `0~5` 또는 `null` (이미 원장에 1,188표본·4,752슬롯 존재, 1.4.1 미정의였음) |
| enum 확장 | `euphoria_status` | 기존 5종 + **`PRE_RELEASE`** = 6종 (+ null) |
| | `captures[].kind` | 기존 8종 + **`raid_clear`**·**`psychube_card`** = 10종 |
| 필드 제거 | `members[].eidolon` | 자유 문자열 13종(19표본·76슬롯) → `portray`·`is_assist` 로 정규화 후 **공식 제거** |
| 값 정규화 | `card_p0_status` | 비스키마 9종 775건(유효 756) → 3값(`CONFIRMED_P0`/`NON_P0_FOUND`/`NO_EVIDENCE`)으로 수렴 |

- **원칙**: 신규 필드는 전부 **선택(optional)·nullable** 이다. 기존 원장 5,825표본·4,838캡처에는 이 필드가 없으므로 v1.16 신규 규칙은 **필드 존재 기반 트리거(Field-Presence Trigger)** 로만 발동한다(§7).
- **위치 제한**: `screen_type`·`track`·`ui_lang` 은 `captures[]` 항목 속성으로만 둔다. **표본 루트·파티 단위 배치는 금지**. `portray_source` 는 원칙적으로 표본 루트(`specimens[].portray_source`), 멤버별 근거가 다를 때만 `members[].portray_source` 허용.

---

## 2. `captures[]` 확장

### 2-1. `screen_type` — 정본 enum 8종

| 값 | 화면 | 추출 허용 | 추출 금지 |
|---|---|---|---|
| `1_pre_entry` | 기본 편성창(레이드 입장 버튼) | 파티원 이름 | 형상 |
| `2_detail_party` | 상세 편성창(5칸 가로 게이지·`协助`/협력 배지) | 파티원 이름, **형상(`portray`)**, **`is_assist`** | 클리어 시각·데미지 비율 |
| `3_battle` | 전투 화면 | 해당 시점 레이드 점수, **우상단 자동 아이콘(`is_auto`/mode)** | 형상·`clear_time`·데미지 비율 |
| `4_raid_clear` | 레이드 클리어 화면(신규 기록·점수만) | 클리어 점수만 | 파티원 이름·형상·`clear_time`·데미지 비율 |
| `5_result` | 레이드 결과 화면(4인 초상화+일시+인게임명) | 클리어 점수, 파티원 초상화, **`clear_time`**, 인게임명 | 형상(화면에 형상 UI 없음) |
| `6_battle_stat` | 전투 데이터 「데이터 전체 보기」(`tab: total`) | 파티원 이름, **데미지 비율(`damage_share`)** | 형상, `clear_time` |
| `7_psychube_card` | 전투 데이터 「마도술」 탭(`tab: arcanum`, 잠정 명칭) | 파티원 이름만 | 형상, 데미지 비율 |
| `J0_joint_summary` | 공동보도 특별 관찰 현황(현재 총점·역대 최고 총점) | 공동보도 현황 값 | 7단계 개별 화면 값 |

- **`legacy_alias`**(초안 명칭 호환표 — 신규 기입에는 쓰지 않는다): `1_basic_party`→`1_pre_entry`, `5_raid_result`→`5_result`, `6_damage_ratio`→`6_battle_stat`.
- **자동 변환표 금지**: 기존 `kind`(result·detail·battle_stat·pre_entry…)는 실제 화면과 불일치가 실측 확인됐으므로(§4 안건 1 근거) `kind`→`screen_type` 자동 변환을 하지 않는다. `screen_type` 은 이미지 앵커(육안)로 판정한다.
- **`quality: low_res_verified`**: `2_detail_party` 최소 해상도는 720p 이상. 576p 라도 5칸 게이지·배지가 선명하면 예외로 허용하고 `captures[].quality = "low_res_verified"` 를 명시한다(예: `SMP-6007` 1024×576).

### 2-2. `track` / `ui_lang`

| 필드 | enum | 설명 |
|---|---|---|
| `track` | `regular` \| `joint` | 공동보도(联合报道, 3.9 한정) 표본은 `joint`. 기존 원장은 이 필드 0건(점진 태깅) |
| `ui_lang` | `KR` \| `CN` \| `EN` \| `JP` \| `TW` | 번체(TW) UI 는 4언어에 섞지 않고 별도 `TW` 로 분리 |

### 2-3. `kind` 최소 확장(총 10종)과 추론

- 기존 8종(`result`, `detail`, `pre_entry`, `portrait`, `battle`, `card`, `rule_notice`, `battle_stat`) 유지 + **`raid_clear`**(4_raid_clear) · **`psychube_card`**(7_psychube_card) 2종 추가 = **10종**.
  - `battle_stat` + `tab: arcanum` 28건은 레거시로 유효 인정(신규는 `psychube_card` / `screen_type: 7_psychube_card`).
  - 신규 `kind` 우선순위(인계 스텁 `priority` 기본값): `raid_clear` = 6, `psychube_card` = 7 (`raid_clear` 는 기존 5번 `battle_stat` 다음, 결과 계열 화면). 기존 표의 값(1·2·3·4·5·21·22·23)은 불변.
- **`kind` 생략 시 `screen_type` 에서 1:1 추론**(하위 호환):

| screen_type | 1_pre_entry | 2_detail_party | 3_battle | 4_raid_clear | 5_result | 6_battle_stat | 7_psychube_card | J0_joint_summary |
|---|---|---|---|---|---|---|---|---|
| 추론 kind | pre_entry | detail | battle | raid_clear | result | battle_stat | psychube_card | **(대응 kind 없음 → `kind` 명시 필요)** |

### 2-4. 자동 파기(Discard) 추적 — `discard_reasons` · `adopted_fields`

캡처를 물리 삭제하지 않고, 파기·무효화 사유와 실제 채택 필드를 캡처 객체에 남긴다.

**우선순위 매트릭스**

| 대상 값 | 상위 증거가 있으면 | 파기/무효화 대상 | `discard_reasons` |
|---|---|---|---|
| 캐릭터명 | `2_detail_party` 있음 | `1_pre_entry` | `SUPERSEDED_BY_DETAIL_PARTY` |
| 클리어 점수 | `5_result` 있음 | `4_raid_clear` | `SUPERSEDED_BY_RESULT` |
| 데미지 비율/캐릭터명 | `6_battle_stat` 있음 | `7_psychube_card` 의 캐릭터명 | `SUPERSEDED_BY_BATTLESTAT` |
| `5_result` 초상화 판독 | `1`·`2`·`6`·`7` 중 하나라도 있음 | `5_result` 초상화 판독 | `RESULT_PORTRAIT_INVALIDATED` |
| 전투 진행/모드 | **`3_battle` 은 `4_raid_clear`·`5_result` 가 있어도 파기하지 않고 유지** | — | — |

- `3_battle` 은 상한(`cap_damage: 100M+`) 도달·`score_capped: true` 시 결과창 왜곡 보조 검증과 자동 아이콘(`is_auto`) 근거로 항상 유지한다. 여러 장이면 **가장 늦은 턴(최대 `turn`/최대 `t`)** 채택.
- **`discard_reasons` enum** (사용자 선택지 L 확정: 표본 기각 사유가 아니라 **캡처 파기 사유**):
  `SUPERSEDED_BY_DETAIL_PARTY` · `SUPERSEDED_BY_RESULT` · `SUPERSEDED_BY_BATTLESTAT` · `RESULT_PORTRAIT_INVALIDATED` · `NOT_INFORMATIVE` · `OTHER`
- **`adopted_fields` enum** (선택): `character_name` · `portrait` · `clear_score` · `clear_time` · `damage_share` · `mode` · `is_assist` · `portray` · `player_name` · `raid_score`

---

## 3. 형상(`portray_source` · `portray` · `is_assist`)과 `eidolon` 제거

### 3-1. `portray_source` — 형상 근거 계층 enum 4종

| 값 | 정의 |
|---|---|
| `gauge_screen` | `2_detail_party` 상세 편성창의 노란 5칸 게이지 프레임 직접 실측 |
| `text_meta_strict` | 영상 제목·설명·고정댓글 등에 4인(또는 파티 전원) 형상을 직접 명시 |
| `text_meta_ranking_rule` | 랭킹 영상의 규칙 카드/제목(`全0塑`, `6星角色为0塑造`) 기반 |
| `thumbnail_meta` | 썸네일 이미지 텍스트 판독 — **스키마 규격만 정의**(`portray_source: thumbnail_meta`, `thumbnail_url`, `read_at`), 현재 판독 0건 |

- `portray_source` 는 초상화 식별 축 `recognition_source`(`portrait_image`/`unverified_no_image`)와 **별개 축**이다.
- 위치: 원칙적으로 표본 루트 `specimens[].portray_source`. 멤버별 근거가 다를 때만 `members[].portray_source` 허용.

### 3-2. `members[].portray` · `members[].is_assist`

| 필드 | 형식 | 설명 |
|---|---|---|
| `portray` | 정수 `0~5` 또는 `null` | 부분 관측은 확인된 슬롯만 정수, 미확인은 `null`. 추론 금지 |
| `is_assist` | **Boolean `true`/`false`/`null`** | `协助`/협력 대여 배지. 화면 미확인은 `null` (**문자열 `unknown` 금지**). `portray` 와 독립 |

### 3-3. `eidolon` 정규화·제거

기존 `members[].eidolon` 자유 문자열 13종(19표본·76슬롯)은 아래 매핑으로 `portray`·`is_assist` 로 옮기고 `eidolon` 키를 제거한다(사이트·검증기 참조 0건 확인).

| `eidolon` 원문 | `portray` | `is_assist` |
|---|---:|---|
| `0형상(명함)` · `0형상` | 0 | null(키 생략) |
| `1형상` · `2형상` · `3형상` · `3형상(광상)` · `4형상` | 1·2·3·4 | null(키 생략) |
| `5형상` · `5형상(풀형)` | 5 | null(키 생략) |
| `5형상(대여)` · `5형상(풀형, 대여)` · `5형상(풀형, 협력)` | 5 | **true**(키 기입) |
| (없음·null) | (유지 null) | (유지 null) |

- 해석 규칙: 숫자 접두 `N형상` → `portray = N`; 괄호에 `대여`/`협력` 이 있으면 `is_assist = true`. 그 밖의 텍스트 근거 멤버는 화면 미확인이므로 `is_assist = null`(false 단정 금지 — 에3 감사 `false` 840건을 `unknown`으로 되돌린 것과 같은 원칙).
- `(광상)`·`(풀형)`·`(명함)` 은 형상 단계 주석으로만 읽고 `is_assist` 에는 쓰지 않는다.
- `is_assist` 는 **`true` 인 슬롯에만 키를 기입**하고(드라이런: 9슬롯), 그 밖의 텍스트 근거 멤버는 키를 적지 않는다(= 스키마상 `null`). 화면(상세 편성장)에서 배지 미점등을 확인한 경우에만 `false` 를 적는다.

### 3-4. `card_p0_status` 3값 정규화

비스키마 9종 775건(전체 기준, 유효 756건) → 표준 3값 매핑:

| 원래 값 | 건수(전체/유효) | 매핑 후 |
|---|---:|---|
| `P0_CONFIRMED` 5 · `P0_VERIFIED` 2 · `ALL_P0` 3 | 10 / 10 | `CONFIRMED_P0` |
| `NON_P0_INCLUDED` 3 · `NON_P0_CARRY` 1 · `NON_P0_MIXED` 1 · `NON_P0_SUPPORT` 1 | 6 / 6 | `NON_P0_FOUND` |
| `UNVERIFIED` 477 · `UNKNOWN` 282 | 759 / 740 | `NO_EVIDENCE` |

- 표준 enum 은 `CONFIRMED_P0` / `NON_P0_FOUND` / `NO_EVIDENCE` (+ null) 세 값뿐이며 `UNVERIFIED`·`UNKNOWN`·`P0_*`·`ALL_P0`·`NON_P0_*` 는 스키마 밖이다.
- `card_p0_basis`·`card_evidence[].field` 표준 어휘(신규 기입분): `title` · `description` · `rule_notice` (기존 자유 문자열은 r35 드라이런 범위에서 전수 개명하지 않음 — 차기 정리 대상).

---

## 4. 광상(`euphoria_status`) — 버전 기반 이중 기준

- **두 축은 독립**:
  - `euphoria_state` — 현행 4값 유지: `BASE` / `1광상` / `2광상` / `null`
  - `euphoria_status` — **6종 (+ null)**: `VERIFIED` · `UNVERIFIED` · `USER_CONFIRMED` · `RULE_INFERRED` · `MISSING` · **`PRE_RELEASE`**

| 상황 | 원장 기록 | 비고 |
|---|---|---|
| 출시 전 판(클리어 시점 < 해당 캐릭터 1광상 출시일·출시 판) | `euphoria_state: "BASE"` + `euphoria_status: "PRE_RELEASE"` | 확정 BASE(Deterministic). 판정은 `tab08` 서버별 VERIFIED 출시일과 `clear_time` 날짜 우선 비교(v1.12) |
| 출시 후 미기재(`post_release_unrecorded`) | `euphoria_state: null` + `euphoria_status: null` | 원장에 `1광상`을 적지 않는다(VERIFIED 오염 방지). `1광상` 가정은 **계산·랭킹·MMR 단계 토글 `INFER_EUPH_1`(`--apply-euphoria-inferred`)** 에서만 가상 주입 |
| 2광상 미출시 판에 `2광상` 입력 | — | **FAIL**(검증기) |
| 기존 `UNVERIFIED` 727슬롯(유효 648) | **보존** | "미기재 슬롯의 상태값을 null 로 통일"과는 별개. `euphoria_state` 가 있는 검증 대기 데이터 |

- **기존 `RULE_INFERRED` 335슬롯**(전원 `euphoria_state = 1광상`, 유효 334): 출시 후 미기재분은 `null`/`null` 로 원복. **사각지대 10표본**(`SMP-2252`·`2302`·`2315`·`2316`·`2317`·`3034`·`3035`·`3038`·`3041`·`3042`)은 `clear_time` 필드가 null 이라 판 번호 비교로 사전출시 오판이 나던 곳 — 원장 내 `version_evidence.clear_time`·`euphoria_evidence` 날짜를 직접 확인해 처리(드라이런 결과: 10표본 전부 출시 후 → null 원복. 상세는 `R35_DRYRUN_REPORT.md` §4).
- **미기재 `pre_release_provable_base` 유효 62슬롯**: `euphoria_state: "BASE"` + `euphoria_status: "PRE_RELEASE"` 부여.

---

## 5. r35 즉시 반영 325건 (드라이런 적용안)

| 그룹 | 건수 | 반영 내용 |
|---|---:|---|
| `text_meta_strict` | 21 | `card_p0_status: "CONFIRMED_P0"` · `portray_source: "text_meta_strict"` · 4슬롯 `portray: 0` · `card_p0_basis`/`card_evidence`(제목·설명 원문) 기입 |
| `text_meta_ranking_rule` | 302 | `card_p0_status: "CONFIRMED_P0"` · `portray_source: "text_meta_ranking_rule"` · 6★ 슬롯 `portray: 0`(302건 전원 4인 6★) · `card_p0_basis`/`card_evidence`(규칙 카드·제목) 기입 |
| `NON_P0_FOUND` | 2 | `SMP-2240`·`SMP-2268` `card_p0_status: "NON_P0_FOUND"` (형상 `portray` 미기입) |

- **보류 99건**(5★ 포함 23 + `BV13SH56QE7B` 75 + `SMP-1853` 1)과 **`SMP-4826 ↔ SMP-1769`** 는 원장 무변경.

---

## 6. 검증기 v1.16 규칙 표 (C40~C52) — 최종 합성안

원칙: **필드 존재 기반 트리거(Field-Presence Trigger)**. 신규 규칙은 해당 신규 필드(`screen_type`·`track`·`ui_lang`·`portray_source`·`is_assist`·`discard_reasons`·`adopted_fields`·`is_auto`·`euphoria_status` PRE_RELEASE)가 있을 때만 발동한다.
`--ledger-check`(원장 자체 검사)는 레거시 유예, `--handoff`(1단계 인계)는 엄격(FAIL)이다.

| 규칙 ID | 조건(트리거) | 요구사항 | 일반/ledger | `--handoff` |
|---|---|---|---|---|
| **C40_SCREEN_TYPE_VAL** | `screen_type` 기재 캡처 · `track` 기재 캡처 | `screen_type` ∈ 8종 enum · `track` ∈ `regular`\|`joint` | FAIL | FAIL |
| **C41_GAUGE_REQUIRES_DETAIL** | `portray_source == gauge_screen`(루트 또는 멤버) | `screen_type == 2_detail_party` 캡처 + `t`(초, 숫자 ≥0) 필수 | FAIL | FAIL |
| **C42_NO_GAUGE_ON_OTHER_SCREENS** | `1/3/4/5/6/7/J0` 화면 캡처를 형상 근거로 인용(`card_evidence.path` 또는 `adopted_fields` 에 `portray`/`is_assist`) | 금지 — 형상은 `2_detail_party` 에서만 | FAIL | FAIL |
| **C43_CLEAR_TIME_REQUIRES_RESULT** | `clear_time` 기재 (ledger·sample 은 `screen_type` 존재 시에만) | `screen_type == 5_result`(또는 `kind == result`) 캡처 + `t` 필수 | WARN | FAIL |
| **C44_DAMAGE_SHARE_REQUIRES_STAT** | `damage_share` 기재 (ledger·sample 은 `screen_type` 존재 시에만) | `screen_type == 6_battle_stat`(tab=total) 또는 `kind == battle_stat`(tab=total) + `t` 필수 | WARN | FAIL |
| **C45_ASSIST_REQUIRES_DETAIL** | `is_assist == true` (ledger·sample 은 `screen_type` 존재 시에만) | `screen_type == 2_detail_party` 캡처 필수 | WARN | FAIL |
| **C46_EUPH_STATUS_ENUM** | `euphoria_status` 기재 | 6종(`VERIFIED`·`UNVERIFIED`·`USER_CONFIRMED`·`RULE_INFERRED`·`MISSING`·`PRE_RELEASE`) + null 밖 → FAIL | FAIL | FAIL |
| **C47_PRE_RELEASE_DETERMINISTIC** | `euphoria_status == PRE_RELEASE` | `euphoria_state == "BASE"` | FAIL | FAIL |
| **C48_POST_RELEASE_NO_RAW_INFERRED** | 원장 표본(모든 모드) — `euphoria_state` ∈ {1광상, 2광상} ∧ `euphoria_status == RULE_INFERRED` | 출시 후(출시일·판 비교 released)면 금지 → null 유지 | WARN (→ r36 FAIL) | FAIL |
| **C49_DISCARD_REASONS_ARRAY** | `discard_reasons` / `adopted_fields` 기재 | 배열 형태 + enum 원소만(§2-4) | WARN | FAIL |
| **C50_AUTO_ONLY_BATTLE** | `is_auto` 기재 또는 `adopted_fields` 에 `mode` | `screen_type == 3_battle` | WARN | FAIL |
| **C51A_JOINT_TRACK_FAIL** | `C6_JOINT_MODE` 해당 표본 (ledger·sample 은 `track` 존재 시에만) | `track == joint` 누락/불일치 금지 | FAIL | FAIL |
| **C51B_JOINT_J0_WARN** | `track == joint` 표본 | `screen_type == J0_joint_summary` 캡처 부재 → 경고 | WARN | FAIL |
| **C52_UI_LANG_ENUM** | `ui_lang` 기재 | `KR`/`CN`/`EN`/`JP`/`TW` 중 하나 | FAIL | FAIL |

**합성 메모(검수 확인 요청)**
1. C40 은 `screen_type`+`track` enum, C52 는 `ui_lang` enum 을 맡아 이중 보고를 피했다(원 표의 "C40 에서 track/ui_lang 도" 문구에서 `ui_lang` 몫을 C52 로 분리).
2. C48 은 필드 존재 트리거 예외다. **정규화 전 r34 원장**에서는 `--ledger-check` 가 C48 WARN 233건(출시 후 `RULE_INFERRED` 표본 수, 슬롯 325건)을 더 내고, **r35 정규화 후 사본 원장**에서는 0건이 되어 기준선 `FAIL 0 · WARN 13` 이 그대로复归한다. r34 원장에서도 13 이어야 한다면 C48 도 신규 필드 존재 시에만 발동하도록 조정 가능(제미나이 판단 요청).
3. `J0_joint_summary` 는 대응 `kind` 가 없어 `kind` 생략 시 자동 추론 대상에서 제외했다.
4. `discard_reasons` enum 값 6종은 설계 회의 예시(`SUPERSEDED_BY_DETAIL_PARTY`·`SUPERSEDED_BY_RESULT`·`SUPERSEDED_BY_BATTLESTAT`·`NOT_INFORMATIVE`·`OTHER`)에 5_result 초상화 무효화(`RESULT_PORTRAIT_INVALIDATED`)를 더해 확정했다.

---

## 7. 하위 호환 · 적용 시점

- **`[v1.16 검증기]`**: 위 C40~C52 를 `validate_new_sample_v1.16.py` 초안에 구현. 단위 테스트 `test_validator_v16.py`(기존 v1.15 회귀 253 + 신규 35 = 288) 전건 통과.
- **`[r35 즉시 원장 정규화]`**: `card_p0_status` 3값 매핑 · `eidolon` 제거 → `portray`/`is_assist` · `RULE_INFERRED` null 원복 · 미기재 PRE_RELEASE 62슬롯 부여 · r35 325건 주입. 임시 사본 드라이런에서 `--ledger-check` **PASS · FAIL 0 · WARN 13** 확인.
- **`[차기 라운드 점진 적용]`**: 기존 4,838캡처의 `screen_type`·`track`·`ui_lang` 개별 태깅(수집팀/재태깅 배치). `thumbnail_meta` 판독분은 현재 0건.
- 불변: `tab08.json`, `raid_parties.json`, `v14_mmr.js`, `mmr_v4.js`, `r26_ref.js`, 원본 `validate_new_sample.py`(v1.15).
