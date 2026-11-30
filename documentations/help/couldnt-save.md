# A note couldn't be saved

What to do when Focus Notes says it couldn't save your latest changes. What you typed stays on screen.

<p><span class="slate-badge slate-badge--warning">Draft</span> Not yet checked against the <a href="#plan/definition-of-done.md#help-article-definition-of-done">Help definition of done</a>: screenshots still to be captured, and steps still to be followed on the build.</p>

> [!NOTE]
> **TL;DR.** Don't close the note. Your text is still on screen and Focus Notes keeps trying. The usual cause is the note's folder: it was moved, it's read-only, or the drive is full or disconnected. Fix the folder, and the next save goes through.

**Applies to:** the desktop app on Windows.

## Which message do you see?

| You see | Go to |
| --- | --- |
| *Couldn't save your latest changes. Your text is still here.* · *Couldn't save* | [The note's file couldn't be written](#cant-write) |
| *Couldn't save this local note. Choose another folder or try again.* | [A local note couldn't be saved](#local-note) |
| *Couldn't change where this note lives. Try again.* | [The note couldn't move](#held) |
| *Couldn't save … as a new note: … The draft is still here.* · *Couldn't copy the text of …* · *Couldn't discard …* | [Recovered words](#recovered) |
| *Sync didn't finish* · *This folder is as it was, and the hidden copy was removed.* | [Sync didn't finish](#sync-didnt-finish) |

<figure class="slate-figure" data-scene="help-problem-save-failed">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="media/help-problem-save-failed-dark.png">
    <img src="media/help-problem-save-failed-light.png" alt="A journal note with the notification Couldn't save your latest changes. Your text is still here.">
  </picture>
  <figcaption>Your words stay on screen while it can't save.</figcaption>
</figure>

<h2 id="cant-write">The note's file couldn't be written</h2>

1. Keep the note open. Don't close Focus Notes.
2. Check the drive: is it full, unplugged, or a network or cloud folder that went offline?
3. Check that the folder still exists and isn't read-only (in File Explorer, right-click the folder, **Properties**).
4. Type a character: Focus Notes tries again on every change.

If you can't fix the folder, select all the text (<kbd>Ctrl</kbd>+<kbd>A</kbd>), copy it, and paste it into a new note in another project.

<h2 id="local-note">A local note couldn't be saved</h2>

Local notes live in a folder on this computer. Choose another folder for it when asked, or free space on the drive, then try again.

<h2 id="held">The note couldn't move</h2>

Making a note public or private moves its file. If that fails, the note stays where it was. Try again; if it keeps failing, see [A note or folder couldn't be moved, renamed or opened](file-action-failed.md).

<h2 id="recovered">Recovered words</h2>

After a crash, Focus Notes offers the words it kept. If saving them as a note fails, the draft stays in **Recovered**. Copy its text by hand, or try again after fixing the folder.

<h2 id="sync-didnt-finish">Sync didn't finish</h2>

A download or sync of this folder stopped part way. The folder is left as it was, so nothing of yours changed. Try again when you're online.

## Still stuck?

[Report a problem](report-a-problem.md). The report never includes your notes or their names.

## Related

- [How saving and backing up work](how-saving-works.md)
- [Couldn't back up to GitHub](couldnt-back-up.md)
- [A note or folder couldn't be moved, renamed or opened](file-action-failed.md)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20Couldn't%20save)
