/* tab02v3.js — 2026-12-26 r66: 02 레이드 대개편 (보스별 | 파티별 | 버전별 명함 랭킹)
   - 02 보스별/파티별: TAB02V61(valid06 실측) 기반 · 자동/수동 통합 · 필터 [내 캐릭터만][명함만] · 04 MMR 카드와 같은 골격 · 사진 저장(최대 12줄)
   - 02 버전별 명함 랭킹: window.RANKING_SPECIMENS (랭킹 0~12 병합 4/4 · 852카드) · 근거 .webp lazy 라이트박스 · 다크 템플릿 사진 저장(4칸 고정 · 최대 12줄)
   - r66b (#56742 · #56755): 02 보스별/파티별 카드 → 04 MMR 카드와 동일 골격(순위·계열·점수 · YouTube/Bilibili 버튼 · 역할 테두리 · 광상 우상단 · 딜 비중 펼치기 1~4번 전원)
     · 버전별 명함 랭킹 상단 라벨/설명/범례 제거 · 다크 랭킹 사진 저장에 광상/계약 배지 복구 + 번방 아이콘 1:1 정렬
   - r66e (#56966 · #56971): 02 보스별 '보스 선택' 시트 — 보스마다 실제로 편성된 모든 판(bossMeta().vers 전부 + 4.1~ 상시 로테이션 10종 SSOT.rotation)을 순회해
     각 버전 섹션마다 그 판의 보스 전부를 표시(같은 보스가 여러 판에 나와도 data-sheetboss 는 같은 보스 이름 · 헤더는 고유 보스 수 29 유지)
   - r66g (#57154) — 02 라이브 확인 피드백 4건:
     1) 02 보스별·파티별 사진 저장 초상화 우상단에 광상 배지(1광상/2광상/미상 — 화면 stageOv 와 같은 party_key 단계, 칩 규칙·크기·스타일은 rkPhotoCanvas photoBadges 와 동일)
     2) 02 보스별·파티별 '내 캐릭터만' ON일 때 미보유 1명 반투명(.miss — 기존 사이트 표준 opacity .42 · grayscale .5) · OFF면 전원 불투명
     3) 02 버전별 명함 랭킹 — 방 2개·3개 선택 시 같은 순위(rank, 동점은 shot 순)의 방별 파티에서 공통으로 겹치는 캐릭터만 표시(빈칸 숨김 · 4칸 폭 고정, 일반창·사진 저장 동일)
     4) 02 버전별 명함 랭킹 버전 선택 시트 — 0.0버전 | 1번방 이미지+이름 | 2번방 | 3번방 (보스 선택 시트 골격 · 긴 이름 줄바꿈/축소 · 이미지 없으면 빈 썸네일)
   - r66h (#57303) — 02 보스별·파티별 사진 저장을 01 파티 조합 추천 사진 저장 템플릿으로 전환(listPhotoCanvas · photoStageBadge만 교체, rkPhotoCanvas 무수정):
     큰 초상화 164px(역할별 테두리색 · 우상단 광상 배지 24px) + 초상화 아래 cardDispName 1줄 이름(글자 축소로 잘림 0)
     + 왼쪽 칸(순위 · 딜러 · 계열 pill · 점수(만) · v·모드/최고 보스 메타) · '내 캐릭터만' ON 미보유 1명은 globalAlpha .42 + grayscale(.5) + 점선 테두리
   - r66i (#57349 · #57354 · #57367 · #57405 · #57417) — 파티원 배치(슬롯 좌→우) 순서:
     · 표본 정본 순서(sampleOrder) = #sampleData 실표본 r[8] 슬롯 순서의 최빈(다수) 순서 → 02 보스별·파티별 + 02 버전별 명함 랭킹 '자동' 공통(사진 저장 포함)
     · 02 버전별 명함 랭킹 '수동' 전용(rkOrderMembers · 순수 함수 · 복사본 반환): 1번=대표 캐릭터 고정 → 자동 표본(최신 버전 → 최고 레이드 점수) 슬롯 순서
       → 자동 표본 없으면 역할 순서(딜러→서브딜러→서폿→탱커(힐러)) → 같은 역할 안 데미지 비율(명함 P0 우선→전체 표본) → 앞자리 빈도 → 가나다
     · 원본 표본(#sampleData · TAB02V61 · RANKING_SPECIMENS)은 절대 변형하지 않는다(in-place 정렬 없음 · 항상 .slice() 복사본)
     · theoryShare(Icehood 03 이론) 이름 매핑 수정 — 비중 배열을 이름별로 대응(순서 변경과 무관하게 정확)
   - r71 (2026-12-28) — 02 버전별 레이드 랭킹: 3종 구분(명함 자동·명함 수동·풀형상 수동) · 02 파티별 선택칸 4개 접힘+고른 캐릭터 칩+비우기 조건부 표시 · 사진 저장 제목/파일명 '버전별 레이드 랭킹'
   - r71b (2026-12-28) — 버전 선택 UI는 r70(버전+1~3번방 보스) 그대로 원상 복구 · 버전 목록 내부 스크롤(CSS #rk-vsheet-b)
   - r72 (2026-12-28) — 02 보스별·파티별 미디어 슬롯:
     · 카드 › 펼치기 제거 · 우상단 3칸 고정 슬롯(YouTube | Bilibili | 사진)
     · 영상 목록 팝업(1건이어도 먼저 · 제목은 카드 1·2·3·4번 슬롯 순서 · 4칸 고정 그리드: 서버 버전 | 썸네일+보스 | 점수 | 형상)
     · 사진+딜 비중 통합 라이트박스(딜 비중 표본 → 일반 raid_record → 레이드 랭킹 근거 disp→orig 폴백 · 실패 시 이미지 숨김)
     · 02 파티별 기준 버전을 전 버전 드롭다운(#r6v-vmin · 기본 3.2 이후)으로 교체 — 파티 목록·점수·영상·사진·팝업 전부 연동
     · 명함만(ST.p0) ON이면 영상·사진·딜 비중도 명함(P0) 표본만 · rkRender 조기 반환 시 이어 그리기 관측 해제(r71b 잔존 2행 수정)
     · 데이터: data/inline/r72_media.js (window.R72MEDIA · 생성 스크립트 work/r72_local_ui_20261228/scripts/build_r72_media.py · 원장 무수정)
   - r78 (2026-12-29 #66396 ■8 · #66438) — 04 MMR 미디어 슬롯(01·02와 같은 ownMedia 경로) 연동 · 최고점 사진 라이트박스에도 최고점 표본(data-r72sid)에 딜 비중 데이터가 있으면 함께 표시
   - r79 (2026-12-30) — 사진 목록(내부 순번 q 오름차순 · 고정칸 8열 · 투명 빈칸 · 딜 비중 뱃지) · 최고점 버튼=맨 위 표본 팝업 바로 / 사진 버튼=항상 목록 먼저 · 팝업 2종(딜 비중 유/무 · 항상 같은 표본) · 영상 목록 q 정렬
   - 읽기 전용: 데이터 수정 없음. 제미나이 총괄 R1 조건부 → R2 "판정: 무결 · 설계 승인" 반영본.
*/
(function () {
  'use strict';
  var TAB = window.TAB02V61 || null;
  var RS = window.RANKING_SPECIMENS || null;
  var ARCH = (window.PARTY_ARCH_V61 && window.PARTY_ARCH_V61.combos_map) || {};
  var BOSS3COL = ['#4fd1b5', '#8fb6ff', '#ffa860'];   /* 1번방 · 2번방 · 3번방 */
  var EV_DIR_DISP = 'ranking_evidence_disp/';   /* r74 (#64599) — 원본 ranking_evidence/ 저장소 제거 · 경량본(ranking_evidence_disp/)만 사용(원본 폴백 없음) */

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return (v === null || v === undefined) ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function n1(v) { var n = Number(v); if (!isFinite(n)) return '—'; var r = Math.round(n * 10) / 10; return r.toLocaleString('ko-KR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
  function n0(v) { var n = Number(v); if (!isFinite(n)) return '—'; return Math.round(n).toLocaleString('ko-KR'); }
  function norm(s) { return String(s == null ? '' : s).replace(/\*/g, '').replace(/^광상\s+/, '').trim(); }
  /* r66c — 카드 이름 1줄 표기: 사용자 확정 약칭 3종 (#56935) — 04 MMR 과 window.cardDispName 공용 · r76b (#65864 · #65896 ②) 미스 스트레인저→스트레인저 · 버디 페어차일드→버디 추가 */
  var CARD_SHORT = { '사냥 서약의 마녀 릴리아': '마녀 릴리아', '로렌츠 버터플라이': '로렌츠', '에지오 아디토레': '에지오', '미스 스트레인저': '스트레인저', '버디 페어차일드': '버디' };
  function dispName(nm) {
    try { if (typeof window.cardDispName === 'function') return window.cardDispName(nm); } catch (e) {}
    var s = String(nm == null ? '' : nm);
    return CARD_SHORT[s] || s;
  }
  function curTab() { try { return String(document.body.getAttribute('data-curtab') || 'o'); } catch (e) { return 'o'; } }
  /* ══════════ r72 (2026-12-28) — 02 영상·사진 미디어 슬롯 ══════════
     · 데이터: data/inline/r72_media.js (window.R72MEDIA) — party_key → 보스별 개별 플레이 영상(유튜브·비리비리 · 랭킹 모음 제외)
       + 사진 후보(딜 비중 표본 d · 레이드 랭킹 근거 r).
     · 풀: 명함만 ON → p(명함 P0 표본만) · OFF → a(valid06 전체). 보스별은 ST.boss 일치만 · 파티별은 선택 버전(ST.vmin) 이상만.
     · 우상단 3칸 고정 슬롯: YouTube | Bilibili | 사진 (유무와 무관하게 자리 고정).
     · 영상은 1건이어도 항상 목록 팝업 먼저(4칸 그리드) · 사진은 사진+딜 비중 통합 라이트박스. */
  function r72M() { try { return window.R72MEDIA || null; } catch (e) { return null; } }
  function r72PoolTag() { return (curTab() === 'x') ? 'a' : (ST.p0 ? 'p' : 'a'); }   /* r79 — 04(비고·MMR)는 필터 없음 = 전체 풀 a */
  function r72Entry(pk) {
    var M = r72M(); if (!M || !M.keys) return null;
    return M.keys[String(pk || '')] || null;
  }
  function r72VidList(pk, pl, boss, isParty) {
    var e = r72Entry(pk); if (!e) return [];
    var pool = e[r72PoolTag()]; if (!pool) return [];
    var key = pl === 'youtube' ? 'y' : (pl === 'bilibili' ? 'b' : pl);
    var arr = pool[key] || [], out = [];
    var noF = (curTab() === 'x');   /* r79 — 04(비고·MMR)는 필터 없음 */
    for (var i = 0; i < arr.length; i++) {
      var r = arr[i];
      if (!isParty && r.b !== boss) continue;
      if (isParty && !noF && !keepVerMin(r.v, ST.vmin)) continue;
      out.push(r);
    }
    /* r79 (2026-12-30) — 영상 목록도 내부 순번(q) 오름차순 = 사진 목록과 같은 순서(같은 표본 → 같은 순번) */
    out.sort(function (a, b) { return ((a.q == null) ? 999999 : a.q) - ((b.q == null) ? 999999 : b.q); });
    return out;
  }
  function r72DsList(pk, boss, isParty) {
    var e = r72Entry(pk); if (!e) return [];
    var pool = e[r72PoolTag()]; if (!pool) return [];
    var arr = pool.d || [], out = [];
    for (var i = 0; i < arr.length; i++) {
      var r = arr[i];
      if (!isParty && r.b !== boss) continue;
      if (isParty && !keepVerMin(r.v, ST.vmin)) continue;
      out.push(r);
    }
    return out;
  }
  function r72RkList(pk, boss, isParty) {
    var e = r72Entry(pk); if (!e) return [];
    var arr = e.r || [], out = [];          /* 레이드 랭킹 근거는 명함(0형상) 보드 — 풀 공용 */
    for (var i = 0; i < arr.length; i++) {
      var r = arr[i];
      if (!isParty && r.b !== boss) continue;
      if (isParty && !keepVerMin(r.v, ST.vmin)) continue;
      out.push(r);
    }
    return out;
  }
  function r72PhotoInfo(pk, boss, isParty) {
    var ds = r72DsList(pk, boss, isParty), rk = r72RkList(pk, boss, isParty);
    return { ds: ds, rk: rk, has: !!(ds.length || rk.length) };
  }
  function r72Ico(pl) {
    if (pl === 'youtube') return '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M8.6 6.6l9 5.4-9 5.4z" fill="currentColor"/></svg>';
    if (pl === 'bilibili') return '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M7.2 3.2l2.9 2.9M16.8 3.2l-2.9 2.9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"/><rect x="3" y="6.1" width="18" height="13" rx="3.6" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10.2 9.8l4.6 2.7-4.6 2.7z" fill="currentColor"/></svg>';
    if (pl === 'best') return '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M8 4h8v4.6a4 4 0 0 1-8 0V4z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 5.4H5.2v1.4a2.6 2.6 0 0 0 2.6 2.6M16 5.4h2.8v1.4a2.6 2.6 0 0 1-2.6 2.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 12.6v4.6M8.6 19.6h6.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
    if (pl === 'ds') return '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M5.4 19V11.6M10.2 19V5.4M15 19V14M19.8 19V8.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
    return '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.6" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="8.3" cy="9.9" r="1.4" fill="currentColor"/><path d="M4.6 17.2l4.8-4.3 3.4 2.9 2.8-2.3 3.8 3.7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  /* 우상단 3칸 고정 슬롯 (YouTube | Bilibili | 딜 비중) — 02 보스별·파티별 카드·표 공용
     r74 (#64249): 최고점 증거사진 버튼은 점수 바로 옆(bestPhotoBtn)으로 분리 — 이 슬롯은 우측 끝 3칸 고정. */
  function vidHtml(pk, boss, isParty) {
    pk = String(pk || ''); boss = boss == null ? null : String(boss);
    var yt = r72VidList(pk, 'y', boss, isParty).length;
    var bl = r72VidList(pk, 'b', boss, isParty).length;
    var dsN = r79M() ? r79Records(pk, boss, isParty, curTab() !== 'x').length : r72DsList(pk, boss, isParty).length;
    var pkA = esc(pk), bA = esc(boss == null ? '' : boss);
    var h = '<span class="r72slot" data-r72pk="' + pkA + '">';
    [['youtube', 'yt', yt, '유튜브'], ['bilibili', 'bili', bl, '비리비리']].forEach(function (it) {
      var pl = it[0], cls = it[1], n = it[2], lab = it[3];
      if (n) {
        var t = lab + ' 영상 ' + n + '개 — 목록 보기';
        h += '<button type="button" class="r64vb ' + cls + '" data-r72vids="' + pl + '" data-r72pk="' + pkA + '" data-r72boss="' + bA + '" title="' + esc(t) + '" aria-label="' + esc(t) + '">' + r72Ico(pl) + '</button>';
      } else {
        var t0 = lab + ' 영상 없음';
        h += '<button type="button" class="r64vb ' + cls + ' off" disabled aria-disabled="true" title="' + esc(t0) + '" aria-label="' + esc(t0) + '">' + r72Ico(pl) + '</button>';
      }
    });
    if (dsN) {
      var tp = '사진 목록 보기 — 표본 ' + dsN + '개 (사진·라벨' + (r79M() ? '' : '·딜 비중') + ')';
      h += '<button type="button" class="r64vb ds" data-r72photo2="1" data-r72pk="' + pkA + '" data-r72boss="' + bA + '" title="' + esc(tp) + '" aria-label="' + esc(tp) + '">' + r72Ico('ds') + '</button>';
    } else {
      var tp0 = '사진 없음';
      h += '<button type="button" class="r64vb ds off" disabled aria-disabled="true" title="' + esc(tp0) + '" aria-label="' + esc(tp0) + '">' + r72Ico('ds') + '</button>';
    }
    return h + '</span>';
  }
  /* r74 — 최고점 증거사진 버튼(점수 바로 옆): 그 점수의 표본 raid_record_disp 사진. 없으면 레이드 랭킹 근거 사진 1회 폴백, 둘 다 없으면 disabled. */
  function bestPhotoBtn(pk, boss, isParty, sid, im, ver, score, srcUrl) {
    var srcU = srcUrl ? ' data-r72url="' + esc(String(srcUrl)) + '"' : '';
    pk = String(pk || ''); boss = boss == null ? null : String(boss);
    /* r79 — 04(비고·MMR)는 필터 없음: 최고점 버튼 대상 = 04 사진 목록의 맨 위 표본(q=1) */
    if (curTab() === 'x' && r79M()) {
      var recs0 = r79Records(pk, boss, isParty, false);
      if (recs0.length) {
        var r0 = recs0[0];
        var tb = '최고점 사진 — ' + (r0.v ? 'v' + r0.v + ' · ' : '') + r72ScoreTxt(r0.s) + ' (' + r0.id + ')';
        return '<button type="button" class="r64vb photo r72bestb" data-r72best="1" data-r72pk="' + esc(pk) + '" data-r72boss="' + esc(boss == null ? '' : boss) + '" data-r72sid="' + esc(r0.id) + '" data-r72ver="' + esc(r0.v) + '" data-r72sc="' + esc(String(r0.s)) + '" title="' + esc(tb) + '" aria-label="' + esc(tb) + '">' + r72Ico('best') + '</button>';
      }
    }
    var rk = null, src = '', fb = '';
    if (im) src = String(im);
    else {
      var rl = r72RkList(pk, boss, isParty);
      if (rl.length) { rk = rl[0]; src = EV_DIR_DISP + 's' + rk.sh + '.webp'; }
    }
    var scT = r72ScoreTxt(score);
    if (src) {
      var t = '최고점 증거사진 — ' + (ver ? 'v' + ver + ' · ' : '') + scT + (sid ? ' (' + sid + ')' : '');
      return '<button type="button" class="r64vb photo r72bestb' + (rk ? ' fb' : '') + '" data-r72best="1" data-r72pk="' + esc(pk) + '" data-r72boss="' + esc(boss == null ? '' : boss) + '"'
        + ' data-r72im="' + esc(src) + '" data-r72fb="' + esc(fb) + '" data-r72sid="' + esc(sid || '') + '" data-r72ver="' + esc(ver || '') + '" data-r72sc="' + esc(String(score == null ? '' : score)) + '"' + srcU
        + ' title="' + esc(t) + '" aria-label="' + esc(t) + '">' + r72Ico('best') + '</button>';
    }
    var t0 = '최고점 사진 없음';
    return '<button type="button" class="r64vb photo r72bestb off" disabled aria-disabled="true" title="' + esc(t0) + '" aria-label="' + esc(t0) + '">' + r72Ico('best') + '</button>';
  }
  /* r76b (2026-12-29) — 01 보유 파티 카드 미디어: 같은 party_key 를 02 파티별과 100% 같은 규칙으로 그린다.
     · 최고점 사진 = 02 파티별 행의 best 표본(merged(pool) 에서 보스별 대표 중 최고 total_damage → 그중 최고 score_10k).
       기준 버전(ST.vmin) 미달이면 02 파티별에 그 행이 보이지 않으므로 최고점 사진도 대상 없음(랭킹 근거 폴백/비활성).
     · 우측 3칸 슬롯(YouTube·Bilibili·딜 비중) = vidHtml(pk, null, true) 그대로(명함만·기준 버전 필터 동일). */
  var PBIDX = {};
  function partyBestOf(pk) {
    var pool = ST.p0 ? 'off' : 'on';
    var idx = PBIDX[pool];
    if (!idx) {
      idx = PBIDX[pool] = {};
      var arr = merged(pool);
      for (var i = 0; i < arr.length; i++) {
        var x = arr[i], sc = Number(x.s.score_10k) || 0, cur = idx[x.pk];
        if (!cur || sc > cur.sc) idx[x.pk] = { sc: sc, sid: x.s.sample_id, ver: x.s.version, im: x.s.im || '', boss: x.boss, mode: x.mode };
      }
    }
    var b = idx[String(pk || '')];
    if (!b || !keepVerMin(b.ver, ST.vmin)) return null;
    return b;
  }
  function ownMediaHTML(pk) {
    pk = String(pk || '');
    var b = partyBestOf(pk) || {};
    return {
      best: bestPhotoBtn(pk, null, true, b.sid || '', b.im || '', b.ver || '', b.sc),
      slot: vidHtml(pk, null, true)
    };
  }
  /* 카드 1·2·3·4번 슬롯 순서의 파티원 이름 (팝업 제목·형상 정렬 기준) */
  function r72Names(pk) {
    var p = parseKey(pk);
    return sampleOrder(p.names, baseKey(p.names));
  }
  function r72ScoreTxt(s) {
    var n = Number(s); if (!isFinite(n)) return '—';
    return (Math.abs(n - Math.round(n)) < 1e-9 ? Math.round(n).toLocaleString('ko-KR') : (Math.round(n * 10) / 10).toLocaleString('ko-KR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })) + '만';
  }
  function roleOf(nm) {
    try { var r = (typeof window.roleOf === 'function') ? window.roleOf(nm) : null; if (r && r.length) return String(r[0]); } catch (e) {}
    try { if (window.SSOT && window.SSOT.role) { var x = window.SSOT.role(nm); if (x) return String(x); } } catch (e2) {}
    return '서폿';
  }

  /* r71 (2026-12-28) — 02 버전별 레이드 랭킹 3종 구분: 명함 자동 · 명함 수동 · 풀형상 수동 */
  var R71_RK_MODES = ['명함 자동', '명함 수동', '풀형상 수동'];
  function r71ModeInit() {
    var v = String(lsGet('r6v_rmode', '명함 자동') || '명함 자동');
    if (v === '자동') v = '명함 자동'; else if (v === '수동') v = '명함 수동';
    return R71_RK_MODES.indexOf(v) >= 0 ? v : '명함 자동';
  }
  function r71DataMode(m) { return m === '명함 자동' ? '자동' : (m === '명함 수동' ? '수동' : String(m || '자동')); }
  function r71Board(ver, m) {
    var b = (RS && RS.boards) || {}, dm = r71DataMode(m);
    if (b[ver + '|' + dm]) return b[ver + '|' + dm];
    if (m === '풀형상 수동') {
      if (b[ver + '|풀형상']) return b[ver + '|풀형상'];
      if (b[ver + '|풀형상수동']) return b[ver + '|풀형상수동'];
    }
    return null;
  }

  /* ── state ── */
  var ST = {
    own: lsGet('r6v_own', '0') === '1',
    p0: lsGet('r6v_p0', '0') === '1',
    grp: lsGet('r6v_grp', '0') === '1',   /* ui1 — 02 보스별 '딜러별 묶기' 토글 */
    /* r72 — 02 파티별 기준 버전 드롭다운(전체는 '' · 기본 '3.2' — 기존 r69b '3.2이후만' 기본 ON 을 그대로 이어받음) */
    vmin: (function () { var v = lsGet('r6v_vmin', null); if (v !== null) return String(v); return lsGet('r6v_v32', '1') === '1' ? '3.2' : ''; })(),
    boss: lsGet('r6v_boss', ''),
    q: '',
    pq: '',
    psel: ['', '', '', ''],
    rmode: r71ModeInit(),
    rver: lsGet('r6v_rver', (RS && RS.versions && RS.versions[0]) || '4.1'),   /* r70 (#58927) — 기본 버전 = 랭킹 보드 최신 버전(4.2 보드 없음 → 4.1) */
    rsel: [true, true, true]
  };

  /* ══════════ r69 (2026-12-27 조작 반응 성능) — 나눠 그리기 · 보이는 쪽만 생성 · 행 캐시 · 검색 디바운스 ══════════
     · 나눠 그리기: 처음 36행만 DOM에 그리고, 마지막으로 그린 행이 화면 아래 600px 안에 들어오면
       36행씩 이어 그린다(IntersectionObserver + 스크롤 폴백 · 행 자체를 관측해 별도 센티넬 DOM 없음). 다 그리면 관측 해제.
     · 보이는 쪽만 생성: 640px 이하(카드 .mv6cards) / 초과(표 .mv6wrap) 중 현재 보이는 쪽만 만든다
       (.r6v @media (max-width:640px) 와 같은 기준). 폭이 640px 를 넘나들면 보이는 쪽을 다시 그린다.
     · 행 목록 캐시: bossRows/partyRows/rkList 결과를 상태 키로 캐시해 같은 조건이면 다시 계산하지 않는다.
       사진 저장(listPhotoCanvas·rkPhotoCanvas)은 캐시된 전체 행 목록을 그대로 쓴다(전체 결과 기준).
     · 검색 입력: 자동완성은 즉시, 전체 목록 재렌더만 디바운스(R69_DEB ms).
     · 02 그룹을 떠나면 큰 목록 DOM 을 비우고(clearAll02), 돌아오면 같은 상태로 첫 36행부터 다시 그린다. */
  var R69_CHUNK = 36;
  var R69_MQ = '(max-width: 640px)';
  var R69_DEB = 100;
  function isNarrowView() {
    try { if (window.matchMedia) return window.matchMedia(R69_MQ).matches; } catch (e) {}
    try { return (window.innerWidth || 9999) <= 640; } catch (e2) { return false; }
  }
  var VIEWS = {
    boss: { panel: 'panel-r', body: 'r6v-bbody', cards: 'r6v-bcards', list: '' },
    party: { panel: 'panel-n', body: 'r6v-pbody', cards: 'r6v-pcards', list: '' },
    rk: { panel: 'panel-rk', body: '', cards: '', list: 'rk-list' }
  };
  var VR = {
    boss: { rows: null, shown: 0, gen: 0, io: null, scroll: null, append: null, useOwn: false },
    party: { rows: null, shown: 0, gen: 0, io: null, scroll: null, append: null, useOwn: false },
    rk: { rows: null, shown: 0, gen: 0, io: null, scroll: null, append: null, useOwn: false }
  };
  /* ══════════ r70 (2026-12-27 #58927) — [모바일] 02 깊이 스크롤 → 다른 탭 → 복귀 시 스크롤 위치 복원 ══════════
     · 02 그룹(r/n/rk)을 떠날 때: 보고 있던 보기·스크롤 y·지금까지 그린 행 수(36*k)·상태 서명을 SCROLL_MEM 에 적어 둔다.
     · 돌아올 때: 같은 상태(서명 일치)면 그 행 수만큼 동기로 먼저 이어 그린 뒤(setTab 의 focusPanelHd rAF×2 뒤) 스크롤을 되돌린다.
       이후 마지막 행이 화면 안에 들어오면 기존 IntersectionObserver·스크롤 폴백이 다음 36행을 이어 그린다. */
  var SCROLL_MEM = null;
  function r69ScrollKey(id) { return id === 'r' ? 'boss' : (id === 'n' ? 'party' : (id === 'rk' ? 'rk' : '')); }
  function r69ScrollSig(key) { return key === 'boss' ? bossCacheKey() : (key === 'party' ? partyCacheKey() : rkCacheKey()); }
  function r69SaveScroll(prev) {
    try {
      var key = r69ScrollKey(prev || curTab()); if (!key) return;
      var st = VR[key], y = window.scrollY || window.pageYOffset || 0;
      if (!st.rows || st.shown < R69_CHUNK || y < 120) { SCROLL_MEM = null; return; }
      SCROLL_MEM = { key: key, y: Math.round(y), shown: st.shown, sig: r69ScrollSig(key), at: Date.now() };
    } catch (e) {}
  }
  function r69TryRestore(key, hostEl) {
    var m = SCROLL_MEM; if (!m || m.key !== key) return;
    var id = key === 'boss' ? 'r' : (key === 'party' ? 'n' : 'rk');
    if (curTab() !== id) return;
    if (m.sig !== r69ScrollSig(key)) { SCROLL_MEM = null; return; }
    var st = VR[key], total = st.rows ? st.rows.length : 0;
    var want = Math.max(R69_CHUNK, Math.min(total, m.shown || R69_CHUNK));
    /* 행 수 = 36 단위(그리기 청크) 경계로 맞춰 저장 당시와 같은 DOM 을 만든다 */
    want = Math.max(R69_CHUNK, Math.floor(want / R69_CHUNK) * R69_CHUNK);
    if (want > st.shown && st.append) st.append(want - st.shown);
    SCROLL_MEM = null;
    var y = m.y;
    try { if (window.tabBarHold) window.tabBarHold(700); } catch (e1) {}
    if (window.requestAnimationFrame) {
      requestAnimationFrame(function () { requestAnimationFrame(function () { requestAnimationFrame(function () {
        try { window.scrollTo(0, y); } catch (e2) {}
      }); }); });
    } else { try { window.scrollTo(0, y); } catch (e3) {} }
  }
  function r69Unarm(key) {
    var st = VR[key];
    if (st.io) { try { st.io.disconnect(); } catch (e) {} st.io = null; }
    if (st.scroll) {
      try { window.removeEventListener('scroll', st.scroll); window.removeEventListener('resize', st.scroll); } catch (e2) {}
      st.scroll = null;
    }
  }
  function r69Detach(key) { r69Unarm(key); VR[key].append = null; }
  function r69ViewActive(key) {
    var t = curTab();
    return (key === 'boss' && t === 'r') || (key === 'party' && t === 'n') || (key === 'rk' && t === 'rk');
  }
  function r69More(key) {
    var st = VR[key];
    if (!st.append || !st.rows) return;
    st.append(R69_CHUNK);
    if (st.shown >= st.rows.length) r69Detach(key);
  }
  function r69Arm(key, host) {
    var st = VR[key];
    r69Unarm(key);
    var gen = st.gen, last = host.lastElementChild;
    if (!last) return;
    function step() {
      if (st.gen !== gen || !r69ViewActive(key)) { if (st.gen !== gen) r69Detach(key); return; }
      if (st.shown >= st.rows.length) { r69Detach(key); return; }
      r69More(key);
      if (st.shown >= st.rows.length) { r69Detach(key); return; }
      if (st.io) { try { st.io.disconnect(); st.io.observe(host.lastElementChild); } catch (e) {} }
    }
    if (window.IntersectionObserver) {
      try {
        st.io = new IntersectionObserver(function (es) {
          for (var i = 0; i < es.length; i++) if (es[i].isIntersecting) { step(); break; }
        }, { root: null, rootMargin: '600px 0px' });
        st.io.observe(last);
      } catch (e) { st.io = null; }
    }
    /* 스크롤 폴백 — IntersectionObserver 가 없거나 발화하지 않아도 마지막 행이 가까우면 이어 그린다 */
    st.scroll = function () {
      if (st.gen !== gen || st.shown >= st.rows.length || !r69ViewActive(key)) return;
      var el = host.lastElementChild; if (!el) return;
      var r = el.getBoundingClientRect();
      var vh = window.innerHeight || document.documentElement.clientHeight || 0;
      if (r.top <= vh + 600) step();
    };
    window.addEventListener('scroll', st.scroll, { passive: true });
    window.addEventListener('resize', st.scroll, { passive: true });
  }
  /* 행 목록 캐시 — 같은 조건(필터·검색·파티원·버전…)이면 다시 계산하지 않는다. 사진 저장도 이 전체 목록을 쓴다. */
  var RC = { boss: null, party: null, rk: null };
  function ownedSig() {
    try { var b = window.R6Bridge; if (b && b.ownedIds) { var a = b.ownedIds() || []; if (!a.length) return '0'; return a.length + ':' + a.slice().sort().join(','); } } catch (e) {}
    return '0';
  }
  function bossCacheKey() { return [ST.p0 ? 1 : 0, ST.own ? 1 : 0, ST.own ? ownedSig() : '', ST.boss || '', ST.q || '', ST.grp ? 1 : 0].join('\u0002'); }
  function partyAllKey() { return [ST.p0 ? 1 : 0, ST.own ? 1 : 0, ST.own ? ownedSig() : '', ST.psel.join('\u0001'), ST.vmin || ''].join('\u0002'); }
  function partyCacheKey() { return partyAllKey() + '\u0002' + (ST.pq || ''); }
  function rkCacheKey() { return [ST.rver, ST.rmode, ST.rsel.map(function (x) { return x ? 1 : 0; }).join('')].join('\u0002'); }

  /* ── party_key 파서 (TAB02V61 party_key = 이름:광상단계 4인) ── */
  function parseKey(pk) {
    var toks = String(pk == null ? '' : pk).split('|'), names = [], stages = [];
    for (var i = 0; i < toks.length; i++) {
      var tok = toks[i], nm = tok, st = 0, k = tok.lastIndexOf(':');
      if (k > 0) {
        var suf = tok.slice(k + 1);
        if (suf === '1' || suf === '2') { nm = tok.slice(0, k); st = Number(suf); }
        else if (suf === 'U') { nm = tok.slice(0, k); st = 'U'; }
      }
      names.push(nm); stages.push(st);
    }
    return { names: names, stages: stages };
  }
  function stageLab(st) { return st === 1 ? '1광상' : (st === 2 ? '2광상' : (st === 'U' ? '미상' : '')); }
  function stageCls(st) { return st === 'U' ? 'eN' : (st === 1 ? 'e1' : (st === 2 ? 'e2' : '')); }
  function stageSpan(nm, st) {
    var lab = stageLab(st); if (!lab) return '';
    return '<i class="m7st ' + stageCls(st) + '" data-v61-stage="' + esc(String(st)) + '" title="' + esc((nm ? nm + ' — ' : '') + lab) + '">' + lab + '</i>';
  }
  function baseKey(names) { return (names || []).map(norm).filter(Boolean).sort().join('|'); }

  /* ── #sampleData 색인 (표본 수 · 데미지 비율 후보) ── */
  var S6 = null;
  function s6() {
    if (S6) return S6;
    var rows = [], byParty = {}, byBoss = {};
    try {
      var el = document.getElementById('sampleData');
      if (el && el.textContent) {
        var j = JSON.parse(el.textContent);
        rows = j.rows || [];
      }
    } catch (e) { rows = []; }
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      var nm = String(r[8] || '').split('|').map(function (x) { return x.trim(); }).filter(Boolean);
      var k = nm.slice().sort().join('|');
      if (!k) continue;
      (byParty[k] = byParty[k] || []).push(i);
      var kb = String(r[2]) + '||' + k;
      (byBoss[kb] = byBoss[kb] || []).push(i);
    }
    S6 = { rows: rows, byParty: byParty, byBoss: byBoss };
    return S6;
  }
  function candRows(names, boss) {
    var S = s6(), k = baseKey(names);
    var idx = boss ? (S.byBoss[boss + '||' + k] || []) : (S.byParty[k] || []);
    var out = new Array(idx.length);
    for (var i = 0; i < idx.length; i++) out[i] = S.rows[idx[i]];
    return out;
  }
  function sampleCount(names, boss) { return candRows(names, boss).length; }

  /* ── 데미지 비율 (4단 우선순위 — 제미나이 R1 필수 2 · R2 승인) ── */
  function dsGet(sid) {
    try {
      if (window.DSKit && window.DSKit.get) { var d = window.DSKit.get(sid); if (d && d.sorted && d.sorted.length) return d; }
    } catch (e) {}
    return null;
  }
  var ICEC = null;
  function iceShareMap() {
    if (ICEC) return ICEC;
    ICEC = {};
    try {
      var K = window.__ICE;
      if (K && K.teams) {
        ['rd', 'mn'].forEach(function (env) {
          try {
            (K.teams(env) || []).forEach(function (t) {
              var sh = t && t.share; if (!sh || !sh.length) return;
              var mn = (t.names && t.names.length ? t.names : (t.members || [])).map(norm);
              var k = mn.slice().sort().join('|');
              /* r66i — 비중 배열은 Icehood 팀 이름 순서와 1:1(sh[i] ↔ mn[i]). 표시 이름 순서가 달라도 맞도록 이름을 같이 보관 */
              if (k && !ICEC[k]) ICEC[k] = { names: mn.slice(0, 4), share: sh.slice(0, 4) };
            });
          } catch (e) {}
        });
      }
    } catch (e) {}
    return ICEC;
  }
  function theoryShare(names) {
    var m = iceShareMap(), k = baseKey(names), rec = m[k];
    if (!rec) return null;
    var sh = rec.share, tn = rec.names, arr = [];
    for (var i = 0; i < tn.length && i < 4; i++) arr.push({ n: tn[i], p: Number(sh[i]) || 0 });
    if (!arr.length) return null;
    arr.sort(function (a, b) { return b.p - a.p; });
    var sum = 0; arr.forEach(function (x) { sum += x.p; });
    return { sorted: arr, sum: Math.round(sum * 10) / 10, theory: true };
  }
  /* r66i — 03 이론(Icehood) 비중을 이름→값 맵으로 (정렬 기준용 · 배열 인덱스 매핑 버그 수정) */
  function theoryShareOfKey(key) {
    var rec = iceShareMap()[key];
    if (!rec) return null;
    var out = {}, any = false;
    for (var i = 0; i < rec.names.length && i < 4; i++) {
      if (!rec.names[i]) continue;
      var p = Number(rec.share[i]); if (!isFinite(p)) p = 0;
      out[rec.names[i]] = p; any = true;
    }
    return any ? out : null;
  }
  function shareFor(names, boss) {
    var list = candRows(names, boss);
    if (list.length > 1) list = list.slice().sort(function (a, b) { return (Number(b[4]) || 0) - (Number(a[4]) || 0); });
    function firstDS(arr) {
      for (var i = 0; i < arr.length; i++) { var d = dsGet(arr[i][0]); if (d) return d; }
      return null;
    }
    var d = null;
    if (ST.p0) {
      var p0l = list.filter(function (r) { return Number(r[14]) === 1; });
      d = firstDS(p0l);
      if (!d) d = firstDS(list);          /* 명함 기록에 비중이 없으면 명함 아니어도 허용 */
    } else {
      d = firstDS(list);                  /* 전체 중 점수 높은 순 */
    }
    if (d) return { kind: 'actual', d: d };
    var t = theoryShare(names);           /* 03 이론(명함 수동 · Icehood) — 배지 없이 같은 모양 */
    if (t) return { kind: 'theory', d: t };
    return null;
  }
  /* 딜 비중 — 1·2·3·4번(캐릭터 순서) 전원. 파티 이름 순서 그대로, 비중 매칭이 없으면 '—' */
  function shareItems(names, sh) {
    var d = sh && sh.d; if (!d || !d.sorted || !d.sorted.length) return [];
    var by = {}, k;
    for (k = 0; k < d.sorted.length; k++) { var m = d.sorted[k]; if (m && m.n) by[m.n] = Number(m.p) || 0; }
    var out = [], used = {};
    for (k = 0; k < names.length; k++) {
      var nm = names[k]; if (!nm) continue;
      out.push({ i: k, n: nm, p: Object.prototype.hasOwnProperty.call(by, nm) ? by[nm] : null });
      used[nm] = 1;
    }
    for (k = 0; k < d.sorted.length; k++) {
      var mm = d.sorted[k];
      if (mm && mm.n && !used[mm.n]) { out.push({ i: -1, n: mm.n, p: Number(mm.p) || 0 }); used[mm.n] = 1; }
    }
    return out;
  }

  /* ══════════ r66i (#57349 · #57354 · #57367 · #57405 · #57417) 표본 슬롯 순서 정규화 + 랭킹 전용 정렬 ══════════
     · 원본 표본(#sampleData rows · TAB02V61 · RANKING_SPECIMENS)은 절대 변형하지 않는다 — 모든 결과는 새 배열(.slice/.map).
     · 표본 정본 순서(sampleOrder) — 02 보스별·파티별 · 02 버전별 명함 랭킹 '자동' 공통:
         #sampleData 실표본 r[8] 슬롯 순서의 최빈(다수) 순서. 표본마다 다르면 다수 순서 — 동률이면 최신 버전 → 최고 total_damage → sid 오름차순.
         표본이 하나도 없으면 고정 규칙(딜러 → 서브딜러 → 서폿 → 탱커(힐러) → 데미지 비율 → 앞자리 빈도 → 가나다).
     · 02 버전별 명함 랭킹 '수동' 전용(rkOrderMembers · 순수 함수):
         ① 1번 자리 = 대표 캐릭터(dealer, 카드 c[5]) 고정 — 교집합에 대표가 없으면 건너뜀(#57367)
         ② 나머지 = 자동 표본 있으면 그 슬롯 순서(최신 버전 → 레이드 점수 높은 표본 · #57349)
         ③ 자동 표본 없으면 역할 순서(딜러 → 서브딜러 → 서폿 → 탱커(힐러) · #57354) → 같은 역할 안
            데미지 비율 높은 순(명함(P0) 표본 우선 → 없으면 전체 표본 → 없으면 03 이론 Icehood) → 앞자리 빈도(평균 슬롯 인덱스 낮은 순 → 1번 자리 횟수) → 가나다
     · 파티(4인 조합) 단위 계산은 한 번만 해 SPC 캐시. */
  var SPC = null;
  var SPC_SEP = '\u0001';
  function roleRank(nm) {
    var r = roleOf(nm);
    if (r === '딜러') return 1;
    if (r === '서브딜러') return 2;
    if (r === '서폿') return 3;
    if (r === '탱커' || r === '힐러') return 4;
    return 5;   /* 역할 미상 — 맨 뒤 */
  }
  function _pBetter(cv, cd, cs, v, d, s) {
    if (!cs) return true;
    if (v !== cv) return v > cv;
    if (d !== cd) return d > cd;
    return s < cs;
  }
  function spcOf(key) {
    if (!SPC) SPC = {};
    if (Object.prototype.hasOwnProperty.call(SPC, key)) return SPC[key];
    var S = s6(), idx = S.byParty[key] || [];
    var e = { key: key, n: idx.length, order: null, auto: null, share: null, shareSrc: '', freq: {} };
    var ord = {}, freq = e.freq, autoBest = null, dsP0 = null, dsAll = null;
    for (var i = 0; i < idx.length; i++) {
      var r = S.rows[idx[i]];
      var nm = String(r[8] == null ? '' : r[8]).split('|').map(function (x) { return x.trim(); }).filter(Boolean);
      if (nm.length !== 4) continue;
      var sig = nm.join(SPC_SEP);
      var vr = verNum(r[1]); if (isNaN(vr)) vr = -1;
      var dmg = Number(r[4]) || 0, sid = String(r[0] || '');
      var o = ord[sig] || (ord[sig] = { names: nm, n: 0, v: -1, d: -1, sid: '' });
      o.n++;
      if (_pBetter(o.v, o.d, o.sid, vr, dmg, sid)) { o.v = vr; o.d = dmg; o.sid = sid; }
      for (var j = 0; j < 4; j++) {
        var f = freq[nm[j]] || (freq[nm[j]] = { n: 0, sum: 0, front: 0 });
        f.n++; f.sum += j; if (j === 0) f.front++;
      }
      if (String(r[3]) === '자동' && (!autoBest || _pBetter(autoBest.v, autoBest.d, autoBest.sid, vr, dmg, sid))) {
        autoBest = { names: nm.slice(), v: vr, vS: String(r[1] == null ? '' : r[1]), d: dmg, sid: sid };
      }
      var ds = dsGet(sid);
      if (ds && ds.sorted && ds.sorted.length) {
        if (Number(r[14]) === 1 && (!dsP0 || _pBetter(dsP0.v, dsP0.d, dsP0.sid, vr, dmg, sid))) dsP0 = { v: vr, d: dmg, sid: sid, sorted: ds.sorted };
        if (!dsAll || _pBetter(dsAll.v, dsAll.d, dsAll.sid, vr, dmg, sid)) dsAll = { v: vr, d: dmg, sid: sid, sorted: ds.sorted };
      }
    }
    /* 표본 정본 슬롯 순서 — 최빈 순서(동률: 최신 버전 → 최고 점수 → sid 오름차순) */
    var best = null;
    for (var sg in ord) if (Object.prototype.hasOwnProperty.call(ord, sg)) {
      var c = ord[sg];
      if (!best || c.n > best.n || (c.n === best.n && (c.v > best.v || (c.v === best.v && (c.d > best.d || (c.d === best.d && c.sid < best.sid)))))) best = c;
    }
    if (best) e.order = best.names.slice();
    if (autoBest) e.auto = autoBest;
    var src = dsP0 || dsAll;
    if (src) {
      var sm = {};
      for (var q = 0; q < src.sorted.length; q++) { var it = src.sorted[q]; if (it && it.n) sm[it.n] = Number(it.p) || 0; }
      e.share = sm; e.shareSrc = (dsP0 ? 'P0:' : 'ALL:') + src.sid;
    } else {
      var th = theoryShareOfKey(key);
      if (th) { e.share = th; e.shareSrc = 'ICE'; }
    }
    SPC[key] = e;
    return e;
  }
  /* order(정본) 순서대로 names 부분집합을 새 배열로 — names 순서와 무관하게 안정 · 원본 무변형 */
  function applyOrder(order, names) {
    var src = names || [], out = [], i;
    for (i = 0; i < order.length; i++) if (src.indexOf(order[i]) >= 0) out.push(order[i]);
    for (i = 0; i < src.length; i++) if (out.indexOf(src[i]) < 0) out.push(src[i]);
    return out;
  }
  function rkFallbackOrder(names, key) {
    var arr = (names || []).slice();
    if (arr.length < 2) return arr;
    var e = spcOf(key), sh = e.share || {}, fq = e.freq || {};
    arr.sort(function (a, b) {
      var ra = roleRank(a), rb = roleRank(b);
      if (ra !== rb) return ra - rb;
      var sa = Object.prototype.hasOwnProperty.call(sh, a) ? Number(sh[a]) : -1;
      var sb = Object.prototype.hasOwnProperty.call(sh, b) ? Number(sh[b]) : -1;
      if (sa !== sb) return sb - sa;
      var fa = fq[a], fb = fq[b];
      var ma = (fa && fa.n) ? fa.sum / fa.n : 99, mb = (fb && fb.n) ? fb.sum / fb.n : 99;
      if (Math.abs(ma - mb) > 1e-9) return ma - mb;
      var ca = (fa && fa.front) || 0, cb = (fb && fb.front) || 0;
      if (ca !== cb) return cb - ca;
      return a < b ? -1 : (a > b ? 1 : 0);
    });
    return arr;
  }
  /* 02 보스별·파티별 · 랭킹 '자동' — 파티 표본 정본 슬롯 순서(부분집합이면 상대 순서만 유지) */
  function sampleOrder(names, key) {
    var k = key || baseKey(names);
    var e = spcOf(k);
    if (e.order) return applyOrder(e.order, names || []);
    return rkFallbackOrder(names, k);
  }
  /* 02 버전별 명함 랭킹 전용(순수 함수 · 복사본 반환) — '자동'은 표본 정본 순서, '수동'은 대표 고정 + 전용 규칙 */
  function rkOrderMembers(common, party, dealers, mode) {
    var base = (common || []).slice();
    if (!base.length) return base;
    var pkey = baseKey(party && party.length ? party : base);
    if (String(mode || '').indexOf('수동') < 0) return sampleOrder(base, pkey);
    var e = spcOf(pkey);
    var dealer = '', i;
    for (i = 0; i < (dealers || []).length; i++) {
      var d = String(dealers[i] || '');
      if (d && base.indexOf(d) >= 0) { dealer = d; break; }
    }
    var rest = [];
    for (i = 0; i < base.length; i++) if (base[i] !== dealer) rest.push(base[i]);
    var tail;
    if (e.auto && e.auto.names && e.auto.names.length) tail = applyOrder(e.auto.names, rest);   /* ② 자동 표본 슬롯 순서 */
    else tail = rkFallbackOrder(rest, pkey);                                                    /* ③ 역할 → 비율 → 빈도 → 가나다 */
    return dealer ? [dealer].concat(tail) : tail;
  }
  function stagesFor(ordered, orig, stages) {
    var out = [];
    for (var i = 0; i < ordered.length; i++) { var k = orig.indexOf(ordered[i]); out.push(k >= 0 ? stages[k] : 0); }
    return out;
  }

  /* ── 02 보스별/파티별 데이터 (자동·수동 통합 · pool = 명함만 ? off : on) ── */
  var DV = null;
  function dealerOf(pk) {
    if (!DV) {
      DV = {};
      try { DV = (TAB && TAB.dealer_view && TAB.dealer_view.by_party_key) || {}; } catch (e) { DV = {}; }
    }
    var d = DV[pk];
    return (d && d.dealer) ? String(d.dealer) : '';
  }
  /* ══════════ ui1 (2026-12-31) — 랭킹(ranking_specimens flag=0) 반영 · final2 대표 딜러 ══════════
     · 데이터: data/inline/ui_stage1_20261231.js (window.UI_STAGE1) — ranking_specimens.json flag=0 확정 1,652장에서
       (보스+4인 파티)별 최고점 1건 + final2(representative_dealer_final2.csv) 파티키(광상 표기)·대표 딜러 1명.
     · 02 보스별·파티별: 기존 valid06 행에 겹치면 랭킹 점수가 더 높을 때만 점수·버전·모드·근거사진을 교체,
       없으면 랭킹 행을 추가한다. flag≠0(충돌·HOLD·비순위)은 데이터에 들어오지 않는다. */
  var U1 = null, U1I = null;
  function u1() { if (U1 === null) { try { U1 = window.UI_STAGE1 || false; } catch (e) { U1 = false; } } return U1 || null; }
  function u1Idx() {
    if (U1I) return U1I;
    var U = u1(), idx = { byBoss: {} };
    if (U && U.ranking) {
      for (var k in U.ranking) if (Object.prototype.hasOwnProperty.call(U.ranking, k)) {
        var i = k.indexOf('\u0002'); if (i < 0) continue;
        var boss = k.slice(0, i), base = k.slice(i + 1);
        (idx.byBoss[boss] = idx.byBoss[boss] || []).push({ base: base, e: U.ranking[k] });
      }
    }
    U1I = idx; return idx;
  }
  function rkAllowed(e) { return !ST.p0 || !/풀형상/.test(String((e && e.mode) || '')); }   /* 명함만 ON → 풀형상 수동 랭킹 제외 */
  function finalDealer(pk) {
    var U = u1(), d = (U && U.dealers) ? U.dealers[String(pk || '')] : null;
    if (d && d[0]) return { name: String(d[0]), stage: String(d[1] || '') };
    var o = dealerOf(pk);
    return o ? { name: o, stage: '' } : { name: '', stage: '' };
  }
  function rkEvidenceUrl(e) { if (e && e.ev) return EV_DIR_DISP + String(e.ev); return EV_DIR_DISP + 's' + e.shot + '.webp'; }
  /* 랭킹 행 공통 필드(새 행 추가용) — 4칸 순서는 02 표본 정본 순서(sampleOrder) */
  function rkRowOf(e) {
    var names = (e.names && e.names.length) ? e.names.slice() : parseKey(e.pk).names;
    var stages = (e.stages && e.stages.length) ? e.stages.slice() : parseKey(e.pk).stages;
    var nm = sampleOrder(names, baseKey(names)), stg = stagesFor(nm, names, stages);
    var fd = finalDealer(e.pk);
    return { pk: e.pk, names: nm, stages: stg, arch: ARCH[e.pk] || ARCH[baseKey(nm)] || '',
      score: Number(e.score) || 0, sid: '', ver: e.ver, mode: e.mode,
      dealer: fd.name || e.dealer || '', dstage: fd.stage || e.dstage || '',
      video: '', url: e.url || '', miss: 0, missIdx: [], im: rkEvidenceUrl(e), rksrc: 1, rkshot: e.shot, rkn: Number(e.rn) || 0 };
  }
  /* ui2 (2027-01-01 #71628) — 표본 수: 기존 valid06 실측 표본 수(sampleCount) 그대로, 0인 랭킹 반영 행만
     확정 랭킹 카드 수(flag=0 건수 · UI_STAGE1.ranking[k].rn)로 표시한다. */
  function sampleTxt(x, isParty) {
    var n = sampleCount(x.names, isParty ? null : ST.boss);
    if (n > 0) return { n: n, rk: false };
    if (x.rksrc && x.rkn) return { n: x.rkn, rk: true };
    return { n: n, rk: false };
  }
  var MB = {};
  function merged(pool) {
    if (MB[pool]) return MB[pool];
    var map = {}, arr = (TAB && TAB.bundles) || [];
    for (var i = 0; i < arr.length; i++) {
      var b = arr[i], s = b[pool];
      if (!s || s.available === false) continue;
      var k = b.party_key + '||' + b.boss_name, cur = map[k];
      if (!cur || (Number(s.total_damage) || 0) > (Number(cur.s.total_damage) || 0)) map[k] = { b: b, s: s, pk: b.party_key, boss: b.boss_name, mode: b.mode };
    }
    var out = [];
    for (var kk in map) if (Object.prototype.hasOwnProperty.call(map, kk)) out.push(map[kk]);
    MB[pool] = out;
    return out;
  }
  function bossList(pool) {
    var m = {}, seen = {}, out = [];
    merged(pool).forEach(function (x) {
      m[x.boss] = (m[x.boss] || 0) + 1;
      seen[x.boss + '\u0002' + baseKey(parseKey(x.pk).names)] = 1;
    });
    /* ui1 — 랭킹으로 추가되는 (보스+파티)도 파티 수에 포함 */
    var rk = u1Idx().byBoss;
    for (var bn in rk) if (Object.prototype.hasOwnProperty.call(rk, bn)) {
      var list = rk[bn];
      for (var j = 0; j < list.length; j++) {
        if (!rkAllowed(list[j].e)) continue;
        var sk = bn + '\u0002' + list[j].base;
        if (seen[sk]) continue;
        seen[sk] = 1; m[bn] = (m[bn] || 0) + 1;
      }
    }
    for (var k in m) if (Object.prototype.hasOwnProperty.call(m, k)) out.push({ name: k, n: m[k] });
    out.sort(function (a, b) { return (b.n - a.n) || (a.name < b.name ? -1 : 1); });
    return out;
  }
  var BM = null, BVI = null;
  function bossMeta() {
    if (BM) return BM;
    BM = {}; BVI = {};
    try {
      var list = (window.SSOT && window.SSOT.bosses) ? window.SSOT.bosses() : [];
      for (var i = 0; i < list.length; i++) {
        var b = list[i], nm = b && b.ko; if (!nm) continue;
        /* ui1 — 3.9 공동보도(8인 협동) 보스는 정규 3보스 편성에서 제외 (3.9 는 통상 1·2·3번방 3개) */
        if (b.joint || /공동/.test(String(b.room || ''))) continue;
        var e = BM[nm] || (BM[nm] = { name: nm, vers: [], img: '' });
        var vv = String(b.v == null ? '' : b.v);
        if (vv) e.vers.push(vv);
        if (b.img) {
          if (vv && !/공동/.test(String(b.room || ''))) BVI[vv + '|' + nm] = b.img;
          if (!e.img || (vv && parseFloat(vv) > parseFloat(e.ver || '0'))) { e.img = b.img; e.ver = vv; }
        }
      }
    } catch (e) {}
    return BM;
  }
  function bossVer(nm) {
    var m = bossMeta()[nm]; if (!m) return '';
    var nums = m.vers.filter(function (v) { return /^\d/.test(v); });
    nums.sort(function (a, b) { return parseFloat(b) - parseFloat(a); });
    return nums[0] || '';
  }
  function bossImgOf(nm) { var m = bossMeta()[nm]; return m && m.img ? m.img : ''; }
  function bossImgVer(ver, nm) { bossMeta(); return (BVI && BVI[ver + '|' + nm]) || bossImgOf(nm); }
  /* r66e (#56966·#56971) · r66f (#57040) — 보스가 실제로 편성된 모든 판(버전):
     bossMeta()[name].vers = SSOT bosses 의 v 전부(통상 + 3.9 공동보도).
     r66f — 상시 로테이션 10종(SSOT.rotation.permanent_10) 추가 순회는 제거, 정규 편성만 */
  function verNum(v) { var m = /^(\d+(?:\.\d+)*)/.exec(String(v == null ? '' : v)); return m ? parseFloat(m[1]) : NaN; }
  /* r69b (#57995) → r72 — 02 파티별 "X.X 이후" 필터(선택 버전 이상 · 기본 3.2).
     · 실제 표기(TAB02V61.bundles.on.version): 1.4~2.6 · 2.7 · 2.75 · 2.7.5-AC · 3.0 · 3.1 · 3.2 … 4.2 · AC · S01
     · 앞의 숫자 버전(2.7.5-AC → 2.7.5)이 임계값 미만이면 제외 · 숫자로 시작하지 않는 AC·S01(판별 불가)은 남긴다.
     · thr = '' 또는 미지정 → 전체(필터 없음). 파티 행(best.ver) · 영상·사진 후보(레코드 v) 공통 규칙. */
  function keepVerMin(v, thr) {
    if (!thr) return true;
    var t = verNum(thr); if (!isFinite(t)) return true;
    var n = verNum(v); return !isFinite(n) || n >= t;
  }
  function bossVersAll(nm) {
    var m = bossMeta()[nm], out = [], seen = {};
    if (m) for (var i = 0; i < m.vers.length; i++) { var v = m.vers[i]; if (v && !seen[v]) { seen[v] = 1; out.push(v); } }
    return out;
  }

  /* 01 보유 연동 (R6Bridge 읽기 전용 · 01에서 보유가 바뀌면 바로 반영되도록 캐시하지 않음) */
  function ownedInfo() {
    var ids = [];
    try { var b = window.R6Bridge; if (b && b.ownedIds) ids = b.ownedIds() || []; } catch (e) { ids = []; }
    var map = {}, n = 0;
    for (var i = 0; i < ids.length; i++) { var k = String(ids[i] || ''); if (k && !map[k]) { map[k] = 1; n++; } }
    return {
      size: n,
      has: function (nm) {
        var id = '';
        try { var b = window.R6Bridge; id = (b && b.ownIdOfName) ? (b.ownIdOfName(nm) || '') : ''; } catch (e) { id = ''; }
        if (id && map[id]) return true;
        if (id) { try { var b2 = window.R6Bridge; if (b2 && b2.isFreeOwn && b2.isFreeOwn(id)) return true; } catch (e2) {} }
        return false;
      }
    };
  }
  /* r68 (#57629) — 이름/별칭 매칭: 정식 이름 · 카드 표시 별칭(cardDispName: 마녀 릴리아·로렌츠·에지오) ·
     SSOT 표시명/다른 표기(aka) 까지 검색어 토큰과 대조한다(이름별 캐시). */
  var _NK = {};
  function nameKeys(nm) {
    var k = String(nm == null ? '' : nm);
    if (Object.prototype.hasOwnProperty.call(_NK, k)) return _NK[k];
    var parts = [k];
    try { var d = dispName(k); if (d && d !== k && parts.indexOf(d) < 0) parts.push(d); } catch (e) {}
    try { if (window.SSOT && SSOT.disp) { var sd = SSOT.disp(k); if (sd && sd !== k && parts.indexOf(sd) < 0) parts.push(sd); } } catch (e) {}
    try { if (window.SSOT && SSOT.aka) { var ak = SSOT.aka(k); if (ak) parts.push(ak); } } catch (e) {}
    _NK[k] = parts.join(' ').toLowerCase();
    return _NK[k];
  }
  function matchQ(names, q) {
    if (!q) return true;
    var toks = String(q).toLowerCase().replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
    if (!toks.length) return true;
    var hay = '';
    for (var j = 0; j < names.length; j++) hay += ' ' + nameKeys(names[j]);
    for (var i = 0; i < toks.length; i++) if (hay.indexOf(toks[i]) < 0) return false;
    return true;
  }

  function faceHtml(nm, miss) {
    var f = null; try { f = (window.SSOT && window.SSOT.faceKey) ? window.SSOT.faceKey(nm) : null; } catch (e) { f = null; }
    var cls = 'm7fi' + (f ? '' : ' unk') + (miss ? ' miss' : '');
    var style = f ? ' style="--cols:' + f.cols + ';--rows:' + f.rows + ';--c:' + f.c + ';--r:' + f.r + '"' : '';
    var inner = f ? '<img loading="lazy" decoding="async" src="' + esc(f.src) + '" alt="">' : esc(String(nm || '?').charAt(0));
    return '<span class="' + cls + '" data-role="' + esc(roleOf(nm)) + '"' + style + ' role="img" aria-label="' + esc(nm) + '" title="' + esc(nm) + '">' + inner + '</span>';
  }
  /* 광상 배지 — 04 MMR 처럼 .mv6cf 바로 아래(형제)에 두어 위치(left/right)를 동일하게 맞춘다 */
  function stageOv(st) {
    var lab = stageLab(st); if (!lab) return '';
    return '<i class="m7st ov ' + stageCls(st) + '" data-v61-stage="' + esc(String(st)) + '" title="' + esc(lab) + '">' + lab + '</i>';
  }
  function archHtml(a) {
    if (!a) return '<span class="mv6arch mv6arch-none">—</span>';
    return '<span class="mv6arch" data-arch-tag="' + esc(a) + '">' + esc(a) + '</span>';
  }
  /* ── 보스별 행 ── */
  function bossRows() {
    var _ck = bossCacheKey();
    if (RC.boss && RC.boss.key === _ck) return RC.boss.rows;
    var pool = ST.p0 ? 'off' : 'on';
    var own = ownedInfo(), useOwn = ST.own && own.size > 0;
    var list = merged(pool).filter(function (x) { return x.boss === ST.boss; });
    var rows = [], byPk = {};
    for (var i = 0; i < list.length; i++) {
      var x = list[i], p = parseKey(x.pk);
      /* r66i — 4칸 순서 = 파티 표본 정본 슬롯 순서(#sampleData r[8] 다수 순서) · stages 도 같은 순서로 */
      var nm = sampleOrder(p.names, baseKey(p.names)), stg = stagesFor(nm, p.names, p.stages);
      var miss = 0, missIdx = [];
      if (useOwn) { for (var j = 0; j < nm.length; j++) if (!own.has(nm[j])) { miss++; missIdx.push(j); } if (miss > 1) continue; }
      if (!matchQ(nm, ST.q)) continue;
      var fd0 = finalDealer(x.pk);
      var row0 = {
        pk: x.pk, names: nm, stages: stg, arch: ARCH[x.pk] || x.b.archetype || '',
        score: Number(x.s.score_10k) || 0, sid: x.s.sample_id, ver: x.s.version, mode: x.mode,
        dealer: fd0.name || dealerOf(x.pk), dstage: fd0.stage || '',
        video: x.s.video_url || '', url: x.s.source_url || '', miss: miss, missIdx: missIdx,
        im: x.s.im || ''
      };
      rows.push(row0); byPk[x.pk] = row0;
    }
    /* ui1 — 랭킹 반영: 겹치면 더 높은 점수만 교체, 없으면 랭킹 행 추가 (flag=0 확정만 · final2 광상 표기) */
    var rk = u1Idx().byBoss[ST.boss] || [];
    for (var ri = 0; ri < rk.length; ri++) {
      var e = rk[ri].e;
      if (!rkAllowed(e)) continue;
      /* 파티 동일성 = final2 파티키(pk) 정확 일치 — 광상(1광상/2광상/미상)이 다르면 별개 파티로 본다 */
      var cur = byPk[e.pk];
      if (cur) {
        if ((Number(e.score) || 0) > cur.score + 1e-9) {
          cur.score = Number(e.score) || 0; cur.ver = e.ver; cur.mode = e.mode; cur.sid = '';
          cur.url = e.url || cur.url; cur.video = ''; cur.im = rkEvidenceUrl(e); cur.rksrc = 1; cur.rkshot = e.shot; cur.rkn = Number(e.rn) || 0;
          var fdE = finalDealer(cur.pk);
          if (e.dealer) cur.dealer = fdE.name || e.dealer;
          if (fdE.stage || e.dstage) cur.dstage = fdE.stage || e.dstage;
        }
        continue;
      }
      var nr = rkRowOf(e);
      if (useOwn) { for (var j2 = 0; j2 < nr.names.length; j2++) if (!own.has(nr.names[j2])) { nr.miss++; nr.missIdx.push(j2); } if (nr.miss > 1) continue; }
      if (!matchQ(nr.names, ST.q)) continue;
      rows.push(nr); byPk[e.pk] = nr;
    }
    rows.sort(function (a, b) { return (b.score - a.score) || (a.pk < b.pk ? -1 : 1); });
    for (var k = 0; k < rows.length; k++) rows[k].rk = k + 1;
    if (ST.grp) rows = groupByDealer(rows);
    RC.boss = { key: _ck, rows: rows };
    return rows;
  }
  /* ui1 — '딜러별 묶기': 같은 보스 안에서 final2 대표 딜러(이름+광상 라벨)별로 묶는다.
     묶음 순서 = 그 묶음의 최고점 순(rows 가 이미 점수 내림차순) · 묶음 안도 점수순 그대로. */
  function groupByDealer(rows) {
    var gmap = {}, order = [];
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i], key = (r.dealer || '') + '\u0003' + (r.dstage || '');
      var g = gmap[key];
      if (!g) { g = gmap[key] = { grp: 1, key: key, dealer: r.dealer || '', dstage: r.dstage || '', cnt: 0, best: r.score, bestVer: r.ver, bestMode: r.mode, rows: [] }; order.push(g); }
      g.rows.push(r); g.cnt++;
    }
    var out = [];
    for (var gi = 0; gi < order.length; gi++) { var gg = order[gi]; out.push(gg); for (var j = 0; j < gg.rows.length; j++) out.push(gg.rows[j]); }
    return out;
  }
  function grpHeadHtml(g, isTable) {
    var dn = dispName(g.dealer || '미상');
    var st = g.dstage ? '<span class="r6vgh-st">' + esc(g.dstage) + '</span>' : '';
    var txt = '<span class="r6vgh-nm">' + esc(dn) + '</span>' + st
      + '<span class="r6vgh-meta"><b>' + g.cnt + '</b>개 파티 · 최고 <b>' + n1(g.best) + '만</b></span>';
    if (isTable) return '<tr class="r6vgh"><td colspan="6">' + txt + '</td></tr>';
    return '<div class="r6vgh-card">' + txt + '</div>';
  }

  /* ── 파티별 행 (파티별 최고 기록 · 3보스 합산 병기) ── */
  function partyRows() {
    var _ak = partyAllKey(), _ck = partyCacheKey();
    if (RC.party && RC.party.key === _ck) return RC.party.rows;
    /* r69 — 검색어만 바뀐 경우: 검색 전 전체 목록(RC.partyAll)에서 이름 매칭만 다시 한다(파티별 계산 재사용).
       결과는 원본 행을 얕은 복사한 새 배열(순위만 다시 매김) — 원본·캐시 배열은 변형하지 않는다. */
    if (RC.partyAll && RC.partyAll.key === _ak) {
      var _all = RC.partyAll.rows, _q = ST.pq || '';
      if (!_q) { RC.party = { key: _ck, rows: _all }; return _all; }
      var _fo = [], _fn = 0;
      for (var _fi = 0; _fi < _all.length; _fi++) {
        if (!matchQ(_all[_fi].names, _q)) continue;
        var _fc = {}; for (var _fk in _all[_fi]) if (Object.prototype.hasOwnProperty.call(_all[_fi], _fk)) _fc[_fk] = _all[_fi][_fk];
        _fc.rk = ++_fn; _fo.push(_fc);
      }
      RC.party = { key: _ck, rows: _fo };
      return _fo;
    }
    var pool = ST.p0 ? 'off' : 'on';
    var own = ownedInfo(), useOwn = ST.own && own.size > 0;
    var list = merged(pool), map = {};
    for (var i = 0; i < list.length; i++) {
      var x = list[i], e = map[x.pk] || (map[x.pk] = { pk: x.pk, bosses: {}, best: null });
      var sc = Number(x.s.score_10k) || 0;
      var fdX = finalDealer(x.pk);
      e.bosses[x.boss] = { sc: sc, sid: x.s.sample_id, ver: x.s.version, mode: x.mode, video: x.s.video_url || '', url: x.s.source_url || '', im: x.s.im || '' };
      if (!e.best || sc > e.best.sc) e.best = { sc: sc, boss: x.boss, sid: x.s.sample_id, ver: x.s.version, mode: x.mode, dealer: fdX.name || dealerOf(x.pk), dstage: fdX.stage || '', video: x.s.video_url || '', url: x.s.source_url || '', im: x.s.im || '' };
    }
    /* ui1 — 랭킹 반영: 같은 파티키에 랭킹이 더 높으면 교체, 없으면 파티 추가 (flag=0 확정만 · final2 광상 표기) */
    var U = u1();
    if (U && U.ranking) {
      for (var uk in U.ranking) if (Object.prototype.hasOwnProperty.call(U.ranking, uk)) {
        var ui = uk.indexOf('\u0002'); if (ui < 0) continue;
        var uboss = uk.slice(0, ui), ue = U.ranking[uk];
        if (!rkAllowed(ue)) continue;
        var upk = String(ue.pk || '');
        if (!upk) continue;
        var um = map[upk] || (map[upk] = { pk: upk, bosses: {}, best: null });
        var usc = Number(ue.score) || 0;
        if (!um.bosses[uboss] || usc > um.bosses[uboss].sc) {
          um.bosses[uboss] = { sc: usc, sid: '', ver: ue.ver, mode: ue.mode, video: '', url: ue.url || '', im: rkEvidenceUrl(ue), rksrc: 1, rkshot: ue.shot, rkn: Number(ue.rn) || 0 };
        }
        if (!um.best || usc > um.best.sc) {
          um.best = { sc: usc, boss: uboss, sid: '', ver: ue.ver, mode: ue.mode, dealer: ue.dealer || '', dstage: ue.dstage || '',
            video: '', url: ue.url || '', im: rkEvidenceUrl(ue), rksrc: 1, rkshot: ue.shot, rkn: Number(ue.rn) || 0 };
        }
      }
    }
    var rows = [];
    for (var pk in map) {
      if (!Object.prototype.hasOwnProperty.call(map, pk)) continue;
      var r = map[pk], p = parseKey(pk);
      if (!keepVerMin(r.best && r.best.ver, ST.vmin)) continue;   /* r72 — 선택 버전 이상만 (기존 r69b 3.2이후만 일반화) */
      /* r66i — 4칸 순서 = 파티 표본 정본 슬롯 순서 · stages 도 같은 순서로 */
      var nm = sampleOrder(p.names, baseKey(p.names)), stg = stagesFor(nm, p.names, p.stages), miss = 0, missIdx = [];
      if (useOwn) { for (var j = 0; j < nm.length; j++) if (!own.has(nm[j])) { miss++; missIdx.push(j); } if (miss > 1) continue; }
      if (!matchQ(nm, ST.pq)) continue;
      var okSel = true;
      for (var s = 0; s < 4; s++) { var pick = ST.psel[s]; if (pick && nm.indexOf(pick) < 0) { okSel = false; break; } }
      if (!okSel) continue;
      var bset = [], tot = 0;
      for (var bn in r.bosses) if (Object.prototype.hasOwnProperty.call(r.bosses, bn)) { bset.push(bn); tot += r.bosses[bn].sc; }
      bset.sort(function (a, b) { return r.bosses[b].sc - r.bosses[a].sc; });
      var fdP = finalDealer(pk);
      rows.push({
        pk: pk, names: nm, stages: stg, arch: ARCH[pk] || '', best: r.best,
        score: r.best.sc, bosscnt: bset.length, bsum: Math.round(tot * 10) / 10,
        dealer: fdP.name || r.best.dealer, dstage: fdP.stage || r.best.dstage || '',
        ver: r.best.ver, mode: r.best.mode, rksrc: r.best.rksrc || 0, rkn: r.best.rkn || 0,
        topBoss: bset.slice(0, 3).map(function (bn) { return { boss: bn, sc: r.bosses[bn].sc }; }),
        video: r.best.video, url: r.best.url, miss: miss, missIdx: missIdx, im: r.best.im || ''
      });
    }
    rows.sort(function (a, b) { return (b.score - a.score) || (a.pk < b.pk ? -1 : 1); });
    for (var k = 0; k < rows.length; k++) rows[k].rk = k + 1;
    RC.party = { key: _ck, rows: rows };
    if (!(ST.pq || '')) RC.partyAll = { key: _ak, rows: rows };
    return rows;
  }

  /* ── 렌더 부품 (04 MMR 카드 골격 그대로) ── */
  function missChip(x) { return x.miss ? '<span class="mv6missn">미보유 ' + x.miss + '명</span>' : ''; }
  /* r72 — 카드 › 펼치기·표 데미지 비율 열 제거(딜 비중은 사진 버튼 팝업으로 통합) */
  function cardHtml(x, isParty) {
    var faces = '';
    for (var c = 0; c < 4; c++) {
      var nm = x.names[c] || '';
      if (!nm) { faces += '<span class="mv6cch" aria-hidden="true"><span class="mv6cf"></span><span class="mv6cfn">&nbsp;</span></span>'; continue; }
      var isD = x.dealer && nm === x.dealer;
      var isMiss = !!(x.missIdx && x.missIdx.indexOf(c) >= 0);   /* r66g — 내 캐릭터만 ON · 미보유 1명 반투명 */
      var dn = dispName(nm);
      faces += '<span class="mv6cch' + (isD ? ' dealer' : '') + (isMiss ? ' miss' : '') + '"><span class="mv6cf">' + faceHtml(nm) + stageOv(x.stages[c]) + '</span><span class="mv6cfn' + (dn.length >= 8 ? ' lg' : '') + '" title="' + esc(nm) + '">' + esc(dn) + '</span></span>';
    }
    var _bs = isParty ? (x.best || {}) : x;
    var _bbtn = bestPhotoBtn(x.pk, isParty ? null : ST.boss, isParty, _bs.sid || x.sid || '', _bs.im || x.im || '', _bs.ver || x.ver || '', x.score, (_bs.url || x.url || ''));
    var _sc = sampleTxt(x, isParty);
    var _sct = _sc.n ? '<span class="mv6cscnt"' + (_sc.rk ? ' title="확정 랭킹 카드 ' + _sc.n + '장"' : '') + '>표본 ' + _sc.n + '</span>' : '';
    return '<div class="mv6card" data-role="r6vcard" data-party-key="' + esc(x.pk) + '">'
      + '<div class="mv6csum">'
      + '<div class="mv6ctop"><span class="mv6crk">' + x.rk + '</span>' + archHtml(x.arch)
      + '<span class="mv6cscw"><span class="mv6csc">' + n1(x.score) + '만</span>' + _bbtn + _sct + '</span>' + vidHtml(x.pk, isParty ? null : ST.boss, isParty) + '</div>'
      + '<div class="mv6cfaces">' + faces + '</div>'
      + '</div></div>';
  }
  function rowHtml(x, isParty) {
    var _sci = sampleTxt(x, isParty), scnt = _sci.n;
    var _sctd = _sci.rk ? ' title="확정 랭킹 카드 ' + scnt + '장"' : '';
    var faces = '', fn = '';
    for (var c = 0; c < x.names.length; c++) {
      var nm = x.names[c]; if (!nm) continue;
      var im = !!(x.missIdx && x.missIdx.indexOf(c) >= 0);   /* r66g — 표 쪽도 미보유 1명 반투명 */
      faces += faceHtml(nm, im);
      fn += (fn ? ' · ' : '') + '<span class="mv6nmx' + (im ? ' miss' : '') + '">' + esc(nm) + stageSpan(nm, x.stages[c]) + '</span>';
    }
    var sub = '딜러 ' + (dispName(x.dealer || '미상') + (x.dstage && x.dstage !== '미광상' ? ' (' + x.dstage + ')' : '')) + ' · ' + (isParty
      ? (esc(x.best.boss) + ' · v' + esc(x.best.ver || '') + (x.bosscnt > 1 ? ' · 보스 ' + x.bosscnt + '곳 기록' : ''))
      : ('v' + esc(x.ver || '') + (x.mode ? ' · ' + esc(x.mode) : '')));
    var _bs = isParty ? (x.best || {}) : x;
    var _bbtn = bestPhotoBtn(x.pk, isParty ? null : ST.boss, isParty, _bs.sid || x.sid || '', _bs.im || x.im || '', _bs.ver || x.ver || '', x.score, (_bs.url || x.url || ''));
    return '<tr data-rk="' + x.rk + '" data-party-key="' + esc(x.pk) + '">'
      + '<td class="mv6rk">' + x.rk + '</td>'
      + '<td class="mv6cmb"><span class="mv6cmbin"><span class="mv6tfaces">' + faces + '</span><span class="mv6tnames">'
      + fn + missChip(x) + '<span class="mv6dl">' + sub + '</span></span></span></td>'
      + '<td class="mv6bgs">' + archHtml(x.arch) + '</td>'
      + '<td class="mv6m"><span class="mv6cscw"><span>' + n1(x.score) + '<small>만</small></span>' + _bbtn + '</span></td>'
      + '<td' + _sctd + '>' + scnt + '</td>'
      + '<td class="r6vvcell">' + vidHtml(x.pk, isParty ? null : ST.boss, isParty) + '</td></tr>';
  }
  function renderRows(rows, bodyEl, cardsEl, useOwn) {
    if (!rows.length) {
      if (bodyEl) bodyEl.innerHTML = '<tr class="mv6none"><td colspan="6">' + (useOwn ? '내 캐릭터로 만들 수 있는 파티가 없습니다. (미보유 1명까지 대여 허용)' : '조건에 맞는 파티가 없습니다.') + '</td></tr>';
      if (cardsEl) cardsEl.innerHTML = '<p class="r6vempty">' + (useOwn ? '내 캐릭터로 만들 수 있는 파티가 없습니다.' : '조건에 맞는 파티가 없습니다.') + '</p>';
      return;
    }
    var hb = '', hc = '';
    for (var r = 0; r < rows.length; r++) {
      hb += rowHtml(rows[r], curTab() === 'n');
      hc += cardHtml(rows[r], curTab() === 'n');
    }
    if (bodyEl) bodyEl.innerHTML = hb;
    if (cardsEl) cardsEl.innerHTML = hc;
  }
  /* r69 — renderRows 를 대신하는 나눠 그리기 렌더(보이는 쪽만 생성 · 36행씩 이어 그리기). 위 renderRows 는 쓰지 않는다. */
  function renderPaged(key, rows, useOwn, ctx) {
    var V = VIEWS[key], st = VR[key];
    ++st.gen;
    r69Detach(key);
    /* r69 — 다른 보기의 이어 그리기 관측은 끈다(숨은 패널에서 이어 그려 DOM 이 되살아나지 않게). */
    var _all = ['boss', 'party', 'rk'];
    for (var _ai = 0; _ai < _all.length; _ai++) if (_all[_ai] !== key) r69Detach(_all[_ai]);
    st.rows = rows; st.shown = 0; st.useOwn = !!useOwn;
    if (key === 'rk') {
      var host = $(V.list); if (!host) return;
      if (!rows.length) { host.innerHTML = '<p class="r6vempty">선택한 보스에 표시할 랭킹이 없습니다.</p>'; return; }
      st.append = function (n) {
        var end = Math.min(rows.length, st.shown + n), h = '';
        for (var i = st.shown; i < end; i++) h += rkRowHtml(rows[i], i, ctx.s, ctx.maxTotal);
        if (st.shown === 0) host.innerHTML = h; else host.insertAdjacentHTML('beforeend', h);
        st.shown = end;
      };
      st.append(R69_CHUNK);
      r69TryRestore(key, host);
      if (st.shown < rows.length) r69Arm(key, host);
      return;
    }
    var bodyEl = $(V.body), cardsEl = $(V.cards);
    var narrow = isNarrowView();
    var visEl = narrow ? cardsEl : bodyEl, hidEl = narrow ? bodyEl : cardsEl;
    if (hidEl) hidEl.innerHTML = '';                 /* 숨은 쪽은 비운다(보이는 쪽만 생성) */
    if (!visEl) return;
    if (!rows.length) {
      visEl.innerHTML = narrow
        ? '<p class="r6vempty">' + (useOwn ? '내 캐릭터로 만들 수 있는 파티가 없습니다.' : '조건에 맞는 파티가 없습니다.') + '</p>'
        : '<tr class="mv6none"><td colspan="6">' + (useOwn ? '내 캐릭터로 만들 수 있는 파티가 없습니다. (미보유 1명까지 대여 허용)' : '조건에 맞는 파티가 없습니다.') + '</td></tr>';
      return;
    }
    var isParty = key === 'party';
    st.append = function (n) {
      var end = Math.min(rows.length, st.shown + n), h = '';
      for (var i = st.shown; i < end; i++) h += rows[i].grp ? grpHeadHtml(rows[i], !narrow) : (narrow ? cardHtml(rows[i], isParty) : rowHtml(rows[i], isParty));
      if (st.shown === 0) visEl.innerHTML = h; else visEl.insertAdjacentHTML('beforeend', h);
      st.shown = end;
    };
    st.append(R69_CHUNK);
    r69TryRestore(key, visEl);
    if (st.shown < rows.length) r69Arm(key, visEl);
  }
  /* 02 그룹을 떠날 때 큰 목록 DOM(최대 1,516행×2 ≈ 15만 노드)을 비운다. 돌아오면 같은 상태로 첫 36행부터 다시 그린다. */
  function clearAll02() {
    var keys = ['boss', 'party', 'rk'];
    for (var i = 0; i < keys.length; i++) {
      var key = keys[i], V = VIEWS[key], st = VR[key];
      ++st.gen;
      r69Detach(key);
      st.rows = null; st.shown = 0;
      if (key === 'rk') { var el = $(V.list); if (el && el.firstChild) el.innerHTML = ''; continue; }
      var b = $(V.body), c = $(V.cards);
      if (b && b.firstChild) b.innerHTML = '';
      if (c && c.firstChild) c.innerHTML = '';
    }
  }

  /* ── 렌더: 보스별 ── */
  function bossBtnHtml() {
    var el = $('r6v-bossbtn'); if (!el) return;
    var ver = bossVer(ST.boss), img = bossImgOf(ST.boss), n = 0;
    try { var blc = bossList(ST.p0 ? 'off' : 'on'); for (var bc = 0; bc < blc.length; bc++) if (blc[bc].name === ST.boss) { n = blc[bc].n; break; } } catch (e) {}
    el.innerHTML = '<span class="r6vbi"' + (img ? ' style="background-image:url(' + esc(img) + ')"' : '') + '></span>'
      + '<span class="r6vbn">' + esc(ST.boss || '보스 선택') + '</span>'
      + '<span class="r6vbc">' + n + '개 파티</span>'
      + (ver ? '<span class="r6vbv">v' + esc(ver) + '</span>' : '')
      + '<span class="r6vcar" aria-hidden="true">▾</span>';
  }
  function renderBoss() {
    if (!TAB) { var h0 = $('r6v-bbody'); if (h0) h0.innerHTML = '<tr><td colspan="7">데이터를 불러오지 못했습니다.</td></tr>'; return; }
    var bl = bossList(ST.p0 ? 'off' : 'on');
    if (!bl.length) return;
    var has = false; for (var i = 0; i < bl.length; i++) if (bl[i].name === ST.boss) { has = true; break; }
    if (!has) {
      var pick = bl[0].name, bestV = -1, bestN = -1;
      for (var bi0 = 0; bi0 < bl.length; bi0++) {
        var vv0 = parseFloat(bossVer(bl[bi0].name) || '0') || 0;
        if (vv0 > bestV || (vv0 === bestV && bl[bi0].n > bestN)) { pick = bl[bi0].name; bestV = vv0; bestN = bl[bi0].n; }
      }
      ST.boss = pick; lsSet('r6v_boss', ST.boss);
    }
    bossBtnHtml();

    var rows = bossRows();
    var own = ownedInfo(), useOwn = ST.own && own.size > 0;
    var pr = $('panel-r');
    var hint = pr ? pr.querySelector('.r6vnote') : null; if (hint) hint.hidden = !(ST.own && own.size === 0);
    renderPaged('boss', rows, useOwn);
  }

  /* ── 렌더: 파티별 ── */
  function fillPick() {
    var host = $('r6v-pick'); if (!host || host.getAttribute('data-built') === '1') return;
    var set = {}, names = [];
    merged('on').forEach(function (x) { parseKey(x.pk).names.forEach(function (nm) { if (!set[nm]) { set[nm] = 1; names.push(nm); } }); });
    names.sort(function (a, b) { return a.localeCompare(b, 'ko'); });
    var sels = host.querySelectorAll('select[data-pslot]');
    for (var s = 0; s < sels.length; s++) {
      var html = '<option value="">파티원 ' + (s + 1) + '</option>';
      for (var i = 0; i < names.length; i++) html += '<option value="' + esc(names[i]) + '">' + esc(names[i]) + '</option>';
      sels[s].innerHTML = html;
      sels[s].value = ST.psel[s] || '';
    }
    host.setAttribute('data-built', '1');
  }
  /* ══════════ r68 (#57603 · #57629) 02 파티별 — 검색칸 자동완성 클릭으로 파티원 추가 (이름·별칭 매칭) ══════════
     · 후보: 파티별 '파티원' 선택지와 같은 정식 캐릭터 이름 목록(pickNames).
     · 매칭: 정식 이름 + cardDispName 별칭(마녀 릴리아·로렌츠·에지오) + SSOT 표시명/다른 표기(nameKeys) 부분·정확 일치.
     · 추가: 빈 파티원 칸(1→4번)에 넣고 기존 select 값·필터(ST.psel · renderParty)에 그대로 반영한다. */
  var PICK_NAMES = null, _ntT = null;
  function note02(msg) {
    try {
      var el = document.getElementById('ntoast'); if (!el) return;
      el.textContent = msg; el.setAttribute('data-on', '1');
      clearTimeout(_ntT); _ntT = setTimeout(function () { try { el.setAttribute('data-on', '0'); } catch (e) {} }, 1800);
    } catch (e) {}
  }
  function pickNames() {
    if (PICK_NAMES) return PICK_NAMES;
    if (!TAB) return [];
    var set = {}, names = [];
    merged('on').forEach(function (x) { parseKey(x.pk).names.forEach(function (nm) { if (!set[nm]) { set[nm] = 1; names.push(nm); } }); });
    names.sort(function (a, b) { return a.localeCompare(b, 'ko'); });
    PICK_NAMES = names;
    return names;
  }
  function pickAlias(nm) {   /* 표시 별칭(정식 이름과 다를 때만) — SSOT.disp 우선 · cardDispName 보충 */
    var s = String(nm == null ? '' : nm), out = '';
    try { if (window.SSOT && SSOT.disp) { var d = SSOT.disp(s); if (d && d !== s) out = d; } } catch (e) {}
    if (!out) { try { var a = dispName(s); if (a && a !== s) out = a; } catch (e2) {} }
    return out;
  }
  function pickMatch(q) {
    var raw = String(q == null ? '' : q).replace(/\s+/g, ' ').trim().toLowerCase();
    if (!raw) return [];
    var names = pickNames(), out = [];
    for (var i = 0; i < names.length; i++) {
      var nm = names[i], h = nameKeys(nm);
      if (h.indexOf(raw) < 0) continue;
      var al = pickAlias(nm).toLowerCase();
      var ex = (nm.toLowerCase() === raw || (al && al === raw)) ? 0 : ((h.indexOf(' ' + raw) >= 0) ? 1 : 2);
      out.push({ n: nm, ex: ex });
    }
    out.sort(function (a, b) { return (a.ex - b.ex) || a.n.localeCompare(b.n, 'ko'); });
    return out;
  }
  function pickSlotOf(nm) { for (var i = 0; i < 4; i++) if (ST.psel[i] === nm) return i; return -1; }
  function pickFreeSlot() { for (var i = 0; i < 4; i++) if (!ST.psel[i]) return i; return -1; }
  function syncPickSel() {
    var host = $('r6v-pick');
    if (host) {
      var sels = host.querySelectorAll('select[data-pslot]');
      for (var s = 0; s < sels.length; s++) sels[s].value = ST.psel[s] || '';
    }
    renderPickChips();
  }
  /* r71 (2026-12-28) — 02 파티별: 선택칸 4개는 접고, 검색으로 고른 캐릭터만 작은 칩으로 · 비우기는 고른 게 있을 때만 */
  function renderPickChips() {
    var box = $('r6v-pchips'), clr = $('r6v-pclr'), any = false, h = '';
    for (var i = 0; i < 4; i++) {
      var nm = ST.psel[i]; if (!nm) continue;
      any = true;
      if (box) h += '<button type="button" class="r6vpchip" data-pchip="' + i + '" title="' + esc(nm) + '" aria-label="' + esc(dispName(nm)) + ' 빼기"><b>' + esc(dispName(nm)) + '</b><i aria-hidden="true">×</i></button>';
    }
    if (box) { box.innerHTML = h; box.hidden = !any; }
    if (clr) clr.hidden = !any;
  }
  function hidePickAC() { var ac = $('r6v-pac'); if (ac) { ac.hidden = true; ac.innerHTML = ''; } }
  function renderPickAC() {
    var ac = $('r6v-pac'); if (!ac) return;
    var q = '', inp = $('r6v-pq'); if (inp) q = inp.value || '';
    q = String(q).replace(/\s+/g, ' ').trim();
    if (!q) { hidePickAC(); return; }
    var ms = pickMatch(q).slice(0, 8);
    if (!ms.length) {
      ac.innerHTML = '<div class="r6vacit" role="presentation" style="cursor:default;color:var(--tx-faint)">일치하는 캐릭터가 없습니다 — 이름이나 별칭(예: 마녀 릴리아)으로 입력해 보세요</div>';
      ac.hidden = false; return;
    }
    var h = '';
    for (var i = 0; i < ms.length; i++) {
      var nm = ms[i].n, al = pickAlias(nm), used = pickSlotOf(nm) >= 0;
      h += '<button type="button" class="r6vacit" role="option" data-nm="' + esc(nm) + '"' + (used ? ' disabled' : '') + '>'
        + '<span class="r6vacnm">' + esc(dispName(nm)) + '</span>'
        + (al ? '<span class="r6vacal">' + esc(nm) + '</span>' : '')
        + '<span class="r6vacst">' + (used ? '이미 선택됨' : '추가') + '</span></button>';
    }
    ac.innerHTML = h; ac.hidden = false;
  }
  function pickAddName(nm) {
    if (!nm) return;
    var slot = pickSlotOf(nm), free = pickFreeSlot();
    if (slot >= 0) { note02(dispName(nm) + ' — 이미 파티원으로 선택된 캐릭터입니다'); return; }
    if (free < 0) { note02('파티원은 4명까지 선택할 수 있습니다 — 비우기로 초기화하세요'); return; }
    ST.psel[free] = nm;
    var inp = $('r6v-pq'); if (inp) inp.value = '';
    ST.pq = '';
    syncPickSel(); renderParty();
    note02(dispName(nm) + ' — ' + (free + 1) + '번 파티원으로 추가');
  }
  /* ══════════ r69b (#57980) — [추가] 버튼: 검색창 글자 그대로 '완전 일치'(띄어쓰기 무시 · 영문 대소문자 무시)만 파티원으로 추가 ══════════
     · 후보 키: 정식 이름(pickNames) + 카드 표시 별칭(dispName) + SSOT 표시명(disp) + SSOT 별칭(qvariants: 한·영·중·일·옛 표기).
       예: "마녀릴리아" == "마녀 릴리아" → "사냥 서약의 마녀 릴리아" · "투스페어리" == "투스 페어리".
     · 부분 일치는 추가하지 않는다(기존 자동완성 클릭으로만 추가). 없으면 추가 0 + 짧은 토스트(검색어 유지). */
  var _PEX = null;
  function pickExactNorm(s) {
    var t = String(s == null ? '' : s);
    try { if (t.normalize) t = t.normalize('NFC'); } catch (e) {}
    return t.replace(/\s+/g, '').toLowerCase();
  }
  function pickExactMap() {
    if (_PEX) return _PEX;
    var names = pickNames(), map = Object.create(null);
    if (!names.length) return map;             /* 자료 준비 전 — 캐시하지 않는다 */
    for (var i = 0; i < names.length; i++) {
      var nm = names[i], keys = [nm];
      try { var d = dispName(nm); if (d) keys.push(d); } catch (e) {}
      try { if (window.SSOT && SSOT.disp) { var sd = SSOT.disp(nm); if (sd) keys.push(sd); } } catch (e2) {}
      try { if (window.SSOT && SSOT.qvariants) { var qv = SSOT.qvariants(nm) || []; for (var j = 0; j < qv.length; j++) keys.push(qv[j]); } } catch (e3) {}
      for (var k = 0; k < keys.length; k++) {
        var nk = pickExactNorm(keys[k]); if (!nk) continue;
        var arr = map[nk] || (map[nk] = []);
        if (arr.indexOf(nm) < 0) arr.push(nm);
      }
    }
    _PEX = map;
    return map;
  }
  function pickExactAdd() {
    var inp = $('r6v-pq');
    var q = inp ? (inp.value || '') : (ST.pq || '');
    if (!pickExactNorm(q)) { note02('검색어를 입력해 주세요'); return; }
    var ms = pickExactMap()[pickExactNorm(q)] || [];
    if (!ms.length) { note02('일치하는 캐릭터가 없어요'); return; }
    if (ms.length > 1) {                      /* 같은 별칭이 여러 캐릭터에 걸리면(현재 0건) 이미 고른 캐릭터를 뺀 뒤 하나일 때만 추가 */
      var rest = []; for (var i = 0; i < ms.length; i++) if (pickSlotOf(ms[i]) < 0) rest.push(ms[i]);
      if (rest.length === 1) ms = rest;
      else if (!rest.length) { note02(dispName(ms[0]) + ' — 이미 파티원으로 선택된 캐릭터입니다'); return; }
      else { note02('여러 캐릭터가 일치해요 — 자동완성에서 골라 주세요'); return; }
    }
    var nm = ms[0];
    if (pickSlotOf(nm) >= 0) { note02(dispName(nm) + ' — 이미 파티원으로 선택된 캐릭터입니다'); return; }
    var free = pickFreeSlot();
    if (free < 0) { note02('파티원이 가득 찼어요'); return; }
    ST.psel[free] = nm;
    if (inp) inp.value = '';
    ST.pq = '';
    syncPickSel(); hidePickAC(); renderParty();
    note02(dispName(nm) + ' — ' + (free + 1) + '번 파티원으로 추가');
  }
  function renderParty() {
    if (!TAB) return;
    fillPick();
    syncPickSel();
    var rows = partyRows();
    var own = ownedInfo(), useOwn = ST.own && own.size > 0;
    var pn = $('panel-n');
    var hint = pn ? pn.querySelector('.r6vnote') : null; if (hint) hint.hidden = !(ST.own && own.size === 0);
    renderPaged('party', rows, useOwn);
    try { renderPickAC(); } catch (e) {}
  }

  /* ══════════════ 버전별 명함 랭킹 ══════════════ */
  /* r79f (2026-12-30) — 현재 탭(모드)에 자료가 있는 버전만(RS.versions 최신순 유지) */
  function r71Versions(m) {
    var out = [], vs = (RS && RS.versions) || [];
    for (var i = 0; i < vs.length; i++) {
      var b = r71Board(vs[i], m);
      if (b && b.cards && b.cards.length) out.push(vs[i]);
    }
    return out;
  }
  function rkState() {
    if (!RS || !RS.boards) return null;
    if (R71_RK_MODES.indexOf(ST.rmode) < 0) ST.rmode = '명함 자동';
    var avail = r71Versions(ST.rmode);
    /* r79f — 현재 버전이 이 탭에 없으면 해당 탭의 최신 가용 버전으로 자동 이동(빈 화면 방지) */
    if (avail.length && avail.indexOf(ST.rver) < 0) {
      ST.rver = avail[0];
      try { lsSet('r6v_rver', ST.rver); } catch (e) {}
      ST.rsel = [true, true, true];
    }
    var board = r71Board(ST.rver, ST.rmode);
    var bosses = (board && board.bosses) || (RS.bosses || {})[ST.rver] || [];   /* r79f — 보드별 보스 우선(3.9|풀형상 수동 등) */
    if (!bosses.length) return null;
    return { ver: ST.rver, mode: ST.rmode, bosses: bosses, board: board, avail: avail };
  }
  /* r66g (#57154) — 방 2개·3개 선택: 같은 순위(TOP N)의 방별 파티에서 공통으로 겹치는 캐릭터만 남긴다.
     · 방별 카드는 순위(rank)로 짝을 맞춘다. 한 순위에 동점(tie)이 여럿이면 shot 순서로 (순위#동점번) 을 맞춘다
       (4.1|수동 8위 · 4.0|수동 2위가 동점 2팀 — 방마다 같은 순서).
     · 1개 방: 그 방 파티 4명 전부. 2~3개 방: 선택한 방들(이 행이 있는 방) 파티의 이름 교집합만, 순서는 첫 방 파티 순서.
     · 행이 있는 방이 1개뿐(3방 중 1방뿐인 동점 등)이면 기존 need(2) 규칙대로 제외. */
  function rkList() {
    var s = rkState(); if (!s || !s.board) return [];
    var cards = s.board.cards || [];
    var sel = [0, 1, 2].filter(function (i) { return ST.rsel[i]; });
    if (!sel.length) { sel = [0, 1, 2]; ST.rsel = [true, true, true]; }
    var _ck = rkCacheKey();
    if (RC.rk && RC.rk.key === _ck) return RC.rk.rows;
    var byKey = {};
    for (var si = 0; si < sel.length; si++) {
      var bix = sel[si], perRank = {};
      for (var i = 0; i < cards.length; i++) {
        var c = cards[i];
        if (Number(c[1]) !== bix) continue;
        if (c[6] === 2 || c[6] === 3) continue;        /* HOLD(2) · SPECIAL(3) 제외 */
        var rn = Number(c[2]) || 0; if (rn <= 0) continue;
        (perRank[rn] = perRank[rn] || []).push(c);
      }
      for (var rk0 in perRank) {
        if (!Object.prototype.hasOwnProperty.call(perRank, rk0)) continue;
        var arr = perRank[rk0].slice().sort(function (a, b) { return (Number(a[0]) || 0) - (Number(b[0]) || 0); });
        for (var t = 0; t < arr.length; t++) {
          var kk = rk0 + '#' + t;
          var e0 = byKey[kk] || (byKey[kk] = { top: Number(rk0), tie: t, m: {} });
          e0.m[bix] = arr[t];
        }
      }
    }
    var need = Math.min(2, sel.length);
    function toks(cc) { return String(cc && cc[4] != null ? cc[4] : '').split('|').filter(Boolean); }
    var out = [];
    for (var kk2 in byKey) {
      if (!Object.prototype.hasOwnProperty.call(byKey, kk2)) continue;
      var e = byKey[kk2], have = [], total = 0, mx = 0;
      for (var k = 0; k < sel.length; k++) {
        var bi2 = sel[k], cc2 = e.m[bi2];
        if (cc2) { have.push(bi2); total += Number(cc2[3]) || 0; if ((Number(cc2[3]) || 0) > mx) mx = Number(cc2[3]) || 0; }
      }
      if (have.length < need) continue;
      var party = toks(e.m[have[0]]);
      var common = party.slice();
      for (var h = 1; h < have.length; h++) {
        var other = toks(e.m[have[h]]);
        common = common.filter(function (x) { return other.indexOf(x) >= 0; });
      }
      /* r66i — 02 버전별 명함 랭킹 전용 순서(복사본 · 원본 카드/표본 배열 무변형) */
      var dealers = [];
      for (var hd = 0; hd < have.length; hd++) { var ccD = e.m[have[hd]]; dealers.push(ccD && ccD[5] ? String(ccD[5]) : ''); }
      var ordered = rkOrderMembers(common, party, dealers, ST.rmode);
      out.push({ pk: party.join('|'), party: party, names: ordered, common: common, dealers: dealers, top: e.top, tie: e.tie, m: e.m, have: have, total: Math.round(total * 10) / 10, mx: mx });
    }
    out.sort(function (a, b) { return (b.total - a.total) || (b.mx - a.mx) || (a.top - b.top) || (a.tie - b.tie); });
    for (var q = 0; q < out.length; q++) out[q].rk = q + 1;
    RC.rk = { key: _ck, rows: out };
    return out;
  }
  /* r66c — 랭킹 그래프 초상화 배지: rkPhotoCanvas 와 같은 faceEuphText / faceContractText 규칙 (#56881) */
  function rkBadges(nm, party) {
    var K = kit(), out = '';
    if (!K) return '';
    var eu = '', cm = '';
    try { if (K.euphText) eu = K.euphText(nm, { ver: ST.rver }) || ''; } catch (e) {}
    try { if (K.contractText) cm = K.contractText(nm, party || [nm]) || ''; } catch (e2) {}
    if (eu) out += '<i class="rkbdg eu ' + (eu.indexOf('2') === 0 ? 'e2' : 'e1') + '">' + esc(eu) + '</i>';
    if (cm) out += '<i class="rkbdg cm">' + esc(cm) + '</i>';
    return out;
  }
  function rkFaceBg(nm) {
    try {
      var f = window.SSOT && window.SSOT.faceKey ? window.SSOT.faceKey(nm) : null;
      if (f && f.src) return 'background-image:url(' + f.src + ');background-size:' + (f.cols * 100) + '% ' + (f.rows * 100) + '%;background-position:'
        + (f.cols > 1 ? (f.c * 100 / (f.cols - 1)).toFixed(2) : 0) + '% ' + (f.rows > 1 ? (f.r * 100 / (f.rows - 1)).toFixed(2) : 0) + '%';
    } catch (e) {}
    return '';
  }
  function rkRender() {
    var s = rkState();
    var verBtn = $('rk-verbtn'); if (verBtn) verBtn.textContent = ST.rver + '버전';
    var mb = document.querySelectorAll('#panel-rk [data-rkm]');
    for (var i = 0; i < mb.length; i++) mb[i].setAttribute('aria-pressed', mb[i].getAttribute('data-rkm') === ST.rmode ? 'true' : 'false');
    if (!s) {
      /* r72 — 조기 반환 시에도 이전 모드의 이어 그리기 관측·append 클로저를 끊는다 */
      var l0 = $('rk-list'), v0 = VR.rk; ++v0.gen; r69Detach('rk'); v0.rows = null; v0.shown = 0;
      if (l0) l0.innerHTML = '<p class="r6vempty">랭킹 데이터를 불러오지 못했습니다.</p>'; return;
    }

    /* 보스 3버튼 — 버튼 줄 바로 아래에 그래프가 시작된다 (라벨·설명·범례 없음) */
    var b3 = $('rk-boss3');
    if (b3) {
      var h3 = '';
      for (var b = 0; b < 3; b++) {
        var bn = s.bosses[b] || ('보스 ' + (b + 1));
        var bi3 = '';
        try { bi3 = bossImgVer(s.ver, bn) || bossImgOf(bn) || ''; } catch (e3) { bi3 = ''; }
        h3 += '<button type="button" class="rkbbtn" data-rkb="' + b + '" aria-pressed="' + (ST.rsel[b] ? 'true' : 'false') + '" title="' + esc(bn) + '">'
          + '<span class="rkbo" style="background-color:' + BOSS3COL[b] + '"></span>'
          + '<span class="rkbi' + (bi3 ? '' : ' empty') + '"' + (bi3 ? ' style="background-image:url(' + esc(bi3) + ')"' : '') + ' aria-hidden="true"></span>'
          + '<span class="rkbtxt"><span class="rkbno">' + (b + 1) + '번방</span><span class="rkbn">' + esc(bn) + '</span></span></button>';
      }
      b3.innerHTML = h3;
    }
    var list = rkList();
    var host = $('rk-list');
    if (!host) return;
    if (!list.length) {
      /* r72 — r71b 잔존 2행 수정: 빈 보드(풀형상 수동 등)로 전환할 때도 세대 증가·관측 해제(이전 모드 append 차단 · 잔여 행 0) */
      var v1 = VR.rk; ++v1.gen; r69Detach('rk'); v1.rows = null; v1.shown = 0;
      host.innerHTML = '<p class="r6vempty">' + (s.board ? '선택한 보스에 표시할 랭킹이 없습니다.' : '선택한 버전에 표시할 랭킹이 없습니다.') + '</p>'; return;
    }
    var maxTotal = list[0].total || 1;
    renderPaged('rk', list, false, { s: s, maxTotal: maxTotal });
  }
  /* r69 — rkRender 의 행 HTML 을 함수로 분리(나눠 그리기에서 행 하나씩 만들기 위해 · 출력은 종전과 동일) */
  function rkRowHtml(x, r, s, maxTotal) {
    var faces = '';
    for (var c = 0; c < 4; c++) {
      var nm = x.names[c] || '';
      if (!nm) { faces += '<span class="rkf rkf-blank" aria-hidden="true"></span>'; continue; }   /* r66g — 공통 아닌 칸은 숨김, 4칸 폭 고정 */
      var bg = rkFaceBg(nm);
      var rl = roleOf(nm);
      faces += '<span class="rkf"><span class="rkfi' + (bg ? '' : ' unk') + '"' + (rl ? ' data-role="' + esc(rl) + '"' : '') + (bg ? ' style="' + bg + '"' : '') + ' title="' + esc(nm + (rl ? ' · ' + rl : '')) + '"></span>'
        + rkBadges(nm, x.party) + '</span>';
    }
    var segs = '';
    for (var si = 0; si < x.have.length; si++) {
      var bi = x.have[si], cc = x.m[bi], sc = Number(cc[3]) || 0;
      var w = Math.max(0, sc / maxTotal * 100);
      segs += '<button type="button" class="rkseg2 s' + bi + '" style="width:' + w.toFixed(3) + '%" data-rkshot="' + esc(cc[0]) + '" data-rkrow="' + r + '" data-rkboss="' + bi + '"'
        + ' title="' + esc((bi + 1) + '번방 ' + s.bosses[bi] + ' · ' + n1(sc) + '만 — 근거 이미지 열기') + '"'
        + ' aria-label="' + esc(x.rk + '위 ' + (bi + 1) + '번방 ' + s.bosses[bi] + ' ' + n1(sc) + '만 · 근거 이미지 열기') + '"></button>';
    }
    return '<div class="rkrow" data-rkrow="' + r + '">'
      + '<span class="rkfaces">' + faces + '</span>'
      + '<span class="rkmeta"><span class="rkrk">' + x.rk + '위</span><span class="rksc">' + n1(x.total) + '</span></span>'
      + '<span class="rkbar" aria-hidden="false">' + segs + '</span>'
      + '<span class="rknm">' + esc(x.names.join(' · ')) + '</span>'
      + '</div>';
  }

  /* ── 근거 .webp 라이트박스 (누른 순간에만 해당 근거 1장 로딩 · 프리페치 0) ──
     r67 (2026-12-27 #57194 Part B-3·4 · #57296):
      · 좌우 화살표 버튼과 좌우 이동(lbStep · ArrowLeft/Right) 제거 — 닫기 ✕ · Escape · 배경 클릭 닫기는 유지(r68: 잔존 코드·CSS 0 확인).
      · 다른 막대를 누르면 이전 src 를 먼저 비우고(opacity 0) 새 이미지를 load 완료 뒤 표시(잔상 0).
      · lbClose 에서도 src 를 비워 메모리·잔상·비동기 로드를 정리한다. */
  var LB = null;
  function lbEnsure() {
    if (LB) return LB;
    var d = document.createElement('div');
    d.className = 'rk-lb'; d.id = 'rk-lb'; d.hidden = true; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', '근거 이미지');
    d.innerHTML = '<div class="rk-lb-box"><div class="rk-lb-head">'
      + '<b id="rk-lb-title"></b>'
      + '<button type="button" class="rk-lb-close">닫기 ✕</button></div>'
      + '<img class="rk-lb-img" id="rk-lb-img" alt="">'
      + '<div class="rk-lb-cap" id="rk-lb-cap"></div></div>';
    document.body.appendChild(d);
    d.addEventListener('click', function (e) {
      if (e.target === d || (e.target.closest && e.target.closest('.rk-lb-close'))) { lbClose(); return; }
    });
    document.addEventListener('keydown', function (e) {
      if (!LB || LB.hidden) return;
      if (e.key === 'Escape') lbClose();
    });
    LB = d;
    return LB;
  }
  function lbShow(shot, bossIdx) {
    var s = rkState(); if (!s) return;
    var list = rkList(), cur = null;
    for (var i = 0; i < list.length; i++) {
      var c = list[i].m[bossIdx];
      if (c && String(c[0]) === String(shot)) { cur = { i: i, c: c, x: list[i] }; break; }
    }
    if (!cur) return;
    var d = lbEnsure();
    var img = d.querySelector('#rk-lb-img');
    /* 이전 이미지 잔상 차단: 새 src 를 넣기 전에 이전 src·표시를 비운다 */
    try { img.onload = null; img.onerror = null; } catch (e) {}
    img.removeAttribute('src');
    img.style.opacity = '0';
    img.alt = cur.x.pk + ' · ' + s.bosses[bossIdx] + ' 근거';
    /* 2f Stage3 — 카드 8번째 요소(복구 파일명 4.0_자동_999~1001.webp 등) 우선 읽기 */
    var evFile = (cur.c && cur.c.length > 7 && cur.c[7]) ? String(cur.c[7]) : ('s' + shot + '.webp');
    img.onload = function () { try { img.style.opacity = '1'; } catch (e) {} };
    /* r74 (#64599) — 원본 ranking_evidence/ 저장소 제거 · 경량본(ranking_evidence_disp/)만 로드(폴백 없음). */
    img.onerror = function () { try { img.style.opacity = '1'; } catch (e) {} };
    img.removeAttribute('data-ev-fb');
    img.src = EV_DIR_DISP + evFile;                    /* ← 클릭 순간에만 해당 1장 로딩(경량본 전용 · 857/857) */
    d.querySelector('#rk-lb-title').textContent = cur.x.rk + '위 · ' + s.bosses[bossIdx] + ' · ' + n1(cur.c[3]) + '만';
    var cap = '파티 — ' + String(cur.c[4] || '').split('|').join(' · ') + ' · 딜러 ' + (cur.c[5] || '—') + ' · 근거 카드 ' + (cur.c[6] === 1 ? '(검토 표시 있음)' : '')
      + ' · <a href="' + esc(s.board.url || '') + '" target="_blank" rel="noopener noreferrer">원본 영상(Bilibili) ↗</a>';
    d.querySelector('#rk-lb-cap').innerHTML = cap;
    d.hidden = false;
    try { document.body.style.overflow = 'hidden'; } catch (e) {}
  }
  function lbClose() {
    if (!LB) return;
    LB.hidden = true;
    try {
      var img = LB.querySelector('#rk-lb-img');
      if (img) { img.onload = null; img.onerror = null; img.removeAttribute('src'); img.style.opacity = '0'; }
    } catch (e) {}
    try { document.body.style.overflow = ''; } catch (e) {}
  }

  /* ── 사진 저장: 보스별·파티별 (최대 12줄 균등 분할) ── */
  function split12(total) {
    var t = Math.max(0, total | 0);
    var pages = Math.max(1, Math.ceil(t / 12));
    var base = Math.floor(t / pages), rem = t % pages, out = [];
    for (var i = 0; i < pages; i++) out.push(base + (i < rem ? 1 : 0));
    return out;
  }
  function kit() { return window.__PHOTOKIT || null; }
  var FONT = "Pretendard,'Apple SD Gothic Neo',system-ui,sans-serif", MONO = "'JetBrains Mono',ui-monospace,monospace";
  function fitText(g, txt, maxW, size, weight, mono, minSize) {
    var t = String(txt == null ? '' : txt), f = mono ? MONO : FONT, s = size;
    g.font = weight + ' ' + s + 'px ' + f;
    if (!g.measureText) return t;
    while (s > (minSize || 9) && g.measureText(t).width > maxW) { s -= 1; g.font = weight + ' ' + s + 'px ' + f; }
    return t;
  }
  function drawFace(g, imgs, name, x, y, s, rr, lineCol, lw) {
    rr(g, x, y, s, s, 3); g.fillStyle = '#1a2130'; g.fill();
    var f = null; try { f = kit().faceKey(name); } catch (e) {}
    var drew = false;
    if (f && imgs[f.s] && imgs[f.s].width) {
      var im = imgs[f.s], cw = im.width / (f.cols || 1), chh = im.height / (f.rows || 1);
      g.save(); rr(g, x, y, s, s, 3); g.clip();
      try { g.drawImage(im, (f.c || 0) * cw, (f.r || 0) * chh, cw, chh, x, y, s, s); drew = true; } catch (e) { drew = false; }
      g.restore();
    }
    if (!drew) {
      g.fillStyle = '#6d685e'; g.font = '700 ' + Math.round(s * 0.42) + 'px ' + FONT; g.textAlign = 'center';
      g.fillText(String(name || '?').charAt(0), x + s / 2, y + s / 2 + Math.round(s * 0.15)); g.textAlign = 'left';
    }
    var l = lw || 1;
    rr(g, x + l / 2, y + l / 2, s - l, s - l, 3); g.strokeStyle = lineCol; g.lineWidth = l; g.stroke();
  }
  /* r66c — 초상화 역할별 테두리색 (02·04 CSS 와 같은 값 · 서폿 = --line) */
  function roleCol(nm) {
    var r = roleOf(nm);
    if (r === '딜러') return '#d94b4b';
    if (r === '탱커' || r === '힐러') return '#2e8b7d';
    if (r === '서브딜러') return '#d98b6a';
    return 'rgba(206,176,118,.28)';
  }
  /* 다크 랭킹 사진 저장 배지 — 기존 photoFaceBadges 규칙 그대로: 광상 우상단(금) · 계약 좌하단(청) */
  function photoBadges(g, nm, x, y, size, party) {
    var K = kit(); if (!K) return;
    var eu = '', cm = '';
    try { if (K.euphText) eu = K.euphText(nm, { ver: ST.rver }) || ''; } catch (e) {}
    try { if (K.contractText) cm = K.contractText(nm, party || [nm]) || ''; } catch (e2) {}
    if (!eu && !cm) return;
    var fs = Math.max(8, Math.round(size * 0.19));
    function chip(txt, right, top, col, bd) {
      if (!txt) return;
      g.font = '700 ' + fs + 'px ' + MONO;
      var tw = (g.measureText ? g.measureText(txt).width : fs * 1.6);
      var bw = Math.round(tw + 4), bh = Math.round(fs * 1.35);
      var bx = right ? (x + size - bw - 1) : (x + 1), by = top ? (y + 1) : (y + size - bh - 1);
      K.rr(g, bx, by, bw, bh, 2);
      g.fillStyle = 'rgba(11,14,20,.86)'; g.fill();
      g.strokeStyle = bd; g.lineWidth = 1; g.stroke();
      g.fillStyle = col; g.textAlign = 'center';
      g.fillText(txt, bx + bw / 2, by + bh / 2 + Math.round(fs * 0.36));
      g.textAlign = 'left';
    }
    if (eu) chip(eu, true, true, '#e9cd93', 'rgba(201,168,108,.55)');
    if (cm) chip(cm, false, false, '#9fd4f5', 'rgba(120,180,230,.6)');
  }
  /* r66h (#57303) — 02 보스별·파티별 사진 저장을 01 파티 조합 추천 사진 저장 템플릿으로 전환.
     · 큰 초상화(164px · 역할별 테두리색) · 우상단 광상 배지(1광상/2광상/미상 — 큰 초상화 비례 크기)
     · 초상화 아래 이름 1줄(cardDispName: 마녀 릴리아 · 로렌츠 · 에지오) — 글자 크기 축소로 잘림 0
     · 왼쪽 칸: 순위 · 딜러 · 계열 pill · 점수(만) · 메타
     · '내 캐릭터만' ON일 때 미보유 1명 = globalAlpha .42 + grayscale(.5) + 점선 테두리 */
  function listRoleCol(nm) {
    var r = roleOf(nm);
    if (r === '딜러') return '#d94b4b';
    if (r === '탱커' || r === '힐러') return '#2e8b7d';
    if (r === '서브딜러') return '#d98b6a';
    return 'rgba(206,176,118,.55)';   /* 서폿 — 01 템플릿 photoRoleColor 와 같은 값 */
  }
  function listFit(g, txt, maxW, size, minSize, weight, family) {
    var t = String(txt == null ? '' : txt), s = Math.max(4, Math.round(size)), lo = Math.max(4, Math.min(s, Math.round(minSize)));
    g.font = weight + ' ' + s + 'px ' + family;
    while (s > lo && g.measureText && g.measureText(t).width > maxW) { s -= 1; g.font = weight + ' ' + s + 'px ' + family; }
    return { t: t, s: s };
  }
  /* r66h — 01 템플릿 euphTagAt 규칙(글자 0.145×size · 최소 10px · 우상단 여백 2 · 둥근 칩 0.42)
     · 1광상 = 청록 칩 / 2광상 = 갈색 칩 / 미상 = 중립 칩 · 금색 글자 #e9cd93 */
  function photoStageBadge(g, st, x, y, size) {
    var txt = stageLab(st); if (!txt) return;
    var K = kit(); if (!K) return;
    var fs = Math.max(10, Math.round(size * 0.145));
    g.font = '700 ' + fs + 'px ' + FONT;
    var tw = (g.measureText ? g.measureText(txt).width : fs * 1.8);
    var bw = Math.round(tw + 10), bh = Math.round(fs * 1.5);
    var bx = x + size - bw - 2, by = y + 2;
    K.rr(g, bx, by, bw, bh, Math.max(2, Math.round(bh * 0.42)));
    g.fillStyle = (st === 2) ? '#2a2110' : (st === 'U' ? '#1c1a17' : '#10211f'); g.fill();
    g.strokeStyle = 'rgba(201,168,108,.78)'; g.lineWidth = 1; g.stroke();
    g.fillStyle = '#e9cd93'; g.textAlign = 'center';
    g.fillText(txt, bx + bw / 2, by + bh / 2 + Math.round(fs * 0.36));
    g.textAlign = 'left';
  }
  /* r66h — 큰 초상화 타일(01 템플릿): 역할색 테두리 · 미보유는 반투명(alpha .42)+흑백(grayscale .5)+점선 · 우상단 광상 배지 */
  function listTile(g, imgs, nm, x, y, size, K, st, miss) {
    var rad = Math.max(3, Math.round(size * 0.022));
    K.rr(g, x, y, size, size, rad); g.fillStyle = '#131822'; g.fill();
    var f = null; try { f = K.faceKey(nm); } catch (e) {}
    var drew = false;
    if (f && imgs[f.s] && imgs[f.s].width) {
      var im = imgs[f.s], cw = im.width / (f.cols || 1), chh = im.height / (f.rows || 1);
      g.save(); K.rr(g, x, y, size, size, rad); g.clip();
      if (miss) { try { if ('filter' in g) g.filter = 'grayscale(.5)'; } catch (e0) {} try { g.globalAlpha = 0.42; } catch (e1) {} }
      try { g.drawImage(im, (f.c || 0) * cw, (f.r || 0) * chh, cw, chh, x, y, size, size); drew = true; } catch (e) { drew = false; }
      g.restore();
    }
    if (!drew) {
      g.fillStyle = '#1a2130'; g.fillRect(x, y, size, size);
      g.fillStyle = '#6d685e'; g.font = '700 ' + Math.round(size * 0.36) + 'px ' + FONT; g.textAlign = 'center';
      if (miss) { try { g.globalAlpha = 0.42; } catch (e2) {} }
      g.fillText(String(dispName(nm) || nm || '?').charAt(0), x + size / 2, y + size / 2 + Math.round(size * 0.12));
      if (miss) { try { g.globalAlpha = 1; } catch (e3) {} }
      g.textAlign = 'left';
    }
    var lw = Math.max(1.5, Math.round(size * 0.022));
    K.rr(g, x + lw / 2, y + lw / 2, size - lw, size - lw, rad);
    if (miss) {
      g.save();
      if (g.setLineDash) g.setLineDash([Math.max(4, Math.round(size * 0.09)), Math.max(3, Math.round(size * 0.06))]);
      g.strokeStyle = 'rgba(190,170,140,.85)'; g.lineWidth = lw; g.stroke(); g.restore();
    } else {
      g.strokeStyle = listRoleCol(nm); g.lineWidth = lw; g.stroke();
    }
    photoStageBadge(g, st, x, y, size);
  }

  var LIST_T = { W: 1000, PAD: 34, HD: 200, FOOT: 74, MS: 164, PLAB: 214 };
  function listGeo() {
    var T = LIST_T, RX = T.PAD + T.PLAB, RW = T.W - T.PAD - RX;
    var MGAP = Math.max(0, Math.floor((RW - 4 * T.MS) / 3));
    return { RX: RX, RW: RW, MGAP: MGAP, RH: Math.round(T.MS * 1.39),
             NAMEOFF: Math.round(T.MS * 0.17) + 2, NAMEFS: Math.round(T.MS * 0.165),
             COLW: T.PLAB - 18 };
  }

  function listPhotoCanvas(page) {
    var K = kit(); if (!K) return null;
    var isParty = curTab() === 'n';
    var rows = (isParty ? partyRows() : bossRows()).filter(function (r) { return !r.grp; });
    if (!rows.length) return null;
    var counts = split12(rows.length), pages = counts.length;
    K.setPages(pages);
    page = Math.min(Math.max(0, page | 0), pages - 1);
    var start = 0; for (var p = 0; p < page; p++) start += counts[p];
    var sl = rows.slice(start, start + counts[page]);
    var T = LIST_T, G0 = listGeo();
    var W = T.W, PAD = T.PAD, HD = T.HD, FOOT = T.FOOT, MS = T.MS;
    var RX = G0.RX, MGAP = G0.MGAP, RH = G0.RH, NAMEOFF = G0.NAMEOFF, NAMEFS = G0.NAMEFS, COLW = G0.COLW;
    var H = HD + sl.length * RH + FOOT;
    var PC = K.canvas(W, H), c = PC.c, g = PC.g; if (!g) return null;
    var BG = '#0b0e14', PANEL = '#131822', GOLD = '#c9a86c', GOLDHI = '#e9cd93', TX = '#e9e3d6', DIM = '#a1988a', FAINT = '#6d685e';
    var LINE = 'rgba(206,176,118,.28)', LINE2 = 'rgba(206,176,118,.14)';
    var imgs = {}; try { var II = K.imgs(); for (var si in II) if (Object.prototype.hasOwnProperty.call(II, si)) imgs[si] = (II[si].ready && II[si].safe !== false) ? II[si].img : null; } catch (e) {}
    g.fillStyle = BG; g.fillRect(0, 0, W, H);
    if (g.createLinearGradient) { var gr = g.createLinearGradient(0, 0, 0, 420); gr.addColorStop(0, 'rgba(90,110,150,.22)'); gr.addColorStop(1, 'rgba(11,14,20,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, 420); }
    g.textAlign = 'left'; g.textBaseline = 'alphabetic';

    /* 01 템플릿 헤더: 금색 큰 제목 + 회색 요약 + 날짜 + 구분선 */
    var title = isParty ? '리버스: 1999 · 02 레이드 · 파티별 — 최고 점수 순' : ('리버스: 1999 · 02 레이드 · 보스별 — ' + (ST.boss || ''));
    g.fillStyle = GOLD; g.font = '700 44px ' + FONT;
    g.fillText(fitText(g, title, W - PAD * 2 - 170, 44, '700'), PAD, PAD + 42);

    var psel = ST.psel.filter(Boolean);
    var sub = (isParty
        ? ('파티별 최고 점수' + (psel.length ? ' · 파티원 ' + psel.join(' · ') : '') + ' · 자동·수동 통합')
        : ('점수 높은 순 · ' + (ST.boss || '') + ' · 자동·수동 통합'))
      + (ST.p0 ? ' · 명함만' : '') + (ST.own ? ' · 내 캐릭터만' : '') + (isParty && ST.vmin ? ' · ' + ST.vmin + ' 이후' : '') + ' · 총 ' + rows.length + '파티 · ' + pages + '쪽 중 ' + (page + 1) + '쪽';
    var hint = '우상단=광상 · 테두리=역할' + (ST.own ? ' · 점선=미보유' : '');
    g.font = '400 16px ' + FONT;
    var hintW = (g.measureText ? g.measureText(hint).width : 250);
    g.fillStyle = DIM; g.font = '500 24px ' + FONT;
    g.fillText(fitText(g, sub, W - PAD * 2 - hintW - 28, 24, '500'), PAD, PAD + 86);

    g.fillStyle = FAINT; g.font = '400 16px ' + FONT; g.textAlign = 'right';
    g.fillText(hint, W - PAD, PAD + 86);
    g.textAlign = 'left';

    g.fillStyle = FAINT; g.font = '400 20px ' + MONO; g.textAlign = 'right';
    g.fillText(K.date(), W - PAD, PAD + 42);
    g.textAlign = 'left';
    g.strokeStyle = LINE; g.lineWidth = 1;
    g.beginPath(); g.moveTo(PAD, PAD + 116); g.lineTo(W - PAD, PAD + 116); g.stroke();
    g.fillStyle = GOLD; g.fillRect(PAD, PAD + 115, 72, 2);

    sl.forEach(function (r, i) {
      var y0 = HD + i * RH;
      var fy = y0 + Math.round(MS * 0.05);

      /* 왼쪽 칸 — 순위 · 딜러 · 계열 pill · 점수 */
      var rkTxt = String(r.rk);
      g.font = '700 17px ' + MONO;
      var rkw = (g.measureText ? g.measureText(rkTxt).width : 12);
      var rbw = Math.max(34, Math.round(rkw + 16)), rbh = 26;
      K.rr(g, PAD, fy + 1, rbw, rbh, 6);
      g.fillStyle = 'rgba(201,168,108,.16)'; g.fill();
      g.strokeStyle = 'rgba(201,168,108,.55)'; g.lineWidth = 1; g.stroke();
      g.fillStyle = r.rk <= 3 ? GOLDHI : GOLD; g.textAlign = 'center'; g.font = '700 17px ' + MONO;
      g.fillText(rkTxt, PAD + rbw / 2, fy + 1 + rbh / 2 + 6);
      g.textAlign = 'left';

      g.fillStyle = DIM; g.font = '600 14px ' + FONT;
      g.fillText('딜러', PAD + rbw + 8, fy + 18);
      var dlName = r.dealer ? dispName(r.dealer) : '미상';
      var dRes = listFit(g, dlName, COLW, 28, 12, '700', FONT);
      g.fillStyle = r.dealer ? GOLDHI : DIM; g.font = '700 ' + dRes.s + 'px ' + FONT;
      g.fillText(dRes.t, PAD, fy + 50);

      var arch = String(r.arch || '');
      var pTop = fy + 62, pBottom = pTop;
      var aRes = listFit(g, arch || '—', COLW - 22, 18, 11, '700', FONT);
      g.font = '700 ' + aRes.s + 'px ' + FONT;
      var ptw = (g.measureText ? g.measureText(aRes.t).width : aRes.t.length * aRes.s);
      var pbw = Math.min(COLW, Math.round(ptw + 22)), pbh = Math.round(aRes.s * 1.6);
      K.rr(g, PAD, pTop, pbw, pbh, Math.round(pbh / 2));
      g.fillStyle = arch ? 'rgba(201,168,108,.16)' : 'rgba(201,168,108,.06)'; g.fill();
      g.strokeStyle = arch ? 'rgba(201,168,108,.6)' : 'rgba(201,168,108,.25)'; g.lineWidth = 1; g.stroke();
      g.fillStyle = arch ? GOLDHI : FAINT; g.font = '700 ' + aRes.s + 'px ' + FONT;
      g.fillText(aRes.t, PAD + 11, pTop + Math.round(pbh * 0.5 + aRes.s * 0.36));
      pBottom = pTop + pbh;

      var scTxt = n1(r.score) + '만';
      var sRes = listFit(g, scTxt, COLW, 26, 12, '700', MONO);
      var ySc = pBottom + 14 + Math.round(sRes.s * 0.8);
      g.fillStyle = GOLD; g.textAlign = 'right'; g.font = '700 ' + sRes.s + 'px ' + MONO;
      g.fillText(sRes.t, PAD + COLW, ySc);
      g.textAlign = 'left';

      if (isParty) {
        var m1 = (r.best && r.best.boss) ? ('최고 ' + r.best.boss) : '';
        var m2 = 'v' + ((r.best && r.best.ver) || r.ver || '') + (r.bosscnt > 1 ? ' · 보스 ' + r.bosscnt + '곳' : '');
        if (m1) {
          var r1 = listFit(g, m1, COLW, 13, 10, '500', FONT);
          g.fillStyle = FAINT; g.font = '500 ' + r1.s + 'px ' + FONT;
          g.fillText(r1.t, PAD, ySc + 22);
        }
        var r2 = listFit(g, m2, COLW, 13, 10, '500', FONT);
        g.fillStyle = FAINT; g.font = '500 ' + r2.s + 'px ' + FONT;
        g.fillText(r2.t, PAD, ySc + 22 + (m1 ? 17 : 0));
      } else {
        var meta = 'v' + (r.ver || '') + (r.mode ? ' · ' + r.mode : '');
        var mRes = listFit(g, meta, COLW, 13, 10, '500', FONT);
        g.fillStyle = FAINT; g.font = '500 ' + mRes.s + 'px ' + FONT;
        g.fillText(mRes.t, PAD, ySc + 22);
      }

      /* 오른쪽 — 큰 초상화 4칸(고정 폭) + 각 초상화 아래 이름 1줄 */
      for (var k = 0; k < 4; k++) {
        var nm = r.names[k] || '';
        var x = RX + k * (MS + MGAP);
        if (nm) {
          var miss = !!(r.missIdx && r.missIdx.indexOf(k) >= 0);
          listTile(g, imgs, nm, x, fy, MS, K, r.stages[k], miss);
          var nRes = listFit(g, dispName(nm), MS - 4, NAMEFS, 11, '600', FONT);
          g.textAlign = 'center';
          g.fillStyle = miss ? DIM : TX;
          g.font = '600 ' + nRes.s + 'px ' + FONT;
          g.fillText(nRes.t, x + MS / 2, fy + MS + NAMEOFF);
          g.textAlign = 'left';
        } else {
          K.rr(g, x, fy, MS, MS, 4); g.fillStyle = '#141a24'; g.fill();   /* 4칸 고정 */
        }
      }
      if (i + 1 < sl.length) {
        g.strokeStyle = 'rgba(206,176,118,.10)'; g.lineWidth = 1;
        g.beginPath(); g.moveTo(PAD, y0 + RH); g.lineTo(W - PAD, y0 + RH); g.stroke();
      }
    });

    g.strokeStyle = LINE2; g.lineWidth = 1;
    g.beginPath(); g.moveTo(PAD, H - 50); g.lineTo(W - PAD, H - 50); g.stroke();
    var lab = pages > 1 ? (' · ' + (page + 1) + '/' + pages) : '';
    g.fillStyle = FAINT; g.font = '400 18px ' + MONO;
    g.fillText('Reverse : 1999 · DPR Archive · ' + K.date() + lab, PAD, H - 22);
    g.textAlign = 'right'; g.font = '400 17px ' + FONT;
    g.fillText('점수 단위 만(10,000) · 한 장 최대 12줄', W - PAD, H - 22); g.textAlign = 'left';
    return c;
  }

  /* ── 사진 저장: 버전별 명함 랭킹 (다크 랭킹 템플릿 · 4칸 고정 · 최대 12줄) ── */
  function rkPhotoCanvas(page) {
    var K = kit(); if (!K) return null;
    var s = rkState(); if (!s) return null;
    var list = rkList(); if (!list.length) return null;
    var counts = split12(list.length), pages = counts.length;
    K.setPages(pages);
    page = Math.min(Math.max(0, page | 0), pages - 1);
    var start = 0; for (var p = 0; p < page; p++) start += counts[p];
    var sl = list.slice(start, start + counts[page]);
    var sel = [0, 1, 2].filter(function (i) { return ST.rsel[i]; });
    var W = 1000, PAD = 34, GRPH = 120, HEAD = PAD + GRPH + 32, FOOT = 72, RH = 66;
    var H = HEAD + sl.length * RH + FOOT;
    var PC = K.canvas(W, H), c = PC.c, g = PC.g; if (!g) return null;
    var BG = '#0c0f14', GOLD = '#e9cd93', GOLDD = '#c9a86c', TX = '#e9e3d6', DIM = '#a1988a', FAINT = '#6d685e';
    var TEAL = '#5fd0c0';
    var imgs = {}; try { var II = K.imgs(); for (var si in II) if (Object.prototype.hasOwnProperty.call(II, si)) imgs[si] = (II[si].ready && II[si].safe !== false) ? II[si].img : null; } catch (e) {}
    g.fillStyle = BG; g.fillRect(0, 0, W, H);
    if (g.createLinearGradient) { var gr = g.createLinearGradient(0, 0, 0, 460); gr.addColorStop(0, 'rgba(90,110,150,.20)'); gr.addColorStop(1, 'rgba(12,15,20,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, 460); }
    g.textAlign = 'left'; g.textBaseline = 'alphabetic';

    /* 헤더 우: 1번방/2번방/3번방 — [텍스트 오른쪽 정렬 + 아이콘] 한 묶음씩 오른쪽에 붙여 1:1 정렬 (참조 템플릿) */
    var tw = 104, gap = 22, ihg = GRPH, items = [], total = 0;
    for (var b0 = 0; b0 < 3; b0++) {
      var bn0 = s.bosses[b0] || '';
      var isrc = bossImgVer(ST.rver, bn0), bim = isrc ? K.bossGet(isrc) : null;
      var iw = Math.round(ihg * ((bim && bim.width && bim.height) ? (bim.width / bim.height) : 0.8));
      items.push({ no: b0 + 1, name: bn0, on: !!ST.rsel[b0], im: (bim && bim.width) ? bim : null, iw: iw });
      total += tw + 8 + iw;
    }
    total += gap * (items.length - 1);
    var gx = W - PAD - total;
    for (var it = 0; it < items.length; it++) {
      var o = items[it];
      g.textAlign = 'right';
      g.fillStyle = o.on ? GOLD : FAINT; g.font = '700 16px ' + FONT;
      g.fillText(o.no + '번방', gx + tw, PAD + 16);
      g.fillStyle = o.on ? TX : FAINT; g.font = '500 15px ' + FONT;
      g.fillText(fitText(g, o.name, tw, 15, '500'), gx + tw, PAD + 40);
      g.textAlign = 'left';
      var ix = gx + tw + 8;
      if (o.im) {
        g.save(); if (g.globalAlpha !== undefined) g.globalAlpha = o.on ? 1 : 0.35;
        try { g.drawImage(o.im, ix, PAD, o.iw, ihg); } catch (e) {}
        g.restore();
      } else {
        K.rr(g, ix, PAD, o.iw, ihg, 6); g.fillStyle = 'rgba(255,255,255,.05)'; g.fill();
      }
      gx += tw + 8 + o.iw + gap;
    }

    /* 헤더 좌: 리버스1999 / 레이드 자동 / 4.0버전 합산 */
    g.textAlign = 'left';
    g.fillStyle = GOLD; g.font = '700 34px ' + FONT; g.fillText('리버스1999', PAD, PAD + 36);
    g.fillStyle = TEAL; g.font = '700 20px ' + FONT; g.fillText('레이드 ' + s.mode, PAD, PAD + 70);
    var selLab = sel.length === 3 ? (ST.rver + '버전 합산') : (sel.length === 1 ? ((sel[0] + 1) + '번방 ' + s.bosses[sel[0]]) : (ST.rver + '버전 ' + (sel[0] + 1) + '·' + (sel[1] + 1) + '번방'));
    g.fillStyle = TEAL; g.font = '700 23px ' + FONT; g.fillText(selLab, PAD, PAD + 104);

    /* 구분선 */
    g.strokeStyle = 'rgba(206,176,118,.28)'; g.lineWidth = 1; g.beginPath(); g.moveTo(PAD, HEAD - 14); g.lineTo(W - PAD, HEAD - 14); g.stroke();
    g.fillStyle = GOLDD; g.fillRect(PAD, HEAD - 15, 64, 2);

    /* 행 */
    var maxTotal = list[0].total || 1;
    var FACEX = PAD, FACE = 46, FGAP = 3;                 /* 4칸 고정 — i*(FACE+FGAP), i=0..3 */
    var RKX = FACEX + 4 * FACE + 3 * FGAP + 18;
    var BARX = RKX + 118, BARW = W - PAD - BARX;
    var ROW0 = HEAD, ROWH = RH;
    var ROWEND = ROW0 + sl.length * ROWH;

    /* 세로 점선 (축 눈금 5개) */
    for (var t = 0; t <= 4; t++) {
      var gx2 = BARX + BARW * t / 4;
      g.strokeStyle = 'rgba(255,255,255,.10)'; g.lineWidth = 1;
      if (g.setLineDash) { try { g.setLineDash([2, 4]); } catch (e) {} }
      g.beginPath(); g.moveTo(gx2, ROW0); g.lineTo(gx2, ROWEND + 4); g.stroke();
      if (g.setLineDash) { try { g.setLineDash([]); } catch (e) {} }
      g.fillStyle = FAINT; g.font = '400 12px ' + MONO;
      g.textAlign = t === 0 ? 'left' : (t === 4 ? 'right' : 'center');
      g.fillText(n0(Math.round(maxTotal * t / 4)), gx2, ROWEND + 20);
    }
    g.textAlign = 'left';

    sl.forEach(function (x, i) {
      var y = ROW0 + i * ROWH;
      if (i % 2 === 1) { g.fillStyle = 'rgba(255,255,255,.025)'; g.fillRect(PAD, y, W - PAD * 2, ROWH); }
      /* 4칸 초상화 — 고정 좌표 + 광상(우상단)/계약(좌하단) 배지. r66g — 공통 아닌 칸은 그리지 않음(투명), 칸 자리·폭은 그대로 */
      for (var k = 0; k < 4; k++) {
        var nm = x.names[k] || '';
        if (!nm) continue;
        var fx = FACEX + k * (FACE + FGAP), fy = y + (ROWH - FACE) / 2;
        drawFace(g, imgs, nm, fx, fy, FACE, K.rr, roleCol(nm), 2);
        photoBadges(g, nm, fx, fy, FACE, x.party);
      }
      /* 순위 · 합계 점수 */
      g.textAlign = 'right';
      g.fillStyle = DIM; g.font = '500 12px ' + MONO; g.fillText(x.rk + '위', RKX + 84, y + ROWH / 2 - 10);
      g.fillStyle = GOLD; g.font = '700 21px ' + MONO; g.fillText(n1(x.total), RKX + 84, y + ROWH / 2 + 14);
      g.textAlign = 'left';
      /* 3색 누적 막대 — 선택 보스만 */
      var cx = BARX, bh = 20, by = y + (ROWH - bh) / 2;
      for (var h2 = 0; h2 < x.have.length; h2++) {
        var bi = x.have[h2], cc = x.m[bi], sc = Number(cc[3]) || 0;
        var w = Math.max(0, Math.min(BARW, sc / maxTotal * BARW));
        if (w <= 0) continue;
        g.fillStyle = BOSS3COL[bi]; g.fillRect(cx, by, w, bh);
        cx += w;
      }
    });

    /* 하단 축 라벨 */
    g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 1; g.beginPath(); g.moveTo(BARX, ROWEND + 4); g.lineTo(BARX + BARW, ROWEND + 4); g.stroke();

    /* 푸터 */
    var lab = pages > 1 ? (' · ' + (page + 1) + '/' + pages) : '';
    g.fillStyle = FAINT; g.font = '400 13px ' + MONO; g.fillText('Reverse : 1999 · DPR Archive · ' + K.date() + lab, PAD, H - 20);
    g.textAlign = 'right'; g.font = '400 13px ' + FONT;
    g.fillText('총점 = 보스별 합산(만) · 세로 점선 = 최대값의 1/4 간격', W - PAD, H - 20); g.textAlign = 'left';
    return c;
  }

  function runPhoto(kind) {
    var K = kit(); if (!K) return;
    var runner = function () {
      var make = (kind === 'rank') ? rkPhotoCanvas : listPhotoCanvas;
      /* 보스 아이콘(랭킹 템플릿)은 미리 불러온 뒤 그린다 */
      if (kind === 'rank') {
        var s = rkState(); if (!s) return;
        var need = [];
        for (var b = 0; b < 3; b++) { var src = bossImgVer(ST.rver, s.bosses[b] || ''); if (src) need.push({ img: src }); }
        if (need.length && K.bossReadyAll && !K.bossReadyAll(need)) { K.bossPreloadAll(need, function () { build(); }); return; }
      }
      build();
      function build() {
        var urls = K.buildPages(function (pg) { return make(pg); });
        if (!urls || !urls.length) { var n = $('own-photo-note'); if (n) n.textContent = '사진으로 담을 카드가 없습니다'; return; }
        var isParty = kind !== 'rank' && curTab() === 'n';
        var nm = kind === 'rank' ? ('리버스1999_버전별레이드랭킹_' + ST.rver + '_' + String(ST.rmode).replace(/\s+/g, '') + '_' + K.date() + '.png')
          : ('리버스1999_02_' + (isParty ? '파티별' : '보스별') + '_' + K.date() + '.png');
        var tt = kind === 'rank' ? ('리버스: 1999 · 버전별 레이드 랭킹 · ' + ST.rver + '버전 · ' + ST.rmode) : ('리버스: 1999 · 02 레이드 · ' + (isParty ? '파티별' : '보스별'));
        K.show(urls, nm, tt);
      }
    };
    if (K.whenReady) K.whenReady(runner); else runner();
  }

  /* ── 보스 선택 시트 ── */
  var SHT = null;
  function sheetEnsure() {
    if (SHT) return SHT;
    var d = document.createElement('div');
    d.className = 'r6vs'; d.id = 'r6v-sheet'; d.hidden = true;
    d.innerHTML = '<div class="r6vs-bd" data-sheetclose="1"></div><div class="r6vs-panel" role="dialog" aria-modal="true" aria-label="보스 선택"><div class="r6vs-head"><h3 id="r6v-sheet-t">보스 선택</h3><span class="n" id="r6v-sheet-n"></span><button type="button" data-sheetclose="1">닫기 ✕</button></div><div id="r6v-sheet-b"></div></div>';
    document.body.appendChild(d);
    d.addEventListener('click', function (e) {
      var t = e.target;
      if (t && t.closest && t.closest('[data-sheetclose]')) { sheetShow(false); return; }
      var it = t && t.closest ? t.closest('[data-sheetboss]') : null;
      if (it) {
        ST.boss = it.getAttribute('data-sheetboss'); lsSet('r6v_boss', ST.boss);
        sheetShow(false); renderBoss();
      }
    });
    SHT = d;
    return d;
  }
  function sheetShow(on) {
    var d = sheetEnsure();
    d.hidden = !on;
    try { var bb = $('r6v-bossbtn'); if (bb) bb.setAttribute('aria-expanded', on ? 'true' : 'false'); } catch (e) {}
  }
  /* r66e — 버전 섹션마다 그 판의 실제 편성 보스 전부: 같은 보스가 여러 판에 나와도 data-sheetboss 는 같은 보스 이름
     r66f (#57040) — 상시 로테이션 10종은 넣지 않고 정규 편성만 (v4.2 3 · v4.1 3 · v4.0 3 · v3.9 5) */
  /* ui1 (2026-12-31) — 02 보스별 보기 선택창: 버전별 레이드 랭킹 시트와 같은 1·2·3 나란히 배치 + 보스 이미지.
     · 각 버전 묶음 = [버전][1번방][2번방][3번방] 한 줄. 줄마다 버전 태그를 다시 붙이지 않는다(묶음 제목과 겹침 0).
     · 방 순서는 SSOT bosses() room(1·2·3번방) → 랭킹 보드 bosses 배열 순서를 정본으로 쓰고, 가나다순으로 정렬하지 않는다.
     · 3.9 공동보도(공동 1~3번방, 8인 협동)는 bossMeta 에서 이미 빠져 3.9 = 1·2·3번방 3보스다. */
  function bossRoomOrder(v) {
    var out = {}, k = 0;
    try {
      var list = (window.SSOT && SSOT.bosses) ? SSOT.bosses() : [];
      for (var i = 0; i < list.length; i++) {
        var b = list[i]; if (!b || b.v !== v || !b.ko) continue;
        if (b.joint || /공동/.test(String(b.room || ''))) continue;
        var m = /^(\d+)\s*번방/.exec(String(b.room || ''));
        if (m) out[b.ko] = Number(m[1]);
      }
    } catch (e) {}
    if (!Object.keys(out).length) {
      try { var rb = (RS && RS.bosses && RS.bosses[v]) || []; for (var j = 0; j < rb.length; j++) out[rb[j]] = j + 1; } catch (e2) {}
    }
    return out;
  }
  function openBossSheet() {
    var d = sheetEnsure(), bl = bossList(ST.p0 ? 'off' : 'on');
    var groups = {}, order = [];
    function add(v, x) {
      if (!v) return;
      var g = groups[v] || (groups[v] = { arr: [], seen: {} });
      if (g.seen[x.name]) return;
      g.seen[x.name] = 1;
      g.arr.push(x);
      if (order.indexOf(v) < 0) order.push(v);
    }
    bl.forEach(function (x) {
      var vs = bossVersAll(x.name);
      for (var i = 0; i < vs.length; i++) add(vs[i], x);
    });
    order.sort(function (a, b) {
      var na = verNum(a), nb = verNum(b);
      if (isNaN(na) || isNaN(nb)) return isNaN(na) ? (isNaN(nb) ? (a < b ? -1 : 1) : 1) : -1;
      return nb - na;
    });
    var h = '';
    order.forEach(function (v) {
      var arr = groups[v].arr, rm = bossRoomOrder(v);
      arr.sort(function (a, b) {
        var ra = rm[a.name] || 99, rb2 = rm[b.name] || 99;
        return (ra - rb2) || (b.n - a.n) || (a.name < b.name ? -1 : 1);
      });
      var rooms = arr.slice(0, 3);
      h += '<div class="r6vs-row" data-sheetver="' + esc(v) + '">'
        + '<span class="rkvs-v"><b>' + esc(v) + '</b><small>버전</small></span>'
        + '<span class="rkvs-rooms">';
      for (var i = 0; i < 3; i++) {
        var x = rooms[i];
        if (!x) { h += '<span class="rkvs-rm rkvs-none" aria-hidden="true"></span>'; continue; }
        var img = bossImgVer(v, x.name) || bossImgOf(x.name);
        var pressed = x.name === ST.boss;
        var nmHtml = esc(x.name).split(' ').map(function (w) { return '<span class="rkvs-w">' + w + '</span>'; }).join(' ');
        h += '<button type="button" class="rkvs-rm rkvs-boss s' + i + '" data-sheetboss="' + esc(x.name) + '" data-sheetver="' + esc(v) + '" aria-pressed="' + (pressed ? 'true' : 'false') + '" title="' + esc((i + 1) + '번방 · ' + x.name + ' · ' + x.n + '개 파티') + '">'
          + '<span class="rkvs-th' + (img ? '' : ' empty') + '"' + (img ? ' style="background-image:url(' + esc(img) + ')"' : '') + '></span>'
          + '<span class="rkvs-tx"><i class="rkvs-no"><span class="rkvs-dot" aria-hidden="true"></span>' + (i + 1) + '번방</i>'
          + '<span class="rkvs-nm' + (x.name.length >= 9 ? ' lg' : '') + '">' + nmHtml + '</span>'
          + '<span class="rkvs-cnt">' + x.n + '개 파티</span></span></button>';
      }
      h += '</span></div>';
    });
    $('r6v-sheet-t').textContent = '보스 선택';
    $('r6v-sheet-n').textContent = ' · ' + bl.length + '개 보스';
    $('r6v-sheet-b').innerHTML = h;
    sheetShow(true);
  }

  /* ── 버전 선택 시트 ── */
  var VSHT = null;
  function verSheetShow(on) {
    if (!VSHT) {
      var d = document.createElement('div');
      d.className = 'r6vs'; d.id = 'rk-versheet'; d.hidden = true;
      d.innerHTML = '<div class="r6vs-bd" data-vsclose="1"></div><div class="r6vs-panel" role="dialog" aria-modal="true" aria-label="버전 선택"><div class="r6vs-head"><h3>버전 선택</h3><span class="n" id="rk-vsheet-n"></span><button type="button" data-vsclose="1">닫기 ✕</button></div><div id="rk-vsheet-b"></div></div>';
      document.body.appendChild(d);
      d.addEventListener('click', function (e) {
        var t = e.target;
        if (t && t.closest && t.closest('[data-vsclose]')) { verSheetShow(false); return; }
        var it = t && t.closest ? t.closest('[data-rkver]') : null;
        if (it) {
          ST.rver = it.getAttribute('data-rkver'); ST.rsel = [true, true, true];   /* 버전 변경 → 3보스 합산으로 초기화 */
          lsSet('r6v_rver', ST.rver); verSheetShow(false); rkRender();
        }
      });
      VSHT = d;
    }
    if (on) {
      /* r71b (2026-12-28) — r70 그대로 원상 복구: 0.0버전 | 1번방 이미지+이름 | 2번방 | 3번방 (긴 이름은 줄바꿈/축소 · 이미지 없으면 빈 썸네일) */
      var vh = '';
      var _vs = r71Versions(ST.rmode);   /* r79f — 현재 탭(모드)에 자료 있는 버전만 표시 */
      _vs.forEach(function (v) {
        var _bd = r71Board(v, ST.rmode);
        var bs = (_bd && _bd.bosses) || (RS.bosses || {})[v] || [];
        vh += '<button type="button" class="r6vs-it rkvs" data-rkver="' + esc(v) + '" aria-pressed="' + (v === ST.rver ? 'true' : 'false') + '">'
          + '<span class="rkvs-v"><b>' + esc(v) + '</b><small>버전</small></span><span class="rkvs-rooms">';
        for (var i = 0; i < 3; i++) {
          var bn = bs[i] || '';
          if (!bn) { vh += '<span class="rkvs-rm rkvs-none" aria-hidden="true"></span>'; continue; }
          var img = bossImgVer(v, bn);
          /* 긴 이름은 띄어쓰기 자리에서만 줄바꿈(토막은 통째로 · 토막이 칸보다 넓으면 그 안에서 줄바꿈) */
          var bnHtml = esc(bn).split(' ').map(function (w) { return '<span class="rkvs-w">' + w + '</span>'; }).join(' ');
          vh += '<span class="rkvs-rm s' + i + '" data-rkroom="' + i + '" data-rkboss="' + esc(bn) + '" title="' + esc((i + 1) + '번방 · ' + bn) + '">'
            + '<span class="rkvs-th' + (img ? '' : ' empty') + '"' + (img ? ' style="background-image:url(' + esc(img) + ')"' : '') + '></span>'
            + '<span class="rkvs-tx"><i class="rkvs-no"><span class="rkvs-dot" aria-hidden="true"></span>' + (i + 1) + '번방</i>'
            + '<span class="rkvs-nm' + (bn.length >= 9 ? ' lg' : '') + '">' + bnHtml + '</span></span></span>';
        }
        vh += '</span></button>';
      });
      VSHT.querySelector('#rk-vsheet-b').innerHTML = vh;
      VSHT.querySelector('#rk-vsheet-n').textContent = ' · ' + _vs.length + '개 버전';
      VSHT.hidden = false;
    } else VSHT.hidden = true;
  }

  /* ── r72 영상 목록 팝업 (4칸 고정 그리드 · 1건이어도 목록 먼저) ── */
  var R72SH = null;
  function r72SheetEnsure() {
    if (R72SH) return R72SH;
    var d = document.createElement('div');
    d.id = 'r72sheet'; d.className = 'r64ovl'; d.hidden = true;
    d.innerHTML = '<div class="r64bd" data-r72close="1"></div>'
      + '<div class="r64sh" role="dialog" aria-modal="true" aria-labelledby="r72sh-t">'
      + '<div class="r64shh"><b id="r72sh-t"></b><button type="button" class="r64shx" data-r72close="1" aria-label="닫기">✕</button></div>'
      + '<div class="r64shl" id="r72sh-l"></div></div>';
    document.body.appendChild(d);
    d.addEventListener('click', function (e) {
      var t = e.target;
      if (t && t.closest && t.closest('[data-r72close]')) r72SheetClose();
    });
    R72SH = d;
    return d;
  }
  function r72SheetClose() {
    if (!R72SH) return;
    R72SH.hidden = true;
    try { document.documentElement.classList.remove('r64open'); } catch (e) {}
  }
  /* 긴 보스이름은 글자 크기를 줄여 한 줄에 맞춘다(최소 9px) */
  function r72FitBossNames(root) {
    try {
      var els = root.querySelectorAll('.r72bn');
      for (var i = 0; i < els.length; i++) {
        var el = els[i], fs = 11.5;
        el.style.fontSize = fs + 'px';
        while (el.scrollWidth > el.clientWidth + 0.5 && fs > 9) { fs -= 0.5; el.style.fontSize = fs + 'px'; }
      }
    } catch (e) {}
  }
  function r72OpenVids(pl, pk, boss, isParty) {
    var arr = r72VidList(pk, pl, boss, isParty);
    if (!arr.length) return;
    var d = r72SheetEnsure();
    var nm = r72Names(pk);
    d.querySelector('#r72sh-t').textContent = (pl === 'youtube' ? '유튜브 영상' : '비리비리 영상') + ' · ' + nm.join(' · ');
    var h = '';
    for (var i = 0; i < arr.length; i++) {
      var r = arr[i], bi = '';
      try { bi = bossImgVer(r.v, r.b) || bossImgOf(r.b); } catch (e) { bi = ''; }
      h += '<a class="r72vrow" href="' + esc(r.u) + '" target="_blank" rel="noopener noreferrer">'
        + '<span class="c1">' + esc((r.sv || '') + ' ' + (r.v || '')) + '</span>'
        + '<span class="c2">' + (bi ? '<i style="background-image:url(' + esc(bi) + ')" aria-hidden="true"></i>' : '') + '<span class="r72bn">' + esc(r.b || '') + '</span></span>'
        + '<span class="c3">' + esc(r72ScoreTxt(r.s)) + '</span>'
        + '<span class="c4">' + esc(r.pr || '') + '</span></a>';
    }
    d.querySelector('#r72sh-l').innerHTML = h;
    d.hidden = false;
    try { document.documentElement.classList.add('r64open'); } catch (e2) {}
    r72FitBossNames(d);
  }

  /* ── r72 사진 + 딜 비중 통합 라이트박스 ──
     우선순위: 딜 비중 있는 표본(최신 버전→최고점) → 일반 표본 raid_record(호스팅 시) → 레이드 랭킹 근거 사진(disp → orig 1회 폴백).
     이미지가 없거나 로드 실패하면 이미지 영역을 숨긴다(깨진 img 0). 딜 비중은 DSKit 값(없으면 숨김). */
  var R72PLB = null;
  function r72PlbEnsure() {
    if (R72PLB) return R72PLB;
    var d = document.createElement('div');
    d.className = 'r72plb'; d.id = 'r72plb'; d.hidden = true;
    d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', '사진 · 딜 비중');
    d.innerHTML = '<div class="r72plb-box"><div class="r72plb-head"><b id="r72plb-t"></b><button type="button" class="r72plb-x" aria-label="닫기">닫기 ✕</button></div>'
      + '<div class="r72plb-body"><img class="r72plb-img" id="r72plb-img" alt="" hidden>'
      + '<div class="r72plb-ds" id="r72plb-ds" hidden><ol class="r72dslist" id="r72plb-list"></ol></div>'
      + '<div class="r72plb-cap" id="r72plb-cap"></div></div></div>';
    document.body.appendChild(d);
    d.addEventListener('click', function (e) {
      if (e.target === d || (e.target.closest && e.target.closest('.r72plb-x'))) r72PlbClose();
    });
    document.addEventListener('keydown', function (e) {
      if (!R72PLB || R72PLB.hidden) return;
      if (e.key === 'Escape') r72PlbClose();
    });
    R72PLB = d;
    return d;
  }
  function r72PlbClose() {
    if (!R72PLB) return;
    R72PLB.hidden = true;
    try { document.documentElement.classList.remove('r64open'); } catch (e) {}
    try { var img = R72PLB.querySelector('#r72plb-img'); if (img) { img.onload = null; img.onerror = null; img.removeAttribute('src'); img.hidden = true; } } catch (e2) {}
  }
  /* r78 (#66438) — 딜 비중 막대 목록 HTML (r72OpenPhoto·r72OpenBestPhoto 공용 · 완전히 같은 양식) */
  function r72DsLiHtml(items) {
    var lh = '';
    for (var i = 0; i < items.length; i++) {
      var it = items[i], p = it.p;
      var w = (p == null) ? 0 : Math.max(0, Math.min(100, Number(p) || 0));
      var pt = (p == null) ? '—' : (Math.round(Number(p) * 10) / 10).toLocaleString('ko-KR') + '%';
      lh += '<li><span class="r72dsno">' + (it.i >= 0 ? (it.i + 1) + '번' : '—') + '</span>'
        + '<span class="r72dsn" title="' + esc(it.n) + '">' + esc(dispName(it.n)) + '</span>'
        + '<span class="r72dsb" aria-hidden="true"><i style="width:' + w.toFixed(1) + '%"></i></span>'
        + '<b class="r72dsp' + (p == null ? ' none' : '') + '">' + pt + '</b></li>';
    }
    return lh;
  }
  /* r74 — 최고점 증거사진 라이트박스 (그 점수 표본의 raid_record_disp 실사진)
     r78 (#66438) — 최고점 표본(data-r72sid)에 딜 비중 데이터(r72DsList에서 sid 일치)가 있으면
       r72OpenPhoto와 완전히 같은 양식(#r72plb-ds / #r72plb-list)으로 딜 비중을 함께 표시. 없으면 기존처럼 숨김. */
  function r72OpenBestPhoto(el) {
    if (!el) return;
    var src = el.getAttribute('data-r72im') || '', fb = el.getAttribute('data-r72fb') || '';
    if (!src) return;
    var d = r72PlbEnsure();
    var nm = r72Names(el.getAttribute('data-r72pk'));
    d.querySelector('#r72plb-t').textContent = '최고점 사진 · ' + nm.join(' · ');
    var img = d.querySelector('#r72plb-img');
    try { img.onload = null; img.onerror = null; } catch (e) {}
    img.removeAttribute('src'); img.hidden = true; img.removeAttribute('data-fb');
    img.onload = function () { try { img.hidden = false; } catch (e) {} };
    img.onerror = function () {
      try {
        if (fb && img.getAttribute('data-fb') !== '1') { img.setAttribute('data-fb', '1'); img.src = fb; return; }
        img.hidden = true;
      } catch (e) {}
    };
    img.alt = '최고점 증거사진 — ' + nm.join(' · ');
    img.src = src;
    var dsBox = d.querySelector('#r72plb-ds'), ol = d.querySelector('#r72plb-list');
    ol.innerHTML = ''; dsBox.hidden = true;
    var ver = el.getAttribute('data-r72ver') || '', sid = el.getAttribute('data-r72sid') || '';
    var sc = Number(el.getAttribute('data-r72sc'));
    /* r78 (#66438) — 최고점 표본과 같은 sid의 딜 비중 데이터가 있으면 r72OpenPhoto와 같은 양식으로 함께 표시 */
    var dsCap = '';
    if (sid) {
      var pkB = el.getAttribute('data-r72pk') || '';
      var isPartyB = curTab() === 'n' || !!(el.closest && (el.closest('#own-parties') || el.closest('#panel-x')));
      var dsl = r72DsList(pkB, el.getAttribute('data-r72boss') || null, isPartyB);
      var dsHit = null;
      for (var di = 0; di < dsl.length; di++) { if (dsl[di].sid === sid) { dsHit = dsl[di]; break; } }
      if (dsHit) {
        var dkB = dsGet(dsHit.sid);
        var itemsB = dkB ? shareItems(nm, { d: dkB }) : [];
        if (itemsB.length) {
          ol.innerHTML = r72DsLiHtml(itemsB); dsBox.hidden = false;
          dsCap = '딜 비중 · ' + esc(dsHit.v) + ' · ' + esc(dsHit.sv || '') + ' · ' + esc(r72ScoreTxt(dsHit.s));
        }
      }
    }
    /* r79b — 캡션에서 sid·버전 표기를 빼고 점수만(방문자용) · 검증용 sid 는 data 속성 */
    var cap = '';
    if (isFinite(sc)) cap = r72ScoreTxt(sc);
    if (sid) d.setAttribute('data-r72sid', sid);
    /* ui1 — 랭킹 반영 행: 근거 사진 캡션에 원본(출처) 영상 링크 유지 */
    var uurl = el.getAttribute('data-r72url') || '';
    var linkHtml = uurl ? '<a href="' + esc(uurl) + '" target="_blank" rel="noopener noreferrer">랭킹 원본 영상 ↗</a>' : '';
    var capHtml = (cap ? esc(cap) : '') + (dsCap ? '<br>' + dsCap : '') + (linkHtml ? '<br>' + linkHtml : '');
    if (capHtml) d.querySelector('#r72plb-cap').innerHTML = capHtml;
    else d.querySelector('#r72plb-cap').textContent = '';
    d.hidden = false;
    try { document.documentElement.classList.add('r64open'); } catch (e2) {}
  }
  function r72OpenPhoto(pk, boss, isParty) {
    var info = r72PhotoInfo(pk, boss, isParty);
    var ds = info.ds[0] || null, rk = info.rk[0] || null;
    if (!ds && !rk) return;
    var d = r72PlbEnsure();
    var nm = r72Names(pk);
    d.querySelector('#r72plb-t').textContent = '사진 · ' + nm.join(' · ');
    /* 사진: 딜 비중 표본의 raid_record 이미지(호스팅 시) → 일반 표본 → 레이드 랭킹 근거 사진 */
    var img = d.querySelector('#r72plb-img');
    try { img.onload = null; img.onerror = null; } catch (e) {}
    img.removeAttribute('src'); img.hidden = true; img.removeAttribute('data-fb');
    var src = '', fb = '';
    if (ds && ds.im) src = String(ds.im);
    else if (rk) { src = EV_DIR_DISP + 's' + rk.sh + '.webp'; }
    if (src) {
      img.onload = function () { try { img.hidden = false; } catch (e) {} };
      img.onerror = function () {
        try {
          if (fb && img.getAttribute('data-fb') !== '1') { img.setAttribute('data-fb', '1'); img.src = fb; return; }
          img.hidden = true;
        } catch (e) {}
      };
      img.alt = (rk ? '레이드 랭킹 근거' : '근거') + ' — ' + nm.join(' · ');
      img.src = src;
    }
    /* 딜 비중: 딜 비중 표본(최신 버전→최고점)의 전투 통계 비중을 카드 1·2·3·4번 순서로 */
    var dsBox = d.querySelector('#r72plb-ds'), ol = d.querySelector('#r72plb-list');
    var dk = ds ? dsGet(ds.sid) : null;
    var items = dk ? shareItems(nm, { d: dk }) : [];
    if (items.length) { ol.innerHTML = r72DsLiHtml(items); dsBox.hidden = false; }
    else { ol.innerHTML = ''; dsBox.hidden = true; }
    /* 캡션: 사진 출처 · 딜 비중 표본 */
    var caps = [];
    if (rk) caps.push('레이드 랭킹 근거 · ' + esc(rk.v) + ' · ' + esc(rk.b) + ' · ' + rk.r + '위 · ' + esc(r72ScoreTxt(rk.s)));
    if (ds) caps.push('딜 비중 · ' + esc(ds.v) + ' · ' + esc(ds.sv || '') + ' · ' + esc(r72ScoreTxt(ds.s)));
    d.querySelector('#r72plb-cap').innerHTML = caps.join('<br>');
    d.hidden = false;
    try { document.documentElement.classList.add('r64open'); } catch (e2) {}
  }
  /* r72 — 02 파티별 기준 버전 드롭다운 옵션(실제 데이터 전 버전 동적 · 기본 3.2 · 전체는 '') */
  function r72FillVer() {
    var sel = $('r6v-vmin'); if (!sel) return;
    var M = r72M(), vs = (M && M.versions) || [];
    var h = '<option value="">전체</option>';
    for (var i = 0; i < vs.length; i++) h += '<option value="' + esc(vs[i]) + '">' + esc(vs[i]) + ' 이후</option>';
    sel.innerHTML = h;
    var cur = ST.vmin || '';
    if (cur && vs.indexOf(cur) < 0) { cur = vs.indexOf('3.2') >= 0 ? '3.2' : ''; ST.vmin = cur; }
    sel.value = cur;
    sel.setAttribute('aria-pressed', cur ? 'true' : 'false');
  }

  /* ── 이벤트 ── */
  /* r69 — 토글·필터 버튼은 정적 DOM(9개·4개)이라 한 번만 찾아 두고 다시 쓴다(문서 전체 재탐색 제거). */
  var _TG = null;
  function syncToggles() {
    var ct = curTab();
    if (!_TG) _TG = { t: document.querySelectorAll('.r6vt'), own: document.querySelectorAll('[data-r6f="own"]'), p0: document.querySelectorAll('[data-r6f="p0"]'), grp: document.querySelectorAll('[data-r6f="grp"]') };
    var ts = _TG.t;
    for (var i = 0; i < ts.length; i++) {
      var on = ts[i].getAttribute('data-r6v') === ct;
      ts[i].setAttribute('aria-selected', on ? 'true' : 'false');
      ts[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    var ows = _TG.own; for (var j = 0; j < ows.length; j++) ows[j].setAttribute('aria-pressed', ST.own ? 'true' : 'false');
    var p0s = _TG.p0; for (var k = 0; k < p0s.length; k++) p0s[k].setAttribute('aria-pressed', ST.p0 ? 'true' : 'false');
    var grps = _TG.grp; for (var g2 = 0; g2 < grps.length; g2++) grps[g2].setAttribute('aria-pressed', ST.grp ? 'true' : 'false');
  }
  function renderCurrent() {
    var ct = curTab();
    syncToggles();
    if (ct === 'r') renderBoss();
    else if (ct === 'n') renderParty();
    else if (ct === 'rk') rkRender();
  }

  function bind() {
    document.addEventListener('click', function (e) {
      var t = e.target; if (!t || !t.closest) return;
      var tg = t.closest('.r6vt');
      if (tg) { var id = tg.getAttribute('data-r6v'); if (id && window.__setTab) window.__setTab(id); return; }
      var fb = t.closest('[data-r6f]');
      if (fb) {
        var f = fb.getAttribute('data-r6f');
        if (f === 'own') { ST.own = !ST.own; lsSet('r6v_own', ST.own ? '1' : '0'); }
        else if (f === 'p0') { ST.p0 = !ST.p0; lsSet('r6v_p0', ST.p0 ? '1' : '0'); }
        else if (f === 'grp') { ST.grp = !ST.grp; lsSet('r6v_grp', ST.grp ? '1' : '0'); }
        syncToggles(); renderCurrent(); return;
      }
      var ph = t.closest('[data-r6photo]');
      if (ph) { runPhoto(ph.getAttribute('data-r6photo')); return; }
      /* r72 — 우상단 3칸 슬롯: 영상은 1건이어도 목록 팝업 먼저 · 사진은 사진+딜 비중 라이트박스 */
      var vb72 = t.closest('[data-r72vids]');
      if (vb72) {
        r72OpenVids(vb72.getAttribute('data-r72vids'), vb72.getAttribute('data-r72pk'), vb72.getAttribute('data-r72boss'), curTab() === 'n' || !!vb72.closest('#own-parties') || !!vb72.closest('#panel-x'));
        return;
      }
      var bb72 = t.closest('[data-r72best]');
      if (bb72) { r79OpenBest(bb72); return; }
      var pb72 = t.closest('[data-r72photo2]');
      if (pb72) {
        r79OpenPhotoList(pb72.getAttribute('data-r72pk'), pb72.getAttribute('data-r72boss'), curTab() === 'n' || !!pb72.closest('#own-parties') || !!pb72.closest('#panel-x'), r79UseF(pb72));
        return;
      }
      var bb = t.closest('#r6v-bossbtn');
      if (bb) { if (curTab() === 'r') openBossSheet(); return; }
      var vb = t.closest('#rk-verbtn');
      if (vb) { verSheetShow(true); return; }
      var mk = t.closest('#panel-rk [data-rkm]');
      if (mk) {
        var mv = mk.getAttribute('data-rkm') || '명함 자동'; ST.rmode = R71_RK_MODES.indexOf(mv) >= 0 ? mv : '명함 자동'; lsSet('r6v_rmode', ST.rmode);
        var rkav = r71Versions(ST.rmode);   /* r79f — 탭 전환 시 현재 버전이 없으면 그 탭의 최신 가용 버전으로 자동 이동 */
        if (rkav.length && rkav.indexOf(ST.rver) < 0) { ST.rver = rkav[0]; lsSet('r6v_rver', ST.rver); ST.rsel = [true, true, true]; }
        rkRender(); return;
      }
      var bkb = t.closest('#rk-boss3 [data-rkb]');
      if (bkb) {
        var i = Number(bkb.getAttribute('data-rkb')) || 0;
        var s = ST.rsel.slice(), cnt = s.filter(Boolean).length;
        if (cnt === 3) { s = [false, false, false]; s[i] = true; }
        else if (cnt === 1) { if (s[i]) s = [true, true, true]; else s[i] = true; }
        else if (cnt === 2) { s[i] = !s[i]; }
        ST.rsel = s; rkRender(); return;
      }
      var seg = t.closest('[data-rkshot]');
      if (seg) { lbShow(seg.getAttribute('data-rkshot'), Number(seg.getAttribute('data-rkboss')) || 0); return; }
      var acit = t.closest('#r6v-pac .r6vacit'); if (acit) { var anm = acit.getAttribute('data-nm'); if (anm) pickAddName(anm); return; }
      if (t.closest('#r6v-padd')) { pickExactAdd(); return; }
      if (t.closest('#r6v-pclr')) { ST.psel = ['', '', '', '']; syncPickSel(); hidePickAC(); renderParty(); return; }
      var pchip = t.closest('#r6v-pchips [data-pchip]');
      if (pchip) { var pci = Number(pchip.getAttribute('data-pchip')); if (pci >= 0 && pci < 4) ST.psel[pci] = ''; syncPickSel(); hidePickAC(); renderParty(); return; }
    });
    document.addEventListener('change', function (e) {
      var t = e.target;
      if (t && t.id === 'r6v-vmin') {
        ST.vmin = t.value || ''; lsSet('r6v_vmin', ST.vmin);
        t.setAttribute('aria-pressed', ST.vmin ? 'true' : 'false');
        if (curTab() === 'n') renderParty();
        return;
      }
      if (t && t.getAttribute && t.getAttribute('data-pslot') != null) {
        ST.psel[Number(t.getAttribute('data-pslot'))] = t.value || '';
        renderParty();
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && R72SH && !R72SH.hidden) r72SheetClose();
    });
    var _qT = 0, _pqT = 0;
    document.addEventListener('input', function (e) {
      var t = e.target;
      if (!t || !t.id) return;
      if (t.id === 'r6v-q') {
        ST.q = t.value || '';
        if (curTab() === 'r') {
          /* r69 — 입력값(ST.q)은 즉시 반영하고 목록 재렌더만 디바운스(자동완성은 즉시). */
          clearTimeout(_qT); _qT = setTimeout(function () { if (curTab() === 'r') renderBoss(); }, R69_DEB);
        }
      } else if (t.id === 'r6v-pq') {
        ST.pq = t.value || '';
        if (curTab() === 'n') {
          renderPickAC();                 /* 자동완성 드롭다운은 즉시 반응 */
          clearTimeout(_pqT); _pqT = setTimeout(function () { if (curTab() === 'n') renderParty(); }, R69_DEB);
        }
      }
    });
  }

  /* ── 부트 ── */
  /* r69 — 02 자료가 처음 쓰이기 전에 쉬는 시간에 준비해 둔다: #sampleData 색인(s6) · merged 풀 · 파티원 select · 파티별 기본 목록. */
  var _pw = 0;
  function r69Idle(fn) {
    if (window.requestIdleCallback) { try { window.requestIdleCallback(fn, { timeout: 2500 }); return; } catch (e) {} }
    setTimeout(fn, 600);
  }
  function r69Prewarm() {
    if (_pw) return; _pw = 1;
    r69Idle(function () {
      try { s6(); } catch (e) {}
      try { merged('on'); merged('off'); } catch (e2) {}
      r69Idle(function () {
        try { fillPick(); } catch (e3) {}
        try { partyRows(); } catch (e4) {}
      });
    });
  }
  function init() {
    bind();
    syncToggles();
    r72FillVer();
    r69Prewarm();
    /* r67 (2026-12-27 성능 A-1): 지연 로드 후에는 setTab 콜백이 __tabHook → renderCurrent 로 그린다(중복 렌더 방지).
       지연 로더가 없는 환경(직접 로드)에서는 종전처럼 현 탭을 그린다. */
    if (window.__lazyTab) return;
    if (curTab() === 'r') renderBoss();
    else if (curTab() === 'n') renderParty();
    else if (curTab() === 'rk') rkRender();
  }
  window.__tabHook = function (id) {
    var t = id || curTab();
    /* r69 — 02 그룹(r·n·rk)을 떠나면 큰 목록 DOM 을 비운다. 돌아오면 같은 상태로 첫 36행부터 다시 그린다. */
    if (t !== 'r' && t !== 'n' && t !== 'rk') { clearAll02(); return; }
    renderCurrent();
  };
  /* r69 — setTab 이 새 탭을 그리기 전에(초기 단계) 호출하는 떠나는-탭 훅. 02 그룹을 떠날 때만 비운다. */
  try { (window.__tabLeave = window.__tabLeave || []).push(function (prev, next) { if (next !== 'r' && next !== 'n' && next !== 'rk') { r69SaveScroll(prev); clearAll02(); } }); } catch (e) {}
  /* r69 — 화면 폭이 표↔카드 전환점(640px)을 넘나들면 현재 보이는 쪽을 다시 그린다. */
  try {
    if (window.matchMedia) {
      var _mqN = window.matchMedia(R69_MQ), _mqWas = _mqN.matches;
      var _mqH = function () {
        if (_mqN.matches === _mqWas) return;
        _mqWas = _mqN.matches;
        var t = curTab();
        if (t === 'r' || t === 'n' || t === 'rk') { try { renderCurrent(); } catch (e) {} }
      };
      if (_mqN.addEventListener) _mqN.addEventListener('change', _mqH);
      else if (_mqN.addListener) _mqN.addListener(_mqH);
    }
  } catch (e) {}

  /* ══════════ r79 (2026-12-30) — 사진 목록(내부 순번 1·2·3…) · 라벨 통일 · 팝업 2종 ══════════
     · 데이터: data/inline/r79_photo.js (window.R79PHOTO) — 파티별 valid06 표본 목록, q=파티 내부 순번.
       정렬은 데이터에 미리 매긴 q 오름차순만(화면에서 다시 계산하지 않음) · 필터 → 남은 것 q 오름차순.
     · 사진 버튼 → 항상 사진 목록 먼저(근거 1개여도) · 최고점 버튼 → 필터 후 맨 위(q 최소) 표본의 팝업 바로.
     · 목록 한 줄 고정칸 7칸(r79c, r79d): [서버 버전][보스 아이콘+이름][점수][명함/풀형상][자동/수동][딜 비중 칸 배지] — 영상 목록 앞 4칸과 같은 모양 · 클리어 시간/광상 표기 없음 · r79d 배지: 레이드 랭킹(ro=O) → [랭킹] 우선 · 레이드 레코드(ro=R)+딜 비중 → [딜 비중] · 그 외 빈칸
       값이 없으면 그 칸만 빈 채로 둔다(글자 없이 투명 — "—"·"모름" 금지). 세로 구분선·표 테두리 없음.
     · 팝업 2종: ① 딜 비중 없음 = 그 표본의 사진·라벨만 ② 딜 비중 있음 = 그 표본의 사진·라벨 + 딜 비중.
       사진과 딜 비중은 항상 같은 표본(sid) 것 — 다른 표본이 섞이지 않는다. */
  function r79M() { try { return window.R79PHOTO || null; } catch (e) { return null; } }
  function r79Records(pk, boss, isParty, useF) {
    var M = r79M(); if (!M || !M.keys) return [];
    var arr = M.keys[String(pk || '')] || [];
    var bneed = (!isParty && boss != null && boss !== '') ? String(boss) : null;
    var f = (useF !== false);          /* 04(비고·MMR)는 필터 없음 = 01·02 의 기준 버전·명함 필터를 적용하지 않는다 */
    var out = [];
    for (var i = 0; i < arr.length; i++) {
      var r = arr[i];
      if (bneed !== null && r.b !== bneed) continue;
      if (f && isParty && !keepVerMin(r.v, ST.vmin)) continue;
      if (f && ST.p0 && r.p0 !== 1) continue;          /* 명함만 ON → 명함(P0) 확인 표본만 */
      out.push(r);
    }
    out.sort(function (a, b) { return (a.q - b.q); });
    return out;
  }
  function r79UseF(el) { try { if (curTab() === 'x') return false; return !(el && el.closest && el.closest('#panel-x')); } catch (e) { return true; } }
  function r79FindRec(pk, sid) {
    var M = r79M(); if (!M || !M.keys) return null;
    var arr = M.keys[String(pk || '')] || [];
    for (var i = 0; i < arr.length; i++) if (arr[i].id === sid) return arr[i];
    return null;
  }
  /* r79c (2026-12-30) — 사진 목록 줄 = 영상 목록(r72vrow) 앞 4칸과 같은 모양(서버 버전 · 보스 아이콘 · 보스 이름 · 점수)
     + 사진 전용 3칸(명함/풀형상 · 자동/수동 · 딜 비중 뱃지). 클리어 시간·광상 표기는 화면에 내지 않는다
     (데이터 ct·eu 는 R79PHOTO 에만 유지 — 정렬 5순위는 빌드 시 반영 · 검증기 대조용). */
  function r79Badge(r) {
    /* r79f (2026-12-30) — [랭킹] 배지는 ranking_specimens 통합 카드(RK-*)에만 부착.
       기존 원장 표본(ro=O 레코드 포함)은 딜 비중 보유(ds=1)만 [딜 비중], 그 외 빈칸(투명) — r79d의 ro=O 전건 [랭킹] 오부착 해소. */
    if (!r) return '';
    if (String(r.id || '').indexOf('RK-') === 0) return '랭킹';
    return (r.ds === 1) ? '딜 비중' : '';
  }
  function r79BadgeHtml(r) {
    var t = r79Badge(r); if (!t) return '';
    return '<i class="r79dsb' + (String(r.id || '').indexOf('RK-') === 0 ? ' rk' : '') + '">' + esc(t) + '</i>';
  }
  /* r79e (2026-12-30) — 사진 목록·팝업 점수 표기: 항상 소수점 첫째 자리까지(표기만 · 값·정렬·MMR 무수정) */
  function r79ScoreTxt(s) {
    var n = Number(s); if (!isFinite(n)) return '—';
    return (Math.round(n * 10) / 10).toLocaleString('ko-KR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '만';
  }
  function r79Cols(r) {
    return [
      /* r79e — 서버 빈칸(원장 sv='')은 화면에서만 '중섭'으로 표시(제미나이 총괄 R1 확정 · 원장 값 무수정) */
      (r.sv || '중섭') + ' ' + (r.v || ''),
      r.b || '',
      r79ScoreTxt(r.s),
      r.fm || '',
      r.md || '',
      r79Badge(r)
    ];
  }
  function r79ColHtml(cols, r) {
    var h = '';
    for (var i = 0; i < 6; i++) {
      if (i === 5) h += '<span class="c6">' + r79BadgeHtml(r) + '</span>';
      else h += '<span class="c' + (i + 1) + '">' + esc(cols[i]) + '</span>';
    }
    return h;
  }
  function r79BossIcon(r) {
    try { return bossImgVer(r.v, r.b) || bossImgOf(r.b) || ''; } catch (e) { return ''; }
  }
  function r79RowHtml(r, pk) {
    var bi = r79BossIcon(r), c = r79Cols(r);
    return '<button type="button" class="r79row" data-r79sid="' + esc(r.id) + '" data-r79pk="' + esc(pk) + '" data-r79ro="' + esc(r.ro || '') + '">'
      + '<span class="c1">' + esc(c[0]) + '</span>'
      + '<span class="c2">' + (bi ? '<i style="background-image:url(' + esc(bi) + ')" aria-hidden="true"></i>' : '') + '<span class="r79bn">' + esc(c[1]) + '</span></span>'
      + '<span class="c3">' + esc(c[2]) + '</span>'
      + '<span class="c4">' + esc(c[3]) + '</span>'
      + '<span class="c5">' + esc(c[4]) + '</span>'
      + '<span class="c6">' + r79BadgeHtml(r) + '</span>'
      + '</button>';
  }
  /* r79c — 영상 목록 r72FitBossNames 와 같은 규칙: 보스명이 한 줄을 넘치면 글자 크기를 9px까지 줄여 맞춘다(줄꺾임 금지)
     ui2 (#71628) — 점수 칸을 넓히느라 보스명 칸이 좁아진 만큼 최소 8px까지 줄여 보스명 말줌임 0 유지 */
  function r79FitBossNames(root) {
    try {
      var els = root.querySelectorAll('.r79bn');
      for (var i = 0; i < els.length; i++) {
        var el = els[i], fs = 11.5;
        el.style.fontSize = fs + 'px';
        while (el.scrollWidth > el.clientWidth + 0.5 && fs > 8) { fs -= 0.5; el.style.fontSize = fs + 'px'; }
      }
    } catch (e) {}
  }
  var R79SH = null;
  function r79SheetEnsure() {
    if (R79SH) return R79SH;
    var d = document.createElement('div');
    d.id = 'r79sheet'; d.className = 'r64ovl'; d.hidden = true;
    d.innerHTML = '<div class="r64bd" data-r79close="1"></div>'
      + '<div class="r64sh" role="dialog" aria-modal="true" aria-labelledby="r79sh-t">'
      + '<div class="r64shh"><b id="r79sh-t"></b><button type="button" class="r64shx" data-r79close="1" aria-label="닫기">✕</button></div>'
      + '<p class="r79shc" id="r79sh-c"></p>'
      + '<div class="r64shl r79list" id="r79sh-l"></div></div>';
    document.body.appendChild(d);
    d.addEventListener('click', function (e) {
      var t = e.target; if (!t || !t.closest) return;
      if (t.closest('[data-r79close]')) { r79SheetClose(); return; }
      var row = t.closest('[data-r79sid]');
      if (row) r79OpenSpec(row.getAttribute('data-r79pk') || '', row.getAttribute('data-r79sid') || '');
    });
    R79SH = d;
    return d;
  }
  function r79SheetClose() {
    if (!R79SH) return;
    R79SH.hidden = true;
    try { document.documentElement.classList.remove('r64open'); } catch (e) {}
  }
  function r79OpenPhotoList(pk, boss, isParty, useF) {
    var recs = r79Records(pk, boss, isParty, useF);
    if (!recs.length) { try { r72OpenPhoto(pk, boss, isParty); } catch (e) {} return; }
    var d = r79SheetEnsure();
    var nm = r72Names(pk);
    d.querySelector('#r79sh-t').textContent = '사진 · ' + nm.join(' · ');
    var c = d.querySelector('#r79sh-c');
    if (c) { c.textContent = '표본 ' + recs.length + '개'; c.hidden = false; }
    var h = '';
    for (var i = 0; i < recs.length; i++) h += r79RowHtml(recs[i], pk);
    d.querySelector('#r79sh-l').innerHTML = h;
    d.hidden = false;
    try { document.documentElement.classList.add('r64open'); } catch (e2) {}
    /* r79c — 시트를 보이게 한 뒤 보스명 글자 축소(숨김 상태에서는 scrollWidth/clientWidth 가 0이라 축소가 안 됨) */
    r79FitBossNames(d.querySelector('#r79sh-l'));
  }
  var R79PLB = null;
  function r79PlbEnsure() {
    if (R79PLB) return R79PLB;
    var d = document.createElement('div');
    d.className = 'r72plb r79plb'; d.id = 'r79plb'; d.hidden = true;
    d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', '사진 · 라벨');
    d.innerHTML = '<div class="r72plb-box"><div class="r72plb-head"><b id="r79plb-t"></b><button type="button" class="r72plb-x" aria-label="닫기">닫기 ✕</button></div>'
      + '<div class="r72plb-body"><div class="r79lab" id="r79plb-lab"></div>'
      + '<img class="r72plb-img" id="r79plb-img" alt="" hidden>'
      + '<div class="r72plb-ds" id="r79plb-ds" hidden><ol class="r72dslist" id="r79plb-list"></ol></div>'
      + '<div class="r72plb-cap" id="r79plb-cap"></div></div></div>';
    document.body.appendChild(d);
    d.addEventListener('click', function (e) {
      if (e.target === d || (e.target.closest && e.target.closest('.r72plb-x'))) r79PlbClose();
    });
    document.addEventListener('keydown', function (e) {
      if (R79PLB && !R79PLB.hidden && e.key === 'Escape') r79PlbClose();
    });
    R79PLB = d;
    return d;
  }
  function r79PlbClose() {
    if (!R79PLB) return;
    R79PLB.hidden = true;
    try { document.documentElement.classList.remove('r64open'); } catch (e) {}
    try { var img = R79PLB.querySelector('#r79plb-img'); if (img) { img.onload = null; img.onerror = null; img.removeAttribute('src'); img.hidden = true; } } catch (e2) {}
  }
  function r79OpenSpec(pk, sid) {
    var r = r79FindRec(pk, sid); if (!r) return;
    var d = r79PlbEnsure();
    var nm = r72Names(pk);
    var cols = r79Cols(r);
    d.querySelector('#r79plb-lab').innerHTML = r79ColHtml(cols, r);
    d.querySelector('#r79plb-t').textContent = '사진 · ' + nm.join(' · ');
    var img = d.querySelector('#r79plb-img');
    try { img.onload = null; img.onerror = null; } catch (e) {}
    img.removeAttribute('src'); img.hidden = true;
    img.onload = function () { try { img.hidden = false; } catch (e0) {} };
    img.onerror = function () { try { img.hidden = true; } catch (e0) {} };
    img.alt = '레이드 레코드 사진 — ' + nm.join(' · ') + ' · ' + r.id;
    img.src = r.im;
    /* 팝업 2종: 이 표본에 딜 비중이 있을 때만 딜 비중을 붙인다 — 사진·라벨·딜 비중 모두 같은 표본(r.id) */
    var dsBox = d.querySelector('#r79plb-ds'), ol = d.querySelector('#r79plb-list');
    ol.innerHTML = ''; dsBox.hidden = true;
    var dk = (r.ds === 1) ? dsGet(r.id) : null;
    var items = dk ? shareItems(nm, { d: dk }) : [];
    if (items.length) { ol.innerHTML = r72DsLiHtml(items); dsBox.hidden = false; }
    /* r79b — 방문자에게 불필요한 개발자 문구(sid·내부 순번·레코드 구분) 제거 · 검증용 sid 는 data 속성으로만 */
    d.setAttribute('data-r79sid', r.id); d.setAttribute('data-r79q', String(r.q)); d.setAttribute('data-r79ro', r.ro);
    var capEl = d.querySelector('#r79plb-cap');
    if (capEl) { capEl.textContent = ''; capEl.hidden = true; }
    d.hidden = false;
    try { document.documentElement.classList.add('r64open'); } catch (e2) {}
  }
  function r79OpenBest(el) {
    if (!el) return;
    var pk = el.getAttribute('data-r72pk') || '';
    var boss = el.getAttribute('data-r72boss') || '';
    var isParty = curTab() === 'n' || !!(el.closest && (el.closest('#own-parties') || el.closest('#panel-x')));
    var recs = r79Records(pk, boss, isParty, r79UseF(el));
    if (recs.length) { r79OpenSpec(pk, recs[0].id); return; }
    try { r72OpenBestPhoto(el); } catch (e) {}
  }

  window.__tab02v3 = { render: renderCurrent, state: ST, rkList: rkList, bossRows: bossRows, partyRows: partyRows, shareFor: shareFor,
    ui1: u1, ui1Idx: u1Idx, finalDealer: finalDealer, openBossSheet: openBossSheet,
    rkOrderMembers: rkOrderMembers, sampleOrder: sampleOrder,
    media: function (pk, boss, isParty) { return { y: r72VidList(pk, 'y', boss, isParty), b: r72VidList(pk, 'b', boss, isParty), d: r72DsList(pk, boss, isParty), r: r72RkList(pk, boss, isParty), names: r72Names(pk) }; },
    openVids: r72OpenVids, openPhoto: r72OpenPhoto, openBestPhoto: r72OpenBestPhoto,
    r79Records: r79Records, r79List: r79OpenPhotoList, r79OpenSpec: r79OpenSpec, r79OpenBest: r79OpenBest,
    r79Close: function () { r79SheetClose(); r79PlbClose(); },
    closeSheets: function () { r72SheetClose(); r72PlbClose(); r79SheetClose(); r79PlbClose(); },
    ownMedia: ownMediaHTML, ownMediaSig: function () { return (ST.p0 ? '1' : '0') + '|' + (ST.vmin || ''); },
    versions: function () { return (r72M() && r72M().versions) || []; },
    paged: function () { var o = {}; for (var k in VR) if (Object.prototype.hasOwnProperty.call(VR, k)) o[k] = { shown: VR[k].shown, total: VR[k].rows ? VR[k].rows.length : 0, gen: VR[k].gen, armed: !!VR[k].io || !!VR[k].scroll }; return o; },
    clear: clearAll02,
    restoreInfo: function () { return SCROLL_MEM; },
    slotInfo: function (party) { var e = spcOf(baseKey(party)); return { order: e.order, auto: e.auto, share: e.share, shareSrc: e.shareSrc, freq: e.freq, n: e.n }; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
