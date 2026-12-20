# v10.6-r38 데이터셋 스키마 (schema 1.5.2) — 표준 적용본

- **상태**: **적용본 — r35(1.5.0) · r37(1.5.1) · r38(1.5.2) 원장 반영 완료** (2026-12-20 · r35 `v10.6-r35` · r37 `v10.6-r37` · r38 `v10.6-r38`)
  - 1.5.0 은 r35 드라이런(`work/r35_dryrun_20261220/`)에서 검증 후 `v10.6-r35` 원장에 반영됐고(325건 주입 → 395건), **1.5.1 은 r37(`v10.6-r37` · `work/r37_staging_20261220/`)** 에서 5★ 이하 형상 검증 면제(A안 · 제미나이 총괄 R1 Q1~Q9)를 반영해 `members[].portray_exempt` 신설 · `portray_source` 정의 확장 · `card_p0_status` 의미 명문화를 추가한다.
  - **1.5.2 는 r38(`v10.6-r38` · `work/r38_staging_20261220/`)** 에서 사용자 확정 정책 3건(① 6★ 0명 파티 CONFIRMED_P0 ② 5★ 이하 슬롯 null+STAR_LE_5 통일 ③ 대여 포함 전원 0칸 CONFIRMED_P0)을 명문화한 **문서 개정**이다. 검증기 v1.17 은 무수정(정책 3건 모두 기계적 허용 — `--ledger-check` PASS · FAIL 0 · WARN 28 · 단위 304/304).
  - 1.4.1 문서의 나머지 절(파일 목록·로더 계약·탭08·레이드 파티·ID 규칙·표본 등록 규칙·검증)은 그대로 유효하며, 이 문서는 **1.5.0·1.5.1 에서 바뀌는 필드·enum·규칙**을 정의한다.
- **기준선**: v10.6-r36 · SCHEMA 1.5.0 · 검증기 v1.16 (`--ledger-check` PASS · FAIL 0 · WARN 13) → r37: SCHEMA 1.5.1 · 검증기 v1.17 (`--ledger-check` PASS · FAIL 0 · WARN 13 · 단위 304/304) → **r38: SCHEMA 1.5.2 · 검증기 v1.17 무수정 (`--ledger-check` PASS · FAIL 0 · WARN 28(C14 15·C44 12·C18 1) · 단위 304/304)**
- **참조 설계**: `work/r35_design_20261219/R35_GEMINI_DESIGN_PROPOSAL.md`(R1·R2·R3-Q1~Q3 합성안. R3-Q4·R4 표는 모델 드리프트로 폐기) · r37 `work/r37_staging_20261220/gemini_r1_response.md`(Q1~Q17 확정) · `work/r37_handoff_verify_20261220/R37_HANDOFF_AUDIT_REPORT.md` §7

---

## 1. 1.5.0 · 1.5.1 변경 요약

### 1-0. 1.5.2 변경 (r38 · 사용자 확정 정책 3건 명문화 · 문서 개정만)

| 구분 | 항목 | 내용 |
|---|---|---|
| 정책① | 6★ 0명 파티 `CONFIRMED_P0` | 파티 4인 전원이 5★ 이하(6★ 슬롯 0명)이고 상세 편성창 5칸 게이지 0칸(또는 텍스트 근거)이면 `CONFIRMED_P0` 로 인정한다. 이때 4슬롯 전원은 정책②에 따라 `portray: null` + `portray_exempt: "STAR_LE_5"` 다. r38 대상: `SMP-4914`·`SMP-5669`·`SMP-6018` |
| 정책② | 5★ 이하 슬롯 `portray: null` + `STAR_LE_5` 통일 | 5★ 이하 슬롯은 **근거(게이지 점등·텍스트)가 있더라도** `portray: null` + `portray_exempt: "STAR_LE_5"` 로 통일한다. 6★ 슬롯은 `portray: 0`(CONFIRMED_P0) 이다. 6★ 0명 파티처럼 전 슬롯이 5★ 이하이면 전 슬롯이 면제다. r38 대상: P0 89표본 · 125슬롯 |
| 정책③ | 대여(`is_assist: true`) 포함 파티 P0 | `is_assist: true` 대여 슬롯이 포함되어 있어도 파티 4인 전원 게이지 0칸(또는 텍스트 근거)이면 `CONFIRMED_P0` 로 인정한다. 해당 슬롯에 `is_assist: true` 를 기록한다. r38 대상: `SMP-4834`(소더비) |
| 문서 범위 | 변경 없음(검증기) | SCHEMA 1.5.2 는 문구 명문화만 수행한다 — 검증기 v1.17 규칙(C40~C54), enum, 필드 형식은 변경하지 않는다. r38 `card_judged_by: "r38_gemini_r1_verdict"` · `card_judged_at: "2026-12-20"` |
| 적용 내역 | r38 1,222표본 | §5-3 참조 |

