---
status: draft
section: fix-a-problem
updated: 2026-11-30
---
# Couldn't back up to GitHub

What to do when the status says **Couldn't back up** or **Couldn't sync**. Your notes are always saved on this computer first.

> **TL;DR.** Nothing is lost: a failed backup leaves your notes saved here, and it tries again by itself. Choose the status in the corner to see why. The usual causes are being offline, a GitHub sign-in that stopped working, or changes on GitHub that don't fit with yours.

**Applies to:** the desktop app on Windows, in a project on GitHub.

## Which message do you see?

| You see | Go to |
| --- | --- |
| *Couldn't sync: you're offline.* · *Offline · will back up when you're back* | [You're offline](#offline) |
| *Couldn't sync: GitHub didn't accept your sign-in.* · *Not backed up · sign in to GitHub* | [Signed out](#signed-out) |
| *Couldn't sync: GitHub has changes that don't fit with yours. Both versions are kept.* | [Changes on GitHub don't fit](#conflict) |
| *Couldn't sync: another program is changing this project.* | [Another program is changing it](#locked) |
| *Couldn't save to Git: it doesn't know your name and email yet.* | [Git doesn't know your name](#identity) |
| *Couldn't save to Git: the commit couldn't be signed.* | [The commit couldn't be signed](#signing) |
| *Couldn't save to Git: one of the repository's hooks refused the commit.* | [A hook refused it](#hook) |
| *This is a template repository. Your notes weren't saved to it.* | [It's a template repository](#template) |
| *Focus Notes can't tell which repository this project saves to, so your notes weren't sent.* | [The repository can't be read](#unreadable-remote) |
| *Couldn't sync. Your changes are safe on this computer.* · *Couldn't back up · Try again* · *Not synced yet* · *Couldn't save this change. What you typed is still here.* · *Couldn't save this choice. Try again or revert.* | [Something else stopped it](#other) |


## You're offline {#offline}

Keep writing. Focus Notes backs up when you're back online, without you doing anything.

![The notification Couldn't sync: you're offline. Your changes are safe on this computer and will sync later., with Retry.](media/help-problem-offline-light.png "Offline: your changes wait on this computer.") See [Keep writing offline](../how-saving-works/#status).

## Signed out {#signed-out}

GitHub stopped accepting the sign-in on this computer. Your notes stay saved here. First a notification says *Couldn't sync: GitHub didn't accept your sign-in.* with **Retry**. Choose **Sign in again** on the card, or open **Settings → Account** and connect again; see [Your sign-in stopped working](../cant-sign-in/#signed-out).

![The backup card open from the status, saying Not backed up · sign in to GitHub. GitHub isn't accepting the sign-in on this computer. Your notes are saved here., with Not now and Sign in again.](media/help-problem-backup-auth-light.png "Sign in again, and the waiting changes back up.")

## Changes on GitHub don't fit {#conflict}

The same note changed here and on GitHub (from another computer, for example). Both versions are kept. Focus Notes opens the note side by side; choose which to keep, or keep both. Nothing is backed up over the other version.

## Another program is changing it {#locked}

Another app (another Git tool, a sync app, or a second Focus Notes window doing a big change) is using the project's history. Wait a minute; it tries again, or choose **Retry**. If it keeps happening, close the other app.

![The Reading list note with the notification Couldn't sync: another program is changing this project., and Retry.](media/help-problem-backup-locked-light.png "Another program is using the project's history.")

## Git doesn't know your name {#identity}

Git records a name and email with every version. Set them once:

1. Open **Terminal** or **PowerShell**.
2. Run `git config --global user.name "Your Name"`.
3. Run `git config --global user.email "you@example.com"`. Your GitHub *noreply* address works and keeps your email private.

Then choose **Couldn't back up · Try again**.

## The commit couldn't be signed {#signing}

Your Git settings ask to sign every version with a key that isn't available. Unlock or connect the signing key, or turn signing off for this project with `git config commit.gpgsign false` in its folder. Then try again.

## A hook refused it {#hook}

The repository has a hook (a script Git runs before saving) that rejected the change. Hooks come from you or another tool, not from Focus Notes. Fix or remove the hook in the project's `.git/hooks` folder, then try again.

## It's a template repository {#template}

This project points at a template, not your own notes. Your notes stay here. Link the project to your own repository in **Settings → Project**.

## The repository can't be read {#unreadable-remote}

The project's link to GitHub is missing or damaged. Your notes are safe here. Open **Settings → Project** and check its GitHub repository.

## Something else stopped it {#other}

Choose the status in the corner, then **Backup to GitHub** to try again. If it keeps failing, restart Focus Notes; nothing waiting is lost.

## Still stuck?

[Report a problem](../report-a-problem/). The diagnostic report includes the last backup error, never your notes.

## Related

- [How saving and backing up work](../how-saving-works/)
- [Can't sign in to GitHub, or the code doesn't appear](../cant-sign-in/)
- [A note couldn't be saved](../couldnt-save/)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20Couldn't%20back%20up)
