---
status: draft
section: save-and-back-up
updated: 2026-11-30
---
# How saving and backing up work

Focus Notes saves every note on your computer as you write. In a project on GitHub, it also backs your notes up there, and the status says where they are.

> **TL;DR.** You never need to save. Every change is saved on this computer within a second. In a project on GitHub, your changes are also backed up to your private repository when you stop typing for a minute, switch or close a note, quit, or press `Ctrl+S`. The status in the corner says **Backed up**, **Backing up…**, **Saved here · not backed up yet** or **Offline · will back up when you're back**.

**Applies to:** the desktop app on Windows.

## Saving on this computer

Every change is saved to the note's file on this computer within a second, in every project, in Local notes and in a file opened on its own. There's no Save button and nothing to remember. If Focus Notes or Windows stops suddenly, your words are kept and come back when you open Focus Notes again.

Each saved version is also recorded in the project's history (with Git, the tool that keeps each version), so you can [go back to an earlier one](#history).

## What the status says {#status}

In a project on GitHub, the status in the corner of the window tells you where your work is.

| Status | Means |
| --- | --- |
| **Backed up** or **Backed up at** a time | Everything is on GitHub. |
| **Backing up…** | Your changes are on their way. |
| **Saved here · not backed up yet** | Your notes are saved here, and some changes aren't on GitHub yet. Just after Focus Notes starts, it says this until it has checked GitHub, so it never says *Backed up* before it knows. |
| **Offline · will back up when you're back** | You're offline. Keep writing; it backs up when you reconnect. |
| **Couldn't back up · Try again** | Something stopped the backup. Your notes are safe here. |

A change to a note's line endings only (for example after another editor opened it) doesn't count as waiting.

![The Backup card: Backed up; No changes waiting for backup; and the Backup to GitHub button, with the Notebook project pill below.](media/help-status-backed-up-light.png "Backed up: nothing is waiting.")

## See the backup details {#details}

Choose the status in the corner to open the **Backup** card. It shows the status, the **Last backup** time (or *No backup recorded in this session*) and how many changes are waiting. **Backup to GitHub** backs up now instead of waiting. `Ctrl+S` (**Save**) and **Save to cloud** in **Actions** do the same.

![The Backup card: Saved here, not backed up yet; No backup recorded in this session; 3 changes waiting for backup; and the Backup to GitHub button.](media/help-status-waiting-light.png "The Backup card counts what's waiting.")

## Projects on this computer only {#on-this-computer-only}

A project kept on this computer only is saved and has its history, but it isn't backed up anywhere else. The Backup card says **Link a project to GitHub to back up your notes**. To link it, open **Settings → Project**.

## Earlier versions {#history}

Every project kept with Git keeps each version of each note. To see one, type *history* in **Actions** and choose **Note history**; choose a version, then **Restore this version** to bring it back. **Undo restoring a version** puts it back as it was.

![Note history for the note Friday: 6 saved versions, newest first, with the version from November 24 shown, and Restore this version and Back to current.](media/help-history-compare-light.png "Each saved version, newest first.")

## If something goes wrong

- **Couldn't back up · Try again:** choose it to try again. If it keeps stopping, see *Couldn't back up to GitHub* in [Fix a problem](../fix-a-problem/).
- **Not backed up · sign in to GitHub:** your GitHub sign-in stopped working. [Connect your GitHub account](../connect-github/) again.
- **A note changed in two places:** Focus Notes asks which version to keep and never loses either.

## Related

- [Connect your GitHub account](../connect-github/)
- [Start a project on this computer or on GitHub](../start-a-project/)
- [Open a project, a recent file or a file on its own](../open-a-project-or-file/)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20How%20saving%20works)
