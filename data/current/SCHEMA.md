# v10.6-r34 데이터셋 스키마 (schema 1.4.1)

- **데이터셋 버전**: `v10.6-r34` — 원본 `meta.version` `v10.6` + `manifest.revision` `v10.6-r33`. 폴더명은 화면·스크립트 참조 경로(`data/current/`)를 유지하려고 그대로 두었다(내용·버전은 `manifest.revision`).
- **스키마 버전**: `1.4.1` — 이 문서의 필드·ID·번호 규칙. 필드 의미가 바뀌면 올린다.
  - 1.4.1-r34(2026-12-19): **v10.6-r34 r34 통합 정비(v3 26행 병합 9 · 3건 정정 · 게이지 P0 SOP)** — 표본 **5,825**(유효 **4,872** · rollup_excluded 953 유지) · 파티 3,683(활성 **3,549** · deleted **134**) · 06 인라인 유효 **3,933행**.
    - **물리 삭제 9건**: 동일클리어 병합 9쌍의 delete `SMP-4279·4165·4828·4154·4024·3132·4577·1932·3237` 제거(deleted_specimens 누적 90) · 고아 파티 9개 논리 삭제(`deleted_at`·`r34_note`). 번호 재사용 금지(검증기 v1.15 `DELETED_SMP_IDS` 90).
    - **정정·백필**: SMP-1697(mode 수동·clear_time 13:57:10·author Twaril) · SMP-1711(clear_time 2025-01-26 20:11:15·Lord) · SMP-1736(버틴) · SMP-1895(Nyx) · SMP-2069(人可) · SMP-2252(NON_P0_FOUND·보조 URL) · SMP-1923(clear_time 14:44:17·イルカ(ドア)) · SMP-2270(CN 4.0·damage_share) · SMP-2149(CN 3.6·미러) · SMP-6063(score_capped true) · SMP-3251(원본 BV1Zz9aBWEgR·damage_share·麒麟Kt·score_capped true) · SMP-1949/2033/2038/2034/2037/2019(clear_time·damage_share·카페 URL 정리) · SMP-2250(미러) · SMP-1193(clear_time 2026-09-28 22:43:14·total_damage 37,357,666·원본 BV1tZaW6YE6H). 다중 URL 표본만 `source_primary_url`+`source_metadata` 배열(2건 이상) 규격 적용.
    - **3건 정정**: SMP-6007(total_damage 20,615,199·score_capped false·damage_share_sum 34,621,746·card_p0 CONFIRMED_P0 게이지 근거·리아논 euphoria BASE) · SMP-3252(score_capped true·cap_damage 200,000,000·damage_share_sum·card_p0 NON_P0_FOUND·captures) · SMP-3099(cap_quarantine 해제·clear_time 2026-09-24 10:46:21·captures). SMP-3099↔SMP-6312 중복 후보는 note만(보류).
    - **SOP v1.13 §5-8-3(신설)**: 로스터/편성 화면 영문명 아래 가로 5칸 게이지는 형상(돌파) 단계 — 점등 0칸=0형상(P0). 4인 전원 식별 프레임에 한해 `card_p0_status=CONFIRMED_P0` 간접 UI 근거 허용(`card_p0_basis`에 게이지 명시 · `card_evidence` 캡처 경로). 검증기 **v1.15 C35_P0_GAUGE**(WARN) — 게이지 근거인데 캡처 증빙 누락 시 경고.
        - **광상(euphoria_state) 버전 원칙(R1d · 사용자 스티어링 2026-12-19)**: `tab08` 1광상 출시 판 ≤ 표본 판이면 빈 광상 기본 적용(1광상 · `RULE_INFERRED`), 미출시·미구현은 `BASE`(VERIFIED). SMP-6007 레콜레타·J 1광상 / 리아논·미스 스트레인저 BASE · SMP-1568 울리히 1광상→BASE(출시 4.1 > 표본 3.6 GL) · SMP-1949 이졸데 1광상 / 베릴·로렌츠·리아논 BASE · SMP-2019 투스 페어리 1광상 / 노사전·키페리나·리아논 BASE · 미구현 10표본(쌍둥이·리아논·헤도네·에버에코) 40슬롯 BASE · SMP-6063 note 정리(값 불변) — 총 53슬롯.
