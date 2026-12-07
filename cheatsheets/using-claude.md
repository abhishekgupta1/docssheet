---
title: "Claude Cheat Sheet"
description: "A beginner-to-advanced reference for Claude — model tiers, where to access it, capabilities, prompting, strengths and limits, and a best-practice checklist."
level: beginner
tags: [claude, ai, cheat-sheet]
hide_table_of_contents: true
image: /img/social/using-claude.png
---

# Claude cheatsheet

Learn Claude step by step, from what it is to getting reliable results from it.
Each section has three parts:

- **In short** — the idea in one sentence.
- **Example** — a table, list, or prompt with a note on what it shows.
- **Try it** — a tiny exercise to check you understood.

Want the longer story behind a topic? The [complete guide](/docs/ai-skills/claude/claude-cheatsheet)
walks through it in more depth.

<a class="topic-crosslink" href="/docs/ai-skills/claude/claude-cheatsheet">📖 Full guide: Claude →</a>

<LevelBadge level="beginner" />

:::tip How to use this page
Go through **Part 1** in order. Move to **Part 2** once you have used Claude for
a few tasks. **Part 3** is a checklist to apply to important work. Try each
exercise in a real chat.

:::

## Contents {#contents}

**[Part 1 — Beginner](#part-1)**:
[What Claude is](#what-is-claude) ·
[Model tiers](#model-tiers) ·
[Where to access it](#access) ·
[Core capabilities](#capabilities)

**[Part 2 — Core](#part-2)**:
[Prompting 101](#prompting) ·
[Good at / weaker at](#strengths) ·
[Common mistakes](#gotchas)

**[Part 3 — Advanced](#part-3)**:
[Best-practice checklist](#checklist)

## Part 1 — Beginner {#part-1}

<div class="cheat-sheet cheat-sheet--ai cheat-sheet--stack">

<div class="cheat-card">

#### 1. What Claude is {#what-is-claude}

**In short:** Claude is a family of large language models (LLMs) built by Anthropic.

It is a text-in, text-out (and now multimodal) AI assistant that can reason,
write, code, analyze, and hold conversations. Think of it as a capable,
general-purpose thinking partner that you talk to in natural language.

**Try it:** ask Claude to explain a topic you know well, and check the answer.

</div>

<div class="cheat-card">

#### 2. Model tiers {#model-tiers}

**In short:** Claude comes in tiers. Pick one by task complexity.

| Tier | Best for |
|---|---|
| Haiku | fast, cheap, lightweight tasks |
| Sonnet | balanced — default workhorse |
| Opus | deep reasoning, complex multi-step work |
| Mythos | frontier-level, limited/gated |

A higher tier is smarter but slower and pricier. Pick by task complexity, not habit.

**Try it:** choose a tier for three tasks of your own: a quick rewrite, a normal
coding task, and a hard multi-step problem.

</div>

<div class="cheat-card">

#### 3. Where to access it {#access}

**In short:** Claude is available as a chat app, an API, and several task-specific agents.

- Claude.ai — web/desktop/mobile chat
- Claude API — for developers building apps
- Claude Code — agentic coding tool
- Claude Cowork — agentic non-dev knowledge work
- Claude in Chrome / Excel / PowerPoint — task-specific agents
- Claude Tag — Slack integration (@Claude)

**Try it:** pick the access point that fits your main daily task.

</div>

<div class="cheat-card">

#### 4. Core capabilities {#capabilities}

**In short:** Claude covers conversation, writing, coding, analysis, and file creation.

- Conversation and reasoning
- Writing and editing
- Coding and debugging
- Document and image analysis
- Web search and research
- File creation
- **Artifacts** — standalone interactive content generated alongside the chat

**Try it:** ask Claude for an Artifact, such as a small interactive page, and
see how it appears next to the chat.

</div>

</div>

## Part 2 — Core {#part-2}

<div class="cheat-sheet cheat-sheet--ai cheat-sheet--stack">

<div class="cheat-card">

#### 5. Prompting 101 {#prompting}

**In short:** clear, specific prompts get better answers.

```text
Role:    You are a technical editor.                     # a role calibrates tone and expertise
Task:    Shorten the text below to 3 sentences.          # clear and specific, not vague
Example: Input: ... Output: ...                          # 1-2 examples (few-shot) set a format
Format:  Plain text, no bullet points.                   # length, structure, tone, stated explicitly
```

- Be clear and specific. Vague prompts get vague answers.
- Give it a role or context to calibrate tone or expertise.
- Show 1-2 examples (few-shot) for a specific format.
- Ask for step-by-step reasoning on hard problems.
- Iterate on the same prompt. Don't restart cold.
- Specify the format explicitly (length, structure, tone).

**Try it:** take a vague prompt and add a role, a format, and one example.

</div>

<div class="cheat-card">

#### 6. Good at / weaker at {#strengths}

**In short:** know where Claude is strong so you know what to double-check.

| | Examples |
|---|---|
| **Good** | ambiguous or open-ended reasoning, long-form writing, explaining complex topics, coding, summarizing large text |
| **Weaker** | perfect recall of very recent events, guaranteed accuracy on niche claims, exact large-scale math (use code execution instead) |

**Try it:** ask for a large calculation, and ask Claude to use code execution for it.

</div>

<div class="cheat-card">

#### 7. Common mistakes {#gotchas}

**In short:** most weak answers come from weak prompts or unchecked output.

| Mistake | Fix |
|---|---|
| Vague prompt | Be clear and specific |
| Restarting from scratch after a poor answer | Iterate on the same prompt |
| Doing exact math in the model's head | Let it use code execution |
| Trusting high-stakes factual claims | Double-check them |

</div>

</div>

## Part 3 — Advanced {#part-3}

<div class="cheat-sheet cheat-sheet--ai cheat-sheet--stack">

<div class="cheat-card">

#### 8. Best-practice checklist {#checklist}

**In short:** run this list before you rely on an important answer.

- [ ] State your goal, not just the topic
- [ ] Give constraints (length, tone, audience, format)
- [ ] Provide relevant context/documents upfront
- [ ] Ask for reasoning on complex problems
- [ ] Iterate instead of re-prompting from scratch
- [ ] Let it use tools for code/data instead of mental math
- [ ] Double-check high-stakes factual claims

**Try it:** apply the list to your next real prompt and note which items you skipped before.

</div>

</div>
