---
title: "Java for SDE"
description: "How Java fundamentals map to building software: data models, configuration, REST APIs, repositories, dependency injection, retries, concurrency, caching, and packaging."
sidebar_position: 3
level: intermediate
tags: [java, sde]
image: /img/social/java-guide.png
---

# Java for SDE

## How the Fundamentals Help You Build Software

**SDE** means **Software Development Engineer**. An SDE builds applications,
services and APIs that other people and systems use.

This guide shows how each Java fundamental helps in real building work. Learn
the basics first with the [Java cheat sheet](/cheatsheets/java) and
[Milestones 1–7](/docs/learning-path/java/implementation-roadmap). Part of the
[Role Guides](/docs/role-guides/role-guides-overview).

Each use case has the same parts:

- **The task** – what you need to do.
- **Fundamentals used** – which basic ideas solve it.
- **How it works** – the steps in plain words.
- **Code** – an example you can copy and change.
- **Try it** – a small exercise.

:::tip How to use this page
Work through the use cases in order in one Maven project (Java 21, Spring Boot
3). Later ones reuse earlier code. Create the project at
[start.spring.io](https://start.spring.io) with the **Spring Web**,
**Spring Data JPA**, **Validation**, **Actuator** and **H2 Database**
dependencies. Read [Advanced Java for SDE](/docs/role-guides/sde/advanced-java-for-sde)
after this page.

:::

---

## Contents

1. [Fundamentals Map for SDE](#1-fundamentals-map-for-sde)
2. [Use Case: Model Your Data](#2-use-case-model-your-data)
3. [Use Case: Load and Check Configuration](#3-use-case-load-and-check-configuration)
4. [Use Case: Clear Error Handling with Custom Exceptions](#4-use-case-clear-error-handling-with-custom-exceptions)
5. [Use Case: Build a REST API](#5-use-case-build-a-rest-api)
6. [Use Case: Store Data in a Database (Repository Pattern)](#6-use-case-store-data-in-a-database-repository-pattern)
7. [Use Case: Make Code Easy to Test (Dependency Injection)](#7-use-case-make-code-easy-to-test-dependency-injection)
8. [Use Case: Retry Calls to Other Services](#8-use-case-retry-calls-to-other-services)
9. [Use Case: Process Large Data with Streams](#9-use-case-process-large-data-with-streams)
10. [Use Case: Call Many Services at Once](#10-use-case-call-many-services-at-once)
11. [Use Case: Speed Up with Caching](#11-use-case-speed-up-with-caching)
12. [Use Case: Store Passwords and Secrets Safely](#12-use-case-store-passwords-and-secrets-safely)
13. [Use Case: Package and Ship Your Service](#13-use-case-package-and-ship-your-service)
14. [Use Case: Get Ready for Production](#14-use-case-get-ready-for-production)
15. [How to Organise a Service Project](#15-how-to-organise-a-service-project)
16. [Practice Projects](#16-practice-projects)
17. [Skills Checklist](#17-skills-checklist)

---

## 1. Fundamentals Map for SDE

**In short:** every Java idea you learned has a place in a service.

| Fundamental | Where an SDE uses it |
|---|---|
| Types, `String`, `long` | IDs, money in cents, validated input |
| `List`, `Set`, `Map` | Request and response bodies, lookups, caches |
| Methods | Small steps with one job each; services are made of them |
| Exceptions | Turning failures into clear HTTP errors |
| Classes and encapsulation | Services, entities, keeping invariants true |
| Interfaces | Repositories and clients you can swap for fakes in tests |
| Records | Request and response objects (DTOs), configuration |
| Enums and sealed types | Order status, result types |
| Generics | Reusable `Page<T>`, `Result<T>`, retry helpers |
| Lambdas and streams | Transforming data, callbacks, parallel calls |
| Annotations | `@RestController`, `@Entity`, `@Valid`, `@Transactional` |
| Concurrency | Handling many requests, calling services in parallel |
| Build tools | Dependencies, packaging a runnable `.jar` |

---

## 2. Use Case: Model Your Data

**The task:** represent an order so the rest of the code can trust it.

**Fundamentals used:** records, enums, `long` for money, constructor checks.

**How it works:** a record holds the data. A **compact constructor** checks the
rules once, so an invalid `Order` can never exist.

```java
package com.example.shop;

import java.util.List;

public enum OrderStatus { NEW, PAID, SHIPPED, CANCELLED }

public record OrderLine(String sku, int quantity, long unitCents) {
    public OrderLine {
        if (sku == null || sku.isBlank()) throw new IllegalArgumentException("sku is required");
        if (quantity < 1) throw new IllegalArgumentException("quantity must be at least 1");
        if (unitCents < 0) throw new IllegalArgumentException("price cannot be negative");
    }
    public long totalCents() { return quantity * unitCents; }
}

public record Order(String id, List<OrderLine> lines, OrderStatus status) {
    public Order {
        lines = List.copyOf(lines);        // defensive copy: nobody can change it later
        if (lines.isEmpty()) throw new IllegalArgumentException("order needs a line");
    }
    public long totalCents() {
        return lines.stream().mapToLong(OrderLine::totalCents).sum();
    }
    public Order withStatus(OrderStatus next) { return new Order(id, lines, next); }
}
```

**Try it:** add a rule that a `CANCELLED` order cannot become `SHIPPED`. Where
should the check live?

---

## 3. Use Case: Load and Check Configuration

**The task:** read settings from the environment and fail at start-up if one is
wrong, not at 3 a.m.

**Fundamentals used:** records, validation annotations, environment variables.

**How it works:** Spring binds properties into a record. Constraints are checked
when the app starts. Secrets come from the environment, never from the code.

```yaml
# src/main/resources/application.yml
shop:
  payment-url: ${PAYMENT_URL:http://localhost:9000}
  timeout: 2s
  max-retries: 3
```

```java
package com.example.shop;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties(prefix = "shop")
public record ShopProperties(
        @NotBlank String paymentUrl,
        Duration timeout,
        @Min(0) @Max(10) int maxRetries) {}
```

Turn it on once with `@ConfigurationPropertiesScan` on your main class.

**Try it:** start the app with `shop.max-retries=50`. Read the error message.
Is it clear enough for a teammate?

---

## 4. Use Case: Clear Error Handling with Custom Exceptions

**The task:** give callers a clear error instead of a stack trace.

**Fundamentals used:** custom exceptions, inheritance, `switch`.

**How it works:** the service throws meaningful exceptions. One central handler
turns each into the right HTTP status.

```java
public class NotFoundException extends RuntimeException {
    public NotFoundException(String what, String id) { super(what + " " + id + " not found"); }
}

public class ConflictException extends RuntimeException {
    public ConflictException(String message) { super(message); }
}
```

```java
@RestControllerAdvice
public class ApiErrors {

    public record ErrorBody(String error, String message) {}

    @ExceptionHandler(NotFoundException.class)
    ResponseEntity<ErrorBody> notFound(NotFoundException e) {
        return ResponseEntity.status(404).body(new ErrorBody("not_found", e.getMessage()));
    }

    @ExceptionHandler(ConflictException.class)
    ResponseEntity<ErrorBody> conflict(ConflictException e) {
        return ResponseEntity.status(409).body(new ErrorBody("conflict", e.getMessage()));
    }

    @ExceptionHandler(IllegalArgumentException.class)
    ResponseEntity<ErrorBody> bad(IllegalArgumentException e) {
        return ResponseEntity.badRequest().body(new ErrorBody("bad_request", e.getMessage()));
    }
}
```

:::warning Do not leak internals
Never put stack traces, SQL or file paths in a response. Log them on the server
and return a short, safe message.

:::

**Try it:** add a handler for any other `Exception` that returns 500 with a
generic message and logs the full error.

---

## 5. Use Case: Build a REST API

**The task:** let clients create and read orders over HTTP.

**Fundamentals used:** records, annotations, `Optional`, status codes.

**How it works:** a controller maps URLs to methods. Records are the request and
response bodies. `@Valid` checks the input before your code runs.

```java
public record CreateOrder(
        @NotEmpty List<@Valid Line> lines) {
    public record Line(@NotBlank String sku, @Min(1) int quantity, @Min(0) long unitCents) {}
}

@RestController
@RequestMapping("/orders")
class OrderController {

    private final OrderService orders;

    OrderController(OrderService orders) { this.orders = orders; }

    @PostMapping
    ResponseEntity<Order> create(@Valid @RequestBody CreateOrder request) {
        Order created = orders.create(request);
        return ResponseEntity.created(URI.create("/orders/" + created.id())).body(created);
    }

    @GetMapping("/{id}")
    Order get(@PathVariable String id) {
        return orders.find(id);      // throws NotFoundException -> 404
    }
}
```

Try it from the command line:

```bash
curl -i -X POST localhost:8080/orders \
  -H 'Content-Type: application/json' \
  -d '{"lines":[{"sku":"A1","quantity":2,"unitCents":500}]}'
```

| Status | Meaning |
|---|---|
| 200 | OK |
| 201 | Created (also send a `Location` header) |
| 400 | The request is invalid |
| 404 | Not found |
| 409 | Conflict with current state |
| 500 | A bug in your service |

**Try it:** add `GET /orders?status=PAID` that returns only paid orders.

---

## 6. Use Case: Store Data in a Database (Repository Pattern)

**The task:** save orders without scattering SQL through the code.

**Fundamentals used:** interfaces, generics, `Optional`, annotations.

**How it works:** the service talks to a **repository interface**. Spring Data
writes the implementation. If you later change the database, the service does
not change.

```java
@Entity
@Table(name = "orders")
class OrderEntity {
    @Id String id;
    @Enumerated(EnumType.STRING) OrderStatus status;
    long totalCents;

    protected OrderEntity() {}                       // required by JPA
    OrderEntity(String id, OrderStatus status, long totalCents) {
        this.id = id; this.status = status; this.totalCents = totalCents;
    }
}

interface OrderRepository extends JpaRepository<OrderEntity, String> {
    List<OrderEntity> findByStatus(OrderStatus status);          // SQL is generated for you
}
```

```java
@Service
class OrderService {
    private final OrderRepository repo;
    OrderService(OrderRepository repo) { this.repo = repo; }

    @Transactional                                    // all-or-nothing
    Order create(CreateOrder req) {
        var lines = req.lines().stream()
                .map(l -> new OrderLine(l.sku(), l.quantity(), l.unitCents()))
                .toList();
        var order = new Order(UUID.randomUUID().toString(), lines, OrderStatus.NEW);
        repo.save(new OrderEntity(order.id(), order.status(), order.totalCents()));
        return order;
    }
}
```

:::tip Use parameters, never string joining
If you write SQL yourself, use `PreparedStatement` or named parameters. Joining
user text into a query allows SQL injection.

:::

**Try it:** add a unique constraint and turn the resulting database error into
a `ConflictException`.

---

## 7. Use Case: Make Code Easy to Test (Dependency Injection)

**The task:** test the order logic without a real payment service.

**Fundamentals used:** interfaces, constructors, composition.

**How it works:** a class receives what it needs through its constructor,
typed as an interface. In production Spring passes the real one. In a test you
pass a fake.

```java
public interface PaymentGateway {
    PaymentResult charge(String orderId, long cents);
}

public record PaymentResult(boolean approved, String reference) {}

@Service
class CheckoutService {
    private final PaymentGateway payments;

    CheckoutService(PaymentGateway payments) { this.payments = payments; }

    Order pay(Order order) {
        PaymentResult r = payments.charge(order.id(), order.totalCents());
        if (!r.approved()) throw new ConflictException("payment declined");
        return order.withStatus(OrderStatus.PAID);
    }
}
```

```java
class CheckoutServiceTest {
    @Test
    void marksOrderPaidWhenApproved() {
        PaymentGateway fake = (id, cents) -> new PaymentResult(true, "ref-1");
        var service = new CheckoutService(fake);
        var order = new Order("o1", List.of(new OrderLine("A1", 1, 100)), OrderStatus.NEW);

        assertEquals(OrderStatus.PAID, service.pay(order).status());
    }
}
```

`PaymentGateway` has one method, so a lambda can stand in for it.

**Try it:** write a test where the fake declines, and assert a `ConflictException`.

---

## 8. Use Case: Retry Calls to Other Services

**The task:** survive short network failures without hammering a service that
is down.

**Fundamentals used:** generics, lambdas, loops, exceptions, `Duration`.

**How it works:** wrap the call in a helper. On failure, wait and try again,
doubling the wait each time (**exponential backoff**) and adding a little
random delay (**jitter**) so many clients do not retry at the same moment.

```java
public final class Retry {
    private Retry() {}

    public static <T> T withBackoff(int attempts, Duration firstDelay, Callable<T> action)
            throws Exception {
        Duration delay = firstDelay;
        for (int attempt = 1; ; attempt++) {
            try {
                return action.call();
            } catch (Exception e) {
                if (attempt >= attempts) throw e;          // out of tries: give up
                long jitter = ThreadLocalRandom.current().nextLong(delay.toMillis() / 2 + 1);
                Thread.sleep(delay.toMillis() + jitter);
                delay = delay.multipliedBy(2);
            }
        }
    }
}

// use
PaymentResult r = Retry.withBackoff(3, Duration.ofMillis(200),
        () -> gateway.charge("o1", 500));
```

Only retry **safe** actions: reads, or writes that carry an idempotency key.
Retrying a plain "charge the card" can charge twice. For production, the
**Resilience4j** library gives retry, circuit breaker and rate limiter with
the same ideas.

**Try it:** make the helper retry only for `IOException`, not for every error.

---

## 9. Use Case: Process Large Data with Streams

**The task:** summarise a very large file without loading it all into memory.

**Fundamentals used:** `Files.lines`, streams, collectors, try-with-resources.

**How it works:** `Files.lines` reads one line at a time. The stream processes
each line and forgets it.

```java
public record Sale(String region, long cents) {}

static Map<String, Long> totalsByRegion(Path csv) throws IOException {
    try (Stream<String> lines = Files.lines(csv)) {
        return lines.skip(1)                                   // header row
                .map(l -> l.split(","))
                .map(p -> new Sale(p[0], Long.parseLong(p[1])))
                .collect(Collectors.groupingBy(Sale::region,
                         Collectors.summingLong(Sale::cents)));
    }
}
```

**Try it:** skip malformed lines instead of crashing, and count how many were
skipped.

---

## 10. Use Case: Call Many Services at Once

**The task:** build a product page that needs data from three services, without
waiting for each in turn.

**Fundamentals used:** `ExecutorService`, `Future`, lambdas, timeouts.

**How it works:** start all calls together, then collect the results. **Virtual
threads** (Java 21) make this cheap, because a waiting thread costs almost
nothing.

```java
record Page(String product, String price, String stock) {}

Page loadPage(String id) throws Exception {
    try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
        Future<String> product = pool.submit(() -> catalog.name(id));
        Future<String> price   = pool.submit(() -> pricing.price(id));
        Future<String> stock   = pool.submit(() -> inventory.status(id));

        return new Page(
                product.get(2, TimeUnit.SECONDS),
                price.get(2, TimeUnit.SECONDS),
                stock.get(2, TimeUnit.SECONDS));
    }
}
```

Always set a **timeout**. A call with no timeout can hang a request forever.

**Try it:** return the page even if the stock call fails, showing `"unknown"`
for stock.

---

## 11. Use Case: Speed Up with Caching

**The task:** stop asking the database the same question many times a second.

**Fundamentals used:** `Map`, `Optional`, time, annotations.

**How it works:** keep the answer in memory for a short time. The simplest
version is a cache you write yourself; production code uses **Caffeine** with
Spring's `@Cacheable`.

```java
@Service
class ProductService {

    @Cacheable("products")                 // first call runs the method; later calls skip it
    public Product find(String id) { return loadFromDatabase(id); }

    @CacheEvict(value = "products", key = "#id")
    public void update(String id, Product p) { saveToDatabase(id, p); }
}
```

```yaml
spring:
  cache:
    cache-names: products
    caffeine:
      spec: maximumSize=10000,expireAfterWrite=5m
```

:::warning Caching trade-offs
A cache can return old data. Always set a size limit and an expiry time, and
decide what happens when the data changes.

:::

**Try it:** measure the time of 1,000 lookups with and without the cache.

---

## 12. Use Case: Store Passwords and Secrets Safely

**The task:** save user passwords so a stolen database does not expose them.

**Fundamentals used:** libraries, `char[]`, environment variables.

**How it works:** never store a password. Store a **slow, salted hash**. BCrypt
(from Spring Security's crypto module) does both for you.

```java
PasswordEncoder encoder = new BCryptPasswordEncoder();

String stored = encoder.encode("s3cret!");            // save this in the database
boolean ok = encoder.matches("s3cret!", stored);      // true on login
```

Rules to follow:

- Read secrets (API keys, database passwords) from environment variables or a
  secret manager. Never commit them.
- Never write secrets or passwords to logs.
- Use `SecureRandom` for tokens, never `Random`.

**Try it:** hash the same password twice and compare the two hashes. Why do
they differ, and why does `matches` still work?

---

## 13. Use Case: Package and Ship Your Service

**The task:** turn your code into one file you can run anywhere.

**Fundamentals used:** build tools, JAR files, environment variables.

**How it works:** Maven builds a single runnable JAR. A small Dockerfile wraps
it.

```bash
mvn clean package
java -jar target/shop-0.0.1.jar
```

```dockerfile
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY target/shop-0.0.1.jar app.jar
USER 1000
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "app.jar"]
```

`MaxRAMPercentage` tells the JVM to size its heap from the container limit.
Running as a non-root `USER` is safer. See the
[Docker guide](/docs/sde-skills/docker-basics/docker-basics-guide).

**Try it:** build the image, run it with `-e PAYMENT_URL=...`, and call it with
`curl`.

---

## 14. Use Case: Get Ready for Production

**The task:** make sure you can see what the service is doing and stop it
cleanly.

**Fundamentals used:** logging, configuration, interfaces.

| Concern | What to do |
|---|---|
| Health checks | Enable Actuator: `management.endpoints.web.exposure.include=health,metrics` |
| Logging | Use SLF4J with `{}` placeholders; one line per event; no secrets |
| Metrics | Expose request counts, latency and errors (Micrometer + Prometheus) |
| Graceful shutdown | `server.shutdown=graceful` so running requests finish |
| Timeouts | Set them on every outbound call and on the database pool |
| Config | Environment variables, no secrets in the JAR |
| Database changes | Use migrations (Flyway), never hand edits |
| Tests | Unit tests plus a few `@SpringBootTest` checks, run in CI |

```yaml
server:
  shutdown: graceful
spring:
  lifecycle:
    timeout-per-shutdown-phase: 20s
management:
  endpoints:
    web:
      exposure:
        include: health,metrics,prometheus
```

**Try it:** call `/actuator/health`, then stop the database and call it again.
What changes?

---

## 15. How to Organise a Service Project

```text
shop/
├── pom.xml
└── src/
    ├── main/
    │   ├── java/com/example/shop/
    │   │   ├── ShopApplication.java       # starts the app
    │   │   ├── api/                       # controllers, request/response records, error handler
    │   │   ├── domain/                    # Order, OrderLine, rules (no framework code)
    │   │   ├── service/                   # use cases: CheckoutService
    │   │   ├── persistence/               # entities, repositories
    │   │   └── client/                    # PaymentGateway and its HTTP implementation
    │   └── resources/application.yml
    └── test/java/com/example/shop/        # mirrors the main folders
```

Keep the **domain** free of framework imports. The more of your rules live
there, the easier they are to test and to move. For the reasoning, see the
[Clean Architecture guide](/docs/sde-skills/clean-architecture/clean-architecture-guide).

---

## 16. Practice Projects

Build these in order. Each one uses more fundamentals.

| # | Project | Fundamentals practised |
|---|---|---|
| 1 | URL shortener API with an in-memory `Map` | records, `Map`, REST |
| 2 | Same API on a database using a repository | interfaces, JPA, transactions |
| 3 | To-do API with validation and a clean error format | exceptions, `@Valid` |
| 4 | Order service with a fake and a real payment gateway | dependency injection, tests |
| 5 | Add retry with backoff and a timeout to the gateway call | generics, lambdas, `Duration` |
| 6 | Product page that calls three services in parallel | virtual threads, `Future` |
| 7 | Add caching and measure the improvement | annotations, metrics |
| 8 | **Final project:** a small shop service with auth, database, tests, a Docker image, health checks and CI | everything above |

---

## 17. Skills Checklist

- [ ] I can model data with records and enforce rules in the constructor.
- [ ] I can load validated configuration and keep secrets out of code.
- [ ] I can map exceptions to the right HTTP status codes.
- [ ] I can build a REST API with validation and correct status codes.
- [ ] I can use a repository interface and a transaction.
- [ ] I can pass dependencies through a constructor and test with a fake.
- [ ] I can write a retry helper and explain which calls are safe to retry.
- [ ] I can process big files with streams without running out of memory.
- [ ] I can call services in parallel with timeouts.
- [ ] I can add a cache with a size limit and an expiry.
- [ ] I can hash passwords correctly.
- [ ] I can build a runnable JAR and a small Docker image.
- [ ] I can add health checks, metrics and graceful shutdown.

**Next:** read [Advanced Java for SDE](/docs/role-guides/sde/advanced-java-for-sde),
then [Java Coding Best Practices](/docs/fundamentals/java/coding-best-practices).
