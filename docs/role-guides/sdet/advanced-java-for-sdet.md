---
title: "Advanced Java for SDET"
description: "SDET-focused advanced Java topics: Testcontainers, contract testing, mutation testing, flaky-test control, and performance testing as code."
sidebar_position: 4
level: advanced
tags: [java, sdet, testing]
image: /img/social/java-for-sdet.png
---

# Advanced Java for SDET

The bigger topics an SDET (Software Development Engineer in Test) meets when
tests have to run against real systems at scale. Part of the
[Role Guides](/docs/role-guides/role-guides-overview).

:::tip How to use this page
Read [Java for SDET](/docs/role-guides/sdet/java-for-sdet) first. Each section
has **In short** (the idea), an **Example**, and **Try it** (a small exercise).
The sections are independent.

:::

---

## 1. Real dependencies with Testcontainers {#testcontainers}

**In short:** instead of mocking the database, start a **real one in a Docker
container** for the test, then throw it away. The test then covers real SQL.

```xml
<dependency>
  <groupId>org.testcontainers</groupId>
  <artifactId>junit-jupiter</artifactId>
  <version>1.20.4</version>
  <scope>test</scope>
</dependency>
<dependency>
  <groupId>org.testcontainers</groupId>
  <artifactId>postgresql</artifactId>
  <version>1.20.4</version>
  <scope>test</scope>
</dependency>
```

```java
@Testcontainers
class OrderRepositoryIT {

    @Container
    static PostgreSQLContainer<?> db = new PostgreSQLContainer<>("postgres:16-alpine");

    @Test
    void savesAndReadsAnOrder() throws Exception {
        try (Connection c = DriverManager.getConnection(
                db.getJdbcUrl(), db.getUsername(), db.getPassword())) {
            c.createStatement().execute("create table t(id int primary key)");
            c.createStatement().execute("insert into t values (1)");
            var rs = c.createStatement().executeQuery("select count(*) from t");
            rs.next();
            assertEquals(1, rs.getInt(1));
        }
    }
}
```

Tips:

- Pin the image version (`postgres:16-alpine`), so tests stay repeatable.
- Share one container across test classes in the run (a `static` field or a
  singleton) because starting containers is the slow part.
- Name these tests `*IT` and run them with the Maven Failsafe plugin
  (`mvn verify`), separate from fast unit tests.
- Spring Boot 3.1+ can wire a container into the app with `@ServiceConnection`.

**Try it:** run the same test against `mysql:8` by changing one line. What
differences in SQL appear?

---

## 2. Contract testing {#contracts}

**In short:** when service A calls service B, a **contract** records what A
expects from B. Both sides test against the contract, so a breaking change fails
in B's build, not in production.

**Consumer-driven contracts** with Pact:

```java
@ExtendWith(PactConsumerTestExt.class)
@PactTestFor(providerName = "user-service")
class UserClientPactTest {

    @Pact(consumer = "shop")
    V4Pact userExists(PactDslWithProvider builder) {
        return builder
                .given("user 42 exists")
                .uponReceiving("a request for user 42")
                    .path("/users/42").method("GET")
                .willRespondWith()
                    .status(200)
                    .body(new PactDslJsonBody().integerType("id", 42).stringType("name", "Asha"))
                .toPact(V4Pact.class);
    }

    @Test
    void readsUser(MockServer server) {
        var client = new UserClient(server.getUrl());
        assertEquals("Asha", client.find(42).name());
    }
}
```

The provider then **verifies** the saved pact file against its real code. A
broker (such as PactFlow) stores pacts and tells you whether a version is safe to
deploy.

Contract tests are not end-to-end tests. They check only the shape of the
conversation, so they are fast and stable.

**Try it:** change a field name on the provider and watch its verification fail.

---

## 3. Mutation testing {#mutation}

**In short:** line coverage says code *ran*, not that tests would *notice* a
bug. **Mutation testing** changes your code in small ways (flip a `>` to `>=`,
remove a call) and checks that a test fails. A change that no test catches is a
**surviving mutant**, which points at a weak test.

```xml
<plugin>
  <groupId>org.pitest</groupId>
  <artifactId>pitest-maven</artifactId>
  <version>1.17.1</version>
  <dependencies>
    <dependency>
      <groupId>org.pitest</groupId>
      <artifactId>pitest-junit5-plugin</artifactId>
      <version>1.2.1</version>
    </dependency>
  </dependencies>
  <configuration>
    <targetClasses><param>com.example.shop.*</param></targetClasses>
    <mutationThreshold>80</mutationThreshold>
  </configuration>
</plugin>
```

