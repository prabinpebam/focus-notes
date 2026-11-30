# Making or opening a project stopped

What to do when New project, Open, or downloading a project from GitHub stops part way.

<p><span class="slate-badge slate-badge--warning">Draft</span> Not yet checked against the <a href="#plan/definition-of-done.md#help-article-definition-of-done">Help definition of done</a>: screenshots still to be captured, and steps still to be followed on the build.</p>

> [!NOTE]
> **TL;DR.** When setup stops, your choices and anything already made are kept, and nothing is deleted. The step that stopped says why. Fix that (often: reconnect, sign in again, or choose another name or place), then choose **Retry**. It carries on from that step.

**Applies to:** the desktop app on Windows.

## Which message do you see?

| You see | Go to |
| --- | --- |
| *Can't reach GitHub.* · *…couldn't be listed. Check your connection…* · *…couldn't be downloaded. Check your connection…* | [Can't reach GitHub](#offline) |
| *GitHub asked to slow down. Wait a minute, then retry.* | [GitHub asked to slow down](#rate-limited) |
| *Your sign-in doesn't allow this.* · *Your sign-in can't add workflows.* · *Couldn't open this project. Check your GitHub access, then try again.* · *GitHub didn't let this account open those notes.* | [Your sign-in doesn't allow it](#permission) |
| *Use at least one letter or number in the name.* · *“…” already exists.* · *This place is already inside a project.* · *Focus Notes can't write to “…”.* · *Use two different names…* | [Choose another name or place](#name-or-place) |
| *That's a template repository, not your notes.* · *A repository with that name already exists and isn't a Focus Notes project.* · *A public repository has that name.* | [That name is already used on GitHub](#name-taken-on-github) |
| *Git doesn't know your name and email yet.* · *The commit couldn't be signed.* · *One of the repository's hooks refused the commit.* · *GitHub has changes that don't fit with these.* · *Another program is changing this project.* | [Git stopped a step](#git-step) |
| *This copy of Focus Notes is missing its starter notes.* | [Starter notes are missing](#starter-missing) |
| *The project was created but couldn't open.* | [Created but didn't open](#didnt-open) |
| *Project setup stopped. Your choices are kept…* · *GitHub couldn't find something this step needs.* · *That didn't work. Retry, or check GitHub.* · *An earlier step needs to finish first.* · *Creating your notes couldn't start.* | [Setup stopped for another reason](#other) |
| *Couldn't reopen your last note.* · *Couldn't reopen the notes you had open.* · *Could not remember this note for next launch.* · *Couldn't read …'s recent notes.* | [Your last notes didn't reopen](#reopen) |
| *The file couldn't be opened.* · *The folder couldn't be shown.* · *GitHub couldn't be opened.* · *Your projects couldn't be listed.* · *The pin couldn't be changed.* | [Something in Open didn't work](#open-failed) |

<figure class="slate-figure" data-scene="help-problem-setup-stopped">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="media/help-problem-setup-stopped-dark.png">
    <img src="media/help-problem-setup-stopped-light.png" alt="New project setup with two steps ticked and the third stopped, saying Can't reach GitHub. Check your connection, then retry, with Retry and Back.">
  </picture>
  <figcaption>The stopped step says why; Retry carries on from it.</figcaption>
</figure>

<h2 id="offline">Can't reach GitHub</h2>

Check you're online and can open [github.com](https://github.com), then choose **Retry**. To start writing now, choose **Back** and make the project **On this computer only**; link it to GitHub later.

<h2 id="rate-limited">GitHub asked to slow down</h2>

GitHub limits how many requests an account makes in a short time. Wait a minute, then choose **Retry**.

<h2 id="permission">Your sign-in doesn't allow it</h2>

Your GitHub sign-in doesn't cover what this step needs (for example, a token made for only some repositories, or without workflows). Open **Settings → Account**, sign out, and [connect again](connect-github.md#sign-in) with the code, which allows everything Focus Notes needs. Then choose **Retry**.

<h2 id="name-or-place">Choose another name or place</h2>

Change what the message points at: a name with at least one letter or number, a folder that doesn't exist yet, a place outside other projects, or a folder you can write to. Then continue.

<h2 id="name-taken-on-github">That name is already used on GitHub</h2>

Your account already has a repository with that name that isn't this project's. Choose another project name, then continue. Focus Notes never writes into a repository that isn't yours to use.

<h2 id="git-step">Git stopped a step</h2>

These are the same causes as a backup that stops: see [Git doesn't know your name](couldnt-back-up.md#identity), [the commit couldn't be signed](couldnt-back-up.md#signing), [a hook refused it](couldnt-back-up.md#hook), [changes on GitHub don't fit](couldnt-back-up.md#conflict) or [another program is changing it](couldnt-back-up.md#locked). Fix it, then choose **Retry**.

<h2 id="starter-missing">Starter notes are missing</h2>

Part of Focus Notes' own files is missing. Run the [installer](install-focus-notes.md#install) again; your notes are kept. Then try again.

<h2 id="didnt-open">Created but didn't open</h2>

The project exists. Choose **Retry**: it opens that project without making it again. Or find it in **Open…** (<kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>O</kbd>).

<h2 id="other">Setup stopped for another reason</h2>

Choose **Retry**. If it stops again, check the project's folder and its repository on GitHub, or choose another location. Anything already made is kept.

<h2 id="reopen">Your last notes didn't reopen</h2>

Your notes aren't changed. Focus Notes opens your most recent note, or an empty one. Open the note you want from Files or **Open…**; next time it reopens that one.

<h2 id="open-failed">Something in Open didn't work</h2>

Nothing was changed. Check that the folder or file still exists, that a file is Markdown or text, and that you're online for GitHub links, then try again.

## Still stuck?

[Report a problem](report-a-problem.md). The diagnostic report names the step that stopped, never your notes.

## Related

- [Start a project on this computer or on GitHub](start-a-project.md)
- [That folder already has other files](folder-already-in-use.md)
- [Open a project, a recent file or a file on its own](open-a-project-or-file.md)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20Project%20setup%20stopped)
