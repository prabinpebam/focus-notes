# Couldn't back up to GitHub

What to do when the status says **Couldn't back up** or **Couldn't sync**. Your notes are always saved on this computer first.

<p><span class="slate-badge slate-badge--warning">Draft</span> Not yet checked against the <a href="#plan/definition-of-done.md#help-article-definition-of-done">Help definition of done</a>: screenshots still to be captured, and steps still to be followed on the build.</p>

> [!NOTE]
> **TL;DR.** Nothing is lost: a failed backup leaves your notes saved here, and it tries again by itself. Choose the status in the corner to see why. The usual causes are being offline, a GitHub sign-in that stopped working, or changes on GitHub that don't fit with yours.

**Applies to:** the desktop app on Windows, in a project on GitHub.

## Which message do you see?

| You see | Go to |
| --- | --- |
| *Couldn't sync: you're offline.* · *Offline · will back up when you're back* | [You're offline](#offline) |
| *Couldn't sync: GitHub didn't accept your sign-in.* | [Signed out](#signed-out) |
| *Couldn't sync: GitHub has changes that don't fit with yours. Both versions are kept.* | [Changes on GitHub don't fit](#conflict) |
| *Couldn't sync: another program is changing this project.* | [Another program is changing it](#locked) |
| *Couldn't save to Git: it doesn't know your name and email yet.* | [Git doesn't know your name](#identity) |
| *Couldn't save to Git: the commit couldn't be signed.* | [The commit couldn't be signed](#signing) |
| *Couldn't save to Git: one of the repository's hooks refused the commit.* | [A hook refused it](#hook) |
| *This is a template repository. Your notes weren't saved to it.* | [It's a template repository](#template) |
| *Focus Notes can't tell which repository this project saves to, so your notes weren't sent.* | [The repository can't be read](#unreadable-remote) |
| *Couldn't sync. Your changes are safe on this computer.* · *Couldn't back up · Try again* · *Not synced yet* · *Couldn't save this change. What you typed is still here.* · *Couldn't save this choice. Try again or revert.* | [Something else stopped it](#other) |

<figure class="slate-figure" data-scene="help-problem-backup-auth">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="media/help-problem-backup-auth-dark.png">
    <img src="media/help-problem-backup-auth-light.png" alt="The Backup card open from the status, saying Couldn't sync: GitHub didn't accept your sign-in, with 3 changes waiting for backup.">
  </picture>
  <figcaption>The Backup card says why and how much is waiting.</figcaption>
</figure>

<h2 id="offline">You're offline</h2>

Keep writing. Focus Notes backs up when you're back online, without you doing anything. See [Keep writing offline](how-saving-works.md#status).

<h2 id="signed-out">Signed out</h2>

GitHub stopped accepting the sign-in on this computer. Open **Settings → Account** and connect again; see [Your sign-in stopped working](cant-sign-in.md#signed-out).

<h2 id="conflict">Changes on GitHub don't fit</h2>

The same note changed here and on GitHub (from another computer, for example). Both versions are kept. Focus Notes opens the note side by side; choose which to keep, or keep both. Nothing is backed up over the other version.

<h2 id="locked">Another program is changing it</h2>

Another app (another Git tool, a sync app, or a second Focus Notes window doing a big change) is using the project's history. Wait a minute; it tries again. If it keeps happening, close the other app.

<h2 id="identity">Git doesn't know your name</h2>

Git records a name and email with every version. Set them once:

1. Open **Terminal** or **PowerShell**.
2. Run `git config --global user.name "Your Name"`.
3. Run `git config --global user.email "you@example.com"`. Your GitHub *noreply* address works and keeps your email private.

Then choose **Couldn't back up · Try again**.

<h2 id="signing">The commit couldn't be signed</h2>

Your Git settings ask to sign every version with a key that isn't available. Unlock or connect the signing key, or turn signing off for this project with `git config commit.gpgsign false` in its folder. Then try again.

<h2 id="hook">A hook refused it</h2>

The repository has a hook (a script Git runs before saving) that rejected the change. Hooks come from you or another tool, not from Focus Notes. Fix or remove the hook in the project's `.git/hooks` folder, then try again.

<h2 id="template">It's a template repository</h2>

This project points at a template, not your own notes. Your notes stay here. Link the project to your own repository in **Settings → Project**.

<h2 id="unreadable-remote">The repository can't be read</h2>

The project's link to GitHub is missing or damaged. Your notes are safe here. Open **Settings → Project** and check its GitHub repository.

<h2 id="other">Something else stopped it</h2>

Choose the status in the corner, then **Backup to GitHub** to try again. If it keeps failing, restart Focus Notes; nothing waiting is lost.

## Still stuck?

[Report a problem](report-a-problem.md). The diagnostic report includes the last backup error, never your notes.

## Related

- [How saving and backing up work](how-saving-works.md)
- [Can't sign in to GitHub, or the code doesn't appear](cant-sign-in.md)
- [A note couldn't be saved](couldnt-save.md)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20Couldn't%20back%20up)