```bash
mvn test-compile org.pitest:pitest-maven:mutationCoverage
# report: target/pit-reports/index.html
```

Example of a survivor:

```java
long discount(long cents, int percent) {
    if (percent > 50) throw new IllegalArgumentException();   // mutant: > becomes >=
    return cents * percent / 100;
}
```

If no test uses exactly `50`, the mutant `>=` survives. Add a test for the
boundary value to kill it.

Run it on changed code only in CI (it is slow), and focus on business logic.

**Try it:** run PIT on your Milestone 5 bank accounts and kill two surviving
mutants.

---

## 4. Flaky tests {#flaky}

**In short:** a flaky test sometimes passes and sometimes fails with the same
code. It trains the team to ignore red builds. Treat it as a bug.

Common causes and fixes:

| Cause | Fix |
|---|---|
| Fixed `Thread.sleep` | Poll until a condition is true (Awaitility), with a timeout |
| Shared state between tests | Fresh data per test; no order dependence |
| Time and dates | Inject a `Clock`; never call `Instant.now()` directly in logic |
| Randomness | Seed the random generator and log the seed |
| Async work | Wait for the real completion signal |
| Shared environment | Isolated containers or unique data per run |
| Parallel runs sharing files or ports | Temp directories (`@TempDir`), random free ports |

```java
// Instead of sleep(2000) and hoping:
await().atMost(Duration.ofSeconds(5))
       .pollInterval(Duration.ofMillis(100))
       .untilAsserted(() -> assertEquals("DONE", jobs.status(id)));
```

```java
// Make time controllable
class Expiry {
    private final Clock clock;
    Expiry(Clock clock) { this.clock = clock; }
    boolean expired(Instant deadline) { return clock.instant().isAfter(deadline); }
}

var fixed = Clock.fixed(Instant.parse("2025-01-01T00:00:00Z"), ZoneOffset.UTC);
```

Managing them:

1. **Detect.** Track failures per test across CI runs. A test that fails and then
   passes on retry is flaky.
2. **Quarantine.** Tag it `@Tag("quarantine")` and exclude it from the blocking
   build, but keep a ticket and an owner.
3. **Fix** within a set time, or delete the test.

Automatic retries (`rerunFailingTestsCount` in Surefire) hide the problem. Use
them only as a short-term bridge, and report every retry.

**Try it:** write a test that passes only 90% of the time because of a race,
then fix it with Awaitility.

---

## 5. Performance tests as code {#performance}

**In short:** performance checks belong in the pipeline, like other tests. **Gatling** lets you
write load tests in Java.

```java
public class ShopSimulation extends Simulation {

    HttpProtocolBuilder http = HttpDsl.http.baseUrl("https://staging.example.com");

    ScenarioBuilder browse = CoreDsl.scenario("Browse")
            .exec(HttpDsl.http("home").get("/"))
            .pause(1)
            .exec(HttpDsl.http("product").get("/products/1").check(HttpDsl.status().is(200)));

    {
        setUp(browse.injectOpen(CoreDsl.rampUsers(200).during(60)))
                .protocols(http)
                .assertions(
                        CoreDsl.global().responseTime().percentile(95).lt(500),
                        CoreDsl.global().failedRequests().percent().lt(1.0));
    }
}
```

The `assertions` fail the build if the 95th percentile goes over 500 ms or more
than 1% of requests fail.

Good habits:

- Test on a production-like environment, not a laptop.
- Define the goal first (for example 200 users, p95 under 500 ms).
- Run a short smoke load on every merge and a longer one nightly.
- Save results and compare with the last run to spot slow drift.
- For a Java micro-benchmark of one method use **JMH**; plain timing loops are
  unreliable because of JIT warm-up.

See the [JMeter guide](/docs/sdet-skills/jmeter/jmeter-guide) and
[Performance Testing](/docs/fundamentals/performance-testing/performance-testing-quick-reference).

**Try it:** run the Gatling scenario against a local demo service and read the
HTML report.

---

## 6. Where to go next

- Tool guides: [JUnit](/docs/sdet-skills/junit/junit-guide), [TestNG](/docs/sdet-skills/testng/testng-guide), [Rest Assured](/docs/sdet-skills/rest-assured/rest-assured-guide)
- CI: [CI/CD pipelines](/docs/sre-skills/ci-cd-pipelines/ci-cd-pipelines-guide)
- Language depth: [Java: The Complete Guide](/docs/sdet-skills/java/java-guide)
