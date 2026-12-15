/* ============================================================================
 * mgmt_ui.js — v11 2·3·4단계 표본 관리 화면 (08 비고 안 #mgmt)
 * 데이터 읽기: data/v10_6_r2/dataset.js (window.PICKLE_DATASET_REGISTRY)
 * 규칙·채번·검증·리포트: data/v10_6_r2/specimen_engine.js (window.SpecimenEngine)
 * 수정은 localStorage(pickle.v11.mgmt.v1)에만 기록. 원본 JSON 무수정.
 * ========================================================================== */
(function () {
  'use strict';
  var E = window.SpecimenEngine;
  if (!E) { var b0 = document.getElementById('mgmt-badge'); if (b0) b0.textContent = '엔진 로드 실패'; return; }

  var D = null, ST = null, DER = null, DATASET = null;
  var SEL = null;                 // 선택된 sample_id
  var LIMIT = 40;
  var FILTER = { q: '', card: '', euph: 'all', arch: '', boss: '', sort: 'no' };
  var QLIMIT = 60;
  var TAB = 'list';
  var storageOk = true;

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function num(n) { return (n == null || n === '') ? '—' : Number(n).toLocaleString('ko-KR'); }
  function pct(a, b) { return b ? Math.round(a / b * 100) + '%' : '—'; }
  function safeStorage() {
    try { var k = '__v11_probe__'; window.localStorage.setItem(k, '1'); window.localStorage.removeItem(k); return window.localStorage; }
    catch (e) { storageOk = false; return null; }
  }
  function stamp() { var d = new Date(); function p(x) { return (x < 10 ? '0' : '') + x; } return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()); }

  /* ── 데이터 준비 ─────────────────────────────────────────────────────── */
  function boot() {
    var reg = window.PICKLE_DATASET_REGISTRY || {};
    var d = reg['v10.6-r3'] || reg['v10.6-r2'];
    if (!d) { $('mgmt-badge').textContent = '데이터 로드 실패'; $('m-list').innerHTML = '<p class="mempty">data/v10_6_r2/dataset.js 를 읽지 못했습니다.</p>'; return; }
    DATASET = {
      parties: d.parties || [], specimens: d.specimens || [],
      characters: d.characters || [], bosses: d.bosses || [],
      unregistered_characters: d.unregistered_characters || [],
      expected: d.expected || d.counts || { parties: 298, specimens: 1598, characters: 142, bosses: 29 },
      meta: { dataset_version: d.dataset_version, schema_version: d.schema_version, snapshot_id: d.snapshot && d.snapshot.snapshot_id }
    };
    D = DATASET;
    ST = new E.Store(D, { storage: safeStorage(), key: E.STATE_KEY });
    recompute();
    buildSelects();
    bind();
    renderAll();
    if (!storageOk) note('이 브라우저에서는 localStorage를 쓸 수 없어 수정이 이 화면에만 유지됩니다.');
  }
  function recompute() { DER = E.derive(D, ST); }

  function euphOf(sid) {
    var arr = DER.euphoria.specimen_slots.filter(function (x) { return x.sample_id === sid; });
    var u = 0, c = 0, f = 0;
    arr.forEach(function (x) { if (x.tier === 'unknown') u++; else if (x.tier === 'candidate') c++; else f++; });
    return { unknown: u, candidate: c, confirmed: f, total: arr.length, slots: arr };
  }
  function cardOf(sid) { return DER.card.specimens[sid] || { effective: 'unknown', basis: '' }; }
  function partyOf(pid) { return ST.getParty(pid) || { party_id: pid, party_name: '', slots: [], party_archetype: '' }; }
  function dealerOf(s) {
    var m = (s.members || []).filter(function (x) { return x.position === '딜러'; })[0] || (s.members || [])[0];
    return m ? m.character_name : '—';
  }

  /* ── 필터·목록 ───────────────────────────────────────────────────────── */
  function filtered() {
    var q = FILTER.q.trim().toLowerCase();
    var rows = ST.specimens();
    var out = rows.filter(function (s) {
      var c = cardOf(s.sample_id);
      if (FILTER.card && c.effective !== FILTER.card) return false;
      if (FILTER.euph !== 'all') {
        var eu = euphOf(s.sample_id);
        if (FILTER.euph === 'only' && eu.unknown === 0) return false;
        if (FILTER.euph === 'hide' && eu.unknown > 0) return false;
      }
      var p = partyOf(s.party_id);
      if (FILTER.arch && p.party_archetype !== FILTER.arch) return false;
      if (FILTER.boss && s.boss_name !== FILTER.boss) return false;
      if (q) {
        var hay = [s.sample_id, s.party_id, p.party_name, s.boss_name, s.version, s.source_record_id,
          (s.members || []).map(function (m) { return m.character_name || ''; }).join(' ')].join(' ').toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
    var k = FILTER.sort;
    out.sort(function (a, b) {
      if (k === 'no') return E.numOf(a.sample_id) - E.numOf(b.sample_id);
      if (k === 'no-desc') return E.numOf(b.sample_id) - E.numOf(a.sample_id);
      if (k === 'score') return (Number(b.total_damage) || -1) - (Number(a.total_damage) || -1);
      if (k === 'party') return String(a.party_id).localeCompare(String(b.party_id)) || (E.numOf(a.sample_id) - E.numOf(b.sample_id));
      return 0;
    });
    return out;
  }

  function renderList() {
    var rows = filtered();
    var show = rows.slice(0, LIMIT);
    var h = show.map(function (s) {
      var c = cardOf(s.sample_id), eu = euphOf(s.sample_id), p = partyOf(s.party_id);
      var cardLabel = { yes: '명함', no: '비명함', unknown: '미확인', conflict: '충돌' }[c.effective] || c.effective;
      return '<button type="button" class="mrow" data-sid="' + esc(s.sample_id) + '"' + (SEL === s.sample_id ? ' aria-current="true"' : '') + '>'
        + '<span class="mno">' + esc(s.sample_id) + '</span>'
        + '<span class="mparty"><b>' + esc(s.party_id) + '</b> ' + esc(p.party_name || '') + '</span>'
        + '<span class="mmain">' + esc(dealerOf(s)) + ' · ' + esc(s.boss_name || s.raid_name || '보스 미상') + '</span>'
        + '<span class="mmeta">' + esc(s.version || '버전 미상') + ' · ' + esc(s.mode || '모드 미상') + '</span>'
        + '<span class="mbadges"><i class="mbadge ' + esc(c.effective) + '">' + esc(cardLabel) + '</i>'
        + (eu.unknown ? '<i class="mbadge eu">광상?' + eu.unknown + '</i>' : '')
        + (s.merged_into ? '<i class="mbadge">병합</i>' : '') + '</span></button>';
    }).join('');
    $('m-list').innerHTML = h || '<p class="mempty">조건에 맞는 표본이 없습니다.</p>';
    $('m-more').hidden = rows.length <= LIMIT;
    $('m-more').textContent = '더 보기 (' + Math.min(LIMIT, rows.length) + ' / ' + num(rows.length) + ')';
    var cc = DER.card.counts;
    $('m-count').textContent = '표시 ' + num(show.length) + ' / ' + num(rows.length) + '건'
      + ' · 전체 표본 ' + num(D.specimens.length)
      + ' · 명함 충돌 ' + ((cc.parties.conflict || 0) + (cc.specimens.conflict || 0))
      + ' · 명함 미확인(표본) ' + (cc.specimens.unknown || 0)
      + ' · 광상 미확인(표본 슬롯) ' + DER.euphoria.counts.specimen_slots.unknown;
  }

  /* ── 상세 ───────────────────────────────────────────────────────────── */
  var EUPH_OPTS = [['BASE', 'BASE(미광상)'], ['1광상', '1광상'], ['2광상', '2광상'], ['', '미확인']];
  function selOpts(list, cur) {
    return list.map(function (o) { return '<option value="' + esc(o[0]) + '"' + ((cur || '') === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('');
  }
  function tierBadge(t) {
    var lab = { confirmed: '확정', candidate: '후보', unknown: '미확인' }[t] || t;
    return '<i class="mtier ' + esc(t) + '">' + esc(lab) + '</i>';
  }
  function renderDetail() {
    var host = $('m-detail');
    if (!SEL) { host.innerHTML = '<p class="mempty">목록에서 표본을 선택하면 상세·수정 화면이 열립니다.</p>'; return; }
    var s = ST.getSpecimen(SEL);
    if (!s) { host.innerHTML = '<p class="mempty">표본을 찾을 수 없습니다.</p>'; return; }
    var p = partyOf(s.party_id), c = cardOf(SEL), eu = euphOf(SEL);
    var h = '<div class="mdhead"><b>' + esc(SEL) + '</b><span class="mdsub">' + esc(s.party_id) + ' · ' + esc(p.party_name || '') + '</span>'
      + '<i class="mbadge ' + esc(c.effective) + '">명함 ' + esc(c.effective) + '</i>'
      + (s.merged_into ? '<i class="mbadge">병합→' + esc(s.merged_into) + '</i>' : '')
      + (s.deleted ? '<i class="mbadge conflict">논리 삭제</i>' : '') + '</div>';
    h += '<div class="mdgrid">'
      + '<div><b>소속 파티</b><span>' + esc(s.party_id) + (p.party_archetype ? ' · ' + esc(p.party_archetype) : '') + '</span></div>'
      + '<div><b>표본 종류 / 검증</b><span>' + esc(s.sample_type) + ' · ' + esc(s.verification_status) + '</span></div>'
      + '<div><b>보스 / 버전</b><span>' + esc(s.boss_name || s.raid_name || '—') + ' · ' + esc(s.version || '미상') + '</span></div>'
      + '<div><b>서버 / 모드</b><span>' + esc(s.server || '—') + ' · ' + esc(s.mode || '—') + (s.rank ? ' · ' + esc(s.rank) : '') + '</span></div>'
      + '<div><b>상성</b><span>' + (s.dealer_afflatus_hit === true ? '딜러 상성 적중' : s.dealer_afflatus_hit === false ? '상성 아님' : '미상') + ' · ' + esc(s.dealer_afflatus_status || '—') + '</span></div>'
      + '<div><b>수치</b><span>총피해 ' + num(s.total_damage) + (s.total_damage == null ? '' : ' (만 ' + (s.total_damage / 10000).toFixed(1) + ')')  + ' · 정밀도 ' + esc(s.score_precision || '—') + ' · DPR ' + num(s.dpr) + '</span></div>'
      + '<div><b>명함 근거</b><span>' + esc(c.basis) + '</span></div>'
      + '<div><b>광상 3단계</b><span>확정 ' + eu.confirmed + ' · 후보 ' + eu.candidate + ' · 미확인 ' + eu.unknown + '</span></div>'
      + '</div>';
    if (s.note) h += '<p class="mmemo">' + esc(s.note) + '</p>';
    if (s.source_urls && s.source_urls.length) {
      h += '<p class="mmemo">출처: ' + s.source_urls.map(function (u) { return '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(u.replace(/^https?:\/\//, '').slice(0, 46)) + '</a>'; }).join(' · ') + (s.source_record_id ? ' · ' + esc(s.source_record_id) : '') + '</p>';
    } else if (s.source_record_id) {
      h += '<p class="mmemo">출처 기록: ' + esc(s.source_record_id) + '</p>';
    }
    // 파티원 4인 + 수정
    h += '<div class="mdsec">파티원 4인 · 수정 <i>변경 즉시 저장 · 이력 기록</i></div><div class="mslots">';
    var slots = eu.slots.slice().sort(function (a, b) { return a.slot_no - b.slot_no; });
    slots.forEach(function (x) {
      var m = (s.members || []).filter(function (y) { return y.slot_no === x.slot_no; })[0] || { position: null };
      h += '<div class="mslot">'
        + '<span class="sn">' + x.slot_no + '</span>'
        + '<span class="nm">' + esc(x.character_name || '미확인') + '<small>' + tierBadge(x.tier) + ' ' + esc(x.basis) + '</small></span>'
        + '<select data-mfield="euph" data-slot="' + x.slot_no + '" aria-label="' + esc(x.character_name || '') + ' 광상">' + selOpts(EUPH_OPTS, x.state || '') + '</select>'
        + '<select data-mfield="pos" data-slot="' + x.slot_no + '" aria-label="' + esc(x.character_name || '') + ' 포지션">' + selOpts([['딜러', '딜러'], ['서폿', '서폿'], ['탱커', '탱커'], ['', '—']], m.position || '') + '</select>'
        + '<span class="radio"><input type="radio" name="mdealer" data-mfield="dealer" data-slot="' + x.slot_no + '"' + (m.position === '딜러' ? ' checked' : '') + ' aria-label="딜러 지정"></span>'
        + '</div>';
    });
    h += '</div>';
    // 명함 상태 수정
    h += '<div class="mdsec">명함 상태</div><div class="mslot" style="grid-template-columns:minmax(0,1fr) 118px">'
      + '<span class="nm">' + esc(c.effective) + '<small>' + esc(c.basis) + '</small></span>'
      + '<select data-mfield="card" aria-label="명함 상태">' + selOpts([['yes', 'yes 명함'], ['no', 'no 비명함'], ['unknown', 'unknown 미확인'], ['conflict', 'conflict 충돌']], c.effective) + '</select>'
      + '</div>';
    // 이력
    var hist = ST.history({ target_id: SEL }).slice(0, 6);
    h += '<div class="mdsec">변경 이력 <i>' + ST.history({ target_id: SEL }).length + '건</i></div>';
    h += hist.length ? '<div class="mhist">' + hist.map(function (c0) {
      return '<div><b>' + esc(String(c0.at).replace('T', ' ').slice(0, 19)) + '</b> ' + esc(c0.field) + (c0.slot_no ? ' #' + c0.slot_no : '') + ' : ' + esc(String(c0.before)) + ' → ' + esc(String(c0.after)) + '</div>';
    }).join('') + '</div>' : '<p class="miu">이 표본의 변경 이력이 없습니다.</p>';
    // 조치
    if (!s.deleted) {
      h += '<div class="mact"><input id="m-merge-to" type="text" placeholder="병합 대상 SMP" aria-label="병합 대상">'
        + '<button type="button" class="mbtn sm" id="m-merge">병합(merged_into)</button>'
        + '<button type="button" class="mbtn sm danger" id="m-del" data-arm="0">논리 삭제</button></div>'
        + '<p class="miu" id="m-actnote">삭제는 번호를 반환하지 않습니다(deleted:true). 병합은 이 표본을 대상 표본으로 연결합니다.</p>';
    }
    host.innerHTML = h;
  }

  /* ── conflict 큐 ─────────────────────────────────────────────────────── */
  function renderQueue() {
    var q = DER.queue;
    var h = '<div class="mstat">'
      + '<div><b>' + (q.party_conflict.length + q.card_conflict.length) + '</b><span>명함 충돌</span></div>'
      + '<div><b>' + (q.party_unknown.length + q.card_unknown.length) + '</b><span>명함 미확인</span></div>'
      + '<div><b>' + num(DER.euphoria.counts.specimen_slots.unknown) + '</b><span>광상 미확인 슬롯</span></div>'
      + '<div><b>' + num(DER.euphoria.counts.specimen_slots.candidate) + '</b><span>광상 후보 슬롯</span></div>'
      + '</div>';
    h += '<p class="mmemo">확정 버튼은 저장을 막지 않고 상태만 전이시킵니다(플래그 + 검토 큐). 모든 확정은 이력에 남고, 원문 근거가 없는 항목은 미확인으로 남깁니다.</p>';
    h += '<div class="mqgrid">';
    // 1) 파티 명함 conflict
    h += '<div class="mpane"><h4>명함 conflict — 파티 <b>' + q.party_conflict.length + '</b></h4>';
    h += q.party_conflict.length ? q.party_conflict.map(function (pid) {
      return queueCardRow('party', pid, DER.card.parties[pid].basis);
    }).join('') : '<p class="mempty">없음 — 목표(0건) 달성</p>';
    h += '</div>';
    // 2) 표본 명함 conflict
    h += '<div class="mpane"><h4>명함 conflict — 표본 <b>' + q.card_conflict.length + '</b></h4>';
    h += q.card_conflict.length ? q.card_conflict.map(function (id) { return queueCardRow('specimen', id, DER.card.specimens[id].basis); }).join('') : '<p class="mempty">없음</p>';
    h += '</div>';
    // 3) 파티 명함 unknown
    h += '<div class="mpane"><h4>명함 unknown — 파티 <b>' + q.party_unknown.length + '</b></h4>';
    h += q.party_unknown.length ? q.party_unknown.map(function (pid) { return queueCardRow('party', pid, DER.card.parties[pid].basis); }).join('') : '<p class="mempty">없음</p>';
    h += '</div>';
    // 4) 표본 명함 unknown
    h += '<div class="mpane"><h4>명함 unknown — 표본 <b>' + q.card_unknown.length + '</b></h4>';
    h += q.card_unknown.length ? q.card_unknown.map(function (id) { return queueCardRow('specimen', id, DER.card.specimens[id].basis); }).join('') : '<p class="mempty">없음</p>';
    h += '</div>';
    h += '</div>';
    // 5) 광상 미확인
    var unk = DER.euphoria.specimen_slots.filter(function (x) { return x.tier === 'unknown'; });
    var cand = DER.euphoria.specimen_slots.filter(function (x) { return x.tier === 'candidate'; });
    h += '<div class="mpane" style="margin-top:8px"><h4>광상 미확인 — 표본 슬롯 <b>' + num(unk.length) + '</b> <i style="font-style:normal;font-size:9px;color:var(--tx-faint)">상위 ' + Math.min(QLIMIT, unk.length) + '개 표시 · 후보 ' + num(cand.length) + '슬롯</i></h4>';
    h += unk.length ? unk.slice(0, QLIMIT).map(function (x) {
      return '<div class="mqitem"><b>' + esc(x.sample_id) + '</b><span>' + esc(x.party_id) + ' · ' + esc(x.character_name || '미확인') + ' — ' + esc(x.basis) + '</span>'
        + '<span class="mqacts">' + euphBtns(x.sample_id, x.slot_no) + '</span></div>';
    }).join('') : '<p class="mempty">없음</p>';
    h += '</div>';
    $('mv-queue').innerHTML = h;
    $('mt-q-n').textContent = (q.party_conflict.length + q.card_conflict.length + q.party_unknown.length + q.card_unknown.length);
  }
  function queueCardRow(kind, id, basis) {
    var p = kind === 'party' ? DER.card.parties[id] : DER.card.specimens[id];
    var label = kind === 'party' ? id : id;
    return '<div class="mqitem"><b>' + esc(label) + '</b><span>' + esc(p.effective) + ' · ' + esc(basis || '') + '</span>'
      + '<span class="mqacts">'
      + '<button type="button" class="mbtn sm" data-qcard="' + esc(kind) + '|' + esc(id) + '|yes">명함</button>'
      + '<button type="button" class="mbtn sm" data-qcard="' + esc(kind) + '|' + esc(id) + '|no">비명함</button>'
      + '<button type="button" class="mbtn sm" data-qcard="' + esc(kind) + '|' + esc(id) + '|unknown">보류</button>'
      + '</span></div>';
  }
  function euphBtns(sid, slot) {
    return ['BASE', '1광상', '2광상'].map(function (v) {
      return '<button type="button" class="mbtn sm" data-qeuph="' + esc(sid) + '|' + slot + '|' + v + '">' + esc(v === 'BASE' ? 'BASE' : v) + '</button>';
    }).join('') + '<button type="button" class="mbtn sm" data-qeuph="' + esc(sid) + '|' + slot + '|">유지</button>';
  }

  /* ── 검증 ───────────────────────────────────────────────────────────── */
  function renderVerify() {
    var v = E.validate(D, ST);
    var st = ST.state;
    var h = '';
    if (v.fatal) {
      h += '<p class="mfatal">치명 오류 — 데이터 반영을 중단합니다. 아래 FAIL 항목을 확인하세요.</p>';
    }
    h += '<div class="mstat">'
      + '<div><b>' + (v.passed ? 'PASS' : 'FAIL') + '</b><span>자동 검사</span></div>'
      + '<div><b>' + esc(E.pad(st.numbering.next_seq)) + '</b><span>다음 표본 번호</span></div>'
      + '<div><b>' + num((st.numbering.allocated || []).length) + '</b><span>관리 UI 발급 번호</span></div>'
      + '<div><b>' + num(Object.keys(st.deleted.specimen).length) + ' / ' + num(Object.keys(st.merged.specimen).length) + '</b><span>논리 삭제 / 병합</span></div>'
      + '</div>';
    h += '<table class="mchecktab"><thead><tr><th>검사</th><th>결과</th><th>상세</th></tr></thead><tbody>'
      + v.checks.map(function (c) {
        return '<tr><td>' + esc(c.label) + '</td><td class="r ' + (c.pass ? 'pass' : 'fail') + '">' + (c.pass ? 'PASS' : 'FAIL') + '</td><td>' + esc(c.detail) + '</td></tr>';
      }).join('') + '</tbody></table>';
    h += '<p class="mmemo">검사 시각 ' + esc(String(v.checked_at).replace('T', ' ').slice(0, 19)) + ' · 검사 대상 파티 ' + num(v.counts.parties) + ' · 표본 ' + num(v.counts.specimens) + ' · 캐릭터 ' + num(v.counts.characters) + ' · 보스 ' + num(v.counts.bosses)
      + '. 관리 레이어: 추가 ' + num((v.store_stats || {}).added) + ' · 논리 삭제 ' + num((v.store_stats || {}).deleted) + ' · 병합 ' + num((v.store_stats || {}).merged) + ' · 다음 번호 ' + esc((v.store_stats || {}).next)
      + '. 채번 규칙: 신규는 ' + esc(E.pad(st.numbering.next_seq)) + '부터, 삭제는 논리 삭제(번호 반환 없음), 병합은 merged_into. 이 검사는 CLI(<code>tools/validate_v11.py</code>)와 같은 엔진 코드를 씁니다.</p>';
    h += '<div class="mact"><button type="button" class="mbtn" id="m-recheck">다시 검사</button><button type="button" class="mbtn" id="m-testadd">채번 자체 시험(추가 3건 → 즉시 논리 삭제)</button></div>';
    h += '<p class="miu" id="m-testnote"></p>';
    // 4단계: 생성된 파생 데이터(확정/후보/미확인) 요약과 화면 계산 대조
    var sum = window.V11_RESOLUTION_SUMMARY;
    if (sum) {
      var live = { sp: DER.euphoria.counts.specimen_slots, pa: DER.euphoria.counts.party_slots, cp: DER.card.counts.parties, cs: DER.card.counts.specimens };
      var fs = sum.euphoria_counts || {}, fc = sum.card_counts || {};
      var same = fs.specimen_slots && fs.specimen_slots.unknown === live.sp.unknown && fs.specimen_slots.candidate === live.sp.candidate
        && fs.party_slots && fs.party_slots.unknown === live.pa.unknown && fs.party_slots.candidate === live.pa.candidate
        && (fc.parties || {}).conflict === (live.cp.conflict || 0) && (fc.specimens || {}).unknown === (live.cs.unknown || 0);
      h += '<div class="mdsec">데이터 파일 요약 대조 <i>data/v10_6_r2/resolution_v11.json</i></div>'
        + '<p class="mmemo"><b class="' + (same ? 'mok' : 'mfail') + '" style="color:' + (same ? '#7fe3da' : '#f4553c') + '">' + (same ? '일치 PASS' : '불일치 FAIL') + '</b> — 파일 생성 ' + esc(String(sum.generated_at || '').replace('T', ' ').slice(0, 19))
        + ' · 파일 기준 표본 광상 미확인 ' + num(((fs.specimen_slots || {}).unknown)) + ' / 후보 ' + num(((fs.specimen_slots || {}).candidate))
        + ' · 화면 계산 미확인 ' + num(live.sp.unknown) + ' / 후보 ' + num(live.sp.candidate)
        + '. 관리 UI 에서 항목을 수정하면 파일 요약과 달라질 수 있으며, 그때는 <code>tools/report_unresolved.py</code> 를 다시 실행해 파일을 갱신합니다.</p>';
    } else {
      h += '<p class="mmemo">데이터 파일 요약(resolution_v11_summary.js)이 없습니다. <code>tools/report_unresolved.py</code> 로 생성하세요.</p>';
    }
    $('mv-verify').innerHTML = h;
  }

  /* ── 리포트 ─────────────────────────────────────────────────────────── */
  function renderReport() {
    var r = E.buildReport(D, ST);
    window.__v11LastReport = r.text;
    $('mv-report').innerHTML = '<div class="mact" style="margin:0 0 6px"><button type="button" class="mbtn" id="m-reg">다시 생성</button>'
      + '<button type="button" class="mbtn" id="m-copy">복사(전문 선택)</button><button type="button" class="mbtn" id="m-dl">.md 내려받기</button>'
      + '<span class="miostatus" id="m-rep-note">사이트 내 리포트 — CLI <code>tools/report_unresolved.py</code> 와 같은 규칙</span></div>'
      + '<pre class="mreport" id="m-rep-body">' + esc(r.text) + '</pre>';
  }

  /* ── 공통 렌더 ───────────────────────────────────────────────────────── */
  function summaryState() {
    var sum = window.V11_RESOLUTION_SUMMARY;
    if (!sum) return { state: 'missing' };
    var fs = sum.euphoria_counts || {}, fc = sum.card_counts || {};
    var live = { sp: DER.euphoria.counts.specimen_slots, pa: DER.euphoria.counts.party_slots, cp: DER.card.counts.parties, cs: DER.card.counts.specimens };
    var same = fs.specimen_slots && fs.specimen_slots.unknown === live.sp.unknown && fs.specimen_slots.candidate === live.sp.candidate
      && fs.party_slots && fs.party_slots.unknown === live.pa.unknown && fs.party_slots.candidate === live.pa.candidate
      && (fc.parties || {}).conflict === (live.cp.conflict || 0) && (fc.specimens || {}).unknown === (live.cs.unknown || 0);
    return { state: same ? 'match' : 'mismatch', sum: sum, live: live };
  }
  function renderBadge() {
    var st = ST.state;
    var fatal = false;
    try { fatal = !!E.validate(D, ST).fatal; } catch (e) { fatal = false; }
    var ss = summaryState();
    var warn = !storageOk || fatal || ss.state === 'mismatch';
    $('mgmt-badge').className = 'mgmt-badge' + (warn ? ' warn' : '');
    $('mgmt-badge').textContent = (fatal ? '검사 FAIL · ' : '') + (ss.state === 'mismatch' ? '리포트 불일치 · ' : '')
      + DATASET.meta.dataset_version + ' · 다음 ' + E.pad(st.numbering.next_seq) + ' · 수정 ' + st.changes.length + '건' + (storageOk ? '' : ' · 저장소 없음');
    var el = $('m-fatal');
    if (el) {
      if (fatal) { el.hidden = false; el.textContent = '치명 오류 — 반영 중단: 검증 탭 FAIL 항목 확인'; }
      else if (ss.state === 'mismatch') { el.hidden = false; el.textContent = '리포트 파일 요약 불일치 — tools/report_unresolved.py 재실행 필요(배포 전 차단)'; }
      else { el.hidden = true; el.textContent = ''; }
    }
  }
  function renderAll() {
    recompute();
    renderBadge();
    renderList();
    renderDetail();
    renderQueue();
    renderVerify();
    renderReport();
    var next = E.pad(ST.state.numbering.next_seq);
    if ($('m-nextno')) $('m-nextno').textContent = next;
  }
  function rerender(skipDetail) {
    recompute();
    renderBadge();
    renderList();
    if (!skipDetail) renderDetail();
    renderQueue();
    renderVerify();
    renderReport();
  }
  function note(msg) {
    var el = $('m-actnote');
    if (el) el.textContent = msg;
    var el2 = $('m-testnote');
    if (el2) el2.textContent = msg;
    flash(msg);
  }
  /* 미니앱·일반 브라우저 모두에서 동작하도록 alert 대신 화면 안 상태줄을 쓴다. */
  function flash(msg) {
    var el = $('m-io');
    if (el) { el.textContent = msg; el.style.color = 'var(--gold-hi)'; setTimeout(function () { if (el.textContent === msg) el.textContent = ''; }, 6000); }
  }
  /* 4단계 1 — 치명 오류가 있으면 반영을 중단한다. */
  function guard() {
    var v = E.validate(D, ST);
    var el = $('m-fatal');
    if (v.fatal) {
      var bad = v.checks.filter(function (c) { return !c.pass; }).map(function (c) { return c.label; });
      if (el) { el.hidden = false; el.textContent = '치명 오류 — 반영 중단: ' + bad.join(' · '); }
      return { ok: false, v: v };
    }
    if (el) { el.hidden = true; el.textContent = ''; }
    return { ok: true, v: v };
  }
  function guarded(fn) {
    var g = guard();
    if (!g.ok) { note('치명 오류가 있어 저장하지 않았습니다 — 검증 탭에서 FAIL 항목을 확인하세요.'); renderVerify(); return false; }
    try { fn(); } catch (err) { note('저장 실패: ' + err.message); return false; }
    rerender();
    return true;
  }

  /* ── 선택지 채우기 ──────────────────────────────────────────────────── */
  function buildSelects() {
    // 계열
    var arch = {}, boss = {};
    D.parties.forEach(function (p) { if (p.party_archetype) arch[p.party_archetype] = 1; });
    D.specimens.forEach(function (s) { if (s.boss_name) boss[s.boss_name] = 1; });
    $('m-arch').innerHTML = '<option value="">계열 전체</option>' + Object.keys(arch).sort().map(function (k) { return '<option value="' + esc(k) + '">' + esc(k) + '</option>'; }).join('');
    $('m-boss').innerHTML = '<option value="">보스 전체</option>' + Object.keys(boss).sort().map(function (k) { return '<option value="' + esc(k) + '">' + esc(k) + '</option>'; }).join('');
    // 추가 폼
    var partyOpts = D.parties.slice().sort(function (a, b) { return String(a.party_id).localeCompare(String(b.party_id)); })
      .map(function (p) { return '<option value="' + esc(p.party_id) + '">' + esc(p.party_id) + ' · ' + esc(p.party_name || '') + '</option>'; }).join('');
    $('m-add-party').innerHTML = partyOpts;
    var bossList = D.bosses.map(function (b) { return b.name_ko; }).filter(Boolean).sort();
    $('m-add-boss').innerHTML = '<option value="">선택 안 함</option>' + bossList.map(function (k) { return '<option value="' + esc(k) + '">' + esc(k) + '</option>'; }).join('');
  }

  /* ── 이벤트 ─────────────────────────────────────────────────────────── */
  function bind() {
    var qT = null;
    $('m-q').addEventListener('input', function (e) {
      clearTimeout(qT); var v = e.target.value;
      qT = setTimeout(function () { FILTER.q = v; LIMIT = 40; renderList(); }, 130);
    });
    $('m-card').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-mc]'); if (!b) return;
      FILTER.card = b.getAttribute('data-mc');
      [].forEach.call(this.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      LIMIT = 40; renderList();
    });
    $('m-euph').addEventListener('change', function (e) { FILTER.euph = e.target.value; LIMIT = 40; renderList(); });
    $('m-arch').addEventListener('change', function (e) { FILTER.arch = e.target.value; LIMIT = 40; renderList(); });
    $('m-boss').addEventListener('change', function (e) { FILTER.boss = e.target.value; LIMIT = 40; renderList(); });
    $('m-sort').addEventListener('change', function (e) { FILTER.sort = e.target.value; renderList(); });
    $('m-more').addEventListener('click', function () { LIMIT += 40; renderList(); });
    $('m-list').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-sid]'); if (!b) return;
      SEL = b.getAttribute('data-sid');
      renderList(); renderDetail();
      if (window.innerWidth <= 900) { var dd = $('m-detail'); if (dd) { try { dd.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (x) { dd.scrollIntoView(); } } }
    });
    $('mtabs').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-mt]'); if (!b) return;
      TAB = b.getAttribute('data-mt');
      [].forEach.call(this.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      ['list', 'queue', 'verify', 'report'].forEach(function (k) { $('mv-' + k).hidden = (k !== TAB); });
      if (TAB === 'queue') renderQueue();
      if (TAB === 'verify') renderVerify();
      if (TAB === 'report') renderReport();
    });
    // 상세 수정
    $('m-detail').addEventListener('change', function (e) {
      var el = e.target;
      if (!SEL) return;
      var f = el.getAttribute('data-mfield');
      if (!f) return;
      guarded(function () {
        if (f === 'euph') ST.setEuphoria(SEL, Number(el.getAttribute('data-slot')), el.value || null, '관리 UI 수정');
        else if (f === 'pos') ST.setPosition(SEL, Number(el.getAttribute('data-slot')), el.value || '서폿', '관리 UI 수정');
        else if (f === 'dealer') ST.setDealer(SEL, Number(el.getAttribute('data-slot')), '관리 UI 딜러 지정');
        else if (f === 'card') ST.setCard(SEL, el.value, '관리 UI 수정');
      });
    });
    $('m-detail').addEventListener('click', function (e) {
      var el = e.target;
      if (el.id === 'm-del') {
        var arm = el.getAttribute('data-arm') === '1';
        if (!arm) { el.setAttribute('data-arm', '1'); el.textContent = '한 번 더 누르면 삭제'; return; }
        guarded(function () { ST.deleteSpecimen(SEL, '관리 UI 논리 삭제'); });
      } else if (el.id === 'm-merge') {
        var to = ($('m-merge-to') || {}).value || '';
        guarded(function () { ST.mergeSpecimen(SEL, to, '관리 UI 병합'); });
      }
    });
    // 큐 확정
    $('mv-queue').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      var qc = b.getAttribute('data-qcard'), qe = b.getAttribute('data-qeuph');
      if (!qc && !qe) return;
      guarded(function () {
        if (qc) {
          var p = qc.split('|');
          if (p[0] === 'party') ST.setPartyCard(p[1], p[2], '관리 UI 큐 확정');
          else ST.setCard(p[1], p[2], '관리 UI 큐 확정');
        } else {
          var a = qe.split('|');
          ST.setEuphoria(a[0], Number(a[1]), a[2] || null, '관리 UI 큐 확정');
        }
      });
    });
    // 검증
    $('mv-verify').addEventListener('click', function (e) {
      if (e.target.id === 'm-recheck') { renderVerify(); }
      else if (e.target.id === 'm-testadd') {
        guarded(function () {
          var made = [];
          for (var i = 0; i < 3; i++) {
            var rec = ST.addSpecimen({ party_id: D.parties[i].party_id, sample_type: 'engine_test', note: '채번 자체 시험', boss_name: null });
            made.push(rec.sample_id);
          }
          made.forEach(function (id) { ST.deleteSpecimen(id, '채번 시험 후 논리 삭제'); });
          note('채번 시험: ' + made.join(', ') + ' 발급 후 논리 삭제(번호 재사용 없음) · 다음 ' + E.pad(ST.state.numbering.next_seq));
        });
      }
    });
    // 리포트
    $('mv-report').addEventListener('click', function (e) {
      if (e.target.id === 'm-reg') { renderReport(); }
      else if (e.target.id === 'm-copy') {
        var pre = $('m-rep-body');
        var t = window.__v11LastReport || '';
        if (pre) {
          try {
            var rg = document.createRange(); rg.selectNodeContents(pre);
            var sl = window.getSelection(); sl.removeAllRanges(); sl.addRange(rg);
          } catch (x) { }
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(t).then(function () { flash('리포트 전문을 복사했습니다'); }, function () { flash('리포트 전문을 선택했습니다 — 길게 눌러 복사하세요'); });
        } else {
          flash('리포트 전문을 선택했습니다 — 길게 눌러 복사하세요');
        }
      } else if (e.target.id === 'm-dl') {
        download('unresolved_report_v11.md', window.__v11LastReport || '', 'text/markdown');
      }
    });
    // 내보내기/불러오기
    $('mgmt-export').addEventListener('click', function () {
      var obj = ST.exportJSON({ dataset_version: DATASET.meta.dataset_version, snapshot_id: DATASET.meta.snapshot_id });
      download('v11_mgmt_' + stamp().replace(/[-: ]/g, '') + '.json', JSON.stringify(obj, null, 1), 'application/json');
      flash('JSON 내보내기: 변경 ' + obj.counts.changes + '건 · 발급 ' + obj.counts.allocated + '건');
    });
    $('mgmt-import').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0]; if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        try {
          var obj = JSON.parse(String(rd.result));
          var res = ST.importJSON(obj, 'merge');
          e.target.value = '';
          rerender();
          flash('불러왔습니다: 변경 ' + res.imported_changes + '건 · 다음 번호 ' + res.next);
        } catch (err) { flash('불러오기 실패: ' + err.message); }
      };
      rd.readAsText(f);
    });
    // 추가 모달
    $('mgmt-addbtn').addEventListener('click', function () {
      $('m-add-status').textContent = '';
      $('m-nextno').textContent = E.pad(ST.state.numbering.next_seq);
      $('m-modal').hidden = false;
      $('m-add-party').focus();
    });
    $('m-modal-x').addEventListener('click', function () { $('m-modal').hidden = true; });
    $('m-modal').addEventListener('click', function (e) { if (e.target === this) this.hidden = true; });
    $('m-add-submit').addEventListener('click', function () {
      var pid = $('m-add-party').value;
      var p = partyOf(pid);
      var members = (p.slots || []).map(function (sl) {
        return { slot_no: sl.slot_no, character_name: sl.character_name, position: sl.position, euphoria_state: sl.euphoria_state, euphoria_status: sl.euphoria_status, euphoria_evidence: '파티 원장 기준' };
      });
      var _scr = $('m-add-score') && $('m-add-score').value ? String($('m-add-score').value).trim() : '';
      var _scd = _scr && _scr.indexOf('.') >= 0 ? _scr.split('.')[1].length : 0;
      var rec = null;
      var okAdd = guarded(function () {
        rec = ST.addSpecimen({
          party_id: pid,
          sample_type: 'manual_entry',
          boss_name: $('m-add-boss').value || null,
          version: $('m-add-ver').value || null,
          total_damage: _scr ? Math.round(Number(_scr) * 10000) : null,
          score_precision: _scr ? ['10k_unit', '10k_1dp', '10k_2dp', '10k_3dp', '10k_4dp'][Math.min(_scd, 4)] : null,
          source_urls: $('m-add-url').value ? [$('m-add-url').value] : [],
          note: $('m-add-note').value || '사이트 관리 UI 수동 추가',
          members: members,
          has_card_party: 'unknown',
          card_evidence_source: '관리 UI 입력 — 근거 미기재'
        });
      });
      if (!okAdd) { $('m-add-status').textContent = '추가하지 못했습니다 — 검증 FAIL 항목 확인'; return; }
      $('m-add-status').textContent = '추가됨: ' + rec.sample_id;
      SEL = rec.sample_id;
      $('m-modal').hidden = true;
      ['m-add-ver', 'm-add-score', 'm-add-url', 'm-add-note'].forEach(function (id) { $(id).value = ''; });
      renderAll();
      TAB = 'list';
      var ltab = document.querySelector('[data-mt="list"]');
      if (ltab) ltab.click();
    });
  }
  function download(name, text, mime) {
    try {
      var blob = new Blob([text], { type: (mime || 'text/plain') + ';charset=utf-8' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name;
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    } catch (e) { flash('내려받기 실패: ' + e.message); }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
