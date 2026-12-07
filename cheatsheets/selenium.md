---
title: "Selenium Cheat Sheet"
description: "A beginner-to-advanced reference for Selenium — how WebDriver works, locators, waits, frames and windows, Page Object Model, Actions, Grid, and CI."
level: beginner
tags: [selenium, sdet, e2e, cheat-sheet]
hide_table_of_contents: true
image: /img/social/selenium.png
---

# Selenium cheatsheet

Learn Selenium step by step, from opening your first browser to running
stable tests in parallel on a Grid. Each section has three parts:

- **In short** — the idea in one sentence.
- **Example** — code with a comment on what each line does.
- **Try it** — a tiny exercise to check you understood.

Want the longer story behind a topic? The [complete guide](/docs/sdet-skills/selenium/selenium-guide)
walks through it in more depth, including interview Q&A.

<a class="topic-crosslink" href="/docs/sdet-skills/selenium/selenium-guide">📖 Full guide: Selenium →</a>

<LevelBadge level="beginner" />

:::tip How to use this page
The examples use Java. Go through **Part 1** in order. Move to **Part 2** once
you can find an element and click it reliably, and to **Part 3** when you are
building a framework or fixing flaky tests. Type the examples yourself instead
of copying them.

:::

## Contents {#contents}

**[Part 1 — Beginner](#part-1)**:
[What Selenium is](#what-is-selenium) ·
[Your first script](#first-script) ·
[Finding elements (locators)](#locators) ·
[Waiting for the page](#waits)

**[Part 2 — Core](#part-2)**:
[Frames, alerts & windows](#frames-windows) ·
[Page Object Model](#pom) ·
[Actions API](#actions) ·
[Common mistakes](#gotchas)

**[Part 3 — Advanced](#part-3)**:
[Selenium Grid](#grid) ·
[Framework & CI notes](#ci)

## Part 1 — Beginner {#part-1}

<div class="cheat-sheet cheat-sheet--sdet cheat-sheet--stack">

<div class="cheat-card">

#### 1. What Selenium is {#what-is-selenium}

**In short:** Selenium lets your code control a real browser, so you can
automate what a person would click and type.

Your test never talks to the browser directly. It talks to a **driver**, and
the driver talks to the browser:

```text
Your test code  →  Selenium library  →  Browser driver  →  Browser
                                        (chromedriver,     (Chrome, Firefox,
                                         geckodriver…)      Edge, Safari)
```

Since Selenium 4.6, **Selenium Manager** downloads the right driver for your
installed browser automatically. You no longer pin driver versions by hand.

**Try it:** name the two things that sit between your test code and the
browser. (Answer: the Selenium library and the browser driver.)

</div>

<div class="cheat-card">

#### 2. Your first script {#first-script}

**In short:** create a driver, open a page, do something, then always quit.

```java
WebDriver driver = new ChromeDriver();      // starts Chrome (Selenium Manager finds the driver)
driver.get("https://example.com");          // opens the page and waits for it to load
String title = driver.getTitle();           // reads the page title
driver.quit();                              // closes the browser AND the driver process
```

`close()` only closes the current tab. `quit()` ends the whole session. Always
use `quit()` at the end of a test.

**Try it:** open any site, print its title, and quit.

</div>

<div class="cheat-card">

#### 3. Finding elements (locators) {#locators}

**In short:** a **locator** tells Selenium which element on the page you mean.

```java
driver.findElement(By.id("username"));                        // by id — best when it exists
driver.findElement(By.cssSelector(".btn-primary"));           // by CSS class or attribute
driver.findElement(By.xpath("//button[text()='Submit']"));    // by XPath — most flexible, most fragile
driver.findElement(By.cssSelector("[data-testid='login']"));  // by a test-only attribute
```

Prefer, in order: `id`, `data-testid`, CSS, then XPath. IDs and test
attributes survive page redesigns; long XPath chains break when the markup
changes.

**Try it:** open a login page and find the username field by `id`, then again
by CSS. Compare how short each is.

</div>

<div class="cheat-card">

#### 4. Waiting for the page {#waits}

**In short:** Selenium does not wait for elements by itself, so you must tell it
what to wait for.

```java
WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(10));  // wait up to 10 seconds
WebElement button = wait.until(
    ExpectedConditions.elementToBeClickable(By.id("submit")));          // returns as soon as it's ready
button.click();
```

| Wait | Where it applies | Use it? |
|---|---|---|
| **Explicit** (`WebDriverWait`) | One condition, one element | Yes. This is the default choice. |
| **Fluent** | Same, plus custom polling and ignored errors | For slow or unusual elements |
| **Implicit** | Every `findElement`, globally | Avoid. See [Common mistakes](#gotchas). |

Never use `Thread.sleep()` as a wait. It is either too short (flaky) or too
long (slow).

**Try it:** click a button that appears after 3 seconds, using an explicit wait.

</div>

</div>

## Part 2 — Core {#part-2}

<div class="cheat-sheet cheat-sheet--sdet cheat-sheet--stack">

<div class="cheat-card">

#### 5. Frames, alerts & windows {#frames-windows}

**In short:** Selenium only sees one context at a time. To work inside a frame,
a dialog, or another tab, switch to it first.

```java
driver.switchTo().frame("payment-frame");     // enter an iframe (by name, id, or element)
driver.switchTo().defaultContent();           // go back to the main page
Alert alert = driver.switchTo().alert();      // a native JavaScript dialog
alert.accept();                               // OK (use dismiss() for Cancel)
String original = driver.getWindowHandle();   // remember the current tab
for (String handle : driver.getWindowHandles()) {
    if (!handle.equals(original)) driver.switchTo().window(handle);   // jump to the new tab
}
```

After you close the new tab, switch back with `driver.switchTo().window(original)`.

**Try it:** click a link with `target="_blank"`, read the new tab's title, close
it, and return to the first tab.

</div>

<div class="cheat-card">

#### 6. Page Object Model {#pom}

**In short:** put one page's locators and actions in one class, so tests read
like steps and a UI change is fixed in one place.

```java
public class LoginPage {
  private final WebDriver driver;
  private final By username = By.id("username");        // locators live here, not in tests
  private final By submit   = By.id("submit");
  public LoginPage(WebDriver driver) { this.driver = driver; }
  public void login(String user, String pass) {
    driver.findElement(username).sendKeys(user);        // type the user name
    driver.findElement(By.id("password")).sendKeys(pass);
    driver.findElement(submit).click();                 // submit the form
  }
}
// in the test:  new LoginPage(driver).login("ada", "secret");
```

**Try it:** move the locators out of one of your tests into a page class.

</div>

<div class="cheat-card">

#### 7. Actions API {#actions}

**In short:** use `Actions` for mouse and keyboard gestures a plain `click()`
can't do.

```java
Actions actions = new Actions(driver);
actions.moveToElement(menu).click(subItem).perform();     // hover a menu, then click an item
actions.dragAndDrop(source, target).perform();            // drag one element onto another
```

Nothing happens until you call `.perform()`.

**Try it:** hover over a dropdown menu and click an item inside it.

</div>

<div class="cheat-card">

#### 8. Common mistakes {#gotchas}

**In short:** most flaky Selenium tests come from the same few causes.

| Mistake | Why it hurts | Fix |
|---|---|---|
| Implicit and explicit waits together | The timers can add up, so failing tests hang for a long time | Use only explicit waits and leave the implicit wait at zero |
| `Thread.sleep()` | Too short is flaky, too long is slow | Wait for a condition |
| `StaleElementReferenceException` | The page re-rendered after you found the element | Find the element again just before using it |
| Locators written inside tests | One markup change breaks many tests | Keep locators in Page Objects |
| Clicking right after `get()` | The page's scripts may not be ready | Wait for a specific element |

</div>

</div>

## Part 3 — Advanced {#part-3}

<div class="cheat-sheet cheat-sheet--sdet cheat-sheet--stack">

<div class="cheat-card">

#### 9. Selenium Grid {#grid}

**In short:** Grid runs your tests on browsers hosted on other machines, so you
can test more browsers and run tests in parallel.

```bash
docker run -d -p 4444:4444 selenium/hub                  # the hub receives test requests
docker run -d --link hub selenium/node-chrome            # a node provides Chrome to the hub
```

```java
WebDriver driver = new RemoteWebDriver(
    new URL("http://hub:4444"), new ChromeOptions());    // same test code, remote browser
```

In parallel runs, give each thread its own driver (`ThreadLocal<WebDriver>`).
A shared static driver leaks state between tests.

**Try it:** start a hub and one node locally and run one test through the hub.

</div>

<div class="cheat-card">

#### 10. Framework & CI notes {#ci}

**In short:** pair Selenium with a test framework, run headless in CI, and
capture evidence when a test fails.

```java
ChromeOptions options = new ChromeOptions();
options.addArguments("--headless=new", "--window-size=1920,1080");   // no visible window, fixed size
WebDriver driver = new ChromeDriver(options);
File shot = ((TakesScreenshot) driver).getScreenshotAs(OutputType.FILE);  // screenshot for a failed test
```

- Create the driver in `@BeforeEach` (JUnit) or `@BeforeMethod` (TestNG), and call `quit()` in the matching `After` method.
- Take a screenshot in a failure listener (`ITestListener` or `TestWatcher`). It is the most useful CI debugging aid.

For architecture details and interview questions, see the [complete guide](/docs/sdet-skills/selenium/selenium-guide).

</div>

</div>
