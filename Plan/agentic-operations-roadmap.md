# docssheet.com — Agentic Operations Roadmap

**Written:** 2026-10-21 · **Scope:** turn docssheet.com into an agent-run content
site. Everything from observing traffic to opening a ready-to-merge PR is
automated. **The only human step is reviewing and merging the PR before the
content publishes.**

Companions: `GO-LIVE.md` (hosting), `NEXT-SESSION.md` (handoff),
`docssheet-launch-spec.md` / `-plan.md`.

---

## Operating model

```
        ┌────────────── GitHub Actions (scheduled, nightly) ──────────────┐
        │                                                                 │
   observe ──→ decide ──→ act ──→ verify ──→ open PR  ──│   REVIEW GATE   │──→ merge ──→ deploy
     │           │         │        │                   │  (human reads,  │
  analytics   agent     edit/     npm run build         │   clicks merge) │
  + Search    reasons   import    + linkcheck           └─────────────────┘
  Console     over      content   + Playwright smoke
  (JSON)      data                (onBrokenLinks: throw)
```

- **Fully automated:** observe, decide, act, verify, open PR, keep the PR
  green. Agents do 100% of the work.
- **Human (the only manual step):** read the PR, sanity-check the content,
  click **Merge**. Publishing to the live domain is never automatic.
- **Deploy stays automatic** *after* merge (`deploy.yml` on push to `main`).

The human reviews **content quality and accuracy**, not plumbing. The build
gate (`onBrokenLinks: 'throw'`) already guarantees nothing broken can be merged
— so review is "is this content good and correct?", not "does it build?".

---

## Why a human merge gate (and nothing more)

- Net-new / rewritten prose on a live domain is the one place an unattended
  agent can drift into inaccuracy. A 2-minute human read catches that.
- Everything mechanical — import, link-fixing, SEO metadata, build verification
  — is deterministic and safe to fully automate.
- One reviewable PR per night is a low, sustainable human cost (minutes), which
  fits the 10–12 h/week budget this project runs under.

---

## Phases

### Phase 0 — Make the loop observable (prerequisite)
An agent can only steer from a machine-readable data source. The site has none
today (`GOATCOUNTER_CODE` empty, no GA4).

- [ ] Enable **GoatCounter** (`src/data/site.js` → `GOATCOUNTER_CODE`) — cookieless,
      has a JSON API the agent queries. *Or* GA4 + Data API.
- [ ] Add **Google Search Console** via a service account (impressions, queries,
      CTR per URL).
- [ ] Store both API tokens as **GitHub Actions secrets**.

**Exit:** a CI job can fetch "top / rising / declining pages + search queries"
as JSON.

### Phase 1 — Verify harness (the gate the PR must pass)
Hardens CI so "green" fully means "safe to publish". This runs on the agent's
PR; the human only sees PRs that are already green.

- [ ] Reusable `verify` workflow: `npm run build` → `linkcheck` (extend to
      follow external links) → Playwright smoke → Lighthouse budget.
- [ ] Content-policy linter: no WIP markers, empty sections, duplicated
      front-matter, orphan pages, missing `intro.md` tile.
- [ ] Make `verify` a **required status check** via branch protection on `main`.

**Exit:** one green/red signal = "this change is structurally safe".

### Phase 2 — Content agent (the observe→decide→act core)
A scheduled agent that runs one cycle and stops.

- [ ] Agent with a tight remit: read analytics + Search Console → decide the
      single highest-value action → execute → stop. (Reuse `docsheet-agents`
      from the 90day workspace or a new `.kiro` agent.)
- [ ] Decision policy:
  - Rising query, no strong page → import matching guide via
    `scripts/sync-from-parent.mjs`.
  - High-impression / low-CTR page → rewrite title + description.
  - High-traffic thin page → deepen (examples, tables, failure modes).
  - Zero-traffic page after N weeks → **flag for archival in the PR body**
    (never auto-delete).
- [ ] On content import, always add the `intro.md` tile (script won't; build
      throws otherwise).

**Exit:** the agent produces one well-scoped change set in CI.

### Phase 3 — Open the PR (hand off to the human gate)
This is where automation stops and review begins.

- [ ] Scheduled workflow: run agent → create branch → open PR with a
      **structured body**: what changed, why (the data that drove it), pages
      touched, anything flagged for archival.
- [ ] CI runs the Phase 1 `verify` harness on the PR automatically.
- [ ] **Red PR:** agent comments the failure and closes its own PR (no human
      noise). **Green PR:** it sits waiting for a human merge.
- [ ] Notification (GitHub, or optional Slack) when a green PR is ready to review.

**Exit:** every morning, at most one green, review-ready PR — or none.

### Phase 4 — Multi-agent specialization (scale)
Once the single loop is trusted, split by concern (mirrors the orchestrator
pattern in the 90day `docsheet-agents`). Each still ends at one human-reviewed PR.

- [ ] `seo-agent` — titles/descriptions/internal links from Search Console.
- [ ] `content-agent` — import + deepen from analytics.
- [ ] `hygiene-agent` — refresh "Last updated", fix stale cross-links, keep
      `CLAUDE.md` current, list orphans.
- [ ] `orchestrator` — runs them in sequence, aggregates into **one** nightly PR.

### Phase 5 — Self-monitoring (keep it honest)
- [ ] Weekly digest issue auto-filed: what merged, traffic delta, red runs,
      pages flagged for archival.
- [ ] Runaway guard: cap changes per run (e.g. max 3 files, max 1 import) so a
      misfiring agent can't produce an unreviewably large PR.
- [ ] Rollback is one `git revert` of a squashed merge commit.

---

## Dependency order

```
Phase 0 Observability API ─┐
                           ├─→ Phase 2 Content agent ─→ Phase 3 Open PR ─→ [HUMAN MERGE] ─→ Phase 4 Multi-agent
Phase 1 Verify harness ────┘                                                                      │
                                                                             Phase 5 Self-monitoring (wraps all)
```

---

## Guardrails (hold even with agents doing the work)

- **Human merge is the publish gate.** No workflow may merge to `main` or push
  to it directly. Agents only ever open PRs.
- **Build gate stays mandatory.** Keep `onBrokenLinks: 'throw'`; `verify` is a
  required check. The human never sees a broken PR.
- **No destructive autonomy.** Agents add / edit / *flag*. Deletion of content
  is proposed in the PR body for the human to decide, never executed by the agent.
- **Rate-limited per run** so one bug can't produce a giant PR.
- **Scope-locked** (per `CLAUDE.md`): agents touch `docs/**`, `cheatsheets/**`,
  `intro.md` tiles, and Learn data only — never `docusaurus.config.js`, theme,
  or components.
- **Conservative content generation.** The content agent cites from the
  portfolio source only; no net-new factual claims. The human review is the
  backstop for accuracy.

---

## First move

Phase 0 and Phase 1 are both prerequisites and independent of each other:

- **Phase 1 (verify harness)** can be built now with zero external setup — it
  only hardens CI. Recommended first because it is the gate everything else
  trusts.
- **Phase 0 (observability)** needs GoatCounter/GA4 + Search Console tokens
  (owner action to create accounts) before the agent has data to read.

Build Phase 1 first, set up Phase 0 accounts in parallel, then Phase 2.