- **불변**: `v14_mmr.js`·`mmr_v4.js`·`r26_ref.js`·`tab08.json`·`raid_parties.json` 무수정 · 07 정식 98팀 MMR(1388.2/522.5)·07 MMR v4 수치 불변 · 저장값 87키 보존.
  - 1.4.0-r33(2026-12-19): **v10.6-r33 r33 원장 물리 삭제(81) + 영상 우선 다중 출처 스키마** — 표본 **5,834**(유효 **4,881** · rollup_excluded 953 유지) · 파티 3,683(활성 **3,558** · deleted **125**) · 06 인라인 유효 **3,941행**.
    - **물리 삭제 81건**: 06 중복 89쌍 중 핵심축(4인 순서무관·버전·모드·보스·서버·총피해) 일치 81쌍의 높은 ID 81건을 `specimens.json` 에서 제거(`manifest.specimen_numbering.removal_policy="physical_delete"` · `deleted_specimens[81]` · `meta.r33_apply`). 삭제 전 keep 표본 빈 필드에 `source_author` 74건 · `clear_time` 51건(충돌 3건 SMP-1684·2023·2065 제외) fallback 승계. 삭제 번호는 **재사용·재부여 금지** — 검증기 v1.14 `DELETED_SMP_IDS` C1_SAMPLE_ID FAIL · `next_smp_id` SMP-7548 유지.
    - **상충 8쌍**: 7쌍(높은 ID SMP-4279·4165·4828·4154·4024·3132·4577)은 삭제 보류·원문 위임(06 `r[12]=1` 유지) · SMP-2240↔2268은 별개 클리어 2건으로 분리 확정(둘 다 유지, `r[12]=0`).
    - **고아 파티 논리 삭제 81**: `parties.json` 의 고아 자동 파티 81개 `status="deleted"`(행·`sample_ids` 감사 추적 보존, `merged_into` 미지정, `r33_note`) · `meta.active_count=3558` · `meta.deleted_count=125`(기준선 38↔실제 44 불일치 정정).
    - **다중 출처(영상 우선) 스키마 신설(선택 필드)**: `source_primary_url` · `source_urls`(영상 우선 정렬) · `source_metadata[{url, kind, platform, role}]` — `source_urls` 2개 이상 표본에만 선택 적용. `platform` enum `youtube|bilibili|arca|naver_cafe|other` · `kind` `video|article` · `role` `primary|secondary`(primary 정확히 1개=최상단). 대표 우선순위: 영상(YouTube > Bilibili) 중 결과창·클리어 시각 직접 확인 → 없으면 원작자 커뮤니티 글(Arca/Cafe) → 미러·재업로드는 항상 보조. 상한 동점은 원문 실사로 동일 클리어 100% 확정 시에만 병합(r34+). 검증기 **v1.14 C34_SOURCE_MULTI** — 기존 원장 행은 새 필드가 없어 영향 없음.
    - **불변**: `v14_mmr.js`·`mmr_v4.js`·`r26_ref.js`·`tab08.json`·`raid_parties.json` 무수정 · 07 정식 98팀 MMR(1388.2/522.5)·07 MMR v4 수치 불변 · 명함(P0) 1,015 불변.
  - 1.3.1-r30(2026-12-19): **v10.6-r30 r30 최종 편입 v2(전건 격리)** — 표본 5,915 · 유효 4,962 · rollup_excluded 953(신규 격리 685: VERSION_NULL_UNVERIFIED 25 · MODE_NULL_UNVERIFIED 5 · CAPTURES_MISSING 655) · 파티 3,683(활성 3,639) · 신규 편입 SMP-6877~7547(671). **신규 필드 없음**(스키마 1.3.1 유지) — 격리 표본에 `rollup_exclusion_reason`·`rollup_exclusion_subreason`·`rollup_exclusion_detail`, 재가공 근거 `r30_v2_schema`, `boss_canon_status`·`boss_id_canon`·`name_match_status` 등 선택 필드 추가. `v14_mmr.js`·`mmr_v4.js`·`r26_ref.js`·`tab08.json` 무수정.
  - 1.3.1-r29(2026-12-19): **v10.6-r29 통합** — 에이전트4 v2 847 + 신규 5편입 · mane 편성 정정 4건 · C5 B안 3건(SMP-2175·2573·2586) · mane 525 차기 보류. 표본 5,244 · 파티 3,011(활성 2,967) · 유효 4,977. **신규 필드 없음**(스키마 1.3.1 유지) · meta/manifest `r29_apply`·`manifest.snapshot_r28_final` 추가. `v14_mmr.js` 정식 98팀 MMR 불변(재계산 98/98 diff 0.0).
  - 1.3.1-r28(2026-12-19): **v10.6-r28 통합** — 마스터원장 v3 병합(01a 필드별 채택표 · 01b~01d 1,274건 신규 편입) + 플랫폼 135 QA 백필 9표본 + party_id 재배정 27건 수용 + 중복 격리(SMP-2774·2788·3121·3128). 표본 4,392 · 파티 2,158(활성 2,114) · 유효 4,134. **신규 필드 없음**(스키마 1.3.1 유지) · meta/manifest `r28_apply`·`manifest.snapshot_r27_final` 추가. `v14_mmr.js` 정식 98팀 MMR·정적 3페이지 표 값(r23 스냅샷) 불변.
  - 1.3.1(2026-12-18): **v10.6-r27 통합** — 총괄 심의 5건 반영. 표본 신규 필드 `score_capped`(전수 통일 47행)·`cap_damage`·`cap_basis`·`cap_quarantine`·`cap_quarantine_reason`·`cap_flag_only`·`damage_share_sum`(4인 합, 딜표 있는 행), `dealer_top_mismatch`·`dealer_top_mismatch_detail`, `euphoria_status=RULE_INFERRED`·`euphoria_rule_inferred`(규칙 추정 — VERIFIED 아님), `euphoria_normalized_from`('미광상'→BASE 정규화), `score_precision_before_r27`, `meta.r27_apply`·`manifest.r27_apply`·`manifest.snapshot_r26_final`. 표본 3,118·파티 917 그대로, `SMP-2278` 4인 구성만 변경(키페리나) · `SMP-2774` 논리 격리. `data/inline/data.js`·`v14_mmr.js` 불변.
  - 1.3.0(2026-12-17): **v10.6-r26 통합** — r25 premerge_final 1,019표본(`SMP-2101~3119`) 병합(표본 2,099 → **3,118**), 파티 510 → **917**(K-153-u1 · 신규 최소 파티 406). 표본 신규 필드(`captures`·`damage_share`·`source_images`·`video_labels`·`video_scan`·`witness_turns`·`field_status`·`read_status`·`score_capped`·`score_status`·`card_evidence`·`card_p0_status`·`crawl`·`na_fields`·`slot_order_confirmed`) 수용, `meta.r26_apply`·`manifest.r26_apply`·`manifest.snapshot_r24_final` 추가. 기존 정본 2,099행 값·점수·MMR·`data/inline/data.js`·`v14_mmr.js` 불변.
  - 1.2.9(2026-12-16): **R24 원장 병합(샤드 1)** — 표본 1,676 → **2,099**(다음 번호 `SMP-2101`), 파티 326 → **510**(신규 184 활성). 문서화만 했고 **필드 의미는 바꾸지 않았다**: 표본 `source_images[]` 객체 규격(`{url, role, platform, original, width, height, capture_path}` — SOP v1.11 §4-2 아카라이브 직링크), `excluded_images[]`(`reason`: avatar·channel_icon·emoticon·tiny·placeholder), `crawl`(`html_fetched`·`blocked_429`·`interval_sec`), `captures[].status`(`CAPTURED`/`PENDING_LOCAL_CAPTURE`)·`captures[].restored_from`, `damage_share_note`(Σ피해 ≠ 결과창 점수 근거), `meta.batch1_batch2_backfill`·`meta.r24_apply`, `manifest.r24_apply`·`manifest.snapshot_r23_final`·`manifest.specimen_numbering.hold_note`, 파티 `status` 기본값 `active`. 점수·판·모드·보스·4인·상태 값은 정본 대비 변경 0건이다.
  - 1.2.8(2026-12-15): **R23 보완 패치(④번)** — 명함(P0) 판정 축 `card_p0_status`(`CONFIRMED_P0`/`NON_P0_FOUND`/`NO_EVIDENCE`)·`card_p0_basis`(근거 필드 목록)·`card_evidence[]`(`{field,quote,url}` 원문 발췌)·`card_p0_abbrev`(약칭 인정 17건) 문서화. 기존 `card_status`(카드 판정 신뢰도)와 **다른 축**이며 덮어쓰지 않는다(SOP v1.8 §5-8-4). `card_judged_by` 어휘에 `bilibili_text_scan`(제목·설명·태그·고정댓글 판독) 추가. 데이터셋 버전은 `v10.6-r23` 그대로(보완 패치).
  - 1.2.5(2026-12-15): **R23 보완 패치(③번)** — `specimens.meta.video_labels.videos[]` 에 `result_screen`(status·t·score_printed·verdict)·`captures`·`frames_captured` 추가(영상 라벨 신뢰도 근거). 표본 `note` 플래그 태그 어휘: `[SCREEN_SCORE_CONFIRMED]`·`[SCREEN_SCORE_NEAR]`·`[FLAG_SCORE_PENDING_RUN_IDENTIFICATION]`·`[FLAG_SCORE_UNVERIFIED_SCREEN]`. `clear_count`·`single_battle`(영상 내 전투 1회·타임라인)도 함께 기록. 데이터셋 버전은 `v10.6-r23` 그대로(보완 패치 — 번호를 올리지 않는다).
  - 1.2.5 추가(p2 보완, 2026-12-15): 표본 `name_correction`·`mode_mismatch_detected`·`mode_conflict`·`damage_share_note`, RP `rooms[b].boss_name_before`·`boss_name_basis`·`boss_name_fixed_at`, 표본 `meta.changes_current3_p2`·`meta.duplicate_audit_r23_p2` — 모두 선택 필드(기존 판독 규칙 불변). 검증기 v1.7 은 `C6_ROOMS`(rooms↔표본 보스명) · `C7_DUP_BYPASS`(우회 중복)를 추가로 본다.
  - 1.2.6(2026-12-15): **RP 단위 재정의 — «카드 1장(팀 1건) = RP 1건» → «(카드, 팀) = RP 1건»**. 카드 한 장 안에서 방마다 팀이 갈리는 카드가 6장 이상 확인됨(`BV1xa1jzsEx2` TOP.1 의 q006·q039·q110 등). **shared_clear 우선 규칙**: 방 점수(`rooms[b].score`·`boss_name`)는 카드 인쇄값을 그대로 두고, 표본 소유(`rooms[b].sample_id`·표본 `raid_party_id`)는 한 팀(RP)만 가진다. 다른 팀 RP 의 같은 방은 `sample_id=null` + `basis=shared_clear:<표본>` 으로 점수만 공유한다. RP `status` 는 `active`/`duplicate` 두 값만 허용하고 중복은 `duplicate_of_rp` 로 정본을 가리킨다. 표본이 논리 삭제·병합 파티(`status=deleted`·`merged_into≠null`)를 가리키면 안 된다(검증기 C14·C15·C16·C17). 선택 필드: 표본 `party_id_before_r23_cleanup`·`party_id_move_basis`·`party_id_move_note`·`raid_room_note`·`version_verification_before`·`score_discrepancy_flag_released`, RP `status_basis`·`duplicate_of_rp`·`split_from`·`room_note`, 파티 `verification_status_before_r23_cleanup`·`verification_note`·`verification_updated_at`. 방 `basis` 어휘 추가: `card_read`(카드 인쇄값만 있고 원장 대응 행이 없음 — 값 무변경)·`single_room`(카드 한 장 안에서 방마다 팀이 갈려 분리한 단일 방 RP)·`merged_from:<RP>`(레거시 단일 방 RP 병합).
  - 1.2.7(2026-12-15): **점수·총 피해량 1단위 일원화 — 표본 `score`(만 단위 표시값) 폐지 · `total_damage`(1단위 정수) 단일 필드**. 만 단위 표시는 화면에서만 `(total_damage/10000)` 반올림으로 만든다. 출처 정밀도는 `score_precision` 으로 남긴다 — `raw_integer`(결과창·전투표 실측 정수, 격자 1) · `10k_4dp`·`10k_2dp`·`10k_1dp`(만 단위 인쇄 소수 자릿수, 격자 1·100·1,000) · `10k_unit`(만 단위 정수만, 격자 10,000). `total_damage`가 만 단위로 저장돼 있던 표본(ice_long·ice_mid·raid)은 ×10000 환산했고, `score`의 1/10 로 저장된 4건(`SMP-1673`~`1676`)은 `total_damage_before`·`total_damage_fix_basis` 로 이력을 남겨 정정했다. RP `rooms[b]` 도 `score` → `total_damage`+`score_precision` 으로 같게 맞췄다. **원문 인쇄값 보존 필드**(`extra_scores`의 방 점수·`rank_card.total`/`boss_scores`·`video_labels.videos[].result_screen.score_printed`)는 스크린샷 대조용이라 만 단위 그대로 둔다(값 무변경).
  - 1.2.7(2026-12-15) 선택 필드 추가(유튜브 6건 보완, 스키마 버전 불변): 표본 `score_correction`{before_total_damage·after_total_damage·delta·before_score_man·after_score_man·cause·audit·decided_at·decided_by·evidence} — 결과창 재판독으로 값을 바꾼 표본의 감사 로그, `score_discrepancy_flag_released`{flag_before·screen_final·screen_final_man·screen_at·capture·video·reason·basis} — 점수 플래그 해제 근거, `score_evidence` 확장(screen_value·screen_text·capture·video·resolution), `score_precision_before_r23_yt6`, `video_scan.score_screen_final`·`score_screen_final_note`. `total_damage` 는 결과창 실측 정수 + `score_precision=raw_integer` 가 정본이고, 만 단위 표시(`total_damage/10000` 반올림)는 화면에서만 한다.
  - 1.2.4(2026-12-15): **R23 보완 패치(②번)** — 표본 `source_url_scope`(`room_aggregate`·`table_post`·`table_post_unreadable`) 신설: 원문 URL 을 «행(row) 단위»로만 부여하고 근거 강도를 함께 남긴다(같은 파티 상속 금지 — `manifest.policies.source_url`). tab08 `version_periods.periods[]` 1.4~3.1 구간을 굵은 1줄 → **판별 18줄**(3.1·S01·3.0~1.4, `jp` 필드 병기)로 확장하고 `coarse_retired` 를 기록. 데이터셋 버전은 `v10.6-r23` 그대로(보완 패치 — 번호를 올리지 않는다).
  - 1.2.4 추가(①번 보완, 2026-12-15): 표본 `meta.resolved_conflicts`(해소된 상충 기록), 영상 라벨 `result_screen{status,t,score_printed}`·`score_conflict{adopted,single_card,total_card}`, RP `video_self_inconsistent`·`card_score_adopted`·`same_card_rp` — 모두 선택 필드(기존 판독 규칙 불변). 영상 127 → 126편(오타 ID 제거).
  - 1.2.3(2026-12-15): R23 — RP(레이드 파티) 단위를 «표본 1건»에서 **«카드 1장 = 팀 1건»** 으로 재정의. RP `room_samples{b1,b2,b3}`·`rooms`·`room_rows`·`status=duplicate`·`duplicate_of_rp`·`card`, 표본 `raid_room`·`raid_room_role`·`raid_rollup`, 표본 `damage_share`·`damage_share_note`, 표본 `video_label`·`video_labels`·`video_label_confidence` + `specimens.meta.video_labels` 카탈로그, `version_verification` 허용값 **`SOURCE_TABLE`·`RANK_CARD`** 추가.
  - 1.2.2(2026-12-15): R19 — 파티 슬롯 `position_dual`(딜러·탱커 이중), 표본 `score_tie`·`composition_promoted_from`·`composition_image_group`·`composition_verified_at`·`composition_evidence_level`·`version_alias_before`·`version_note`, tab08 `version_periods.periods[].coarse`(레이드 초기 1.4~3.1 굵은 블록) 추가.
  - 1.2.1(2026-12-15): 표본 `row_capture`(표·행·행 단일 캡처 경로·인쇄 총피해/턴평균·match=basis) 추가 — R-B1-UNREAD(못 읽던 표 7개 75행) 행 배정 근거. 표본 `rank_card`에 `summary_card`·`individual_cards`·`members_printed`·`ledger_rank`·`verdict` 확장(레이드 카드 요약/개별 2종 대조).
  - 1.2.0(2026-12-14): 표본 `composition_basis`(direct/party_row/derived)·`composition_evidence`·`composition_direct`·`server_basis`·`member_correction`·`party_id_before_split`·`party_id_before_merge`, 파티 `composition_correction`·`euphoria_variant.differing_members`, tab08 `version_periods`·`server_legend`·`composition_legend` 추가.
  - 1.1.0(2026-12-14): 상태값 `USER_CONFIRMED` 추가(사용자 확인·사용자 기본값 규칙으로 확정된 값). 파티 `split_variant`/`split_reason`/`split_from`(구성 분리), `position_rule_hold`(규칙 적용 보류), 표본 `user_confirmed`/`user_confirmed_at`/`party_id_before_merge`, 파티 `deleted`+`merged_into`(논리 삭제·병합) 명문화.
