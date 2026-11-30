# Git isn't installed or is too old

What to do when Focus Notes says it can't find or start Git, the tool that keeps each version of your notes.

<p><span class="slate-badge slate-badge--warning">Draft</span> Not yet checked against the <a href="#plan/definition-of-done.md#help-article-definition-of-done">Help definition of done</a>: screenshots still to be captured, and steps still to be followed on the build.</p>

> [!NOTE]
> **TL;DR.** Focus Notes on Windows brings its own Git, so this is rare. If **Focus Notes can't start Git**, repair Focus Notes in **Windows Settings → Apps → Installed apps**. If Git is **too old** or **isn't installed**, install it with `winget install --id Git.Git -e`, then choose **Check for the helper app again**.

**Applies to:** the desktop app on Windows.

## Which message do you see?

| You see | Go to |
| --- | --- |
| *Focus Notes can't start Git* · *The Git that comes with Focus Notes didn't start.* | [Git that comes with Focus Notes didn't start](#bundled-broken) |
| *Git isn't installed.* · *Git not found* · *Install the helper app* | [Git isn't installed](#not-installed) |
| *Git {version} is too old: 2.31 or newer is needed.* · *Update the helper app* | [Git is too old](#too-old) |
| *Not on GitHub, and no history kept yet.* | [No history kept yet](#no-history) |

<figure class="slate-figure" data-scene="help-problem-git-missing">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="media/help-problem-git-missing-dark.png">
    <img src="media/help-problem-git-missing-light.png" alt="The Focus Notes can't start Git screen, saying the Git that comes with Focus Notes didn't start, with the repair step and Check for the helper app again.">
  </picture>
  <figcaption>The screen names what's wrong and the fix.</figcaption>
</figure>

<h2 id="bundled-broken">Git that comes with Focus Notes didn't start</h2>

Focus Notes installs its own copy of Git. If it won't start, part of the app's files is missing or blocked.

1. Open **Windows Settings → Apps → Installed apps**.
2. Find **Focus Notes**, choose **⋯**, then **Modify** or **Repair** if Windows offers it. Otherwise run the [installer](install-focus-notes.md) again; your notes are kept.
3. Go back to Focus Notes and choose **Check for the helper app again**.

If security software quarantined a file, allow Focus Notes in it, then check again.

<h2 id="not-installed">Git isn't installed</h2>

1. Open **Terminal** or **PowerShell**.
2. Run `winget install --id Git.Git -e`. Or download Git for Windows from [git-scm.com](https://git-scm.com/download/win) and install it with its suggested choices.
3. Go back to Focus Notes and choose **Check for the helper app again**.

<h2 id="too-old">Git is too old</h2>

Focus Notes needs Git 2.31 or newer.

1. Run `winget upgrade --id Git.Git -e`, or install the newest Git for Windows over the old one.
2. Choose **Check for the helper app again**.

<h2 id="no-history">No history kept yet</h2>

*Not on GitHub, and no history kept yet* means this project's folder isn't kept with Git yet, so it has no earlier versions. Your notes are saved. Fix Git with the steps above; history starts from your next change.

## Still stuck?

[Report a problem](report-a-problem.md) from **Settings → About**. The diagnostic report says which Git Focus Notes found, never your notes.

## Related

- [Install Focus Notes on Windows](install-focus-notes.md)
- [Connect your GitHub account](connect-github.md)
- [How saving and backing up work](how-saving-works.md)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20Git%20missing)