### 1-1. 1.5.1 변경 (r37 · 5★ 이하 형상 검증 면제 A안)

| 구분 | 항목 | 내용 |
|---|---|---|
| 필드 신설(선택·nullable) | `members[].portray_exempt` | 5★ 이하 슬롯 형상 검증 면제 표식. enum **`STAR_LE_5`** 1종(확장 여지). 면제 슬롯은 `portray: null` 유지 (`members[].portray` 와 짝) |
| 정의 확장 | `portray_source: "text_meta_ranking_rule"` | 원문이 6★ 한정 규칙(`全6星角色均为0塑` 등)이면 **6★ 슬롯만 `portray: 0`**, 비(非)6★(5★ 이하) 슬롯은 `portray: null` + `portray_exempt: "STAR_LE_5"` 면제. `全0塑` 규칙이면 전 슬롯 0 |
| 의미 명문화 | `card_p0_status: "CONFIRMED_P0"` | **파티 단위 0塑(명함) 조건 충족** — 형상 근거가 있는 슬롯은 `portray: 0`, 면제 슬롯(5★ 이하)은 `portray: null` + `portray_exempt` 허용 |
| 검증기 | v1.16 → **v1.17** | `C53_P0_PORTAY_SCOPE` · `C54_PORTRAY_SOURCE_ENUM` 신설(§6) |
| 원칙 | 5★ 이하 형상 검증 면제 | 5★ 이하(마틸다·은빛 이글)는 형상 검증 대상에서 제외 — 5★ 슬롯은 어떤 경우에도 0으로 추정하지 않는다(추정 금지). r37 승격 32건(유효 29 + 중복 3)은 공급·MMR 불변(A안) |

### 1-2. 1.5.0 변경 (r35)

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
| `text_meta_ranking_rule` | 랭킹 영상의 규칙 카드/제목(`全0塑`, `6星角色为0塑造`, `全6星角色均为0塑`) 기반. 원문이 **6★ 한정**이면 6★ 슬롯만 0, 비6★(5★ 이하)은 `portray: null` + `portray_exempt: "STAR_LE_5"` 면제(r37 1.5.1) |
| `thumbnail_meta` | 썸네일 이미지 텍스트 판독 — **스키마 규격만 정의**(`portray_source: thumbnail_meta`, `thumbnail_url`, `read_at`), 현재 판독 0건 |

- `portray_source` 는 초상화 식별 축 `recognition_source`(`portrait_image`/`unverified_no_image`)와 **별개 축**이다.
- 위치: 원칙적으로 표본 루트 `specimens[].portray_source`. 멤버별 근거가 다를 때만 `members[].portray_source` 허용.

### 3-2. `members[].portray` · `members[].is_assist`

| 필드 | 형식 | 설명 |
|---|---|---|
| `portray` | 정수 `0~5` 또는 `null` | 부분 관측은 확인된 슬롯만 정수, 미확인은 `null`. 추론 금지 |
| `portray_exempt` | `"STAR_LE_5"` 또는 생략(**r37 1.5.1 신설** · **r38 1.5.2 정책② 통일**) | 5★ 이하 슬롯 형상 검증 면제 표식. 이 표식이 있으면 `portray` 는 `null` 이어야 한다. 6★ 슬롯에는 붙이지 않는다. r38부터는 `portray_source` 종류(게이지·텍스트)와 무관하게 5★ 이하 슬롯은 근거가 있어도 `portray: null` + `STAR_LE_5` 로 통일한다 |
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
- **의미(r37 1.5.1 명문화 · r38 1.5.2 보강)**: `CONFIRMED_P0` 는 **파티 단위 0塑(명함) 조건 충족**을 뜻한다 — 형상 근거가 있는 슬롯(보통 6★)은 `portray: 0`, 5★ 이하 면제 슬롯은 `portray: null` + `portray_exempt: "STAR_LE_5"` (4슬롯 전원 `portray: 0` 확인을 뜻하지 않는다). 정책①(6★ 0명 파티도 P0) · 정책③(대여 슬롯 포함 전원 0칸도 P0)도 이 의미에 포함된다.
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

