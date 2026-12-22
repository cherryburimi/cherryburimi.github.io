#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""07 MMR v5.1 — 실측 확장 우주(TIER3 44조합) + 01 확장 파티 84조합 빌드 (v10.6-r42, R2 스테이징).

- 입력(읽기 전용): repo/data/current/{specimens.json,parties.json,ssot.js}
  · repo/data/inline/{data.js,mmr_v5.js,v14_mmr.js}
  · repo/scripts/v5_reference/{r29_final_ei_S2.json,repro_v4_S2_raw_v3rows.json,official98_baseline_md5.json}
- 산출(스테이징 repo 안):
  · data/inline/mmr_v5_1.js  (window.MMRV5_T3 — TIER3 44 + 확장 84 요약)
  · data/inline/data.js      (D.parties 108 → 192: 기존 108 + 신규 84 is_extended)
  · artifacts/mmr_v5_1_build.json
- 정식 98 보호:
  · 프리플라이트에서 v14_mmr.js · mmr_v5.js MD5 + 정식 98 결과 해시 불변 확인 (실패 시 중단)
  · v14_mmr.js · mmr_v5.js 파일은 쓰지 않는다(바이트 무수정)
- R1·R1b·R1c 제미나이 총괄 확정안 반영:
  · Gate-B(01) = 셀≥2 ∧ n≥2 = 84 / Gate-A(07 TIER3) = 셀≥3 ∧ n≥3 = 44 / HOLD 235
  · n_eff(λ=0.30, ICC=0.5) · [구버전] n_eff<0.5 · [표본극소참고] 1≤n_eff<3
  · μ_emp = v2e 동결 앙상블(0.20 ridge + 0.30 KRR + 0.50 hier kNN) — 정식 98 전원 피팅, 신규는 Inference만
  · SE = 99.2715 / sqrt(max(n_eff, 1.0)) · L/U = μ ± 1.96·SE (R1c 확정)
  · P1/P2 딜러·역할 규칙 + R1c 예외 확정(6·스파토데아→스파토데아 등) · 슬롯1=딜러, 슬롯2~4=char_id 오름차순
