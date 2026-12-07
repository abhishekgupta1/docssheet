---
title: "MCP & AI Agents Cheat Sheet"
description: "A beginner-to-advanced reference for MCP and AI agents — hosts, clients, servers, tools, resources, prompts, transports, agent loops, and safety."
level: intermediate
tags: [mcp, ai-agents, sre, cheat-sheet]
hide_table_of_contents: true
image: /img/social/mcp-ai-agents.png
---

# MCP & AI agents cheatsheet

Learn MCP and AI agents step by step, from what the protocol is to running
agents safely. Each section has three parts:

- **In short** — the idea in one sentence.
- **Example** — a table, diagram, or snippet with a comment on what it shows.
- **Try it** — a tiny exercise to check you understood.

Want the longer story behind a topic? The [complete guide](/docs/sre-skills/mcp-ai-agents/mcp-ai-agents-guide)
walks through it in more depth, including agent design patterns and
safety and guardrail detail.

<a class="topic-crosslink" href="/docs/sre-skills/mcp-ai-agents/mcp-ai-agents-guide">📖 Full guide: MCP & AI Agents →</a>

<LevelBadge level="intermediate" />

:::tip How to use this page
Go through **Part 1** in order. Move to **Part 2** when you want to connect a
real server. **Part 3** covers agents and safety. Try each exercise with an MCP
host you already use.

:::

## Contents {#contents}

**[Part 1 — Beginner](#part-1)**:
[What MCP is](#what-is-mcp) ·
[Architecture: host, client, server](#architecture) ·
[What a server exposes](#primitives)

**[Part 2 — Core](#part-2)**:
[Transport](#transport) ·
[MCP vs plain function calling](#mcp-vs-function-calling) ·
[Common mistakes](#gotchas)

**[Part 3 — Advanced](#part-3)**:
[Agents vs single-shot calls](#agents) ·
[Safety & guardrails](#safety)

## Part 1 — Beginner {#part-1}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 1. What MCP is {#what-is-mcp}

**In short:** the Model Context Protocol (MCP) is an open, standard protocol
that lets an LLM-powered app discover and call external tools.

Before MCP, each app needed its own custom integration for each tool. With N
applications and M tools, that is N×M integrations, each with its own auth,
schema description, and error handling. MCP replaces them with one common
interface. It originated at Anthropic and is now broadly adopted.

```text
Before MCP:  N apps × M tools = N×M custom integrations   # every pair built by hand
With MCP:    each app and each tool speaks one protocol   # any compliant host talks to any compliant server
```

**Try it:** list two tools you would want an assistant to use. Note how you would
connect each one without a standard protocol.

</div>

<div class="cheat-card">

#### 2. Architecture: host, client, server {#architecture}

**In short:** a host app holds one client per MCP server, and each server
exposes its capabilities.

| Component | Role |
|---|---|
| Host | user-facing AI app (Claude Code, an IDE, a custom agent) — owns the conversation |
| Client | inside the host, 1:1 stateful connection to one MCP server |
| Server | exposes tools/resources/prompts over the protocol |

One host commonly holds many client connections at once, one per configured
server.

**Try it:** for an MCP tool you use, name its host, and say which server the
client connects to.

</div>

<div class="cheat-card">

#### 3. What a server exposes {#primitives}

**In short:** a server offers three kinds of things: tools, resources, and prompts.

| Primitive | What it is |
|---|---|
| Tools | callable functions with an input schema — the LLM decides when to invoke |
| Resources | read-only data, addressed like URIs (`file://`, `postgres://`) |
| Prompts | reusable, parameterized prompt templates |

```text
file://notes/todo.txt      # a resource address (illustrative path)
postgres://orders          # a resource address (illustrative name)
```

**Try it:** for a server you know, sort what it offers into tools, resources, and prompts.

</div>

</div>

## Part 2 — Core {#part-2}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 4. Transport {#transport}

**In short:** the transport is how the client and server exchange messages.

- **stdio** — the server runs as a local subprocess (filesystem and git servers).
- **HTTP/SSE** — the server runs remotely (hosted or shared servers).

The protocol is JSON-RPC 2.0-based and independent of the transport.

**Try it:** decide which transport fits a server that only reads your local
files, and which fits a shared team server.

</div>

<div class="cheat-card">

#### 5. MCP vs plain function calling {#mcp-vs-function-calling}

**In short:** MCP standardizes what plain function calling leaves to each host.

Plain tool or function calling is one host wiring its own tools by hand. MCP
standardizes the protocol, so any compliant host can talk to any compliant
server. You write the server once and use it from every MCP-compatible client.

**Try it:** explain in one sentence why an MCP server is reusable across hosts.

</div>

<div class="cheat-card">

#### 6. Common mistakes {#gotchas}

**In short:** most mistakes come from mixing up roles or granting too much access.

| Mistake | Why it hurts | Fix |
|---|---|---|
| Confusing host and client | You look for configuration in the wrong place | The host is the app. A client is its 1:1 connection to one server |
| Broad tool permissions | A tool can do more than the task needs | Scope tool permissions narrowly, as for any service credential |
| No approval before irreversible actions | An agent can change production unchecked | Add a human-approval checkpoint |

</div>

</div>

## Part 3 — Advanced {#part-3}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 7. Agents vs single-shot calls {#agents}

**In short:** a single-shot call answers once, and an agent loops until the task is done.

A single-shot LLM call answers once from its context. An **agent** repeats a loop:

```text
observe                    # look at the task and current state
→ decide                   # choose the next step
→ call a tool              # act
→ observe the result       # read what came back
→ decide again             # repeat until the task is done or a stop condition is hit
```

**Try it:** describe a task that needs a loop, and one that one call can answer.

</div>

<div class="cheat-card">

#### 8. Safety & guardrails {#safety}

**In short:** limit what an agent can do, and require approval for anything that
cannot be undone.

- Scope tool permissions narrowly: least privilege, same as any service credential.
- Put a human-approval checkpoint before irreversible or production-impacting actions.
- Read-only or investigative tasks need lower oversight. Anything that **writes**
  needs an explicit approval gate.

For more, see "Safety & Guardrail Considerations" in the [complete guide](/docs/sre-skills/mcp-ai-agents/mcp-ai-agents-guide).

**Try it:** for one agent task you run, mark each tool as read-only or writing,
and say which ones need an approval gate.

</div>

</div>