### 5-2. r37 5★ 이하 형상 검증 면제 A안 — 32건 승격 (2026-12-20 · 제미나이 R1 Q1~Q9)

- 대상 **32건**(유효 29 + `rollup_excluded` 중복 3: `SMP-1190→1136` · `SMP-1202→1214` · `SMP-1463→1478`): BV별 `BV16nk6zuEao` 9 · `BV1bkJz61E1L` 8 · `BV13SH56QE7B` 8(유효 6) · `BV1WiNK66ETZ` 3 · `BV1xa1jzsEx2` 4(유효 3).
- 패치 내용: `card_p0_status: "CONFIRMED_P0"` · `portray_source: "text_meta_ranking_rule"` · `card_p0_basis: ["rule_notice"]` · `card_evidence`(BV별 규칙 카드 quote·t·url·path) · `card_judged_by: "r37_lowstar_exemption_gemini_r1"` · `card_judged_at: "2026-12-20"` · 6★ 96슬롯 `portray: 0` · 5★ 32슬롯 `portray: null` + `portray_exempt: "STAR_LE_5"`.
- 규칙 문구 상충(Q3): `BV13SH56QE7B`(t=43)·`BV1xa1jzsEx2`(t=44)의 영상 규칙 카드 `1.全6星角色均为0塑。`(UP주 작품 내 자막)를 정본 근거로 채택 — 제목/집계자 댓글(`全0塑`)은 5★ 0의 근거로 쓰지 않는다. 기존 `BV1xa` 6★ 18건(`card_p0_basis:["title"]`)은 6★=0 결론이 두 문구 모두에서 참이므로 유지.
- 무영향 실증: S2 공급 집합·셀·MMR v4 지표·공식 98팀 재현·06 명함 카운트 불변(A안) · `mmr_v4.js` 무수정.
- **승격 근거 보강 — `BV1WiNK66ETZ` 댓글 98/98 전수(2026-12-20 · 수집팀장 최종 마감 회신 · 로그인 협업)**: Drive `1n6vRRnulhd6RBxrwmNB_eXREu_8Saf-_` → `comments_98_full.json`(`1QketXHKqOjZ-ORTXmK8T-s57y4Dn1jgW`, md5 `a00d72e6…`, sha256 `3549c388…`) · 독립 검증(`work/r37_comments_verify_20261220/verify_comments_98.json`): 총 **98**(최상위 43 · 답글 55) · 고정 댓글 **0/98** · UP주 `射线质态` 댓글·답글 **0/98** · 은빛 이글(`小春雀儿`/Eagle)·5★ 이하 형상(`五星`·`四星`·`三星`·`满塑`·`塑造`·`塑性`) 언급 **0/98** · 수정/삭제 흔적 키워드 0 · 일반 형상 언급 9건(모두 6★ 팀 맥락). → 해당 3건(`SMP-0282`·`SMP-0283`·`SMP-0284` — 은빛 이글 포함 파티)의 `card_comments_audit` 필드·`card_notes` 에 기록(추가 5★ 근거·반증 없음, A안 승격 유지).
- **규칙 범위 확정 — `BV13SH56QE7B`·`BV1xa1jzsEx2`(수집팀 공식 확인 2026-12-20)**: 공식 규칙 카드(`1.全6星角色均为0塑。`)가 기준이며 제목·댓글 약칭(`全0塑造`/`全都是0塑`)이 섞인 것 · A안(5★ 이하 형상 검증 제외 · 6★ 0塑 충족 시 파티 `CONFIRMED_P0` 승격) 처리로 확정 — `meta.r37_apply.evidence_addendum.rule_scope_confirmation` 기록.
- `card_comments_audit`(r37 선택 기록 필드 — 검증기 규칙 대상 아님 · 댓글 전수 감사 증빙 구조체) · `meta.r37_apply.evidence_addendum`.

### 5-3. r38 승격·교정 1,222표본 (2026-12-20 · 제미나이 R1 Q1~Q14 전건 승인 · SCHEMA 1.5.2)