- **불변 스냅샷**: `manifest.json` 의 `snapshot.snapshot_id`(`689d27444b3f3a88c6364fd809f0b6ed`, v10.6-r34 — 실제 파일 바이트로 재계산, 직전 v10.6-r33 `12ae2dc0…` 는 `snapshot_pre_r34` 로 보존, v10.6-r30 `e53cb88e…` 는 `snapshot_pre_r33`), 파일별 `md5`·`sha256`·`bytes`. 판본이 바뀌면 새 스냅샷을 기록한다(그 전 `v10.6-r4` `973aca5e…`·`v10.6-r3` `07aa8e99…` 는 CHANGELOG에 남는다).
- 원본 JSON 3종은 `downloads/` 의 원본을 기준으로 하되, `v10.6-r3` 는 신규 표본 등록분(`SMP-1599~1612`)과 파티 4건이, `v10.6-r5` 는 사용자 확정 33건 + 서버·기간 정리(이름·판·캐릭터 기본값·새 표본 4)이 반영된 등록본이다. 표본 번호는 불변이다.

## 파일

| 파일 | 내용 |
|---|---|
| `manifest.json` | 버전 2종, 건수, 스냅샷 파일 md5, 표본 번호 규칙, 삭제·병합 정책, `verification_summary` |
| `parties.json` | `meta` + `parties[3683]` (활성 3,549 · 논리 삭제 134) |
| `specimens.json` | `meta` + `specimens[5825]` (`SMP-0001~7547`, 물리 삭제 90 제외 · rollup_excluded 953 · 유효 4,872) |
| `raid_parties.json` | `meta` + `raid_parties[328]` (활성 293 · 중복 35, `RP-0001~0328`) |
| `tab08.json` | `characters[142]` · `bosses[29]` · `unregistered_characters[4]` · `status_legend` · `extension_slots` |
| `dataset.js` | 위 3종을 그대로 담은 로더. `window.PICKLE_DATASET_REGISTRY['v10.6-r5']` 등록(자동 생성, 직접 수정 금지) |
| `CHANGELOG.md` | v10.6 → v10.6-r26 변경 요약 |

