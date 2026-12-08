# GitHub Pages 로 올리기 (막혀 있음 — 권한)

`gh repo create cherryburimi/reverse1999-dpr --public` 이
`GraphQL: Resource not accessible by integration (createRepository)` 로 실패했습니다.
Pickle 의 GitHub 연결(GitHub App)에 **저장소 만들기(Administration) 권한이 없습니다.**

## 사용자가 저장소를 한 번 만들면 그대로 올릴 수 있습니다
1. https://github.com/new → Owner `cherryburimi`, Repository name `reverse1999-dpr`, **Public** → Create
2. 그다음 실행:
```bash
cd /workspace/work/gh-pages-reverse1999-dpr
git remote add origin https://github.com/cherryburimi/reverse1999-dpr.git
git push -u origin main
gh api -X POST repos/cherryburimi/reverse1999-dpr/pages \
  -f build_type=legacy -f 'source[branch]=main' -f 'source[path]=/'
```
3. 잠시 뒤 https://cherryburimi.github.io/reverse1999-dpr/ 가 열립니다.

## 이 폴더
- `index.html` — 미니앱과 같은 페이지(바이트 동일)
- `portraits/` `bosses/` — 화면 초상화·보스 이미지(페이지가 상대 경로로 읽음)
- `README.md`
- 이미 `main` 브랜치에 커밋 1개가 만들어져 있습니다(`git log`).
