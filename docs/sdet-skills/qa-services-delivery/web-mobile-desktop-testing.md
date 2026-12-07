---
title: "Web, Mobile and Desktop Application Testing"
description: "How to deliver testing by platform — web (cross-browser, responsive), mobile (iOS, Android, device matrix, real devices vs emulators, app store readiness) and desktop (installers, OS differences, automation options)."
sidebar_position: 7
level: intermediate
tags: [qa, web-testing, mobile-testing, ios, android, desktop-testing, appium]
---

# Web, Mobile and Desktop Application Testing

QA companies sell "web testing", "mobile testing", "iOS testing", "Android
testing" and "desktop testing" as separate services. The testing *types* are
the same everywhere (functional, UI, regression, performance…). What changes
is the **platform risks**: where the product runs and what can go wrong there.

:::tip How to use this page

Read the platform your work touches most. Each section lists the risks,
a checklist, the test environment you need and the automation options.
Testing types are explained on the [manual and functional testing page](./manual-and-functional-testing.md).

:::

<LevelBadge level="intermediate" />

<KeyTakeaways title="After this page you can">

- List the platform-specific risks for web, mobile and desktop products
- Build a device/browser matrix from analytics data
- Decide between emulators, simulators, real devices and device clouds
- Prepare an app for App Store and Google Play review

</KeyTakeaways>

---

## Contents {#contents}

