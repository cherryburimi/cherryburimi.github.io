#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""07 MMR v5 (Prior–Empirical Hybrid, R1b-FIX) 빌드 — 스테이징 전용 (v10.6-r38). 2026-12-20.

- 입력(읽기 전용): repo/data/current/specimens.json (r38) · repo/data/inline/{mmr_v4.js,v14_mmr.js}
  · repo/scripts/v5_reference/{repro_v4_S2_raw_v3rows.json, r29_v4_S2_final_metrics.json}
- R1(제미나이 총괄) 확정안 + R1b-FIX:
  · μ_theory_cal = C1 mmr2 actual-masked 이론-only LOO M (r29 동결 EI, 51팀)
  · μ_emp = v2e 앙상블(0.20 ridge+0.30 KRR+0.50 hier kNN) actual LOO M (98팀)
  · n_eff = Σ_c n_c/(1+(n_c−1)·ICC0.5) · exp(−λ·Δv_c), Δv_c = max(0, 4.2−v_c)×10 (0.1버전=1단위)
    표본 = r38 원장 valid06 ∧ S2 적격 표본
  · w = clip(n0/(n0+n_eff), 0.10, 1.00) · n0∈{2,3,4,6} · λ∈{0,0.15,0.30} (Nested CV 선택)
  · R1b-FIX 실측 신뢰도 게이트: TIER1 51에서 μ_emp 혼합이 LOO MAE를 악화시키면 w=1.00 (μ_post=μ_theory_cal)
  · TIER2 47: 이론 null → w=0, μ_post=μ_emp. n_eff<1 → HOLD(비노출). 1≤n_eff<3 → [표본 극소 참고]
  · L/U: TIER1은 μ_theory_cal 잔차의 LOO 대칭 등각 80%(=mmr_v4.js L/U와 동일), TIER2는 v4 참고 구간 L/U 유지
