# Deleting a project stopped

What to do when **Delete project** can't finish on GitHub or on this computer.

<p><span class="slate-badge slate-badge--warning">Draft</span> Not yet checked against the <a href="#plan/definition-of-done.md#help-article-definition-of-done">Help definition of done</a>: screenshots still to be captured, and steps still to be followed on the build.</p>

> [!NOTE]
> **TL;DR.** Nothing is deleted on this computer until GitHub has deleted the repository. If GitHub won't let you delete it, you can remove the project from this computer only. If the folder couldn't go to the Recycle Bin, close the app holding a file open, then try again.

**Applies to:** the desktop app on Windows.

## Which message do you see?

| You see | Go to |
| --- | --- |
| *You're offline. Deleting on GitHub needs a connection.* · *Couldn't check GitHub right now. Still waiting…* | [Offline](#offline) |
| *GitHub needs you to sign in again.* | [Sign in again](#sign-in) |
| *Deleting this repository needs admin access.* · *…this organization doesn't let members delete repositories.* | [You can't delete it on GitHub](#not-admin) |
| *GitHub asked Focus Notes to wait. Checking again at …* | [GitHub asked to wait](#rate-limited) |
| *… is open in another window.* | [Close the other window](#window) |
| *Deleted on GitHub, but the folder couldn't go to the Recycle Bin: … is open in another app.* · *The folder is still on this computer* | [A file is open](#partial-local) |
| *The folder didn't go to the Recycle Bin: the project, the copy of your notes or your GitHub account changed.* | [Something changed](#local-refused) |
| *Deleted on GitHub, but private Git history could not be kept safely.* | [Private history](#private-history) |
| *Couldn't save the copy. Your notes haven't changed.* | [The copy didn't save](#export) |
| *Couldn't clear the project's local traces.* · *Couldn't finish local cleanup. Retry from Settings.* · *Couldn't update the project. Nothing changed.* | [Cleanup didn't finish](#cleanup) |
| *GitHub has already deleted it. Finishing on this computer.* | [It can't be stopped now](#cant-stop) |

<figure class="slate-figure" data-scene="help-problem-delete-not-admin">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="media/help-problem-delete-not-admin-dark.png">
    <img src="media/help-problem-delete-not-admin-light.png" alt="The Delete project wizard saying Deleting this repository needs admin access. Ask its owner, or remove the project from this computer only.">
  </picture>
  <figcaption>Nothing is deleted on this computer before GitHub.</figcaption>
</figure>

<h2 id="offline">Offline</h2>

Nothing has changed. Reconnect; Focus Notes keeps checking GitHub until it sees the repository deleted.

<h2 id="sign-in">Sign in again</h2>

Choose **Sign in again**, [connect](connect-github.md#sign-in), and carry on. Nothing has changed.

<h2 id="not-admin">You can't delete it on GitHub</h2>

Only the repository's owner, or an admin, can delete it, and some organisations don't let members delete repositories at all. Ask its owner, or remove the project from this computer only: your copy goes, the repository stays on GitHub.

<h2 id="rate-limited">GitHub asked to wait</h2>

Focus Notes checks again at the time shown. Leave the window open.

<h2 id="window">Close the other window</h2>

Choose **Close that window**, then carry on.

<h2 id="partial-local">A file is open</h2>

The repository is deleted on GitHub. One file in the folder is open in another app, so the folder couldn't go to the Recycle Bin. Close that app (the message names the file), then try again.

<h2 id="local-refused">Something changed</h2>

The project, your copy of its notes, or your GitHub account changed during the delete, so nothing on this computer was deleted. Close the wizard, then start **Delete project** again.

<h2 id="private-history">Private history</h2>

The repository is deleted on GitHub, but the project's private notes history couldn't be kept safely. Keep this project and fix its private Git setup before trying again.

<h2 id="export">The copy didn't save</h2>

**Save a copy…** couldn't write to the folder you chose. Choose another folder, or skip the copy.

<h2 id="cleanup">Cleanup didn't finish</h2>

Your notes and repositories are unchanged. Choose **Retry cleanup**.

<h2 id="cant-stop">It can't be stopped now</h2>

GitHub has already deleted the repository, so Focus Notes finishes removing it from this computer. Wait until it's done.

## Still stuck?

[Report a problem](report-a-problem.md). The report never includes your notes.

## Related

- [Settings explained](settings-explained.md#project)
- [Can't sign in to GitHub, or the code doesn't appear](cant-sign-in.md)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20Deleting%20a%20project%20stopped)