- [1. Web applications](#web)
- [2. Mobile applications](#mobile)
- [3. iOS specifics](#ios)
- [4. Android specifics](#android)
- [5. Mobile automation](#mobile-automation)
- [6. Desktop applications](#desktop)
- [7. What it takes to deliver platform testing](#what-it-takes)
- [Words you'll meet](#glossary)

---

## 1. Web applications {#web}

**In short:** web testing means the same features across many browsers,
screen sizes, network speeds and user settings.

### Web-specific checklist

| Area | Check |
|---|---|
| Browsers | Chrome, Safari, Edge, Firefox — from the [compatibility matrix](./manual-and-functional-testing.md#compatibility) |
| Responsive layout | 320 px phone → 768 px tablet → 1440 px+ desktop; portrait and landscape |
| Browser behaviour | Back/forward, refresh mid-flow, two tabs, bookmarks and deep links |
| Sessions | Timeout, logout in one tab, "remember me", cookies blocked |
| Network | Slow 3G throttling in DevTools, offline, request failures |
| Forms | Autofill, paste, validation messages, double-submit |
| SEO basics | Titles, meta descriptions, broken links, `robots.txt` |
| Performance | Core Web Vitals (Google's page-experience metrics: LCP, INP, CLS) in Lighthouse |
| Security | HTTPS everywhere, cookie flags, no secrets in page source |
| Accessibility | See the [accessibility page](./accessibility-testing.md) |

**Automation:** Playwright, Selenium, Cypress or WebdriverIO — see the
[framework page](./automation-framework-implementation.md). Run the smoke
tier on every browser in the matrix; run the rest on one.

**Try it:** open any site in Chrome DevTools, turn on device mode at 320 px
and "Slow 3G" throttling. Note three things that break or feel wrong.

---

## 2. Mobile applications {#mobile}

**In short:** mobile adds device fragmentation, OS versions, interruptions,
permissions, battery, networks and app store rules on top of normal testing.

### Kinds of mobile app

| Type | What it is | Testing impact |
|---|---|---|
| **Native** | Built for iOS (Swift) or Android (Kotlin) | Two codebases, two test suites |
| **Cross-platform** | React Native, Flutter — one codebase | One app, but platform bugs still differ |
| **Hybrid** | Web content inside a native shell (WebView) | Web *and* native issues |
| **Mobile web / PWA** | A website; PWA (Progressive Web App) can be installed and work offline | Browser testing on phones, plus offline behaviour |

### Mobile-specific checklist

| Area | Check |
|---|---|
| Install and update | Fresh install, update from the previous store version (data kept?), uninstall/reinstall |
| Interruptions | Incoming call, notification, switching apps, lock screen mid-flow |
| Permissions | Camera, location, notifications: allow, deny, "ask later", revoke in settings |
| Network | Wi-Fi ↔ mobile data switch, airplane mode, weak signal, captive portals |
| Device | Rotation, small and large screens, notches, foldables, dark mode, large font size |
| Resources | Battery drain, memory on low-end devices, storage full |
| Push notifications | Received, tapped (opens right screen), when app is killed |
| Deep links | Links from email/SMS open the right screen, logged in or not |
| Store readiness | See iOS and Android sections |

### Building the device matrix

1. Pull the client's analytics: device models, OS versions, screen sizes.
2. Cover the devices that make up most users, plus the **oldest supported OS**.
3. Include at least one low-end Android device — performance bugs live there.
4. Split the matrix: a few **real devices** in hand, the rest on a **device cloud**.

| Option | Good for | Limits |
|---|---|---|
| **Emulator** (Android) / **Simulator** (iOS) | Fast dev feedback, CI | Not real hardware: camera, sensors, performance differ |
| **Real devices in the office** | Daily manual testing, performance, hardware features | Cost, maintenance, limited range |
| **Device cloud** (BrowserStack, Sauce Labs, LambdaTest, AWS Device Farm, Firebase Test Lab) | Wide coverage, parallel automation | Cost per minute, network latency |

---

## 3. iOS specifics {#ios}

**In short:** fewer devices than Android, but strict App Store review,
TestFlight distribution and fast OS adoption.

- **Builds:** testers install through **TestFlight** (Apple's beta tool).
- **OS versions:** iOS users update quickly; many teams support the latest
  one or two major versions. Check the client's analytics.
- **Review rules:** App Store Review Guidelines — crashes, broken links,
  placeholder content, missing privacy details and incomplete sign-in flows
  are common rejection reasons.
- **Privacy:** App Privacy details and permission prompts must match what the app actually collects.
- **Native test tool:** XCUITest (Xcode) — fast, used by iOS developers.

---

## 4. Android specifics {#android}

**In short:** a huge range of devices, makers and OS versions, and
manufacturer changes to Android behaviour.

- **Fragmentation:** Samsung, Xiaomi, Pixel and others change Android —
  battery savers that kill background work are a classic source of bugs.
- **Builds:** internal testing tracks in Google Play Console, or APK/AAB files directly.
- **Back button / gestures:** system back must behave sensibly on every screen.
- **Play policies:** target API level requirements, data safety form, permissions policy.
- **Native test tool:** Espresso (Android Studio) — fast, used by Android developers.

---

## 5. Mobile automation {#mobile-automation}

**In short:** Appium drives iOS and Android apps with one API (and many
languages); native tools (XCUITest, Espresso) are faster but platform-only.

| Tool | Platforms | Language | Who uses it |
|---|---|---|---|
| **Appium** | iOS, Android (and more via drivers) | Java, Python, JS/TS, C#… | QA/SDET teams, cross-platform suites |
| **XCUITest** | iOS | Swift | iOS developers |
| **Espresso** | Android | Kotlin/Java | Android developers |
| **Detox** | React Native | JS/TS | React Native teams |
| **Maestro** | iOS, Android | YAML flows | Quick UI flows, low code |

An Appium session is described by **capabilities** — which platform, which
driver, which app:

```json title="capabilities/android.json"
{
  "platformName": "Android",
  "appium:automationName": "UiAutomator2",
  "appium:deviceName": "Pixel_8_API_35",
  "appium:app": "./apps/shop-release.apk",
  "appium:autoGrantPermissions": true
}
```

Mobile framework design follows the same
[three layers](./automation-framework-implementation.md#architecture) —
screen objects instead of page objects, and **accessibility ids** as
locators (ask developers to add them; they also help screen-reader users).
The capabilities above are shown for structure; they were not run for this
page because they need an emulator. Full set-up is in the
[Appium guide](/docs/sdet-skills/appium/appium-guide).

---

## 6. Desktop applications {#desktop}

**In short:** desktop testing adds installers, updates, OS differences,
file system and hardware access, and often offline work.

### Desktop-specific checklist

| Area | Check |
|---|---|
| Install | Installer on clean OS, without admin rights, custom paths, disk full |
| Update | Auto-update, update from several old versions, rollback |
| Uninstall | Removes files and registry entries; keeps or removes user data as promised |
| OS differences | Windows 10/11, macOS versions, Linux distros; Apple Silicon vs Intel |
| Display | High DPI (Windows scaling 150%), multiple monitors, dark mode |
| File system | Long paths, non-English characters, network drives, permissions |
| Integration | Printers, clipboard, drag-and-drop, file associations |
| Security | Code signing, antivirus false positives, macOS notarization |

### Desktop automation options

| App technology | Tools |
|---|---|
| Windows (WPF, WinForms, UWP) | FlaUI, pywinauto, WinAppDriver (Microsoft's; development has slowed) |
| Electron (VS Code-style apps) | Playwright's Electron support, WebdriverIO |
| macOS native | XCUITest for macOS, Appium Mac2 driver |
| Cross-platform, image-based | SikuliX, commercial tools (Ranorex, TestComplete) |

---

## 7. What it takes to deliver platform testing {#what-it-takes}

**In short:** platform testing needs a device/browser lab, platform
knowledge, and clear rules on what runs where.

| Need | Web | Mobile | Desktop |
|---|---|---|---|
| Lab | Browsers + cloud grid | Real devices + device cloud | VMs for each OS version |
| Knowledge | DevTools, HTTP, responsive CSS basics | Store rules, OS behaviour, mobile networking | Installers, OS internals, code signing |
| Automation | Playwright/Selenium | Appium / native tools | FlaUI, pywinauto, Playwright (Electron) |
| Extra deliverable | Browser matrix | Device matrix, store-readiness checklist | OS/version matrix, install/upgrade test plan |

**Next:** [Performance testing →](./performance-testing.md)

---

## Words you'll meet {#glossary}

| Word | Meaning |
|---|---|
| **Emulator / Simulator** | Software that imitates a phone on your computer (Android emulator, iOS simulator). |
| **Device cloud** | A service that rents real devices over the internet. |
| **Fragmentation** | The large number of device and OS combinations in use. |
| **TestFlight** | Apple's tool for giving beta iOS builds to testers. |
| **Capabilities** | Settings that tell Appium which device and app to start. |
| **Code signing** | A digital signature that proves who built an app and that it wasn't changed. |
| **Core Web Vitals** | Google's page-experience metrics: loading (LCP), responsiveness (INP), layout stability (CLS). |
