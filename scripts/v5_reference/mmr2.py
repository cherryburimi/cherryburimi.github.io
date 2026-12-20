# -*- coding: utf-8 -*-
"""07 부록 — 새 MMR 엔진 v6 (Root + λ_rec 0.25 + 02 raid 보정) — 2026-12-09 확정 사양

사양 원문: work/mmr-v5/gemini-flip-final.md (§3 산식 · §4 검증 · §3.5 파이프라인 계약)

파이프라인 13단계
  [0] 정제·병합 (build2 담당 — 여기서는 입력 정리부터)
  [1] 4루프 예측 ŷ + rawPred(보정 전 모형값) 읽기 전용 보존
  [2] 02 수동 raid 비율로 4.1 수동 ŷ 보정 (앵커·level 계산 **전**)
  [3] 셀 그룹화 (축 a × 버전 v × 레이드 b × 딜러 d × 계통 t) / 출시 전 분리
  [4] 앵커 M(실측 파티) · A=max · a* (실측값은 그대로)
  [5] level(버전·축) → r = level^0.6 × (ŷ/A)^0.4 → ρ(r) → val
  [6] 앵커 없는 셀: K = 같은 버전 그룹 geomean(앵커/ŷ) → 없으면 1.0
  [7] vsum = mean_b(val/μ_b) × 1000 (출시 후 방)
  [8] 버전별 Z: Δ = 200(vsum − μ_v)/σ_v
  [9] 최신성 감쇠: w'_{p,v} = w_v × 0.25^(단계)   (4.1 1.1 · 4.0 0.25 · 3.9 0.05625 …)
  [10] 신뢰도: Δ' = κ_{p,v}·Δ (Δ>0 에만), κ = 0.78 + 0.22×(그 버전 실측 칸/방) ∈ [0.78, 1.0]
  [11] 축 MMR = 1000 + Σ_v w'Δ' / Σ_v w'
  [12] 합산 = 1000 + 0.5(수동−1000) + 0.5(자동−1000)
  [13] 등급 = 분위수 컷(상위 10·25·55·85·105명)

폐기(이 파일에 없다): 수수료(R0) · 근거가중(R2) · 수축(R3) · R4 α · R6/R7·변동 95% 캡 ·
  R15/R16 · 앵커 대체 · 구 λ 블렌딩 · level 전버전 집계 · κ 전버전 분모 · K 전버전 폴백.
유지: 4루프(ŷ·rawPred) · 셀 그룹 · 앵커 · ρ · level(버전 내부) · K(버전 내부) · vsum ·
  버전별 Z · w_v(0.7~1.1) · λ_rec · κ · 02 raid 보정 · 50:50 · 분위수 등급 · 출시 전 제외.

값만 계산한다. 표시(괄호·등급·비율 버튼)는 template2.html 이 한다.

2026-12-09 주제6 (상한 규칙만 · 단독 적용)
  · 셀: 같은 그룹(딜러·계열)에 그 셀 실측이 있으면 r>1 은 천장 0.98 압축
        val = A·[0.98 − 0.01(1 − e^(−1.5(r−1)))]  → 실측 최고의 98% 이하 · 동점 0
        그 셀에 그 그룹 실측이 없으면 자유(교차 딜러 · K/std)
  · 버전 합산 상한: 없음(폐기 유지)
  · 축: min(MMR_axis, 0.99·M), M = 그 딜러 실측 파티 축 MMR 최대 · 실측 0칸 파티에만
  · 합산 상한: 없음
  · 검토 지표(점수 미개입): d_ratio = 합산 ÷ 그 딜러 실측 합산 최저,
    v_ratio = vsum ÷ 그 딜러 그 버전·축 실측 vsum 최고 (가상 파티만) · 1.2배 초과는 경고
  · 주제2(딜러 그룹 키·앵커 전이)는 넣지 않았다 — 그룹 키는 (딜러, 계열) 그대로.
"""
import math
import os

K = 200.0                  # Z 단위
BASE = 1000.0
VW = {'3.8': 0.7, '3.85': 0.8, '3.9': 0.9, '4.0': 1.0, '4.1': 1.1}   # 버전 고정 가중 w_v
LAMBDA_REC = 0.25          # 최신성 감쇠 λ_rec
KAPPA0, KAPPA1 = 0.78, 0.22   # κ = KAPPA0 + KAPPA1×(실측 칸/방)
LEVEL_BLEND = 0.6          # r = level^0.6 × (ŷ/A)^0.4
RHO_CEIL, RHO_SPAN, RHO_GAMMA = 0.98, 0.01, 1.5   # 주제6 ρ(r>1) = ceil − span(1 − e^(−γ(r−1)))
AXIS_CAP = 0.99            # 축 상한 min(MMR_axis, 0.99·M)
TANK_SOFT_POINT = 1140.0   # v7.1 [2] 탱커리스 Soft Cap 기준점 — 이하면 완전 면제
TANK_SOFT_SLOPE = 0.18     # v7.1 [2] 1,140 초과분 인정 기울기
EST_MINCAP = 0.88         # v7.5 (2026-12-10 제미나이 확정) — 8팀 참고값(mmEst) 전용 같은 딜러 실측 최솟값 계수
VER_RHO_DEFAULT = 0.88    # v7 3단계 — 버전 단계 상한 기본
VER_RHO_STRONG = 0.93     # uCell>=3 & nMeas>=2
VER_RHO_WEAK = 0.84       # uCell==1 & nMeas==1
VER_RHO_LOW_OVERLAP = 0.80  # k<=1 (최우선)
TRANSFER_GAMMA = 0.98      # v7 1단계 — 타 버전 앵커 전이 감쇠 γ
# 검사용 — 참조 구현(S≡1.0) 패리티 확인. env S_OVERRIDE=1.0 이면 S 를 그 값으로 고정한다.
S_OVERRIDE = None
try:
    if os.environ.get('S_OVERRIDE'):
        S_OVERRIDE = float(os.environ['S_OVERRIDE'])
except ValueError:
    S_OVERRIDE = None
MANUAL_VERS = ('3.9', '4.0', '4.1')      # 수동 축은 실측이 있는 세 버전만
LEVEL_MAX, LEVEL_MIN = 2.0, 0.5
VIRT_W, ACT_W = 1.0, 3.0      # 4루프 가중 — 가상 이론값 1.0 · 실측 이론값 3.0(기존 체인 그대로)

ORDER = ['3.8', '3.85', '3.9', '4.0', '4.1']

# 감사(audit) — 마지막 compute() 의 셀·앵커·K 기록. 화면·계산에는 영향이 없다.
AUDIT = {'cells': {}, 'anchor': {}, 'K': {}, 'calib': {}, 'stats': {}}


def _vnum(v):
    out = []
    for x in str(v or '').replace('-', '.').split('.'):
        try:
            out.append(int(x))
        except ValueError:
            out.append(0)
    while len(out) < 3:
        out.append(0)
    return tuple(out[:3])


def _wgeo(pairs):
    """(값, 가중치) 목록의 가중 기하평균. 양수 값만 쓴다."""
    num = den = 0.0
    for v, w in pairs:
        try:
            v = float(v)
        except (TypeError, ValueError):
            continue
        if v <= 0 or not w or w <= 0:
            continue
        num += w * math.log(v)
        den += w
    if den <= 0:
        return None
    return math.exp(num / den)


def rho(r):
    """앵커 위(r>1) 압축 — 주제6 셀 천장.

    val = A·[0.98 − 0.01(1 − e^(−1.5(r−1)))] — 실측 최고의 98% 이하, 수렴값 0.97,
    r 이 커질수록 단조 감소해 값이 겹치지 않는다(동점 0). r ≤ 1 은 그대로.
    """
    if r is None or r <= 0:
        return None
    if r <= 1.0:
        return r
    return RHO_CEIL - RHO_SPAN * (1.0 - math.exp(-RHO_GAMMA * (r - 1.0)))


def degree_cuts(values, targets=(('S+', 10), ('S', 25), ('A', 55), ('B+', 85), ('B', 105))):
    """등급 컷 — 누적 인원(상위 10 = S+, 상위 25 까지 S, …). 2026-12-08 지시 그대로."""
    vs = sorted([v for v in values if v is not None], reverse=True)
    cuts = []
    for g, n in targets:
        n = min(n, len(vs))
        cuts.append((g, round(vs[n - 1], 1) if n > 0 else None))
    cuts.append(('C', 0.0))
    return cuts


def _lam(v):
    """λ_rec 지수 — 최신(4.1)에서 한 단계 뒤로 갈 때마다 0.25배.

    단계 = ORDER 자리 차이(4.0 1단계 · 3.9 2단계 · 3.85 3단계 · 3.8 4단계).
    ORDER 에 없는 버전은 숫자로 어림한다 — 4.1 보다 새 버전은 최신과 같은 단계(0), 더 이른 버전은 맨 아래.
    """
    if v in ORDER:
        return LAMBDA_REC ** (ORDER.index('4.1') - ORDER.index(v))
    return LAMBDA_REC ** (0 if _vnum(v) >= _vnum('4.1') else len(ORDER) - 1)


