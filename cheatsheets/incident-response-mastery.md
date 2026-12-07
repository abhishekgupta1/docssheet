---
title: "Incident Response Cheat Sheet"
description: "A beginner-to-advanced reference for incident response — severity and roles, the lifecycle, on-call, Linux debugging commands, postmortems, and runbooks."
tags: [incident-response, sre, cheat-sheet]
hide_table_of_contents: true
image: /img/social/incident-response-mastery.png
---

# Incident response cheatsheet

Learn incident response step by step, from your first page to blameless
postmortems. Each section has three parts:

- **In short** — the idea in one sentence.
- **Example** — a table, list, or commands with a comment on what each does.
- **Try it** — a tiny exercise to check you understood.

Want the longer story behind a topic? The [complete guide](/docs/sre-skills/incident-response-mastery/overview)
covers the full mindset, a 90-day Linux SRE roadmap, and interview scenarios.

<a class="topic-crosslink" href="/docs/sre-skills/incident-response-mastery/overview">📖 Full guide: Incident Response →</a>

:::tip How to use this page
Go through **Part 1** in order to learn what to do in the first minutes. Use
**Part 2** as a lookup of Linux debugging commands while you investigate, and
**Part 3** for the work after the incident. The exercises, case study, and AI
ideas at the end give you practice.

:::

## Contents {#contents}

