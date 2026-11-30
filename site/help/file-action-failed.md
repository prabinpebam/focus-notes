---
status: draft
section: fix-a-problem
updated: 2026-11-30
---
# A note or folder couldn't be moved, renamed or opened

What to do when Files can't create, rename, move, delete, copy or import something, or an image can't be read.

> **TL;DR.** When a file action fails, nothing is half done: the note stays as it was. The message ends with the reason, like *that name is taken* or *it's no longer there*. Fix that and try again.

**Applies to:** the desktop app on Windows.

## Which message do you see?

Messages like *Couldn't move …*, *Couldn't rename …*, *Couldn't delete …* and *Couldn't create …* end with a reason:

| The reason, or the message | Go to |
| --- | --- |
| *that name is taken* · *That name is taken here.* | [The name is taken](#name-taken) |
| *that name can't be used* | [The name can't be used](#name-invalid) |
| *it's no longer there* · *That folder is no longer there.* | [It's no longer there](#not-found) |
| *these notes are read-only here* | [Read-only](#read-only) |
| *a folder can't go inside itself* | [A folder can't go inside itself](#into-itself) |
| *a note it changes was changed outside Focus Notes, so nothing was changed* · *a note changed during recovery…* | [Changed outside Focus Notes](#changed) |
| *the system trash refused it* · *the file system refused it, and nothing was changed* | [Windows refused it](#refused) |
| *an image is missing…* · *This image couldn't be read.* · *This image can't be added. Use a PNG, JPEG or WebP under 20 MB.* · *3 of 5 images couldn't be read.* · *Couldn't copy / save / replace this image.* · *The image couldn't be saved.* | [Images](#images) |
| *Couldn't finish creating the note. Check Files before trying again.* · *Couldn't set the file name.* | [A new note didn't finish](#new-note) |
| *Couldn't confirm this copy.* · *Projects couldn't be listed.* · *That file isn't a Focus Notes export.* · *Couldn't export your notes.* | [Import and export](#import-export) |
| *Couldn't restore …* · *Couldn't undo …* · *Couldn't duplicate …* · *Couldn't list your notes.* · *Couldn't open the notes folder.* · *Couldn't copy that.* · *Couldn't copy the link.* · *Couldn't copy to the clipboard.* · *The note isn't deleted yet. Nothing is lost.* | [Something else](#other) |

![Files renaming a note to Tomatoes, with That name is taken here under the name field.](media/help-problem-name-taken-light.png "The reason is in the last words.")

## The name is taken {#name-taken}

Another note or folder in the same place has that name. Choose another name, or put it in another folder.

## The name can't be used {#name-invalid}

Windows doesn't allow `\ / : * ? " < > |` in names, or names that end with a dot or a space. Remove them.

## It's no longer there {#not-found}

It was moved or deleted outside Focus Notes. Files updates in a moment; look for it in its new place or in **Recently deleted**.

## Read-only {#read-only}

These notes can't be changed here: a file opened on its own, a read-only folder, or a drive you can't write to. Copy the note into a project to change it.

## A folder can't go inside itself {#into-itself}

Choose a different destination.

## Changed outside Focus Notes {#changed}

Another app changed a note this action would also change, so nothing was changed. Check the note, then try again. After a recovery, review both folders in Files first.

## Windows refused it {#refused}

Another app may have the file open, or your security software blocked it. Close other apps using the file, then try again.

## Images {#images}

Use PNG, JPEG or WebP pictures under 20 MB. If an image is missing, put its file back beside the note, or use [Replace image…](../add-images/#copy-replace-save). A failed edit never replaces the original file.

## A new note didn't finish {#new-note}

Check Files: the note may be there already. Your words are saved. If it has no file name, use **Rename file…**.

## Import and export {#import-export}

Your notes are unchanged. Try again; **Retry** checks the same copy without duplicating it. An import needs a Focus Notes export file.

## Something else {#other}

Nothing was changed. Try again; if it keeps failing, restart Focus Notes.

## Still stuck?

[Report a problem](../report-a-problem/). The report never includes your notes or their names.

## Related

- [Create notes and folders](../create-notes-and-folders/)
- [A note couldn't be saved](../couldnt-save/)
- [Add, edit and describe images](../add-images/)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20File%20action%20failed)