## 로더 계약 (`dataset.js`)

```js
window.PICKLE_DATASET_REGISTRY['v10.6-r26'] = {
  dataset_version: 'v10.6-r26',
  schema_version: '1.3.0',
  counts: { parties, specimens, characters, bosses, unregistered_characters },
  expected: { parties: 873, specimens: 3118, characters: 142, bosses: 29 },
  snapshot: { created_at, snapshot_id, files: [{path, bytes, md5, sha256}] },
  meta: { party, specimen, tab08, raid },
  video_labels: specimens.meta.video_labels,
  parties, specimens, characters, bosses, unregistered_characters,
  status_legend, extension_slots
}
```
`<script src="data/current/dataset.js" defer>` 로 읽는다. `fetch()` 를 쓰지 않아 `file://` 과 GitHub Pages 양쪽에서 동작한다.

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
| `mode`·`rank`·`total_damage`·`dpr` | 실측값(없으면 null, 0 대체 금지). **`total_damage` 는 1단위 정수**(누적 피해) — 만 단위 표시값 `score` 는 1.2.7 에서 폐지(화면에서 `total_damage/10000` 반올림) |
| `score_precision` | `total_damage` 의 출처 정밀도 — `raw_integer`(실측 정수, 격자 1) · `10k_4dp`·`10k_2dp`·`10k_1dp`(만 단위 인쇄 소수 자릿수, 격자 1·100·1,000) · `10k_unit`(만 단위 정수, 격자 10,000). 없으면 null |
| `total_damage_before`·`total_damage_fix_basis` | ×1000 오기로 정정된 4건(`SMP-1673`~`1676`) 한정 이력(선택 필드) |
| `source_urls`·`note`·`source_record_id` | 출처·비고 |
| `source_url_scope` | 원문 URL 근거 강도 — `room_aggregate`(카페 3.9 자동 랭킹: 방 점수로 순위·방까지 특정, 90) · `table_post`(표·카드 게시물까지, 462) · `table_post_unreadable`(표 게시물까지이나 원문 열람 불가 302, 12). **파티 단위 상속 금지**(R23 보완 신설) |
| `verification_status` | 값 검증 상태 |
| `version_verification` | 판 판정 근거 — `CLEAR_TIME`·`POST_DATE`·`USER_CONFIRMED`·`UNREADABLE`·`OUT_OF_PERIOD_TABLE`·`UNVERIFIED`·`SOURCE_TABLE`(분석가 표 라벨)·`RANK_CARD`(랭킹 카드 인쇄, R23 신설) |
| `extra_scores` | 원문에만 있는 지표 보존 |
| `has_card_party`·`card_*` | 명함 판정 |
| `card_p0_status` | 명함(P0) 판정 축 3값 — `CONFIRMED_P0`/`NON_P0_FOUND`/`NO_EVIDENCE`. 직접 0형상 표기 없으면 `NO_EVIDENCE`(추론 금지) · `NON_P0_FOUND` 는 명함 비교에서 제외(표본 자체는 유효) |
| `card_p0_basis` | 판정 근거 필드 목록(`title`·`desc`·`tag`·`pin`·`comment`·`card`) |
| `card_evidence[]` | `{field,quote,url}` — 원문 그대로(번역 금지). 0형상 단서 발췌 |
| `card_p0_abbrev` | `true` = `塑` 생략 약칭 `全0`/`全零` 으로 인정한 표본(사용자 확정 2026-12-15) |
| `members[4]` | `slot_no`·`character_name`·`position`·`euphoria_state`·`euphoria_status`·`euphoria_evidence`·계열 후보 |

