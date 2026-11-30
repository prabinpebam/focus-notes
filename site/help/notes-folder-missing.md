---
status: draft
section: fix-a-problem
updated: 2026-11-30
---
# My notes folder is missing or moved

What to do when Focus Notes can't find a project's folder, or notes went missing from it outside the app.

> **TL;DR.** If the folder moved, choose where it is now. If it's gone and the project is on GitHub, download your notes again. If notes were deleted outside Focus Notes, they're still on GitHub and backup pauses so they aren't removed there too.

**Applies to:** the desktop app on Windows.

## Which message do you see?

| You see | Go to |
| --- | --- |
| *Your notes folder is missing* · *Your notes drive isn't connected* | [The folder is missing](#missing) |
| *You're offline. Connect to the internet to download your notes.* · *You're offline. Connect to the internet and try again.* | [Offline](#offline) |
| *You're signed out of GitHub. Sign in again to download your notes.* · *This account can't reach these notes.* | [Signed out or no access](#access) |
| *That folder doesn't have notes in it.* | [Wrong folder chosen](#wrong-folder) |
| *Use a name without \ / : * ? " < > \|.* · *There's already a folder with this name.* | [Choose another name](#folder-name) |
| *… notes are missing from this folder* | [Notes were removed outside Focus Notes](#mass-delete) |
| *Not connected to your notes on GitHub* · *Downloading your notes* | [The folder isn't linked to GitHub](#auto-sync) |
| *“…” isn't in … any more. It may have been moved or deleted outside Focus Notes.* · *If that note was deleted* | [Your last note is gone](#missing-note) |
| *That didn't work. Try again.* | [Try again](#other) |

![Your notes folder is missing, for C:\Users\Public\Documents\Garden journal, garden-journal @maya-chen backed up yesterday, with Download your notes again, Choose other notes…, Find the folder… and Start with an empty folder.](media/help-problem-folder-missing-light.png "Each way back says what it does first.")

## The folder is missing {#missing}

The folder was moved, renamed, deleted, or is on a drive that isn't connected. The card offers:

- **Download your notes again:** downloads your notes from GitHub, as last backed up, into a new folder.
- **Choose other notes…:** choose which of your notes on GitHub to download.
- **Find the folder…:** moved or renamed it? Choose the folder, and Focus Notes uses it from now on.
- **Start with an empty folder:** a new, empty folder on this computer; nothing is backed up until you connect to GitHub.

If Focus Notes finds the folder somewhere else, it says **Found your notes folder**: choose **Use this folder**.

If the folder is on a USB drive or a network or cloud drive, connect it first, then try again.

## Offline {#offline}

Downloading needs a connection. Connect, then try again.

## Signed out or no access {#access}

Choose **Sign in to GitHub again** on the card, or [connect your GitHub account](../connect-github/#sign-in) again. If it says this account can't reach these notes, sign in with the account that owns them.

## Wrong folder chosen {#wrong-folder}

The folder you picked has no notes. Choose the folder your notes are in.

## Choose another name {#folder-name}

Folder names can't use `\ / : * ? " < > |`, and can't match a folder already there.

## Notes were removed outside Focus Notes {#mass-delete}

Many notes disappeared from the folder at once, outside the app: often a sync app or a cleanup tool. They're still on GitHub, and backup is paused so they aren't removed there too.

- **Restore them** brings them back from GitHub.
- **Remove them from GitHub too** confirms you meant to delete them.
- **Not now** keeps backup paused; nothing is removed.

## The folder isn't linked to GitHub {#auto-sync}

The folder has none of your notes, so Focus Notes started downloading them by itself. Wait until it's done.

## Your last note is gone {#missing-note}

The note you were editing was moved or deleted outside Focus Notes. Choose **Find it…** to search for it, or look in **Recently deleted**.

## Try again {#other}

Choose the action again. If it keeps failing, restart Focus Notes.

## Still stuck?

[Report a problem](../report-a-problem/). The report never includes your folder's path or notes.

## Related

- [Open a project, a recent file or a file on its own](../open-a-project-or-file/)
- [That folder already has other files](../folder-already-in-use/)
- [How saving and backing up work](../how-saving-works/)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20Notes%20folder%20missing)
