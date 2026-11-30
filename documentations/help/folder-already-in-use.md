# That folder already has other files

What to do when Focus Notes won't put a project in a folder you chose, or says a folder isn't a project.

<p><span class="slate-badge slate-badge--warning">Draft</span> Not yet checked against the <a href="#plan/definition-of-done.md#help-article-definition-of-done">Help definition of done</a>: screenshots still to be captured, and steps still to be followed on the build.</p>

> [!NOTE]
> **TL;DR.** Focus Notes never mixes your notes into a folder that holds other files, and never writes into a project linked somewhere else. Choose an empty folder, or a new one, and continue. Nothing in the folder you chose was changed.

**Applies to:** the desktop app on Windows.

## Which message do you see?

| You see | Go to |
| --- | --- |
| *That folder already has other files, so your notes can't go there.* | [The folder has other files](#folder-taken) |
| *That folder isn't a Git repository.* · *That folder isn't a Focus Notes project.* | [It isn't a project](#not-a-project) |
| *This project is already linked to a different private repository.* | [It's linked to another repository](#linked-elsewhere) |

<figure class="slate-figure" data-scene="help-problem-folder-taken">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="media/help-problem-folder-taken-dark.png">
    <img src="media/help-problem-folder-taken-light.png" alt="The folder step of setup saying That folder already has other files, so your notes can't go there, with Choose another folder.">
  </picture>
  <figcaption>Nothing in the folder was touched.</figcaption>
</figure>

<h2 id="folder-taken">The folder has other files</h2>

1. Choose another folder, or make a new empty one in the folder picker.
2. Continue setup.

To use files you already have, make the project first, then [bring them in](create-notes-and-folders.md).

<h2 id="not-a-project">It isn't a project</h2>

**Open project…** opens folders that are Focus Notes projects. To make a project from an ordinary folder of Markdown files, [start a new project](start-a-project.md) in an empty folder and bring the files in. To open one file, use [Open file…](open-a-project-or-file.md#open-file).

<h2 id="linked-elsewhere">It's linked to another repository</h2>

This project already backs up to a different repository on GitHub. Focus Notes won't switch it, so that nothing is backed up to the wrong place. Open the project as it is, or choose another folder for the new one.

## Still stuck?

[Report a problem](report-a-problem.md). The report never includes your folder's path or files.

## Related

- [Making or opening a project stopped](project-setup-stopped.md)
- [Start a project on this computer or on GitHub](start-a-project.md)
- [My notes folder is missing or moved](notes-folder-missing.md)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20Folder%20already%20in%20use)