## 탭08 (`tab08.json`)

- `characters[142]`: `character_id`·`name_ko/en/cn`·`roster_status`(예: `BASELINE_139`, `VER_4_2_INCLUDED`, `VER_3_9_INCLUDED`)·`afflatus`·`versions`·`notes`
- `bosses[29]`: `boss_id`·`name_ko/cn/en`·`boss_afflatus`·`counter_afflatus(_1/_2)`·`stat_bonus_afflatus(_1/_2)`·`verification_status`·`source_urls` 등
- `unregistered_characters[4]`, `status_legend`(8), `extension_slots`(캐릭터·보스 확장 자리)
- `version_periods.periods[]`: 판 기간 30줄(최신순 4.2~3.2 + 3.1·S01·3.0~1.4 판별 18줄). 1.4~3.1 줄은 `cn`·`kr`·`jp` 동일 일정(`kr_gl_jp_same`). R19 의 굵은 블록 1.4~3.1 은 `version_periods.coarse_retired` 에 이력으로 남는다.

## 레이드 파티 (`raid_parties.json`, R23 재정의)

| 필드 | 설명 |
|---|---|
| `raid_party_id` | `RP-0001`~ 순번. **카드 1장(팀 1건) = RP 1건** |
| `sample_id` | 대표 방 행(= 보통 b1). 방 행이 모두 미확정이면 종전 집계 레코드 |
| `room_samples` | `{b1, b2, b3}` — 방별 정본 표본 id(없으면 `null`) |
| `rooms` | 방별 `{sample_id, boss_name, total_damage, score_precision, basis}` — 카드 인쇄값(만)을 ×10000 한 1단위 정수와 배정 근거(`score_boss`·`existing_row`·`shared_clear:<id>`·`party_dealer_match`·`new_specimen` 등) |
| `room_rows` | 배정된 방 행 수(0~3) |
| `status` | `active` / `duplicate`(같은 팀 중복 등재 — `duplicate_of_rp` 로 정본을 가리킨다) |
| `card` | `{bvid, rank, total, team_label}` — 근거 랭킹 카드 |
| `version`·`mode`·`rank`·`members`·`party_signature`·`fixed_dealer`·`parent_party_id` | 종전과 동일(팀 속성) |

