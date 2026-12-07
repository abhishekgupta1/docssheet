---
title: "Networking Fundamentals Cheat Sheet"
description: "A beginner-to-advanced reference for networking — troubleshooting tools, diagnostic order, TCP vs UDP, DNS, CIDR, load balancing, and firewalls."
level: beginner
tags: [networking, sre, cheat-sheet]
hide_table_of_contents: true
image: /img/social/networking-fundamentals.png
---

# Networking cheatsheet

Learn networking step by step, from the tools you run first to DNS, CIDR, load
balancing, and firewalls. Each section has three parts:

- **In short** — the idea in one sentence.
- **Example** — commands or tables with a note on what each line means.
- **Try it** — a tiny exercise to check you understood.

Want the longer story behind a topic? The [complete guide](/docs/sre-skills/networking-fundamentals/networking-fundamentals-guide)
covers the OSI/TCP-IP models, subnetting, and TLS handshake detail.

<a class="topic-crosslink" href="/docs/sre-skills/networking-fundamentals/networking-fundamentals-guide">📖 Full guide: Networking →</a>

<LevelBadge level="beginner" />

:::tip How to use this page
Go through **Part 1** in order and run each command against a site you own or
a public one such as example.com. Move to **Part 2** when you debug real
connection problems, and read **Common mistakes** before you blame a service.
Use **Part 3** for load balancing, addressing, and firewalls.

:::

## Contents {#contents}

**[Part 1 — Beginner](#part-1)**:
[What networking troubleshooting is](#what-is-networking) ·
[Troubleshooting tools](#tools) ·
[TCP vs UDP](#tcp-udp)

**[Part 2 — Core](#part-2)**:
[Diagnostic order under pressure](#diagnostic-order) ·
[DNS resolution flow](#dns) ·
[Common mistakes](#gotchas)

**[Part 3 — Advanced](#part-3)**:
[L4 vs L7 load balancing](#lb) ·
[CIDR quick reference](#cidr) ·
[Firewalls & NAT](#firewalls-nat)

## Part 1 — Beginner {#part-1}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 1. What networking troubleshooting is {#what-is-networking}

**In short:** it is finding out where a connection between two machines breaks:
the name, the path, the port, or the service.

The cards below give you the tools, the order to use them in, and the basics
behind them (TCP and UDP, DNS, CIDR, load balancing, firewalls).

**Try it:** name the four places a connection can break. (Answer: the name, the path, the port, the service.)

</div>

<div class="cheat-card">

#### 2. Troubleshooting tools {#tools}

**In short:** each tool answers one question about the connection.

```bash
ping -c 4 example.com                  # send 4 echo requests
traceroute example.com                 # list the hops to the host
mtr example.com                        # continuous traceroute+ping
curl -v https://example.com            # full request/response + TLS
dig example.com                        # DNS resolution
tcpdump -i eth0 port 443               # watch packets on port 443
ss -tulpn                              # listening/established sockets
nc -zv example.com 443                 # port reachability
```

**Try it:** run `dig` and `curl -v` against the same site and compare what each shows.

</div>

<div class="cheat-card">

#### 3. TCP vs UDP {#tcp-udp}

**In short:** TCP is reliable and ordered, and UDP is connectionless and best-effort.

| | TCP | UDP |
|---|---|---|
| Connection | 3-way handshake | connectionless |
| Reliability | guaranteed, ordered | best-effort |
| Use case | HTTP, DB conns | DNS queries, video, gaming |

**Try it:** say which one a DNS query uses. (Answer: UDP, per the table.)

</div>

</div>

## Part 2 — Core {#part-2}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 4. Diagnostic order under pressure {#diagnostic-order}

**In short:** work from the simplest check to the deepest one, so you do not skip a cheap answer.

1. `ping` — is the path up? (ICMP is often blocked, so a failed ping does not always mean down.)
2. `dig`/`nslookup` — does the name resolve to the expected IP?
3. `nc -zv` / `curl` — is the port/service accepting connections?
4. `traceroute`/`mtr` — where is latency/loss happening?
5. `tcpdump` — inspect actual bytes on the wire.

**Try it:** a site will not load. Write which step you run first and which you run last.

</div>

<div class="cheat-card">

#### 5. DNS resolution flow {#dns}

**In short:** a name lookup passes through caches first, then asks servers from the root down.

```text
Browser cache → OS cache → resolver (recursive) →
root → TLD → authoritative nameserver → answer
```

**Try it:** run `dig example.com` and read the answer section.

</div>

<div class="cheat-card">

#### 6. Common mistakes {#gotchas}

**In short:** these misreadings send people to the wrong layer.

| Mistake | Better reading |
|---|---|
| Treating a failed `ping` as "host is down" | ICMP is often blocked, so check the port with `nc -zv` or `curl`. |
| Blaming a dead service for "connection refused" | It often means a firewall or security group. |
| Jumping straight to `tcpdump` | Follow the diagnostic order and start with `ping` and `dig`. |

</div>

</div>

## Part 3 — Advanced {#part-3}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 7. L4 vs L7 load balancing {#lb}

**In short:** L4 routes on IP and port, and L7 routes on HTTP content.

- **L4:** routes on IP/port, fast, protocol-agnostic.
- **L7:** routes on HTTP content (headers, path, host). It enables path-based routing, TLS termination, and content-aware rules.

**Try it:** say which kind you need to send `/api` and `/web` to different servers. (Answer: L7.)

</div>

<div class="cheat-card">

#### 8. CIDR quick reference {#cidr}

**In short:** the number after the slash sets how many addresses a block holds.

```text
/32 = 1 host        /24 = 256 addrs (typical subnet)
/16 = 65,536 addrs  /8  = 16.7M addrs
```

**Try it:** say how many addresses a `/24` holds. (Answer: 256.)

</div>

<div class="cheat-card">

#### 9. Firewalls & NAT {#firewalls-nat}

**In short:** NAT swaps private IPs for a public one, and firewalls filter traffic.
NAT translates private IPs to a public one at the network edge. Firewalls
filter by IP/port/protocol (and L7 rules for app firewalls). A "connection
refused" often means firewall/security-group, not a dead service.
For common failure scenarios an SRE debugs, see the [complete guide](/docs/sre-skills/networking-fundamentals/networking-fundamentals-guide).

**Try it:** list the layers of filtering between your laptop and a public server.

</div>

</div>