- **고유 1,222표본**(원천 합 1,226 − 중복 SMP-ID 4 병합: `SMP-2164`·`SMP-2165`·`SMP-3159`·`SMP-3160`): `CONFIRMED_P0` 388(텍스트 309 · 게이지 79) · `NON_P0_FOUND` 834(텍스트 693 · 게이지 141).
- 원천: G1095(MID 504 + A23 556 + SUPP 25 + SUPP3 11, 3414 격리 후) · S2 신규 56(6018 정책① 교정 포함) · S1 13+교정 3 · 57링크 확정 55(HOLD 2 제외). 미포함 19표본(a23 6★0명 P0 17 + `SMP-6070`·`6071`)은 r39 이월 · `SMP-5844` 승격 취소.
- 패치: 텍스트 P0 → `portray_source: text_meta_strict` + `card_p0_basis`/`card_evidence`(quote·url) · 게이지 P0 → `portray_source: gauge_screen` + `card_p0_basis: ["게이지(상세 편성창 5칸 가로 게이지 0칸 점등)"]` + `card_evidence`(field detail·quote·url·t·path) + `captures[]` `{kind: detail, screen_type: 2_detail_party, t, ui_lang?, status: CAPTURED, path, source_url, note}`(track 미기재 — C51A 방지) · NON → `card_p0_status: NON_P0_FOUND` + 판정 메타만 · 멤버: 6★ `portray: 0`(1,427슬롯) · 5★ 이하 `portray: null` + `STAR_LE_5`(125슬롯) · assist 6표본 `is_assist: true`.
- 이관·격리: `SMP-4584→1590` · `SMP-3414→2063` · `SMP-1692→3196` · `SMP-4794→1768` 논리 격리(`rollup_excluded`+`duplicate_of`+사유) · 고아 파티 3 논리 삭제 · 멤버 정정 36표본 · `SMP-4441` clear_time 23:13:38 정정.
- 원장 후: 표본 5,823 · 유효 4,866 · `rollup_excluded` 957 · 파티 3,683(활성 3,544·deleted 139) · 삭제 92 · `card_p0_status` CONFIRMED_P0 1,582 / NON_P0_FOUND 1,055 / NO_EVIDENCE 697 / null 2,489 · `portray_source` text_meta_strict 329 / text_meta_ranking_rule 403 / thumbnail_meta 1 / gauge_screen 80.
- 무수정: `v14_mmr.js`·`mmr_v4.js`·`r26_ref.js`·`raid_parties.json`·`data.js`. 민감도 기록(재계산 미실시): v4 S2 공급 official98 +14표본(9 TIER1 파티)·제거 0 · v14 공급 셀 29개 변동 가능.

---

## 6. 검증기 v1.16~v1.17 규칙 표 (C40~C54) — r38: v1.17 무수정(정책 3건 기계적 허용, FAIL 0)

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
| **C53_P0_PORTAY_SCOPE** (v1.17) | `card_p0_status == CONFIRMED_P0` ∧ `portray_source == text_meta_ranking_rule`(루트/멤버) | ⓐ 6★ 슬롯은 `portray == 0` 필수 ⓑ `portray_exempt == STAR_LE_5` 슬롯은 `portray == null` 필수 ⓒ `portray_exempt` ∈ `STAR_LE_5` ⓓ 6★ 슬롯에 `portray_exempt` 부착 금지 (별 등급은 `ssot_chars.json` `star`) | FAIL | FAIL |
| **C54_PORTRAY_SOURCE_ENUM** (v1.17) | 루트·멤버 `portray_source` 기재 | `PORTRAY_SOURCES` 4종(`gauge_screen`·`text_meta_strict`·`text_meta_ranking_rule`·`thumbnail_meta`) 중 하나 | FAIL | FAIL |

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
- **`[v1.17 검증기]` (r37)**: C53~C54 를 `validate_new_sample.py` v1.17 에 구현 · 단위 테스트 `test_validator_v17.py`(v1.16 회귀 289 + 신규 15 = **304/304**). r36 원장 → v1.17 `--ledger-check` **PASS · FAIL 0 · WARN 13** · r37 패치 원장 → **PASS · FAIL 0 · WARN 13**.
- **`[r37 원장 반영]`**: 5★ 이하 면제 32건 승격(§5-2). `mmr_v4.js`·`v14_mmr.js` 무수정 · 표본 5,823 · 유효 4,870 · 격리 953 불변.
