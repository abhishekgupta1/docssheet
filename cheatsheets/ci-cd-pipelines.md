---
title: "CI/CD Pipelines Cheat Sheet"
description: "A beginner-to-advanced reference for CI/CD — pipeline stages, GitHub Actions, secrets, deployment strategies, and common pitfalls."
level: intermediate
tags: [ci-cd, sre, cheat-sheet]
hide_table_of_contents: true
image: /img/social/ci-cd-pipelines.png
---

# CI/CD cheatsheet

Learn CI/CD step by step, from the basic pipeline stages to safe deployment
strategies. Each section has three parts:

- **In short** — the idea in one sentence.
- **Example** — code or a table with a comment on what it does.
- **Try it** — a tiny exercise to check you understood.

Want the longer story behind a topic? The [complete guide](/docs/sre-skills/ci-cd-pipelines/ci-cd-pipelines-guide)
covers the Jenkins and GitLab CI deep-dives and a full side-by-side comparison.

<a class="topic-crosslink" href="/docs/sre-skills/ci-cd-pipelines/ci-cd-pipelines-guide">📖 Full guide: CI/CD →</a>

<LevelBadge level="intermediate" />

:::tip How to use this page
The workflow examples use GitHub Actions. Go through **Part 1** in order and
build the small workflow yourself. Use **Part 2** when you handle secrets or
review pipeline problems, and **Part 3** when you choose how to release.

:::

## Contents {#contents}

**[Part 1 — Beginner](#part-1)**:
[What CI/CD is](#what-is-cicd) ·
[Pipeline stages](#pipeline-stages) ·
[GitHub Actions core concepts](#gha-concepts) ·
[Example workflow](#example-workflow)

**[Part 2 — Core](#part-2)**:
[Secrets management](#secrets) ·
[Common pitfalls](#gotchas)

**[Part 3 — Advanced](#part-3)**:
[Deployment strategies](#deploy-strategies)

## Part 1 — Beginner {#part-1}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 1. What CI/CD is {#what-is-cicd}

**In short:** CI/CD is a pipeline that automatically builds, tests, and deploys
your code each time it changes.

The next card shows the stages a change passes through.

**Try it:** list the steps you run by hand today between a code change and a
deploy.

</div>

<div class="cheat-card">

#### 2. Pipeline stages {#pipeline-stages}

**In short:** a pipeline moves a change through fixed stages, and fails fast.

```text
Trigger → Build → Test → Package → Deploy → Verify
```

Fail fast: cheap, fast checks (lint, unit tests) run before slow ones
(integration, e2e), so bad commits are rejected quickly.

**Try it:** order these by when they should run: e2e tests, lint, unit tests.

</div>

<div class="cheat-card">

#### 3. GitHub Actions core concepts {#gha-concepts}

**In short:** a workflow contains jobs, and jobs contain steps.

- **Workflow** — YAML file under `.github/workflows/`.
- **Job** — runs on a runner, parallel by default unless `needs:` links them.
- **Step** — a command, or an **action** (reusable packaged unit).

**Try it:** say which of the three a `run:` line is. (Answer: a step.)

</div>

<div class="cheat-card">

#### 4. Example workflow {#example-workflow}

**In short:** this workflow runs your tests on every push to main and on every
pull request.

```yaml
name: CI/CD                          # name shown in the Actions tab
on:
  push: { branches: [main] }         # run on pushes to main
  pull_request:                      # and on every pull request
jobs:
  build:                             # one job called build
    runs-on: ubuntu-latest           # the runner it uses
    steps:
      - uses: actions/checkout@v4    # fetch the code
      - run: npm ci && npm test      # install exactly, then run tests
```

**Try it:** add a lint step before the test step.

</div>

</div>

## Part 2 — Core {#part-2}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 5. Secrets management {#secrets}

**In short:** keep secrets out of your YAML and give each job only what it needs.

- Never hardcode secrets in pipeline YAML.
- Use the platform's secret store (GitHub Secrets, GitLab CI/CD variables, Vault).
- Scope secrets to the job/environment that needs them, not the whole repo.

**Try it:** search one of your pipeline files for anything that looks like a
key or password.

</div>

<div class="cheat-card">

#### 6. Common pitfalls {#gotchas}

**In short:** these four problems show up in most pipelines.

| Pitfall | Why it hurts |
|---|---|
| No rollback plan | A deploy strategy without a fast revert path |
| Flaky tests retried into passing instead of fixed | Hides real signal |
| Secrets leaked into build logs via `echo` or verbose flags | Anyone with log access can read them |
| One giant monolithic pipeline | Better as composable, cacheable stages |

**Try it:** write down how you would roll back your last deploy.

</div>

</div>

## Part 3 — Advanced {#part-3}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 7. Deployment strategies {#deploy-strategies}

**In short:** choose how new code reaches users, based on how much risk you
accept.

| Strategy | Idea |
|---|---|
| Rolling | replace instances gradually |
| Blue/green | switch traffic between two full environments |
| Canary | shift a small % of traffic first, watch metrics |
| Feature flags | ship dark, enable at runtime independent of deploy |

**Try it:** pick the strategy that lets you undo a bad release fastest, and say
why.

</div>

</div>