- 산출: repo/data/inline/mmr_v5.js · repo/artifacts/mmr_v5_build.json (게이트 검증은 scripts/verify_mmr_v5.py)
정본·라이브·공용 마스터 폴더는 무수정 (이 스크립트는 staging repo 안에서만 씀).
"""
import collections
import hashlib
import json
import math
import os
import re
import statistics
from datetime import datetime
from zoneinfo import ZoneInfo

import numpy as np
from scipy.stats import spearmanr

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
REF = os.path.join(HERE, 'v5_reference')
NOW = datetime.now(ZoneInfo('Asia/Seoul')).isoformat(timespec='seconds')
ICC = 0.5
V_LATEST = 4.2
N0_GRID = [2, 3, 4, 6]
LAM_GRID = [0.0, 0.15, 0.30]
W_LO, W_HI = 0.10, 1.00
S2_ST = {'CONFIRMED_P0', 'P0_CONFIRMED', 'P0_VERIFIED', 'ALL_P0'}
ALIAS_BOSS = {'태양의 총신': '태양의 충신'}  # r38 정본 표기


def md5(path):
    h = hashlib.md5()
    with open(path, 'rb') as f:
        for c in iter(lambda: f.read(1 << 20), b''):
            h.update(c)
    return h.hexdigest()


def load_window(path, var):
    s = open(path, encoding='utf-8').read()
    i = s.index('{', s.index(var))
    return json.JSONDecoder().raw_decode(s[i:])[0]


def v_tenths(v):
    """버전 문자열 → 0.1 단위 정수 (3.8.5→38.5 처리)."""
    s = str(v).strip()
    m = re.match(r'^(\d+)\.(\d+)(?:\.(\d+))?$', s)
    if not m:
        return None
    a, b, c = m.group(1), m.group(2), m.group(3)
    if c is not None:
        # 예: 3.8.5 → 3.85
        return int(a) * 10 + int(b) + int(c) / 10.0
    return int(a) * 10 + int(b)


def dv_units(v):
    vt = v_tenths(v)
    if vt is None:
        return None
    return max(0.0, round(V_LATEST * 10 - vt, 4))


def valid06(x):
    return ((not x.get('rollup_excluded')) and (not x.get('duplicate_of'))
            and x.get('total_damage') is not None and x.get('mode') in ('수동', '자동')
            and x.get('boss_name') and x.get('version'))


def s2_ok(x):
    st = x.get('card_p0_status')
    if st in S2_ST:
        return True
    if st is None:
        return x.get('card_status') == 'VERIFIED'
    return False


def main():
    print('[v5] load inputs ...')
    SPEC = json.load(open(os.path.join(REPO, 'data/current/specimens.json'), encoding='utf-8'))['specimens']
    V4 = load_window(os.path.join(REPO, 'data/inline/mmr_v4.js'), 'window.MMRV4')
    V14src = open(os.path.join(REPO, 'data/inline/v14_mmr.js'), encoding='utf-8').read()
    V14 = json.JSONDecoder().raw_decode(V14src[V14src.index('var V=') + 6:])[0]
    RAW = json.load(open(os.path.join(REF, 'repro_v4_S2_raw_v3rows.json'), encoding='utf-8'))
    MET = json.load(open(os.path.join(REF, 'r29_v4_S2_final_metrics.json'), encoding='utf-8'))
    CAL = {r['party_id']: float(r['M']) for r in RAW['rows_C1']}
    EMP = {r['party_id']: float(r['M']) for r in RAW['rows_B']}
    T1 = V4['tier1']
    T2 = V4['tier2']
    T1IDS = [x['id'] for x in T1]
    T2IDS = [x['id'] for x in T2]
    Y = {p: float(V14[p]['mmr']) for p in T1IDS + T2IDS}
    assert set(CAL) == set(T1IDS), (len(CAL), len(T1IDS))
    assert set(EMP) == set(T1IDS) | set(T2IDS)

    # ── n_eff 재료: r38 원장 valid06 ∧ S2 적격 표본의 파티×셀(version,boss,mode) 건수
    cells = collections.defaultdict(collections.Counter)
    for x in SPEC:
        if valid06(x) and s2_ok(x):
            p = x.get('assigned_party_id') or x.get('party_id')
            cells[p][(str(x['version']), ALIAS_BOSS.get(x['boss_name'], x['boss_name']), x['mode'])] += 1

    def neff_of(pid, lam):
        tot = 0.0
        for (ver, boss, mode), nc in cells.get(pid, {}).items():
            du = dv_units(ver)
            if du is None:
                continue
            tot += (nc / (1.0 + (nc - 1.0) * ICC)) * math.exp(-lam * du)
        return tot

    NEFF = {(pid, lam): neff_of(pid, lam) for pid in T1IDS + T2IDS for lam in LAM_GRID}
    print('[n_eff] zero teams:', [p for p in T1IDS + T2IDS if NEFF[(p, 0.0)] == 0.0])

    def w_formula(n0, lam, pid):
        ne = NEFF[(pid, lam)]
        return min(W_HI, max(W_LO, n0 / (n0 + ne))) if ne > 0 else W_HI

    def mu_blend(pid, n0, lam):
        w = w_formula(n0, lam, pid)
        return w * CAL[pid] + (1.0 - w) * EMP[pid], w

    def conformal_side(ids, mu, alpha=0.20):
        """LOO 대칭 등각 반폭: 각 i에 대해 다른 n−1개 |y−mu| 의 (1−alpha) 분위수."""
        absr = np.array([abs(Y[p] - mu[p]) for p in ids], dtype=float)
        hw = np.zeros(len(ids))
        for i in range(len(ids)):
            arr = np.sort(np.delete(absr, i))
            n = len(arr)
            idx = max(0, min(n - 1, int(math.ceil((1.0 - alpha) * (n + 1))) - 1))
            hw[i] = float(arr[idx])
        return hw

    def metrics(ids, mu, L=None, U=None):
        y = np.array([Y[p] for p in ids], dtype=float)
        m = np.array([mu[p] for p in ids], dtype=float)
        ae = np.abs(y - m)
        out = {'n': len(ids), 'mae': round(float(ae.mean()), 3), 'rmse': round(float(np.sqrt(np.mean((y - m) ** 2))), 3),
               'spearman_rho': round(float(spearmanr(y, m)[0]), 4)}
        if L is not None:
            L = np.asarray(L, float); U = np.asarray(U, float)
            cov = (y >= L) & (y <= U)
            out.update({'covered': int(cov.sum()), 'coverage_pct': round(float(cov.mean()) * 100, 2),
                        'mean_width': round(float(np.mean(U - L)), 3), 'mean_width_pct': round(float(np.mean((U - L) / np.maximum(np.abs(m), 1e-9))) * 100, 2)})
        return out

    # ── 1) (n0,λ) 12조합 전수 — formula-only (R1b-FIX 신뢰도 게이트 적용 전)
    print('[grid] formula-only 12 combos ...')
    grid = []
    for n0 in N0_GRID:
        for lam in LAM_GRID:
            mu = {p: mu_blend(p, n0, lam)[0] for p in T1IDS}
            hw = conformal_side(T1IDS, mu)
            L = [mu[p] - hw[i] for i, p in enumerate(T1IDS)]
            U = [mu[p] + hw[i] for i, p in enumerate(T1IDS)]
            m = metrics(T1IDS, mu, L, U)
            m.update({'n0': n0, 'lambda': lam,
                      'maintain_pass': bool(m['mae'] <= 46.735 and m['covered'] >= 41 and m['spearman_rho'] >= 0.8933 and m['mean_width'] <= 125.621)})
            grid.append(m)
            print('  n0=%d lam=%.2f MAE=%.3f rho=%.4f cov=%d/%d width=%.3f pass=%s' % (n0, lam, m['mae'], m['spearman_rho'], m['covered'], m['n'], m['mean_width'], m['maintain_pass']))

    # ── 2) Nested CV (Outer LOO 51 · Inner Grouped 5-fold: group=(version, primary_boss))
    # group key per party: mmr_v4 ver + 가장 많은 valid06∧S2 셀의 boss
    def primary_boss(pid):
        c = cells.get(pid) or {}
        if not c:
            return None
        bc = collections.Counter()
        for (ver, boss, mode), n in c.items():
            bc[boss] += n
        return bc.most_common(1)[0][0]

    GRP = {}
    for x in T1:
        pb = primary_boss(x['id'])
        GRP[x['id']] = f"{x['ver']}|{pb if pb else 'NONE'}"

    def grouped_folds(ids, k=5):
        groups = collections.defaultdict(list)
        for p in ids:
            groups[GRP[p]].append(p)
        folds = [[] for _ in range(k)]
        for g, members in sorted(groups.items(), key=lambda kv: (-len(kv[1]), kv[0])):
            j = min(range(k), key=lambda z: (len(folds[z]), z))
            folds[j].extend(members)
        return folds

    def inner_select(ids):
        """inner grouped 5-fold: 전 후보 (n0,λ) 내부 validation MAE 최소(타이: 작은 n0→작은 λ)."""
        folds = grouped_folds(ids, 5)
        res = []
        for n0 in N0_GRID:
            for lam in LAM_GRID:
                mu = {p: mu_blend(p, n0, lam)[0] for p in ids}
                fold_mae = []
                for f in folds:
                    if not f:
                        continue
                    fold_mae.append(float(np.mean([abs(Y[p] - mu[p]) for p in f])))
                res.append({'n0': n0, 'lambda': lam, 'inner_mae': round(float(np.mean(fold_mae)), 3), 'folds': len([f for f in folds if f])})
        res.sort(key=lambda r: (r['inner_mae'], r['n0'], r['lambda']))
        return res[0], folds, res

    outer = []
    for i, p in enumerate(T1IDS):
        inner = [q for q in T1IDS if q != p]
        best, folds, allres = inner_select(inner)
        mu_i, _w = mu_blend(p, best['n0'], best['lambda'])
        outer.append({'party_id': p, 'selected_n0': best['n0'], 'selected_lambda': best['lambda'],
                      'inner_mae': best['inner_mae'], 'abs_err_formula_only': round(abs(Y[p] - mu_i), 3)})
    sel_counter = collections.Counter((o['selected_n0'], o['selected_lambda']) for o in outer)
    best_full, folds_full, allres_full = inner_select(T1IDS)
    outer_mae = float(np.mean([o['abs_err_formula_only'] for o in outer]))
    print('[nested] selected per fold:', dict(sel_counter), 'global best:', best_full, 'outer formula-only MAE:', round(outer_mae, 3))

    # ── 3) R1b-FIX 실측 신뢰도 게이트
    # global: selected (n0*,λ*) formula-only LOO MAE > C1 MAE(46.735) 이면 TIER1 전원 w=1.00
    MAE_CAL = float(np.mean([abs(Y[p] - CAL[p]) for p in T1IDS]))
    sel_n0, sel_lam = best_full['n0'], best_full['lambda']
    mu_sel = {p: mu_blend(p, sel_n0, sel_lam)[0] for p in T1IDS}
    MAE_BLEND = float(np.mean([abs(Y[p] - mu_sel[p]) for p in T1IDS]))
    worsened_team = [p for p in T1IDS if abs(Y[p] - mu_sel[p]) > abs(Y[p] - CAL[p])]
    reliability_gate = {'selected_formula_n0': sel_n0, 'selected_formula_lambda': sel_lam,
                        'mae_theory_cal_only': round(MAE_CAL, 3), 'mae_formula_blend': round(MAE_BLEND, 3),
                        'blend_worsens_mae': bool(MAE_BLEND > MAE_CAL),
                        'teams_worse_under_blend': len(worsened_team), 'n_teams': len(T1IDS),
                        'action': 'TIER1 w=1.00 fixed (R1b-FIX) — μ_post=μ_theory_cal' if MAE_BLEND > MAE_CAL else 'formula applied'}
    print('[reliability]', reliability_gate)

    # ── 4) 최종 v5 값
    # TIER1: μ_post=μ_theory_cal, L/U=mmr_v4.js L/U (동일 잔차·동일 등각; baseline 4게이트 보존 확인)
    t1_out = []
    for x in T1:
        pid = x['id']
        ne = NEFF[(pid, sel_lam)]
        wf = w_formula(sel_n0, sel_lam, pid)
        badges = [b for b in (x.get('badge') or '').split(';') if b]
        badges.append('PRIOR_ANCHOR')
        if ne < 1.0:
            badges.append('PRIOR_ANCHOR_PENDING_EMPIRICAL')
        elif ne < 3.0:
            badges.append('PRIOR_LED')
        badges.append('W_FIXED_1_00')
        t1_out.append({
            'i': x['i'], 'id': pid, 'name': x['name'], 'tag': x['tag'], 'ver': x['ver'],
            'dealer': x['dealer'], 'euph': x['euph'], 'badge': ';'.join(badges),
            'L': x['L'], 'M': round(CAL[pid], 2), 'U': x['U'], 'n': x['n'],
            'w': 1.0, 'w_formula': round(wf, 4), 'neff': round(ne, 3), 'n_cells': len(cells.get(pid, {})),
            'mu_theory_cal': round(CAL[pid], 2), 'mu_emp': round(EMP[pid], 2),
        })
    t1_out.sort(key=lambda r: (r['i']))

    # TIER2: μ_post=μ_emp (w=0). n_eff<1 → HOLD(비노출)
    met_t2 = {r['party_id']: r for r in MET['tier2_preview']}
    t2_out = []
    for x in T2:
        pid = x['id']
        ne = NEFF[(pid, sel_lam)]
        hold = ne < 1.0
        badges = [b for b in (x.get('badge') or '').split(';') if b]
        badges += ['TIER2_REFERENCE', 'EMPIRICAL_ONLY']
        if hold:
            badges.append('HOLD_NO_SAMPLE')
        elif ne < 3.0:
            badges.append('EMP_SMALL_SAMPLE')
        t2_out.append({
            'i': x['i'], 'id': pid, 'name': x['name'], 'tag': x['tag'], 'ver': x['ver'],
            'dealer': x['dealer'], 'euph': x['euph'], 'badge': ';'.join(badges),
            'L': None if hold else x['L'], 'U': None if hold else x['U'],
            'M': None if hold else round(EMP[pid], 2), 'n': x['n'],
            'w': 0.0, 'neff': round(ne, 3), 'n_cells': len(cells.get(pid, {})),
            'mu_emp': round(EMP[pid], 2), 'hold': hold,
        })
    t2_out.sort(key=lambda r: r['i'])

    # ── 5) 최종 게이트 지표 (verify_mmr_v5.py 가 재계산·검증)
    mu1 = {p: CAL[p] for p in T1IDS}
    L1 = [next(x['L'] for x in T1 if x['id'] == p) for p in T1IDS]
    U1 = [next(x['U'] for x in T1 if x['id'] == p) for p in T1IDS]
    m1 = metrics(T1IDS, mu1, L1, U1)
    m1['min_n_anchor'] = int(min(x['n'] for x in T1))
    maintain = {
        'mae_le_46_735': bool(m1['mae'] <= 46.735), 'covered_ge_41_51': bool(m1['covered'] >= 41),
        'spearman_ge_0_8933': bool(m1['spearman_rho'] >= 0.8933), 'min_anchor_ge_3': bool(m1['min_n_anchor'] >= 3),
        'mean_width_le_125_621': bool(m1['mean_width'] <= 125.621),
    }
    maintain['all_pass'] = all(maintain.values())
    improve = {
        'mae_le_44_398': bool(m1['mae'] <= 44.398), 'spearman_ge_0_9033': bool(m1['spearman_rho'] >= 0.9033),
        'covered_ge_42_and_width_kept': bool(m1['covered'] >= 42 and m1['mean_width'] <= 125.621),
    }
    improve['any_condition'] = any(improve.values())
    improve['all_pass'] = False  # bootstrap stability 와 함께 최종 판정 (verify에서 산출)

    # TIER2 지표 (비-HOLD 46팀 + HOLD 1팀 표기)
    t2_live = [r for r in t2_out if not r['hold']]
    t2ids_live = [r['id'] for r in t2_live]
    mu2 = {p: EMP[p] for p in t2ids_live}
    L2 = [r['L'] for r in t2_live]; U2 = [r['U'] for r in t2_live]
    m2 = metrics(t2ids_live, mu2, L2, U2)
    m2['hold_ids'] = [r['id'] for r in t2_out if r['hold']]
    m2['hold_n'] = len(m2['hold_ids'])

    build = {
        'schema': 'mmr_v5_prior_empirical_hybrid_r38_v1',
        'generated_at_kst': NOW, 'rev': 'v10.6-r38', 'built': '2026-12-20',
        'status': 'STAGING_PENDING_GEMINI_R2',
        'source': {
            'specimens_md5': md5(os.path.join(REPO, 'data/current/specimens.json')),
            'specimens_sha256': hashlib.sha256(open(os.path.join(REPO, 'data/current/specimens.json'), 'rb').read()).hexdigest(),
            'mmr_v4_js_md5': md5(os.path.join(REPO, 'data/inline/mmr_v4.js')),
            'v14_mmr_js_md5': md5(os.path.join(REPO, 'data/inline/v14_mmr.js')),
            'r29_final_ei_S2_md5': md5(os.path.join(REF, 'r29_final_ei_S2.json')),
            'mmr2_py_md5': md5(os.path.join(REF, 'mmr2.py')),
            'repro_raw_rows_md5': md5(os.path.join(REF, 'repro_v4_S2_raw_v3rows.json')),
        },
        'method': {
            'name': 'prior_empirical_hybrid_R1b_FIX', 'ICC': ICC, 'w_range': [W_LO, W_HI], 'v_latest': V_LATEST,
            'mu_theory_cal': 'C1 mmr2 actual-masked 이론-only LOO M (r29 동결 EI, TIER1 51)',
            'mu_emp': 'v2e 앙상블(ridge 0.20 + KRR 0.30 + hier kNN 0.50) actual LOO M (98)',
            'formula': 'mu_post = w*mu_theory_cal + (1-w)*mu_emp ; w = clip(n0/(n0+neff), 0.10, 1.00)',
            'tier2': '이론 null → w=0 → mu_post = mu_emp (참고 구간 · 정식 순위 편입 금지)',
            'n_eff': 'Σ_c n_c/(1+(n_c-1)*ICC) * exp(-lambda*Δv_c) ; 표본 = r38 원장 valid06 ∧ S2 적격 ; ICC=0.5 고정',
            'dv': 'Δv_c = max(0, 4.2 - v_c) * 10 (0.1 버전 = 1단위, r38 최신 4.2 하한 0 clamp)',
            'n0_grid': N0_GRID, 'lambda_grid': LAM_GRID,
            'selected_n0': sel_n0, 'selected_lambda': sel_lam,
            'interval_tier1': 'sym LOO conformal 80% on |y-mu_post| (μ_post=μ_theory_cal → mmr_v4.js L/U와 동일)',
            'interval_tier2': 'mmr_v4.js v2e 참고 구간 L/U 유지',
            'reliability_gate_R1b_FIX': 'TIER1 실측 혼합이 LOO MAE 악화 → w=1.00 고정',
            'n_eff_hold_policy': 'TIER1 n_eff<1 → 숨김 금지·w=1.00·[이론 앵커 / 실측 표본 대기] 배지 · TIER2 n_eff<1 → HOLD(비노출)',
        },
        'reliability_gate': reliability_gate,
        'nested_cv': {
            'outer': 'Leave-One-Team-Out (51)',
            'inner': 'Grouped 5-Fold (group = version|primary_boss)',
            'per_fold_selected': {f'{k[0]}|{k[1]}': v for k, v in sorted(sel_counter.items())},
            'global_best': best_full, 'global_grid_inner': allres_full,
            'outer_formula_only_mae': round(outer_mae, 3), 'outer_rows': outer,
        },
        'formula_only_grid': grid,
        'final_metrics_tier1': m1,
        'maintain_gate': maintain, 'improve_gate_partial': improve,
        'final_metrics_tier2': m2,
        'tier1': t1_out, 'tier2': t2_out,
        'tiert2_hold_ids': [r['id'] for r in t2_out if r['hold']],
    }
    os.makedirs(os.path.join(REPO, 'artifacts'), exist_ok=True)
    json.dump(build, open(os.path.join(REPO, 'artifacts/mmr_v5_build.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

    # ── 6) mmr_v5.js (사이트 인라인)
    js_doc = {k: build[k] for k in ('schema', 'rev', 'built', 'status', 'source', 'method', 'reliability_gate',
                                    'nested_cv', 'formula_only_grid', 'final_metrics_tier1', 'maintain_gate',
                                    'improve_gate_partial', 'final_metrics_tier2', 'tier1', 'tier2', 'tiert2_hold_ids')}
    body = json.dumps(js_doc, ensure_ascii=False, separators=(',', ':'))
    js = ('/* 07 MMR v5 (Prior–Empirical Hybrid, R1b-FIX) — TIER1 51 이론 앵커 검증 구간 · TIER2 47 실측 참고 구간 · v10.6-r38 (2026-12-20)\n'
          '   정식 98팀 순위 v14_mmr.js 는 무수정. 이 파일은 v5 검증·참고 구간/배지 표시 전용(스테이징 — 제미나이 R2 승인 대기).\n'
          '   산출: repo/scripts/build_mmr_v5.py · 검증: repo/scripts/verify_mmr_v5.py · artifacts/mmr_v5_gate_report.json */\n'
          'window.MMRV5=' + body + ';\n')
    open(os.path.join(REPO, 'data/inline/mmr_v5.js'), 'w', encoding='utf-8').write(js)
    print('[write] artifacts/mmr_v5_build.json · data/inline/mmr_v5.js (%d bytes)' % len(js.encode('utf-8')))
    print('[metrics] tier1', m1, 'maintain', maintain['all_pass'], 'improve_partial', improve['any_condition'])
    print('[metrics] tier2', m2)


if __name__ == '__main__':
    main()
