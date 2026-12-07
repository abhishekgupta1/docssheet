---
title: "AI-Assisted Engineering Cheat Sheet"
description: "A beginner-to-advanced reference for AI-assisted engineering workflows — prompting, verifying output, human-in-the-loop approval, guardrails, and overreliance risks."
level: beginner
tags: [ai-assisted-engineering, sre, cheat-sheet]
hide_table_of_contents: true
image: /img/social/ai-assisted-engineering-workflows.png
---

# AI-assisted engineering cheatsheet

Learn AI-assisted engineering step by step, from writing a first prompt to
rolling AI use out safely across a team. Each section has three parts:

- **In short** — the idea in one sentence.
- **Example** — a prompt or command with a comment on what each line does.
- **Try it** — a tiny exercise to check you understood.

Want the longer story behind a topic? The [complete guide](/docs/sre-skills/ai-assisted-engineering-workflows/ai-assisted-engineering-workflows-guide)
walks through it in more depth, including rollout strategy and productivity data.

<a class="topic-crosslink" href="/docs/sre-skills/ai-assisted-engineering-workflows/ai-assisted-engineering-workflows-guide">📖 Full guide: AI-Assisted Engineering →</a>

<LevelBadge level="beginner" />

:::tip How to use this page
Go through **Part 1** in order. Move to **Part 2** before you let an assistant
touch anything real, such as infrastructure or permissions. **Part 3** is for
when you are rolling AI use out to a team. Try each exercise on a small, safe task.

:::

## Contents {#contents}

**[Part 1 — Beginner](#part-1)**:
[What AI-assisted engineering is](#what-is-ai-assisted) ·
[Prompt engineering basics](#prompting) ·
[Verify, don't trust](#verify)

**[Part 2 — Core](#part-2)**:
[Never blindly apply AI-generated infra changes](#infra-changes) ·
[Human-in-the-loop, by risk](#human-in-loop) ·
[Common mistakes](#gotchas)

**[Part 3 — Advanced](#part-3)**:
[Overreliance risks](#overreliance) ·
[Rollout checklist](#rollout)

## Part 1 — Beginner {#part-1}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 1. What AI-assisted engineering is {#what-is-ai-assisted}

**In short:** you use an AI assistant as a fast first-pass collaborator, and a
human with context about the real system makes the decisions.

The assistant is good at well-specified but time-consuming tasks. The guide
lists these examples:

```text
reading unfamiliar code            # the assistant explains it
drafting boilerplate               # the assistant writes a first version
summarizing a wall of logs         # the assistant condenses it
proposing a first cut of a runbook # the assistant drafts it, a human reviews it
```

The assistant proposes. A human decides.

**Try it:** pick one task from the list above and decide who reviews the result.

</div>

<div class="cheat-card">

#### 2. Prompt engineering basics {#prompting}

**In short:** a clear prompt with context, examples, and a stated format gets a
better answer.

```text
Role:      You are an SRE reviewing a Kubernetes manifest.   # a role calibrates tone and expertise
Example:   Here is one finding written the way I want.       # 1-2 examples set a specific format
Reasoning: Think step by step before you answer.             # helps on hard problems
Format:    Reply as a list of at most 5 bullets.             # length and structure, stated explicitly
```

- Give it a role or context to calibrate tone and expertise.
- Show 1-2 examples for a specific format.
- Ask for step-by-step reasoning on hard problems.
- Specify the format explicitly (length, structure).

**Try it:** rewrite one vague prompt of yours using all four lines above.

</div>

<div class="cheat-card">

#### 3. Verify, don't trust {#verify}

**In short:** check every generated command against real documentation or a dry
run before you run it on anything that matters.

LLMs hallucinate plausible-sounding but nonexistent flags, config keys, and API
methods. This is most likely for less-common tools or anything past the model's
knowledge cutoff.

```bash
terraform plan        # preview what a generated Terraform change would do
kubectl diff -f .     # preview what a generated manifest would change
```

**Try it:** ask an assistant for a command with a flag you have not used. Look
the flag up in the official docs before you run it.

</div>

</div>

## Part 2 — Core {#part-2}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 4. Never blindly apply AI-generated infra changes {#infra-changes}

**In short:** treat AI-generated infrastructure changes like a junior
engineer's pull request.

```bash
terraform plan        # read the plan for every generated Terraform change
kubectl diff -f .     # read the diff for every generated Kubernetes change
```

- Read every line.
- Be extra suspicious of AI-generated **IAM/permission** changes. Models default
  toward overly permissive policies, so scope them down explicitly.
- Never let an agent apply to production without a human-approved
  plan-review-apply gate.

**Try it:** ask an assistant for an IAM policy, then list every permission it
grants that your task does not need.

</div>

<div class="cheat-card">

#### 5. Human-in-the-loop, by risk {#human-in-loop}

**In short:** the more an action can change, the more human approval it needs.

| Task | Oversight needed |
|---|---|
| Read-only (query logs, summarize metrics) | low |
| Anything that **writes** (deploy, config push, migration, `kubectl apply`) | explicit approval gate |

**Try it:** sort three tasks you give assistants into read-only and writes.

</div>

<div class="cheat-card">

#### 6. Common mistakes {#gotchas}

**In short:** most problems come from trusting output you have not checked.

| Mistake | Why it hurts | Fix |
|---|---|---|
| Applying generated infra changes unread | A bad change reaches production | Read every line and run `terraform plan` or `kubectl diff` |
| Accepting generated IAM policies as they are | Models default toward overly permissive policies | Scope them down explicitly |
| Trusting commands, flags, or config keys | They can be plausible but nonexistent | Check them against real docs or a dry run |
| Letting an agent write to production on its own | No one reviewed the change | Require a human-approved plan-review-apply gate |

</div>

</div>

## Part 3 — Advanced {#part-3}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 7. Overreliance risks {#overreliance}

**In short:** the assistant can leave you with code you do not understand and
skills you no longer practise.

- Accepting generated code or config without understanding it. You own it in
  the incident at 3am, not the model.
- Skill atrophy on fundamentals the assistant now does by default.
- False confidence from fluent-sounding but wrong output.

**Try it:** take one generated change from this week and explain it line by line
without the assistant.

</div>

<div class="cheat-card">

#### 8. Rollout checklist {#rollout}

**In short:** start with low-risk use cases and add approval where output can
reach production.

- [ ] Start with low-risk, read-only use cases.
- [ ] Require human approval on anything that writes to production.
- [ ] Review flagged or high-risk outputs as a team, not solo.

For the full checklist, see "A Practical Workflow Checklist" in the
[complete guide](/docs/sre-skills/ai-assisted-engineering-workflows/ai-assisted-engineering-workflows-guide).

**Try it:** write down which of your team's tasks are read-only. Those are your
first candidates.

</div>

</div>
