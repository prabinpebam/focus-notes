---
status: draft
section: fix-a-problem
updated: 2026-11-30
---
# Making or opening a project stopped

What to do when New project, Open, or downloading a project from GitHub stops part way.

> **TL;DR.** When setup stops, your choices and anything already made are kept, and nothing is deleted. The step that stopped says why. Fix that (often: reconnect, sign in again, or choose another name or place), then use the button it offers: **Change…** picks another place when nothing was made yet, **Retry** opens a project that was made but didn't open, and **Continue setup** carries on when GitHub setup stopped. **Back** returns to your choices.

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

![New project setup for Garden journal stopped at Check location, saying Project setup stopped. Your choices are kept; some setup may already exist. Check the folder or choose another location., with Change…, Back and Create project.](media/help-problem-setup-stopped-light.png "Your choices are kept; Change… picks another place.")

## Can't reach GitHub {#offline}

Check you're online and can open [github.com](https://github.com), then choose **Create project** again, or **Continue setup** if GitHub setup stopped. To start writing now, choose **Back** and make the project **On this computer only**; link it to GitHub later.

## GitHub asked to slow down {#rate-limited}

GitHub limits how many requests an account makes in a short time. Wait a minute, then choose **Create project** again, or **Continue setup**.

## Your sign-in doesn't allow it {#permission}

Your GitHub sign-in doesn't cover what this step needs (for example, a token made for only some repositories, or without workflows). Open **Settings → Account**, sign out, and [connect again](../connect-github/#sign-in) with the code, which allows everything Focus Notes needs. Then choose **Retry**.

## Choose another name or place {#name-or-place}

Change what the message points at: a name with at least one letter or number, a folder that doesn't exist yet, a place outside other projects, or a folder you can write to. Then continue.

## That name is already used on GitHub {#name-taken-on-github}

Your account already has a repository with that name that isn't this project's. Choose another project name, then continue. Focus Notes never writes into a repository that isn't yours to use.

## Git stopped a step {#git-step}

These are the same causes as a backup that stops: see [Git doesn't know your name](../couldnt-back-up/#identity), [the commit couldn't be signed](../couldnt-back-up/#signing), [a hook refused it](../couldnt-back-up/#hook), [changes on GitHub don't fit](../couldnt-back-up/#conflict) or [another program is changing it](../couldnt-back-up/#locked). Fix it, then choose **Retry**.

## Starter notes are missing {#starter-missing}

Part of Focus Notes' own files is missing. Run the [installer](../install-focus-notes/#install) again; your notes are kept. Then try again.

## Created but didn't open {#didnt-open}

The project exists. Choose **Retry**: it opens that project without making it again. Or find it in **Open…** (`Ctrl+Alt+O`).

## Setup stopped for another reason {#other}

Choose **Change…** to pick another place, or **Back** to change your choices, then **Create project** again. Anything already made is kept.

## Your last notes didn't reopen {#reopen}

Your notes aren't changed. Focus Notes opens your most recent note, or an empty one. Open the note you want from Files or **Open…**; next time it reopens that one.

## Something in Open didn't work {#open-failed}

Nothing was changed. Check that the folder or file still exists, that a file is Markdown or text, and that you're online for GitHub links, then try again.

## Still stuck?

[Report a problem](../report-a-problem/). The diagnostic report names the step that stopped, never your notes.

## Related

- [Start a project on this computer or on GitHub](../start-a-project/)
- [That folder already has other files](../folder-already-in-use/)
- [Open a project, a recent file or a file on its own](../open-a-project-or-file/)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20Project%20setup%20stopped)
