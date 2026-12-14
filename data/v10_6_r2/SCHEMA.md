# v10.6-r5 데이터셋 스키마 (schema 1.2.0)

- **데이터셋 버전**: `v10.6-r5` — 원본 `meta.version` `v10.6` + `meta.revision` `v10.6-r5`. 폴더명은 화면·스크립트 참조 경로(`data/v10_6_r2/`)를 유지하려고 그대로 두었다(내용·버전은 `manifest.revision`).
- **스키마 버전**: `1.2.1` — 이 문서의 필드·ID·번호 규칙. 필드 의미가 바뀌면 올린다.
  - 1.2.1(2026-12-15): 표본 `row_capture`(표·행·행 단일 캡처 경로·인쇄 총피해/턴평균·match=basis) 추가 — R-B1-UNREAD(못 읽던 표 7개 75행) 행 배정 근거. 표본 `rank_card`에 `summary_card`·`individual_cards`·`members_printed`·`ledger_rank`·`verdict` 확장(레이드 카드 요약/개별 2종 대조).
  - 1.2.0(2026-12-14): 표본 `composition_basis`(direct/party_row/derived)·`composition_evidence`·`composition_direct`·`server_basis`·`member_correction`·`party_id_before_split`·`party_id_before_merge`, 파티 `composition_correction`·`euphoria_variant.differing_members`, tab08 `version_periods`·`server_legend`·`composition_legend` 추가.
  - 1.1.0(2026-12-14): 상태값 `USER_CONFIRMED` 추가(사용자 확인·사용자 기본값 규칙으로 확정된 값). 파티 `split_variant`/`split_reason`/`split_from`(구성 분리), `position_rule_hold`(규칙 적용 보류), 표본 `user_confirmed`/`user_confirmed_at`/`party_id_before_merge`, 파티 `deleted`+`merged_into`(논리 삭제·병합) 명문화.
- **불변 스냅샷**: `manifest.json` 의 `snapshot.snapshot_id`(`1a5eb56ff6544bc0654ba055ba4b7a28`), 파일별 `md5`·`sha256`·`bytes`. 판본이 바뀌면 새 스냅샷을 기록한다(직전 `v10.6-r4` 스냅샷 `973aca5e…`·`v10.6-r3` `07aa8e99…` 는 CHANGELOG에 남는다).
- 원본 JSON 3종은 `downloads/` 의 원본을 기준으로 하되, `v10.6-r3` 는 신규 표본 등록분(`SMP-1599~1612`)과 파티 4건이, `v10.6-r5` 는 사용자 확정 33건 + 서버·기간 정리(이름·판·캐릭터 기본값·새 표본 4)이 반영된 등록본이다. 표본 번호는 불변이다.

## 파일

| 파일 | 내용 |
|---|---|
| `manifest.json` | 버전 2종, 건수, 스냅샷 파일 md5, 표본 번호 규칙, 삭제·병합 정책, `verification_summary` |
| `parties.json` | `meta` + `parties[303]` (활성 302 · 논리 삭제 1 = K-216) |
| `specimens.json` | `meta` + `specimens[1612]` (`SMP-0001~1612`) |
| `tab08.json` | `characters[142]` · `bosses[29]` · `unregistered_characters[4]` · `status_legend` · `extension_slots` |
| `dataset.js` | 위 3종을 그대로 담은 로더. `window.PICKLE_DATASET_REGISTRY['v10.6-r5']` 등록(자동 생성, 직접 수정 금지) |
| `CHANGELOG.md` | v10.6 → v10.6-r4 변경 요약 |

## 로더 계약 (`dataset.js`)

```js
window.PICKLE_DATASET_REGISTRY['v10.6-r5'] = {
  dataset_version: 'v10.6-r5',
  schema_version: '1.0.0',
  counts: { parties, specimens, characters, bosses, unregistered_characters },
  expected: { parties: 310, specimens: 1612, characters: 142, bosses: 29 },
  snapshot: { created_at, snapshot_id, files: [{path, bytes, md5, sha256}] },
  meta: { party, specimen, tab08 },
  parties, specimens, characters, bosses, unregistered_characters,
  status_legend, extension_slots
}
```
`<script src="data/v10_6_r2/dataset.js" defer>` 로 읽는다. `fetch()` 를 쓰지 않아 `file://` 과 GitHub Pages 양쪽에서 동작한다.

## 파티 (`parties[]`)