- **원칙**: 한 표본(방 행)은 **한 RP의 한 방**에만 배정한다. 같은 방 값이 두 카드에 인쇄된 경우(이중 인쇄)는 **«클리어 1건 = 표본 1건»** 규칙으로 한쪽만 배정하고 다른 쪽은 `rooms.<방>.sample_id=null` + `basis='shared_clear:<정본 표본>'` 로 둔다.
- **집계 레코드**: 예전 `raid` 집계 표본(방 3값을 `extra_scores`에 가진 행)은 `rollup_excluded=true` + `duplicate_of=<b1 방 행>` + `raid_rollup=true` 로 논리 격리한다(06 통계에서 빠지고 07 MMR 셀은 종전대로 이 레코드가 공급).
- 방 행 표본은 `raid_party_id`·`raid_room`·`raid_room_role='room'` 으로 RP를 참조한다. **`is_raid_ranking` 은 켜지 않는다** — 카드의 방 열 순서(b1·b2·b3)가 판별 보스 로테이션과 달라 `extra_scores` 로 셀을 만들면 07 MMR에서 보스가 뒤바뀐다.

## 표본 추가 필드 (R23)

| 필드 | 설명 |
|---|---|
| `raid_room`·`raid_room_role` | RP 방 참조(`b1/b2/b3`, `room`) |
| `raid_rollup` | 레이드 집계 레코드 표시(true면 06 집계 제외) |
| `damage_share` | 전투 통계 «데이터 전체 보기(딜 비중)» 판독값 — `{tab:'total', capture_path, members[{slot_no, screen_row, character_name, share_pct, damage}], sum_pct}`. 4인 합 100±0.05, `slot_no`는 표본 슬롯·`screen_row`는 화면 행 |
| `damage_share_note` | 딜 비중을 기록하지 못한 사유(4행 미완결 등) |
| `video_label`·`video_labels`·`video_label_confidence` | 출처 영상의 4종 라벨(`raid_ranking`·`single_party_single_clear`·`single_party_multi_clear`·`multi_party_multi_clear`·`unverified`)과 신뢰도. 카탈로그는 `specimens.meta.video_labels`(영상 127편) |
| `video_labels.videos[].result_screen`·`captures`·`frames_captured` | 영상 라벨 신뢰도 근거 — 결과 화면 캡처 시각(`t`)·화면 인쇄 점수(`score_printed`)·판정(`verdict`), 캡처 파일 경로 목록 |

