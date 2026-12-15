/* ============================================================================
 * specimen_engine.js — 리버스: 1999 DPR 사이트 표본 관리 엔진 (schema 1.0.0)
 * v11 2·3·4단계 공용. 브라우저(window.SpecimenEngine)와 Playwright CLI
 * (tools/engine_cli.py, tools/report_unresolved.py)가 **같은 코드**를 쓴다.
 *
 * 원칙
 *  - 원본 데이터(parties/specimens/tab08)는 읽기 전용. 모든 수정은 override 레이어
 *    (localStorage `pickle.v11.mgmt.v1`)에만 기록한다.
 *  - 표본 번호 SMP-#### 는 불변. 신규는 마지막 번호 다음부터 순차(재사용·재배열 금지).
 *  - 삭제는 논리 삭제(deleted), 병합은 merged_into. 물리 삭제 API 없음.
 *  - conflict 는 저장을 막지 않는다(플래그 + 검토 큐). 확정 시 상태 전이.
 *  - 추측 확정 금지: 광상은 confirmed / candidate / unknown 3단계로만 분류하고,
 *    확정은 원문 배지(VERIFIED) 또는 사용자 확정만 인정한다.
 * ========================================================================== */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.SpecimenEngine = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var ENGINE_VERSION = '1.1.0';
  var SCHEMA_VERSION = 1;
  var STATE_KEY = 'pickle.v11.mgmt.v1';
  var NUM_RE = /^SMP-(\d{4,})$/;
  var FIRST_NO = 1;
  var SEED_LAST = 1612;

  /* ── 번호 유틸 ─────────────────────────────────────────────────────────── */
  function pad(n) { var s = String(n); while (s.length < 4) s = '0' + s; return 'SMP-' + s; }
  function numOf(id) { var m = NUM_RE.exec(String(id == null ? '' : id).trim()); return m ? Number(m[1]) : null; }
  function noOf(id) { var n = numOf(id); return n == null ? null : pad(n); }

  /* ── 캐릭터 이름 별칭(원문 표기 흔들림) ──────────────────────────────────
   * 원문 데이터는 고치지 않는다. 참조 무결성 검사에서만 정규화한다. */
  var ALIASES = {
    '사냥 서약의 마녀 릴리아': '사냥 훈장의 마녀 릴리아',
    '실버윙 이글': '은빛 이글',
    '에지오': '에지오 아디토레',
    '이졸드': '이졸데',
    '마르샤': '마샤'
  };

  /* ── 광상 3단계 ───────────────────────────────────────────────────────── */
  var STATES = { 'BASE': '미광상', '1광상': '1광상', '2광상': '2광상' };
  function normState(v) {
    if (v == null || v === '') return null;
    if (v === '미광상' || v === 'BASE' || v === 'base') return 'BASE';
    if (v === '1광상' || v === '1') return '1광상';
    if (v === '2광상' || v === '2') return '2광상';
    return null;
  }
  function stateLabel(v) { var s = normState(v); return s == null ? '미확인' : (s === 'BASE' ? 'BASE(미광상)' : s); }

  /* ── 상태 저장소 ──────────────────────────────────────────────────────── */
  function nowISO() { return new Date().toISOString(); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function emptyState() {
    return {
      schema: SCHEMA_VERSION,
      engine_version: ENGINE_VERSION,
      created_at: nowISO(),
      updated_at: nowISO(),
      numbering: { next_seq: SEED_LAST + 1, allocated: [] },
      overrides: { specimen: {}, party: {}, slot: {} },
      added: {},
      deleted: { specimen: {}, party: {} },
      merged: { specimen: {}, party: {} },
      queue: { card: {}, euphoria: {} },
      changes: []
    };
  }
  function normalizeState(raw) {
    var s = emptyState();
    if (!raw || typeof raw !== 'object') return s;
    if (raw.schema && raw.schema !== SCHEMA_VERSION) throw new Error('SCHEMA_MISMATCH: ' + raw.schema);
    ['numbering', 'overrides', 'added', 'deleted', 'merged', 'queue'].forEach(function (k) {
      if (raw[k] && typeof raw[k] === 'object') {
        if (k === 'numbering') {
          s.numbering.next_seq = Number(raw.numbering.next_seq) || (SEED_LAST + 1);
          s.numbering.allocated = Array.isArray(raw.numbering.allocated) ? raw.numbering.allocated.slice() : [];
        } else if (k === 'overrides') {
          ['specimen', 'party', 'slot'].forEach(function (x) { if (raw.overrides[x]) s.overrides[x] = clone(raw.overrides[x]); });
        } else if (k === 'queue') {
          ['card', 'euphoria'].forEach(function (x) { if (raw.queue[x]) s.queue[x] = clone(raw.queue[x]); });
        } else {
          s[k] = clone(raw[k]);
        }
      }
    });
    if (Array.isArray(raw.changes)) s.changes = clone(raw.changes);
    if (raw.created_at) s.created_at = raw.created_at;
    s.updated_at = raw.updated_at || nowISO();
    return s;
  }

  /* storage: {getItem(k), setItem(k,v), removeItem(k)} (localStorage 호환) */
  function Store(seed, opts) {
    opts = opts || {};
    this.seed = seed || { parties: [], specimens: [], characters: [], bosses: [], unregistered_characters: [] };
    this.storage = opts.storage || null;
    this.key = opts.key || STATE_KEY;
    this.now = opts.now || nowISO;
    this.actor = opts.actor || 'user';
    this._index = null;
    this.state = this._readState();
    this._ensureNumberingFloor();
  }

  Store.prototype._readState = function () {
    if (!this.storage) return emptyState();
    var txt = null;
    try { txt = this.storage.getItem(this.key); } catch (e) { txt = null; }
    if (!txt) return emptyState();
    try { return normalizeState(JSON.parse(txt)); } catch (e) { return emptyState(); }
  };
  Store.prototype._writeState = function (st) {
    st.updated_at = this.now();
    this.state = st;
    if (this.storage) {
      try { this.storage.setItem(this.key, JSON.stringify(st)); } catch (e) { /* quota */ }
    }
    return st;
  };
  Store.prototype._ensureNumberingFloor = function () {
    var floor = this._maxSeedNo() + 1;
    var st = this.state;
    var changed = false;
    if (!st.numbering || !st.numbering.next_seq || st.numbering.next_seq < floor) { st.numbering.next_seq = floor; changed = true; }
    (st.numbering.allocated || []).forEach(function (n) { if (n + 1 > st.numbering.next_seq) st.numbering.next_seq = n + 1; });
    // 기존 사용 번호(원본 + 추가분)보다 낮은 next 는 올린다.
    Object.keys(st.added || {}).forEach(function (id) { var n = numOf(id); if (n && n + 1 > st.numbering.next_seq) { st.numbering.next_seq = n + 1; } });
    if (changed) this._writeState(st);
  };
  Store.prototype._maxSeedNo = function () {
    var max = 0;
    (this.seed.specimens || []).forEach(function (s) { var n = numOf(s.sample_id); if (n && n > max) max = n; });
    return max || SEED_LAST;
  };
  Store.prototype._indexSeed = function () {
    if (this._index) return this._index;
    var idx = { specimens: {}, parties: {} };
    (this.seed.specimens || []).forEach(function (s) { idx.specimens[s.sample_id] = s; });
    (this.seed.parties || []).forEach(function (p) { idx.parties[p.party_id] = p; });
    this._index = idx;
    return idx;
  };

  /* 논리 삭제·병합·추가를 반영한 표본 목록 */
  Store.prototype.specimens = function (opts) {
    opts = opts || {};
    var st = this.state, out = [], self = this;
    var idx = this._indexSeed();
    (this.seed.specimens || []).forEach(function (s) {
      var id = s.sample_id;
      if (st.deleted.specimen[id] && !opts.includeDeleted) return;
      if (st.merged.specimen[id] && !opts.includeDeleted) return;
      var o = self._applySpecimen(s);
      out.push(o);
    });
    Object.keys(st.added || {}).forEach(function (id) {
      if (st.deleted.specimen[id] && !opts.includeDeleted) return;
      if (st.merged.specimen[id] && !opts.includeDeleted) return;
      out.push(clone(st.added[id]));
    });
    return out;
  };
  Store.prototype._applySpecimen = function (s) {
    var ov = this.state.overrides.specimen[s.sample_id];
    if (!ov) return clone(s);
    var o = clone(s);
    if (ov.card_status) { o.card_status_raw = s.has_card_party; o.has_card_party = ov.card_status; }
    if (ov.card_note) o.card_notes = ov.card_note;
    if (ov.deleted) o.deleted = true;
    if (ov.members) {
      o.members = (o.members || []).map(function (m) {
        var mo = ov.members[m.slot_no]; if (!mo) return m;
        var mm = clone(m);
        if (mo.euphoria_state !== undefined) { mm.euphoria_state_raw = m.euphoria_state; mm.euphoria_state = mo.euphoria_state; mm.euphoria_status = 'USER_CONFIRMED'; }
        if (mo.position) { mm.position_raw = m.position; mm.position = mo.position; }
        return mm;
      });
    }
    return o;
  };
  Store.prototype.getSpecimen = function (id) {
    var idx = this._indexSeed();
    var o = this.state.added[id] ? clone(this.state.added[id]) : (idx.specimens[id] ? this._applySpecimen(idx.specimens[id]) : null);
    if (!o) return null;
    if (this.state.deleted.specimen[id]) o.deleted = true;
    if (this.state.merged.specimen[id]) o.merged_into = this.state.merged.specimen[id].into;
    return o;
  };
  Store.prototype.parties = function (opts) {
    opts = opts || {};
    var st = this.state, self = this;
    return (this.seed.parties || []).filter(function (p) {
      return !(st.deleted.party[p.party_id] && !opts.includeDeleted);
    }).map(function (p) { return self._applyParty(p); });
  };
  Store.prototype._applyParty = function (p) {
    var ov = this.state.overrides.party[p.party_id];
    if (!ov) return clone(p);
    var o = clone(p);
    if (ov.card_status) { o.card_status_raw = p.has_card_party; o.has_card_party = ov.card_status; }
    if (ov.card_note) o.card_notes = ov.card_note;
    if (ov.slots) {
      o.slots = (o.slots || []).map(function (sl) {
        var so = ov.slots[sl.slot_no]; if (!so) return sl;
        var ss = clone(sl);
        if (so.euphoria_state !== undefined) { ss.euphoria_state_raw = sl.euphoria_state; ss.euphoria_state = so.euphoria_state; ss.euphoria_status = 'USER_CONFIRMED'; }
        if (so.position) { ss.position_raw = sl.position; ss.position = so.position; }
        if (so.character_name) { ss.character_name_raw = sl.character_name; ss.character_name = so.character_name; }
        return ss;
      });
    }
    return o;
  };
  Store.prototype.getParty = function (pid) {
    var idx = this._indexSeed();
    if (!idx.parties[pid]) return null;
    return this._applyParty(idx.parties[pid]);
  };
  Store.prototype.history = function (filter) {
    filter = filter || {};
    return this.state.changes.filter(function (c) {
      if (filter.target_id && c.target_id !== filter.target_id) return false;
      if (filter.field && c.field !== filter.field) return false;
      return true;
    }).slice().sort(function (a, b) { return String(b.at).localeCompare(String(a.at)); });
  };
  Store.prototype._log = function (rec) {
    rec.at = rec.at || this.now();
    rec.actor = rec.actor || this.actor;
    this.state.changes.push(rec);
    return rec;
  };

  /* ── 3단계 1: 원자적 채번 ───────────────────────────────────────────────
   * allocate(): 저장소에서 최신 상태를 다시 읽고(다른 탭이 먼저 가져갔을 수 있음)
   * 번호를 확정 → 저장 → 되읽어 검증(CAS). 불일치면 재시도. 같은 번호는 두 번
   * 발급되지 않고, 삭제된 번호도 재사용하지 않는다. */
  Store.prototype._usedNumbers = function (st) {
    var used = {}, self = this;
    var idx = this._indexSeed();
    Object.keys(idx.specimens).forEach(function (id) { var n = numOf(id); if (n) used[n] = 1; });
    Object.keys(st.added || {}).forEach(function (id) { var n = numOf(id); if (n) used[n] = 1; });
    (st.numbering.allocated || []).forEach(function (n) { if (n) used[n] = 1; });
    return used;
  };
  Store.prototype.allocate = function () {
    var attempts = 0, self = this;
    while (attempts < 8) {
      attempts++;
      var disk = this.storage ? this._readState() : clone(this.state);
      var st = disk;
      // next 바닥 보정
      var floor = Math.max(this._maxSeedNo() + 1, SEED_LAST + 1);
      Object.keys(st.added || {}).forEach(function (id) { var n = numOf(id); if (n && n + 1 > floor) floor = n + 1; });
      (st.numbering.allocated || []).forEach(function (n) { if (n && n + 1 > floor) floor = n + 1; });
      var n = Math.max(Number(st.numbering.next_seq) || floor, floor);
      var used = this._usedNumbers(st);
      while (used[n]) n++;
      st.numbering.next_seq = n + 1;
      st.numbering.allocated = (st.numbering.allocated || []).concat([n]);
      this._writeState(st);
      // 되읽기 검증(CAS)
      var check = this.storage ? this._readState() : this.state;
      if ((check.numbering.allocated || []).indexOf(n) >= 0 && Number(check.numbering.next_seq) === n + 1) {
        this.state = check;
        return { sample_id: pad(n), seq: n };
      }
    }
    throw new Error('NUMBERING_CONTENTION: 원자적 채번에 실패했습니다');
  };
  Store.prototype.isNumberUsed = function (no) {
    var n = numOf(no); if (!n) return false;
    return !!this._usedNumbers(this.state)[n];
  };

  /* ── 3단계 1·2: 신규 추가 / 논리 삭제 / 병합 ────────────────────────── */
  Store.prototype.addSpecimen = function (fields) {
    fields = fields || {};
    var alloc = this.allocate();
    var rec = {
      sample_id: alloc.sample_id,
      party_id: fields.party_id || null,
      sample_type: fields.sample_type || 'manual_entry',
      server: fields.server || null,
      version: fields.version || null,
      raid_name: fields.raid_name || null,
      boss_name: fields.boss_name || null,
      dealer_afflatus_hit: fields.dealer_afflatus_hit == null ? null : fields.dealer_afflatus_hit,
      dealer_afflatus_status: fields.dealer_afflatus_status || 'MISSING',
      mode: fields.mode || null,
      rank: fields.rank == null ? null : fields.rank,
      score_precision: fields.score_precision || (fields.score != null ? '10k_1dp' : null),
      total_damage: fields.total_damage == null
        ? (fields.score == null ? null : Math.round(Number(fields.score) * 10000))
        : fields.total_damage,
      dpr: fields.dpr == null ? null : fields.dpr,
      source_urls: fields.source_urls || [],
      note: fields.note || '사이트 관리 UI 수동 추가',
      source_record_id: fields.source_record_id || ('mgmt:' + alloc.sample_id),
      verification_status: fields.verification_status || 'UNVERIFIED',
      extra_scores: fields.extra_scores || {},
      has_card_party: fields.has_card_party || 'unknown',
      card_evidence_source: fields.card_evidence_source || '관리 UI 입력',
      card_notes: fields.card_notes || '',
      card_status: fields.card_status || 'UNVERIFIED',
      members: fields.members || [],
      deleted: false,
      created_at: this.now()
    };
    this.state.added[rec.sample_id] = rec;
    // 파티-표본 연결도 원장에 반영(원본 무수정, override)
    if (rec.party_id) {
      var p = this.getParty(rec.party_id);
      if (p) {
        var ov = this.state.overrides.party[rec.party_id] = this.state.overrides.party[rec.party_id] || {};
        ov.sample_ids_append = (ov.sample_ids_append || []).concat([rec.sample_id]);
        ov.sample_ids_append = ov.sample_ids_append.filter(function (v, i, a) { return a.indexOf(v) === i; });
      }
    }
    this._log({ target_id: rec.sample_id, target_kind: 'specimen', field: 'created', before: null, after: rec.sample_id, note: '신규 표본 채번' });
    this._writeState(this.state);
    return clone(rec);
  };
  Store.prototype.deleteSpecimen = function (id, reason) {
    if (!this.getSpecimen(id)) throw new Error('NOT_FOUND: ' + id);
    if (this.state.deleted.specimen[id]) return this.state.deleted.specimen[id];
    var rec = { at: this.now(), actor: this.actor, reason: reason || '논리 삭제', sample_id: noOf(id) };
    this.state.deleted.specimen[id] = rec;
    if (this.state.added[id]) this.state.added[id].deleted = true;
    this._log({ target_id: id, target_kind: 'specimen', field: 'deleted', before: false, after: true, note: rec.reason });
    this._writeState(this.state);
    return rec;
  };
  Store.prototype.mergeSpecimen = function (fromId, intoId, reason) {
    var f = noOf(fromId), t = noOf(intoId);
    if (!f || !t) throw new Error('BAD_ID');
    if (f === t) throw new Error('MERGE_SELF');
    if (!this.getSpecimen(f)) throw new Error('NOT_FOUND: ' + f);
    if (!this.getSpecimen(t)) throw new Error('MERGE_TARGET_NOT_FOUND: ' + t);
    if (this.state.merged.specimen[f]) throw new Error('ALREADY_MERGED: ' + f);
    var rec = { into: t, at: this.now(), actor: this.actor, reason: reason || '병합' };
    this.state.merged.specimen[f] = rec;
    this.state.deleted.specimen[f] = { at: rec.at, actor: rec.actor, reason: '병합(' + t + ')', sample_id: f };
    this._log({ target_id: f, target_kind: 'specimen', field: 'merged_into', before: null, after: t, note: rec.reason });
    this._writeState(this.state);
    return rec;
  };

  /* ── 3단계 4: conflict 플래그 + 검토 큐 (저장 차단 없음) ─────────────── */
  var CARD_VALUES = { yes: 1, no: 1, unknown: 1, conflict: 1 };
  Store.prototype.setCard = function (id, value, note) {
    if (!CARD_VALUES[value]) throw new Error('BAD_CARD_VALUE: ' + value);
    var s = this.getSpecimen(id);
    if (!s) throw new Error('NOT_FOUND: ' + id);
    var before = s.has_card_party;
    var ov = this.state.overrides.specimen[id] = this.state.overrides.specimen[id] || {};
    ov.card_status = value;
    if (note) ov.card_note = note;
    this._log({ target_id: id, target_kind: 'specimen', field: 'has_card_party', before: before, after: value, note: note || '' });
    if (value === 'conflict' || value === 'unknown') {
      this.state.queue.card[id] = { value: value, at: this.now(), note: note || '' };
    } else {
      if (this.state.queue.card[id]) this.state.queue.card[id].resolved = value;
      delete this.state.queue.card[id];
    }
    this._writeState(this.state);
    return value;
  };
  Store.prototype.setPartyCard = function (pid, value, note) {
    if (!CARD_VALUES[value]) throw new Error('BAD_CARD_VALUE: ' + value);
    var p = this.getParty(pid);
    if (!p) throw new Error('NOT_FOUND: ' + pid);
    var before = p.has_card_party;
    var ov = this.state.overrides.party[pid] = this.state.overrides.party[pid] || {};
    ov.card_status = value;
    if (note) ov.card_note = note;
    this._log({ target_id: pid, target_kind: 'party', field: 'has_card_party', before: before, after: value, note: note || '' });
    if (value === 'conflict' || value === 'unknown') this.state.queue.card['party:' + pid] = { value: value, at: this.now(), note: note || '' };
    else delete this.state.queue.card['party:' + pid];
    this._writeState(this.state);
    return value;
  };
  Store.prototype.setEuphoria = function (sampleId, slotNo, state, note) {
    var s = this.getSpecimen(sampleId);
    if (!s) throw new Error('NOT_FOUND: ' + sampleId);
    var v = (state === null || state === '' || state === 'unknown') ? null : normState(state);
    if (state !== null && state !== '' && state !== 'unknown' && v == null) throw new Error('BAD_EUPHORIA: ' + state);
    var key = sampleId + '#' + slotNo;
    var ov = this.state.overrides.specimen[sampleId] = this.state.overrides.specimen[sampleId] || {};
    ov.members = ov.members || {};
    var mo = ov.members[slotNo] = ov.members[slotNo] || {};
    var before = (s.members || []).filter(function (m) { return m.slot_no === slotNo; })[0];
    before = before ? before.euphoria_state : null;
    mo.euphoria_state = v;
    this._log({ target_id: sampleId, target_kind: 'specimen_slot', slot_no: slotNo, field: 'euphoria_state', before: before, after: v, note: note || '' });
    if (v == null) this.state.queue.euphoria[key] = { at: this.now(), note: note || '' };
    else { if (this.state.queue.euphoria[key]) this.state.queue.euphoria[key].resolved = v; delete this.state.queue.euphoria[key]; }
    this._writeState(this.state);
    return v;
  };
  Store.prototype.setPartyEuphoria = function (pid, slotNo, state, note) {
    var p = this.getParty(pid);
    if (!p) throw new Error('NOT_FOUND: ' + pid);
    var v = (state === null || state === '' || state === 'unknown') ? null : normState(state);
    if (state !== null && state !== '' && state !== 'unknown' && v == null) throw new Error('BAD_EUPHORIA: ' + state);
    var ov = this.state.overrides.party[pid] = this.state.overrides.party[pid] || {};
    ov.slots = ov.slots || {};
    var so = ov.slots[slotNo] = ov.slots[slotNo] || {};
    var before = (p.slots || []).filter(function (m) { return m.slot_no === slotNo; })[0];
    before = before ? before.euphoria_state : null;
    so.euphoria_state = v;
    this._log({ target_id: pid, target_kind: 'party_slot', slot_no: slotNo, field: 'euphoria_state', before: before, after: v, note: note || '' });
    this._writeState(this.state);
    return v;
  };
  Store.prototype.setPosition = function (sampleId, slotNo, position, note) {
    var s = this.getSpecimen(sampleId);
    if (!s) throw new Error('NOT_FOUND: ' + sampleId);
    if (['딜러', '서폿', '탱커'].indexOf(position) < 0) throw new Error('BAD_POSITION: ' + position);
    var ov = this.state.overrides.specimen[sampleId] = this.state.overrides.specimen[sampleId] || {};
    ov.members = ov.members || {};
    var mo = ov.members[slotNo] = ov.members[slotNo] || {};
    var before = (s.members || []).filter(function (m) { return m.slot_no === slotNo; })[0];
    before = before ? before.position : null;
    mo.position = position;
    this._log({ target_id: sampleId, target_kind: 'specimen_slot', slot_no: slotNo, field: 'position', before: before, after: position, note: note || '' });
    this._writeState(this.state);
    return position;
  };
  Store.prototype.setDealer = function (sampleId, slotNo, note) {
    var s = this.getSpecimen(sampleId);
    if (!s) throw new Error('NOT_FOUND: ' + sampleId);
    var before = (s.members || []).map(function (m) { return m.slot_no + ':' + m.position; }).join(',');
    (s.members || []).forEach(function (m) {
      var ov = this.state.overrides.specimen[sampleId] = this.state.overrides.specimen[sampleId] || {};
      ov.members = ov.members || {};
      var mo = ov.members[m.slot_no] = ov.members[m.slot_no] || {};
      mo.position = (m.slot_no === slotNo) ? '딜러' : (m.position === '딜러' ? '서폿' : m.position);
    });
    this._log({ target_id: sampleId, target_kind: 'specimen', field: 'dealer', before: before, after: 'slot' + slotNo, note: note || '' });
    this._writeState(this.state);
    return slotNo;
  };

  /* ── 내보내기 / 불러오기 ──────────────────────────────────────────────── */
  Store.prototype.exportJSON = function (meta) {
    return {
      schema_version: SCHEMA_VERSION,
      engine_version: ENGINE_VERSION,
      dataset_version: (meta && meta.dataset_version) || null,
      snapshot_id: (meta && meta.snapshot_id) || null,
      export_at: this.now(),
      counts: {
        changes: this.state.changes.length,
        allocated: this.state.numbering.allocated.length,
        deleted: Object.keys(this.state.deleted.specimen).length,
        merged: Object.keys(this.state.merged.specimen).length,
        overrides_specimen: Object.keys(this.state.overrides.specimen).length,
        overrides_party: Object.keys(this.state.overrides.party).length
      },
      data: clone(this.state)
    };
  };
  Store.prototype.importJSON = function (obj, mode) {
    var payload = obj && obj.data ? obj.data : obj;
    if (obj && obj.schema_version != null && Number(obj.schema_version) !== SCHEMA_VERSION) {
      throw new Error('SCHEMA_MISMATCH: ' + obj.schema_version);
    }
    var st = normalizeState(payload);
    var before = { changes: this.state.changes.length, allocated: (this.state.numbering.allocated || []).length };
    if (mode === 'replace') {
      this.state = st;
    } else {
      var self = this, cur = this.state;
      ['specimen', 'party', 'slot'].forEach(function (k) {
        Object.keys(st.overrides[k] || {}).forEach(function (id) { cur.overrides[k][id] = st.overrides[k][id]; });
      });
      Object.keys(st.added || {}).forEach(function (id) { cur.added[id] = st.added[id]; });
      ['specimen', 'party'].forEach(function (k) {
        Object.keys(st.deleted[k] || {}).forEach(function (id) { cur.deleted[k][id] = st.deleted[k][id]; });
        Object.keys(st.merged[k] || {}).forEach(function (id) { cur.merged[k][id] = st.merged[k][id]; });
      });
      var mergedAlloc = (cur.numbering.allocated || []).concat(st.numbering.allocated || []);
      cur.numbering.allocated = mergedAlloc.filter(function (v, i, a) { return a.indexOf(v) === i; }).sort(function (a, b) { return a - b; });
      cur.numbering.next_seq = Math.max(Number(cur.numbering.next_seq) || 0, Number(st.numbering.next_seq) || 0);
      cur.changes = cur.changes.concat(st.changes || []);
    }
    this._ensureNumberingFloor();
    this._log({ target_id: 'import', target_kind: 'store', field: 'import', before: before.changes, after: this.state.changes.length, note: 'JSON 불러오기(' + (mode || 'merge') + ')' });
    this._writeState(this.state);
    return { imported_changes: (this.state.changes.length - before.changes), next: pad(this.state.numbering.next_seq) };
  };

  /* ── 4단계 1: 자동 검사(공용) ─────────────────────────────────────────── */
  function validate(dataset, store) {
    dataset = dataset || {};
    var P = dataset.parties || [], S = dataset.specimens || [], C = dataset.characters || [],
      B = dataset.bosses || [], U = dataset.unregistered_characters || [];
    var expected = dataset.expected || { parties: 298, specimens: 1598, characters: 142, bosses: 29 };
    var st = store ? store.state : emptyState();
    var checks = [], fatal = false;
    function add(id, label, pass, detail, opts) {
      var sev = (opts && opts.severity) || 'fatal';
      checks.push({ id: id, label: label, pass: !!pass, detail: detail == null ? '' : String(detail), severity: sev });
      if (!pass && sev === 'fatal') fatal = true;
    }
    // 건수
    var counts = { parties: P.length, specimens: S.length, characters: C.length, bosses: B.length };
    var countOk = ['parties', 'specimens', 'characters', 'bosses'].every(function (k) { return Number(expected[k]) === counts[k]; });
    add('counts', '건수 대조(파티·표본·캐릭터·보스)', countOk,
      counts.parties + ' / ' + counts.specimens + ' / ' + counts.characters + ' / ' + counts.bosses
      + ' (기대 ' + expected.parties + '·' + expected.specimens + '·' + expected.characters + '·' + expected.bosses + ')');

    // 채번: 중복·결번·형식·연속성
    var nums = {}, dup = [], badFmt = [], maxNo = 0;
    S.forEach(function (s) {
      var n = numOf(s.sample_id);
      if (!n) { badFmt.push(s.sample_id); return; }
      if (nums[n]) dup.push(pad(n));
      nums[n] = 1; if (n > maxNo) maxNo = n;
    });
    (st.numbering.allocated || []).forEach(function (n) { if (nums[n]) dup.push(pad(n)); nums[n] = nums[n] || 2; });
    var gaps = [];
    for (var i = 1; i <= maxNo; i++) if (!nums[i]) gaps.push(pad(i));
    add('numbering_dup', '표본 번호 중복 0', dup.length === 0 && badFmt.length === 0,
      '중복 ' + dup.length + (dup.length ? ' (' + dup.slice(0, 5).join(',') + ')' : '') + ' · 형식오류 ' + badFmt.length);
    add('numbering_gap', '표본 번호 결번 0(연속성)', gaps.length === 0,
      '결번 ' + gaps.length + (gaps.length ? ' (' + gaps.slice(0, 5).join(',') + ')' : '') + ' · 마지막 ' + pad(maxNo));
    var nextSeq = Number(st.numbering && st.numbering.next_seq) || (maxNo + 1);
    add('numbering_next', '다음 번호 = 마지막+1 (재사용 금지)', nextSeq > maxNo,
      'next ' + pad(nextSeq) + ' · 마지막 ' + pad(maxNo));

    // 노딜러
    var noDealer = [], badSlot = [], dupPid = [], pidSeen = {};
    P.forEach(function (p) {
      if (pidSeen[p.party_id]) dupPid.push(p.party_id); pidSeen[p.party_id] = 1;
      var slots = p.slots || [];
      if (slots.length !== 4) badSlot.push(p.party_id);
      if (!slots.some(function (s) { return s.position === '딜러'; })) noDealer.push(p.party_id);
    });
    add('zero_dealer', '노딜러 파티 0', noDealer.length === 0, '노딜러 ' + noDealer.length + (noDealer.length ? ' (' + noDealer.slice(0, 6).join(',') + ')' : '') + ' · 4슬롯 아님 ' + badSlot.length);
    add('party_id_unique', '파티 ID 중복 0', dupPid.length === 0, '중복 ' + dupPid.length);

    // 파티-표본 연결(양방향) — 원본 데이터 기준. 관리 UI 추가분은 별도로 파티 존재만 확인한다.
    var deleted = st.deleted.specimen || {}, merged = st.merged.specimen || {};
    var byParty = {}, orphan = [], addedOrphan = [];
    S.forEach(function (s) {
      if (deleted[s.sample_id]) return;
      if (!pidSeen[s.party_id]) orphan.push(s.sample_id);
      (byParty[s.party_id] = byParty[s.party_id] || []).push(s.sample_id);
    });
    Object.keys(st.added || {}).forEach(function (id) {
      if (deleted[id]) return;
      var pid = st.added[id].party_id;
      if (!pid || !pidSeen[pid]) addedOrphan.push(id);
    });
    var linkBad = [];
    P.forEach(function (p) {
      var declared = (p.sample_ids || []).slice();
      var actual = (byParty[p.party_id] || []).slice();
      var ds = declared.slice().sort().join('|'), as = actual.slice().sort().join('|');
      if (ds !== as) linkBad.push(p.party_id);
    });
    var mergedBad = Object.keys(merged).filter(function (f) { return !pidSeen[merged[f].into] && !(store && store.getSpecimen(merged[f].into)); });
    add('party_sample_link', '파티↔표본 연결(양방향) 일치', orphan.length === 0 && linkBad.length === 0 && mergedBad.length === 0 && addedOrphan.length === 0,
      '표본→파티 미존재 ' + orphan.length + ' · 원장 불일치 ' + linkBad.length + (linkBad.length ? ' (' + linkBad.slice(0, 5).join(',') + ')' : '') + ' · merged_into 무효 ' + mergedBad.length
      + ' · 관리 추가분 파티 미존재 ' + addedOrphan.length);

    // 탭08 참조 무결성
    var cnames = {}; C.forEach(function (c) { cnames[c.name_ko] = 1; });
    var unames = {}; U.forEach(function (u) { var nm = u.name_ko || u.name; if (nm) unames[nm] = 1; });
    var bnames = {}; B.forEach(function (b) { if (b.name_ko) bnames[b.name_ko] = 1; });
    var unresolved = {}, aliasUsed = {}, unregUsed = {};
    function checkChar(nm) {
      if (!nm) return;
      if (cnames[nm]) return;
      if (ALIASES[nm] && cnames[ALIASES[nm]]) { aliasUsed[nm] = ALIASES[nm]; return; }
      if (unames[nm]) { unregUsed[nm] = 1; return; }
      unresolved[nm] = (unresolved[nm] || 0) + 1;
    }
    P.forEach(function (p) { (p.slots || []).forEach(function (s) { checkChar(s.character_name); }); });
    S.forEach(function (s) { (s.members || []).forEach(function (m) { checkChar(m.character_name); }); });
    var badBoss = {};
    S.forEach(function (s) { if (s.boss_name && !bnames[s.boss_name]) badBoss[s.boss_name] = (badBoss[s.boss_name] || 0) + 1; });
    add('tab08_ref', '탭08 참조 무결성(캐릭터·보스)', Object.keys(unresolved).length === 0 && Object.keys(badBoss).length === 0,
      '캐릭터 미해결 ' + Object.keys(unresolved).length + (Object.keys(unresolved).length ? ' (' + Object.keys(unresolved).slice(0, 6).join(',') + ')' : '')
      + ' · 별칭 ' + Object.keys(aliasUsed).length + ' · 미등록 ' + Object.keys(unregUsed).length
      + ' · 보스 미해결 ' + Object.keys(badBoss).length + (Object.keys(badBoss).length ? ' (' + Object.keys(badBoss).slice(0, 4).join(',') + ')' : ''));

    // 논리 삭제·병합 이력
    var delOk = Object.keys(deleted).every(function (id) { return !!numOf(id); });
    add('logical_delete', '논리 삭제 이력 보존(번호 미반환)', delOk && Object.keys(deleted).length === Object.keys(st.deleted.specimen || {}).length,
      '삭제 ' + Object.keys(deleted).length + ' · 병합 ' + Object.keys(merged).length);

    return {
      fatal: fatal,
      passed: !fatal,
      checked_at: (store ? store.now() : nowISO()),
      counts: counts,
      store_stats: {
        added: Object.keys(st.added || {}).length,
        deleted: Object.keys(st.deleted.specimen || {}).length,
        merged: Object.keys(st.merged.specimen || {}).length,
        allocated: (st.numbering.allocated || []).length,
        next: pad(Number(st.numbering && st.numbering.next_seq) || (maxNo + 1))
      },
      checks: checks,
      unresolved_characters: unresolved,
      boss_unresolved: badBoss,
      aliases_used: aliasUsed
    };
  }

  /* ── 4단계 2·3: 명함·광상 유도(파생) ───────────────────────────────────
   * card: 파티 상태는 소속 표본의 '유효 명함 상태' 집계로 파생한다.
   *   - yes 와 no 가 함께 있을 때만 conflict(실제 모순). unknown 은 모순이 아니다.
   *   - 근거가 하나도 없으면 unknown.
   * euphoria: confirmed(원문 VERIFIED 또는 사용자 확정) / candidate(후보·파생) / unknown.
   *   - 파생: 같은 party_id 의 다른 표본/파티 원장에서 VERIFIED 로 확인된 동일 캐릭터 광상.
   *     party_id 는 구성·광상이 같은 조합에만 붙는 불변 ID 이므로 근거가 된다(출처 병기). */
  function derive(dataset, store) {
    dataset = dataset || {};
    var P = dataset.parties || [], S = dataset.specimens || [];
    var st = store ? store.state : emptyState();
    var ov = st.overrides || { specimen: {}, party: {} };
    var cardVals = {};
    S.forEach(function (s) {
      var v = s.has_card_party;
      if (ov.specimen[s.sample_id] && ov.specimen[s.sample_id].card_status) v = ov.specimen[s.sample_id].card_status;
      cardVals[s.sample_id] = v || 'unknown';
    });
    var byParty = {};
    S.forEach(function (s) { (byParty[s.party_id] = byParty[s.party_id] || []).push(s); });

    // 유효 표본 목록(논리 삭제 제외)
    var liveS = S.filter(function (s) { return !(st.deleted.specimen[s.sample_id]); });

    // ── 명함: 파티 파생 ──
    var partyCard = {};
    P.forEach(function (p) {
      var pid = p.party_id;
      var ovp = ov.party[pid] && ov.party[pid].card_status;
      var stats = { specimens: 0, yes: 0, no: 0, unknown: 0, conflict: 0 };
      var bases = [];
      (byParty[pid] || []).forEach(function (s) {
        if (st.deleted.specimen[s.sample_id]) return;
        stats.specimens++;
        var v = cardVals[s.sample_id];
        if (stats[v] == null) stats[v] = 0;
        stats[v]++;
        bases.push(s.sample_id + ':' + v);
      });
      var eff, basis;
      if (ovp) { eff = ovp; basis = '사용자 확정(' + (st.overrides.party[pid].card_note || '관리 UI') + ')'; }
      else if (stats.yes && stats.no) { eff = 'conflict'; basis = '표본 판정 모순(yes ' + stats.yes + '·no ' + stats.no + ')'; }
      else if (stats.yes) { eff = 'yes'; basis = '표본 ' + stats.yes + '건 yes' + (stats.unknown ? ' · unknown ' + stats.unknown + '건은 근거 없음(모순 아님)' : ''); }
      else if (stats.no) { eff = 'no'; basis = '표본 ' + stats.no + '건 no'; }
      else if (stats.unknown) { eff = 'unknown'; basis = '표본 ' + stats.unknown + '건 전부 근거 없음(전원0 공란)'; }
      else { eff = 'unknown'; basis = '소속 표본 0건 — 판정 근거 없음'; }
      partyCard[pid] = {
        raw: p.has_card_party || null, effective: eff, basis: basis, stats: stats,
        specimens_evidence: bases
      };
    });

    // ── 명함: 표본 유효(원문 + 사용자) ──
    var specCard = {};
    S.forEach(function (s) {
      var v = cardVals[s.sample_id];
      var ovs = ov.specimen[s.sample_id] && ov.specimen[s.sample_id].card_status;
      var basis = ovs ? '사용자 확정' : (s.card_evidence_source || (s.has_card_party === 'unknown' ? '원문에 명함 여부 근거 없음' : '원문 근거'));
      specCard[s.sample_id] = { raw: s.has_card_party || null, effective: v, basis: basis, party_effective: (partyCard[s.party_id] || {}).effective || null };
    });

    // ── 광상: 같은 party_id 안에서 확인된 상태 수집 ──
    var partyStateByChar = {}; // pid -> char -> [{state, src}]
    P.forEach(function (p) {
      var pid = p.party_id;
      partyStateByChar[pid] = partyStateByChar[pid] || {};
      (p.slots || []).forEach(function (sl) {
        var s0 = normState(sl.euphoria_state);
        var ovs = ov.party[pid] && ov.party[pid].slots && ov.party[pid].slots[sl.slot_no];
        if (ovs && ovs.euphoria_state !== undefined) s0 = normState(ovs.euphoria_state);
        if (s0 && (sl.euphoria_status === 'VERIFIED' || (ovs && ovs.euphoria_state !== undefined))) {
          var k = sl.character_name;
          (partyStateByChar[pid][k] = partyStateByChar[pid][k] || []).push({ state: s0, src: '파티 원장 ' + pid });
        }
      });
    });
    S.forEach(function (s) {
      var pid = s.party_id;
      partyStateByChar[pid] = partyStateByChar[pid] || {};
      (s.members || []).forEach(function (m) {
        if (!m.character_name) return;
        var s1 = normState(m.euphoria_state);
        var ovm = ov.specimen[s.sample_id] && ov.specimen[s.sample_id].members && ov.specimen[s.sample_id].members[m.slot_no];
        if (ovm && ovm.euphoria_state !== undefined) s1 = normState(ovm.euphoria_state);
        var verified = (m.euphoria_status === 'VERIFIED') || (ovm && ovm.euphoria_state !== undefined);
        if (s1 && verified) {
          (partyStateByChar[pid][m.character_name] = partyStateByChar[pid][m.character_name] || []).push({ state: s1, src: '표본 ' + s.sample_id });
        }
      });
    });
    function consensus(pid, char) {
      var arr = ((partyStateByChar[pid] || {})[char] || []);
      if (!arr.length) return null;
      var states = {}, list = [];
      arr.forEach(function (x) { states[x.state] = (states[x.state] || 0) + 1; if (list.indexOf(x.src) < 0) list.push(x.src); });
      var keys = Object.keys(states);
      if (keys.length === 1) return { state: keys[0], src: list, mixed: false };
      return { state: null, src: list, mixed: true, states: states };
    }

    var partySlotTiers = [], specSlotTiers = [];
    P.forEach(function (p) {
      (p.slots || []).forEach(function (sl) {
        var pid = p.party_id, char = sl.character_name;
        var ovs = ov.party[pid] && ov.party[pid].slots && ov.party[pid].slots[sl.slot_no];
        var raw = normState(sl.euphoria_state);
        var tier, state, basis;
        if (ovs && ovs.euphoria_state !== undefined && ovs.euphoria_state != null) { tier = 'confirmed'; state = normState(ovs.euphoria_state); basis = '사용자 확정'; }
        else if (ovs && ovs.euphoria_state === null) { tier = 'unknown'; state = null; basis = '사용자 미확인 지정'; }
        else if (raw && sl.euphoria_status === 'VERIFIED') { tier = 'confirmed'; state = raw; basis = '파티 원문 VERIFIED'; }
        else {
          var c = consensus(pid, char);
          if (c && c.state) { tier = 'candidate'; state = c.state; basis = '같은 파티_id 원문 일치(' + c.src.join('·') + ')'; }
          else if (c && c.mixed) { tier = 'unknown'; state = null; basis = '같은 파티 안 광상 상충(' + c.src.join('·') + ')'; }
          else if (sl.euphoria_candidate) { tier = 'candidate'; state = normState(sl.euphoria_candidate); basis = '후보: ' + (sl.euphoria_candidate_evidence || sl.euphoria_note || '원문 후보 표기'); }
          else if (raw) { tier = 'unknown'; state = null; basis = '광상 표기는 있으나 단계 미상'; }
          else { tier = 'unknown'; state = null; basis = (sl.euphoria_status === 'MISSING' ? '파티 원문에 광상 정보 없음' : '근거 없음'); }
        }
        partySlotTiers.push({ party_id: pid, slot_no: sl.slot_no, character_name: char, raw: raw, tier: tier, state: state, basis: basis });
      });
    });
    S.forEach(function (s) {
      (s.members || []).forEach(function (m) {
        if (!m.character_name) { specSlotTiers.push({ sample_id: s.sample_id, party_id: s.party_id, slot_no: m.slot_no, character_name: null, raw: null, tier: 'unknown', state: null, basis: '캐릭터 미확인(구성 미확정)' }); return; }
        var pid = s.party_id, char = m.character_name;
        var ovm = ov.specimen[s.sample_id] && ov.specimen[s.sample_id].members && ov.specimen[s.sample_id].members[m.slot_no];
        var raw = normState(m.euphoria_state);
        var tier, state, basis;
        if (ovm && ovm.euphoria_state !== undefined && ovm.euphoria_state != null) { tier = 'confirmed'; state = normState(ovm.euphoria_state); basis = '사용자 확정'; }
        else if (ovm && ovm.euphoria_state === null) { tier = 'unknown'; state = null; basis = '사용자 미확인 지정'; }
        else if (raw && m.euphoria_status === 'VERIFIED') { tier = 'confirmed'; state = raw; basis = '표본 원문 배지 VERIFIED'; }
        else {
          var c = consensus(pid, char);
          if (c && c.state) { tier = 'candidate'; state = c.state; basis = '같은 파티_id 원문 일치(' + c.src.slice(0, 2).join('·') + ')'; }
          else if (c && c.mixed) { tier = 'unknown'; state = null; basis = '같은 파티 안 광상 상충(' + c.src.slice(0, 2).join('·') + ')'; }
          else if (m.euphoria_archetype && m.euphoria_archetype.length) { tier = 'candidate'; state = null; basis = '계열 후보만 있음(' + m.euphoria_archetype.join('/') + ') — 단계 미정'; }
          else if (m.euphoria_status === 'UNVERIFIED') { tier = 'unknown'; state = null; basis = '광상 배지만 확인 — 단계 미상'; }
          else { tier = 'unknown'; state = null; basis = '표본 원문에 광상 정보 없음'; }
        }
        specSlotTiers.push({ sample_id: s.sample_id, party_id: pid, slot_no: m.slot_no, character_name: char, raw: raw, tier: tier, state: state, basis: basis });
      });
    });

    function tally(list) {
      var t = { confirmed: 0, candidate: 0, unknown: 0 };
      list.forEach(function (x) { t[x.tier] = (t[x.tier] || 0) + 1; });
      return t;
    }
    var cardParty = { yes: 0, no: 0, unknown: 0, conflict: 0 }, cardSpec = { yes: 0, no: 0, unknown: 0, conflict: 0 };
    Object.keys(partyCard).forEach(function (k) { var v = partyCard[k].effective; cardParty[v] = (cardParty[v] || 0) + 1; });
    Object.keys(specCard).forEach(function (k) { var v = specCard[k].effective; cardSpec[v] = (cardSpec[v] || 0) + 1; });

    var queue = {
      card_conflict: Object.keys(specCard).filter(function (id) { return specCard[id].effective === 'conflict'; }),
      card_unknown: Object.keys(specCard).filter(function (id) { return specCard[id].effective === 'unknown'; }),
      party_conflict: Object.keys(partyCard).filter(function (pid) { return partyCard[pid].effective === 'conflict'; }),
      party_unknown: Object.keys(partyCard).filter(function (pid) { return partyCard[pid].effective === 'unknown'; }),
      euphoria_unknown_specimen_slots: specSlotTiers.filter(function (x) { return x.tier === 'unknown'; }).length,
      euphoria_candidate_specimen_slots: specSlotTiers.filter(function (x) { return x.tier === 'candidate'; }).length
    };

    return {
      engine_version: ENGINE_VERSION,
      card: { specimens: specCard, parties: partyCard, counts: { specimens: cardSpec, parties: cardParty } },
      euphoria: { specimen_slots: specSlotTiers, party_slots: partySlotTiers, counts: { specimen_slots: tally(specSlotTiers), party_slots: tally(partySlotTiers) } },
      queue: queue,
      live_specimens: liveS.length
    };
  }

  /* ── 리포트(사이트·CLI 공용) ──────────────────────────────────────────── */
  function buildReport(dataset, store, when) {
    var d = derive(dataset, store);
    var v = validate(dataset, store);
    var S = dataset.specimens || [], P = dataset.parties || [];
    var lines = [];
    lines.push('# v11 미확인·정합성 리포트');
    lines.push('');
    lines.push('- 생성: ' + (when || (store ? store.now() : nowISO())));
    lines.push('- 데이터셋: ' + ((dataset.meta && (dataset.meta.dataset_version || dataset.meta.version)) || 'v10.6-r2') + ' · 표본 ' + S.length + ' · 파티 ' + P.length);
    lines.push('- 자동 검사: ' + (v.passed ? 'PASS' : 'FAIL') + ' (치명 ' + v.checks.filter(function (c) { return !c.pass && c.severity === 'fatal'; }).length + '건)');
    lines.push('');
    lines.push('## 0. 적용 규칙');
    lines.push('');
    lines.push('1. 표본 번호 SMP-#### 는 불변 — 신규는 마지막+1 부터 순차, 재사용·재배열 금지(원자적 채번).');
    lines.push('2. 삭제는 논리 삭제(deleted:true) — 번호를 반환하지 않는다. 병합은 merged_into 로 연결하고 이력을 남긴다.');
    lines.push('3. 명함(카드) 파티 상태는 소속 표본의 유효 상태 집계로 파생한다. yes와 no가 함께 있을 때만 conflict(실제 모순)이고, unknown 은 모순이 아니다.');
    lines.push('4. 명함 unknown 은 원문에 근거가 없으면(예: 06 실측 표본 플래그 z=전원0 공란) 추측 확정하지 않고 unknown 으로 남긴다.');
    lines.push('5. 광상은 confirmed(원문 VERIFIED 또는 사용자 확정) / candidate(후보·같은 party_id 원문 일치 파생) / unknown(근거 없음) 3단계로만 표시한다.');
    lines.push('6. conflict 는 저장을 막지 않는다 — 플래그 + 검토 큐에 넣고, 확정 시 상태를 전이하고 이력을 남긴다.');
    lines.push('');
    lines.push('## 1. 명함(카드) 상태');
    lines.push('');
    lines.push('| 구분 | yes | no | unknown | conflict |');
    lines.push('|---|---|---|---|---|');
    lines.push('| 파티(파생) | ' + (d.card.counts.parties.yes || 0) + ' | ' + (d.card.counts.parties.no || 0) + ' | ' + (d.card.counts.parties.unknown || 0) + ' | ' + (d.card.counts.parties.conflict || 0) + ' |');
    lines.push('| 표본 | ' + (d.card.counts.specimens.yes || 0) + ' | ' + (d.card.counts.specimens.no || 0) + ' | ' + (d.card.counts.specimens.unknown || 0) + ' | ' + (d.card.counts.specimens.conflict || 0) + ' |');
    lines.push('');
    lines.push('### 1-1. 파티 conflict (' + d.queue.party_conflict.length + '건)');
    if (!d.queue.party_conflict.length) lines.push('- 없음 — 목표(0건) 달성');
    d.queue.party_conflict.forEach(function (pid) { lines.push('- `' + pid + '`: ' + d.card.parties[pid].basis); });
    lines.push('');
    lines.push('### 1-2. 파티 unknown (' + d.queue.party_unknown.length + '건) — 근거 없음, 추측 확정하지 않음');
    d.queue.party_unknown.forEach(function (pid) {
      var c = d.card.parties[pid];
      lines.push('- `' + pid + '` (' + (c.stats.specimens ? '표본 ' + c.stats.specimens + '건 전부 근거 없음' : '표본 0건') + '): ' + c.basis);
    });
    lines.push('');
    lines.push('### 1-3. 표본 unknown (' + d.queue.card_unknown.length + '건) — 원문 플래그 z(전원0 공란)');
    d.queue.card_unknown.forEach(function (id) {
      var s = S.filter(function (x) { return x.sample_id === id; })[0] || {};
      lines.push('- `' + id + '` (' + (s.party_id || '?') + ' · ' + (s.source_record_id || '') + '): ' + (d.card.specimens[id].basis || ''));
    });
    lines.push('');
    lines.push('## 2. 광상(유포리아) 3단계');
    lines.push('');
    lines.push('| 대상 | 확정 | 후보 | 미확인 | 합계 |');
    lines.push('|---|---|---|---|---|');
    var ps = d.euphoria.counts.party_slots, ss = d.euphoria.counts.specimen_slots;
    lines.push('| 파티 원장 슬롯 | ' + ps.confirmed + ' | ' + ps.candidate + ' | ' + ps.unknown + ' | ' + d.euphoria.party_slots.length + ' |');
    lines.push('| 표본 슬롯 | ' + ss.confirmed + ' | ' + ss.candidate + ' | ' + ss.unknown + ' | ' + d.euphoria.specimen_slots.length + ' |');
    lines.push('');
    lines.push('- 후보: ' + ss.candidate + '슬롯(표본) — 같은 파티_id 원문 일치 등 파생 근거. 확정 아님.');
    lines.push('- 미확인: ' + ss.unknown + '슬롯(표본) — 원문에 광상 정보가 없거나 단계 미상. 추측 확정하지 않음.');
    lines.push('');
    lines.push('### 2-1. 파티 원장 미확인 상위 20');
    d.euphoria.party_slots.filter(function (x) { return x.tier === 'unknown'; }).slice(0, 20).forEach(function (x) {
      lines.push('- `' + x.party_id + '` #' + x.slot_no + ' ' + (x.character_name || '?') + ' — ' + x.basis);
    });
    lines.push('');
    lines.push('## 3. 자동 검사 항목');
    lines.push('');
    lines.push('| 항목 | 결과 | 상세 |');
    lines.push('|---|---|---|');
    v.checks.forEach(function (c) { lines.push('| ' + c.label + ' | ' + (c.pass ? 'PASS' : 'FAIL') + ' | ' + String(c.detail).replace(/\|/g, '/') + ' |'); });
    lines.push('');
    lines.push('## 4. 관리 이력(localStorage)');
    lines.push('');    var st = store ? store.state : emptyState();
    lines.push('- 변경 ' + st.changes.length + '건 · 발급 번호 ' + (st.numbering.allocated || []).length + '건 · 논리 삭제 ' + Object.keys(st.deleted.specimen).length + ' · 병합 ' + Object.keys(st.merged.specimen).length);
    lines.push('- 다음 번호: ' + pad(Number(st.numbering.next_seq) || 1));
    return { text: lines.join('\n'), derive: d, validate: v };
  }

  return {
    ENGINE_VERSION: ENGINE_VERSION,
    SCHEMA_VERSION: SCHEMA_VERSION,
    STATE_KEY: STATE_KEY,
    ALIASES: ALIASES,
    STATES: STATES,
    pad: pad, numOf: numOf, noOf: noOf, normState: normState, stateLabel: stateLabel,
    emptyState: emptyState, normalizeState: normalizeState,
    Store: Store, validate: validate, derive: derive, buildReport: buildReport
  };
});
