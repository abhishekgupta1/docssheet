---
title: "Advanced Java for SDE"
description: "SDE-focused advanced Java topics: publishing libraries, deployment strategies, messaging with Kafka, JVM tuning, and security best practices."
sidebar_position: 4
level: advanced
tags: [java, sde]
image: /img/social/java-guide.png
---

# Advanced Java for SDE

The bigger topics an SDE (Software Development Engineer) meets when shipping
real software. Part of the [Role Guides](/docs/role-guides/role-guides-overview).

:::tip How to use this page
Read [Java for SDE](/docs/role-guides/sde/java-for-sde) first. Each section
has **In short** (the idea), an **Example**, and **Try it** (a small exercise).
The sections are independent. Jump to what your project needs.

:::

---

## 1. Publishing a library {#packaging}

**In short:** a *library* is your code bundled as a JAR so other projects can
add it as a dependency. Maven describes it in `pom.xml`.

```xml
<project>
  <modelVersion>4.0.0</modelVersion>
  <groupId>com.example</groupId>
  <artifactId>retry-kit</artifactId>
  <version>1.0.0</version>
  <packaging>jar</packaging>

  <properties>
    <maven.compiler.release>21</maven.compiler.release>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
  </properties>

  <build>
    <plugins>
      <plugin>                       <!-- attach a sources jar -->
        <artifactId>maven-source-plugin</artifactId>
        <version>3.3.1</version>
        <executions><execution><goals><goal>jar-no-fork</goal></goals></execution></executions>
      </plugin>
      <plugin>                       <!-- attach Javadoc -->
        <artifactId>maven-javadoc-plugin</artifactId>
        <version>3.10.0</version>
        <executions><execution><goals><goal>jar</goal></goals></execution></executions>
      </plugin>
    </plugins>
  </build>
</project>
```

Good library habits:

- **Semantic versioning.** `MAJOR.MINOR.PATCH`. A breaking change needs a new
  major number.
- **Keep the public API small.** Make everything `package-private` or `private`
  unless users need it. What you expose, you must support.
- **Few dependencies.** Each one becomes your users' problem too. Mark
  optional ones `<optional>true</optional>`.
- **Publish** to an internal repository (Nexus, Artifactory, GitHub Packages) or
  Maven Central, with `mvn deploy`.

**Try it:** run `mvn install` on a small library, then add it as a dependency to
another project on your computer.

---

## 2. Deploying safely {#deployment}

**In short:** deploy in a way that lets you stop and go back if something is
wrong.

| Strategy | How it works | Good for |
|---|---|---|
| **Rolling** | Replace instances a few at a time | The default; most services |
| **Blue/green** | Run the new version beside the old one, then switch traffic | Instant rollback |
| **Canary** | Send a small share of traffic (say 5%) to the new version first | Risky changes |
| **Feature flag** | Ship the code turned off, enable it later | Separating deploy from release |

A health check lets the platform know when a new instance is ready. In
Kubernetes:

```yaml
readinessProbe:
  httpGet: { path: /actuator/health/readiness, port: 8080 }
  initialDelaySeconds: 10
livenessProbe:
  httpGet: { path: /actuator/health/liveness, port: 8080 }
terminationGracePeriodSeconds: 30
```

Database changes need extra care. Use the **expand and contract** pattern: add
the new column first (old code ignores it), deploy the new code, then remove the
old column in a later release. That way both versions work during the rollout.

**Try it:** write a Flyway migration that adds a nullable column. Explain why it
must be nullable for a rolling deploy.

---

## 3. Messaging and background work {#queues}

**In short:** some work should not happen inside the web request: sending
email, resizing images, telling other services something happened. Put a
message on a **queue** and let a **consumer** do it later.

A Kafka producer and consumer with Spring:

```java
@Service
class OrderEvents {
    private final KafkaTemplate<String, String> kafka;
    OrderEvents(KafkaTemplate<String, String> kafka) { this.kafka = kafka; }

    void orderPaid(String orderId) {
        kafka.send("orders.paid", orderId, "{\"orderId\":\"" + orderId + "\"}");
    }
}

@Component
class EmailSender {
    @KafkaListener(topics = "orders.paid", groupId = "email")
    void onPaid(String message) {
        // send the email; this may run twice, so make it safe to repeat
    }
}
```

Three ideas keep messaging safe:

1. **At-least-once delivery.** A message can arrive twice. Make consumers
   **idempotent** (doing it twice has the same result as doing it once), for
   example by storing the IDs you have handled.
2. **Dead-letter topic.** Messages that keep failing go to a separate place so
   one bad message does not block the rest.
3. **Do not lose the event.** If you save to a database *and* publish a message,
   one can succeed while the other fails. The **outbox pattern** saves the
   message in the same database transaction, and a separate process publishes it.

**Try it:** write a consumer that ignores an order ID it has already seen.

---

## 4. Tuning the JVM {#jvm}

**In short:** the defaults are good. Measure before you change anything.

| Setting | What it does |
|---|---|
| `-XX:MaxRAMPercentage=75` | Sizes the heap from the container memory limit |
| `-Xms` / `-Xmx` | Sets the starting and maximum heap size directly |
| `-XX:+UseG1GC` | The default collector; a good balance |
| `-XX:+UseZGC -XX:+ZGenerational` | Very short pauses for latency-sensitive services |
| `-XX:+HeapDumpOnOutOfMemoryError` | Saves a memory snapshot when the heap runs out |
| `-Xlog:gc*:file=gc.log` | Writes garbage-collection logs |

Find problems with the tools that ship in the JDK:

```bash
jcmd <pid> Thread.print          # what every thread is doing right now
jcmd <pid> GC.heap_info          # heap usage
jcmd <pid> JFR.start duration=60s filename=app.jfr   # record a profile
```

Open the `.jfr` file in JDK Mission Control or IntelliJ. Look first for: high
allocation rates, long GC pauses, and threads that are blocked.

**Try it:** run a service with `-Xmx64m` and a loop that keeps adding to a list.
Read the heap dump to find what filled the heap.

---

## 5. Security basics {#security}

**In short:** most attacks use a small number of mistakes. Avoid them by habit.

**SQL injection.** Never join user text into a query.

```java
// BAD: a name like  x' OR '1'='1  changes the query
String sql = "SELECT * FROM users WHERE name = '" + name + "'";

// GOOD: the database treats name purely as a value
try (var ps = conn.prepareStatement("SELECT * FROM users WHERE name = ?")) {
    ps.setString(1, name);
    try (var rs = ps.executeQuery()) { /* ... */ }
}
```

**Unsafe deserialization.** Never use Java's built-in `ObjectInputStream` on
data you do not control. Use JSON with a typed class.

**Output encoding.** Escape user text before putting it in HTML. Template
engines such as Thymeleaf do this by default.

**Authentication and authorisation.**

- Use Spring Security. Do not write your own login system.
- Check permissions on the server for every request, not only in the UI.
- Prefer short-lived tokens (JWT or opaque) and keep secrets in a secret manager.

**Dependencies.** Old libraries carry known holes (the Log4Shell bug is the
famous case). Scan them in CI:

```bash
mvn org.owasp:dependency-check-maven:check
```

**Safe defaults checklist:**

- [ ] All queries use parameters.
- [ ] Input is validated at the edge (`@Valid`).
- [ ] Passwords use BCrypt or Argon2.
- [ ] HTTPS everywhere; secrets never in code or logs.
- [ ] Dependencies scanned and updated.
- [ ] Error responses leak no internals.

**Try it:** write a unit test that sends `' OR '1'='1` to your search method and
shows it returns nothing.

---

## 6. Where to go next

- Resilience patterns in depth: [Java for SRE](/docs/role-guides/sre/java-for-sre)
- Clean structure: [Clean Architecture](/docs/sde-skills/clean-architecture/clean-architecture-guide)
- Interview prep: [Java: The Complete Guide](/docs/sdet-skills/java/java-guide)
