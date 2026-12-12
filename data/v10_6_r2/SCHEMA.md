# v10.6-r2 데이터셋 스키마 (schema 1.0.0)

- **데이터셋 버전**: `v10.6-r2` — 원본 `meta.version` `v10.6` + `meta.revision` `v10.6-r2`
- **스키마 버전**: `1.0.0` — 이 문서의 필드·ID·번호 규칙. 필드 의미가 바뀌면 올린다.
- **불변 스냅샷**: `manifest.json` 의 `snapshot.snapshot_id`(`05f1ff53b6f75b6e692a05259112e4bb`), 파일별 `md5`·`sha256`·`bytes`.
- 원본 JSON 3종은 `downloads/` 에서 **바이트 그대로** 복사했다. 이 폴더의 `parties.json`·`specimens.json`·`tab08.json` 은 수정하지 않는다.

## 파일

| 파일 | 내용 |
|---|---|
| `manifest.json` | 버전 2종, 건수, 스냅샷 파일 md5, 표본 번호 규칙, 삭제·병합 정책, `verification_summary` |
| `parties.json` | `meta` + `parties[298]` (4인 파티 원장) |
| `specimens.json` | `meta` + `specimens[1598]` (`SMP-0001~1598`) |
| `tab08.json` | `characters[142]` · `bosses[29]` · `unregistered_characters[4]` · `status_legend` · `extension_slots` |
| `dataset.js` | 위 3종을 그대로 담은 로더. `window.PICKLE_DATASET_REGISTRY['v10.6-r2']` 등록(자동 생성, 직접 수정 금지) |
| `CHANGELOG.md` | v10.6 → v10.6-r2 변경 요약 |

## 로더 계약 (`dataset.js`)

```js
window.PICKLE_DATASET_REGISTRY['v10.6-r2'] = {
  dataset_version: 'v10.6-r2',
  schema_version: '1.0.0',
  counts: { parties, specimens, characters, bosses, unregistered_characters },
  expected: { parties: 298, specimens: 1598, characters: 142, bosses: 29 },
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
| `sample_ids[]` | 이 파티에 귀속된 표본 번호 — **표본의 `party_id` 와 양방향 일치해야 한다** |
| `verification_status` | `VERIFIED`/`CONFLICT`/`UNVERIFIED`/`MISSING`/`COMPOSITION_UNRESOLVED` |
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
2. **신규 번호**: 현재 마지막 `SMP-1598` → 다음은 **`SMP-1599`**(`manifest.specimen_numbering.next`). 번호는 4자리 이상 zero-pad.
3. **삭제는 논리 삭제**: 레코드에 `deleted: true` 를 남기고 목록에서 제외한다. 물리 삭제·번호 재배열 금지.
4. **병합**: 흡수된 레코드에 `merged_into`(대상 `party_id` 또는 `sample_id`)를 적고, `merged_into` 대상은 반드시 존재해야 한다.
5. `party_id` 는 중복 금지. 광상 상태가 다른 조합은 별도 `party_id`(`-base`/`-eN`)로 분리한다.

## 검증 (반영 조건)

`verify_dataset.py` 가 아래를 확인하고 `manifest.verification_summary` 에 기록한다. 하나라도 실패하면 반영을 중단한다.

- 건수: 파티 298 · 표본 1,598 · 캐릭터 142 · 보스 29
- 표본 번호 중복 0 · 결번 0 · `SMP-0001~1598` 연속
- 파티↔표본 양방향 연결 불일치 0 (`sample_ids` ↔ `specimens.party_id`)
- 딜러 없는 파티 0 · 4슬롯 아닌 파티 0 · `party_id` 중복 0
- 스냅샷 파일 md5 일치 · `merged_into` 대상 유효
- 현재 결과: **PASS** (`duplicate_specimen_nos 0`, `missing_specimen_nos 0`, `orphan_sample_ids 0`, `zero_dealer_parties 0`, `bidirectional_link_mismatches 0`)