## 다중 출처 (multi-source) — 영상 우선 (r33 스키마 1.4.0)

같은 표본(클리어)에 출처 URL 이 2개 이상이면 아래 선택 필드로 정리한다. **r33 은 스키마·검증 규칙만 반영**하고 실제 필드 확장·병합은 위임 확인 결과를 받아 r34+ 에 적용한다.

| 필드 | 설명 |
|---|---|
| `source_primary_url` | 최우선 대표 출처 URL — `source_urls[0]` 과 같아야 한다 |
| `source_urls[]` | 출처 URL 목록 — **영상 우선 정렬**: 영상(YouTube > Bilibili)을 먼저, 글·미러는 뒤. 같은 URL 중복 금지 |
| `source_metadata[]` | 선택 상세 메타 — **`source_urls` 가 2개 이상인 표본에만 허용**. `{url, kind, platform, role}` |

- 대표(primary) 우선순위: ① 영상 플랫폼(YouTube > Bilibili) 중 결과창·클리어 시각이 직접 확인되는 영상 ② 영상이 없거나 같으면 최초 등록·원작자 직필 커뮤니티 글(Arca/Cafe) ③ 미러·재업로드·외부 사이트는 항상 보조(`secondary`).
- `platform` enum: `youtube` · `bilibili` · `arca` · `naver_cafe` · `other`
- `kind` enum: `video` · `article` / `role` enum: `primary` · `secondary` (`role=primary` 는 정확히 1개, 첫 항목·`source_primary_url` 과 일치)
- 병합 원칙: 상한 동점(102M·200M 등)은 원문 실사로 동일인·동일 클리어임이 100% 확정된 경우에만 1개 표본으로 병합하고 나머지 URL 을 보조로 추가한 뒤 중복 행을 삭제한다. 확정 전에는 임의 병합 금지(독립 표본 유지).
- 검증기 v1.14 `C34_SOURCE_MULTI`: 위 규칙을 검사한다(새 필드가 있는 표본만). 레거시 `source_urls`(영상보다 글이 앞선 5행 등)는 새 필드가 없으므로 이 검사 대상이 아니며 r34 정규화 전까지 그대로 둔다.

