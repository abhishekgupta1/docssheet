---
title: "Appium Cheat Sheet"
description: "A beginner-to-advanced reference for Appium — capabilities, Android vs iOS drivers, locators, devices, contexts, gestures, flakiness pitfalls, and CI."
level: intermediate
tags: [appium, sdet, mobile, cheat-sheet]
hide_table_of_contents: true
image: /img/social/appium.png
---

# Appium cheatsheet

Learn Appium step by step, from describing your device to running mobile tests
in CI. Each section has three parts:

- **In short** — the idea in one sentence.
- **Example** — code with a comment on what each line does.
- **Try it** — a tiny exercise to check you understood.

Want the longer story behind a topic? The [complete guide](/docs/sdet-skills/appium/appium-guide)
walks through it in more depth, including architecture, driver internals, and interview Q&A.

<a class="topic-crosslink" href="/docs/sdet-skills/appium/appium-guide">📖 Full guide: Appium →</a>

<LevelBadge level="intermediate" />

:::tip How to use this page
The locator and gesture examples use Python. Go through **Part 1** in order.
Move to **Part 2** once you can start a session and find an element, and to
**Part 3** when you are setting up CI. Type the examples yourself instead of
copying them.

:::

## Contents {#contents}

**[Part 1 — Beginner](#part-1)**:
[What Appium is](#what-is-appium) ·
[Desired capabilities](#capabilities) ·
[Android vs iOS drivers](#drivers) ·
[Locator strategies](#locators)

**[Part 2 — Core](#part-2)**:
[Real device vs emulator vs cloud farm](#devices) ·
[Native, hybrid, web contexts](#contexts) ·
[Gestures](#gestures) ·
[Common mistakes](#gotchas)

**[Part 3 — Advanced](#part-3)**:
[Framework & CI notes](#ci)

## Part 1 — Beginner {#part-1}

<div class="cheat-sheet cheat-sheet--sdet cheat-sheet--stack">

<div class="cheat-card">

#### 1. What Appium is {#what-is-appium}

**In short:** Appium lets your test code drive a mobile app on a device or
emulator.

Your test does not talk to the device directly. It goes through the Appium
server and a platform driver:

```text
Your test (client)  →  Appium server  →  Platform driver  →  Device
                                          (UiAutomator2,
                                           XCUITest)
```

Appium only drives the app. It does not assert anything, so pair it with a
test framework (see [Framework & CI notes](#ci)).

**Try it:** name the four parts between your test and the app. (Answer: client,
Appium server, platform driver, device.)

</div>

<div class="cheat-card">

#### 2. Desired capabilities {#capabilities}

**In short:** capabilities are a set of settings that tell Appium which device,
platform, and app to start.

```json
{
  "platformName": "Android",
  "appium:automationName": "UiAutomator2",
  "appium:deviceName": "Pixel_7",
  "appium:app": "/path/to/app.apk"
}
```

- `platformName` is the operating system to automate.
- `appium:automationName` is the driver to use.
- `appium:deviceName` is the device or emulator to run on.
- `appium:app` is the path to the app file to install.

**Try it:** write the capabilities for your own emulator, changing only
`deviceName` and the `app` path.

</div>

<div class="cheat-card">

#### 3. Android vs iOS drivers {#drivers}

**In short:** Android and iOS each use a different driver, so some settings
differ per platform.

| | Android | iOS |
|---|---|---|
| Driver | UiAutomator2 | XCUITest |
| Locator id | resource-id | accessibility id |
| Tooling | Android SDK | Xcode |

**Try it:** for each platform, name the tool you need installed.

</div>

<div class="cheat-card">

#### 4. Locator strategies {#locators}

**In short:** a locator tells Appium which element on the screen you mean.

```python
driver.find_element(AppiumBy.ACCESSIBILITY_ID, "Login")             # by accessibility id
driver.find_element(AppiumBy.ANDROID_UIAUTOMATOR,                   # Android only: a UiSelector query
  'new UiSelector().text("Login")')
driver.find_element(AppiumBy.IOS_CLASS_CHAIN,                       # iOS only: a class chain query
  '**/XCUIElementTypeButton[`label == "Login"`]')
```

Prefer accessibility id. It is the most stable and works on both platforms.

**Try it:** find a button by accessibility id, then find the same button with
the platform-specific strategy.

</div>

</div>

## Part 2 — Core {#part-2}

<div class="cheat-sheet cheat-sheet--sdet cheat-sheet--stack">

<div class="cheat-card">

#### 5. Real device vs emulator vs cloud farm {#devices}

**In short:** pick where your tests run based on speed, realism, and cost.

- Emulator/simulator: fast, free, good for CI smoke tests.
- Real device: catches OS and hardware quirks emulators miss.
- Cloud farm (BrowserStack, Sauce Labs): a real-device matrix at scale, with no lab to maintain.

**Try it:** decide which of the three you would use for a quick smoke test on
every commit.

</div>

<div class="cheat-card">

#### 6. Native, hybrid, web contexts {#contexts}

**In short:** a hybrid app has a native part and a webview part, and you must
switch context to drive each one.

```python
driver.contexts                        # lists contexts: ['NATIVE_APP', 'WEBVIEW_1']
driver.switch_to.context('WEBVIEW_1')  # now driving a webview via CSS/XPath
driver.switch_to.context('NATIVE_APP') # back to the native app
```

**Try it:** print `driver.contexts` in a hybrid app and switch to the webview.

</div>

<div class="cheat-card">

#### 7. Gestures {#gestures}

**In short:** use touch actions for swipes and other gestures a plain click
can't do.

```python
# press at a point, move to another point, release, then run the chain
TouchAction(driver).press(x=100, y=800).move_to(x=100, y=200).release().perform()
# or the W3C Actions API for swipe/pinch/multi-touch
```

**Try it:** swipe up on a list screen using the example above.

</div>

<div class="cheat-card">

#### 8. Common mistakes {#gotchas}

**In short:** most flaky Appium tests come from the same few causes.

| Mistake | Fix |
|---|---|
| Fixed sleeps instead of explicit waits for app-ready state | Wait explicitly for the app to be ready |
| Not resetting app state between tests | Use the `noReset`/`fullReset` capability |
| Hardcoded coordinates for gestures | Use element-relative gestures |
| Ignoring platform differences in the same test | Android and iOS require different locators, so handle each one |

**Try it:** check one of your tests for a fixed sleep and replace it with an
explicit wait.

</div>

</div>

## Part 3 — Advanced {#part-3}

<div class="cheat-sheet cheat-sheet--sdet cheat-sheet--stack">

<div class="cheat-card">

#### 9. Framework & CI notes {#ci}

**In short:** CI needs both an Appium server and a device source, and a real
assertion library on top.

- Appium server + emulator/device farm are both needed in CI. Device farms remove the local-lab bottleneck.
- Pair with a real assertion library (JUnit/TestNG/pytest). Appium only drives the app.
- Parallelize across multiple emulators/devices for suite speed.

**Try it:** list what your CI job needs to start before the first test runs.

</div>

</div>
