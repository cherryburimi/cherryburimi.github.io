# 리버스: 1999 파티 조합 추천 — 사이트 저장소

리버스: 1999 4인 파티의 DPR·레이드 추천·MMR을 정리한 **비공식 팬 도구**입니다.

- 사이트: <https://cherryburimi.github.io/>
- 정적 페이지: [/dpr/](https://cherryburimi.github.io/dpr/) · [/raid/](https://cherryburimi.github.io/raid/) · [/mmr/](https://cherryburimi.github.io/mmr/)
- 배포: GitHub Pages(`cherryburimi.github.io`) 전용 — 2026-12-20부터 앱 내 미니앱 동기화는 중단
- 데이터 판본: **v10.6-r38** (스키마 1.5.2 · 정본은 `data/current/manifest.json`)
- 화면 갱신: 2026-12-20

## 화면 구성 (8탭)

| 탭 | 내용 |
|---|---|
| 01 보유 캐릭터 관리 | 보유/애정캐/즐겨찾기, 프로필(본계·부계·테스트), 파티 자동완성 |
| 02 명함 레이드 랭킹 | 보스별 추천 파티, 3보스 합산, 자동/수동·버전별 |
| 03 명함 DPR | 폭우과산일기 평가표 — 수동일반 10턴 / 수동레이드 15턴 / 자동 / 구간 DPR(3.3·3.2) |
| 04 명함 수동 DPR | 아이스후드 판본 — 일반·레이드 4.1~ / ~4.0, 판본 합본 |
| 05 풀형상 수동 DPR | 기린Kt 판본 — 상성/비상성 총피해 |
| 06 실측 표본 | 레이드 실측 표본 3,931행, 버전·보스·전투방식·상태·중복 필터 |
| 07 MMR 부록 | 4인 고정 파티 MMR(v14) · 등급 · 수동/자동 비율 · MMR v4(TIER1/TIER2) |
| 08 비고 | 캐릭터 한·중·영·일 명칭, 레이드 버전·방 대조, 용어 대조표 |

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
