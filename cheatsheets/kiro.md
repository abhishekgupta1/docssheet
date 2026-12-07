---
title: "Kiro Cheat Sheet"
description: "A beginner-to-advanced reference for Kiro — the spec-driven requirements/design/tasks workflow, EARS criteria, steering, hooks, and MCP."
level: intermediate
tags: [kiro, ai, cheat-sheet]
hide_table_of_contents: true
image: /img/social/kiro.png
---

# Kiro cheatsheet

Learn Kiro step by step, from the spec-first idea to hooks and MCP. Each
section has three parts:

- **In short** — the idea in one sentence.
- **Example** — code or a file layout with a comment on what each part does.
- **Try it** — a tiny exercise to check you understood.

Want the longer story behind a topic? The [complete guide](/docs/ai-skills/kiro/kiro-guide)
walks through it in more depth, including worked EARS, design, and tasks examples.

<a class="topic-crosslink" href="/docs/ai-skills/kiro/kiro-guide">📖 Full guide: Kiro →</a>

<LevelBadge level="intermediate" />

:::tip How to use this page
Go through **Part 1** in order to learn the spec workflow. Move to **Part 2**
when you are writing real specs and steering files. **Part 3** covers hooks, MCP,
and when to skip specs. Try the exercises on a small feature.

:::

## Contents {#contents}