| 필드 | 설명 |
|---|---|
| `party_id` | 파티 ID (예: `q000`, `K-131`, 분리 접미사 `-base`/`-eN`) |
| `party_name` / `party_archetype` | 파티명·계열 |
| `slots[4]` | `slot_no`(1~4, 딜러>서폿>탱커), `character_name`, `position`, `euphoria_state`(`미광상`/`1광상`/`2광상`/null), `position_status`, `euphoria_status`, (2광상) `euphoria_archetype`·`_match`·`_note`, (후보) `euphoria_candidate`·`_evidence` |
| `base_character_cn` / `_kr` | 기준 캐릭터(중섭/한섭) |
| `contractor` / `contractor_status` | 안조 날라 계약 대상 |
| `deleted`·`merged_into` | 논리 삭제·병합(K-216 → q098) |
| `sample_ids[]` | 이 파티에 귀속된 표본 번호 — **표본의 `party_id` 와 양방향 일치해야 한다** |
| `verification_status` | `VERIFIED`/`CONFLICT`/`UNVERIFIED`/`MISSING`/`COMPOSITION_UNRESOLVED`/`MERGED`(병합돼 논리 삭제) |
| `has_card_party`·`card_*`·`card_specimen_stats` | 명함(카드) 파티 판정과 표본 집계 |

## 표본 (`specimens[]`)

| 필드 | 설명 |
|---|---|
| `sample_id` | `SMP-####` 불변 번호 |
| `party_id` | 소속 파티 |
| `sample_type` | `v85_rows`(12)·`ice_mid`(233)·`sampleData`(973)·`ice_long`(222)·`raid`(141)·`v85_auto37`(17) |
| `server`·`version`·`raid_name`·`boss_name` | 출처 환경 |
| `dealer_afflatus_hit`·`_status` | 딜러 상성 여부 |
| `mode`·`rank`·`score`·`total_damage`·`dpr` | 실측값(없으면 null, 0 대체 금지) |
| `source_urls`·`note`·`source_record_id` | 출처·비고 |
| `verification_status` | 값 검증 상태 |
| `extra_scores` | 원문에만 있는 지표 보존 |
| `has_card_party`·`card_*` | 명함 판정 |
| `members[4]` | `slot_no`·`character_name`·`position`·`euphoria_state`·`euphoria_status`·`euphoria_evidence`·계열 후보 |

## 탭08 (`tab08.json`)

- `characters[142]`: `character_id`·`name_ko/en/cn`·`roster_status`(예: `BASELINE_139`, `VER_4_2_INCLUDED`, `VER_3_9_INCLUDED`)·`afflatus`·`versions`·`notes`
- `bosses[29]`: `boss_id`·`name_ko/cn/en`·`boss_afflatus`·`counter_afflatus(_1/_2)`·`stat_bonus_afflatus(_1/_2)`·`verification_status`·`source_urls` 등
- `unregistered_characters[4]`, `status_legend`(8), `extension_slots`(캐릭터·보스 확장 자리)

## ID·번호 규칙

1. **표본 번호 불변**: `SMP-0001`부터 순차. 기존 번호는 변경·재사용 금지.
2. **신규 번호**: 현재 마지막 `SMP-1612` → 다음은 **`SMP-1613`**(`manifest.specimen_numbering.next`). 번호는 4자리 이상 zero-pad.
3. **삭제는 논리 삭제**: 레코드에 `deleted: true` 를 남기고 목록에서 제외한다. 물리 삭제·번호 재배열 금지.
4. **병합**: 흡수된 레코드에 `merged_into`(대상 `party_id` 또는 `sample_id`)를 적고, `merged_into` 대상은 반드시 존재해야 한다.
5. `party_id` 는 중복 금지. 광상 상태가 다른 조합은 별도 `party_id`(`-base`/`-eN`)로 분리한다.

## 표본 등록 규칙 (v10.6-r3)

- `mode: null`(자동/수동 미상) 표본은 **등록은 하되 06 통계·필터·07 MMR 계산에서 제외**한다. 06 하단 「신규 등록 · 모드 미상」 접힘 블록과 관리·08 패널에서만 보인다.
- 같은 4인 조합은 하나의 `party_id`. 광상 상태가 다르면 `-base`/`-eN`으로 분리한다(`SMP-1600` → `q000-base`).
- 원문에 근거가 없는 계열·포지션은 `null`/`PENDING`으로 두고 추측해 채우지 않는다(`N-001`·`N-003`·`N-004`).

## 검증 (반영 조건)

`verify_dataset.py` 가 아래를 확인하고 `manifest.verification_summary` 에 기록한다. 하나라도 실패하면 반영을 중단한다.

- 건수: 파티 310 · 표본 1,612 · 캐릭터 142 · 보스 29
- 표본 번호 중복 0 · 결번 0 · `SMP-0001~1612` 연속
- 파티↔표본 양방향 연결 불일치 0 (`sample_ids` ↔ `specimens.party_id`)
- 딜러 없는 파티 0 · 4슬롯 아닌 파티 0 · `party_id` 중복 0
- 스냅샷 파일 md5 일치 · `merged_into` 대상 유효
- 현재 결과: **PASS** (`duplicate_specimen_nos 0`, `missing_specimen_nos 0`, `orphan_sample_ids 0`, `zero_dealer_parties 0`, `bidirectional_link_mismatches 0`)
