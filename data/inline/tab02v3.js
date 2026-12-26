/* tab02v3.js — 2026-12-26 r66: 02 레이드 대개편 (보스별 | 파티별 | 버전별 명함 랭킹)
   - 02 보스별/파티별: TAB02V61(valid06 실측) 기반 · 자동/수동 통합 · 필터 [내 캐릭터만][명함만] · 04 MMR 카드와 같은 골격 · 사진 저장(최대 12줄)
   - 02 버전별 명함 랭킹: window.RANKING_SPECIMENS (랭킹 0~12 병합 4/4 · 852카드) · 근거 .webp lazy 라이트박스 · 다크 템플릿 사진 저장(4칸 고정 · 최대 12줄)
   - r66b (#56742 · #56755): 02 보스별/파티별 카드 → 04 MMR 카드와 동일 골격(순위·계열·점수 · YouTube/Bilibili 버튼 · 역할 테두리 · 광상 우상단 · 딜 비중 펼치기 1~4번 전원)
     · 버전별 명함 랭킹 상단 라벨/설명/범례 제거 · 다크 랭킹 사진 저장에 광상/계약 배지 복구 + 번방 아이콘 1:1 정렬
   - r66e (#56966 · #56971): 02 보스별 '보스 선택' 시트 — 보스마다 실제로 편성된 모든 판(bossMeta().vers 전부 + 4.1~ 상시 로테이션 10종 SSOT.rotation)을 순회해
     각 버전 섹션마다 그 판의 보스 전부를 표시(같은 보스가 여러 판에 나와도 data-sheetboss 는 같은 보스 이름 · 헤더는 고유 보스 수 29 유지)
   - 읽기 전용: 데이터 수정 없음. 제미나이 총괄 R1 조건부 → R2 "판정: 무결 · 설계 승인" 반영본.
*/
(function () {
  'use strict';
  var TAB = window.TAB02V61 || null;
  var RS = window.RANKING_SPECIMENS || null;
  var ARCH = (window.PARTY_ARCH_V61 && window.PARTY_ARCH_V61.combos_map) || {};
  var BOSS3COL = ['#4fd1b5', '#8fb6ff', '#ffa860'];   /* 1번방 · 2번방 · 3번방 */
  var EV_DIR = 'ranking_evidence/';

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return (v === null || v === undefined) ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function n1(v) { var n = Number(v); if (!isFinite(n)) return '—'; var r = Math.round(n * 10) / 10; return r.toLocaleString('ko-KR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
  function n0(v) { var n = Number(v); if (!isFinite(n)) return '—'; return Math.round(n).toLocaleString('ko-KR'); }
  function norm(s) { return String(s == null ? '' : s).replace(/\*/g, '').replace(/^광상\s+/, '').trim(); }
  /* r66c — 카드 이름 1줄 표기: 사용자 확정 약칭 정확히 3종 (#56935) — 04 MMR 과 window.cardDispName 공용 */
  var CARD_SHORT = { '사냥 서약의 마녀 릴리아': '마녀 릴리아', '로렌츠 버터플라이': '로렌츠', '에지오 아디토레': '에지오' };
  function dispName(nm) {
    try { if (typeof window.cardDispName === 'function') return window.cardDispName(nm); } catch (e) {}
    var s = String(nm == null ? '' : nm);
    return CARD_SHORT[s] || s;
  }
  function curTab() { try { return String(document.body.getAttribute('data-curtab') || 'o'); } catch (e) { return 'o'; } }
  function vidHtml(pk) {
    try { if (window.R64V && window.R64V.html) return window.R64V.html(String(pk || '')); } catch (e) {}
    return '<span class="r64vslot"></span>';
  }
  function roleOf(nm) {
    try { var r = (typeof window.roleOf === 'function') ? window.roleOf(nm) : null; if (r && r.length) return String(r[0]); } catch (e) {}
    try { if (window.SSOT && window.SSOT.role) { var x = window.SSOT.role(nm); if (x) return String(x); } } catch (e2) {}
    return '서폿';
  }

  /* ── state ── */
  var ST = {
    own: lsGet('r6v_own', '0') === '1',
    p0: lsGet('r6v_p0', '0') === '1',
    boss: lsGet('r6v_boss', ''),
    q: '',
    pq: '',
    psel: ['', '', '', ''],
    rmode: lsGet('r6v_rmode', '자동') === '수동' ? '수동' : '자동',
    rver: lsGet('r6v_rver', '4.0'),
    rsel: [true, true, true]
  };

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
              if (k && !ICEC[k]) ICEC[k] = sh.slice(0, 4);
            });
          } catch (e) {}
        });
      }
    } catch (e) {}
    return ICEC;
  }
  function theoryShare(names) {
    var m = iceShareMap(), k = baseKey(names), sh = m[k];
    if (!sh) return null;
    var arr = [];
    for (var i = 0; i < names.length && i < 4; i++) arr.push({ n: names[i], p: Number(sh[i]) || 0 });
    if (!arr.length) return null;
    arr.sort(function (a, b) { return b.p - a.p; });
    var sum = 0; arr.forEach(function (x) { sum += x.p; });
    return { sorted: arr, sum: Math.round(sum * 10) / 10, theory: true };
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
    var m = {}, out = [];
    merged(pool).forEach(function (x) { m[x.boss] = (m[x.boss] || 0) + 1; });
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
  function matchQ(names, q) {
    if (!q) return true;
    var toks = String(q).toLowerCase().split(/\s+/).filter(Boolean);
    if (!toks.length) return true;
    var hay = names.join(' ').toLowerCase();
    for (var i = 0; i < toks.length; i++) if (hay.indexOf(toks[i]) < 0) return false;
    return true;
  }

  function faceHtml(nm) {
    var f = null; try { f = (window.SSOT && window.SSOT.faceKey) ? window.SSOT.faceKey(nm) : null; } catch (e) { f = null; }
    var cls = 'm7fi' + (f ? '' : ' unk');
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
    var pool = ST.p0 ? 'off' : 'on';
    var own = ownedInfo(), useOwn = ST.own && own.size > 0;
    var list = merged(pool).filter(function (x) { return x.boss === ST.boss; });
    var rows = [];
    for (var i = 0; i < list.length; i++) {
      var x = list[i], p = parseKey(x.pk), nm = p.names;
      var miss = 0;
      if (useOwn) { for (var j = 0; j < nm.length; j++) if (!own.has(nm[j])) miss++; if (miss > 1) continue; }
      if (!matchQ(nm, ST.q)) continue;
      rows.push({
        pk: x.pk, names: nm, stages: p.stages, arch: ARCH[x.pk] || x.b.archetype || '',
        score: Number(x.s.score_10k) || 0, sid: x.s.sample_id, ver: x.s.version, mode: x.mode,
        dealer: dealerOf(x.pk), video: x.s.video_url || '', url: x.s.source_url || '', miss: miss
      });
    }
    rows.sort(function (a, b) { return (b.score - a.score) || (a.pk < b.pk ? -1 : 1); });
    for (var k = 0; k < rows.length; k++) rows[k].rk = k + 1;
    return rows;
  }

  /* ── 파티별 행 (파티별 최고 기록 · 3보스 합산 병기) ── */
  function partyRows() {
    var pool = ST.p0 ? 'off' : 'on';
    var own = ownedInfo(), useOwn = ST.own && own.size > 0;
    var list = merged(pool), map = {};
    for (var i = 0; i < list.length; i++) {
      var x = list[i], e = map[x.pk] || (map[x.pk] = { pk: x.pk, bosses: {}, best: null });
      var sc = Number(x.s.score_10k) || 0;
      e.bosses[x.boss] = { sc: sc, sid: x.s.sample_id, ver: x.s.version, mode: x.mode, video: x.s.video_url || '', url: x.s.source_url || '' };
      if (!e.best || sc > e.best.sc) e.best = { sc: sc, boss: x.boss, sid: x.s.sample_id, ver: x.s.version, mode: x.mode, dealer: dealerOf(x.pk), video: x.s.video_url || '', url: x.s.source_url || '' };
    }
    var rows = [];
    for (var pk in map) {
      if (!Object.prototype.hasOwnProperty.call(map, pk)) continue;
      var r = map[pk], p = parseKey(pk), nm = p.names, miss = 0;
      if (useOwn) { for (var j = 0; j < nm.length; j++) if (!own.has(nm[j])) miss++; if (miss > 1) continue; }
      if (!matchQ(nm, ST.pq)) continue;
      var okSel = true;
      for (var s = 0; s < 4; s++) { var pick = ST.psel[s]; if (pick && nm.indexOf(pick) < 0) { okSel = false; break; } }
      if (!okSel) continue;
      var bset = [], tot = 0;
      for (var bn in r.bosses) if (Object.prototype.hasOwnProperty.call(r.bosses, bn)) { bset.push(bn); tot += r.bosses[bn].sc; }
      bset.sort(function (a, b) { return r.bosses[b].sc - r.bosses[a].sc; });
      rows.push({
        pk: pk, names: nm, stages: p.stages, arch: ARCH[pk] || '', best: r.best,
        score: r.best.sc, bosscnt: bset.length, bsum: Math.round(tot * 10) / 10,
        dealer: r.best.dealer, ver: r.best.ver, mode: r.best.mode,
        topBoss: bset.slice(0, 3).map(function (bn) { return { boss: bn, sc: r.bosses[bn].sc }; }),
        video: r.best.video, url: r.best.url, miss: miss
      });
    }
    rows.sort(function (a, b) { return (b.score - a.score) || (a.pk < b.pk ? -1 : 1); });
    for (var k = 0; k < rows.length; k++) rows[k].rk = k + 1;
    return rows;
  }

  /* ── 렌더 부품 (04 MMR 카드 골격 그대로) ── */
  function missChip(x) { return x.miss ? '<span class="mv6missn">미보유 ' + x.miss + '명</span>' : ''; }
  function dsBlock(x, isParty, sh, scnt, inTbl) {
    var s = (sh && sh.d && sh.d.sorted) ? sh.d.sorted : [];
    if (!s.length) return '';            /* r66c — 딜 비중 없으면 카드에 › 표시도 두지 않는다 */
    var items = shareItems(x.names, sh), list = '';
    for (var k = 0; k < items.length; k++) {
      var it = items[k], p = it.p;
      var w = (p == null) ? 0 : Math.max(0, Math.min(100, Number(p) || 0));
      var pTxt = (p == null) ? '—' : (Math.round(Number(p) * 10) / 10).toLocaleString('ko-KR') + '%';
      list += '<li><span class="r6vdsno">' + (it.i >= 0 ? (it.i + 1) + '번' : '—') + '</span>'
        + '<span class="r6vdsn" title="' + esc(it.n) + '">' + esc(dispName(it.n)) + '</span>'
        + '<span class="r6vdsb" aria-hidden="true"><i style="width:' + w.toFixed(1) + '%"></i></span>'
        + '<b class="r6vdsp' + (p == null ? ' none' : '') + '">' + pTxt + '</b></li>';
    }
    /* r66c — 하단 표본·버전·영상/원문 줄 삭제(우상단 영상 버튼과 중복). 기본은 접힘 › 표시만 */
    if (inTbl) {
      return '<details class="r6vdsd" data-r6vds="1"><summary class="r6vdschev" aria-label="딜 비중 펼치기" title="딜 비중 펼치기"><span aria-hidden="true">›</span></summary>'
        + '<ol class="r6vdslist">' + list + '</ol></details>';
    }
    return '<button type="button" class="r6vdschev" data-r6vdsbtn="1" aria-expanded="false" aria-label="딜 비중 펼치기" title="딜 비중 펼치기"><span aria-hidden="true">›</span></button>'
      + '<div class="r6vdsopen"><ol class="r6vdslist">' + list + '</ol></div>';
  }
  function cardHtml(x, isParty) {
    var scnt = sampleCount(x.names, isParty ? null : ST.boss);
    var sh = shareFor(x.names, isParty ? null : ST.boss);
    var hasds = !!(sh && sh.d && sh.d.sorted && sh.d.sorted.length);
    var faces = '';
    for (var c = 0; c < 4; c++) {
      var nm = x.names[c] || '';
      if (!nm) { faces += '<span class="mv6cch" aria-hidden="true"><span class="mv6cf"></span><span class="mv6cfn">&nbsp;</span></span>'; continue; }
      var isD = x.dealer && nm === x.dealer;
      var dn = dispName(nm);
      faces += '<span class="mv6cch' + (isD ? ' dealer' : '') + '"><span class="mv6cf">' + faceHtml(nm) + stageOv(x.stages[c]) + '</span><span class="mv6cfn' + (dn.length >= 8 ? ' lg' : '') + '" title="' + esc(nm) + '">' + esc(dn) + '</span></span>';
    }
    return '<div class="mv6card' + (hasds ? ' hasds' : '') + '" data-role="r6vcard" data-party-key="' + esc(x.pk) + '">'
      + '<div class="mv6csum">'
      + '<div class="mv6ctop"><span class="mv6crk">' + x.rk + '</span>' + archHtml(x.arch)
      + '<span class="mv6csc">' + n1(x.score) + '만</span>' + vidHtml(x.pk) + '</div>'
      + '<div class="mv6cfaces">' + faces + '</div>'
      + dsBlock(x, isParty, sh, scnt, false)
      + '</div></div>';
  }
  function rowHtml(x, isParty) {
    var scnt = sampleCount(x.names, isParty ? null : ST.boss);
    var sh = shareFor(x.names, isParty ? null : ST.boss);
    var faces = '', fn = '';
    for (var c = 0; c < x.names.length; c++) {
      var nm = x.names[c]; if (!nm) continue;
      faces += faceHtml(nm);
      fn += (fn ? ' · ' : '') + esc(nm) + stageSpan(nm, x.stages[c]);
    }
    var sub = '딜러 ' + (x.dealer || '미상') + ' · ' + (isParty
      ? (esc(x.best.boss) + ' · v' + esc(x.best.ver || '') + (x.bosscnt > 1 ? ' · 보스 ' + x.bosscnt + '곳 기록' : ''))
      : ('v' + esc(x.ver || '') + (x.mode ? ' · ' + esc(x.mode) : '')));
    return '<tr data-rk="' + x.rk + '" data-party-key="' + esc(x.pk) + '">'
      + '<td class="mv6rk">' + x.rk + '</td>'
      + '<td class="mv6cmb"><span class="mv6cmbin"><span class="mv6tfaces">' + faces + '</span><span class="mv6tnames">'
      + fn + missChip(x) + '<span class="mv6dl">' + sub + '</span></span></span></td>'
      + '<td class="mv6bgs">' + archHtml(x.arch) + '</td>'
      + '<td class="mv6m">' + n1(x.score) + '<small>만</small></td>'
      + '<td>' + scnt + '</td>'
      + '<td class="r6vdsc">' + dsBlock(x, isParty, sh, scnt, true) + '</td>'
      + '<td class="r6vvcell">' + vidHtml(x.pk) + '</td></tr>';
  }
  function renderRows(rows, bodyEl, cardsEl, useOwn) {
    if (!rows.length) {
      if (bodyEl) bodyEl.innerHTML = '<tr class="mv6none"><td colspan="7">' + (useOwn ? '내 캐릭터로 만들 수 있는 파티가 없습니다. (미보유 1명까지 대여 허용)' : '조건에 맞는 파티가 없습니다.') + '</td></tr>';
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

  /* ── 렌더: 보스별 ── */
  function bossBtnHtml() {
    var el = $('r6v-bossbtn'); if (!el) return;
    var ver = bossVer(ST.boss), img = bossImgOf(ST.boss), n = 0;
    try { n = merged(ST.p0 ? 'off' : 'on').filter(function (x) { return x.boss === ST.boss; }).length; } catch (e) {}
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
    var hint = document.querySelector('#panel-r .r6vnote'); if (hint) hint.hidden = !(ST.own && own.size === 0);
    renderRows(rows, $('r6v-bbody'), $('r6v-bcards'), useOwn);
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
  function renderParty() {
    if (!TAB) return;
    fillPick();
    var rows = partyRows();
    var own = ownedInfo(), useOwn = ST.own && own.size > 0;
    var hint = document.querySelector('#panel-n .r6vnote'); if (hint) hint.hidden = !(ST.own && own.size === 0);
    renderRows(rows, $('r6v-pbody'), $('r6v-pcards'), useOwn);
  }

  /* ══════════════ 버전별 명함 랭킹 ══════════════ */
  function rkState() {
    if (!RS || !RS.boards) return null;
    if ((RS.versions || []).indexOf(ST.rver) < 0) ST.rver = '4.0';
    if (RS.modes.indexOf(ST.rmode) < 0) ST.rmode = '자동';
    var bosses = (RS.bosses || {})[ST.rver] || [];
    if (!bosses.length) return null;
    return { ver: ST.rver, mode: ST.rmode, bosses: bosses, board: RS.boards[ST.rver + '|' + ST.rmode] };
  }
  function rkList() {
    var s = rkState(); if (!s || !s.board) return [];
    var cards = s.board.cards || [], pmap = {};
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      if (c[6] === 2 || c[6] === 3) continue;        /* HOLD(2) · SPECIAL(3) 제외 */
      var pk = c[4], bi = c[1], cur = pmap[pk] || (pmap[pk] = {});
      var old = cur[bi];
      if (!old || (old[6] > c[6]) || (old[6] === c[6] && String(c[0]) < String(old[0]))) cur[bi] = c;
    }
    var sel = [0, 1, 2].filter(function (i) { return ST.rsel[i]; });
    if (!sel.length) { sel = [0, 1, 2]; ST.rsel = [true, true, true]; }
    var need = Math.min(2, sel.length);
    var out = [];
    for (var pk2 in pmap) {
      if (!Object.prototype.hasOwnProperty.call(pmap, pk2)) continue;
      var m = pmap[pk2], have = [], total = 0, mx = 0;
      for (var k = 0; k < sel.length; k++) {
        var bi2 = sel[k], cc = m[bi2];
        if (cc) { have.push(bi2); total += Number(cc[3]) || 0; if ((Number(cc[3]) || 0) > mx) mx = Number(cc[3]) || 0; }
      }
      if (have.length < need) continue;
      out.push({ pk: pk2, names: pk2.split('|'), m: m, have: have, total: Math.round(total * 10) / 10, mx: mx });
    }
    out.sort(function (a, b) { return (b.total - a.total) || (b.mx - a.mx) || (a.pk < b.pk ? -1 : 1); });
    for (var q = 0; q < out.length; q++) out[q].rk = q + 1;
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
    if (!s) { var l0 = $('rk-list'); if (l0) l0.innerHTML = '<p class="r6vempty">랭킹 데이터를 불러오지 못했습니다.</p>'; return; }

    /* 보스 3버튼 — 버튼 줄 바로 아래에 그래프가 시작된다 (라벨·설명·범례 없음) */
    var b3 = $('rk-boss3');
    if (b3) {
      var h3 = '';
      for (var b = 0; b < 3; b++) {
        var bn = s.bosses[b] || ('보스 ' + (b + 1));
        h3 += '<button type="button" class="rkbbtn" data-rkb="' + b + '" aria-pressed="' + (ST.rsel[b] ? 'true' : 'false') + '" title="' + esc(bn) + '">'
          + '<span class="rkbo" style="background-color:' + BOSS3COL[b] + '"></span>'
          + '<span class="rkbtxt"><span class="rkbno">' + (b + 1) + '번방</span><span class="rkbn">' + esc(bn) + '</span></span></button>';
      }
      b3.innerHTML = h3;
    }
    var list = rkList();
    var host = $('rk-list');
    if (!host) return;
    if (!list.length) { host.innerHTML = '<p class="r6vempty">선택한 보스에 표시할 랭킹이 없습니다.</p>'; return; }
    var maxTotal = list[0].total || 1;
    var h = '';
    for (var r = 0; r < list.length; r++) {
      var x = list[r], faces = '';
      for (var c = 0; c < 4; c++) {
        var nm = x.names[c] || '';
        var bg = nm ? rkFaceBg(nm) : '';
        var rl = nm ? roleOf(nm) : '';
        faces += '<span class="rkf"><span class="rkfi' + (bg ? '' : ' unk') + '"' + (rl ? ' data-role="' + esc(rl) + '"' : '') + (bg ? ' style="' + bg + '"' : '') + ' title="' + esc(nm + (rl ? ' · ' + rl : '')) + '"></span>'
          + (nm ? rkBadges(nm, x.names) : '') + '</span>';
      }
      var segs = '';
      for (var si = 0; si < x.have.length; si++) {
        var bi = x.have[si], cc = x.m[bi], sc = Number(cc[3]) || 0;
        var w = Math.max(0, sc / maxTotal * 100);
        segs += '<button type="button" class="rkseg2 s' + bi + '" style="width:' + w.toFixed(3) + '%" data-rkshot="' + esc(cc[0]) + '" data-rkrow="' + r + '" data-rkboss="' + bi + '"'
          + ' title="' + esc((bi + 1) + '번방 ' + s.bosses[bi] + ' · ' + n1(sc) + '만 — 근거 이미지 열기') + '"'
          + ' aria-label="' + esc(x.rk + '위 ' + (bi + 1) + '번방 ' + s.bosses[bi] + ' ' + n1(sc) + '만 · 근거 이미지 열기') + '"></button>';
      }
      h += '<div class="rkrow" data-rkrow="' + r + '">'
        + '<span class="rkfaces">' + faces + '</span>'
        + '<span class="rkmeta"><span class="rkrk">' + x.rk + '위</span><span class="rksc">' + n1(x.total) + '</span></span>'
        + '<span class="rkbar" aria-hidden="false">' + segs + '</span>'
        + '<span class="rknm">' + esc(x.names.join(' · ')) + '</span>'
        + '</div>';
    }
    host.innerHTML = h;
  }

  /* ── 근거 .webp 라이트박스 (누른 순간에만 lazy 로딩) ── */
  var LB = null, LBCTX = null;
  function lbEnsure() {
    if (LB) return LB;
    var d = document.createElement('div');
    d.className = 'rk-lb'; d.id = 'rk-lb'; d.hidden = true; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', '근거 이미지');
    d.innerHTML = '<div class="rk-lb-box"><div class="rk-lb-head"><button type="button" class="rk-lb-prev" aria-label="이전 보스 근거">‹</button>'
      + '<b id="rk-lb-title"></b>'
      + '<button type="button" class="rk-lb-next" aria-label="다음 보스 근거">›</button>'
      + '<button type="button" class="rk-lb-close">닫기 ✕</button></div>'
      + '<img class="rk-lb-img" id="rk-lb-img" alt="">'
      + '<div class="rk-lb-cap" id="rk-lb-cap"></div></div>';
    document.body.appendChild(d);
    d.addEventListener('click', function (e) {
      if (e.target === d || (e.target.closest && e.target.closest('.rk-lb-close'))) { lbClose(); return; }
      if (e.target.closest && e.target.closest('.rk-lb-prev')) { lbStep(-1); return; }
      if (e.target.closest && e.target.closest('.rk-lb-next')) { lbStep(1); return; }
    });
    document.addEventListener('keydown', function (e) {
      if (!LB || LB.hidden) return;
      if (e.key === 'Escape') lbClose();
      else if (e.key === 'ArrowLeft') lbStep(-1);
      else if (e.key === 'ArrowRight') lbStep(1);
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
    LBCTX = { bossIdx: bossIdx, shot: shot, list: list };
    var d = lbEnsure();
    var img = d.querySelector('#rk-lb-img');
    img.alt = cur.x.pk + ' · ' + s.bosses[bossIdx] + ' 근거';
    img.src = EV_DIR + 's' + shot + '.webp';           /* ← 클릭 순간에만 로딩 */
    d.querySelector('#rk-lb-title').textContent = cur.x.rk + '위 · ' + s.bosses[bossIdx] + ' · ' + n1(cur.c[3]) + '만';
    var cap = '파티 — ' + cur.x.names.join(' · ') + ' · 딜러 ' + (cur.c[5] || '—') + ' · 근거 카드 ' + (cur.c[6] === 1 ? '(검토 표시 있음)' : '')
      + ' · <a href="' + esc(s.board.url || '') + '" target="_blank" rel="noopener noreferrer">원본 영상(Bilibili) ↗</a>';
    d.querySelector('#rk-lb-cap').innerHTML = cap;
    d.hidden = false;
    try { document.body.style.overflow = 'hidden'; } catch (e) {}
  }
  function lbStep(dir) {
    if (!LBCTX) return;
    var list = LBCTX.list, bi = LBCTX.bossIdx, cur = -1;
    for (var i = 0; i < list.length; i++) { var c = list[i].m[bi]; if (c && String(c[0]) === String(LBCTX.shot)) { cur = i; break; } }
    if (cur < 0) return;
    for (var k = cur + dir; k >= 0 && k < list.length; k += dir) {
      var c2 = list[k].m[bi];
      if (c2) { lbShow(c2[0], bi); return; }
    }
  }
  function lbClose() {
    if (!LB) return;
    LB.hidden = true;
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

  function listPhotoCanvas(page) {
    var K = kit(); if (!K) return null;
    var isParty = curTab() === 'n';
    var rows = isParty ? partyRows() : bossRows();
    if (!rows.length) return null;
    var counts = split12(rows.length), pages = counts.length;
    K.setPages(pages);
    page = Math.min(Math.max(0, page | 0), pages - 1);
    var start = 0; for (var p = 0; p < page; p++) start += counts[p];
    var sl = rows.slice(start, start + counts[page]);
    var W = 1000, PAD = 34, HEAD = 150, FOOT = 62, RH = 66, GAP = 8;
    var H = HEAD + sl.length * (RH + GAP) + FOOT;
    var PC = K.canvas(W, H), c = PC.c, g = PC.g; if (!g) return null;
    var BG = '#0b0e14', PANEL = '#131822', GOLD = '#c9a86c', GOLDHI = '#e9cd93', TX = '#e9e3d6', DIM = '#a1988a', FAINT = '#6d685e';
    var LINE = 'rgba(206,176,118,.28)', LINE2 = 'rgba(206,176,118,.14)';
    var imgs = {}; try { var II = K.imgs(); for (var si in II) if (Object.prototype.hasOwnProperty.call(II, si)) imgs[si] = (II[si].ready && II[si].safe !== false) ? II[si].img : null; } catch (e) {}
    g.fillStyle = BG; g.fillRect(0, 0, W, H);
    if (g.createLinearGradient) { var gr = g.createLinearGradient(0, 0, 0, 360); gr.addColorStop(0, 'rgba(90,110,150,.22)'); gr.addColorStop(1, 'rgba(11,14,20,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, 360); }
    g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    var title = isParty ? '02 레이드 · 파티별 — 최고 점수 순' : ('02 레이드 · 보스별 — ' + (ST.boss || ''));
    g.fillStyle = GOLD; g.font = '700 32px ' + FONT; g.fillText(fitText(g, title, W - PAD * 2 - 170, 32, '700'), PAD, PAD + 34);
    var sub = (isParty ? ('파티별 최고 점수 · ' + (ST.psel.filter(Boolean).length ? '파티원 ' + ST.psel.filter(Boolean).join(' · ') + ' · ' : '')) : ('점수 높은 순 · ' + (ST.boss || '') + ' · '))
      + '자동·수동 통합' + (ST.p0 ? ' · 명함만' : '') + (ST.own ? ' · 내 캐릭터만' : '') + ' · 총 ' + rows.length + '파티';
    g.fillStyle = DIM; g.font = '500 17px ' + FONT; g.fillText(fitText(g, sub, W - PAD * 2 - 170, 17, '500'), PAD, PAD + 64);
    g.fillStyle = FAINT; g.font = '400 16px ' + MONO; g.textAlign = 'right'; g.fillText(K.date(), W - PAD, PAD + 34); g.textAlign = 'left';
    g.strokeStyle = LINE; g.lineWidth = 1; g.beginPath(); g.moveTo(PAD, PAD + 92); g.lineTo(W - PAD, PAD + 92); g.stroke();
    g.fillStyle = GOLD; g.fillRect(PAD, PAD + 91, 72, 2);

    sl.forEach(function (r, i) {
      var y = HEAD + i * (RH + GAP);
      K.rr(g, PAD, y, W - PAD * 2, RH, 9); g.fillStyle = PANEL; g.fill(); g.strokeStyle = LINE2; g.lineWidth = 1; g.stroke();
      g.textAlign = 'center'; g.fillStyle = r.rk <= 3 ? GOLDHI : GOLD; g.font = '700 24px ' + MONO;
      g.fillText(String(r.rk), PAD + 30, y + RH / 2 + 8); g.textAlign = 'left';
      var fx = PAD + 54, fs = 38, fg = 3;
      for (var k = 0; k < 4; k++) {
        var nm = r.names[k] || '';
        if (nm) drawFace(g, imgs, nm, fx + k * (fs + fg), y + (RH - fs) / 2, fs, K.rr, LINE2);
        else { K.rr(g, fx + k * (fs + fg), y + (RH - fs) / 2, fs, fs, 3); g.fillStyle = '#141a24'; g.fill(); }  /* 4칸 고정 */
      }
      var tx = fx + 4 * (fs + fg) + 8, maxT = W - PAD - 132 - tx;
      g.fillStyle = TX; g.font = '700 19px ' + FONT; g.fillText(fitText(g, r.names.join(' · '), maxT, 19, '700'), tx, y + 28);
      var s2 = isParty ? ('딜러 ' + (r.dealer || '미상') + ' · ' + r.best.boss + ' · v' + (r.best.ver || '') + (r.bosscnt > 1 ? ' · 보스 ' + r.bosscnt + '곳 기록' : ''))
        : ('딜러 ' + (r.dealer || '미상') + ' · v' + (r.ver || '') + (r.arch ? ' · ' + r.arch : ''));
      g.fillStyle = DIM; g.font = '400 13.5px ' + FONT; g.fillText(fitText(g, s2, maxT, 13.5, '400'), tx, y + 48);
      g.textAlign = 'right'; g.fillStyle = GOLDHI; g.font = '700 22px ' + MONO; g.fillText(n1(r.score), W - PAD - 14, y + 34);
      g.fillStyle = FAINT; g.font = '400 11px ' + FONT; g.fillText('만', W - PAD - 14, y + 52); g.textAlign = 'left';
    });
    var lab = pages > 1 ? (' · ' + (page + 1) + '/' + pages) : '';
    g.fillStyle = FAINT; g.font = '400 14px ' + MONO;
    g.fillText('Reverse : 1999 · DPR Archive · ' + K.date() + lab, PAD, H - 22);
    g.textAlign = 'right'; g.font = '400 13px ' + FONT;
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
      /* 4칸 초상화 — 고정 좌표 + 광상(우상단)/계약(좌하단) 배지 */
      for (var k = 0; k < 4; k++) {
        var nm = x.names[k] || '';
        var fx = FACEX + k * (FACE + FGAP), fy = y + (ROWH - FACE) / 2;
        if (nm) {
          drawFace(g, imgs, nm, fx, fy, FACE, K.rr, roleCol(nm), 2);
          photoBadges(g, nm, fx, fy, FACE, x.names);
        } else {
          K.rr(g, fx, fy, FACE, FACE, 3); g.fillStyle = 'rgba(255,255,255,.04)'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.08)'; g.stroke();
        }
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
        var nm = kind === 'rank' ? ('리버스1999_버전별명함랭킹_' + ST.rver + '_' + ST.rmode + '_' + K.date() + '.png')
          : ('리버스1999_02_' + (isParty ? '파티별' : '보스별') + '_' + K.date() + '.png');
        var tt = kind === 'rank' ? ('리버스: 1999 · 버전별 명함 랭킹 · ' + ST.rver + '버전 · ' + ST.rmode) : ('리버스: 1999 · 02 레이드 · ' + (isParty ? '파티별' : '보스별'));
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
      var arr = groups[v].arr;
      arr.sort(function (a, b) { return (b.n - a.n) || (a.name < b.name ? -1 : 1); });
      h += '<div class="r6vs-g">v' + esc(v) + ' · ' + arr.length + '개 보스</div>';
      arr.forEach(function (x) {
        var img = bossImgVer(v, x.name);
        h += '<button type="button" class="r6vs-it" data-sheetboss="' + esc(x.name) + '" data-sheetver="' + esc(v) + '" aria-pressed="' + (x.name === ST.boss ? 'true' : 'false') + '">'
          + '<span class="th"' + (img ? ' style="background-image:url(' + esc(img) + ')"' : '') + '></span>'
          + '<span class="nm">' + esc(x.name) + '<span class="n">' + x.n + '개 파티</span></span>'
          + '<span class="v">v' + esc(v) + '</span></button>';
      });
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
      var vh = '';
      (RS.versions || []).forEach(function (v) {
        var bs = (RS.bosses || {})[v] || [];
        vh += '<button type="button" class="r6vs-it" data-rkver="' + esc(v) + '" aria-pressed="' + (v === ST.rver ? 'true' : 'false') + '">'
          + '<span class="nm">' + esc(v) + '버전<span class="n">' + esc(bs.join(' · ')) + '</span></span></button>';
      });
      VSHT.querySelector('#rk-vsheet-b').innerHTML = vh;
      VSHT.querySelector('#rk-vsheet-n').textContent = ' · ' + (RS.versions || []).length + '개 버전';
      VSHT.hidden = false;
    } else VSHT.hidden = true;
  }

  /* ── 이벤트 ── */
  function syncToggles() {
    var ct = curTab();
    var ts = document.querySelectorAll('.r6vt');
    for (var i = 0; i < ts.length; i++) {
      var on = ts[i].getAttribute('data-r6v') === ct;
      ts[i].setAttribute('aria-selected', on ? 'true' : 'false');
      ts[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    var ows = document.querySelectorAll('[data-r6f="own"]'); for (var j = 0; j < ows.length; j++) ows[j].setAttribute('aria-pressed', ST.own ? 'true' : 'false');
    var p0s = document.querySelectorAll('[data-r6f="p0"]'); for (var k = 0; k < p0s.length; k++) p0s[k].setAttribute('aria-pressed', ST.p0 ? 'true' : 'false');
  }
  function toggleDsCard(card) {
    if (!card || !card.querySelector('[data-r6vdsbtn]')) return;
    var on = card.classList.toggle('dso');
    var btn = card.querySelector('[data-r6vdsbtn]');
    if (btn) btn.setAttribute('aria-expanded', on ? 'true' : 'false');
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
        syncToggles(); renderCurrent(); return;
      }
      var ph = t.closest('[data-r6photo]');
      if (ph) { runPhoto(ph.getAttribute('data-r6photo')); return; }
      /* r66c — 딜 비중 펼치기: › 버튼 또는 데이터 있는 카드 탭 (영상 버튼 등은 제외) */
      var chv = t.closest('.r6vdschev[data-r6vdsbtn]');
      if (chv) { toggleDsCard(chv.closest('.mv6card')); return; }
      var mc = t.closest('#r6v-bcards .mv6card.hasds, #r6v-pcards .mv6card.hasds');
      if (mc) { if (t.closest('a,button')) return; toggleDsCard(mc); return; }
      var bb = t.closest('#r6v-bossbtn');
      if (bb) { if (curTab() === 'r') openBossSheet(); return; }
      var vb = t.closest('#rk-verbtn');
      if (vb) { verSheetShow(true); return; }
      var mk = t.closest('#panel-rk [data-rkm]');
      if (mk) { ST.rmode = mk.getAttribute('data-rkm') === '수동' ? '수동' : '자동'; lsSet('r6v_rmode', ST.rmode); rkRender(); return; }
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
      if (t.closest('#r6v-pclr')) { ST.psel = ['', '', '', '']; fillPick(); renderParty(); return; }
    });
    document.addEventListener('change', function (e) {
      var t = e.target;
      if (t && t.getAttribute && t.getAttribute('data-pslot') != null) {
        ST.psel[Number(t.getAttribute('data-pslot'))] = t.value || '';
        renderParty();
      }
    });
    document.addEventListener('input', function (e) {
      var t = e.target;
      if (!t || !t.id) return;
      if (t.id === 'r6v-q') { ST.q = t.value || ''; if (curTab() === 'r') renderBoss(); }
      else if (t.id === 'r6v-pq') { ST.pq = t.value || ''; if (curTab() === 'n') renderParty(); }
    });
  }

  /* ── 부트 ── */
  function init() {
    bind();
    syncToggles();
    if (curTab() === 'r') renderBoss();
    else if (curTab() === 'n') renderParty();
    else if (curTab() === 'rk') rkRender();
  }
  window.__tabHook = function () { renderCurrent(); };
  window.__tab02v3 = { render: renderCurrent, state: ST, rkList: rkList, bossRows: bossRows, partyRows: partyRows, shareFor: shareFor };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
