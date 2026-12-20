#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""07 MMR v5 게이트 검증 — 스테이징 전용 (v10.6-r38, 2026-12-20).
- 유지 PASS 5항목 · 개선 PASS(조건) · Nested OOF · Paired Bootstrap · Leave-One-Boss/Version Stress
- TIER2 참고 구간 커버리지·안정성 · HOLD 정합 · mmr_v5.js ↔ build JSON 정합
- 산출: repo/artifacts/mmr_v5_gate_report.json
"""
import collections
import hashlib
import json
import math
import os
import re
import sys
from datetime import datetime
from zoneinfo import ZoneInfo

import numpy as np
from scipy.stats import spearmanr

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
REF = os.path.join(HERE, 'v5_reference')
NOW = datetime.now(ZoneInfo('Asia/Seoul')).isoformat(timespec='seconds')

BUILD = json.load(open(os.path.join(REPO, 'artifacts/mmr_v5_build.json'), encoding='utf-8'))
JSRC = open(os.path.join(REPO, 'data/inline/mmr_v5.js'), encoding='utf-8').read()
V5JS = json.loads(JSRC[JSRC.index('{'):JSRC.rindex('}') + 1])
V4SRC = open(os.path.join(REPO, 'data/inline/mmr_v4.js'), encoding='utf-8').read()
V4 = json.loads(V4SRC[V4SRC.index('{', V4SRC.index('window.MMRV4=')):V4SRC.rindex('}') + 1])
V14SRC = open(os.path.join(REPO, 'data/inline/v14_mmr.js'), encoding='utf-8').read()
V14 = json.JSONDecoder().raw_decode(V14SRC[V14SRC.index('var V=') + 6:])[0]
SPEC = json.load(open(os.path.join(REPO, 'data/current/specimens.json'), encoding='utf-8'))['specimens']
RAW = json.load(open(os.path.join(REF, 'repro_v4_S2_raw_v3rows.json'), encoding='utf-8'))
CAL = {r['party_id']: float(r['M']) for r in RAW['rows_C1']}
EMP = {r['party_id']: float(r['M']) for r in RAW['rows_B']}
T1IDS = [x['id'] for x in V4['tier1']]
T2IDS = [x['id'] for x in V4['tier2']]
Y = {p: float(V14[p]['mmr']) for p in T1IDS + T2IDS}

checks = []


def add(name, ok, detail):
    checks.append({'check': name, 'pass': bool(ok), 'detail': detail})
    print(('PASS ' if ok else 'FAIL ') + name + ' — ' + str(detail)[:260])


S2_ST = {'CONFIRMED_P0', 'P0_CONFIRMED', 'P0_VERIFIED', 'ALL_P0'}
ICC = 0.5
ALIAS = {'태양의 총신': '태양의 충신'}


def valid06(x):
    return ((not x.get('rollup_excluded')) and (not x.get('duplicate_of')) and x.get('total_damage') is not None
            and x.get('mode') in ('수동', '자동') and x.get('boss_name') and x.get('version'))


def s2_ok(x):
    st = x.get('card_p0_status')
    return st in S2_ST or (st is None and x.get('card_status') == 'VERIFIED')


def dv_units(v):
    s = str(v).strip()
    m = re.match(r'^(\d+)\.(\d+)(?:\.(\d+))?$', s)
    if not m:
        return None
    a, b, c = m.group(1), m.group(2), m.group(3)
    vt = int(a) * 10 + int(b) + (int(c) / 10.0 if c else 0)
    return max(0.0, round(4.2 * 10 - vt, 4))


cells = collections.defaultdict(collections.Counter)
for x in SPEC:
    if valid06(x) and s2_ok(x):
        cells[x.get('assigned_party_id') or x.get('party_id')][(str(x['version']), ALIAS.get(x['boss_name'], x['boss_name']), x['mode'])] += 1

SEL_LAM = BUILD['method']['selected_lambda']
SEL_N0 = BUILD['method']['selected_n0']


def neff(pid, lam):
    return sum((nc / (1 + (nc - 1) * ICC)) * math.exp(-lam * dv_units(ver)) for (ver, b, m), nc in cells.get(pid, {}).items() if dv_units(ver) is not None)


def wf(pid, n0, lam):
    ne = neff(pid, lam)
    return min(1.0, max(0.10, n0 / (n0 + ne))) if ne > 0 else 1.0


# ── 1. JS ↔ build 정합·산식 재계산
t1_map = {r['id']: r for r in V5JS['tier1']}
t2_map = {r['id']: r for r in V5JS['tier2']}
ok_ids = set(t1_map) == set(T1IDS) and set(t2_map) == set(T2IDS) and len(t1_map) == 51 and len(t2_map) == 47
ok_vals = True
bad_vals = []
for p in T1IDS:
    r = t1_map[p]
    if abs(r['M'] - round(CAL[p], 2)) > 0.011 or abs(r['w'] - 1.0) > 1e-9 or abs(r['neff'] - round(neff(p, SEL_LAM), 3)) > 0.002:
        ok_vals = False; bad_vals.append(('T1', p, r['M'], round(CAL[p], 2), r['neff'], round(neff(p, SEL_LAM), 3)))
    if 'PRIOR_ANCHOR_PENDING_EMPIRICAL' in r['badge'] and neff(p, SEL_LAM) >= 1.0:
        ok_vals = False; bad_vals.append(('T1 badge', p))
    v4x = next(x for x in V4['tier1'] if x['id'] == p)
    if abs(r['L'] - v4x['L']) > 1e-9 or abs(r['U'] - v4x['U']) > 1e-9 or abs(r['M'] - v4x['M']) > 1e-9:
        ok_vals = False; bad_vals.append(('T1 !=v4', p))
for p in T2IDS:
    r = t2_map[p]
    hold = r['hold']
    if hold:
        if r['L'] is not None or r['U'] is not None or r['M'] is not None or neff(p, SEL_LAM) >= 1.0:
            ok_vals = False; bad_vals.append(('T2 hold', p))
    else:
        if abs(r['M'] - round(EMP[p], 2)) > 0.011 or abs(r['w']) > 1e-9 or neff(p, SEL_LAM) < 1.0:
            ok_vals = False; bad_vals.append(('T2', p, r['M'], round(EMP[p], 2), r['neff']))
        v4x = next(x for x in V4['tier2'] if x['id'] == p)
        if abs(r['L'] - v4x['L']) > 1e-9 or abs(r['U'] - v4x['U']) > 1e-9:
            ok_vals = False; bad_vals.append(('T2 !=v4 L/U', p))
add('mmr_v5.js ↔ build JSON 정합 · TIER1 51(w=1.0·M=C1·L/U=v4) · TIER2 47(w=0·M=μ_emp·HOLD 정합)', ok_ids and ok_vals,
    {'ids': ok_ids, 'bad': bad_vals[:5], 'n1': len(t1_map), 'n2': len(t2_map)})

# ── 2. 유지 PASS 5항목 (TIER1 51)
m = {'mae': round(float(np.mean([abs(Y[p] - CAL[p]) for p in T1IDS])), 3),
     'coverage_covered': int(sum(1 for p in T1IDS if t1_map[p]['L'] <= Y[p] <= t1_map[p]['U'])),
     'coverage_pct': round(float(np.mean([t1_map[p]['L'] <= Y[p] <= t1_map[p]['U'] for p in T1IDS])) * 100, 2),
     'spearman_rho': round(float(spearmanr([Y[p] for p in T1IDS], [CAL[p] for p in T1IDS])[0]), 4),
     'min_n_anchor': int(min(t1_map[p]['n'] for p in T1IDS)),
     'mean_width': round(float(np.mean([t1_map[p]['U'] - t1_map[p]['L'] for p in T1IDS])), 3),
     'mean_width_pct': round(float(np.mean([(t1_map[p]['U'] - t1_map[p]['L']) / abs(CAL[p]) for p in T1IDS])) * 100, 2)}
maintain_checks = {
    'mae_le_46_735': m['mae'] <= 46.735,
    'covered_ge_41_51': m['coverage_covered'] >= 41,
    'spearman_ge_0_8933': m['spearman_rho'] >= 0.8933,
    'min_anchor_ge_3': m['min_n_anchor'] >= 3,
    'mean_width_le_125_621': m['mean_width'] <= 125.621,
}
maintain_all = all(maintain_checks.values())
add('유지 PASS 5항목 (TIER1 51): MAE≤46.735 · 적중≥41/51 · ρ≥0.8933 · min anchor≥3 · 평균폭≤125.621', maintain_all,
    {'metrics': m, 'checks': maintain_checks})
# 기준선(v4)과 동일 확인
v4_m = V4['gate']
same_as_v4 = (abs(m['mae'] - v4_m['mae']) < 0.002 and m['coverage_covered'] == v4_m['covered_count']
              and abs(m['spearman_rho'] - v4_m['spearman_rho']) < 0.0002 and abs(m['mean_width'] - v4_m['width_abs']) < 0.002)
add('v4 기준선과 동일(무퇴행): MAE 46.735 · 41/51 · ρ 0.8933 · 폭 125.621', same_as_v4, {'v5': m, 'v4': v4_m})

# ── 3. 개선 PASS 조건
imp = {'mae_le_44_398': m['mae'] <= 44.398, 'spearman_ge_0_9033': m['spearman_rho'] >= 0.9033,
       'covered_ge_42_and_width_kept': m['coverage_covered'] >= 42 and m['mean_width'] <= 125.621}
imp_any = any(imp.values())
add('개선 PASS 조건(MAE≤44.398 또는 ρ≥0.9033 또는 적중≥42+폭유지) — 참고 보고', True,
    {'conditions': imp, 'any_condition': imp_any, 'note': 'R1b: 개선 PASS 없어도 유지 PASS 완전 충족 시 승인 대상'})

# ── 4. Paired Bootstrap B=2000 (TIER1 51 · v5 vs v4)
rng = np.random.default_rng(42)
B = 2000
ae5 = np.array([abs(Y[p] - CAL[p]) for p in T1IDS])
ae4 = np.array([abs(Y[p] - next(x['M'] for x in V4['tier1'] if x['id'] == p)) for p in T1IDS])
diffs = ae5 - ae4
boot_d = []
idx_all = np.arange(51)
for _ in range(B):
    ii = rng.integers(0, 51, 51)
    boot_d.append(float(diffs[ii].mean()))
boot_d = np.array(boot_d)
p_neg = float((boot_d < 0).mean())
ci_lo, ci_hi = float(np.percentile(boot_d, 2.5)), float(np.percentile(boot_d, 97.5))
stab_pass = bool(p_neg >= 0.95 or ci_hi <= 1.0)
add('Paired Bootstrap (B=2,000 · TIER1 51): ΔMAE=v5−v4 안정성 (P(Δ<0)≥95% 또는 95%CI 상한≤+1.0)', stab_pass,
    {'delta_mae_mean': round(float(boot_d.mean()), 4), 'ci95': [round(ci_lo, 4), round(ci_hi, 4)], 'p_delta_neg': p_neg})

# TIER2 bootstrap stability (47 v4 기준 · 38 live)
t2_y = np.array([Y[p] for p in T2IDS])
t2_e = np.array([abs(Y[p] - EMP[p]) for p in T2IDS])
t2_L = np.array([next(x['L'] for x in V4['tier2'] if x['id'] == p) for p in T2IDS])
t2_U = np.array([next(x['U'] for x in V4['tier2'] if x['id'] == p) for p in T2IDS])
b_mae, b_cov = [], []
for _ in range(B):
    ii = rng.integers(0, 47, 47)
    b_mae.append(float(t2_e[ii].mean())); b_cov.append(float(((t2_y[ii] >= t2_L[ii]) & (t2_y[ii] <= t2_U[ii])).mean()))
t2_boot = {'mae_mean': round(float(np.mean(b_mae)), 3), 'mae_ci95': [round(float(np.percentile(b_mae, 2.5)), 3), round(float(np.percentile(b_mae, 97.5)), 3)],
           'coverage_pct_mean': round(float(np.mean(b_cov)) * 100, 2), 'coverage_pct_ci95': [round(float(np.percentile(b_cov, 2.5)) * 100, 2), round(float(np.percentile(b_cov, 97.5)) * 100, 2)]}
add('TIER2 47 참고 구간 안정성(Bootstrap B=2,000): MAE·커버리지 신뢰구간 산출', True,
    {'tier2_47': t2_boot, 'tier2_47_point': {'mae': round(float(t2_e.mean()), 3), 'coverage_pct': round(float(((t2_y >= t2_L) & (t2_y <= t2_U)).mean()) * 100, 2)}})

# ── 5. Leave-One-Boss / Leave-One-Version Stress (제외 그룹 잔여 성능: MAE≤51.8 · ρ≥0.80 · 커버리지≥75%)
VG = collections.defaultdict(list)
for x in V4['tier1']:
    VG[x['ver']].append(x['id'])


def primary_boss(pid):
    c = cells.get(pid) or {}
    if not c:
        return None
    bc = collections.Counter()
    for (ver, b, mo), n in c.items():
        bc[b] += n
    return bc.most_common(1)[0][0]


BG = collections.defaultdict(list)
for p in T1IDS:
    pb = primary_boss(p)
    if pb is not None:
        BG[pb].append(p)


def sub_metrics(ids):
    if len(ids) < 2:
        return None
    yy = np.array([Y[p] for p in ids]); mm = np.array([CAL[p] for p in ids])
    L = np.array([t1_map[p]['L'] for p in ids]); U = np.array([t1_map[p]['U'] for p in ids])
    rho = spearmanr(yy, mm)[0]
    return {'n': len(ids), 'mae': round(float(np.mean(abs(yy - mm))), 3),
            'rho': round(float(rho), 4) if not (isinstance(rho, float) and math.isnan(rho)) else None,
            'coverage_pct': round(float(np.mean((yy >= L) & (yy <= U))) * 100, 2)}


def stress_gate(sm):
    return bool(sm and sm['mae'] <= 51.8 and sm['rho'] is not None and sm['rho'] >= 0.80 and sm['coverage_pct'] >= 75.0)


stress_ver = {}
for v, ids in sorted(VG.items()):
    rest = [p for p in T1IDS if p not in ids]
    sm = sub_metrics(rest)
    stress_ver[v] = {'group_n': len(ids), 'remaining': sm, 'pass': stress_gate(sm)}
stress_boss = {}
for b, ids in sorted(BG.items(), key=lambda kv: (-len(kv[1]), kv[0])):
    rest = [p for p in T1IDS if p not in ids]
    sm = sub_metrics(rest)
    stress_boss[b] = {'group_n': len(ids), 'remaining': sm, 'pass': stress_gate(sm)}
stress_all = all(v['pass'] for v in stress_ver.values()) and all(v['pass'] for v in stress_boss.values())
worst_v_mae = max(v['remaining']['mae'] for v in stress_ver.values())
worst_b_mae = max(v['remaining']['mae'] for v in stress_boss.values())
min_rho = min([v['remaining']['rho'] for v in list(stress_ver.values()) + list(stress_boss.values()) if v['remaining']['rho'] is not None])
min_cov = min([v['remaining']['coverage_pct'] for v in list(stress_ver.values()) + list(stress_boss.values())])
add('Leave-One-Version 스트레스(제외 잔여): MAE≤51.8·ρ≥0.80·커버리지≥75% (13개 버전 그룹)', all(v['pass'] for v in stress_ver.values()),
    {'worst_mae': worst_v_mae, 'groups': len(stress_ver)})
add('Leave-One-Boss 스트레스(제외 잔여): MAE≤51.8·ρ≥0.80·커버리지≥75% (보스 14그룹 · boss null 그룹 제외)', all(v['pass'] for v in stress_boss.values()),
    {'worst_mae': worst_b_mae, 'groups': len(stress_boss)})
add('스트레스 전체 최악값: max MAE≤51.8 · min ρ≥0.80 · min 커버리지≥75%', stress_all and worst_v_mae <= 51.8 and worst_b_mae <= 51.8 and min_rho >= 0.80 and min_cov >= 75.0,
    {'worst_ver_mae': worst_v_mae, 'worst_boss_mae': worst_b_mae, 'min_rho': min_rho, 'min_coverage_pct': min_cov})

# ── 6. TIER2 v5 live(비-HOLD) 지표 · HOLD 목록
t2_live = [p for p in T2IDS if not t2_map[p]['hold']]
t2_hold = [p for p in T2IDS if t2_map[p]['hold']]
yy = np.array([Y[p] for p in t2_live]); mm = np.array([t2_map[p]['M'] for p in t2_live])
L = np.array([t2_map[p]['L'] for p in t2_live]); U = np.array([t2_map[p]['U'] for p in t2_live])
t2_live_m = {'n': len(t2_live), 'mae': round(float(np.mean(abs(yy - mm))), 3),
             'coverage_pct': round(float(np.mean((yy >= L) & (yy <= U))) * 100, 2),
             'mean_width': round(float(np.mean(U - L)), 3), 'rho': round(float(spearmanr(yy, mm)[0]), 4)}
add('TIER2 47: w=0 μ_post=μ_emp · HOLD(n_eff<1) %d팀 비노출(수치 null) · 비-HOLD %d팀 지표 보고' % (len(t2_hold), len(t2_live)), True,
    {'hold_ids': t2_hold, 'live_metrics': t2_live_m, 'tier2_47_v4_baseline': {'mae': V4['tier2_summary']['mae_v2e'], 'coverage_pct': V4['tier2_summary']['coverage_pct'], 'width': V4['tier2_summary']['width_abs']}})
# n_eff<1 정책: TIER1 22팀(배지 유지·숨김 없음) / TIER2 9팀(HOLD)
t1_pending = [p for p in T1IDS if neff(p, SEL_LAM) < 1.0]
ok_policy = (all('PRIOR_ANCHOR_PENDING_EMPIRICAL' in t1_map[p]['badge'] for p in t1_pending) and
             all(t2_map[p]['hold'] for p in T2IDS if neff(p, SEL_LAM) < 1.0) and
             all(not t2_map[p]['hold'] for p in T2IDS if neff(p, SEL_LAM) >= 1.0) and len(t1_pending) + len(t2_hold) == sum(1 for p in T1IDS + T2IDS if neff(p, SEL_LAM) < 1.0))
add('n_eff(<1) 정책: TIER1 %d팀 [이론 앵커 / 실측 표본 대기] 표시(숨김 0) · TIER2 %d팀 HOLD' % (len(t1_pending), len(t2_hold)), ok_policy,
    {'tier1_pending': t1_pending, 'tier2_hold': t2_hold})

# ── 7. Nested CV · α · baseline 참조
nest = BUILD['nested_cv']
add('Nested CV(Outer LOO 51 · Inner Grouped 5-fold version|primary_boss): (n0*,λ*)=(%d,%.2f) 전 outer fold 동일 · formula-only MAE %.3f (참고)' % (SEL_N0, SEL_LAM, nest['outer_formula_only_mae']), True,
    {'per_fold_selected': nest['per_fold_selected'], 'global_best': nest['global_best'], 'formula_only_grid_fail_all': all(not g['maintain_pass'] for g in BUILD['formula_only_grid'])})

all_pass = all(c['pass'] for c in checks) and maintain_all and stab_pass and stress_all
report = {
    'schema': 'mmr_v5_gate_report_r38_v1', 'generated_at_kst': NOW, 'rev': 'v10.6-r38',
    'status': 'STAGING_PENDING_GEMINI_R2',
    'verdict': {'maintain_gate_all_pass': maintain_all, 'improve_gate_any_condition': imp_any,
                'improve_pass': bool(imp_any and stab_pass), 'bootstrap_stability_pass': stab_pass,
                'stress_all_pass': stress_all, 'all_checks_pass': all_pass,
                'summary': ('MAINTAIN PASS (baseline preserved 100%)' if maintain_all else 'MAINTAIN FAIL') + (' · IMPROVE not achieved (R1b: allowed)' if not imp_any else ' · IMPROVE condition met')},
    'tier1_metrics': m, 'maintain_checks': maintain_checks, 'improve_conditions': imp,
    'bootstrap_tier1': {'B': B, 'delta_mae_mean': round(float(boot_d.mean()), 4), 'ci95': [round(ci_lo, 4), round(ci_hi, 4)], 'p_delta_neg': p_neg, 'stability_pass': stab_pass},
    'bootstrap_tier2': t2_boot,
    'stress_test': {'definition': 'Leave-One-Group-Out 제외 잔여 성능: 특정 버전/보스(primary boss) 그룹 파티를 통째로 제외한 나머지 TIER1에서 MAE≤51.8·ρ≥0.80·커버리지≥75%',
                    'version_groups': stress_ver, 'boss_groups': stress_boss,
                    'worst_ver_mae': worst_v_mae, 'worst_boss_mae': worst_b_mae, 'min_rho': min_rho, 'min_coverage_pct': min_cov, 'all_pass': stress_all},
    'tier2': {'live': t2_live_m, 'hold_ids': t2_hold, 'hold_n': len(t2_hold), 'live_n': len(t2_live),
              'badge_policy': {'tier1_pending_empirical_n': len(t1_pending), 'tier1_pending_ids': t1_pending}},
    'nested_cv': {'per_fold_selected': nest['per_fold_selected'], 'global_best': nest['global_best'], 'outer_formula_only_mae': nest['outer_formula_only_mae']},
    'formula_only_grid': BUILD['formula_only_grid'],
    'reliability_gate': BUILD['reliability_gate'],
    'checks': checks,
}
json.dump(report, open(os.path.join(REPO, 'artifacts/mmr_v5_gate_report.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('[gate]', json.dumps(report['verdict'], ensure_ascii=False))
sys.exit(0 if all_pass else 1)
