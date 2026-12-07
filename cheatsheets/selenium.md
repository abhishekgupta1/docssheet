---
title: "Selenium Cheat Sheet"
description: "A beginner-to-advanced reference for Selenium — how WebDriver works, locators, waits, frames and windows, Page Object Model, Actions, Grid, and CI."
level: beginner
tags: [selenium, sdet, e2e, cheat-sheet]
hide_table_of_contents: true
image: /img/social/selenium.png
sync: local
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
[Relative locators](#relative-locators) ·
[Interacting with elements](#interact) ·
[Dropdowns, checkboxes & radios](#select) ·
[Working with many elements](#find-many) ·
[Waiting for the page](#waits) ·
[Navigation, window & cookies](#navigation)

**[Part 2 — Core](#part-2)**:
[Fluent waits & custom conditions](#fluent-wait) ·
[Frames, alerts & windows](#frames-windows) ·
[Page Object Model](#pom) ·
[Actions API](#actions) ·
[JavaScript executor & screenshots](#javascript) ·
[Assertions](#assertions) ·
[Data-driven tests](#data-driven) ·
[Shadow DOM & file upload](#shadow-files) ·
[Common mistakes](#gotchas)

**[Part 3 — Advanced](#part-3)**:
[Selenium Grid](#grid) ·
[Parallel runs with `ThreadLocal`](#parallel) ·
[Framework & CI notes](#ci) ·
[Selenium vs Playwright](#vs-playwright) ·
[Rules of thumb](#rules)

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

#### 4. Relative locators {#relative-locators}

**In short:** Selenium 4 can find an element by where it sits next to another
one: above, below, left of, right of, or near.

```java
import static org.openqa.selenium.support.locators.RelativeLocator.with;

WebElement password = driver.findElement(
    with(By.tagName("input")).below(By.id("email")));         // the input under the email field

WebElement cancel = driver.findElement(
    with(By.tagName("button")).toLeftOf(By.id("submit")));    // the button left of Submit

WebElement hint = driver.findElement(
    with(By.className("hint")).near(By.id("phone")));         // within ~50px of the phone field
```

Use them when an element has no good id or test attribute but a stable
neighbour does. Layout changes, such as a mobile view, can change the answer.

**Try it:** on a form, find the field directly below the email field with
`below()`.

</div>

<div class="cheat-card">

#### 5. Interacting with elements {#interact}

**In short:** once you have a `WebElement`, you can type into it, click it, and
read its text or state.

```java
WebElement email = driver.findElement(By.id("email"));
email.clear();                                  // empty the field first
email.sendKeys("ada@site.com");                 // type text
email.sendKeys(Keys.ENTER);                     // press a key

String label  = driver.findElement(By.id("greeting")).getText();   // visible text
String value  = email.getDomProperty("value");  // what is in the box right now
String type   = email.getDomAttribute("type");  // the attribute as written in the HTML

email.isDisplayed();                            // true if visible on screen
email.isEnabled();                              // false if disabled
```

`getText()` returns only **visible** text. A hidden element gives an empty
string, which is a common surprise.

**Try it:** type into a search box, press Enter, and print the first result's
text.

</div>

<div class="cheat-card">

#### 6. Dropdowns, checkboxes & radios {#select}

**In short:** native `<select>` menus have a helper class, `Select`;
checkboxes and radio buttons are clicked, and checked with `isSelected()`.

```java
Select country = new Select(driver.findElement(By.id("country")));
country.selectByVisibleText("India");          // by the text the user sees
country.selectByValue("in");                   // by the option's value attribute
country.selectByIndex(2);                      // by position (0 = first)
String chosen = country.getFirstSelectedOption().getText();

WebElement terms = driver.findElement(By.id("terms"));
if (!terms.isSelected()) terms.click();        // tick it only if it isn't ticked yet
```

`Select` only works on a real `<select>` tag. Custom dropdowns built from
`<div>`s are clicked like any other element: open the list, then click the
option.

**Try it:** pick an option from a dropdown, then assert that it is the
selected one.

</div>

<div class="cheat-card">

#### 7. Working with many elements {#find-many}

**In short:** `findElements` (plural) returns a list. It is empty, not an
error, when nothing matches.

```java
List<WebElement> rows = driver.findElements(By.cssSelector("#orders tbody tr"));
int count = rows.size();                        // how many rows the table has

for (WebElement row : rows) {
    String total = row.findElement(By.cssSelector("td.total")).getText();  // search inside one row
    System.out.println(total);
}

boolean hasError = !driver.findElements(By.cssSelector(".error")).isEmpty();  // "is it there?" without an exception
```

`findElement` (singular) throws `NoSuchElementException` when nothing is found.
To check whether something exists, use `findElements` and test `isEmpty()`.

**Try it:** count the links on a page, then print the text of the first five.

</div>

<div class="cheat-card">

#### 8. Waiting for the page {#waits}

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

<div class="cheat-card">

#### 9. Navigation, window & cookies {#navigation}

**In short:** the driver also controls the browser itself: history, window
size, and cookies.

```java
driver.navigate().to("https://example.com/cart");  // same as get()
driver.navigate().back();                          // browser Back button
driver.navigate().refresh();                       // reload
String url = driver.getCurrentUrl();               // where are we now?

driver.manage().window().setSize(new Dimension(1280, 800));   // a fixed size makes runs repeatable

driver.manage().addCookie(new Cookie("consent", "accepted"));  // pre-set a cookie (open the site first)
Cookie session = driver.manage().getCookieNamed("session");
driver.manage().deleteAllCookies();                // start clean
```

You can only add a cookie for the site that is currently open, so call
`get()` on the site before `addCookie()`.

**Try it:** add a cookie that hides a site's cookie banner, refresh, and check
the banner is gone.

</div>

</div>

## Part 2 — Core {#part-2}

<div class="cheat-sheet cheat-sheet--sdet cheat-sheet--stack">

<div class="cheat-card">

#### 10. Fluent waits & custom conditions {#fluent-wait}

**In short:** when the ready-made `ExpectedConditions` don't fit, wait for
any condition you can write as a lambda.

```java
Wait<WebDriver> wait = new FluentWait<>(driver)
    .withTimeout(Duration.ofSeconds(30))           // give up after 30 s
    .pollingEvery(Duration.ofMillis(500))          // check twice a second
    .ignoring(NoSuchElementException.class);       // "not there yet" is not an error

WebElement result = wait.until(d -> d.findElement(By.id("result")));            // returns the element
wait.until(d -> d.findElements(By.cssSelector(".row")).size() >= 5);           // at least 5 rows loaded
```

Useful ready-made conditions: `visibilityOfElementLocated`,
`invisibilityOfElementLocated` (a spinner has gone), `textToBePresentInElementLocated`,
`urlContains`, `numberOfElementsToBe`.

**Try it:** wait until a loading spinner disappears, then read the first
result.

</div>

<div class="cheat-card">

#### 11. Frames, alerts & windows {#frames-windows}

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

#### 12. Page Object Model {#pom}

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

#### 13. Actions API {#actions}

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

#### 14. JavaScript executor & screenshots {#javascript}

**In short:** run JavaScript in the page when WebDriver has no command for
it, and take screenshots of the page or a single element.

```java
JavascriptExecutor js = (JavascriptExecutor) driver;
js.executeScript("arguments[0].scrollIntoView({block: 'center'});", element);  // scroll it into view
String state = (String) js.executeScript("return document.readyState;");      // read a value back

File page = ((TakesScreenshot) driver).getScreenshotAs(OutputType.FILE);      // whole visible page
File chart = driver.findElement(By.id("chart")).getScreenshotAs(OutputType.FILE);  // one element
```

Avoid a JavaScript `click()` to "fix" an element that won't click: it skips
the checks a real user hits (overlays, disabled buttons), so the test passes
while the page is broken.

**Try it:** scroll to the page footer with JavaScript and screenshot just
the footer.

</div>

<div class="cheat-card">

#### 15. Assertions {#assertions}

**In short:** Selenium finds and drives elements; your test framework
(JUnit 5, TestNG, AssertJ) checks the results.

```java
import static org.junit.jupiter.api.Assertions.*;

assertEquals("Dashboard", driver.getTitle());                     // exact match
assertTrue(driver.findElement(By.id("welcome")).isDisplayed());   // a condition

assertAll("order summary",                                        // check several things, report all failures
    () -> assertEquals("3", driver.findElement(By.id("items")).getText()),
    () -> assertEquals("$42.00", driver.findElement(By.id("total")).getText()));
```

Wait first, then assert. Asserting on text that is still loading is the
classic flaky test: `wait.until(textToBe(By.id("status"), "Paid"))` and only
then compare.

**Try it:** after logging in, assert the page title and the welcome text in
one `assertAll`.

</div>

<div class="cheat-card">

#### 16. Data-driven tests {#data-driven}

**In short:** run the same test with many inputs. Each row becomes its own
test result.

```java
// JUnit 5
@ParameterizedTest(name = "login as {0} -> success: {1}")
@CsvSource({
    "standard_user,   true",
    "locked_out_user, false",
})
void login(String user, boolean shouldSucceed) {
    new LoginPage(driver).login(user, "secret_sauce");
    assertEquals(shouldSucceed, driver.getCurrentUrl().contains("inventory"));
}
```

```java
// TestNG
@DataProvider(name = "users")
public Object[][] users() {
    return new Object[][] { {"standard_user", true}, {"locked_out_user", false} };
}

@Test(dataProvider = "users")
public void login(String user, boolean shouldSucceed) { /* same body */ }
```

**Try it:** add a third row with an empty user name and give the test a
readable name.

</div>

<div class="cheat-card">

#### 17. Shadow DOM & file upload {#shadow-files}

**In short:** web components hide their insides in a *shadow root*, which you
open with `getShadowRoot()`. File inputs take a file path through
`sendKeys`.

```java
SearchContext shadow = driver.findElement(By.cssSelector("app-header")).getShadowRoot();
shadow.findElement(By.cssSelector("button.menu")).click();     // CSS works inside; XPath doesn't

WebElement upload = driver.findElement(By.cssSelector("input[type=file]"));
upload.sendKeys(Path.of("files/report.pdf").toAbsolutePath().toString());   // must be an absolute path
```

On a remote Grid browser the file lives on another machine, so add
`((RemoteWebDriver) driver).setFileDetector(new LocalFileDetector());` and
Selenium uploads it for you.

**Try it:** upload a file on a practice upload page and assert the file name
is shown.

</div>

<div class="cheat-card">

#### 18. Common mistakes {#gotchas}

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

#### 19. Selenium Grid {#grid}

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

#### 20. Parallel runs with `ThreadLocal` {#parallel}

**In short:** every parallel test needs its own browser. A `ThreadLocal`
gives each thread its own driver.

```java
public abstract class BaseTest {
    private static final ThreadLocal<WebDriver> DRIVER = new ThreadLocal<>();

    @BeforeMethod
    public void start() { DRIVER.set(new ChromeDriver()); }    // one browser per test thread

    protected WebDriver driver() { return DRIVER.get(); }

    @AfterMethod(alwaysRun = true)
    public void stop() {
        DRIVER.get().quit();                                    // close this thread's browser
        DRIVER.remove();                                        // avoid leaks in reused threads
    }
}
```

```xml
<!-- testng.xml -->
<suite name="UI" parallel="methods" thread-count="4">
```

Parallel tests must not share data either: give each test its own user or
records.

**Try it:** run four tests with `thread-count="2"` and watch two browsers open
at a time.

</div>

<div class="cheat-card">

#### 21. Framework & CI notes {#ci}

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

</div>

<div class="cheat-card">

#### 22. Selenium vs Playwright {#vs-playwright}

**In short:** both drive real browsers. Selenium is the long-standing W3C
standard with the widest language and browser reach; Playwright adds
built-in waiting and a full test runner.

| | Selenium | Playwright |
|---|---|---|
| Languages | Java, Python, C#, JavaScript, Ruby | TypeScript/JS, Python, Java, .NET |
| Waiting | You write explicit waits | Waits automatically before every action |
| Browsers | Chrome, Firefox, Edge, Safari via their drivers | Chromium, Firefox, WebKit builds, plus Chrome and Edge |
| Scaling out | Selenium Grid | Workers and sharding in the runner |
| Test runner | Bring your own (JUnit, TestNG, pytest…) | Built in (fixtures, retries, traces, reports) |

Choose Selenium for an existing Java suite, real Safari, or a Grid you
already run. For a new web project, Playwright usually gets you to stable
tests faster. See the [Playwright cheat sheet](/cheatsheets/playwright).

**Try it:** list which row matters most for your team, and why.

</div>

<div class="cheat-card">

#### 23. Rules of thumb {#rules}

**In short:** a short checklist for a Selenium suite that stays green.

- Explicit waits only; implicit wait at zero; no `Thread.sleep()`.
- Locators in page objects: `id` or `data-testid` first, XPath last.
- One driver per test, always `quit()` it, `ThreadLocal` when parallel.
- Fixed window size and headless in CI; screenshot every failure.
- Set up data through the API, not by clicking through screens.
- Each test independent: it can run alone, in any order.

**Try it:** check one of your tests against each rule.

For WebDriver internals, Grid architecture, and interview questions, see the [complete guide](/docs/sdet-skills/selenium/selenium-guide).

</div>

</div>
