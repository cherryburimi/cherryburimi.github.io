/* ============================================================================
 * tab03_v2_20270101.js — 「03 이론」 전면 재설계 (2027-01-01 R5 · 실배포)
 *
 *  설계 정본: work/03tab_design_v2_inspect_20270101/03탭_설계.md (v2)
 *  - 갈래 3종: 명함 · 暴雨科算日记 / 명함 · Icehood / 풀형상 · 麒麟Kt
 *  - R5: 풀형상 버튼 줄에 「수동」·「레이드」 표시 추가(풀형상은 기본이 레이드 — 21~23턴 종료 → DPS × 15)
 *  - 버튼 1줄 + 줄 끝 톱니(그래프/목록형 · 사진 저장 · 기준 설명 3가지만)
 *  - 오갈(诺格青枝 · 4.2) 신규 명함 DPR 2행만 반영(0~5형상 표 없음)
 *  - 구간 DPR(3.3·3.2) 파기, 설명글 접기(기준 설명)
 *
 *  이 파일은 레거시 #panel-b 를 그대로 둔 채 그 안에 #o3v2 컨테이너만 추가한다.
 *  (레거시 DOM/스크립트는 숨김 — 기존 함수가 참조하는 id 들이 깨지지 않게)
 * ========================================================================== */
