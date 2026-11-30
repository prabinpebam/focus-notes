---
status: draft
section: fix-a-problem
updated: 2026-11-30
---
# Git isn't installed or is too old

What to do when Focus Notes says it can't find or start Git, the tool that keeps each version of your notes.

> **TL;DR.** Focus Notes on Windows brings its own Git, so this is rare. If **Focus Notes can't start Git**, repair Focus Notes in **Windows Settings → Apps → Installed apps**. If Git is **too old** or **isn't installed**, install it with `winget install --id Git.Git -e`, then choose **Check for the helper app again**.

**Applies to:** the desktop app on Windows.

## Which message do you see?

| You see | Go to |
| --- | --- |
| *Focus Notes can't start Git* · *The Git that comes with Focus Notes didn't start.* | [Git that comes with Focus Notes didn't start](#bundled-broken) |
| *Git isn't installed.* · *Git not found* · *Install the helper app* | [Git isn't installed](#not-installed) |
| *Git {version} is too old: 2.31 or newer is needed.* · *Update the helper app* | [Git is too old](#too-old) |
| *Not on GitHub, and no history kept yet.* | [No history kept yet](#no-history) |

![The Focus Notes can't start Git screen, saying the Git that comes with Focus Notes didn't start, with the repair step and Check for the helper app again.](media/help-problem-git-missing-light.png "The screen names what's wrong and the fix.")

## Git that comes with Focus Notes didn't start {#bundled-broken}

Focus Notes installs its own copy of Git. If it won't start, part of the app's files is missing or blocked.

1. Open **Windows Settings → Apps → Installed apps**.
2. Find **Focus Notes**, choose **⋯**, then **Modify** or **Repair** if Windows offers it. Otherwise run the [installer](../install-focus-notes/) again; your notes are kept.
3. Go back to Focus Notes and choose **Check for the helper app again**.

If security software quarantined a file, allow Focus Notes in it, then check again.

## Git isn't installed {#not-installed}

1. Open **Terminal** or **PowerShell**.
2. Run `winget install --id Git.Git -e`. Or download Git for Windows from its website, `git-scm.com`, and install it with its suggested choices.
3. Go back to Focus Notes and choose **Check for the helper app again**.

## Git is too old {#too-old}

Focus Notes needs Git 2.31 or newer.

1. Run `winget upgrade --id Git.Git -e`, or install the newest Git for Windows over the old one.
2. Choose **Check for the helper app again**.

## No history kept yet {#no-history}

*Not on GitHub, and no history kept yet* means this project's folder isn't kept with Git yet, so it has no earlier versions. Your notes are saved. Fix Git with the steps above; history starts from your next change.

## Still stuck?

[Report a problem](../report-a-problem/) from **Settings → About**. The diagnostic report says which Git Focus Notes found, never your notes.

## Related

- [Install Focus Notes on Windows](../install-focus-notes/)
- [Connect your GitHub account](../connect-github/)
- [How saving and backing up work](../how-saving-works/)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20Git%20missing)
