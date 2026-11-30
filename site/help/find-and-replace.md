---
status: draft
section: write
updated: 2026-11-30
---
# Find and replace, in one note or all notes

Find words in the note you're writing or across every note in the project, and replace them.

> **TL;DR.** Press `Ctrl+F` to find in this note, and `Ctrl+H` to replace. Press `Ctrl+Shift+F` to find in all notes; choose a result to open the note at that match.

**Applies to:** the desktop app on Windows. Find in all notes needs a project.

## Find in this note {#in-this-note}

1. Press `Ctrl+F`. If you selected text first, it's already in the **Find** field.
2. Type what you're looking for. The bar shows how many matches there are, like *3 of 12*.
3. Press `Enter` for the next match and `Shift+Enter` for the previous one.
4. Press `Esc` to close the bar.

Matching runs on the words you see, not on Markdown symbols. The switches under the field match case, whole words, or a regular expression (a pattern for advanced searches). **Find in selection** searches only the text you selected.

![The find bar on the note Reading room, searching for shelves, 1 of 4, with Match case, Whole word, Regular expression and Find in selection.](media/help-find-in-note-light.png "The find bar never covers the line you're on.")

## Replace in this note {#replace}

1. Press `Ctrl+H`.
2. Type the words to find, then what to put instead in **Replace with**.
3. Choose **Replace** for this match, or **Replace all**.

**Result:** the bar says how many it replaced. **Replace all** is one step, so one Undo (`Ctrl+Z`) puts every match back.

## Find in all notes {#all-notes}

1. Press `Ctrl+Shift+F` and type.
2. To narrow the search, add `in:folder/`, `is:public` or `is:private`.
3. Move to a result and press `Enter`.

**Result:** the note opens at that match, with find open, so `Enter` keeps stepping through the note. `F4` and `Shift+F4` open the next and previous result without the panel.

Results are grouped by note, with each note's folder, whether it's public or private, and how many matches it has. It uses the same options as find in one note.

![Find in all notes searching for peas: 3 matches in 2 notes, under Garden log and Spring planting.](media/help-find-all-notes-light.png "Results are grouped by note.")

## If something goes wrong

- **No results:** try different words, or turn off **Match case**, whole words or the regular expression.
- **Not a valid regular expression:** the pattern has a mistake. Fix it or turn the option off.
- **The search can't run:** your search is kept. Try again.

## Related

- [Find anything and run any action with Actions](../use-actions/)
- [Create notes and folders](../create-notes-and-folders/)
- [Add, edit and describe images](../add-images/)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20Find%20and%20replace)