"""
import collections
import csv
import hashlib
import json
import math
import os
import re
from datetime import datetime
from zoneinfo import ZoneInfo

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
REF = os.path.join(HERE, 'v5_reference')
OUT_WORK = os.path.join(os.path.dirname(REPO), '_analysis')
NOW = datetime.now(ZoneInfo('Asia/Seoul')).isoformat(timespec='seconds')

ICC = 0.5
LAM = 0.30
V_LATEST = 4.2
SIGMA_POOL = 99.2715
Z95 = 1.96
TAGS = ['여광', '전력', '계시', '신혈', '마도구', '중독', '술식', '승급', '추가 행동', '변위', '간파']  # D.mainTags 순서
TAG_ALIAS = {'추공': '추가 행동', '통찰': '간파', '추격': '추가 행동', '영광': '여광', '연소': '여광',
             '연혈': '신혈', '탄환': '술식', '술진': '마도구', '정화': '간파', '제어': '간파', '해제': '간파',
             '면역': '간파', '개변': '간파', '반격': '술식'}
STAT_RANK = {'USER_CONFIRMED': 5, 'VERIFIED': 4, 'CARD_DEALER': 3, 'SHA_READ': 2, 'INFERRED_R23': 1,
             'PENDING': 0, 'UNVERIFIED': 0, 'MISSING': 0, '': 0}
VER_RANK = {'VERIFIED': 2, 'UNVERIFIED': 1, 'MISSING': 0}

# R1b Q4 · R1c 확정 — 수동 딜러 매핑 (manual_role_overrides.json 으로도 저장)
MANUAL_DEALER = {
    'J | 리아논 | 양월 | 플러터 페이지': ('양월', 'R1b Q4·R1c 확정 — K-272 메타상 양월 메인 딜러, J 서브딜러/서포터'),
    '노티카 | 메디슨 포켓 | 센티널 | 제멜바이스': ('노티카', 'R1b Q4·R1c 확정 — 표본 피해 비중 56.08% (n=3)'),
    '브룸 | 이니그마 | 코르부스 | 플러터 페이지': ('코르부스', 'R1c 확정 — D.chars 기본 딜러·raw 파티명 “코르부스 전력 파티”'),
    '베릴 | 안조 날라 | 카론 | 파투투': ('베릴', 'R1c 확정 — D.chars 기본 딜러(베릴), 안조 날라는 서폿'),
    '6 | 스파토데아 | 콘블룸 | 투스 페어리': ('스파토데아', 'R1c 확정 — n=1 피해량 격차 1.4%p는 오차 범위, D.chars 기본 딜러 스파토데아 우선'),
}


def md5f(path):
    h = hashlib.md5()
    with open(path, 'rb') as f:
        for c in iter(lambda: f.read(1 << 20), b''):
            h.update(c)
    return h.hexdigest()


def md5s(s):
    return hashlib.md5(s.encode('utf-8')).hexdigest()


def load_window(path, var):
    s = open(path, encoding='utf-8').read()
    i = s.index('{', s.index(var))
    return json.JSONDecoder().raw_decode(s[i:])[0]


def js_unescape(x):
    out = []
    i = 0
    n = len(x)
    m = {'n': '\n', 'r': '\r', 't': '\t', 'b': '\b', 'f': '\f', 'v': '\v', '0': '\0'}
    while i < n:
        c = x[i]
        if c == '\\':
            i += 1
            if i >= n:
                break
            e = x[i]
            if e in m:
                out.append(m[e]); i += 1
            elif e == 'x':
                out.append(chr(int(x[i + 1:i + 3], 16))); i += 3
            elif e == 'u':
                if x[i + 1] == '{':
                    j = x.index('}', i + 2); out.append(chr(int(x[i + 2:j], 16))); i = j + 1
                else:
                    out.append(chr(int(x[i + 1:i + 5], 16))); i += 5
            elif e == '\n':
                i += 1
            else:
                out.append(e); i += 1
        else:
            out.append(c); i += 1
    return ''.join(out)


def js_escape(t):
    return t.replace('\\', '\\\\').replace("'", "\\'")


def load_data_js_text(path):
    s = open(path, encoding='utf-8').read()
    m = re.search(r"var T='(.*?)';var s=document\.createElement", s, re.S)
    assert m, 'data.js T literal not found'
    return s, m.group(1), js_unescape(m.group(1))


def valid06(x):
    return ((not x.get('rollup_excluded')) and (not x.get('duplicate_of'))
            and x.get('total_damage') is not None and x.get('mode') in ('수동', '자동')
            and x.get('boss_name') and x.get('version'))


def v_tenths(v):
    m = re.match(r'^(\d+)\.(\d+)(?:\.(\d+))?$', str(v).strip())
    if not m:
        return None
    a, b, c = m.groups()
    if c is not None:
        return int(a) * 10 + int(b) + int(c) / 10.0
    return int(a) * 10 + int(b)


def dv_units(v):
    vt = v_tenths(v)
    return None if vt is None else max(0.0, round(V_LATEST * 10 - vt, 4))


def neff_of(cells, lam=LAM):
    tot = 0.0
    for (ver, boss, mode), nc in cells.items():
        du = dv_units(ver)
        if du is None:
            continue
        tot += (nc / (1.0 + (nc - 1.0) * ICC)) * math.exp(-lam * du)
    return tot


def parse_ver_num(v):
    if v is None:
        return None
    m = re.search(r'(\d+\.\d+)', str(v))
    return float(m.group(1)) if m else None


def parse_dealer_euph(state):
    s = str(state or '')
    if '2광상' in s or s == '2':
        return '2광상', False
    if '1광상' in s or s == '1':
        return '1광상', False
    return 'UNKNOWN_NULL', True


def ctag(t):
    if not t:
        return None
    t = TAG_ALIAS.get(t, t)
    return t if t in TAGS else None


def canon(n, alias, cid2ko):
    if n is None:
        return None
    k = str(n).replace('*', '').strip()
    for x in (k, k + '*'):
        if x in alias:
            return cid2ko.get(alias[x], k)
    return k


# ───────────────────────── v2e 동결 모형 (R38 repro_v4_oof_unrounded_dump.py 이식) ─────────────────────────
TIER_ORDER = ['T0_SAME_TAG_VER', 'T1_SAME_TAG', 'T2_SAME_VER', 'T3_GLOBAL_SIM']
TIER_PENALTY = {'T0_SAME_TAG_VER': 0.00, 'T1_SAME_TAG': 0.08, 'T2_SAME_VER': 0.16, 'T3_GLOBAL_SIM': 0.25}
MIN_N_ANCHOR = 3
MAX_ANC = 12
W_RIDGE, W_KRR, W_KNN = 0.20, 0.30, 0.50
RIDGE_ALPHA, LAM_REC = 8.0, 0.25
KRR_ALPHA, KRR_GAMMA = 1.8, 1.4


def _pair_dist(q, c):
    inter = q['member_set'] & c['member_set']
    union = q['member_set'] | c['member_set']
    jacc = len(inter) / len(union) if union else 0.0
    d_comp = 1.0 - jacc
    d_tag = 0.0 if q['tag'] == c['tag'] else 1.0
    if q['dealer_euph'] == 'UNKNOWN_NULL' or c['dealer_euph'] == 'UNKNOWN_NULL':
        d_euph = 0.50
    elif q['dealer_euph'] != c['dealer_euph']:
        d_euph = 1.00
    else:
        d_euph = 0.00
    return float(0.60 * d_comp + 0.25 * d_tag + 0.15 * d_euph), float(jacc)


def _gather_hierarchical(q, train_recs):
    seen = set()
    chosen = []
    highest_tier = 'T0_SAME_TAG_VER'

    def add_tier(cands, tname):
        nonlocal highest_tier
        tl = []
        for c in cands:
            if c['party_id'] in seen:
                continue
            d, j = _pair_dist(q, c)
            w = 1.0 / max(d + 0.08 + TIER_PENALTY[tname], 0.08)
            tl.append((w, d, c['party_id'], c['actual_mmr'], tname))
        tl.sort(key=lambda t: t[1])
        added = False
        for item in tl:
            if len(chosen) >= MAX_ANC and len(seen) >= MIN_N_ANCHOR:
                break
            chosen.append(item)
            seen.add(item[2])
            added = True
            if tname != 'T0_SAME_TAG_VER' and len(seen) >= MIN_N_ANCHOR:
                break
        if added and TIER_ORDER.index(tname) > TIER_ORDER.index(highest_tier):
            highest_tier = tname

    t0 = [c for c in train_recs if c['tag'] == q['tag'] and c['ver'] == q['ver']]
    add_tier(t0, 'T0_SAME_TAG_VER')
    if len(seen) < MIN_N_ANCHOR:
        add_tier([c for c in train_recs if c['tag'] == q['tag']], 'T1_SAME_TAG')
    if len(seen) < MIN_N_ANCHOR:
        add_tier([c for c in train_recs if c['ver'] == q['ver']], 'T2_SAME_VER')
    if len(seen) < MIN_N_ANCHOR:
        add_tier(train_recs, 'T3_GLOBAL_SIM')
    ws = np.array([t[0] for t in chosen])
    ys = np.array([t[3] for t in chosen])
    ds = np.array([t[1] for t in chosen])
    return (float(np.sum(ws * ys) / np.sum(ws)), highest_tier, len(seen),
            float(np.sum(ws * ds) / np.sum(ws)))


def _build_vocab(tr):
    cc = collections.Counter(c for r in tr for c in r['members'])
    tc = collections.Counter(r['tag'] for r in tr)
    chars = sorted(c for c, n in cc.items() if n >= 2)
    tags = sorted(tc.keys())
    euphs = ['1광상', '2광상', 'UNKNOWN_NULL']
    return {'chars': chars, 'char_idx': {c: i for i, c in enumerate(chars)},
            'tags': tags, 'tag_idx': {t: i for i, t in enumerate(tags)},
            'euphs': euphs, 'dim': len(chars) + len(tags) + len(euphs) + 1}


def _featurize(r, vocab):
    x = np.zeros(vocab['dim'], dtype=float)
    for c in r['members']:
        idx = vocab['char_idx'].get(c)
        if idx is not None:
            x[idx] = 1.0
    off = len(vocab['chars'])
    tidx = vocab['tag_idx'].get(r['tag'])
    if tidx is not None:
        x[off + tidx] = 1.0
    off += len(vocab['tags'])
    for j, ek in enumerate(vocab['euphs']):
        if r['dealer_euph'] == ek:
            x[off + j] = 1.0
    off += len(vocab['euphs'])
    vn = r['ver_num']
    x[off] = ((vn - 3.85) / 0.35) if vn is not None else 0.0
    return x


def _fit_ridge(tr, vocab):
    X = np.vstack([_featurize(r, vocab) for r in tr])
    y = np.array([r['actual_mmr'] - 1000.0 for r in tr], dtype=float)
    vmax = max((r['ver_num'] for r in tr if r['ver_num'] is not None), default=4.1)
    sw = np.array([math.exp(-LAM_REC * max(0.0, vmax - (r['ver_num'] or 3.85))) for r in tr])
    s = np.sqrt(sw)
    Xw, yw = X * s[:, None], y * s
    return np.linalg.solve(Xw.T @ Xw + RIDGE_ALPHA * np.eye(X.shape[1]), Xw.T @ yw)


def _predict_krr(tr, q_rec, vocab, X_tr, tr_sq):
    y_tr = np.array([r['actual_mmr'] - 1000.0 for r in tr], dtype=float)
    x_q = _featurize(q_rec, vocab)[None, :]
    q_sq = np.sum(x_q * x_q, axis=1, keepdims=True)
    K_tr = np.exp(-KRR_GAMMA * np.maximum(0.0, tr_sq + tr_sq.T - 2.0 * (X_tr @ X_tr.T)) / 6.0)
    K_q = np.exp(-KRR_GAMMA * np.maximum(0.0, q_sq + tr_sq.T - 2.0 * (x_q @ X_tr.T)) / 6.0)
    coef = np.linalg.solve(K_tr + KRR_ALPHA * np.eye(len(tr)), y_tr)
    return float(1000.0 + (K_q @ coef)[0])


def v2e_predict(q_rec, train_recs):
    """v2e 동결 앙상블: 0.20·ridge + 0.30·KRR + 0.50·hier kNN. (train_recs = 정식 98 고정)"""
    vb = _build_vocab(train_recs)
    wr = _fit_ridge(train_recs, vb)
    pr = float(1000.0 + _featurize(q_rec, vb) @ wr)
    X_tr = np.vstack([_featurize(r, vb) for r in train_recs])
    tr_sq = np.sum(X_tr * X_tr, axis=1, keepdims=True)
    pk = _predict_krr(train_recs, q_rec, vb, X_tr, tr_sq)
    pknn, tier_u, n_anc_h, d_h = _gather_hierarchical(q_rec, train_recs)
    M = W_RIDGE * pr + W_KRR * pk + W_KNN * pknn
    return {'M': float(M), 'ridge': pr, 'krr': pk, 'knn': pknn, 'tier': tier_u,
            'n_anc': int(n_anc_h), 'd_h': float(d_h)}


def main():
    print('[v5.1] ── 0) 프리플라이트: 정식 98 불변 검증')
    base = json.load(open(os.path.join(REF, 'official98_baseline_md5.json'), encoding='utf-8'))
    for rel, want in base['files'].items():
        got = md5f(os.path.join(REPO, rel))
        assert got == want, 'PREFLIGHT FAIL md5 %s: %s != %s' % (rel, got, want)
    V14s = open(os.path.join(REPO, 'data/inline/v14_mmr.js'), encoding='utf-8').read()
    V14 = json.JSONDecoder().raw_decode(V14s[V14s.index('var V=') + 6:])[0]
    V5 = load_window(os.path.join(REPO, 'data/inline/mmr_v5.js'), 'window.MMRV5')
    off_ids = base['official98_ids']
    assert sorted(k for k, v in V14.items() if v.get('mmr') is not None) == off_ids
    h1 = md5s(json.dumps({k: V14[k]['mmr'] for k in off_ids}, sort_keys=True, ensure_ascii=False, separators=(',', ':')))
    v5part = {'tier1': V5['tier1'], 'tier2': V5['tier2'], 'final_metrics_tier1': V5['final_metrics_tier1'],
              'final_metrics_tier2': V5['final_metrics_tier2'], 'maintain_gate': V5['maintain_gate'],
              'tiert2_hold_ids': V5['tiert2_hold_ids']}
    h2 = md5s(json.dumps(v5part, sort_keys=True, ensure_ascii=False, separators=(',', ':')))
    assert h1 == base['official98_v14_mmr_md5'], 'PREFLIGHT FAIL v14 official98 hash'
    assert h2 == base['official98_v5_rows_md5'], 'PREFLIGHT FAIL v5 official98 hash'
    print('  v14_mmr.js md5', base['files']['data/inline/v14_mmr.js'], '· mmr_v5.js md5', base['files']['data/inline/mmr_v5.js'])
    print('  official98 v14 mmr md5', h1, '· v5 rows md5', h2, '→ PASS')

    # ── 입력 로드
    SPEC = json.load(open(os.path.join(REPO, 'data/current/specimens.json'), encoding='utf-8'))['specimens']
    PTJ = json.load(open(os.path.join(REPO, 'data/current/parties.json'), encoding='utf-8'))['parties']
    PBY = {p['party_id']: p for p in PTJ}
    ss = open(os.path.join(REPO, 'data/current/ssot.js'), encoding='utf-8').read()
    CH, _ = json.JSONDecoder().raw_decode(ss[ss.index('var CH = ') + 9:])
    alias = CH['alias']
    cid2ko = {c['cid']: c['ko'] for c in CH['characters']}
    ko2cid = {c['ko']: c['cid'] for c in CH['characters']}
    ko2ch = {c['ko']: c for c in CH['characters']}
    djs_path = os.path.join(REPO, 'data/inline/data.js')
    data_js_raw, data_js_T, data_dec = load_data_js_text(djs_path)
    data_pre_md5 = md5s(data_js_raw)
    D_orig = json.loads(data_dec)
    D_PARTIES = D_orig['parties']
    ORIG_PARTIES = [p for p in D_PARTIES if not p.get('is_extended')]
    assert len(ORIG_PARTIES) == 108, len(ORIG_PARTIES)
    D_CHARS = D_orig['chars']
    D_CHARVER = D_orig.get('charVer') or {}
    D_CONTRACT = D_orig.get('contract') or {}
    EI = json.load(open(os.path.join(REF, 'r29_final_ei_S2.json'), encoding='utf-8'))
    RAW = json.load(open(os.path.join(REF, 'repro_v4_S2_raw_v3rows.json'), encoding='utf-8'))

    def cn(n):
        return canon(n, alias, cid2ko)

    dchars_by_ko = {}
    for k, v in D_CHARS.items():
        dchars_by_ko[k] = v
        if v.get('ko'):
            dchars_by_ko.setdefault(v['ko'], v)
    dkey_by_canon = {}
    for k in D_CHARS:
        dkey_by_canon[cn(k)] = k

    def char_of(name):
        k = dkey_by_canon.get(cn(name))
        return D_CHARS.get(k) if k else dchars_by_ko.get(name)

    def char_id(name):
        return ko2cid.get(cn(name)) or (ko2ch.get(cn(name)) or {}).get('cid') or 'ZZZ'

    # ── 1) 우주 · 게이트
    print('[v5.1] ── 1) r42 우주(valid06 ∧ CONFIRMED_P0) 추출')
    d108 = {tuple(sorted(cn(m) for m in p['members'])) for p in ORIG_PARTIES}
    combos = collections.defaultdict(lambda: {'cells': collections.Counter(), 'pids': collections.Counter(), 'specs': []})
    for x in SPEC:
        if not (valid06(x) and x.get('card_p0_status') == 'CONFIRMED_P0'):
            continue
        ms = [m['character_name'] for m in x.get('members') or [] if m.get('character_name')]
        if len(ms) != 4:
            continue
        k = tuple(sorted(cn(m) for m in ms))
        if k in d108:
            continue
        c = combos[k]
        c['cells'][(str(x['version']), x['boss_name'], x['mode'])] += 1
        c['pids'][x.get('assigned_party_id') or x.get('party_id')] += 1
        c['specs'].append(x)
    assert len(combos) == 319, len(combos)
    gateB = sorted([k for k, c in combos.items() if sum(c['cells'].values()) >= 2 and len(c['cells']) >= 2])
    gateA = sorted([k for k in gateB if sum(combos[k]['cells'].values()) >= 3 and len(combos[k]['cells']) >= 3])
    assert len(gateB) == 84 and len(gateA) == 44, (len(gateB), len(gateA))
    hold_n1 = sum(1 for k, c in combos.items() if sum(c['cells'].values()) == 1)
    hold_single_cell = len(combos) - len(gateB) - hold_n1
    print('  new combos', len(combos), '· Gate-B', len(gateB), '· Gate-A', len(gateA),
          '· hold_n1', hold_n1, '· hold_single_cell', hold_single_cell)

    # ── 2) 메타데이터 해석 (R1c P1·P2)
    print('[v5.1] ── 2) 메타데이터 해석 (딜러·역할·태그·광상·버전)')

    def resolve(k):
        combo = ' | '.join(k)
        c = combos[k]
        mems = list(k)
        pids = sorted(c['pids'])
        parties = []
        for pid in pids:
            p = PBY.get(pid)
            if not p:
                continue
            slots = [{'name': cn(s.get('character_name')), 'pos': s.get('position') or '',
                      'pos_st': s.get('position_status') or '', 'euph': s.get('euphoria_state') or '',
                      'slot_no': s.get('slot_no')} for s in p.get('slots', [])]
            parties.append({'pid': pid, 'n_spec': c['pids'][pid], 'name': p.get('party_name') or '',
                            'arch': p.get('party_archetype'), 'fixed_dealer': cn(p['fixed_dealer']) if p.get('fixed_dealer') else None,
                            'fixed_dealer_source': p.get('fixed_dealer_source'), 'dealer_label': p.get('dealer_label'),
                            'ver_status': p.get('verification_status'), 'slots': slots,
                            'slot_match': (len(slots) == 4 and {s['name'] for s in slots} == set(mems))})
        vparts = [p for p in parties if p['slot_match']]
        # damage share mean
        ds = collections.defaultdict(list)
        for x in c['specs']:
            dsh = x.get('damage_share')
            if dsh and dsh.get('members'):
                for m in dsh['members']:
                    if m.get('character_name') and m.get('share_pct') is not None:
                        ds[cn(m['character_name'])].append(float(m['share_pct']))
            else:
                for m in x.get('members') or []:
                    if m.get('character_name') and m.get('damage_pct') is not None:
                        ds[cn(m['character_name'])].append(float(m['damage_pct']))
        dmean = {mn: (sum(v) / len(v), len(v)) for mn, v in ds.items()}
        # dealer cascade
        dealer, dsrc = None, None
        if combo in MANUAL_DEALER:
            dealer = MANUAL_DEALER[combo][0]
            dsrc = 'manual_override: ' + MANUAL_DEALER[combo][1]
        fx = sorted({p['fixed_dealer'] for p in vparts if p['fixed_dealer']})
        if dealer is None and len(fx) == 1:
            dealer, dsrc = fx[0], 'fixed_dealer'
        if dealer is None and dmean:
            best = sorted(dmean.items(), key=lambda kv: (-kv[1][0], kv[0]))[0]
            dealer, dsrc = best[0], 'damage_share_max (%.2f%%, n=%d)' % (best[1][0], best[1][1])
        if dealer is None:
            wt = collections.defaultdict(float)
            for p in vparts:
                for s in p['slots']:
                    if s['pos'] == '딜러':
                        wt[s['name']] += p['n_spec'] * (1 + STAT_RANK.get(s['pos_st'], 0)) * (1 + VER_RANK.get(p['ver_status'], 0))
            if wt:
                ranked = sorted(wt.items(), key=lambda kv: (-kv[1], kv[0]))
                if len(ranked) == 1 or ranked[0][1] > ranked[1][1]:
                    dealer, dsrc = ranked[0][0], 'slot_dealer_weighted_majority'
        if dealer is None:
            base_dl = [m for m in mems if '딜러' in ((char_of(m) or {}).get('roles') or [])]
            if len(base_dl) == 1:
                dealer, dsrc = base_dl[0], 'D.chars_base_role_dealer'
        if dealer is None:
            raise SystemExit('DEALER UNRESOLVED: ' + combo + ' votes=' + str([p['slots'] for p in vparts]))
        assert dealer in mems, (combo, dealer)
        # P2 대표 party_id → 역할
        def pkey(p):
            slots = {s['name']: s for s in p['slots']}
            has_dl = 1 if slots.get(dealer, {}).get('pos') == '딜러' else 0
            allpos = 1 if all(s['pos'] for s in p['slots']) and len(p['slots']) == 4 else 0
            stsum = sum(STAT_RANK.get(s['pos_st'], 0) for s in p['slots'])
            return (has_dl, VER_RANK.get(p['ver_status'], 0), p['n_spec'], allpos, stsum)
        roles = {}
        prim = None
        if vparts:
            prim = sorted(vparts, key=lambda p: (tuple(-x for x in pkey(p)), p['pid']))[0]
        if prim:
            for s in prim['slots']:
                nm = s['name']
                if nm == dealer:
                    continue
                if s['pos'] and s['pos'] != '딜러':
                    roles[nm] = s['pos']
        # 비어 있거나 중복 딜러였던 인원 보완
        for nm in mems:
            if nm == dealer:
                roles[dealer] = '딜러'
                continue
            if roles.get(nm) in (None, ''):
                cand = [s['pos'] for p in vparts for s in p['slots'] if s['name'] == nm and s['pos'] and s['pos'] != '딜러']
                if cand:
                    roles[nm] = collections.Counter(cand).most_common(1)[0][0]
                else:
                    b = (char_of(nm) or {}).get('roles') or ['서폿']
                    bb = b[0] if b[0] in ('탱커', '서폿') else '서폿'
                    roles[nm] = bb
        # 딜러 외 인원은 딜러 라벨 불가
        for nm in mems:
            if nm != dealer and roles.get(nm) == '딜러':
                cand = [s['pos'] for p in vparts for s in p['slots'] if s['name'] == nm and s['pos'] and s['pos'] != '딜러']
                roles[nm] = collections.Counter(cand).most_common(1)[0][0] if cand else '서폿'
        order = [dealer] + sorted([m for m in mems if m != dealer], key=char_id)
        role_seq = [roles[m] for m in order]
        assert role_seq.count('딜러') == 1 and all(r in ('딜러', '탱커', '서폿') for r in role_seq), (combo, role_seq)
        # 태그
        name_tags = set()
        for p in vparts:
            nm = p['name'] or ''
            found = [t for t in TAGS if t in nm]
            if not found:
                found = [ctag(a) for a in TAG_ALIAS if a in nm and ctag(a)]
            for t in found:
                name_tags.add(t)
        tag, tsrc, tag_imputed, tag_review = None, None, False, False
        if len(name_tags) == 1:
            tag, tsrc = next(iter(name_tags)), 'party_name'
        elif len(name_tags) > 1:
            tag = sorted(name_tags, key=lambda t: (TAGS.index(t), t))[0]
            tsrc, tag_imputed, tag_review = 'party_name_multi', True, True
        else:
            dch = char_of(dealer)
            cand = []
            if dch:
                for t in (dch.get('main') or []) + (dch.get('rep') or []):
                    if ctag(t) and ctag(t) not in cand:
                        cand.append(ctag(t))
            if cand:
                tag, tsrc, tag_imputed = cand[0], 'dealer_char_tag', True
            else:
                wt = collections.Counter()
                for nm in mems:
                    ch = char_of(nm)
                    if not ch:
                        continue
                    for wgt, lst in ((3, ch.get('main') or []), (2, ch.get('rep') or []), (1, ch.get('sub') or [])):
                        for t in lst:
                            ct = ctag(t)
                            if ct:
                                wt[ct] += wgt
                if wt:
                    tag = sorted(wt.items(), key=lambda kv: (-kv[1], TAGS.index(kv[0]), kv[0]))[0][0]
                    tsrc, tag_imputed, tag_review = 'member_majority', True, True
                else:
                    raise SystemExit('TAG UNRESOLVED: ' + combo)
        # 광상 대표 서명 (검증 서명 최빈 → 비BASE 수 → 서명; 표본 서명 우선)
        sig_counts = collections.Counter()

        def sig_spec(x):
            return tuple(sorted((cn(m['character_name']), m.get('euphoria_state') or 'UNK')
                                for m in x.get('members') or [] if m.get('character_name')))
        for x in c['specs']:
            sig_counts[sig_spec(x)] += 1
        verified = [sg for sg in sig_counts if all(v != 'UNK' for _, v in sg)]
        euph_unknown = not verified
        verified_variants = {tuple(v for _, v in sg) for sg in verified}
        if verified:
            rep_sig = sorted(verified, key=lambda sg: (-sig_counts.get(sg, 0), -sum(1 for _, v in sg if v != 'BASE'), sg))[0]
        else:
            rep_sig = tuple(sorted((m, 'BASE') for m in mems))
        rep_state = {n: v for n, v in rep_sig}
        euph_state = {m: ('1' if rep_state.get(m) == '1광상' else ('2' if rep_state.get(m) == '2광상' else '')) for m in order}
        # partyVer = max(charVer, 활성 광상 ver) — S01 등 비숫자 무시
        vs = []
        for m in mems:
            dk = dkey_by_canon.get(m) or m
            v = D_CHARVER.get(dk) or D_CHARVER.get(m)
            ch = char_of(m)
            st = euph_state.get(m, '')
            if ch and st:
                eu = [e for e in (ch.get('euph') or []) if str(e.get('stage')) == st and e.get('ver')]
                if eu and v is not None:
                    cand_v = [v] + [e['ver'] for e in eu if v_tenths(e['ver']) is not None]
                    par = [z for z in cand_v if v_tenths(z) is not None]
                    if par:
                        v = max(par, key=v_tenths)
                elif eu:
                    par = [e['ver'] for e in eu if v_tenths(e['ver']) is not None]
                    if par:
                        v = max(par, key=v_tenths)
            if v and v_tenths(v) is not None:
                vs.append(v)
        party_ver = max(vs, key=v_tenths) if vs else None
        if party_ver is None:
            raise SystemExit('PARTYVER UNRESOLVED: ' + combo)
        # 계약 marks (D.contract 규칙)
        marks = {}
        if '안조 날라' in mems:
            if '브룸' in mems:
                marks['브룸'] = '계약'
            else:
                for t in (D_CONTRACT.get('targets') or {}):
                    if t in mems:
                        marks[t] = '계약'
                        break
        return {
            'combo': combo, 'key': k, 'mems': order, 'members': order, 'roles': role_seq, 'dealer': dealer,
            'dealer_source': dsrc, 'tag': tag, 'tag_source': tsrc, 'tag_imputed': tag_imputed,
            'tag_review': tag_review, 'euph_state': euph_state, 'euph_unknown': euph_unknown,
            'euph_multi': len(verified_variants) > 1, 'rep_sig': rep_sig, 'party_ver': party_ver,
            'marks': marks, 'pids': pids, 'primary_pid': prim['pid'] if prim else None,
            'n_raw': sum(c['cells'].values()), 'c_raw': len(c['cells']), 'neff': neff_of(c['cells']),
        }

    META = {k: resolve(k) for k in gateB}

    # ── 3) v2e 동결 모형 검증(LOO 재현) + TIER3 추론
    print('[v5.1] ── 3) v2e 동결 모형 LOO 재현 검증 + 신규 84 추론')
    det = EI['result']['parties']
    ei_p = {p['key']: p for p in EI['parties']}
    ei_pm = {p['id']: p for p in EI['party_meta']}
    OFF_REC = []
    # R38 repro 와 동일 순서: MMR 내림차순(동률·앵커 절단 tie 순서 재현)
    ranked_order = sorted([k for k, v in det.items() if not v.get('unest') and v.get('mmr') is not None],
                          key=lambda k: -det[k]['mmr'])
    ranked_official = [k for k in ranked_order if k in set(off_ids)]
    assert len(ranked_official) == 98
    for k in ranked_official:
        pe = ei_p[k]
        pm = ei_pm.get(k, {})
        deu, _eunk = parse_dealer_euph(pm.get('dealer', ''))
        ver_str = str(pe.get('ver') or 'unknown')
        OFF_REC.append({'party_id': k, 'members': sorted(pe.get('members') or []),
                        'member_set': frozenset(sorted(pe.get('members') or [])),
                        'tag': (pe.get('tags') or ['기타'])[0], 'ver': ver_str, 'ver_num': parse_ver_num(ver_str),
                        'dealer_euph': deu, 'actual_mmr': float(det[k]['mmr'])})
    refB = {r['party_id']: r['M'] for r in RAW['rows_B']}
    diffs = []
    for q in OFF_REC:
        tr = [r for r in OFF_REC if r['party_id'] != q['party_id']]
        p = v2e_predict(q, tr)
        diffs.append(abs(p['M'] - refB[q['party_id']]))
    max_diff = max(diffs)
    print('  LOO 재현: n=%d max|ΔM|=%.6f mean|ΔM|=%.6f' % (len(diffs), max_diff, sum(diffs) / len(diffs)))
    assert max_diff < 1e-6, 'v2e LOO reproduction mismatch: %s' % max_diff

    ext_rows = []
    for k in gateB:
        m = META[k]
        if m['dealer_source'].startswith('manual_override'):
            pass
        deu, eunk = parse_dealer_euph(m['euph_state'][m['dealer']])
        q = {'party_id': 'x41:' + m['combo'], 'members': sorted(m['mems']), 'member_set': frozenset(m['mems']),
             'tag': m['tag'], 'ver': m['party_ver'], 'ver_num': parse_ver_num(m['party_ver']),
             'dealer_euph': deu, 'actual_mmr': None}
        pr = v2e_predict(q, OFF_REC)
        ne = m['neff']
        se = SIGMA_POOL / math.sqrt(max(ne, 1.0))
        M = round(pr['M'], 2)
        L = round(pr['M'] - Z95 * se, 2)
        U = round(pr['M'] + Z95 * se, 2)
        m.update({'M': M, 'L': L, 'U': U, 'se': round(se, 2), 'v2e': pr, 'dealer_euph': deu,
                  'stale': ne < 0.5, 'neff_lt1': ne < 1.0, 'neff_lt3': ne < 3.0,
                  'high_conf': m['c_raw'] >= 5 and m['n_raw'] >= 5 and ne >= 3.0})
        ext_rows.append(m)

    # ── 4) id 정렬 (Gate-B 84: M 내림차순) & TIER3 44 (M 내림차순)
    ext_sorted = sorted(ext_rows, key=lambda r: (-r['M'], -r['neff'], r['combo']))
    for i, r in enumerate(ext_sorted, 1):
        r['id'] = 'x42_%03d' % i
        r['name'] = '%s %s 파티 · %s' % (r['dealer'], r['tag'], '·'.join(r['members'][1:]))
    names = collections.Counter(r['name'] for r in ext_sorted)
    dup_names = {n: c for n, c in names.items() if c > 1}
    a_sorted = sorted([r for r in ext_sorted if r['combo'] in {' | '.join(k) for k in gateA}],
                      key=lambda r: (-r['M'], -r['neff'], r['combo']))
    bad_a = [r for r in a_sorted if not (r['n_raw'] >= 3 and r['c_raw'] >= 3)]
    assert not bad_a, bad_a

    print('  Gate-B %d · stale %d · neff<1 %d · euph_unknown %d · tag_imputed %d · pos-resolved' % (
        len(ext_sorted), sum(1 for r in ext_sorted if r['stale']), sum(1 for r in ext_sorted if r['neff_lt1']),
        sum(1 for r in ext_sorted if r['euph_unknown']), sum(1 for r in ext_sorted if r['tag_imputed'])))
    print('  Gate-A %d · stale %d · 1<=neff<3 %d · high_conf %d · euph_unknown %d · tag_imputed %d' % (
        len(a_sorted),
        sum(1 for r in a_sorted if r['stale']), sum(1 for r in a_sorted if 1.0 <= r['neff'] < 3.0),
        sum(1 for r in a_sorted if r['high_conf']), sum(1 for r in a_sorted if r['euph_unknown']),
        sum(1 for r in a_sorted if r['tag_imputed'])))

    # ── 5) D.parties 확장 84행
    def est_obj(r):
        return {'total': r['M'], 'manual': r['M'], 'auto': r['M'], 'l': r['L'], 'u': r['U'],
                'se': r['se'], 'n_eff': round(r['neff'], 2), 'n_eff_raw': round(r['neff'], 4),
                'n_raw': r['n_raw'], 'c_raw': r['c_raw'], 'via': 'tier3_emp_r42'}

    ext_parties = []
    for r in ext_sorted:
        p = {
            'id': r['id'], 'name': r['name'], 'tags': [r['tag']], 'members': r['members'], 'roles': r['roles'],
            'ver': r['party_ver'], 'partyVer': r['party_ver'], 'euphState': r['euph_state'],
            'core': [[r['members'][i], r['roles'][i]] for i in range(4)], 'slots': [], 'marks': r['marks'],
            'mmrExcl': True, 'is_extended': True, 'mmrEst': est_obj(r),
            'tag_imputed': bool(r['tag_imputed']), 'stale': bool(r['stale']), 'euph_unknown': bool(r['euph_unknown']),
        }
        ext_parties.append(p)

    # ── 6) mmr_v5_1.js (TIER3 44 + ext83 compact)
    def badge_t3(r):
        b = ['EXT_EMPIRICAL', 'NO_THEORY']
        if 1.0 <= r['neff'] < 3.0:
            b.append('SMALL_SAMPLE')
        if r['stale']:
            b.append('STALE_OLD')
        if r['euph_unknown']:
            b.append('EUPH_UNKNOWN')
        if r['tag_imputed']:
            b.append('TAG_IMPUTED')
        return ';'.join(b)

    t3_rows = []
    nA = len(a_sorted)
    for i, r in enumerate(a_sorted, 1):
        t3_rows.append({
            'i': i, 'rank': i, 'id': r['id'], 'name': r['name'], 'combo': r['combo'], 'tag': r['tag'],
            'ver': r['party_ver'], 'dealer': r['dealer'], 'euph': 'UNKNOWN_NULL' if r['euph_unknown'] else (
                '2광상' if any(v == '2' for v in r['euph_state'].values()) else '1광상' if any(v == '1' for v in r['euph_state'].values()) else 'BASE'),
            'badge': badge_t3(r), 'L': r['L'], 'M': r['M'], 'U': r['U'], 'n': r['v2e']['n_anc'],
            'n_raw': r['n_raw'], 'c_raw': r['c_raw'], 'w': 0.0, 'neff': round(r['neff'], 2), 'neff_raw': round(r['neff'], 4), 'se': r['se'],
            'top_pct': int(round(i / nA * 100.0)), 'stale': bool(r['stale']), 'neff_lt1': bool(r['neff_lt1']),
            'neff_lt3': bool(r['neff_lt3']), 'high_conf': bool(r['high_conf']), 'tag_imputed': bool(r['tag_imputed']),
            'euph_unknown': bool(r['euph_unknown']), 'euph_multi': bool(r['euph_multi']),
            'primary_pid': r['primary_pid'], 'dealer_source': r['dealer_source'], 'tag_source': r['tag_source'],
            'v2e_tier': r['v2e']['tier'], 'v2e_ridge': round(r['v2e']['ridge'], 2), 'v2e_krr': round(r['v2e']['krr'], 2),
            'v2e_knn': round(r['v2e']['knn'], 2),
        })

    ext_compact = [{'id': r['id'], 'combo': r['combo'], 'gateA': r['combo'] in {' | '.join(k) for k in gateA},
                    'M': r['M'], 'L': r['L'], 'U': r['U'], 'se': r['se'], 'n_eff': round(r['neff'], 2),
                    'n_eff_raw': round(r['neff'], 4), 'n_raw': r['n_raw'], 'c_raw': r['c_raw'], 'tag': r['tag'], 'ver': r['party_ver'],
                    'dealer': r['dealer'], 'roles': r['roles'], 'stale': bool(r['stale']),
                    'tag_imputed': bool(r['tag_imputed']), 'euph_unknown': bool(r['euph_unknown'])}
                   for r in ext_sorted]

    t3_doc = {
        'schema': 'mmr_v5_1_universe_tier3_r42_v1', 'rev': 'v10.6-r42', 'built': '2026-12-22',
        'status': 'STAGING_PENDING_GEMINI_R2', 'generated_at_kst': NOW,
        'source': {
            'specimens_md5': md5f(os.path.join(REPO, 'data/current/specimens.json')),
            'parties_json_md5': md5f(os.path.join(REPO, 'data/current/parties.json')),
            'v14_mmr_js_md5': md5f(os.path.join(REPO, 'data/inline/v14_mmr.js')),
            'mmr_v5_js_md5': md5f(os.path.join(REPO, 'data/inline/mmr_v5.js')),
            'data_js_pre_md5': data_pre_md5,
            'official98_v14_mmr_md5': h1, 'official98_v5_rows_md5': h2,
        },
        'method': {
            'name': 'v5.1_empirical_tier3_inference', 'lambda': LAM, 'icc': ICC, 'v_latest': V_LATEST,
            'n_eff': 'Σ_c n_c/(1+(n_c-1)*0.5) * exp(-lambda*max(0,4.2-v)*10) ; 표본 = r42 원장 valid06 ∧ CONFIRMED_P0(1,301)',
            'mu_emp': 'v2e 동결 앙상블 0.20*ridge + 0.30*KRR + 0.50*hier_kNN — 정식 98 전원 피팅(actual mmr), 신규는 Inference만(LOO 누수 없음)',
            'sigma_pool': SIGMA_POOL, 'se': 'sigma_pool / sqrt(max(n_eff, 1.0))', 'interval': 'L/U = mu_emp ± 1.96*SE',
            'badges': 'EXT_EMPIRICAL 실측확장 · NO_THEORY 이론치미보유 · SMALL_SAMPLE 표본극소참고(1<=n_eff<3) · STALE_OLD 구버전(n_eff<0.5) · EUPH_UNKNOWN 광상미확인 · TAG_IMPUTED 태그추정',
            'tier3_sort': 'M 내림차순 · 정식 98 순위·등급과 무관 · top_pct = round(rank/44*100)%',
            'preflight': 'v14_mmr.js·mmr_v5.js MD5 및 정식 98 결과(해시 2종) 불변 PASS · v2e LOO 재현(max|ΔM| %.6f)' % max_diff,
        },
        'gate': {'total_new': 319, 'gateB': 84, 'gateA': 44, 'hold_n1': hold_n1, 'hold_single_cell': hold_single_cell,
                 'high_conf': sum(1 for r in t3_rows if r['high_conf']),
                 't3_stale': sum(1 for r in t3_rows if r['stale']),
                 't3_small': sum(1 for r in t3_rows if 1.0 <= r['neff'] < 3.0),
                 'ext83_stale': sum(1 for r in ext_sorted if r['stale']),
                 'ext83_tag_imputed': sum(1 for r in ext_sorted if r['tag_imputed']),
                 'ext83_euph_unknown': sum(1 for r in ext_sorted if r['euph_unknown'])},
        'validation': {'v2e_loo_n': len(diffs), 'v2e_loo_max_abs_diff': max_diff,
                       'v2e_loo_mean_abs_diff': sum(diffs) / len(diffs)},
        'tier3': t3_rows,
        'ext83': ext_compact,
    }
    js_body = json.dumps(t3_doc, ensure_ascii=False, separators=(',', ':'))
    js = ('/* 07 MMR v5.1 — TIER3 실측 확장 참고 44조합 · 01 확장 84조합 (v10.6-r42, R2 스테이징) · 정식 98팀 순위·등급(v14_mmr.js) 무수정\n'
          '   산출: scripts/build_v5_1_mmr.py · v2e 동결 앙상블(정식 98 피팅·신규 Inference) · sigma_pool 99.2715 · SE=σ/√max(n_eff,1.0)\n'
          '   표본 = r42 원장 valid06 ∧ CONFIRMED_P0 · 01 확장 84조합은 data/inline/data.js D.parties(is_extended) */\n'
          'window.MMRV5_T3=' + js_body + ';\n')
    outp = os.path.join(REPO, 'data/inline/mmr_v5_1.js')
    open(outp, 'w', encoding='utf-8').write(js)
    print('[write] data/inline/mmr_v5_1.js %d B' % len(js.encode('utf-8')))

    # ── 7) data.js: D.parties 108 → 191 (부분 문자열 삽입 — 기존 108행 바이트 보존)
    marker = '"parties":[{"id":"q'
    pi = data_dec.index(marker)
    arr_start = pi + len('"parties":')
    arr, arr_end = json.JSONDecoder().raw_decode(data_dec, arr_start)
    arr, arr_end = json.JSONDecoder().raw_decode(data_dec, arr_start)
    assert arr_end == arr_start + len(data_dec[arr_start:arr_end])
    assert len(arr) in (108, 191, 192), len(arr)
    raw_arr = data_dec[arr_start:arr_end]
    _cuts = [i for i in (raw_arr.find(',{"id":"x39_'), raw_arr.find(',{"id":"x40_'), raw_arr.find(',{"id":"x41_'), raw_arr.find(',{"id":"x42_')) if i >= 0]
    assert _cuts, 'no ext marker in data.js parties array'
    base_text = raw_arr[:min(_cuts)]
    _base_items = json.loads(base_text + ']')
    assert len(_base_items) == 108 and not any(p.get('is_extended') for p in _base_items), len(_base_items)
    new_rows_text = ','.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in ext_parties)
    new_dec = data_dec[:arr_start] + base_text + ',' + new_rows_text + ']' + data_dec[arr_end:]
    header = ('/* D1 split — #data 원문 텍스트 보존 + r42 우주 확장 84조합(x42_001~084, is_extended·mmrExcl) 인라인 추가.\n'
              '   같은 id 의 JSON 요소를 이 스크립트 바로 앞에 재물질화해 기존 소비 코드(getElementById + JSON.parse)와\n'
              '   ssot.js 의 재작성 경로를 그대로 둔다. */\n')
    tail_tpl = ("(function(){var T='%s';var s=document.createElement('script');s.type='application/json';s.id='data';"
                "s.textContent=T;var c=document.currentScript;if(c&&c.parentNode){c.parentNode.insertBefore(s,c);}"
                "else{(document.head||document.documentElement).appendChild(s);}\n})();\n")
    new_js = header + tail_tpl % js_escape(new_dec)
    open(djs_path, 'w', encoding='utf-8').write(new_js)
    print('[write] data/inline/data.js %d B (was %d B · +%d B) D.parties %d → %d' % (
        len(new_js.encode('utf-8')), len(data_js_raw.encode('utf-8')),
        len(new_js.encode('utf-8')) - len(data_js_raw.encode('utf-8')), len(arr), 108 + len(ext_parties)))

    # ── 8) 산출 artifacts + 검토 목록
    os.makedirs(os.path.join(REPO, 'artifacts'), exist_ok=True)
    review = {
        'rev': 'v10.6-r42', 'generated_at_kst': NOW,
        'tag_imputed_list': [{'id': r['id'], 'combo': r['combo'], 'dealer': r['dealer'], 'tag': r['tag'],
                              'tag_source': r['tag_source'], 'tag_review': r['tag_review'],
                              'gateA': r['combo'] in {' | '.join(k) for k in gateA}}
                             for r in ext_sorted if r['tag_imputed']],
        'stale_list': [{'id': r['id'], 'combo': r['combo'], 'n_eff': round(r['neff'], 3), 'M': r['M']}
                       for r in ext_sorted if r['stale']],
        'euph_unknown_list': [{'id': r['id'], 'combo': r['combo']} for r in ext_sorted if r['euph_unknown']],
        'euph_multi_list': [{'id': r['id'], 'combo': r['combo'], 'rep_sig': [list(x) for x in r['rep_sig']]}
                            for r in ext_sorted if r['euph_multi']],
        'dealer_overrides': [{'combo': c, 'dealer': v[0], 'reason': v[1]} for c, v in MANUAL_DEALER.items()],
        'pos_conflict_resolutions': [
            {'id': r['id'], 'combo': r['combo'], 'dealer': r['dealer'], 'dealer_source': r['dealer_source'],
             'roles': r['roles'], 'members': r['members'], 'primary_pid': r['primary_pid'],
             'gateA': r['combo'] in {' | '.join(k) for k in gateA}}
            for r in ext_sorted
            if any(len({s.get('position') for pid in r['pids'] for s in (PBY.get(pid) or {}).get('slots', [])
                        if cn(s.get('character_name')) == m and s.get('position')}) > 1 for m in r['mems'])],
        'manual_role_overrides': {c: {'dealer': v[0], 'reason': v[1]} for c, v in MANUAL_DEALER.items()},
    }
    json.dump(review, open(os.path.join(REPO, 'artifacts/mmr_v5_1_review_lists.json'), 'w', encoding='utf-8'),
              ensure_ascii=False, indent=1)
    build_doc = dict(t3_doc)
    build_doc['ext_rows_full'] = [{
        'id': r['id'], 'combo': r['combo'], 'members': r['members'], 'roles': r['roles'], 'dealer': r['dealer'],
        'dealer_source': r['dealer_source'], 'tag': r['tag'], 'tag_source': r['tag_source'],
        'tag_imputed': r['tag_imputed'], 'tag_review': r['tag_review'], 'euph_state': r['euph_state'],
        'euph_unknown': r['euph_unknown'], 'euph_multi': r['euph_multi'], 'party_ver': r['party_ver'],
        'marks': r['marks'], 'pids': r['pids'], 'primary_pid': r['primary_pid'], 'n_raw': r['n_raw'],
        'c_raw': r['c_raw'], 'neff': round(r['neff'], 3), 'M': r['M'], 'L': r['L'], 'U': r['U'], 'se': r['se'],
        'stale': r['stale'], 'neff_lt1': r['neff_lt1'], 'neff_lt3': r['neff_lt3'], 'high_conf': r['high_conf'],
        'v2e': r['v2e'], 'gateA': r['combo'] in {' | '.join(k) for k in gateA}} for r in ext_sorted]
    build_doc['ext_parties_rows'] = ext_parties
    build_doc['dup_names'] = dup_names
    json.dump(build_doc, open(os.path.join(REPO, 'artifacts/mmr_v5_1_build.json'), 'w', encoding='utf-8'),
              ensure_ascii=False, indent=1)
    if OUT_WORK:
        os.makedirs(OUT_WORK, exist_ok=True)
        json.dump(review, open(os.path.join(OUT_WORK, 'r40_extended_84_review.json'), 'w', encoding='utf-8'),
                  ensure_ascii=False, indent=1)
        with open(os.path.join(OUT_WORK, 'r40_extended_84_rows.csv'), 'w', encoding='utf-8', newline='') as f:
            w = csv.writer(f)
            w.writerow(['id', 'combo', 'gateA', 'members_canonical_order', 'roles', 'dealer', 'dealer_source', 'tag',
                        'tag_source', 'tag_imputed', 'partyVer', 'n_raw', 'c_raw', 'n_eff', 'M', 'L', 'U', 'se',
                        'stale', 'neff_lt1', 'neff_lt3', 'high_conf', 'euph_unknown', 'euph_multi', 'primary_pid'])
            for r in ext_sorted:
                w.writerow([r['id'], r['combo'], int(r['combo'] in {' | '.join(k) for k in gateA}),
                            ' | '.join(r['members']), ' | '.join(r['roles']), r['dealer'], r['dealer_source'],
                            r['tag'], r['tag_source'], int(r['tag_imputed']), r['party_ver'], r['n_raw'], r['c_raw'],
                            round(r['neff'], 3), r['M'], r['L'], r['U'], r['se'], int(r['stale']), int(r['neff_lt1']),
                            int(r['neff_lt3']), int(r['high_conf']), int(r['euph_unknown']), int(r['euph_multi']),
                            r['primary_pid'] or ''])
    print('[write] artifacts/mmr_v5_1_build.json · artifacts/mmr_v5_1_review_lists.json · _analysis/r40_extended_84_rows.csv')
    print('[done] dup_names=%s' % dup_names)
    print('[done] ext83 id range %s..%s · tier3 %d rows' % (ext_sorted[0]['id'], ext_sorted[-1]['id'], len(t3_rows)))


if __name__ == '__main__':
    main()