(function () {
  'use strict';

  var VERSION = 'o3v2r5-2027-01-01';
  /* ────────────────────────────── 데이터 패치 ────────────────────────────── */
  /* 오갈(诺格青枝) 4.2 — 暴雨科算日记 2026-12-31 게시
     「诺格青枝测评：毒队大加强！统治邮报！」(rednote discovery/item/6b35f5f6000000002903dce9)
     · 10턴 수동 표(5번째 이미지) 신규 1행: 拉莫纳 209점 · 우편보 793만(환산 후) · 일반 380만
     · 15턴 자동 표(4번째 이미지) 신규 1행: 拉莫纳 120 · 총딜 14위 · 분산 70,159 · 안정성 33위
     자료 보관: work/theory_dpr_rednote_20270101/ (theory_dpr_sheet · specimens.json 무관) */
  var ENVA_NEW = {
    rank: 1, name: '라모나 중독 파티', pname: '라모나 중독 파티',
    score: 209, raid: 793, gen: 380,
    chars: [
      { label: '라모나', short: '라모나', mark: '', img: 'Ramona' },
      { label: '광상 튜즈데이', short: '튜즈데이', mark: '광상', img: 'Tuesday' },
      { label: '광상 윌로우', short: '윌로우', mark: '광상', img: 'Willow' },
      { label: '오갈', short: '오갈', mark: '', img: '오갈' }
    ],
    ver: '4.2',
    note: '신규 1위(2026-12-31 게시) · 우편보 793만(환산 후) · 일반 380만 · 라모나·광상 튜즈데이·광상 윌로우·오갈',
    arch: '중독', tags: ['중독'], dealer: '라모나',
    _members: ['라모나', '튜즈데이', '윌로우', '오갈'],
    _raw: ['拉莫纳', '狂想蓝手帕', '狂想笃笃骨', '诺格青枝'],
    core: ['라모나'], varmem: ['튜즈데이', '윌로우', '오갈'],
    raidBasis: true, pid: null, o3v2: 1
  };
  var ENVB_NEW = {
    name: '라모나 중독 파티', pname: '라모나 중독 파티',
    score: 120, var: 70159, stab: 33, ver: '4.2', verSrc: '4.1',
    note: '15턴 자동 신규(총딜 14위 · 분산 70,159 · 안정성 33위) · 원문에 편성 미기재(구성 미상) · 원문 更新时间 4.1版本 표기 그대로',
    arch: '중독', tags: ['중독'], chars: [],
    _members: [], _raw: [], core: [], varmem: [],
    dealer: '라모나', dl: '라모나', dls: '', dlk: '라모나', dlf: false, sr: '중독',
    o3v2: 1
  };

  function applyPatch() {
    var D = data();
    if (!D) return;
    /* envA (10턴 수동) */
    if (D.envA && D.envA.teams && !D.envA.teams.some(function (t) { return t && t.o3v2; })) {
      D.envA.teams.push(JSON.parse(JSON.stringify(ENVA_NEW)));
      D.envA.o3v2_patched = VERSION;
    }
    /* envB (15턴 자동) — 신규 안정성 33위 진입 → 기존 안정성 33위 이하(숫자 ≥33) 전부 +1 */
    if (D.envB && D.envB.teams && !D.envB.teams.some(function (t) { return t && t.o3v2; })) {
      D.envB.teams.forEach(function (t) {
        if (t && t.stab != null && Number(t.stab) >= 33) t.stab = Number(t.stab) + 1;
      });
      var row = JSON.parse(JSON.stringify(ENVB_NEW));
      var arr = D.envB.teams.slice();
      arr.push(row);
      arr.sort(function (a, b) { return (b.score || 0) - (a.score || 0) || (a.rank || 999) - (b.rank || 999); });
      arr.forEach(function (t, i) { t.rank = i + 1; });
      D.envB.teams = arr;
      D.envB.o3v2_patched = VERSION;
    }
  }

  /* ────────────────────────────── 공통 유틸 ────────────────────────────── */
  function data() { try { return window.__getData ? window.__getData() : null; } catch (e) { return null; } }
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function fnum(v, d) {
    if (v == null || v === '' || isNaN(Number(v))) return '—';
    var n = Number(v);
    if (d == null) d = (Math.round(n * 10) % 10 === 0) ? 0 : 1;
    try { return n.toLocaleString('ko-KR', { minimumFractionDigits: d, maximumFractionDigits: d }); }
    catch (e) { return String(n); }
  }
  function round1(v) { return Math.round(v * 10) / 10; }

  function faceKey(name, imgTok) {
    try { if (window.SSOT && SSOT.faceKey) { var k = SSOT.faceKey(name); if (k) return k; if (imgTok) { k = SSOT.faceKey(imgTok); if (k) return k; } } } catch (e) { }
    var D = data();
    var F = (D && D.faces) || {};
    var t = imgTok || name;
    if (F[t]) { var f = F[t]; return { s: f.s, c: f.c, r: f.r, cols: f.cols, rows: f.rows, src: 'portraits/p' + f.s + '.webp' }; }
    return null;
  }
  function faceStyle(name, imgTok) {
    var k = faceKey(name, imgTok);
    if (!k) return null;
    var cols = k.cols || 6, rows = k.rows || 6;
    var px = cols > 1 ? (k.c * 100 / (cols - 1)) : 0;
    var py = rows > 1 ? (k.r * 100 / (rows - 1)) : 0;
    var src = k.src || ('portraits/p' + k.s + '.webp');
    return 'background-image:url(' + src + ');background-size:' + (cols * 100) + '% ' + (rows * 100) + '%;background-position:' + px.toFixed(2) + '% ' + py.toFixed(2) + '%;';
  }

  /* 광상 배지 텍스트 — 02 버전별 랭킹(rkBadges)과 같은 규칙: __PHOTOKIT.euphText(nm,{ver}) = '1광상'/'2광상'
     자료에 명시 광상(예: Icehood euph 사전)이 있으면 그것을 우선한다. 없으면 SSOT 광상 단계 → 없으면 기존 mark. */
  function euphLabel(nm, fallback, ver) {
    var t = '';
    try { if (window.__PHOTOKIT && window.__PHOTOKIT.euphText) t = window.__PHOTOKIT.euphText(nm, { ver: ver }) || ''; } catch (e) { }
    if (t) return t;
    return fallback || '';
  }
  function euphClass(eu) {
    var s = String(eu || '');
    if (s.indexOf('2') === 0) return 'e2';
    if (s.indexOf('1') === 0) return 'e1';
    return 'e2';
  }
  /* 초상 테두리 역할 — 02 rkBadges/roleOf 와 같은 규칙(window.roleOf → SSOT.role → 서폿) */
  function roleOfChar(nm) {
    try { var r = (typeof window.roleOf === 'function') ? window.roleOf(nm) : null; if (r && r.length) return String(r[0]); } catch (e) { }
    try { if (window.SSOT && window.SSOT.role) { var x = window.SSOT.role(nm); if (x) return String(x); } } catch (e2) { }
    return '서폿';
  }

  /* 광상 배지: euphPick 등가 (ssot euph: stage·ver·tags) */
  function euphStage(name, tag, ver) {
    var c = null;
    try { c = window.SSOT && SSOT.char ? SSOT.char(name) : null; } catch (e) { }
    if (!c) { var D = data(); c = D && D.chars && D.chars[name]; }
    if (!c || !c.euph || !c.euph.length) return '';
    function vn(v) { var m = String(v || '').match(/(\d+)\.(\d+)/); return m ? (parseInt(m[1], 10) * 100 + parseInt(m[2], 10)) : null; }
    var cand = c.euph.filter(function (e) { return e.tags && e.tags.length && (!tag || e.tags.indexOf(tag) >= 0); });
    if (tag && !cand.length) return '';
    if (!cand.length) cand = c.euph.filter(function (e) { return e.tags && e.tags.length; });
    var na = vn(ver);
    var le = cand.filter(function (e) { var nb = vn(e.ver); return na == null || nb == null || nb <= na; });
    if (!le.length) return '';
    le.sort(function (a, b) { return b.stage - a.stage; });
    return le[0].stage + '광상';
  }

  var SLOT_C = ['#4a90e2', '#8e6ad8', '#e0567f', '#f0b429'];
  var C_TEAL = '#19c3ae';
  var C_ORANGE = '#f5a04b';
  /* R4 — 즉흥주문 단색 (제미나이 총괄 R0 최종 선정 #8fd14f · 빗금 없음) */
  var C_IMP = '#8fd14f';

  /* ────────────────────────────── 데이터 어댑터 ────────────────────────────── */
  var D0 = null;
  function envA() { return data().envA.teams || []; }
  function envB() { return data().envB.teams || []; }

  function sampleN(pid) {
    if (!pid) return null;
    var D = data();
    var arr = (D && D.partyReg) || [];
    for (var i = 0; i < arr.length; i++) if (arr[i] && arr[i].id === pid) return arr[i].n != null ? arr[i].n : null;
    return null;
  }

  /* 1) 명함 · 暴雨科算日记 — 수동 (10턴 표) : 일반 = DPR×10 / 레이드 = DPR×15 */
  function rowsBaoyuManual(env) {
    var turns = env === 'raid' ? 15 : 10, key = env === 'raid' ? 'raid' : 'gen';
    var arr = envA().slice();
    arr.forEach(function (t) { t._o3v = round1((Number(t[key]) || 0) * turns); });
    arr.sort(function (a, b) { return b._o3v - a._o3v || (a.rank || 999) - (b.rank || 999); });
    return arr.map(function (t, i) {
      return {
        key: 'bm' + env + '_' + i, rank: i + 1, name: t.pname || t.name, sub: t.name,
        chars: (t.chars || []).map(function (c) { var nm = c.short || c.label; return { nm: nm, img: c.img, eu: euphLabel(nm, c.mark || '', t.ver || '') }; }),
        value: t._o3v, per: Number(t[key]) || 0, turns: turns,
        top10: (turns === 15 && !(t.rounds && t.rounds.length)) ? round1((Number(t[key]) || 0) * 10) : null,
        tags: t.tags || [], ver: t.ver || '', note: t.note || '',
        score: t.score, gen: t.gen, raid: t.raid, scoreTag: fnum(t.score),
        extra: [['평점', fnum(t.score)], ['일반 DPR', fnum(t.gen) + '만'], ['우편보 DPR', fnum(t.raid) + '만']],
        pid: t.pid || null, sample: sampleN(t.pid),
        rounds: t.rounds || null, share: null,
        graph: 'turn'
      };
    });
  }

  /* 2) 명함 · 暴雨科算日记 — 자동 (15턴 자동 표) : 대표분(나무계시=100, DPR 아님) */
  function rowsBaoyuAuto() {
    var arr = envB().slice().sort(function (a, b) { return (b.score || 0) - (a.score || 0) || (a.rank || 999) - (b.rank || 999); });
    return arr.map(function (t, i) {
      return {
        key: 'ba' + i, rank: i + 1, name: t.pname || t.name, sub: t.name,
        chars: (t.chars || []).map(function (c) { var nm = c.short || c.label; return { nm: nm, img: c.img, eu: euphLabel(nm, c.mark || '', t.ver || '') }; }),
        value: Number(t.score) || 0, per: null, turns: 15,
        tags: t.tags || [], ver: t.ver || '', note: t.note || '',
        varv: t.var, stab: t.stab,
        extra: [['분산', fnum(t.var)], ['안정성', (t.stab != null ? t.stab + '위' : '—')]],
        pid: t.pid || null, sample: sampleN(t.pid),
        rounds: null, share: null, graph: 'score', vrn: t.verSrc || null
      };
    });
  }

  /* 3) 명함 · Icehood — 일반/레이드 × 4.1 이후/4.0 이전 */
  function verNum(v) {
    var m = String(v == null ? '' : v).match(/(\d+)(?:\.(\d+))?/);
    return m ? (parseInt(m[1], 10) * 100 + parseInt(m[2] || '0', 10)) : 0;
  }
  function iceTable(env, era) {
    var D = data();
    var arr = (env === 'gen' ? D.ice.mid : D.ice.long) || [];
    /* Icehood 4.1 이후 = 2026-12-08 · 4.1 표(arr[0]) */
    return arr[era === 'new' ? 0 : 1] || null;
  }
  /* Icehood 4.0 이전 = 4.1 이전 판본 전부(일반 21개 · 레이드 17개)의 최신 우선 합본.
     레거시 iceCombined 와 같은 규칙 —
       · 표 순서(최신 날짜 먼저)로 모아, 같은 파티(4인 구성 + 광상 전 여부 un)는 먼저 나온 최신 값만 남긴다.
       · 비율·턴 자료가 비어 있으면 다른 판본의 같은 파티 행에서 채운다(레거시와 동일).
       · 수치(턴 평균·총피해)가 없는 단일/2체 행은 제외 → 레거시와 같은 일반 46 · 레이드 34파티.
     각 행에는 출처 판본(_src: p·date·ver·kind)과 합본 판본 수(np)를 남긴다. */
  function iceOldCombined(env) {
    var D = data();
    var arr = (env === 'gen' ? D.ice.mid : D.ice.long) || [];
    var all = arr.filter(function (t) { return verNum(t.ver) < 401; });   /* 4.1 미만 — verNum('4.1')=401 */
    var occ = {}, order = [];
    all.forEach(function (t) {
      var seq = {};
      (t.rows || []).forEach(function (r) {
        var nm = String((r.name || r.ko || r.zh) || '').replace(/\s+/g, ''); if (!nm) return;
        var mem = (r.members || []).filter(Boolean).slice(0, 4).map(function (x) { return String(x).replace(/\*$/, '').trim(); });
        var un = r.un ? 'u' : 'n';
        var base = mem.length ? ('M:' + mem.slice().sort().join(',') + '|' + un) : ('N:' + nm + '|' + un);
        var k = base;
        if (!mem.length) { seq[base] = (seq[base] || 0) + 1; k = base + '#' + seq[base]; }
        if (!occ[k]) { occ[k] = []; order.push(k); }
        occ[k].push({ t: t, r: r });
      });
    });
    var rows = [];
    order.forEach(function (k) {
      var lst = occ[k], base = null;
      for (var i = 0; i < lst.length; i++) {
        var rr = lst[i].r;
        if (rr.avg != null || rr.total != null || rr.top10 != null || rr.avgS != null || rr.avgD != null) { base = lst[i]; break; }
      }
      if (!base) return;
      if (base.t.kind === 'matrix') return;      /* 합본 표 kind=team 기준 — avg/total 없는 단일/2체 행 제외(레거시와 동일) */
      if (base.r.avg == null && base.r.total == null) return;
      var c = {}; for (var q in base.r) if (Object.prototype.hasOwnProperty.call(base.r, q)) c[q] = base.r[q];
      c.name = base.r.name || base.r.ko || base.r.zh || '';
      c.date = base.t.date; c.p = base.t.p; c.ver = base.t.ver; c.np = 0;
      lst.forEach(function (o) {
        c.np++;
        if ((!c.share || !c.share.length) && o.r.share && o.r.share.length) c.share = o.r.share;
        if ((!c.rounds || !c.rounds.length) && o.r.rounds && o.r.rounds.length) c.rounds = o.r.rounds;
        if (c.top10 == null && o.r.top10 != null) c.top10 = o.r.top10;
        if ((!c.euph || !Object.keys(c.euph).length) && o.r.euph && Object.keys(o.r.euph).length) c.euph = o.r.euph;
      });
      c._src = { p: base.t.p, date: base.t.date, ver: base.t.ver, kind: base.t.kind };
      rows.push(c);
    });
    return rows;
  }
  function rowsIce(env, era) {
    var isNew = era === 'new';
    var tb = iceTable(env, era) || {};
    var src;
    if (isNew) src = (tb.rows || tb.teams || []);
    else src = iceOldCombined(env);
    var out = src.map(function (t, i) {
      var avg = Number(t.avg) || 0;
      var tot = Number(t.total) || 0;
      var val, turns;
      if (env === 'gen') { val = round1(avg * 10); turns = 10; }
      else if (isNew) { val = tot; turns = 15; }
      else { val = round1(avg * 15); turns = 15; }
      var mem = t.members || t._members || [];
      var eu = t.euph || {};
      var ver = t.partyVer || t.ver || '';
      var chars = mem.map(function (nm) {
        var e;
        if (Object.prototype.hasOwnProperty.call(eu, nm)) e = eu[nm] ? (eu[nm] + '광상') : '';
        else e = euphLabel(nm, '', ver);
        return { nm: nm, img: nm, eu: e };
      });
      var srcTurns = t.turns != null ? t.turns : (avg > 0 && tot ? Math.round(tot / avg) : null);
      var extra = [];
      if (t.total != null) extra.push(['원본 총피해', fnum(t.total) + '만' + (srcTurns ? ' · ' + srcTurns + '턴' : '')]);
      extra.push(['턴 평균', fnum(avg) + '만']);
      if (t.top10 != null) extra.push(['첫 10턴', fnum(t.top10) + '만']);
      if (t._src) extra.push(['원문 판본', t._src.date + ' · ' + t._src.ver + (t.np > 1 ? ' · 합본 ' + t.np + '판본 중 최신' : '')]);
      return {
        key: 'ice' + env + era + i, rank: 0, name: t.name || t.ko || '', sub: t.src_name || t.zh || '',
        chars: chars, value: val, per: avg, turns: turns,
        tags: t.tags || [], ver: (t._src ? t._src.ver : (t.ver || tb.ver || '')), note: t.note_ko || t.note || '',
        roles: t.roles || null, extra: extra,
        pid: t.pid || null, sample: sampleN(t.pid),
        share: t.share || null,
        rounds: t.rounds || null, top10: t.top10 != null ? Number(t.top10) : null,
        graph: (env === 'gen' ? 'ratio' : 'turn'), srcTurns: srcTurns, un: !!t.un, srcDate: (t._src ? t._src.date : (tb.date || ''))
      };
    });
    out.sort(function (a, b) { return b.value - a.value; });
    out.forEach(function (r, i) { r.rank = i + 1; });
    /* 같은 이름 파티가 둘 이상이면 괄호로 구분 — 레거시 iceTeamsOf/02 와 같은 규칙: 그 이름 그룹에 공통으로 없는 첫 멤버 */
    var grp = {};
    out.forEach(function (r) { var k = String(r.name || ''); (grp[k] = grp[k] || []).push(r); });
    for (var g in grp) {
      if (!Object.prototype.hasOwnProperty.call(grp, g)) continue;
      var gg = grp[g]; if (gg.length < 2) continue;
      var common = null;
      gg.forEach(function (r) { var ms = r.chars.map(function (c) { return c.nm; }); common = (common === null) ? ms.slice() : common.filter(function (x) { return ms.indexOf(x) >= 0; }); });
      gg.forEach(function (r) {
        var ms = r.chars.map(function (c) { return c.nm; }), ex = '';
        for (var i2 = 0; i2 < ms.length; i2++) { if ((common || []).indexOf(ms[i2]) < 0) { ex = ms[i2]; break; } }
        if (ex) r.name = r.name + ' (' + ex + ')';
      });
    }
    return out;
  }

  /* 4) 풀형상 · 麒麟Kt — 21~23턴 총피해 → DPS → ×15 (15턴 환산)
     턴 수: 원문 배너 「21~23턴 장기전 폭발 턴 종료 시 총피해」 = 팀마다 자기 사이클이 끝나는 턴(21·22·23 중 하나).
     사이트 주인 #73363 해석 + 제미나이 총괄 R0(turn) 판정표(gemini/gemini_response_turn_r0.md) 그대로.
     conf: '원문' (원문에 턴 수 직접 명시) / '추론' (사이클 주기·시퀀스 누적합) / '기본' (판단 불가 → 중앙값 22턴) */
  var P5_TURN = {
    1: { t: 22, c: '기본', r: '헤도네 3·4T 연속 궁 — 가변 사이클, 중앙값' },
    2: { t: 22, c: '추론', r: '2T 축(1턴 술법·1턴 술식) → 2×11=22턴' },
    3: { t: 22, c: '기본', r: '헤도네 2~3T 1궁 — 가변 주기, 중앙값' },
    4: { t: 22, c: '기본', r: '4T 축 — 시작 셋업 미명시, 범위 밖 → 중앙값' },
    5: { t: 22, c: '추론', r: '시작 1133 + 133×6 = 4+3×6 = 22턴' },
    6: { t: 22, c: '기본', r: '매 턴 3궁 · 1T 1궁 — 중앙값' },
    7: { t: 22, c: '기본', r: '4T 구율 축 — 중앙값' },
    8: { t: 22, c: '기본', r: '5T에 2T 3직격 — 중앙값' },
    9: { t: 22, c: '추론', r: '2T 축 → 2×11=22턴' },
    10: { t: 21, c: '추론', r: '시작 11233 + 1233×4 = 5+4×4 = 21턴' },
    11: { t: 22, c: '기본', r: '5턴 중 2턴 3직격 — 중앙값' },
    12: { t: 22, c: '추론', r: '2T·4T 정렬 배수 → 짝수 완결 22턴' },
    13: { t: 22, c: '추론', r: '2T 축 → 2×11=22턴' },
    14: { t: 22, c: '추론', r: '로렌츠 2T 축 → 2×11=22턴' },
    15: { t: 23, c: '원문', r: '원문 note 「23턴 중 3턴만 2궁」' },
    16: { t: 22, c: '원문', r: '원문 note 「22턴 중 2~3턴만 2궁」' },
    17: { t: 22, c: '추론', r: '2T 축(구율) → 2×11=22턴' },
    18: { t: 22, c: '추론', r: '1T 3궁 · 2T 1반격 → 2T 주기 완결 22턴' },
    19: { t: 22, c: '기본', r: '주기 미명시 — 중앙값' },
    20: { t: 22, c: '기본', r: '패 순환 불안정 기재 — 중앙값' },
    21: { t: 22, c: '기본', r: '5T에 2T 3직격 — 중앙값' },
    22: { t: 22, c: '추론', r: '53434343 축 누적합 5+3+4+3+4+3 = 22턴' },
    23: { t: 21, c: '추론', r: '3T 120 신혈 → 3×7=21턴' },
    24: { t: 22, c: '추론', r: '시작 1133 + 133×6 = 22턴' },
    25: { t: 22, c: '기본', r: '전 구간 1133 전력 — 중앙값' },
    26: { t: 22, c: '기본', r: '예열 후 1T 1궁 — 중앙값' },
    27: { t: 22, c: '기본', r: '축 정보 없음 — 중앙값' },
    28: { t: 22, c: '추론', r: '2T 축(구율) → 2×11=22턴' },
    29: { t: 22, c: '기본', r: '5T에 2T 3직격 — 중앙값' },
    30: { t: 22, c: '기본', r: '2~3T 교대 궁 — 가변, 중앙값' },
    31: { t: 22, c: '기본', r: '1133 전력 — 중앙값' },
    32: { t: 22, c: '추론', r: '시작 1133 + 133×6 = 22턴' },
    33: { t: 21, c: '추론', r: '3T 120 신혈 → 3×7=21턴' },
    34: { t: 21, c: '추론', r: '11233 전력 → 5+4×4=21턴 계통' },
    35: { t: 21, c: '추론', r: '3T 150 신혈 → 3×7=21턴' },
    36: { t: 21, c: '추론', r: '5T 시작 + 4T 순환×4 = 5+4×4 = 21턴' },
    37: { t: 22, c: '기본', r: '4T 축 — 시작 미명시 → 중앙값' }
  };
  var P5_TURN_DEFAULT = 22;
  function p5Turn(t) {
    var e = P5_TURN[t.rank];
    if (e) return e;
    return { t: P5_TURN_DEFAULT, c: '기본', r: '판단 불가 → 중앙값 22턴' };
  }
  function turnConfLabel(e) {
    if (e.c === '원문') return '원문 명시';
    if (e.c === '추론') return '사이클 추론';
    return '기본값 가정 · 21~23 중앙값';
  }
  function rowsP5(metric) {
    var D = data();
    var arr = ((D.p5 && D.p5.teams) || []).slice();
    var key = metric === 'nocrit' ? 'nocrit' : 'crit';
    var out = arr.map(function (t, i) {
      var raw = Number(t[key]) || 0;
      var te = p5Turn(t), turns = te.t;
      var dps = (raw / 10000) / turns;            /* 만/턴 */
      var val = round1(dps * 15);
      var mem = t._members || t.names || [];
      var tag = (t.tags && t.tags[0]) || '';
      var ver = t.__ver || t.ver || '';
      var chars = mem.map(function (nm) { return { nm: nm, img: nm, eu: euphLabel(nm, '', ver) }; });
      return {
        key: 'p5' + metric + i, rank: 0, name: t.name || t.pname || '', sub: t.zh || '',
        chars: chars, value: val, per: round1(dps), turns: turns,
        tags: t.tags || [], ver: ver, note: t.note || '',
        extra: [['원문 총피해', fnum(Math.round(raw / 10000)) + '만'], ['적용 턴 수', turns + '턴 (' + turnConfLabel(te) + ')'], ['DPS', fnum(dps) + '만/턴'], ['턴 근거', te.r]],
        pid: null, sample: null,
        share: t.share || null, rounds: null,
        graph: 'ratio', survivor: t.surv || ''
      };
    });
    out.sort(function (a, b) { return b.value - a.value; });
    out.forEach(function (r, i) { r.rank = i + 1; });
    return out;
  }

  /* ────────────────────────────── 상태 ────────────────────────────── */
  var ST = { branch: 'myeongham', source: 'baoyu', mode: 'manual', env: 'raid', era: 'new', metric: 'crit', view: 'list', menu: false, basis: false };

  function viewKey() { return [ST.branch, ST.source, ST.mode, ST.env, ST.era, ST.metric, ST.view].join('|'); }

  function currentRows() {
    if (ST.branch === 'pung') return rowsP5(ST.metric);
    if (ST.source === 'baoyu') {
      if (ST.mode === 'auto') return rowsBaoyuAuto();
      return rowsBaoyuManual(ST.env);
    }
    return rowsIce(ST.env, ST.era);
  }

  /* ────────────────────────────── 기준 설명 ────────────────────────────── */
  function basisLines() {
    var D = data(), L = [];
    /* 버튼 아래 설명 줄(.o3sub)은 이제 여기 「기준 설명」에만 있습니다 */
    L.push('보기 — ' + subLine(currentRows()));
    if (ST.branch === 'pung') {
      var b = D.p5 || {};
      (b.banner || []).forEach(function (x) { L.push(String(x).replace(/^■\s*/, '')); });
      L.push('계산 — 원문 총피해(만) ÷ 팀 종료 턴 수 = DPS(만/턴) × 15 = 15턴 환산 최종 딜.');
      var _cnt = { '원문': 0, '추론': 0, '기본': 0 };
      for (var _k in P5_TURN) if (Object.prototype.hasOwnProperty.call(P5_TURN, _k)) _cnt[P5_TURN[_k].c]++;
      L.push('종료 턴 — 원문 배너 「21~23턴 장기전 폭발 턴 종료 시 총피해」는 팀마다 자기 사이클이 21~23턴 사이에서 끝나는 턴입니다(사이트 주인 해석 · 제미나이 총괄 R0 판정). ① 원문 명시(확정) ' + _cnt['원문'] + '팀: J·레콜레타 23턴 · 미스 스트레인저·레콜레타 22턴 ② 사이클 주기·시퀀스 누적합으로 추론 ' + _cnt['추론'] + '팀: 2T 축 → 22턴, 3T 축(신혈 120/150) → 21턴, 시작 11233+1233×4 → 21턴 등 ③ 판단 불가 ' + _cnt['기본'] + '팀은 중앙값 22턴 가정.');
      L.push('추론·가정은 확정 사실이 아닙니다 — 파티를 펼치면 「적용 턴 수 · 턴 근거」에 확신도(원문 명시 / 사이클 추론 / 기본값 가정)를 함께 적습니다.');
      L.push('데미지 비율 — 원문 4인 피해 비중(%). 계시 파티의 5번째 몫(즉흥주문)은 라임색 막대로 표시됩니다.');
      L.push('출처 — 빌리빌리 @麒麟Kt (샤오홍슈 麒麟Kt) · 판본 ' + (b.date || '2026-09-26') + ' · 37파티');
    } else if (ST.source === 'baoyu') {
      if (ST.mode === 'auto') {
        var eb = D.envB || {};
        String(String(eb.banner || '').split('■ 자료 기준 —')[0] || '').split('\n').forEach(function (x) { });
        String(eb.banner || '').split('\n').forEach(function (x) { x = x.trim().replace(/^■\s*/, ''); if (x) L.push(x); });
        L.push('계산 — 자동은 실제 플레이(자동 전투 5회 · 15턴) 값이라 DPS × 15 계산을 하지 않고 나온 값 그대로 "나무계시 100 기준 대표분(DPR 아님)"으로 보여 줍니다.');
        L.push('오갈(诺格青枝 · 4.2) — 2026-12-31 게시 15턴 자동 표(체계별 대표 12팀)의 신규 행: 라모나 120 · 총딜 14위 · 분산 70,159 · 안정성 33위. 이 행의 진입으로 기존 안정성 33위 이하 순위가 한 칸씩 내려갔습니다(노티카 33→34). 원문에 편성이 없어 구성은 미상입니다.');
        L.push('출처 — 샤오홍슈 暴雨科算日记 「诺格青枝测评：毒队大加强！统治邮报！」(2026-12-31) · 4.1 2026-11-26 · 4.0 2026-10-23 판본');
      } else {
        var ea = D.envA || {};
        String(ea.banner || '').split('\n').forEach(function (x) { x = x.trim().replace(/^■\s*/, ''); if (x) L.push(x); });
        L.push('계산 — 최종 딜 = 최종 DPS × ' + (ST.env === 'raid' ? 15 : 10) + '. ' + (ST.env === 'raid' ? '레이드 15턴: 우편보 환경 DPR(턴당) × 15. 우편보 DPR 793만처럼 원문에 「환산 후」 표기가 있는 값은 본원 피해·최종 피해 감소 산식 차이를 환산한 값입니다.' : '일반 10턴: 일반 환경 DPR(턴당) × 10.'));
        L.push('평점 — (우편보 DPR × 60% + 일반 DPR × 40%) ÷ 300만. 원문 표의 순위는 평점 순이고, 이 화면의 순위는 고른 환경의 최종 딜 순입니다.');
        L.push('턴당 딜량 막대 — 원문 1~10턴(+추가 행) 값을 10턴 합계(턴당 DPR × 10)에 맞춰 비례 배분하고, 레이드에서는 11~15턴 몫(15턴 최종 딜 − 10턴 합계)을 주황으로 붙입니다.');
        L.push('턴별 자료가 없는 행은 1~10턴 몫(턴당 DPR × 10)과 11~15턴 몫(15턴 최종 딜 − 10턴 몫)으로 나눠 칠합니다 — 라모나·오갈(11,895만) = 10턴 7,930 + 11~15턴 3,965. 턴 구분선은 넣지 않습니다.');
        L.push('오갈(诺格青枝 · 4.2) — 2026-12-31 게시 10턴 수동 표의 신규 1위: 라모나 209점(우편보 793만[환산 후] · 일반 380만 · 라모나·광상 튜즈데이·광상 윌로우·오갈). 기존 1~11위는 점수 변화 없이 한 칸씩 내려갔고 12위 이하 값은 이 게시물에 없어 기존 값을 그대로 둡니다.');
        L.push('0~5형상(돌파)별 DPR 표는 이 화면 자리가 없어 싣지 않습니다(별도 보관).');
        L.push('출처 — 샤오홍슈 暴雨科算日记 (rednote 665614840) · 4.2 2026-12-10 · 4.1 2026-11-06 · 4.0 2026-09-26 판본');
      }
    } else {
      var tb = iceTable(ST.env, ST.era) || {};
      if (Array.isArray(tb.banner)) tb.banner.forEach(function (x) { L.push(String(x).replace(/^■\s*/, '')); });
      if (Array.isArray(tb.basis)) tb.basis.forEach(function (x) { L.push(String(x)); });
      else if (tb.basis) L.push(String(tb.basis));
      if (ST.era === 'new') {
        L.push('계산 — ' + (ST.env === 'gen' ? '일반: 턴 평균 DPR × 10 = 10턴 환산 최종 딜.' : '레이드: 원문 15턴 총피해 그대로(첫 10턴 + 11~15턴).'));
        L.push('공명 — 4.1 이후 표는 공명 15(조율) 기준입니다. 4.0 이전 일반 표만 공명 10입니다.');
        L.push('출처 — 샤오홍슈 Icehood (rednote 1862372928) · ' + (tb.date || '') + ' · 판본 ' + (tb.ver || ''));
      } else {
        L.push('4.0 이전 합본 — 4.1 이전 Icehood 판본(4.0 · 3.9 · 3.8.5 · 3.7 · 3.6 · 3.5 · 3.4 · 3.2)을 최신 날짜 우선으로 모두 합쳤습니다. 같은 파티(동일 4인 구성 · 광상 전 여부)가 여러 판본에 겹치면 최신 판본 값만 남깁니다. 결과 — 일반 46파티 · 레이드 34파티(레거시와 동일).');
        L.push('계산 — ' + (ST.env === 'gen' ? '일반: 턴 평균 DPR × 10 = 10턴 환산 최종 딜(원문 총피해는 판본마다 턴 수가 달라 따로 표시).' : '레이드: 턴 평균 DPR × 15 = 15턴 환산 최종 딜(원문은 19~20턴 측정값).'));
        L.push('공명 — 4.0 이전 일반 표만 공명 10, 그 밖의 표는 공명 15입니다.');
        L.push('출처 — 샤오홍슈 Icehood (rednote 1862372928) · 4.1 이전 합본(최신 판본 4.0 · 2026-10-16)');
      }
      L.push('데미지 비율 — 원문 4인 피해 비중(%). 계시 파티의 5번째 몫(즉흥주문)은 라임색 막대로 표시됩니다.');
    }
    var gl = graphNoteLine(); if (gl) L.push(gl);
    L.push('단위 — ' + unitLabel() + '. 막대 길이는 이 보기의 최대 딜량(1위) 대비 비율입니다.');
    return L;
  }

  /* 색 범례에서 빠진 「막대 = …」 설명은 「기준 설명」으로 이동 */
  function graphNoteLine() {
    var kind = graphKind();
    if (kind === 'turn') {
      if (ST.source === 'baoyu') return ST.env === 'raid' ? '막대 = 턴별 딜량(1~10턴 + 11~15턴 몫).' : '막대 = 턴별 딜량(1~10턴 합계).';
      if (ST.source === 'icehood') return '막대 = 첫 10턴 · 11~15턴 구간(원문 15턴 총피해).';
    }
    if (kind === 'ratio') return '막대 = 데미지 비율 — 4인 자리별 피해 비중(%). 계시 파티의 5번째 몫(즉흥주문)은 라임색 막대로, 비중 세부 자료가 없는 조합은 청록색 단색 막대로 표시됩니다.';
    if (kind === 'score') return '막대 = 대표분(나무계시=100 기준, DPR 아님).';
    return '';
  }

  function subLine(rows) {
    if (ST.branch === 'pung') {
      /* R5 — 풀형상은 기본이 레이드(수동 · 15턴): 버튼 줄의 「수동」·「레이드」와 같은 표기를 기준 설명·사진 헤더에도 적는다 */
      return '풀형상 5형상 · 수동 레이드 15턴 · 공명 15 · ' + (ST.metric === 'crit' ? '상성(유리)' : '비상성') + ' · 21~23턴 → DPS → ×15 = 15턴 환산 최종 딜';
    }
    if (ST.source === 'baoyu') {
      if (ST.mode === 'auto') return '명함 0형상 · 자동 전투 15턴 · 나무계시 100 기준 대표분(DPR 아님) · 최종 딜 계산 없음(실제 플레이 값)';
      return '명함 0형상 · 수동 ' + (ST.env === 'raid' ? '레이드 15턴' : '일반 10턴') + ' · 최종 딜 = 턴당 DPR × ' + (ST.env === 'raid' ? 15 : 10);
    }
    var tb = iceTable(ST.env, ST.era) || {};
    if (ST.era === 'old') return '명함 0형상 · Icehood 수동 · ' + (ST.env === 'raid' ? '레이드 15턴' : '일반 10턴') + ' · 4.0 이전 합본(4.1 이전 판본 최신 우선)';
    return '명함 0형상 · Icehood 수동 · ' + (ST.env === 'raid' ? '레이드 15턴' : '일반 10턴') + ' · 4.1 이후 · ' + (tb.date || '');
  }

  function unitLabel() {
    /* R4 — 단위 문구는 「만•10턴」/「만•15턴」(U+2022 불릿 · 「총딜」·「환산」 없음).
       넘칠 때만 fitLegend()가 왼쪽 글자를 「단위: 만」으로 줄인다. */
    if (ST.branch === 'pung') return '만•15턴';
    if (ST.source === 'baoyu') {
      if (ST.mode === 'auto') return '대표분';
      return ST.env === 'raid' ? '만•15턴' : '만•10턴';
    }
    return ST.env === 'raid' ? '만•15턴' : '만•10턴';
  }

  /* ────────────────────────────── HTML 조각 ────────────────────────────── */
  function faceHTML(ch) {
    var st = faceStyle(ch.nm, ch.img);
    var role = roleOfChar(ch.nm);
    return '<span class="o3face"><i class="o3ig' + (st ? '' : ' unk') + '" data-role="' + esc(role) + '" title="' + esc(ch.nm + (role ? ' · ' + role : '')) + '"' + (st ? ' style="' + st + '"' : '') + '></i>'
      + (ch.eu ? '<b class="o3eu ' + euphClass(ch.eu) + '">' + esc(ch.eu) + '</b>' : '') + '</span>';
  }
  function facesHTML(row) {
    if (!row.chars || !row.chars.length) return '<span class="o3noch">구성 미상</span>';
    return row.chars.slice(0, 4).map(faceHTML).join('');
  }

  function turnSegs(row) {
    /* 1~10턴(청록) + 11~15턴(주황) */
    var out = [], total = row.value;
    if (row.rounds && row.rounds.length) {
      var t10 = row.turns === 15 ? round1(row.per * 10) : total;
      var segs = [];
      row.rounds.forEach(function (v, i) {
        if (v == null) return;
        var tot = (typeof v === 'object') ? ((v.v || 0) + (v.add || 0)) : Number(v) || 0;
        if (!(tot > 0)) return;
        segs.push({ v: tot, lab: (i + 1) + '번째' });
      });
      var s = segs.reduce(function (a, b) { return a + b.v; }, 0);
      if (s > 0) {
        segs.forEach(function (x) { out.push({ v: x.v * t10 / s, lab: x.lab, c: C_TEAL, lt: false }); });
        if (row.turns === 15) out.push({ v: Math.max(0, total - t10), lab: '11~15턴', c: C_ORANGE, lt: true });
        return out;
      }
    }
    if (row.top10 != null && total >= row.top10) {
      out.push({ v: row.top10, lab: '1~10턴', c: C_TEAL, lt: false });
      out.push({ v: Math.max(0, total - row.top10), lab: '11~15턴', c: C_ORANGE, lt: true });
      return out;
    }
    if (row.turns !== 15) { out.push({ v: total, lab: '1~10턴', c: C_TEAL, lt: false }); return out; }
    out.push({ v: total, lab: '턴 자료 없음', c: '#b9b0a0', lt: true, none: true });
    return out;
  }

  function ratioSegs(row) {
    var sh = row.share;
    if (!sh || !sh.length) return null;
    var vals = [], any = false;
    for (var i = 0; i < 4; i++) { var v = Number(sh[i]); if (isNaN(v)) v = null; vals.push(v); if (v > 0) any = true; }
    if (!any) return null;
    var sum = 0; vals.forEach(function (x) { if (x != null) sum += x; });
    var rest = Math.max(0, 100 - sum);
    var segs = [];
    vals.forEach(function (x, i) {
      if (x == null) return;
      segs.push({ v: x, lab: (i + 1) + '번 자리', c: SLOT_C[i], lt: false, pct: x });
    });
    var tags = row.tags || [];
    if (tags.indexOf('계시') >= 0 && rest > 0.01) segs.push({ v: rest, lab: '즉흥주문', c: C_IMP, pct: rest });
    return segs;
  }

  function graphKind() {
    var rows = currentRows();
    if (!rows.length) return 'none';
    if (ST.branch === 'pung') return 'ratio';
    if (ST.source === 'baoyu') return ST.mode === 'auto' ? 'score' : 'turn';
    return ST.env === 'gen' ? 'ratio' : 'turn';
  }

  function legendHTML(rows, kind) {
    /* 색 범례만 남긴다(설명 줄·막대 = … 는 「기준 설명」으로 이동). 단위는 여기 한 번만.
       R3 — 범례는 모바일에서도 한 줄(flex-wrap:nowrap). 비율 보기는 「1번 · 2번 · 3번 · 4번 · 즉흥주문」으로 줄여
       390px 한 줄에 맞춘다. 넘치면 fitLegend()가 왼쪽 단위 글자를 짧게(「단위: 만」) 바꾼다. */
    var ul = unitLabel();
    var uShort = (ul === '대표분') ? '단위: 대표분' : '단위: 만';
    var h = '<span class="o3unit" data-full="단위: ' + esc(ul) + '" data-short="' + esc(uShort) + '">단위: ' + esc(ul) + '</span>';
    if (kind === 'turn') {
      var hasLate = rows.some(function (r) { return r.turns === 15; });
      var hasNone = rows.some(function (r) { return !(r.rounds && r.rounds.length) && r.top10 == null && r.turns === 15; });
      h += '<span class="o3lg"><i style="background:' + C_TEAL + '"></i>1~10턴</span>';
      if (hasLate) h += '<span class="o3lg"><i style="background:' + C_ORANGE + '"></i>11~15턴</span>';
      if (hasNone) h += '<span class="o3lg"><i style="background:#b9b0a0"></i>턴 자료 없음(합계 막대)</span>';
    } else if (kind === 'ratio') {
      h += '<span class="o3lg"><i style="background:' + SLOT_C[0] + '"></i>1번</span>'
        + '<span class="o3lg"><i style="background:' + SLOT_C[1] + '"></i>2번</span>'
        + '<span class="o3lg"><i style="background:' + SLOT_C[2] + '"></i>3번</span>'
        + '<span class="o3lg"><i style="background:' + SLOT_C[3] + '"></i>4번</span>'
        + '<span class="o3lg"><i style="background:' + C_IMP + '"></i>즉흥주문</span>';
      /* R4 — 「비중 자료 없음」 범례 항목 삭제(자료 없는 막대는 1~10턴 청록 C_TEAL 단색 · 기준 설명에 문구 안내) */
    } else if (kind === 'score') {
      h += '<span class="o3lg"><i style="background:' + C_TEAL + '"></i>대표분 (나무계시 = 100 기준)</span>';
    }
    return h;
  }

  /* 02 버전별 레이드 랭킹(rkbar)과 같은 문법 — 회색 트랙 위에 막대 길이 = 값 / 최대값.
     막대 안 숫자(%) 없음 · 세그먼트 구분선 없음(색 경계만). */
  function barHTML(row, kind, max) {
    var segs;
    if (kind === 'ratio') segs = ratioSegs(row);
    else if (kind === 'turn') segs = turnSegs(row);
    else segs = [{ v: row.value, lab: '대표분', c: C_TEAL, lt: false }];
    if (!segs || !segs.length) segs = [{ v: row.value, lab: (kind === 'ratio' ? '비중 자료 없음' : unitLabel()), c: (kind === 'ratio' ? C_TEAL : '#b9b0a0'), lt: true }];
    /* 비율 보기의 share 합은 반올림으로 99~100% 사이 — 합계로 나눠 막대 전체 길이가 딜량 비례(값/최대값)가 되게 맞춘다. */
    var tot = segs.reduce(function (a, b) { return a + (Number(b.v) || 0); }, 0) || 1;
    var outerPct = (max > 0) ? Math.max(0, Math.min(100, (Number(row.value) || 0) / max * 100)) : 0;
    var labTxt = segs.map(function (s) { return s.lab + ' ' + fnum(s.v) + ((kind === 'ratio' && s.pct != null) ? '%' : ''); }).join(' · ');
    var h = '<span class="o3gbar" role="img" aria-label="' + esc(row.name + ' ' + fnum(row.value) + ' — ' + labTxt) + '" title="' + esc(labTxt) + '">';
    segs.forEach(function (s) {
      var w = (Math.max(0, Number(s.v) || 0) / tot) * outerPct;
      if (!(w > 0)) return;
      h += '<i class="o3gseg lt" style="width:' + w.toFixed(3) + '%;background:' + s.c + '"></i>';
    });
    return h + '</span>';
  }

  function rowHTML(row, kind, max, idx) {
    var names = (row.chars && row.chars.length) ? row.chars.map(function (c) { return c.nm; }).join(' · ').replace(/\*/g, '') : '구성 미상';
    return '<div class="o3grow" data-i="' + idx + '">'
      + '<span class="o3gfaces">' + facesHTML(row) + '</span>'
      + '<span class="o3gmeta"><span class="o3grk">' + row.rank + '위</span><span class="o3gsc">' + fnum(row.value) + '</span></span>'
      + barHTML(row, kind, max)
      + '<span class="o3gnames" data-fit="1">' + esc(names) + '</span>'
      + '</div>';
  }

  function detailHTML(row) {
    var h = '<div class="o3det">';
    h += '<div class="o3detrow">' + row.extra.map(function (kv) { return '<span><i>' + esc(kv[0]) + '</i><b>' + esc(kv[1]) + '</b></span>'; }).join('')
      + '<span><i>계열</i><b>' + esc((row.tags || []).join('·') || '—') + '</b></span>'
      + '<span><i>판본</i><b>' + esc(row.ver || '—') + '</b></span>'
      + (row.sample != null ? '<span><i>표본</i><b>' + row.sample + '</b></span>' : '')
      + (row.survivor ? '<span><i>생존</i><b>' + esc(row.survivor) + '</b></span>' : '')
      + '</div>';
    if (row.note) h += '<p class="o3note">' + esc(row.note) + '</p>';
    if (row.roles && row.roles.length) h += '<p class="o3note">역할 — ' + esc(row.roles.join(' · ')) + '</p>';
    return h + '</div>';
  }

  function cardHTML(row, kind, max, idx) {
    var names = (row.chars && row.chars.length) ? row.chars.map(function (c) { return c.nm; }).join(' · ').replace(/\*/g, '') : '구성 미상';
    var h = '<article class="o3card" data-i="' + idx + '" data-open="0">';
    h += '<div class="o3chead" role="button" tabindex="0" aria-expanded="false">';
    h += '<span class="o3crank">' + row.rank + '</span>';
    h += '<span class="o3cfaces">' + facesHTML(row) + '</span>';
    h += '<span class="o3cmain"><span class="o3ctitle">' + esc(row.name) + '</span>'
      + '<span class="o3ctags">' + (row.tags || []).map(function (t) { return '<i>' + esc(t) + '</i>'; }).join('')
      + (row.scoreTag ? '<i class="sc">평점 ' + esc(row.scoreTag) + '</i>' : '')
      + (row.ver ? '<i class="ver">' + esc(row.ver) + '</i>' : '')
      + (row.sample != null ? '<i class="sm">표본 ' + row.sample + '</i>' : '') + '</span>'
      + '<span class="o3cnames" data-fit="1">' + esc(names) + '</span></span>';
    h += '<span class="o3cval"><b>' + fnum(row.value) + '</b><span>' + esc(unitLabel()) + '</span></span>';
    h += '<span class="o3ccaret" aria-hidden="true">▾</span>';
    h += '</div>' + detailHTML(row) + '</article>';
    return h;
  }

  /* ────────────────────────────── 렌더 ────────────────────────────── */
  function btn(act, label, cls) {
    return '<button type="button" class="o3btn' + (cls ? ' ' + cls : '') + '" data-act="' + act + '">'
      + (cls === 'o3badge' ? '' : '<i class="o3sw" aria-hidden="true">⇄</i>') + '<span>' + esc(label) + '</span></button>';
  }
  function badge(label) { return '<span class="o3bdg">' + esc(label) + '</span>'; }

  function barHTMLBtns() {
    var b = '';
    if (ST.branch === 'pung') {
      b += btn('branch', '풀형상');
      b += badge('麒麟Kt');
      b += badge('수동');
      b += badge('레이드');
      b += btn('metric', ST.metric === 'crit' ? '상성' : '비상성');
    } else {
      b += btn('branch', '명함');
      if (ST.source === 'baoyu') {
        b += btn('source', '暴雨科算日记');
        b += btn('mode', ST.mode === 'manual' ? '수동' : '자동');
        if (ST.mode === 'manual') b += btn('env', ST.env === 'raid' ? '레이드' : '일반');
        else b += badge('레이드');
      } else {
        b += btn('source', 'Icehood');
        b += badge('수동');
        b += btn('env', ST.env === 'raid' ? '레이드' : '일반');
        b += btn('era', ST.era === 'new' ? '4.1 이후' : '4.0 이전');
      }
    }
    return b;
  }

  function render() {
    var host = $('#o3v2'); if (!host) return;
    var rows = currentRows();
    var kind = graphKind();
    var max = 0; rows.forEach(function (r) { if (r.value > max) max = r.value; });

    var h = '';
    h += '<div class="o3barline"><div class="o3btns" role="toolbar" aria-label="03 이론 갈래·기준">' + barHTMLBtns();
    h += '<span class="o3sp"></span>';
    h += '<button type="button" class="o3btn o3gear" id="o3gear" aria-haspopup="true" aria-expanded="' + (ST.menu ? 'true' : 'false') + '" aria-label="보기·저장·기준 설명">⚙</button>';
    h += '<div class="o3menu" id="o3menu"' + (ST.menu ? '' : ' hidden') + ' role="menu">'
      + '<button type="button" role="menuitem" data-act="view"><i>⇄</i><span>' + (ST.view === 'list' ? '그래프' : '목록형') + '</span></button>'
      + '<button type="button" role="menuitem" data-act="save"><i>🖼</i><span>사진 저장</span></button>'
      + '<button type="button" role="menuitem" data-act="basis"><i>ⓘ</i><span>기준 설명</span></button>'
      + '</div>';
    h += '</div></div>';

    /* 버튼 아래 설명 줄 없음(「기준 설명」으로 이동) */
    if (ST.basis) {
      h += '<div class="o3basis" id="o3basis"><p class="o3bh">기준 설명</p><ul>'
        + basisLines().map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
    }

    if (ST.view === 'graph') {
      h += '<div class="o3legend" id="o3legend">' + legendHTML(rows, kind) + '</div>';
      h += '<div class="o3glist" id="o3list">'
        + rows.map(function (r, i) { return rowHTML(r, kind, max, i); }).join('') + '</div>';
    } else {
      h += '<div class="o3clist" id="o3list">'
        + rows.map(function (r, i) { return cardHTML(r, kind, max, i); }).join('') + '</div>';
    }
    h += '<p class="o3foot">' + rows.length + '개 파티 · ' + esc(VERSION) + '</p>';
    host.innerHTML = h;
    window.__O3_ROWS = rows;
    fitBar(host);
    fitLegend(host);
    fitNames(host);
    snapBars(host);
  }

  /* ── R3: 버튼 줄(톱니 포함) 한 줄 보장 ──
     모바일 390px에서 Icehood 조합(명함·Icehood·수동·일반·4.1 이후·⚙)이 한 줄에 들어가도록
     CSS(모바일 gap 4px·버튼 padding 8px)를 먼저 쿨고, 그래도 넘치면 단계적으로 좁혀
     톱니가 다음 줄로 내려가지 않게 한다. */
  function barRowWrapped(bt) {
    var ch = bt.children, tops = [], i;
    for (i = 0; i < ch.length; i++) {
      var e = ch[i];
      if (e.classList && e.classList.contains('o3menu')) continue;
      var r = e.getBoundingClientRect(); if (!(r.width > 0) || !(r.height > 0)) continue;
      tops.push(r.top);
    }
    if (!tops.length) return false;
    var mn = Math.min.apply(null, tops), mx = Math.max.apply(null, tops);
    if (mx - mn > 4.5) return true;                     /* 2줄 이상으로 감김(뱃지는 6px 작아 3px 차이) */
    return bt.scrollWidth > bt.clientWidth + 1;          /* 가로 넘침 */
  }
  function fitBar(root) {
    var bt = root.querySelector('.o3btns'); if (!bt) return;
    var btns = bt.querySelectorAll('.o3btn'), badges = bt.querySelectorAll('.o3bdg'), i;
    bt.style.gap = ''; bt.removeAttribute('data-compact');
    for (i = 0; i < btns.length; i++) { btns[i].style.padding = ''; btns[i].style.fontSize = ''; }
    for (i = 0; i < badges.length; i++) { badges[i].style.padding = ''; badges[i].style.fontSize = ''; }
    var tries = [
      null,
      { gap: '4px', pad: '0 8px', bpad: '0 2px' },
      { gap: '3px', pad: '0 7px', bpad: '0 2px' },
      { gap: '3px', pad: '0 6px', bpad: '0 1px', fs: 11.5 },
      { gap: '2px', pad: '0 5px', bpad: '0 1px', fs: 11 },
      { gap: '2px', pad: '0 4px', bpad: '0 1px', fs: 10.5 }
    ];
    for (var k = 0; k < tries.length; k++) {
      var c = tries[k];
      if (c) {
        bt.style.gap = c.gap;
        for (i = 0; i < btns.length; i++) { btns[i].style.padding = c.pad; btns[i].style.fontSize = c.fs ? c.fs + 'px' : ''; }
        for (i = 0; i < badges.length; i++) { badges[i].style.padding = c.bpad; badges[i].style.fontSize = c.fs ? (c.fs - 1) + 'px' : ''; }
      }
      if (!barRowWrapped(bt)) { bt.setAttribute('data-compact', String(k)); bt.removeAttribute('data-wrap'); return; }
    }
    bt.setAttribute('data-compact', 'max');
    bt.setAttribute('data-wrap', '1');
  }

  /* ── R3: 범례 한 줄 보장 ──
     flex-wrap:nowrap이라 넘치면 가로 스크롤이 된다. 넘칠 때만 왼쪽 「단위: …」를 짧게(「단위: 만」) 바꾸고,
     그래도 넘치면 글자를 0.25px씩 졸인다. */
  function fitLegend(root) {
    var lg = root.querySelector('.o3legend'); if (!lg) return;
    var unit = lg.querySelector('.o3unit');
    if (unit) unit.textContent = unit.getAttribute('data-full') || unit.textContent;
    lg.style.fontSize = '';
    lg.removeAttribute('data-short'); lg.removeAttribute('data-fs');
    var over = function () { return lg.scrollWidth > lg.clientWidth + 0.5; };
    if (over() && unit && unit.getAttribute('data-short')) { unit.textContent = unit.getAttribute('data-short'); lg.setAttribute('data-short', '1'); }
    var fs = parseFloat(getComputedStyle(lg).fontSize) || 10.5, guard = 0;
    while (over() && fs > 8 && guard < 16) { fs -= 0.25; lg.style.fontSize = fs + 'px'; guard++; }
    lg.setAttribute('data-fs', String(fs));
    lg.setAttribute('data-overflow', over() ? '1' : '0');
  }

  /* ── R3: 막대 색 비침(서브픽셀 AA 프린지) 제거 ──
     원인: 막대·세그먼트 가장자리가 기기 픽셀 경계에 걸리면(41px 줄 높이 + flex 중앙 정렬 → top 212.578px,
     % 너비 → 327.625px 같은 소수 좌표) Chromium이 채움색을 밝은 트랙/종이 배경과 안티에일리어싱해
     1기기픽셀 짜리 옅은 테두리(분홍 세그먼트 → 옅은 분홍, 청록 세그먼트 → 옅은 연두)를 만든다.
     Chromium은 박스를 정수 CSS px로 스냅해 그리므로, 그 스냅된 위치를 기기 픽셀 경계로 옮기는
     소수 translate만 걸어 준다(정수 DPR에서는 dx·dy가 0이라 아무 일도 없다). */
  function snapBars(root) {
    var dpr = window.devicePixelRatio || 1; if (!(dpr > 0)) return;
    var bars = root.querySelectorAll('.o3gbar'), sy = window.pageYOffset || window.scrollY || 0, sx = window.pageXOffset || window.scrollX || 0;
    for (var i = 0; i < bars.length; i++) {
      var bar = bars[i];
      bar.style.transform = '';
      var r = bar.getBoundingClientRect(); if (!(r.width > 0)) continue;
      var pl = Math.round(r.left + sx), pt = Math.round(r.top + sy);
      var pr = Math.round(r.right + sx), pb = Math.round(r.bottom + sy);
      var dx = (Math.round(pl * dpr) - pl * dpr) / dpr;
      var dy = (Math.round(pt * dpr) - pt * dpr) / dpr;
      if (Math.abs(dx) > 0.0005 || Math.abs(dy) > 0.0005) bar.style.transform = 'translate(' + dx.toFixed(4) + 'px,' + dy.toFixed(4) + 'px)';
      /* 실제로 그려지는 기기픽셀 상자 — 검사용 기록 */
      bar.setAttribute('data-dev', [pl * dpr + dx * dpr, pt * dpr + dy * dpr, pr * dpr + dx * dpr, pb * dpr + dy * dpr].map(function (v) { return v.toFixed(2); }).join(','));
      var _s = bar.querySelectorAll('.o3gseg'), _cum = 0, _w = 0;
      for (var j = 0; j < _s.length; j++) _w += parseFloat(_s[j].style.width) || 0;
      if (_w > 0) {
        var _dev = '';
        for (j = 0; j < _s.length; j++) {
          _cum += parseFloat(_s[j].style.width) || 0;
          _dev += (_cum > 100 ? (pr + dx) : (pl + dx) + ((pr - pl) * _cum / 100)) * dpr + (j < _s.length - 1 ? ',' : '');
        }
        bar.setAttribute('data-seams', _dev);
      }
    }
  }

  /* 이름 잘림 0 — 글씨를 줄여 맞춘다(… 없음) */
  function fitNames(root) {
    var els = root.querySelectorAll('[data-fit]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      el.style.fontSize = '';
      var fs = parseFloat(getComputedStyle(el).fontSize) || 12;
      var guard = 0;
      while (el.scrollWidth > el.clientWidth + 0.5 && fs > 7 && guard < 30) { fs -= 0.5; el.style.fontSize = fs + 'px'; guard++; }
      el.setAttribute('data-fitsz', String(fs));
      el.setAttribute('data-overflow', el.scrollWidth > el.clientWidth + 0.5 ? '1' : '0');
    }
  }

  /* ────────────────────────────── 사진 저장 ────────────────────────────── */
  var _imgCache = {};
  function loadImg(src) {
    if (_imgCache[src]) return _imgCache[src];
    _imgCache[src] = new Promise(function (res, rej) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { rej(new Error('img')); }; im.src = src; });
    return _imgCache[src];
  }
  function savePhoto() {
    var rows = currentRows(); var kind = graphKind();
    /* 02 버전별 랭킹 그래프와 같은 문법: 얇은 막대 + 회색 트랙 + 막대 오른쪽 이름 + 막대 길이 비례 */
    var W = 1080, headH = 112, rowH = 44, footH = 34;
    var H = headH + rows.length * rowH + footH;
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var g = cv.getContext('2d');
    g.fillStyle = '#fbf5e7'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#221d16'; g.font = 'bold 26px sans-serif'; g.fillText('03 이론 · ' + subLine(rows), 24, 44, W - 48);
    g.font = '17px sans-serif'; g.fillStyle = '#6b6151'; g.fillText(rows.length + '개 파티 · 단위 ' + unitLabel() + ' · ' + VERSION, 24, 76);
    var max = 0; rows.forEach(function (r) { if (r.value > max) max = r.value; });
    var jobs = [];
    var FX = 24, S = 34, FG = 4, MX = FX + 148 + 6, MW = 82, BX = MX + MW + 6, NW = 210, GAP = 6, BW = W - 24 - NW - GAP - BX;
    var ROLEC = { '딜러': '#d94b4b', '탱커': '#2e8b7d', '힐러': '#2e8b7d', '서브딜러': '#d98b6a', '서폿': 'rgba(120,88,38,.45)' };
    rows.forEach(function (r, i) {
      var y = headH + i * rowH, fy = y + 5;
      (r.chars || []).slice(0, 4).forEach(function (c, ci) {
        var k = faceKey(c.nm, c.img), dx = FX + ci * (S + FG);
        g.fillStyle = '#f4ebd8'; g.fillRect(dx, fy, S, S);
        if (k) {
          (function (kk, ddx, yy) {
            jobs.push(loadImg(kk.src || ('portraits/p' + kk.s + '.webp')).then(function (im) {
              var cw = im.width / (kk.cols || 6), chh = im.height / (kk.rows || 6);
              g.drawImage(im, kk.c * cw, kk.r * chh, cw, chh, ddx, yy, S, S);
            }).catch(function () { }));
          })(k, dx, fy);
        }
        var rc = ROLEC[roleOfChar(c.nm)] || 'rgba(120,88,38,.30)';
        g.strokeStyle = rc; g.lineWidth = 2; g.strokeRect(dx + 1, fy + 1, S - 2, S - 2);
      });
      g.textAlign = 'right'; g.fillStyle = '#5f5749'; g.font = '10px monospace'; g.fillText(r.rank + '위', MX + MW, y + 18);
      g.fillStyle = '#7d5a21'; g.font = 'bold 12.5px monospace'; g.fillText(fnum(r.value), MX + MW, y + 34); g.textAlign = 'left';
      g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(BX, y + 14, BW, 16);
      var segs = (kind === 'ratio') ? ratioSegs(r) : (kind === 'turn' ? turnSegs(r) : [{ v: r.value, c: C_TEAL }]);
      if (!segs || !segs.length) segs = [{ v: r.value, c: (kind === 'ratio' ? C_TEAL : '#b9b0a0') }];
      var tot = segs.reduce(function (a, b) { return a + (Number(b.v) || 0); }, 0) || 1;
      var outer = max > 0 ? (Number(r.value) || 0) / max * BW : 0;
      var cx = BX;
      segs.forEach(function (s) {
        var w = (Number(s.v) || 0) / tot * outer;
        if (!(w > 0)) return;
        /* R4 — 즉흥주문도 빗금 없이 단색 채우기 */
        g.fillStyle = s.c; g.fillRect(cx, y + 14, w, 16);
        cx += w;
      });
      var nm = ((r.chars || []).map(function (c) { return c.nm; }).join(' · ') || '구성 미상').replace(/\*/g, '');
      var fs = 10.5; g.font = fs + 'px sans-serif';
      while (fs > 7 && g.measureText(nm).width > NW) { fs -= 0.5; g.font = fs + 'px sans-serif'; }
      g.fillStyle = '#5f5749'; g.fillText(nm, BX + BW + GAP, y + 28, NW + 1);
    });
    function done() {
      try {
        cv.toBlob(function (b) {
          var a = document.createElement('a'); a.href = URL.createObjectURL(b);
          a.download = 'reverse1999_03이론_' + ST.branch + '_' + ST.source + '_' + Date.now() + '.png';
          document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
        }, 'image/png');
      } catch (e) { }
    }
    Promise.all(jobs).then(done, done);
    return true;
  }

  /* ────────────────────────────── 이벤트 ────────────────────────────── */
  function onClick(e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
    if (!t) {
      /* 카드 펼침 */
      var hd = e.target.closest ? e.target.closest('.o3chead') : null;
      if (hd) {
        var card = hd.closest('.o3card'); if (!card) return;
        var open = card.getAttribute('data-open') === '1';
        card.setAttribute('data-open', open ? '0' : '1');
        hd.setAttribute('aria-expanded', open ? 'false' : 'true');
        return;
      }
      var gear = e.target.closest ? e.target.closest('#o3gear') : null;
      if (gear) { ST.menu = !ST.menu; render(); return; }
      return;
    }
    var act = t.getAttribute('data-act');
    if (act === 'branch') { ST.branch = ST.branch === 'pung' ? 'myeongham' : 'pung'; }
    else if (act === 'source') { ST.source = ST.source === 'baoyu' ? 'icehood' : 'baoyu'; if (ST.source === 'icehood') ST.mode = 'manual'; }
    else if (act === 'mode') { ST.mode = ST.mode === 'manual' ? 'auto' : 'manual'; }
    else if (act === 'env') { ST.env = ST.env === 'raid' ? 'gen' : 'raid'; }
    else if (act === 'era') { ST.era = ST.era === 'new' ? 'old' : 'new'; }
    else if (act === 'metric') { ST.metric = ST.metric === 'crit' ? 'nocrit' : 'crit'; }
    else if (act === 'view') { ST.view = ST.view === 'list' ? 'graph' : 'list'; ST.menu = false; }
    else if (act === 'save') { ST.menu = false; render(); savePhoto(); return; }
    else if (act === 'basis') { ST.basis = !ST.basis; ST.menu = false; render(); return; }
    ST.menu = false;
    render();
  }

  /* ────────────────────────────── 마운트 ────────────────────────────── */
  var CSS = ''
    + '#panel-b>.subpanel,#panel-b>.subtabs,#panel-b>.apmeta,#panel-b>p.pagenav{display:none!important}'
    + 'body[data-curtab="b"] #dmode{display:none!important}'
    + '#navwrap[data-group="b"] #sub-tabs{display:none!important}'
    + '#o3v2{font-size:13px;color:var(--tx);padding:2px 0 8px}'
    + '#o3v2 .o3barline{position:relative}'
    + '#o3v2 .o3btns{display:flex;flex-wrap:wrap;align-items:center;gap:6px}'
    + '#o3v2 .o3btn{display:inline-flex;align-items:center;gap:5px;min-height:34px;padding:0 12px;border:1px solid var(--line);border-radius:9px;background:var(--panel);color:var(--gold-hi);font:inherit;font-weight:700;cursor:pointer}'
    + '#o3v2 .o3btn .o3sw{font-style:normal;opacity:.85;font-weight:600}'
    + '#o3v2 .o3btn:active{transform:translateY(1px)}'
    + '#o3v2 .o3bdg{display:inline-flex;align-items:center;min-height:26px;padding:0 6px;color:var(--tx-dim);font-size:11.5px;font-weight:600;letter-spacing:.02em}'
    + '#o3v2 .o3sp{flex:1 1 auto}'
    + '#o3v2 .o3gear{width:38px;justify-content:center;padding:0;font-size:16px}'
    + '#o3v2 .o3menu{position:absolute;right:0;top:40px;z-index:30;min-width:150px;padding:6px;border:1px solid var(--line);border-radius:10px;background:var(--panel);box-shadow:0 10px 24px -14px rgba(60,40,0,.5);display:flex;flex-direction:column;gap:2px}'
    + '#o3v2 .o3menu[hidden]{display:none}'
    + '#o3v2 .o3menu button{display:flex;align-items:center;gap:8px;min-height:34px;padding:0 10px;border:0;border-radius:7px;background:transparent;color:var(--tx);font:inherit;font-size:12.5px;text-align:left;cursor:pointer}'
    + '#o3v2 .o3menu button:hover{background:var(--panel2)}'
    + '#o3v2 .o3menu i{font-style:normal;width:16px;text-align:center}'
    + '#o3v2 .o3basis{margin:0 0 10px;padding:10px 12px;border:1px solid var(--line-soft);border-radius:10px;background:var(--panel3)}'
    + '#o3v2 .o3basis .o3bh{margin:0 0 6px;font-weight:700;color:var(--gold-hi);font-size:12px}'
    + '#o3v2 .o3basis ul{margin:0;padding-left:16px}'
    + '#o3v2 .o3basis li{font-size:11.5px;line-height:1.65;color:var(--tx-dim);margin:2px 0}'
    + '#o3v2 .o3legend{display:flex;flex-wrap:nowrap;align-items:center;gap:6px 10px;margin:2px 2px 6px;font-size:11px;color:var(--tx-dim);min-width:0}'
    + '#o3v2 .o3unit{flex:0 0 auto;display:inline-flex;align-items:center;align-self:stretch;margin-right:auto;font-weight:600;color:var(--tx-faint);font-size:10.5px;white-space:nowrap}'
    + '#o3v2 .o3lg{display:inline-flex;align-items:center;gap:5px;white-space:nowrap;flex:0 0 auto}'
    + '#o3v2 .o3lg i{display:inline-block;width:12px;height:12px;border-radius:2px}'
    /* graph rows — 02 버전별 레이드 랭킹 (.rkrow/.rkf/.rkfi/.rkbdg/.rkmeta/.rkbar/.rknm) 1:1 문법 */
    + '#o3v2 .o3glist{display:block}'
    + '#o3v2 .o3grow{display:flex;align-items:center;gap:6px;padding:3px 2px;border-bottom:1px solid var(--line-soft)}'
    + '#o3v2 .o3gfaces{display:flex;gap:4px;flex:none}'
    + '#o3v2 .o3face{position:relative;display:block;width:34px;height:34px;flex:none}'
    + '#o3v2 .o3ig{display:block;width:100%;height:100%;border-radius:5px;border:1px solid var(--line-soft);background-color:var(--panel2);background-repeat:no-repeat}'
    + '#o3v2 .o3ig.unk{border-style:dashed}'
    + '#o3v2 .o3ig[data-role="딜러"]{border-color:#d94b4b;border-width:2px}'
    + '#o3v2 .o3ig[data-role="탱커"],#o3v2 .o3ig[data-role="힐러"]{border-color:#2e8b7d;border-width:2px}'
    + '#o3v2 .o3ig[data-role="서브딜러"]{border-color:#d98b6a;border-width:2px}'
    + '#o3v2 .o3ig[data-role="서폿"]{border-color:var(--line);border-width:2px}'
    + '#o3v2 .o3eu{position:absolute;z-index:2;pointer-events:none;font-style:normal;font-family:var(--f-mono);font-weight:700;font-size:8px;line-height:1.35;padding:0 2px;border-radius:3px;border:1px solid var(--line-hard);background:var(--panel);color:var(--gold-hi);white-space:nowrap;right:-4px;top:-4px}'
    + '#o3v2 .o3eu.e1{color:var(--clr-normal);border-color:var(--clr-normal)}'
    + '#o3v2 .o3eu.e2{color:var(--gold-hi);border-color:var(--gold)}'
    + '#o3v2 .o3noch{display:inline-flex;align-items:center;justify-content:center;width:148px;height:34px;padding:0 8px;border:1px dashed var(--line);border-radius:5px;color:var(--tx-faint);font-size:10.5px;flex:none;box-sizing:border-box}'
    + '#o3v2 .o3gmeta{flex:none;width:82px;text-align:right;line-height:1.15}'
    + '#o3v2 .o3grk{display:block;font-family:var(--f-mono);font-size:10px;color:var(--tx-faint)}'
    + '#o3v2 .o3gsc{display:block;font-family:var(--f-mono);font-size:12.5px;font-weight:700;color:var(--gold-hi);white-space:nowrap}'
    + '#o3v2 .o3gbar{flex:1 1 auto;min-width:60px;display:flex;height:16px;border-radius:3px;overflow:hidden;background:rgba(0,0,0,.07)}'
    + '#o3v2 .o3gseg{display:block;height:100%;min-width:0}'
    + '#o3v2 .o3gnames{display:none}'
    + '@media (min-width:900px){#o3v2 .o3gnames{display:block;flex:0 0 210px;font-size:10.5px;color:var(--tx-faint);white-space:nowrap;overflow:visible}}'
    /* list cards */
    + '#o3v2 .o3clist{display:flex;flex-direction:column;gap:6px}'
    + '#o3v2 .o3card{border:1px solid var(--line-soft);border-radius:10px;background:var(--panel)}'
    + '#o3v2 .o3chead{display:grid;grid-template-columns:auto auto minmax(0,1fr) auto auto;gap:6px 10px;align-items:center;padding:8px 10px;cursor:pointer}'
    + '#o3v2 .o3crank{display:inline-flex;align-items:center;justify-content:center;min-width:26px;height:26px;padding:0 5px;border-radius:7px;background:var(--gold);color:var(--sel-fg,#fdf8ec);font-weight:800;font-size:12.5px}'
    + '#o3v2 .o3cfaces{display:flex;gap:3px}'
    + '#o3v2 .o3cfaces .o3face{width:34px;height:34px}'
    + '#o3v2 .o3cmain{min-width:0;display:flex;flex-direction:column;gap:1px}'
    + '#o3v2 .o3ctitle{font-weight:700;font-size:12.5px;overflow-wrap:anywhere}'
    + '#o3v2 .o3ctags{display:flex;flex-wrap:wrap;gap:4px}'
    + '#o3v2 .o3ctags i{font-style:normal;font-size:9.5px;padding:0 5px;border:1px solid var(--line-soft);border-radius:5px;color:var(--tx-dim);line-height:1.6}'
    + '#o3v2 .o3ctags i.sm{color:var(--tx-faint)}'
    + '#o3v2 .o3ctags i.sc{color:var(--gold-hi);border-color:var(--line);font-weight:700}'
    + '#o3v2 .o3cnames{white-space:nowrap;overflow:visible;font-size:11px;color:var(--tx-dim)}'
    + '#o3v2 .o3cval{text-align:right;line-height:1.15}'
    + '#o3v2 .o3cval b{display:block;font-size:15px;font-weight:800;font-variant-numeric:tabular-nums}'
    + '#o3v2 .o3cval span{display:block;font-size:9px;color:var(--tx-faint);white-space:nowrap}'
    + '#o3v2 .o3ccaret{color:var(--tx-faint);font-size:11px}'
    + '#o3v2 .o3card[data-open="1"] .o3ccaret{transform:rotate(180deg)}'
    + '#o3v2 .o3det{display:none;padding:6px 10px 10px;border-top:1px dashed var(--line-soft)}'
    + '#o3v2 .o3card[data-open="1"] .o3det{display:block}'
    + '#o3v2 .o3detrow{display:flex;flex-wrap:wrap;gap:4px 12px}'
    + '#o3v2 .o3detrow span{font-size:10.5px;color:var(--tx-dim)}'
    + '#o3v2 .o3detrow i{font-style:normal;margin-right:4px;color:var(--tx-faint)}'
    + '#o3v2 .o3detrow b{font-weight:700;color:var(--tx)}'
    + '#o3v2 .o3note{margin:4px 0 0;font-size:10.5px;color:var(--tx-dim);line-height:1.5}'
    + '#o3v2 .o3foot{margin:8px 2px 0;font-size:10px;color:var(--tx-faint)}'
    /* mobile */
    + '@media (max-width:520px){'
    + '#o3v2{font-size:12px}'
    + '#o3v2 .o3btns{gap:4px}'
    + '#o3v2 .o3btn{min-height:32px;padding:0 8px;font-size:12px;gap:3px}'
    + '#o3v2 .o3bdg{font-size:10.5px;padding:0 2px}'
    + '#o3v2 .o3legend{gap:5px 7px;font-size:10.5px;margin:2px 0 5px}'
    + '#o3v2 .o3unit{font-size:10px}'
    + '#o3v2 .o3lg{gap:4px}'
    + '#o3v2 .o3chead{display:flex;flex-wrap:wrap;align-items:center;gap:4px 6px;padding:7px 8px}'
    + '#o3v2 .o3crank{min-width:20px;height:20px;font-size:10.5px;padding:0 4px;flex:none}'
    + '#o3v2 .o3cfaces .o3face{width:24px;height:24px}'
    + '#o3v2 .o3cfaces .o3eu{font-size:7px;line-height:1.35;padding:0 2px;right:-3px;top:-3px}'
    + '#o3v2 .o3cfaces .o3noch{width:auto;height:24px;min-width:88px;font-size:10px}'
    + '#o3v2 .o3cval{margin-left:auto;flex:none}'
    + '#o3v2 .o3cval b{font-size:13px}'
    + '#o3v2 .o3ccaret{display:none}'
    + '#o3v2 .o3cmain{flex:1 1 100%;order:5}'
    + '#o3v2 .o3ctitle{font-size:12px}'
    + '#o3v2 .o3cnames{display:block;margin-top:1px}'
    + '}';

  function mount() {
    if (document.getElementById('o3v2')) return;
    var st = document.createElement('style'); st.id = 'o3v2-css'; st.textContent = CSS;
    document.head.appendChild(st);
    var host = document.getElementById('panel-b'); if (!host) return;
    var box = document.createElement('div'); box.id = 'o3v2';
    host.appendChild(box);
    box.addEventListener('click', onClick);
    applyPatch();
    render();
  }

  function onTab(id) {
    if (id !== 'b') return;
    mount();
    if (!document.getElementById('o3v2')) return;
    applyPatch();
    render();
  }

  function boot() {
    applyPatch();
    try { mount(); } catch (e) { try { console.error('[o3v2]', e); } catch (_) { } }
    try { (window.__tabHooks = window.__tabHooks || []).push(onTab); } catch (e) { }
    /* 창 너비·기기 픽셀비가 바뀌면 버튼 줄·범례 맞춤과 막대 픽셀 정렬을 다시 잡는다 */
    try {
      var _rz = null;
      window.addEventListener('resize', function () {
        clearTimeout(_rz);
        _rz = setTimeout(function () { try { if (document.getElementById('o3v2')) render(); } catch (e) { } }, 120);
      });
    } catch (e) { }
    window.__O3V2 = { version: VERSION, state: ST, render: render, rows: currentRows };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