def compute(parties, bosses, actual, theory, excluded, log=print, totals=None, raid02=None,
            est_nocap=None):
    """반환: {'parties': {pkey: {...}}, 'boss': ..., 'meta': {...}}

    parties  : [{'key','members','roles','ver','tags'}]
    bosses   : [{'id','ver','b','label'}]  (등장 순서)
    actual   : {'manual': {pkey: {bid: (값, 표본수)}}, 'auto': {...}}
    theory   : {'t3': {pkey: (값, 표본수)}, 't4': ..., 't5': ...}
    excluded : {'e02auto','e02gen','e03mid41','e03mid40','e04'} → {pkey: (값, 표본수)}
    raid02   : {pkey: 02 수동 raid 값}  — 4.1 수동 ŷ 보정(사양 §3.7)의 외부 기준
    totals   : (하위호환 인자 — 새 사양에서는 쓰지 않는다: 01 합산 초벌 앵커 폐기)
    """
    pmap = {p['key']: p for p in parties}
    bk = [b['id'] for b in bosses]
    bver = {b['id']: b['ver'] for b in bosses}
    bindex = {b['id']: i for i, b in enumerate(bosses)}
    TH = ('t3', 't4', 't5')
    pver = {p: _vnum(pmap[p].get('ver')) for p in pmap}

    M = {}   # p -> b -> (값, 표본수)  실측 수동 (절대 덮어쓰지 않음)
    A = {}   # p -> b -> (값, 표본수)  실측 자동
    for src, dst in (('manual', M), ('auto', A)):
        for p, row in (actual.get(src) or {}).items():
            if p not in pmap:
                continue
            dst[p] = {}
            for b, v in row.items():
                if b in bindex and v is not None:
                    dst[p][b] = v if isinstance(v, tuple) else (v, 1.0)

    VERS = []
    for b in bk:
        if bver[b] not in VERS:
            VERS.append(bver[b])
    VROOMS = {v: [b for b in bk if bver[b] == v] for v in VERS}
    MVERS = [v for v in VERS
             if v in MANUAL_VERS and any(b in (M.get(p) or {}) for p in pmap for b in VROOMS[v])]
    NEWEST = VERS[-1] if VERS else '4.1'

    AUDIT['cells'].clear(); AUDIT['anchor'].clear(); AUDIT['K'].clear()
    AUDIT['calib'].clear(); AUDIT['stats'].clear()

    T = {p: {} for p in pmap}       # p -> t -> (값, 표본수)
    Tvirt = {p: set() for p in pmap}
    Trev = {p: set() for p in pmap}     # 수동 실측에서 역산한 이론값 — 다시 수동으로 되돌리지 않는다
    for t in TH:
        for p, v in (theory.get(t) or {}).items():
            if p in pmap and v is not None:
                T[p][t] = v if isinstance(v, tuple) else (v, 1.0)

    has_eff = {p: bool(M.get(p) or A.get(p) or T.get(p)) for p in pmap}
    ex_keys = list((excluded or {}).keys())
    has_exc = {p: any(p in (excluded or {}).get(e, {}) for e in ex_keys) for p in pmap}
    live = sorted([p for p in pmap if has_eff[p]], key=lambda x: str(x))   # 순서 고정(부동소수 합 순서까지 같게)
    log('MMR2 v6 시작 — 파티 %d (유효지표 %d · 제외지표만 %d · 무데이터 %d)'
        % (len(pmap), len(live),
           sum(1 for p in pmap if not has_eff[p] and has_exc[p]),
           sum(1 for p in pmap if not has_eff[p] and not has_exc[p])))

    # ══════════════════════════════════════════════════════════════
    # [1] 4루프 예측 — 이론·실측의 비율로 빈 칸을 복원해 ŷ 을 만든다.
    #     · 수수료·상한·수축·앵커 대체 없음(폐기). 값만 현실 눈금으로.
    #     · 실측 칸은 실측값 그대로(절대 덮어쓰지 않는다).
    # ══════════════════════════════════════════════════════════════
    def theory_ratios(weights):
        """R[(i,j)] = T_i / T_j 의 가중 기하평균 (i,j 둘 다 있는 파티)."""
        R = {}
        for i in TH:
            for j in TH:
                if i == j:
                    continue
                pairs = []
                for p in live:
                    if i in T[p] and j in T[p]:
                        pairs.append((T[p][i][0] / T[p][j][0], weights(p, i, j)))
                r = _wgeo(pairs)
                if r:
                    R[(i, j)] = (r, len(pairs))
        return R

    def w_loop1(p, i, j):
        a = T[p][i][1] if i in T[p] else 1.0
        b = T[p][j][1] if j in T[p] else 1.0
        return min(a, b)

    def fill_theory(R, weights):
        n_fill = 0
        for p in live:
            if not T[p]:
                continue
            for i in TH:
                if i in T[p]:
                    continue
                cands = []
                for j in TH:
                    if j == i or j not in T[p]:
                        continue
                    r = R.get((i, j))
                    if r:
                        cands.append((T[p][j][0] * r[0], weights(p, i, j)))
                v = _wgeo(cands)
                if v:
                    T[p][i] = (v, 1.0)
                    Tvirt[p].add(i)
                    n_fill += 1
        return n_fill

    R1 = theory_ratios(w_loop1)
    nf = fill_theory(R1, w_loop1)
    log('1루프 — 이론 간 비율 %d쌍 · 가상 이론값 %d칸' % (len(R1), nf))

    def conv_coef(Meff, skip_rev=False):
        """c[(t,b)] = M_b / T_t 의 가중 기하평균 + 보스 전체 폴백 c[(t,'*')]."""
        c = {}
        for t in TH:
            allpairs = []
            for b in bk:
                pairs = []
                for p in live:
                    if t not in T[p] or b not in Meff.get(p, {}):
                        continue
                    if skip_rev and t in Trev[p]:
                        continue
                    w = min(T[p][t][1], Meff[p][b][1] if isinstance(Meff[p][b], tuple) else 1.0)
                    if Tvirt[p] and t in Tvirt[p]:
                        w *= VIRT_W / ACT_W
                    pairs.append((Meff[p][b][0] / T[p][t][0], w))
                v = _wgeo(pairs)
                if v:
                    c[(t, b)] = v
                allpairs += pairs
            v = _wgeo(allpairs)
            if v:
                c[(t, '*')] = v
        return c

    def coef(c, t, b):
        return c.get((t, b)) or c.get((t, '*'))

    def est_manual_tot(c, Meff):
        """이론값 → 가상 수동값 (보스마다). 실측 수동이 있으면 건드리지 않는다."""
        out = {p: dict(Meff.get(p) or {}) for p in live}
        n = 0
        for p in live:
            for b in bk:
                if b in Meff.get(p, {}):
                    continue
                cands = []
                for t in TH:
                    if t not in T[p] or t in Trev[p]:
                        continue
                    cc = coef(c, t, b)
                    if not cc:
                        continue
                    w = T[p][t][1] * (VIRT_W if (p in Tvirt and t in Tvirt[p]) else 1.0)
                    cands.append((T[p][t][0] * cc, w))
                v = _wgeo(cands)
                if v:
                    out[p][b] = (v, 0.0)      # 표본 0 = 가상
                    n += 1
        return out

    c2 = conv_coef(M, skip_rev=True)
    M2 = est_manual_tot(c2, M)
    n_rev = 0
    for p in live:
        for t in TH:
            if t in T[p]:
                continue
            pairs = []
            for b, mv in (M.get(p) or {}).items():
                cc = coef(c2, t, b)
                if cc:
                    pairs.append((mv[0] / cc, mv[1]))
            v = _wgeo(pairs)
            if v:
                T[p][t] = (v, 1.0)
                Tvirt[p].add(t)
                Trev[p].add(t)
                n_rev += 1
    log('2루프 — 변환 계수 %d개(보스별 %d) · 가상 수동 %d칸 · 수동→이론 복원 %d칸'
        % (len(c2), sum(1 for k in c2 if k[1] != '*'), sum(1 for p in M2 for b in M2[p] if b not in (M.get(p) or {})), n_rev))

    def ma_ratio(Meff):
        """d[b] = M/A (자동·수동 둘 다 실측인 표본) + 전체 폴백."""
        d = {}
        allpairs = []
        for b in bk:
            pairs = []
            for p in live:
                if b in (M.get(p) or {}) and b in (A.get(p) or {}):
                    pairs.append((M[p][b][0] / A[p][b][0], 1.0))
            v = _wgeo(pairs)
            if v:
                d[b] = v
            allpairs += pairs
        v = _wgeo(allpairs)
        if v:
            d['*'] = v
        return d

    M3 = {p: dict(M2.get(p) or {}) for p in live}
    d3 = ma_ratio(M3)
    n3 = 0
    for p in live:
        for b, av in (A.get(p) or {}).items():
            if b in (M.get(p) or {}) or b in (M2.get(p) or {}):
                continue
            d = d3.get(b) or d3.get('*')
            if d:
                M3[p][b] = (av[0] * d, 0.0)
                n3 += 1
    c3 = conv_coef(M3, skip_rev=True)
    n3t = 0
    for p in live:
        for t in TH:
            if t in T[p]:
                continue
            pairs = []
            for b, mv in M3[p].items():
                cc = coef(c3, t, b)
                if cc:
                    pairs.append((mv[0] / cc, mv[1] if mv[1] else 0.5))
            v = _wgeo(pairs)
            if v:
                T[p][t] = (v, 1.0)
                Tvirt[p].add(t)
                Trev[p].add(t)
                n3t += 1
    log('3루프 — 자동→수동 %d칸 · 수동→이론 %d칸' % (n3, n3t))

    def w_loop4(p, i, j):
        def _w(t):
            if t not in T[p]:
                return 1.0
            return T[p][t][1] * (VIRT_W if (p in Tvirt and t in Tvirt[p]) else ACT_W)
        return min(_w(i), _w(j))

    R4 = theory_ratios(w_loop4)
    n4t = 0
    for p in live:
        for i in sorted(Tvirt[p]):
            if i not in T[p]:
                continue
            cands = []
            for j in TH:
                if j == i or j not in T[p]:
                    continue
                r = R4.get((i, j))
                if r:
                    cands.append((T[p][j][0] * r[0], w_loop4(p, i, j)))
            v = _wgeo(cands)
            if v:
                T[p][i] = (v, 1.0)
                n4t += 1
    c4 = conv_coef(M3, skip_rev=True)
    M4 = est_manual_tot(c4, M3)

    def ratio_priority(p, b):
        own_b, own_all = [], []
        boss_pairs = []
        for bb in bk:
            if bb in (M.get(p) or {}) and bb in (A.get(p) or {}):
                r = M[p][bb][0] / A[p][bb][0]
                own_all.append((r, 1.0))
                if bb == b:
                    own_b.append((r, 1.0))
        for q in live:
            if b in (M.get(q) or {}) and b in (A.get(q) or {}):
                boss_pairs.append((M[q][b][0] / A[q][b][0], 1.0))
        for pairs in (own_b, own_all, boss_pairs, list(own_all) + boss_pairs):
            v = _wgeo(pairs)
            if v:
                return v
        return None

    A4 = {p: dict(A.get(p) or {}) for p in live}
    n4a = 0
    for p in live:
        for b in bk:
            if b in (A.get(p) or {}):
                continue
            mv = M4[p].get(b)
            if not mv:
                continue
            r = ratio_priority(p, b)
            if r:
                A4[p][b] = (mv[0] / r, 0.0)
                n4a += 1
    log('4루프 — 가상 이론값 재산출 %d칸 · 가상 수동 %d칸 · 가상 자동 %d칸' % (n4t, len(M4), n4a))

    def boss_mean(src):
        out = {}
        for b in bk:
            vals = [src[p][b][0] for p in live if b in src.get(p, {})]
            if vals:
                out[b] = sum(vals) / len(vals)
        return out

    # 추정값 보정 — 보스마다 실측 평균 ÷ 추정 평균 배율(0.5~2.5)로 추정값을 실측 눈금에 맞춘다.
    def calibrate(src, act):
        klog = {}
        for b in bk:
            actv = [src[p][b][0] for p in live if b in (act.get(p) or {}) and b in src[p]]
            est = [src[p][b][0] for p in live if b in src[p] and b not in (act.get(p) or {})]
            if len(actv) < 3 or not est:
                continue
            ma, me = sum(actv) / len(actv), sum(est) / len(est)
            if ma <= 0 or me <= 0:
                continue
            k = max(0.5, min(2.5, ma / me))
            klog[b] = round(k, 3)
            for p in live:
                if b in src[p] and b not in (act.get(p) or {}):
                    src[p][b] = (src[p][b][0] * k, 0.0)
        return klog

    kM = calibrate(M4, M)
    kA = calibrate(A4, A)
    log('보정 배율 — 수동 %s · 자동 %s' % (kM, kA))

    # 자동만 있는 버전(3.8·3.85)은 이론↔자동 변환계수로 채운다(가짜 수동을 거치지 않는다).
    def conv_coef_auto():
        c = {}
        for t in TH:
            allpairs = []
            for b in bk:
                pairs = []
                for p in live:
                    if t not in T[p] or t in Trev[p] or b not in (A.get(p) or {}):
                        continue
                    pairs.append((A[p][b][0] / T[p][t][0], 1.0))
                v = _wgeo(pairs)
                if v:
                    c[(t, b)] = v
                allpairs += pairs
            v = _wgeo(allpairs)
            if v:
                c[(t, '*')] = v
        return c

    CA = conv_coef_auto()
    Tao = {p: {} for p in live}
    for p in live:
        for t in TH:
            cands = []
            for b, av in (A.get(p) or {}).items():
                cc = CA.get((t, b)) or CA.get((t, '*'))
                if cc:
                    cands.append((av[0] / cc, 1.0))
            v = _wgeo(cands) if cands else None
            if v is None and t in T[p]:
                v = T[p][t][0]
            if v:
                Tao[p][t] = v
    n_ca = 0
    for p in live:
        for b in bk:
            if b in (A.get(p) or {}) or b in A4[p]:
                continue
            cands = []
            for t in TH:
                if t not in Tao[p]:
                    continue
                cc = CA.get((t, b)) or CA.get((t, '*'))
                if cc:
                    cands.append((Tao[p][t] * cc, 1.0))
            v = _wgeo(cands)
            if v:
                A4[p][b] = (v, 0.0)
                n_ca += 1
    log('자동 전용 가상 이론(T_auto) %d파티 · 자동 빈 칸 %d개'
        % (sum(1 for p in live if Tao[p]), n_ca))

    # 미기록 보스 외삽 — 파티 수준(중앙값) × 그 보스 평균. 95% 상한은 폐기(사양).
    muM0 = boss_mean(M4)
    muA0 = boss_mean(A4)
    for p in live:
        for src, mu, act, tag in ((M4, muM0, M, 'm'), (A4, muA0, A, 'a')):
            rel, n_own = [], 0
            for b, v in src[p].items():
                if tag == 'm' and bver.get(b) not in MVERS:
                    continue
                if b in mu and mu[b] > 0:
                    rel.append(v[0] / mu[b])
                    if b in (act.get(p) or {}):
                        n_own += 1
            if not rel:
                continue
            rel.sort()
            med = rel[len(rel) // 2] if len(rel) % 2 else (rel[len(rel)//2 - 1] + rel[len(rel)//2]) / 2.0
            w = n_own / (n_own + 2.0)                 # 근거가 적을수록 1(보스 평균)로 당긴다
            level = 1.0 + (med - 1.0) * w if med > 1 else 1.0 - (1.0 - med) * w
            level = max(LEVEL_MIN, min(LEVEL_MAX, level))
            for b in bk:
                if b in src[p] or b not in mu:
                    continue
                if tag == 'm' and bver.get(b) not in MVERS:
                    continue
                src[p][b] = (level * mu[b], 0.0)

    # 수동 실측이 없는 버전(3.8·3.85)은 수동 값을 비워 둔다.
    for p in live:
        for b in list(M4.get(p) or {}):
            if bver.get(b) not in MVERS:
                del M4[p][b]

    # ── ŷ(원시예측) 확정 — 소수 1자리(화면 눈금). rawPred 로 읽기 전용 보존한다. ──
    pred = {'M': {}, 'A': {}}
    for p in live:
        pred['M'][p] = {b: round(M4[p][b][0], 1) for b in bk if b in M4[p]}
        pred['A'][p] = {b: round(A4[p][b][0], 1) for b in bk if b in A4[p]}
    raw = {'M': {p: dict(row) for p, row in pred['M'].items()},
           'A': {p: dict(row) for p, row in pred['A'].items()}}

    # ══════════════════════════════════════════════════════════════
    # [2] 02 수동 raid 비율로 4.1 수동 ŷ 보정 (사양 §3.7)
    #     대상 = 4.1 수동 실측 0칸 + 그룹(딜러×계통) 4.1 수동 앵커 존재 + 둘 다 02 raid 표에 있음
    #     k_q = (raid_q/raid_a*) ÷ (ŷ_q/ŷ_a*) → 4.1 수동 3방 ŷ 에 곱한다. 실측·앵커 불변.
    # ══════════════════════════════════════════════════════════════
    pgroup = {}
    for p in pmap:
        _roles = pmap[p].get('roles') or []
        _mem = pmap[p].get('members') or []
        try:
            _d = _mem[_roles.index('딜러')]
        except (ValueError, IndexError):
            _d = _mem[0] if _mem else ''
        # v7 1단계 — 그룹 = 딜러 단일 키. 문자열이 아니라 1-튜플로 두어
        #   pgroup[p][0](561행)과 '/'.join(g) 직렬화 6곳이 그대로 동작한다.
        pgroup[p] = (_d,)
    groups = {}
    for p in pmap:
        groups.setdefault(pgroup[p], []).append(p)
    # 주제6 — 딜러 판정은 파티 속성 `dl`(딜러 표기)으로. 2딜러 표기(`A · B`)는
    #   그룹 키(주제2 몫)를 건드리지 않으려고 지금처럼 딜러 슬롯 인물로 둔다.
    #   단일 딜러 파티에서는 `dl` == 딜러 슬롯 인물임을 빌드에서 확인했다.
    pdealer = {}
    for p in pmap:
        _dl = str(pmap[p].get('dl') or '').strip()
        pdealer[p] = _dl if (_dl and '·' not in _dl) else pgroup[p][0]

    def released(k, v):
        return _vnum(v) >= pver[k]

    corr = {}
    if raid02:
        anchors41 = {}
        for g, members in groups.items():
            meas = [(k, (M.get(k) or {})['4.1.b1'][0]) for k in members
                    if '4.1.b1' in (M.get(k) or {}) and released(k, '4.1')]
            if meas:
                anchors41[g] = max(meas, key=lambda x: x[1])[0]
        for k in sorted(pred['M']):
            if not released(k, '4.1'):
                continue
            if any(b in (M.get(k) or {}) for b in VROOMS.get('4.1', [])):
                continue                       # 4.1 수동 실측이 1칸이라도 있으면 미적용
            g = pgroup[k]
            a_k = anchors41.get(g)
            if not a_k or a_k == k:
                continue
            if k not in raid02 or a_k not in raid02 or not raid02[a_k]:
                continue
            ph = pred['M'][k].get('4.1.b1')
            a_ph = pred['M'][a_k].get('4.1.b1')
            if ph and a_ph:
                corr[k] = {'factor': (float(raid02[k]) / float(raid02[a_k])) / (ph / a_ph),
                           'raid': raid02[k], 'anchor': a_k, 'raidAnchor': raid02[a_k]}
        for k, rec in corr.items():
            for b in VROOMS.get('4.1', []):
                if b in pred['M'][k]:
                    pred['M'][k][b] = pred['M'][k][b] * rec['factor']
    AUDIT['calib'] = {k: round(v['factor'], 6) for k, v in corr.items()}
    log('02 raid 보정 — %d파티 %s' % (len(corr), AUDIT['calib']))

    # ══════════════════════════════════════════════════════════════
    # [3]·[4] 셀 그룹화 + 앵커
    #   셀 = (축, 버전, 방, 그룹). 그룹 안에서 그 버전·방·축의 실측이 있으면
    #   최댓값이 앵커 A, 실측 파티는 실측값 그대로.
    # ══════════════════════════════════════════════════════════════
    bmu = {'M': {}, 'A': {}}
    for ax in ('M', 'A'):
        for b in bk:
            vals = [pred[ax][k][b] for k in sorted(pred[ax]) if b in pred[ax][k]]
            bmu[ax][b] = sum(vals) / len(vals) if vals else None

    # [5] level — **그 버전·그 축의 실측 칸**에서만 (버전 내부)
    lvl = {'M': {}, 'A': {}}
    for ax in ('M', 'A'):
        for k in sorted(pred[ax]):
            for v in VERS:
                if ax == 'M' and v not in MVERS:
                    continue
                xs = [(M if ax == 'M' else A)[k][b][0] / bmu[ax][b] for b in VROOMS[v]
                      if b in ((M if ax == 'M' else A).get(k) or {}) and bmu[ax].get(b)]
                if xs:
                    lvl[ax][(k, v)] = math.exp(sum(math.log(x) for x in xs) / len(xs))

    cells = {}
    anchor = {}
    for ax in ('M', 'A'):
        Act = M if ax == 'M' else A
        for v in VERS:
            if ax == 'M' and v not in MVERS:
                continue
            for b in VROOMS[v]:
                for g in sorted(groups):
                    cand = [k for k in groups[g] if b in (pred[ax].get(k) or {})]
                    if not cand:
                        continue
                    cg = (ax, v, b, g)
                    rel = [k for k in cand if released(k, v)]
                    meas = [(k, Act[k][b][0]) for k in rel if b in (Act.get(k) or {})]
                    row = cells.setdefault(cg, {})
                    if meas:
                        a_k, a_v = max(meas, key=lambda x: x[1])
                        anchor[cg] = {'p': a_k, 'v': a_v, 'nMeas': len(meas)}
                        for k in cand:
                            if b in (Act.get(k) or {}) and released(k, v):
                                row[k] = {'val': Act[k][b][0], 'kind': 'measured'}
                            elif not released(k, v):
                                row[k] = {'val': pred[ax][k][b], 'kind': 'prerelease'}
                            else:
                                pr = (pred[ax][k].get(b) or 0.0) / a_v if a_v else None
                                lq = lvl[ax].get((k, v))
                                r = (lq ** LEVEL_BLEND) * (pr ** (1 - LEVEL_BLEND)) if (lq and pr) else pr
                                rv = rho(r)
                                row[k] = {'val': a_v * (rv if rv is not None else 1.0),
                                          'kind': 'anchored', 'r': r,
                                          'level': lq, 'anchor': a_k}
                    else:
                        for k in cand:
                            row[k] = {'val': pred[ax][k][b],
                                      'kind': 'prerelease' if not released(k, v) else 'std'}

    # ══════════════════════════════════════════════════════════════
    # [4-b] v7 1단계 — 앵커 전이 (γ=0.98) · 미등장 딜러 표시
    #   직접 실측 앵커(391칸)는 손대지 않고, 앵커가 없는 셀에만 같은 축·같은 그룹·같은 방 슬롯
    #   (b.split('.')[-1])의 **다른 버전 직접 앵커** 중 버전 거리 최소를 골라 옮긴다.
    #   S = vmed(ax,v,b)/vmed(ax,v2,b2) (그 보스 실측 중앙값 비율) · tr = 앵커값·S·γ
    #   anchor[cg] = {'p','v':tr,'nMeas':0,'transfer','S_val','S_n'} · kind 는 'anchored'(r 계산 동일)
    # ══════════════════════════════════════════════════════════════
    vorder = {v: i for i, v in enumerate(ORDER)}
    unseen_dealer_ver = {}
    for v in VERS:
        for g in sorted(groups):
            unseen_dealer_ver[(v, g)] = not any(released(k, v) for k in groups[g])
    direct_anchors = dict(anchor)
    vmed = {}
    for ax in ('M', 'A'):
        Act = M if ax == 'M' else A
        for v in VERS:
            if ax == 'M' and v not in MVERS:
                continue
            for b in VROOMS[v]:
                xs = sorted(Act[k][b][0] for k in Act if b in Act[k])
                if xs:
                    vmed[(ax, v, b)] = xs[len(xs) // 2] if len(xs) % 2 else \
                        (xs[len(xs) // 2 - 1] + xs[len(xs) // 2]) / 2.0
    n_transfer = 0
    for ax in ('M', 'A'):
        Act = M if ax == 'M' else A
        for v in VERS:
            if ax == 'M' and v not in MVERS:
                continue
            for b in VROOMS[v]:
                slot = b.split('.')[-1]
                for g in sorted(groups):
                    cg = (ax, v, b, g)
                    if cg in direct_anchors:
                        continue
                    row = cells.get(cg)
                    if not row:
                        continue
                    cands = []
                    for (c_ax, c_v, c_b, c_g), anc in direct_anchors.items():
                        if c_ax != ax or c_g != g or c_v == v:
                            continue
                        # 기증 버전은 **더 이전 버전만** — 뒤 버전 실측을 앞 버전으로 당기지 않는다.
                        if vorder.get(c_v, 9) >= vorder.get(v, 9):
                            continue
                        if c_b.split('.')[-1] != slot:
                            continue
                        cands.append((abs(vorder.get(c_v, 9) - vorder.get(v, 9)),
                                      vorder.get(c_v, 9), c_v, c_b, anc))
                    if not cands:
                        continue
                    _, _, v2, b2, anc2 = min(cands, key=lambda x: (x[0], x[1], x[2]))
                    m_cur, m_src = vmed.get((ax, v, b)), vmed.get((ax, v2, b2))
                    if m_cur and m_src and m_src > 0:
                        s_val = m_cur / m_src
                        s_n = len([k for k in Act
                                   if b in Act[k] and b2 in Act[k]])
                    else:
                        s_val, s_n = 1.0, 0
                    if S_OVERRIDE is not None:                       # 패리티 검사용 고정
                        s_val = S_OVERRIDE
                    tr = anc2['v'] * s_val * TRANSFER_GAMMA
                    anchor[cg] = {'p': anc2['p'], 'v': tr, 'nMeas': 0,
                                  'transfer': v2, 'S_val': s_val, 'S_n': s_n}
                    n_transfer += 1
                    for k in row:
                        if not released(k, v):
                            continue                      # 출시 전 칸은 pred 그대로
                        pr = (pred[ax][k].get(b) or 0.0) / tr if tr else None
                        lq = lvl[ax].get((k, v))
                        r = (lq ** LEVEL_BLEND) * (pr ** (1 - LEVEL_BLEND)) if (lq and pr) else pr
                        rv = rho(r)
                        row[k] = {'val': tr * (rv if rv is not None else 1.0),
                                  'kind': 'anchored', 'r': r,
                                  'level': lq, 'anchor': anc2['p']}
    AUDIT['unseen'] = {'%s|%s' % (v, '/'.join(g)): bool(x)
                       for (v, g), x in sorted(unseen_dealer_ver.items())}
    AUDIT['transfer'] = {'%s|%s|%s|%s' % (a, v, b, '/'.join(g)):
                         {'from': an['transfer'], 'S_val': round(an['S_val'], 8), 'S_n': an['S_n']}
                         for (a, v, b, g), an in sorted(anchor.items()) if an.get('transfer') is not None}
    log('앵커 전이 — 직접 %d칸 · 전이 %d칸 (γ %.2f)' % (len(direct_anchors), n_transfer, TRANSFER_GAMMA))

    # [6] 앵커 없는 셀 — K = 같은 버전 그룹 geomean(앵커값 / ŷ). 없으면 1.0 (버전 내부)
    KFAC = {}
    for ax in ('M', 'A'):
        for v in VERS:
            if ax == 'M' and v not in MVERS:
                continue
            for g in sorted(groups):
                ks = []
                for b in VROOMS[v]:
                    an = anchor.get((ax, v, b, g))
                    ph = pred[ax].get(an['p'], {}).get(b) if an else None
                    if an and ph:
                        ks.append(an['v'] / ph)
                if ks:
                    KFAC[(ax, v, g)] = math.exp(sum(math.log(x) for x in ks) / len(ks))
    for (ax, v, b, g), row in cells.items():
        for k, rec in row.items():
            if rec['kind'] == 'std':
                kf = KFAC.get((ax, v, g), 1.0)
                rec['val'] = (rec['val'] or 0.0) * kf
                rec['kind'] = 'K'
                rec['K'] = kf
    AUDIT['K'] = {'%s|%s|%s' % (a, v, '/'.join(g)): round(x, 8)
                  for (a, v, g), x in sorted(KFAC.items())}

    # [7] vsum — 보스 평균으로 정규화한 방 값의 평균 × 1,000 (출시 후 방)
    bmu2 = {'M': {}, 'A': {}}
    for ax in ('M', 'A'):
        for b in bk:
            v = bver[b]
            vals = [rec['val'] for (a2, v2, b2, g), row in cells.items()
                    if a2 == ax and b2 == b for k, rec in row.items()
                    if rec.get('val') and released(k, v)]
            bmu2[ax][b] = sum(vals) / len(vals) if vals else None

    def vsum_of(ax, k, v):
        vals = []
        for b in VROOMS[v]:
            rec = (cells.get((ax, v, b, pgroup[k])) or {}).get(k)
            if not rec or not rec.get('val') or not bmu2[ax].get(b):
                return None
            vals.append(rec['val'] / bmu2[ax][b])
        return (sum(vals) / len(vals)) * 1000.0 if vals else None

    # ══════════════════════════════════════════════════════════════
    # [7-b] v7 3단계 — 버전 단계 상한 (ρ 체인 · 축 0.99 는 [12-a] 그대로)
    #   그룹(딜러)·버전·축의 실측 파티 P*가 정한 U(최고 vsum) 대비 비실측 파티를 ρ·U 로 자른다.
    #   vsum_of 는 bmu2 고정 상태에서 셀 값에 선형이므로 그 버전 셀 val 에 f=lim/vsum 을 곱하면 정확히 lim.
    #   ρ 우선순위: k≤1 → 0.80 · (uCell≥3 & nMeas≥2) → 0.93 · (uCell==1 & nMeas==1) → 0.84 · 기본 0.88
    #   · 사양 ⑥: 그 버전에 등장하지 않은 딜러(unseen_dealer_ver)는 건너뛴다.
    # ══════════════════════════════════════════════════════════════
    def ver_rho(u_cell, n_meas, k_overlap):
        if k_overlap <= 1:
            return VER_RHO_LOW_OVERLAP
        if u_cell >= 3 and n_meas >= 2:
            return VER_RHO_STRONG
        if u_cell == 1 and n_meas == 1:
            return VER_RHO_WEAK
        return VER_RHO_DEFAULT

    ver_cap_hits = []
    ver_rho_all = []
    floor_hits = []   # v7.1 [1] 비실측 파티 하한 발동 기록
    for ax in ('M', 'A'):
        for v in VERS:
            if ax == 'M' and v not in MVERS:
                continue
            for g in sorted(groups):
                if unseen_dealer_ver.get((v, g), False):
                    continue
                mset = []
                for p in groups[g]:
                    if not released(p, v):
                        continue
                    m_cnt = sum(1 for b in VROOMS[v]
                                if ((cells.get((ax, v, b, g)) or {}).get(p) or {}).get('kind') == 'measured')
                    if m_cnt >= 1:
                        mset.append((p, m_cnt))
                if not mset:
                    continue
                p_star, u_cell = max(mset, key=lambda it: ((vsum_of(ax, it[0], v) or 0.0), it[1]))
                u_val = vsum_of(ax, p_star, v)
                if not u_val:
                    continue
                n_meas = len(mset)
                star_members = set(pmap.get(p_star, {}).get('members') or [])
                # v7.1 [1] 하한 기준값 — 같은 (딜러, 버전, 축)의 실측 파티(mset)가 2개 이상일 때만
                _umin = (min((vsum_of(ax, _q, v) or 0.0) for _q, _c in mset)
                         if len(mset) >= 2 else None)
                for p in groups[g]:
                    if p == p_star or not released(p, v):
                        continue
                    row_cells = [(b, (cells.get((ax, v, b, g)) or {}).get(p)) for b in VROOMS[v]]
                    if any(c and c.get('kind') == 'measured' for _b, c in row_cells):
                        continue
                    cur = vsum_of(ax, p, v)
                    if cur is None or cur <= 0:
                        continue
                    k_overlap = len(set(pmap.get(p, {}).get('members') or []) & star_members)
                    rv = ver_rho(u_cell, n_meas, k_overlap)
                    lim = rv * u_val
                    ver_rho_all.append({'p': p, 'ax': ax, 'v': v, 'k': k_overlap,
                                        'uCell': u_cell, 'nMeas': n_meas, 'rho': rv,
                                        'vsum': round(cur, 1), 'lim': round(lim, 1)})
                    if cur > lim:
                        scale = lim / cur
                        for _b, c in row_cells:
                            if c and c.get('kind') not in ('measured', 'prerelease') and c.get('val'):
                                c['val'] = c['val'] * scale
                        ver_cap_hits.append({'p': p, 'ax': ax, 'v': v, 'g': '/'.join(g),
                                             'pStar': p_star, 'rho': rv, 'k': k_overlap,
                                             'uCell': u_cell, 'nMeas': n_meas,
                                             'before': round(cur, 1), 'after': round(lim, 1),
                                             'loss': round(cur - lim, 1)})
                    # ── v7.1 [1] 비실측 파티 하한 (ρ 상한 직후 · 버전 Z 이전) ──
                    #   ρ 상한은 최고 실측(U_max) 기준이라, 캡을 맞고도 최저 실측(U_min)보다
                    #   위에 남는 비실측 파티가 있다. 그 파티의 셀 3개에 (U_min−1e-6)/cur 를 곱한다.
                    #   실측(kind=measured)·출시 전(prerelease) 셀은 건드리지 않는다.
                    if _umin:
                        _before2 = vsum_of(ax, p, v)
                        if _before2 and _before2 >= _umin:
                            _f2 = (_umin - 1e-6) / _before2
                            for _b, c in row_cells:
                                if c and c.get('kind') not in ('measured', 'prerelease') and c.get('val'):
                                    c['val'] = c['val'] * _f2
                            _chk = vsum_of(ax, p, v)
                            if _chk and _chk >= _umin:   # 부동소수 잔차가 남으면 한 번 더 보정
                                _f3 = (_umin * 0.999999) / _chk
                                for _b, c in row_cells:
                                    if c and c.get('kind') not in ('measured', 'prerelease') and c.get('val'):
                                        c['val'] = c['val'] * _f3
                            floor_hits.append({'p': p, 'ax': ax, 'v': v, 'g': '/'.join(g),
                                               'before': round(_before2, 1),
                                               'after': round(vsum_of(ax, p, v), 1),
                                               'umin': round(_umin, 1), 'f': round(_f2, 6)})
    AUDIT['verRho'] = ver_rho_all
    _rho_cnt = {}
    for _h in ver_rho_all:
        _rho_cnt[_h['rho']] = _rho_cnt.get(_h['rho'], 0) + 1
    log('버전 상한 — ρ 분포 %s (합 %d) · 발동 %d칸 · 손실 %.1f'
        % ({k: _rho_cnt[k] for k in sorted(_rho_cnt, reverse=True)}, len(ver_rho_all),
           len(ver_cap_hits), sum(h['loss'] for h in ver_cap_hits)))
    # ── v7.1 [1] 사후 검증: 하한 적용 뒤 비실측 파티가 최저 실측(U_min)보다 낮은지 재계수 ──
    _floor_check = {'viol': 0, 'rows': []}
    for _ax in ('M', 'A'):
        for _v in VERS:
            if _ax == 'M' and _v not in MVERS:
                continue
            for _g in sorted(groups):
                if unseen_dealer_ver.get((_v, _g), False):
                    continue
                _ms = []
                for _q in groups[_g]:
                    if not released(_q, _v):
                        continue
                    if sum(1 for _b in VROOMS[_v]
                           if ((cells.get((_ax, _v, _b, _g)) or {}).get(_q) or {}).get('kind') == 'measured') >= 1:
                        _ms.append(_q)
                if len(_ms) < 2:
                    continue
                _u = min(vsum_of(_ax, _q, _v) for _q in _ms)
                for _q in groups[_g]:
                    if _q in _ms or not released(_q, _v):
                        continue
                    _cv = vsum_of(_ax, _q, _v)
                    if _cv is not None and _cv >= _u:
                        _floor_check['viol'] += 1
                        _floor_check['rows'].append([_q, _ax, _v, round(_cv, 3), round(_u, 3)])
    AUDIT['floorCheck'] = _floor_check
    log('비실측 하한 [1] — 발동 %d칸 · 검증 위반 %d행 (전부 U_min 미만)'
        % (len(floor_hits), _floor_check['viol']))
    AUDIT['verHits'] = ver_cap_hits

    # [8] 버전별 Z (수동+자동 혼합 분포, 출시 전 제외)
    stats = {}
    for v in VERS:
        vals = []
        for k in sorted(set(list(pred['M']) + list(pred['A']))):
            if not released(k, v):
                continue
            x = vsum_of('M', k, v)
            if x is not None:
                vals.append(x)
            x = vsum_of('A', k, v)
            if x is not None:
                vals.append(x)
        if vals:
            mu = sum(vals) / len(vals)
            sd = math.sqrt(sum((x - mu) ** 2 for x in vals) / len(vals))
        else:
            mu = sd = None
        stats[v] = {
            'mu': mu, 'sd': sd, 'n': len(vals), 'manual': v in MVERS,
            'rooms': len(VROOMS[v]),
            'nM': sum(1 for k in pred['M'] if vsum_of('M', k, v) is not None),
            'nA': sum(1 for k in pred['A'] if vsum_of('A', k, v) is not None)}
    log('버전 분포 — ' + ' · '.join('%s μ%.0f σ%.1f n%d' % (v, s['mu'], s['sd'], s['n'])
                                   for v, s in stats.items() if s['sd']))

    def kappa(k, ax, v):
        rooms = VROOMS[v]
        if not rooms:
            return 1.0
        Act = M if ax == 'M' else A
        nobs = sum(1 for b in rooms if b in (Act.get(k) or {}))
        return min(1.0, max(KAPPA0, KAPPA0 + KAPPA1 * (nobs / len(rooms))))

    # [9]·[10]·[11] 축 MMR
    res = {}
    for k in live:
        dv, det = [], {}
        for v in VERS:
            st = stats[v]
            if not st['sd']:
                continue
            if not released(k, v):
                continue                                  # 출시 전 칸 제외
            w = VW.get(v, 1.0) * _lam(v)                  # [9] λ_rec
            det[v] = {'mu': round(st['mu'], 2), 'sigma': round(st['sd'], 2), 'weight': round(w, 6)}
            for ax in ('M', 'A'):
                if ax == 'M' and v not in MVERS:
                    continue
                s = vsum_of(ax, k, v)
                if s is None:
                    continue
                d = K * (s - st['mu']) / st['sd']         # [8]
                kp = kappa(k, ax, v)                      # [10]
                d2 = d * kp if d > 0 else d
                dv.append((ax, w, d2))
                det[v][ax] = {'vsum': round(s, 1), 'delta': round(d, 2),
                              'kappa': round(kp, 4), 'contrib': round(w * d2, 2),
                              'obs': sum(1 for b in VROOMS[v] if b in ((M if ax == 'M' else A).get(k) or {}))}
        out = {}
        for ax in ('M', 'A'):
            dl = [(w, d) for a, w, d in dv if a == ax]
            out[ax] = (BASE + sum(w * d for w, d in dl) / sum(w for w, _d in dl)) if dl else None
        evM = sum(1 for b in bk if b in (M.get(k) or {}))
        evA = sum(1 for b in bk if b in (A.get(k) or {}))
        # 합산([12] 50:50)은 축 상한 뒤에 매긴다 — 아래 상한 블록 다음에서 채운다.
        res[k] = {
            'mmrM': out['M'], 'mmrA': out['A'], 'mmr': None,
            'nM': sum(1 for a, _w, _d in dv if a == 'M'),
            'nA': sum(1 for a, _w, _d in dv if a == 'A'),
            'evidM': evM, 'evidA': evA,
            'infM': not bool(M.get(k)), 'infA': not bool(A.get(k)),
            'excl_only': False, 'unest': False,
            'versDetail': det,
        }

    # ════════════════════════════════════════════════
    # [12-a] 축 상한 — min(MMR_axis, 0.99·M)
    #   M = 그 딜러(g = 딜러) 실측 파티의 축 MMR 최대. 실측이 한 칸도 없는(가상만) 파티에만 건다.
    #   상한은 합산 단계에 들어가기 전 축 값에 적용한다 — 합산 상한은 없다(폐기).
    # ════════════════════════════════════════════════
    axis_hits = []
    for ax, key, evk in (('M', 'mmrM', 'evidM'), ('A', 'mmrA', 'evidA')):
        byd = {}
        for k in sorted(live):
            if res[k][key] is not None:
                byd.setdefault(pdealer[k], []).append(k)
        for d in sorted(byd):
            ks = byd[d]
            meas = [k for k in ks if res[k][evk] > 0]
            if not meas:
                continue
            U = max(res[k][key] for k in meas)
            lim = AXIS_CAP * U
            for k in ks:
                if res[k][evk] > 0:
                    continue
                if res[k][key] > lim:
                    axis_hits.append({'p': k, 'ax': ax, 'd': d,
                                      'before': round(res[k][key], 1),
                                      'after': round(lim, 1), 'U': round(U, 1)})
                    res[k][key] = lim

    # 축 역전 0 (가상 파티 축 MMR ≤ 그 딜러 실측 축 MMR 최대) — 상한 뒤 자동 확인
    for ax, key, evk in (('M', 'mmrM', 'evidM'), ('A', 'mmrA', 'evidA')):
        byd = {}
        for k in sorted(live):
            if res[k][key] is not None:
                byd.setdefault(pdealer[k], []).append(k)
        for d, ks in byd.items():
            meas = [res[k][key] for k in ks if res[k][evk] > 0]
            if not meas:
                continue
            U = max(meas)
            bad = [(k, round(res[k][key], 1)) for k in ks
                   if res[k][evk] == 0 and res[k][key] > U + 1e-6]
            assert not bad, ('축 역전', d, ax, bad[:3])

    # [12] 합산 50:50 — 상한 뒤 축 값으로
    for k in live:
        oM, oA = res[k]['mmrM'], res[k]['mmrA']
        if oM is not None and oA is not None:
            res[k]['mmr'] = BASE + 0.5 * (oM - BASE) + 0.5 * (oA - BASE)
        else:
            res[k]['mmr'] = oM if oA is None else oA
        res[k]['unest'] = res[k]['mmr'] is None
        # v7.1 [2] 탱커리스 Soft Cap 1,140 — 합산·축 상한 뒤 total 과 축 값에 같은 배율.
        #   mmr = min(mmr, 1140 + 0.18·max(0, mmr−1140)) · 1,140 이하는 완전 면제.
        #   r = after/before 를 mmrM·mmrA 에도 곱해 01·02·03 축 표와 06 총점을 맞춘다.
        _ded = 0.0
        if res[k]['mmr'] is not None and '탱커' not in (pmap.get(k, {}).get('roles') or []) \
                and res[k]['mmr'] > TANK_SOFT_POINT:
            _before = res[k]['mmr']
            _after = TANK_SOFT_POINT + TANK_SOFT_SLOPE * (_before - TANK_SOFT_POINT)
            _ded = _before - _after
            _r = _after / _before
            res[k]['mmr'] = _after
            if res[k]['mmrM'] is not None:
                res[k]['mmrM'] = res[k]['mmrM'] * _r
            if res[k]['mmrA'] is not None:
                res[k]['mmrA'] = res[k]['mmrA'] * _r
        res[k]['reluDeducted'] = _ded

    # ── 셀 값·출처를 파티별로 붙인다(01·06 공통) ─────────────────
    def cellrec(ax, k, b, v):
        rec = (cells.get((ax, v, b, pgroup[k])) or {}).get(k)
        if not rec:
            return None
        kind = rec['kind']
        src = {'measured': 'OBS', 'anchored': 'ANCHOR_REL',
               'K': 'K_INHERIT', 'prerelease': 'PRE_REL'}.get(kind, kind)
        return {'val': round(rec['val'], 1) if rec.get('val') is not None else None,
                'rawPred': raw[ax].get(k, {}).get(b),
                'sourceType': src,
                'anchorId': (rec.get('anchor') if kind == 'anchored' else
                             (anchor.get((ax, v, b, pgroup[k])) or {}).get('p'))}

    for k in live:
        r = res[k]
        r['bossM'] = {}
        r['bossA'] = {}
        r['cells'] = {}
        for ax, key in (('M', 'bossM'), ('A', 'bossA')):
            for v in VERS:
                if ax == 'M' and v not in MVERS:
                    continue
                for b in VROOMS[v]:
                    cr = cellrec(ax, k, b, v)
                    if not cr:
                        continue
                    r['cells'].setdefault(b, {})[ax.lower()] = cr
                    if cr['val'] is not None:
                        r[key][b] = cr['val']
        r['cellM'] = {b: (1 if b in (M.get(k) or {}) else 0) for b in r['bossM']}
        r['cellA'] = {b: (1 if b in (A.get(k) or {}) else 0) for b in r['bossA']}

    # ════════════════════════════════════════════════
    # 검토 지표 — 점수에 개입하지 않는다 (주제6 §1)
    #  d_ratio = 합산 MMR ÷ 그 딜러 실측 파티 합산 MMR의 최저
    #  v_ratio = vsum ÷ 그 딜러·그 버전·그 축 실측 vsum의 최고 (실측 0칸 파티만)
    #  둘 다 1.2배 초과를 경고로 모은다(화면은 참고 표시만).
    # ════════════════════════════════════════════════
    for k in live:
        res[k]['dRatio'] = None
        res[k]['vRatio'] = {}
    _mtot = {}
    for k in sorted(live):
        if res[k]['mmr'] is None:
            continue
        if res[k]['evidM'] + res[k]['evidA'] > 0:
            _mtot.setdefault(pdealer[k], []).append(res[k]['mmr'])
    for k in sorted(live):
        if res[k]['mmr'] is None or res[k]['evidM'] + res[k]['evidA'] > 0:
            continue
        _m = _mtot.get(pdealer[k]) or []
        if _m and min(_m):
            res[k]['dRatio'] = res[k]['mmr'] / min(_m)
    for ax in ('M', 'A'):
        Act = M if ax == 'M' else A
        for v in VERS:
            if ax == 'M' and v not in MVERS:
                continue
            _vs = {}
            for k in sorted(live):
                s = vsum_of(ax, k, v)
                if s is not None:
                    _vs[k] = s
            byd = {}
            for k in sorted(_vs):
                byd.setdefault(pdealer[k], []).append(k)
            for d, ks in byd.items():
                _meas = [_vs[k] for k in ks
                         if any(b in (Act.get(k) or {}) for b in VROOMS[v])]
                if not _meas:
                    continue
                H = max(_meas)
                if not H:
                    continue
                for k in ks:
                    if any(b in (Act.get(k) or {}) for b in VROOMS[v]):
                        continue
                    res[k]['vRatio']['%s|%s' % (v, ax)] = _vs[k] / H
    _d_warn = sorted([(round(r['dRatio'], 3), k) for k, r in res.items()
                      if r.get('dRatio') and r['dRatio'] > 1.2], reverse=True)
    _v_warn = []
    for k, r in sorted(res.items()):
        for _key, _x in sorted((r.get('vRatio') or {}).items()):
            if _x > 1.2:
                _v_warn.append((_key, round(_x, 3), k))
    log('검토 지표 — d_ratio>1.2 %s · v_ratio>1.2 %s'
        % (_d_warn[:5], _v_warn[:5]))

    # ── 셀 위반 검사(감사) — 실측 파티가 그 셀 최고인가 ─────────────
    viol = 0
    pre_over = 0
    cell_max = 0.0
    for cg, row in cells.items():
        an = anchor.get(cg)
        if not an:
            continue
        for k, rec in row.items():
            if rec['kind'] == 'measured':
                continue
            if rec.get('val') and rec['val'] > an['v'] + 1e-6:
                if rec['kind'] == 'prerelease':
                    pre_over += 1
                else:
                    viol += 1
            if (rec['kind'] == 'anchored' and rec.get('r') and rec['r'] > 1.0
                    and rec.get('val') and an['v']):
                cell_max = max(cell_max, rec['val'] / an['v'])
    # 주제6 상한 가드 — 같은 딜러 셀 역전 0 · r>1 가상 칸은 앵커의 98% 이하
    assert viol == 0, ('같은 딜러 셀 역전', viol)
    assert cell_max <= RHO_CEIL + 1e-6, ('셀 천장 초과', cell_max)

    # ── 버전 단위 위반(감사) — 그룹×버전 합에서 실측 파티가 최고인가 ──
    vviol = []
    for g, members in sorted(groups.items()):
        for v in VERS:
            for ax in ('M', 'A'):
                if ax == 'M' and v not in MVERS:
                    continue
                Act = M if ax == 'M' else A
                vals = {}
                for k in members:
                    s = sum(((cells.get((ax, v, b, g)) or {}).get(k) or {}).get('val') or 0
                            for b in VROOMS[v])
                    vals[k] = s or None
                meas = [k for k in members
                        if any(b in (Act.get(k) or {}) for b in VROOMS[v]) and released(k, v)]
                if not meas:
                    continue
                for k in members:
                    if k in meas or vals.get(k) is None or not released(k, v):
                        continue
                    mx = max(vals[q] for q in meas if vals.get(q))
                    if vals[k] > mx + 1e-6:
                        vviol.append((g, v, ax, k, round(vals[k], 1), round(mx, 1)))

    # ══════════════════════════════════════════════════════════════
    # 제외 지표만 있는 파티 — 후행 추정(**참고값**). 화면은 `?`·공란으로 둔다.
    # ══════════════════════════════════════════════════════════════
    ex_order = []
    for e in ex_keys:
        v = (excluded or {}).get(e) or {}
        inter = [p for p in live if p in v]
        ex_order.append((e, len(inter)))
    ex_order.sort(key=lambda x: (-x[1], x[0] == 'e04', x[0]))
    ex_order = [x for x in ex_order if x[0] != 'e04'] + [x for x in ex_order if x[0] == 'e04']
    log('제외 지표 순서 — ' + ' · '.join('%s(교집합 %d)' % (e, n) for e, n in ex_order))

    excl_only = sorted([p for p in pmap if not has_eff[p] and has_exc[p]], key=lambda x: str(x))
    for p in excl_only:
        picked = None
        for e, n_inter in ex_order:
            val = (excluded.get(e) or {}).get(p)
            if val is None or not n_inter:
                continue
            pairs = []
            for b in bk:
                mp, ap = [], []
                for q in live:
                    qv = (excluded.get(e) or {}).get(q)
                    if not qv:
                        continue
                    if b in (M.get(q) or {}):
                        mp.append((M[q][b][0] / qv[0], 1.0))
                    if b in (A.get(q) or {}):
                        ap.append((A[q][b][0] / qv[0], 1.0))
                cm, ca = _wgeo(mp), _wgeo(ap)
                if cm or ca:
                    pairs.append((b, cm, ca))
            if pairs:
                picked = (e, val, pairs)
                break
        if not picked:
            res[p] = {'mmrM': None, 'mmrA': None, 'mmr': None, 'nM': 0, 'nA': 0,
                      'infM': True, 'infA': True, 'excl_only': True, 'unest': True,
                      'bossM': {}, 'bossA': {}, 'cellM': {}, 'cellA': {}, 'cells': {},
                      'evidM': 0, 'evidA': 0, 'via': None, 'versDetail': {},
                      'dRatio': None, 'vRatio': {}}
            continue
        e, _exv, pairs = picked
        vm, va = {}, {}
        for b, cm, ca in pairs:
            v = bver[b]
            if cm and bmu2['M'].get(b):
                vm.setdefault(v, []).append(_exv[0] * cm / bmu2['M'][b])
            if ca and bmu2['A'].get(b):
                va.setdefault(v, []).append(_exv[0] * ca / bmu2['A'][b])
        vm = {k: sum(x) / len(x) * 1000.0 for k, x in vm.items()}
        va = {k: sum(x) / len(x) * 1000.0 for k, x in va.items()}
        o = {}
        for ax, src in (('M', vm), ('A', va)):
            num = den = 0.0
            for v in VERS:
                st = stats[v]
                if not st['sd'] or v not in src:
                    continue
                w = VW.get(v, 1.0) * _lam(v)
                d = K * (src[v] - st['mu']) / st['sd']
                num += w * (d * KAPPA0 if d > 0 else d)
                den += w
            o[ax] = (BASE + num / den) if den else None
        # ── v7.5 (2026-12-10 · 제미나이 확정 C''안) — 같은 딜러 실측 최솟값 캡 ×0.88 ─────
        #   1순위: 딜러 표기(dl)를 '·'로 나눈 토큰이 하나라도 겹치고, 출시 판본 이상이며, 실측 1칸 이상인
        #          06 파티 중 **최저 총점** 파티 하나. 2순위: 판본 조건만 생략(실측 조건 유지). 후보 0이면 캡 없음.
        #   축 캡 = min(추정 축, 0.88 × 최저 파티의 그 축). 그 축이 비어 있으면 그 파티의 총점을 대신 쓴다.
        #   그 뒤 탱커리스 Soft Cap(1,140 초과분 0.18). 결과는 **mmrEst 에만** 넣고 mmr·순위·등급은 건드리지 않는다.
        #   ※ 이 엔진에 들어오는 `dl`은 빈 값일 수 있다(딜러 표기·광상 키는 빌드 뒤반에서 붙는다) —
        #     그때는 주제6에서 이미 계산한 딜러 그룹 키 `pdealer`(딜러 슬롯 인물)로 같은 기준을 쓴다.
        def _dlset(q):
            _d = str((pmap.get(q) or {}).get('dl') or '').strip()
            _ts = {t.strip() for t in _d.split('·') if t.strip()}
            if _ts:
                return _ts
            _pd = pdealer.get(q)
            return {_pd} if _pd else set()
        _dl_p = _dlset(p)
        _cand = [q for q in sorted(res)
                 if q != p and res[q].get('mmr') is not None
                 and (res[q].get('evidM') or 0) + (res[q].get('evidA') or 0) > 0
                 and (_dl_p & _dlset(q))]
        _cand_v = [q for q in _cand if pver.get(q, (0, 0, 0)) >= pver.get(p, (0, 0, 0))]
        est_tier = 'v_min' if _cand_v else ('all_min' if _cand else 'uncapped')
        est_base = None
        # 2026-12-10 v7.6 — 지정 파티는 참고값 캡(×0.88 최솟값 · 탱커리스 Soft Cap)을 건너뛴다.
        _nocap = bool(est_nocap and p in est_nocap)
        if est_tier != 'uncapped' and not _nocap:
            est_base = min((_cand_v or _cand), key=lambda q: res[q]['mmr'])
            _T = res[est_base]['mmr']
            _uM = res[est_base]['mmrM'] if res[est_base].get('mmrM') is not None else _T
            _uA = res[est_base]['mmrA'] if res[est_base].get('mmrA') is not None else _T
            if o['M'] is not None:
                o['M'] = min(o['M'], EST_MINCAP * _uM)
            if o['A'] is not None:
                o['A'] = min(o['A'], EST_MINCAP * _uA)
        if o['M'] is not None and o['A'] is not None:
            mm = BASE + 0.5 * (o['M'] - BASE) + 0.5 * (o['A'] - BASE)
        else:
            mm = o['M'] if o['A'] is None else o['A']
        est_soft = False
        if (not _nocap) and mm is not None and '탱커' not in ((pmap.get(p) or {}).get('roles') or []) \
                and mm > TANK_SOFT_POINT:
            mm = TANK_SOFT_POINT + TANK_SOFT_SLOPE * (mm - TANK_SOFT_POINT)
            est_soft = True
        # 제외 지표만 있는 파티 — **추정값은 참고용**(mmrEst). 본 MMR·순위·등급에는 쓰지 않는다.
        res[p] = {'mmrM': None, 'mmrA': None, 'mmr': None, 'nM': 0, 'nA': 0,
                  'mmrEst': {'manual': o['M'], 'auto': o['A'], 'total': mm, 'via': e,
                             'tier': ('nocap' if _nocap else est_tier), 'base': est_base,
                             'softCap': est_soft, 'nocap': _nocap,
                             'coef': (None if _nocap else EST_MINCAP)},
                  'infM': True, 'infA': True, 'excl_only': True, 'unest': mm is None,
                  'bossM': {}, 'bossA': {}, 'cellM': {}, 'cellA': {}, 'cells': {},
                  'evidM': 0, 'evidA': 0, 'via': e, 'versDetail': {},
                  'dRatio': None, 'vRatio': {}}

    for p in pmap:
        if p not in res:
            res[p] = {'mmrM': None, 'mmrA': None, 'mmr': None, 'nM': 0, 'nA': 0,
                      'infM': True, 'infA': True, 'excl_only': False, 'unest': True,
                      'nodata': True, 'bossM': {}, 'bossA': {}, 'cellM': {},
                      'cellA': {}, 'cells': {}, 'evidM': 0, 'evidA': 0, 'versDetail': {},
                      'dRatio': None, 'vRatio': {}}

    meta = {
        'K': K, 'base': BASE,
        'lambdaRec': LAMBDA_REC,
        'kappa': {'base': KAPPA0, 'slope': KAPPA1, 'min': KAPPA0, 'max': 1.0},
        'rho': {'ceil': RHO_CEIL, 'span': RHO_SPAN, 'gamma': RHO_GAMMA, 'axisCap': AXIS_CAP},
        'levelBlend': LEVEL_BLEND,
        'vw': dict(VW),
        'bosses': [{'id': b, 'ver': bver[b], 'b': next(x['b'] for x in bosses if x['id'] == b),
                    'label': next(x.get('label') or '' for x in bosses if x['id'] == b)} for b in bk],
        'stats': {v: {k: (round(x, 4) if isinstance(x, float) else x)
                      for k, x in stats[v].items()} for v in VERS},
        'vers': VERS,
        'manualVers': MVERS,
        'excluded': [{'key': e, 'inter': n} for e, n in ex_order],
        'calib': {k: round(v['factor'], 6) for k, v in sorted(corr.items())},
        'anchorStats': {
            'anchorCells': len(anchor), 'violations': viol, 'preReleaseOver': pre_over,
            'versionViolations': len(vviol),
            'directAnchors': len(direct_anchors), 'transferAnchors': n_transfer,
            'levelCells': sum(len(x) for x in lvl.values()),
        },
        'kFactor': {'%s|%s|%s' % (a, v, '/'.join(g)): round(x, 8)
                    for (a, v, g), x in sorted(KFAC.items())},
        # 주제6 — 상한 발동 기록(점수 외) · 검토 지표 경고 목록 · 가드 값
        'capStats': {
            'cellCeil': RHO_CEIL, 'axisCap': AXIS_CAP,
            'axisHits': len(axis_hits),
            'axisLoss': round(sum(h['before'] - h['after'] for h in axis_hits), 1),
            'axisList': axis_hits,
            'cellMax': round(cell_max, 6),
            'versionCap': 0, 'totalCap': 0,      # 버전·합산 상한 없음(폐기 유지)
        },
        'relu': {'threshold': TANK_SOFT_POINT, 'slope': TANK_SOFT_SLOPE,
                 'n': sum(1 for k in res if res[k].get('reluDeducted')),
                 'loss': round(sum(res[k].get('reluDeducted') or 0.0 for k in res), 1)},
        'floorCap': {'n': len(floor_hits), 'hits': floor_hits,
                     'loss': round(sum(h['before'] - h['after'] for h in floor_hits), 1)},
        'verCap': {'rhoDist': {str(k): _rho_cnt[k] for k in sorted(_rho_cnt)},
                   'nCells': len(ver_rho_all), 'nHit': len(ver_cap_hits),
                   'loss': round(sum(h['loss'] for h in ver_cap_hits), 1),
                   'hits': ver_cap_hits[:10]},
        'dRatioWarn': [{'p': k, 'ratio': x} for x, k in _d_warn],
        'vRatioWarn': [{'p': k, 'at': _key, 'ratio': _x} for _key, _x, k in _v_warn],
    }
    # 감사용 — 레벨·앵커·K·κ 원장(빌드가 mmr_v4_detail.json 으로만 덤프한다. 화면에는 안 나간다).
    AUDIT['cells'] = {('%s|%s|%s|%s' % (a, v, b, '/'.join(g))): {
        k: {'val': round(r['val'], 1) if r.get('val') is not None else None,
            'kind': r['kind'], 'r': (round(r['r'], 6) if r.get('r') else None),
            'level': (round(r['level'], 6) if r.get('level') else None)}
        for k, r in row.items()} for (a, v, b, g), row in sorted(cells.items())}
    AUDIT['anchor'] = {'%s|%s|%s|%s' % (a, v, b, '/'.join(g)): an
                       for (a, v, b, g), an in sorted(anchor.items())}
    AUDIT['stats'] = {v: dict(x) for v, x in stats.items()}
    out = {'parties': res, 'meta': meta,
           'audit': {'level': {'%s|%s|%s' % (a, k, v): round(x, 8)
                               for a, row in lvl.items() for (k, v), x in row.items()},
                     'K': {'%s|%s|%s' % (a, v, '/'.join(g)): round(x, 8)
                           for (a, v, g), x in sorted(KFAC.items())},
                     'kappa': {'%s|%s|%s' % (k, a, v): round(kappa(k, a, v), 6)
                               for k in res for a in ('M', 'A') for v in VERS
                               if vsum_of(a, k, v) is not None},
                     'calib': {k: v['factor'] for k, v in sorted(corr.items())},
                     'cells': dict(AUDIT['cells']),
                     'anchor': {'%s|%s|%s|%s' % (a, v, b, '/'.join(g)): an
                                for (a, v, b, g), an in sorted(anchor.items())}}}
    return out
