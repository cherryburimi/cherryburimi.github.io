#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""배포 스탬프 — 푸터·JSON-LD dateModified·sitemap lastmod·정적 페이지 갱신일을 한 번에 맞춘다.

r70 (2026-12-27 #58927) — 배포 때 아래 한 번만 실행하면:
  · index.html 푸터(#deploy-meta): `데이터 … · MMR … · 콘텐츠 커밋 {sha} · 화면 갱신 YYYY-MM-DD HH:MM` (KST)
  · index.html JSON-LD(WebApplication) `"dateModified": "YYYY-MM-DD"`
  · sitemap.xml 모든 <url> 의 <lastmod>YYYY-MM-DD</lastmod>
  · dpr/ · raid/ · mmr/ · samples/ index.html 의 `갱신 YYYY-MM-DD`
가 함께 동기화된다.

사용 (저장소 루트에서):
  python3 scripts/stamp_deploy.py                 # HEAD(콘텐츠 커밋) short sha · 지금 KST 시각
  python3 scripts/stamp_deploy.py --sha 1c4360b --date "2026-12-27 10:06"
  python3 scripts/stamp_deploy.py --date-only     # 커밋 없이 날짜(·시각)만 맞출 때(로컬 준비용)
  python3 scripts/stamp_deploy.py --dry-run       # 파일은 쓰지 않고 바꿀 내용만 출력
"""
import argparse
import datetime
import os
import re
import subprocess
import sys

try:
    from zoneinfo import ZoneInfo
except Exception:  # pragma: no cover
    ZoneInfo = None

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDEX = os.path.join(ROOT, 'index.html')
SITEMAP = os.path.join(ROOT, 'sitemap.xml')
SUBS = ['dpr/index.html', 'raid/index.html', 'mmr/index.html', 'samples/index.html']


def now_kst():
    if ZoneInfo is not None:
        return datetime.datetime.now(ZoneInfo('Asia/Seoul'))
    return datetime.datetime.utcnow() + datetime.timedelta(hours=9)


def git_short_sha():
    try:
        out = subprocess.check_output(['git', '-C', ROOT, 'rev-parse', '--short=7', 'HEAD'],
                                      stderr=subprocess.DEVNULL)
        return out.decode('utf-8').strip()
    except Exception:
        return ''


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--sha', default='')
    ap.add_argument('--date', default='', help='YYYY-MM-DD HH:MM (KST) 또는 YYYY-MM-DD')
    ap.add_argument('--date-only', action='store_true', help='푸터의 콘텐츠 커밋 sha 는 그대로 두고 날짜만 맞춘다')
    ap.add_argument('--dry-run', action='store_true')
    a = ap.parse_args()

    if a.date:
        parts = a.date.strip().split()
        d = parts[0]
        tm = parts[1] if len(parts) > 1 else now_kst().strftime('%H:%M')
        if not re.match(r'^\d{4}-\d{2}-\d{2}$', d):
            sys.exit('--date 형식은 YYYY-MM-DD[ HH:MM]')
    else:
        n = now_kst()
        d, tm = n.strftime('%Y-%m-%d'), n.strftime('%H:%M')

    idx = open(INDEX, encoding='utf-8').read()
    m = re.search(r'(<p class="sigmeta" id="deploy-meta">)(.*?)(</p>)', idx)
    if not m:
        sys.exit('index.html 에서 #deploy-meta 를 찾지 못했습니다')
    cur = m.group(2)
    ver = re.search(r'데이터\s+([^\s·]+)', cur)
    mmr = re.search(r'MMR\s+([^\s·]+)', cur)
    old_sha = re.search(r'콘텐츠 커밋\s+([0-9a-f]{4,40})', cur)
    sha = a.sha or (old_sha.group(1) if (a.date_only and old_sha) else git_short_sha())
    if not sha:
        sys.exit('콘텐츠 커밋 sha 를 알 수 없습니다 — --sha 로 지정하세요')
    new_meta = '%s · %s · 콘텐츠 커밋 %s · 화면 갱신 %s %s' % (
        ('데이터 ' + ver.group(1)) if ver else '데이터 v10.6-r43',
        ('MMR ' + mmr.group(1)) if mmr else 'MMR v6.2',
        sha, d, tm)
    idx2 = idx[:m.start(2)] + new_meta + idx[m.end(2):]

    # JSON-LD dateModified (정적 JSON-LD — 런타임에도 푸터에서 다시 맞추지만 크롤러 원문용으로 직접 갱신)
    def ld_sub(mm):
        return mm.group(1) + d + mm.group(2)
    idx3, nld = re.subn(r'("dateModified"\s*:\s*")\d{4}-\d{2}-\d{2}(")', ld_sub, idx2, count=1)

    sm = open(SITEMAP, encoding='utf-8').read()
    sm2, nsm = re.subn(r'<lastmod>\d{4}-\d{2}-\d{2}</lastmod>', '<lastmod>%s</lastmod>' % d, sm)

    sub_out = []
    for rel in SUBS:
        p = os.path.join(ROOT, rel)
        if not os.path.isfile(p):
            continue
        t = open(p, encoding='utf-8').read()
        t2, n = re.subn(r'갱신 \d{4}-\d{2}-\d{2}', '갱신 %s' % d, t)
        sub_out.append((rel, n, len(t2) != len(t)))

    print('스탬프: %s' % new_meta)
    print('  index.html JSON-LD dateModified 교체 %d건' % nld)
    print('  sitemap.xml lastmod 교체 %d건' % nsm)
    for rel, n, ch in sub_out:
        print('  %s 갱신일 교체 %d건' % (rel, n))
    if a.dry_run:
        print('(dry-run — 파일은 쓰지 않았습니다)')
        return
    open(INDEX, 'w', encoding='utf-8').write(idx3)
    open(SITEMAP, 'w', encoding='utf-8').write(sm2)
    for rel, n, ch in sub_out:
        if ch:
            p = os.path.join(ROOT, rel)
            t = open(p, encoding='utf-8').read()
            open(p, 'w', encoding='utf-8').write(re.sub(r'갱신 \d{4}-\d{2}-\d{2}', '갱신 %s' % d, t))
    print('저장 완료')


if __name__ == '__main__':
    main()
