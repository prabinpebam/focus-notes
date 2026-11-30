---
status: draft
section: fix-a-problem
updated: 2026-11-30
---
# That folder already has other files

What to do when Focus Notes won't put a project in a folder you chose, or says a folder isn't a project.

> **TL;DR.** Focus Notes never mixes your notes into a folder that holds other files, and never writes into a project linked somewhere else. Choose an empty folder, or a new one, and continue. Nothing in the folder you chose was changed.

**Applies to:** the desktop app on Windows.

## Which message do you see?

| You see | Go to |
| --- | --- |
| *That folder already has other files, so your notes can't go there.* | [The folder has other files](#folder-taken) |
| *That folder isn't a Git repository.* · *That folder isn't a Focus Notes project.* | [It isn't a project](#not-a-project) |
| *This project is already linked to a different private repository.* | [It's linked to another repository](#linked-elsewhere) |

![We found your notes, saying That folder already has other files, so your notes can't go there., with Choose another folder…, Use a new folder and Back above the found notes.](media/help-problem-folder-taken-light.png "Nothing in the folder was touched.")

## The folder has other files {#folder-taken}

1. Choose **Choose another folder…** and pick an empty folder, or **Use a new folder** to let Focus Notes make one.
2. Continue setup.

To use files you already have, make the project first, then [bring them in](../create-notes-and-folders/).

## It isn't a project {#not-a-project}

**Open project…** opens folders that are Focus Notes projects. To make a project from an ordinary folder of Markdown files, [start a new project](../start-a-project/) in an empty folder and bring the files in. To open one file, use [Open file…](../open-a-project-or-file/#open-file).

## It's linked to another repository {#linked-elsewhere}

This project already backs up to a different repository on GitHub. Focus Notes won't switch it, so that nothing is backed up to the wrong place. Open the project as it is, or choose another folder for the new one.

## Still stuck?

[Report a problem](../report-a-problem/). The report never includes your folder's path or files.

## Related

- [Making or opening a project stopped](../project-setup-stopped/)
- [Start a project on this computer or on GitHub](../start-a-project/)
- [My notes folder is missing or moved](../notes-folder-missing/)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20Folder%20already%20in%20use)