## ID·번호 규칙

1. **표본 번호 불변**: `SMP-0001`부터 순차. 기존 번호는 변경·재사용 금지.
2. **신규 번호**: 마지막 `SMP-7547` → 다음은 **`SMP-7548`**(`manifest.specimen_numbering.next`). 번호는 4자리 이상 zero-pad. 예약·HOLD·skip·물리 삭제 번호는 사용 금지(검증기 v1.14 C1_SAMPLE_ID FAIL).
3. **삭제**: 기본은 논리 삭제(`deleted: true` · `duplicate_of`/`rollup_excluded`). **r33 예외 — 중복 81건 물리 삭제**: `manifest.specimen_numbering.removal_policy="physical_delete"` · `deleted_specimens[81]` 에 번호를 명기하고 레코드를 제거한다. 삭제 번호는 **재사용·재부여 영구 금지**(검증기 v1.14 `DELETED_SMP_IDS` C1 FAIL). 번호 재배열 금지.
4. **병합**: 흡수된 레코드에 `merged_into`(대상 `party_id` 또는 `sample_id`)를 적고, `merged_into` 대상은 반드시 존재해야 한다.
5. `party_id` 는 중복 금지. 광상 상태가 다른 조합은 별도 `party_id`(`-base`/`-eN`)로 분리한다.

## 표본 등록 규칙 (v10.6-r3)

- `mode: null`(자동/수동 미상) 표본은 **등록은 하되 06 통계·필터·07 MMR 계산에서 제외**한다. 06 하단 「신규 등록 · 모드 미상」 접힘 블록과 관리·08 패널에서만 보인다.
- 같은 4인 조합은 하나의 `party_id`. 광상 상태가 다르면 `-base`/`-eN`으로 분리한다(`SMP-1600` → `q000-base`).
- 원문에 근거가 없는 계열·포지션은 `null`/`PENDING`으로 두고 추측해 채우지 않는다(`N-001`·`N-003`·`N-004`).

## 검증 (반영 조건)

`verify_dataset.py` 가 아래를 확인하고 `manifest.verification_summary` 에 기록한다. 하나라도 실패하면 반영을 중단한다.

- 건수: 파티 326(활성 282) · 표본 1,676 · 캐릭터 142 · 보스 29 · RP 305(활성 278)
- 표본 번호 중복 0 · 결번 0 · `SMP-0001~1676` 연속
- 파티↔표본 양방향 연결 불일치 0 (`sample_ids` ↔ `specimens.party_id`)
- 딜러 없는 파티 0 · 4슬롯 아닌 파티 0 · `party_id` 중복 0
- 스냅샷 파일 md5 일치 · `merged_into` 대상 유효
- 현재 결과: **PASS** (`duplicate_specimen_nos 0`, `missing_specimen_nos 0`, `orphan_sample_ids 0`, `zero_dealer_parties 0`, `bidirectional_link_mismatches 0`)
