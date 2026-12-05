# docssheet.com — Recovery & Operations Runbook

**Written:** 2026-12-06 · **Scope:** how to get the live site back to a good
state, what protects it, and where the data that is *not* in git lives.
Companions: `GO-LIVE.md` (hosting setup), `agentic-operations-roadmap.md`.

---

## How the site ships

```
PR → Verify workflow (required check) → human merge → Deploy workflow → GitHub Pages
```

- **Hosting:** GitHub Pages, `build_type: workflow`, custom domain from
  `static/CNAME`. No server, no database.
- **Deploy:** `.github/workflows/deploy.yml` on every push to `main`. The
  `deploy` job only runs if `build` succeeded, so **a failed build never
  replaces the live site** — the previous deployment keeps serving.
- **Gate:** `.github/workflows/verify.yml` on every PR: content lint → build
  (`onBrokenLinks: 'throw'`) → build-output checks → internal link check →
  Playwright smoke + axe → Lighthouse. Run it locally with `npm run verify`.
- **Alerts:** `.github/workflows/site-health.yml` checks production every 6 h
  and external links weekly. GitHub emails the owner when a scheduled run
  fails — keep Actions failure notifications on (GitHub → Settings →
  Notifications → Actions).

---

## Scenario 1 — A merged change broke the site (most likely)

Rollback = revert the merge commit and let the normal pipeline redeploy.

```bash
git switch main && git pull
git log --oneline --merges -5          # find the bad merge, e.g. abc1234
git switch -c revert-abc1234
git revert -m 1 abc1234 --no-edit      # -m 1 = keep main's side
git push -u origin revert-abc1234
gh pr create --fill                    # Verify runs; merge when green
```

- Fastest path in the browser: open the merged PR on GitHub → **Revert**
  button → merge the PR it creates.
- Takes ~5 min end to end (Verify ~5 min is skippable only by an admin
  override — use it only if production is down, and say so in the PR).
- **Tested 2026-12-06:** `git revert -m 1` of the latest merge (#8) applied
  cleanly in a throwaway worktree (not pushed).

## Scenario 2 — Site is down but `main` is fine

Usually a Pages/infra hiccup or a deploy that failed mid-way.

1. Check https://www.githubstatus.com (Pages / Actions incidents).
2. `gh run list --workflow deploy.yml -L 5` — find the failed run.
3. Redeploy the current `main`: `gh workflow run deploy.yml` (or Actions →
   Deploy to GitHub Pages → **Run workflow**). `deploy.yml` has
   `workflow_dispatch`, so this needs no commit.
4. To redeploy an **older** good state without touching `main`, use Scenario 1
   (revert) — Pages serves only the latest deployment.

## Scenario 3 — Domain / DNS / HTTPS problems

- Repo → Settings → Pages: custom domain must read `docssheet.com`, DNS check
  green, **Enforce HTTPS** ticked.
- `static/CNAME` must contain exactly `docssheet.com` (it is re-written on every
  deploy from this file).
- DNS lives at the registrar (see `GO-LIVE.md` for the A/AAAA/CNAME records).
- Never put a `CNAME` = `docssheet.com` in the portfolio repo (`GO-LIVE.md`
  guard rail) — it would hijack the domain.

## Scenario 4 — Compromised GitHub account or leaked secret

1. Change the GitHub password, revoke sessions, confirm 2FA
   (Settings → Password and authentication / Sessions).
2. Revoke personal access tokens and OAuth/GitHub-App grants you don't recognise
   (Settings → Developer settings; Settings → Applications).
3. Rotate every Actions secret (repo → Settings → Secrets and variables →
   Actions). Today there are none; future analytics / agent tokens go here.
4. Audit recent pushes to `main` (`git log origin/main --since=...`) and revert
   anything unexpected (Scenario 1).
5. Secret scanning + push protection are **enabled** on the repo — leaked
   provider keys are blocked at push time and alerted.

## Scenario 5 — Bad dependency update

Dependabot PRs go through Verify like any other PR. If one slips through:
revert it (Scenario 1) and add an `ignore` rule for that version in
`.github/dependabot.yml`. Docusaurus packages are grouped so they always move
together.

---

## What git does NOT back up

Git holds the source (content, code, config) and is the backup for it — every
commit on GitHub, plus local clones. These live elsewhere and need their own
recovery:

| Data / config | Where it lives | Recovery |
| --- | --- | --- |
| Pages settings (custom domain, HTTPS) | GitHub repo settings | Re-enter by hand (Scenario 3) |
| Branch protection, secret scanning | GitHub repo settings | Re-apply: see checklist below |
| Actions secrets (future API tokens) | GitHub secrets — write-only | Regenerate at the provider, re-add |
| DNS records | Domain registrar | `GO-LIVE.md` lists the records |
| AdSense account, ad settings | Google AdSense | Google account recovery; `static/ads.txt` is in git |
| Analytics history (GA4 / Search Console, when added) | Google | Not restorable — export key reports periodically |
| Form submissions / leads (Phase 6, when added) | Form provider (e.g. Tally) / Google Sheet | Enable the provider's export; keep a monthly CSV export |
| Visitor progress | Each visitor's browser (localStorage) | Not ours to back up — `/dashboard` says so and offers export/import |

---

## Repository settings checklist (owner, GitHub UI)

These are settings, not files, so they are not in this repo. Re-check after any
account incident.

- [ ] **Branch protection on `main`** (Settings → Branches → Add rule, or
      Rulesets): require a pull request; require status checks
      **`verify`** and **`analyze (javascript-typescript)`** to pass; block
      force-pushes and deletion.
- [ ] **Enforce HTTPS** (Settings → Pages). As of 2026-12-06 it is **off** —
      `http://docssheet.com` serves pages without redirecting.
- [x] Secret scanning + push protection — enabled.
- [ ] **Dependabot security updates** (Settings → Code security) — currently
      disabled; `dependabot.yml` covers routine version updates, this adds
      immediate PRs for known vulnerabilities.
- [ ] Actions failure email notifications on (personal Settings → Notifications).

---

## Quality gates (what "green" means)

| Gate | Tool | Threshold |
| --- | --- | --- |
| Production build | `npm run build` | passes (`onBrokenLinks: 'throw'`) |
| Content integrity | `npm run lint:content` | 0 errors (front-matter, WIP markers, tiles, topics.js, images, `_category_.json`) |
| Build output | `npm run check:build` | sitemap URLs all resolve; one canonical per page; JSON-LD parses |
| Internal links | `npm run linkcheck` | 0 broken (includes raw `<a href>` links the build can't see) |
| Critical journeys | `npm run test:e2e` | 100 % pass (navigation, guide, cheat sheet, search, Learn pages, legal pages, consent, mobile) |
| Accessibility | axe in Playwright + Lighthouse | 0 critical axe violations; Lighthouse a11y ≥ 90 |
| Lighthouse | `npm run lighthouse` | a11y & SEO ≥ 90 (fail); performance & best-practices ≥ 90 (warn — a target, not a guarantee) |
| Security | CodeQL + Dependabot + secret scanning | no unresolved critical alerts |
