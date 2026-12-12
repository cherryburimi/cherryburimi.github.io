# 데이터셋 변경 요약 — v10.6 → v10.6-r2

- 데이터셋 버전: `v10.6-r2` (원본 meta.version `v10.6`, revision `v10.6-r2`)
- 스키마 버전: `1.0.0`
- 생성: 2026-12-13T00:30:00+09:00
- 원본: `downloads/cherryburimi_{parties,specimens,tab08}_v10_6.json` (바이트 동일 복사)

## v10.6-r2 변경(원본 meta.changes_v10_6_r2)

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