**[Part 1 — Beginner](#part-1)**:
[What incident response is](#what-is-ir) ·
[Severity & roles](#severity-roles) ·
[Incident lifecycle](#lifecycle) ·
[Stabilize first (0-5 min)](#stabilize)

**[Part 2 — Core](#part-2)**:
[On-call & paging](#on-call) ·
[Process commands](#process-commands) ·
[/proc](#proc) ·
[Filesystem & disk](#filesystem) ·
[Follow the request path](#request-path) ·
[Common mistakes](#gotchas)

**[Part 3 — Advanced](#part-3)**:
[Postmortem](#postmortem) ·
[Runbooks](#runbooks)

## Part 1 — Beginner {#part-1}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 1. What incident response is {#what-is-ir}

**In short:** incident response is how a team detects, handles, and learns from
a production problem, with clear roles and a fixed process.

The cards below cover the roles, the lifecycle, the first minutes, the Linux
commands you use to investigate, and the follow-up work.

**Try it:** name the last production problem you saw and who decided what to do
about it.

</div>

<div class="cheat-card">

#### 2. Severity & roles {#severity-roles}

**In short:** severity says how bad it is, and roles say who does what.

| Concept | One-liner |
|---|---|
| SEV1/2/3/4 | full outage → major degradation → minor/limited → cosmetic |
| IC | owns decisions |
| Comms Lead | owns messaging |
| Scribe | owns the timeline |
| SMEs | fix — never overlap these roles under pressure |

**Try it:** for a full outage, say which SEV you declare and who is the IC.

</div>

<div class="cheat-card">

#### 3. Incident lifecycle {#lifecycle}

**In short:** every incident moves through the same five stages.

```text
Detect → Triage/Declare → Mitigate → Resolve → Postmortem
```

Comms cadence: SEV1 every 15-30min, SEV2 every 30-60min, SEV3 at milestones only.

**Try it:** say how often you post updates during a SEV2.

</div>

<div class="cheat-card">

#### 4. Stabilize first (0-5 min) {#stabilize}

**In short:** in the first minutes, acknowledge, confirm impact, declare, and
talk.

1. Ack the page — stop the noise.
2. Confirm real user impact (not just an alert).
3. Declare severity — don't investigate silently.
4. Say out loud what you're checking next.

**Try it:** do the exercise at the end of this page.

</div>

</div>

## Part 2 — Core {#part-2}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 5. On-call & paging {#on-call}

**In short:** the primary is paged first, and escalation covers the gaps.

- Primary paged first, Secondary is the safety net.
- Escalation policy defines the timeout chain (who/when).
- Alert routing = which service; dedup collapses noise into one incident.

**Try it:** write the escalation chain for your own team.

</div>

<div class="cheat-card">

#### 6. Process commands {#process-commands}

**In short:** find the busy process, then signal it politely before forcing it.

```bash
ps aux --sort=-%cpu | head   # top processes by CPU
top          # P=sort CPU, M=sort mem, k=kill
pstree -p                    # process tree with PIDs
kill -15 PID   # graceful
kill -9 PID    # force
pgrep -fl java               # find processes by name
nice -n 10 myscript.sh       # start a script at lower priority
renice 5 -p 1234             # change priority of a running process
```

**Try it:** start `sleep 300`, find it with `pgrep -fl sleep`, and stop it with
`kill -15`.

</div>

<div class="cheat-card">

#### 7. `/proc` — real gold for SREs {#proc}

**In short:** `/proc` shows what the kernel knows about a process, without extra
tools.

```bash
cat /proc/<pid>/status    # mem, state, threads
cat /proc/<pid>/limits    # ulimits in effect
ls -la /proc/<pid>/fd     # open file descriptors
cat /proc/loadavg         # load averages
cat /proc/meminfo         # memory details
```

**Try it:** run `ls -la /proc/self/fd` to see the file descriptors of that
command.

</div>

<div class="cheat-card">

#### 8. Filesystem & disk {#filesystem}

**In short:** disk problems are either full space, full inodes, or deleted files
that are still held open.

```bash
df -h                 # disk usage
du -sh */ | sort -h    # biggest dirs
lsof +D /path          # who has files open here
lsof | grep deleted    # deleted-but-held disk space
```

Inodes exhausted ≠ disk full — check `df -i` separately.

**Try it:** run `df -h` and `df -i` and compare the two.

</div>

<div class="cheat-card">

#### 9. Follow the request path {#request-path}

**In short:** check each hop between the user and the data, not just the top.

1. Client → LB → is the LB healthy / routing correctly?
2. LB → app → is the process alive and accepting connections?
3. App → DB/cache → is the dependency the actual bottleneck?
4. Check logs at each hop, not just the top of the stack.

**Try it:** draw the hops for one of your services and mark where its logs live.

</div>

<div class="cheat-card">

#### 10. Common mistakes {#gotchas}

**In short:** these mistakes come straight from the cards above.

| Mistake | Fix |
|---|---|
| Investigating silently | Declare severity and say what you are checking |
| One person holding several roles under pressure | Keep IC, Comms Lead, Scribe, and SMEs separate |
| Treating "no space left" as always a full disk | Check `df -i` for exhausted inodes |
| Looking only at the top of the stack | Check logs at each hop |

**Try it:** read the case study below and find which row it matches.

</div>

</div>

## Part 3 — Advanced {#part-3}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 11. Postmortem {#postmortem}

**In short:** a postmortem records what happened so the same failure doesn't
repeat.

- Blameless. Timestamped timeline. 5-whys root cause.
- Contributing factors listed separately from root cause.
- Action items have owners and dates — no names attached to blame.

**Try it:** write a three-line timestamped timeline for your last incident.

</div>

<div class="cheat-card">

#### 12. Runbooks {#runbooks}

**In short:** write runbooks for a stressed reader at 3am.

Use numbered steps, exact commands, and explicit decision points, not prose. If
a step has a judgment call, say what to check to make it.

For a full ramp-up plan, see the 90-Day Linux SRE Roadmap in the
[complete guide](/docs/sre-skills/incident-response-mastery/overview).

**Try it:** rewrite one paragraph of a runbook as numbered steps.

</div>

</div>

---

<Exercises>

<Exercises.Task title="Run the first five minutes of an incident on paper" level="beginner">

After a deploy, the checkout page returns errors for about a third of users. Write down: the severity you would declare and why, who takes each of the four roles, the first four things you say or do in the stabilize-first minutes, and how often you would post updates.
**Done when:** the severity is justified by user impact using the cheat sheet's definitions, no one person holds two roles, your four steps cover acknowledging the page, confirming real impact, declaring severity, and saying what you will check next, and the update cadence matches the table for your severity.

</Exercises.Task>

<Exercises.Task title="Find a deleted-but-held file through /proc" level="intermediate">

This needs Docker but no Linux host, because it runs in a throwaway container. It reproduces the "deleted but still using disk space" case from the filesystem card, using `/proc` instead of `lsof`:

```bash
docker run --rm alpine sh -c '
  echo data > /tmp/held.log
  tail -f /tmp/held.log > /dev/null &
  PID=$!
  sleep 1
  rm /tmp/held.log
  ls -l /proc/$PID/fd | grep deleted
  kill $PID'
```

**Done when:** the output shows a file descriptor pointing at `/tmp/held.log (deleted)`, and you can say what `lsof | grep deleted` would show for the same situation and why `df` and `du` would disagree about that file.

</Exercises.Task>

</Exercises>

<CaseStudy title="Thirty minutes of silent investigation">

<CaseStudy.Context>

*Illustrative scenario.* An engineer gets paged for a failing service and begins digging into logs. They know the problem is serious, but they do not declare an incident or tell anyone what they are checking.

</CaseStudy.Context>

<CaseStudy.WhatHappened>

For half an hour no one else knew there was an incident. Support could not tell customers anything, a second engineer noticed the errors and started investigating the same thing independently, and no one was keeping a timeline. When the fix landed, the postmortem had almost nothing to work from.

</CaseStudy.WhatHappened>

<CaseStudy.Lesson>

Stabilize first. Acknowledge the page, confirm real user impact, declare a severity so roles and comms can start, and say out loud what you are checking next. Investigating silently trades a few minutes of speed for a lot of duplicated effort and lost context.

</CaseStudy.Lesson>

</CaseStudy>

<AISpark>

- Give an assistant an alert's text and ask it to draft the first status update in your incident template, then edit it so it states what is known, what is not, and when the next update comes.
- Have it draft a blameless timeline from a chat export, and verify every timestamp and causal claim against the source before you publish it.
- Ask it to turn a runbook into a checklist, then test the checklist by following it in a drill instead of trusting it.

</AISpark>
