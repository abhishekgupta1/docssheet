---
title: "Clean Architecture Cheat Sheet"
description: "A beginner-to-advanced reference for Clean Architecture — the Dependency Rule, the four layers, ports and adapters, the composition root, and common mistakes."
level: advanced
tags: [clean-architecture, sde, cheat-sheet]
hide_table_of_contents: true
image: /img/social/clean-architecture.png
---

# Clean Architecture cheatsheet

Learn Clean Architecture step by step, from the Dependency Rule to enforcing it
in your build. Each section has three parts:

- **In short** — the idea in one sentence.
- **Example** — code or a diagram with a comment on what it shows.
- **Try it** — a tiny exercise to check you understood.

Want the longer story behind a topic? The [complete guide](/docs/sde-skills/clean-architecture/clean-architecture-guide)
walks through it in more depth, including worked Python and Go examples and the
DDD-lite discussion.

<a class="topic-crosslink" href="/docs/sde-skills/clean-architecture/clean-architecture-guide">📖 Full guide: Clean Architecture →</a>

<LevelBadge level="advanced" />

:::tip How to use this page
Go through **Part 1** in order to learn the rule and the layers. Move to
**Part 2** to see ports, use cases, and adapters in Python. **Part 3** covers
related styles, enforcement, and when to use it at all. Sketch the examples in
your own project.

:::

## Contents {#contents}