**[Part 1 — Beginner](#part-1)**:
[What Kiro is](#what-is-kiro) ·
[The core loop](#core-loop) ·
[`.kiro/` layout](#layout) ·
[EARS acceptance criteria](#ears)

**[Part 2 — Core](#part-2)**:
[Tasks trace to requirements](#tasks) ·
[Steering (persistent context)](#steering) ·
[Kiro vs. autocomplete tools](#vs-autocomplete) ·
[Common mistakes](#gotchas)

**[Part 3 — Advanced](#part-3)**:
[Agent hooks](#hooks) ·
[MCP integration](#mcp) ·
[When to skip specs](#skip-specs)

## Part 1 — Beginner {#part-1}

<div class="cheat-sheet cheat-sheet--ai cheat-sheet--stack">

<div class="cheat-card">

#### 1. What Kiro is {#what-is-kiro}

**In short:** Kiro is an agentic AI IDE from AWS built around spec-driven development.

Before the agent writes implementation code, it works with you to produce
structured, reviewable artifacts: requirements, design, and a task list. These
are checked into the repo under `.kiro/`. On top of that, Kiro adds persistent
project context (**steering**), event-triggered automations (**hooks**), and
pluggable tool access (**MCP**).

**Try it:** say in one sentence what "spec first, code second" means.

</div>

<div class="cheat-card">

#### 2. The core loop {#core-loop}

**In short:** write the spec, review it at each gate, then implement.

```text
Idea → requirements.md → [review gate]   # what to build
     → design.md → [review gate]         # how to build it
     → tasks.md → [review gate]          # the steps
     → implementation                    # code comes last
```

Spec first, code second. The agent never touches implementation files until a
task list is approved.

**Try it:** name the three files you must approve before any code is written.

</div>

<div class="cheat-card">

#### 3. `.kiro/` layout {#layout}

**In short:** everything Kiro needs lives in one folder in your repo.

```text
.kiro/
├── specs/<feature>/          # one folder per feature
│   ├── requirements.md       # what to build
│   ├── design.md             # how to build it
│   └── tasks.md              # the task list
├── steering/{product,tech,structure}.md   # persistent project context
├── hooks/*.json              # event-triggered automations
└── settings/mcp.json         # MCP server configuration
```

**Try it:** sketch this folder for a feature in your own project.

</div>

<div class="cheat-card">

#### 4. EARS acceptance criteria {#ears}

**In short:** EARS gives every requirement a concrete trigger and response.

```text
WHEN <trigger> THE SYSTEM SHALL <response>          # an event causes a response
IF <precondition> THEN THE SYSTEM SHALL <response>  # a condition causes a response
WHILE <state> THE SYSTEM SHALL <response>           # a state causes a response
```

These are unambiguous and testable. Unlike "handle errors gracefully", every
criterion has a concrete trigger and an observable response.

**Try it:** rewrite "handle errors gracefully" as one WHEN ... THE SYSTEM SHALL ...
criterion.

</div>

</div>

## Part 2 — Core {#part-2}

<div class="cheat-sheet cheat-sheet--ai cheat-sheet--stack">

<div class="cheat-card">

#### 5. Tasks trace to requirements {#tasks}

**In short:** each task lists the requirements it satisfies.

```markdown
- [x] 1. Add failed_attempts/locked_until columns
      _Requirements: 3, 4_
- [ ] 2. Implement lockout logic
      _Requirements: 3, 4_
```

The trace has three hops: requirement → task → commit/PR.

**Try it:** write two tasks for a feature and add a `Requirements:` line to each.

</div>

<div class="cheat-card">

#### 6. Steering (persistent context) {#steering}

**In short:** steering files give the agent project context in every session.

| File | Purpose |
|---|---|
| `product.md` | what the product is, who it's for |
| `tech.md` | stack, versions, conventions |
| `structure.md` | repo layout, naming, boundaries |

The `inclusion` setting controls when a steering file loads:

```text
inclusion: always | fileMatch | manual   # pick one value per steering file
```

**Try it:** write three lines for `tech.md` naming your stack and conventions.

</div>

<div class="cheat-card">

#### 7. Kiro vs. autocomplete tools {#vs-autocomplete}

**In short:** Kiro keeps intent in git and reviews before code, not only after.

| | Cursor/Copilot | Kiro |
|---|---|---|
| Intent | chat transcript, ephemeral | checked into git |
| Review | after code (diff) | before code + per-task |
| Traceability | none by default | requirement → task → PR |

**Try it:** say where you would find the reason for a past change in each tool.

</div>

<div class="cheat-card">

#### 8. Common mistakes {#gotchas}

**In short:** most problems come from skipping the review steps that make specs useful.

| Mistake | Fix |
|---|---|
| Skipping review gates (one uninterrupted pass to code) | Review requirements, design, and tasks before implementation |
| Vague EARS criteria with no concrete trigger or response | Name the trigger and the observable response |
| Treating `.kiro/specs/` as disposable, deleting after merge | Keep it in git |
| Letting steering docs drift out of date | Update them when the stack or structure changes |
| Over-scoping hooks to fire on every keystroke-adjacent save | Narrow the trigger pattern |
| Broad MCP `autoApprove` on write/delete tools | Auto-approve read-only tools only |

</div>

</div>

## Part 3 — Advanced {#part-3}

<div class="cheat-sheet cheat-sheet--ai cheat-sheet--stack">

<div class="cheat-card">

#### 9. Agent hooks {#hooks}

**In short:** a hook runs an agent action when an event happens.

```json
{
  "trigger": { "type": "fileEdited", "pattern": "src/services/**/*.ts" },
  "action": { "type": "agentPrompt", "prompt": "Sync tests for this change." }
}
```

The `trigger` says which event and which files. The `action` says what the agent
does. Use hooks for deterministic housekeeping such as test sync or doc refresh.
They are not a CI replacement, because hooks can be skipped or missed.

**Try it:** write a hook that asks the agent to update docs when a file in
`docs/` changes.

</div>

<div class="cheat-card">

#### 10. MCP integration {#mcp}

**In short:** MCP servers give the agent extra tools.

```json
{ "mcpServers": { "aws-docs": { "command": "uvx",
  "args": ["aws-documentation-mcp-server@latest"], "autoApprove": [] } } }
```

Scope `autoApprove` to read-only tools. Never auto-approve write or delete
capable ones.

**Try it:** add a server entry like this with an empty `autoApprove` list.

</div>

<div class="cheat-card">

#### 11. When to skip specs {#skip-specs}

**In short:** small changes do not need a spec.

A one-line fix or a quick prototype does not need requirements and design
overhead. Specs earn their cost on features with real acceptance criteria,
multiple reviewers, or compliance needs.

**Try it:** list one recent change that needed a spec and one that did not.

</div>

</div>
