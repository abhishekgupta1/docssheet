---
title: "System Performance Cheat Sheet"
description: "A beginner-to-advanced reference for system performance — the USE method, RED method, and the standard Linux toolkit for CPU, memory, disk, and network."
level: intermediate
tags: [system-performance, linux, sre, cheat-sheet]
hide_table_of_contents: true
image: /img/social/system-performance.png
---

# System performance cheatsheet

Learn system performance analysis step by step, from the USE and RED methods to
a full diagnosis order. Each section has three parts:

- **In short** — the idea in one sentence.
- **Example** — commands or a list with a comment on what each does.
- **Try it** — a tiny exercise to check you understood.

Want the longer story behind a topic? The [complete guide](/docs/sre-skills/system-performance/system-performance-guide)
walks through a full "server is slow" diagnosis.

<a class="topic-crosslink" href="/docs/sre-skills/system-performance/system-performance-guide">📖 Full guide: System Performance →</a>

<LevelBadge level="intermediate" />

:::tip How to use this page
The commands are for Linux. Go through **Part 1** in order to learn the two
methods. Use **Part 2** to check one resource at a time, and **Part 3** when you
need a full diagnosis. Run each command on a real machine as you read.

:::

## Contents {#contents}

**[Part 1 — Beginner](#part-1)**:
[The USE method](#use-method) ·
[The RED method](#red-method)

**[Part 2 — Core](#part-2)**:
[CPU](#cpu) ·
[Memory](#memory) ·
[Disk I/O](#disk-io) ·
[Network](#network)

**[Part 3 — Advanced](#part-3)**:
[Diagnostic order](#diagnostic-order)

## Part 1 — Beginner {#part-1}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 1. The USE method {#use-method}

**In short:** for every resource, check utilization, saturation, and errors.

For each resource (CPU, memory, disk, network), ask:

- **Utilization** — % time busy
- **Saturation** — extra work queued, waiting
- **Errors** — error events (retries, CRC errors, retransmits)

High utilization without saturation is fine. **Saturation is the real
bottleneck signal.**

**Try it:** for the disk, say what each of the three words would mean.

</div>

<div class="cheat-card">

#### 2. The RED method {#red-method}

**In short:** for every service, watch rate, errors, and duration.

**R**ate, **E**rrors, **D**uration (p50/p95/p99, never just the mean). RED tells
you what users feel; USE tells you why.

**Try it:** say which method you would use first for "users report slow
pages", and which for "why is the CPU hot". (Answer: RED, then USE.)

</div>

</div>

## Part 2 — Core {#part-2}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 3. CPU {#cpu}

**In short:** these tools show CPU use per core and the run queue.

```bash
mpstat 1        # per-CPU utilization
vmstat 1        # run queue (r), CPU, memory summary
top / htop      # live view of the busiest processes
```

**Try it:** run `mpstat 1` and watch for one core much busier than the rest.

</div>

<div class="cheat-card">

#### 4. Memory {#memory}

**In short:** check free memory and whether the system is swapping.

```bash
free -h         # memory used and free, human-readable
vmstat 1        # si/so = swap in/out — nonzero is a red flag
```

**Try it:** run `vmstat 1` and read the `si` and `so` columns.

</div>

<div class="cheat-card">

#### 5. Disk I/O {#disk-io}

**In short:** `iostat` shows how busy the disk is and how long requests wait.

```bash
iostat -x 1     # %util, avgqu-sz (queue depth), await (latency)
```

High `await` with low `%util` = the disk itself is slow, not overloaded.

**Try it:** run `iostat -x 1` and find the three columns named above.

</div>

<div class="cheat-card">

#### 6. Network {#network}

**In short:** check socket totals and interface throughput.

```bash
ss -s           # socket summary
sar -n DEV 1    # interface throughput
```

**Try it:** run `ss -s` and note the total number of sockets.

</div>

</div>

## Part 3 — Advanced {#part-3}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 7. Diagnostic order {#diagnostic-order}

**In short:** go from a quick overview to the one resource that USE flags.

1. `uptime` — load average, quick gut check.
2. `vmstat 1` — CPU/memory/run-queue in one view.
3. `mpstat -P ALL 1` — per-CPU, catches single-core saturation.
4. `iostat -x 1` — disk.
5. Drill into the specific resource USE flagged.

The [complete guide](/docs/sre-skills/system-performance/system-performance-guide)
has the worked example "Diagnosing the Server Is Slow".

**Try it:** run steps 1 to 4 on your machine and write down which resource looks
busiest.

</div>

</div>