**[Part 1 — Beginner](#part-1)**:
[What Clean Architecture is](#what-is-clean-arch) ·
[The Dependency Rule](#dependency-rule) ·
[The four layers](#layers) ·
[Ports & adapters](#ports-adapters)

**[Part 2 — Core](#part-2)**:
[Port (domain-owned interface)](#port) ·
[Use case (depends only on ports)](#use-case) ·
[Two adapters, one port](#two-adapters) ·
[Composition root](#composition-root) ·
[Common mistakes](#gotchas)

**[Part 3 — Advanced](#part-3)**:
[Hexagonal & Onion = same idea](#hexagonal-onion) ·
[Enforce it structurally, not by convention](#enforce) ·
[When to actually reach for it](#when-to-use)

## Part 1 — Beginner {#part-1}

<div class="cheat-sheet cheat-sheet--sde cheat-sheet--stack">

<div class="cheat-card">

#### 1. What Clean Architecture is {#what-is-clean-arch}

**In short:** Clean Architecture is a constraint on the direction of
source-code dependencies. It is not a library, a framework, or a folder-naming
convention.

Robert C. Martin named it in 2012. Alistair Cockburn's Hexagonal Architecture
(2005) and Jeffrey Palermo's Onion Architecture (2008) describe the same
structure with different vocabulary.

**Try it:** say in one sentence what Clean Architecture constrains.

</div>

<div class="cheat-card">

#### 2. The Dependency Rule {#dependency-rule}

**In short:** source code dependencies point only inward.

> Source code dependencies must point only inward. Nothing in an inner
> circle can know anything about something in an outer circle.

Entities never import a DB driver. A DB adapter always imports the port an
inner layer defined.

**Try it:** open a domain file in your project and check whether it imports a
database driver or web framework.

</div>

<div class="cheat-card">

#### 3. The four layers {#layers}

**In short:** four layers, from the core domain out to the details.

| Layer | Contains |
|---|---|
| Entities | core domain rules, framework-agnostic |
| Use Cases | app-specific orchestration via ports |
| Interface Adapters | controllers, presenters, repo impls |
| Frameworks & Drivers | DB, web framework, UI — the details |

**Try it:** place three files from your project into these layers.

</div>

<div class="cheat-card">

#### 4. Ports & adapters {#ports-adapters}

**In short:** the use case defines a port (an interface), and the outer layer
implements it.

```text
compile-time: Adapter ──depends on──▶ Port (interface)   # source dependency points inward
runtime flow: UseCase ──calls──▶ Adapter (via the port)  # control flows outward
```

Source dependency points inward even though control flows outward.

**Try it:** name the port and the adapter for your project's database access.

</div>

</div>

## Part 2 — Core {#part-2}

<div class="cheat-sheet cheat-sheet--sde cheat-sheet--stack">

<div class="cheat-card">

#### 5. Port (domain-owned interface) {#port}

**In short:** the domain declares what it needs from storage, and nothing more.

```python
class OrderRepository(ABC):                                # the port, owned by the domain
    @abstractmethod
    def get(self, order_id: UUID) -> Order | None: ...     # load an order, or None if missing
    @abstractmethod
    def save(self, order: Order) -> None: ...              # store an order
```

**Try it:** write a port with two methods for one thing your use case needs.

</div>

<div class="cheat-card">

#### 6. Use case (depends only on ports) {#use-case}

**In short:** a use case receives ports and never a concrete adapter.

```python
class PlaceOrderUseCase:
    def __init__(self, orders: OrderRepository, inventory: InventoryChecker):
        self._orders = orders       # port, not concrete adapter
        self._inventory = inventory # another port
    def execute(self, request: PlaceOrderRequest) -> PlaceOrderResponse:
        ...                         # orchestrates the work through the ports
```

**Try it:** check that your use case imports no database or framework module.

</div>

<div class="cheat-card">

#### 7. Two adapters, one port {#two-adapters}

**In short:** several adapters can implement the same port.

```python
class PostgresOrderRepository(OrderRepository):
    ...   # real infrastructure
class InMemoryOrderRepository(OrderRepository):
    ...   # test fake, same interface
```

Payoff: the use case runs fully, with zero infrastructure, in microseconds
under test.

**Try it:** write an in-memory adapter for the port from card 5.

</div>

<div class="cheat-card">

#### 8. Composition root {#composition-root}

**In short:** one place builds the real objects and wires them together.

```python
# main.py — the ONLY file that imports both domain and a concrete adapter
use_case = PlaceOrderUseCase(
    orders=PostgresOrderRepository(conn),                     # choose the real repository here
    inventory=StockServiceInventoryChecker(base_url="..."),   # choose the real inventory checker here
)
```

Swap `PostgresOrderRepository` for `DynamoOrderRepository` and nothing in
`domain/` or `application/` changes.

**Try it:** find the one file in your project that should do this wiring.

</div>

<div class="cheat-card">

#### 9. Common mistakes {#gotchas}

**In short:** most mistakes let infrastructure details leak inward.

| Mistake | Why it hurts |
|---|---|
| Anemic ORM model standing in for the domain entity | The domain depends on the database shape |
| Use case taking a framework request object directly | DTOs leak into the use case |
| Fat repository ports shaped by the DB, not by what the use case needs | The port reflects storage, not the domain |
| Applying full 4-layer Clean Architecture to a 5-endpoint CRUD app | More structure than the problem needs |

For more, see "Common Mistakes" in the [complete guide](/docs/sde-skills/clean-architecture/clean-architecture-guide).

</div>

</div>

## Part 3 — Advanced {#part-3}

<div class="cheat-sheet cheat-sheet--sde cheat-sheet--stack">

<div class="cheat-card">

#### 10. Hexagonal & Onion = same idea {#hexagonal-onion}

**In short:** the three styles share the Dependency Rule and differ in vocabulary.

- **Hexagonal** (Cockburn): core = Entities + Use Cases. Driving adapters call
  in, and driven adapters get called out to.
- **Onion** (Palermo): concentric rings, with the Domain Model at the center.
- Same Dependency Rule, different vocabulary. Don't get hung up on "port" vs
  "interactor". Check whether the domain imports the DB driver.

**Try it:** map your project's folders to either the Hexagonal or the Onion vocabulary.

</div>

<div class="cheat-card">

#### 11. Enforce it structurally, not by convention {#enforce}

**In short:** make a forbidden import fail the build.

- Python: `import-linter` contract rules (domain can't import infrastructure)
- Go: `internal/` packages, `go-cleanarch` lint
- Java/Kotlin: ArchUnit package-dependency tests

Treat a forbidden import as a build failure, not a review nitpick.

**Try it:** pick the tool for your language and write one rule: domain must not
import infrastructure.

</div>

<div class="cheat-card">

#### 12. When to actually reach for it {#when-to-use}

**In short:** use it when the domain is complex, not by default.

Reach for it when you have genuine domain complexity, multiple or uncertain
infrastructure choices, or a team large enough that decoupling reduces merge
conflicts. Do not use it by default on every project.

**Try it:** decide whether your current project meets any of those three conditions.

</div>

</div>
