# Find and replace, in one note or all notes

<p><span class="slate-badge slate-badge--warning">Draft</span> Not yet checked against the <a href="#plan/definition-of-done.md#help-article-definition-of-done">Help definition of done</a>: screenshots still to be captured, and steps still to be followed on the build.</p>

Find words in the note you're writing or across every note in the project, and replace them.

> [!NOTE]
> **TL;DR.** Press <kbd>Ctrl</kbd>+<kbd>F</kbd> to find in this note, and <kbd>Ctrl</kbd>+<kbd>H</kbd> to replace. Press <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>F</kbd> to find in all notes; choose a result to open the note at that match.

**Applies to:** the desktop app on Windows. Find in all notes needs a project.

<h2 id="in-this-note">Find in this note</h2>

1. Press <kbd>Ctrl</kbd>+<kbd>F</kbd>. If you selected text first, it's already in the **Find** field.
2. Type what you're looking for. The bar shows how many matches there are, like *3 of 12*.
3. Press <kbd>Enter</kbd> for the next match and <kbd>Shift</kbd>+<kbd>Enter</kbd> for the previous one.
4. Press <kbd>Esc</kbd> to close the bar.

Matching runs on the words you see, not on Markdown symbols. **Search options** match case, whole words, or a regular expression (a pattern for advanced searches).

<figure class="slate-figure" data-scene="help-find-in-note">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="media/help-find-in-note-dark.png">
    <img src="media/help-find-in-note-light.png" alt="The find bar at the top of a recipe note, searching for basil, showing 2 of 5 with the current match highlighted.">
  </picture>
  <figcaption>The find bar never covers the line you're on.</figcaption>
</figure>

<h2 id="replace">Replace in this note</h2>

1. Press <kbd>Ctrl</kbd>+<kbd>H</kbd>.
2. Type the words to find, then what to put instead in **Replace with**.
3. Choose **Replace** for this match, or **Replace all**.

**Result:** the bar says how many it replaced. **Replace all** is one step, so one Undo (<kbd>Ctrl</kbd>+<kbd>Z</kbd>) puts every match back.

<h2 id="all-notes">Find in all notes</h2>

1. Press <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>F</kbd> and type.
2. To narrow the search, add `in:folder/`, `is:public` or `is:private`.
3. Move to a result and press <kbd>Enter</kbd>.

**Result:** the note opens at that match, with find open, so <kbd>Enter</kbd> keeps stepping through the note. <kbd>F4</kbd> and <kbd>Shift</kbd>+<kbd>F4</kbd> open the next and previous result without the panel.

Results are grouped by note, with each note's folder, whether it's public or private, and how many matches it has. It uses the same options as find in one note.

<figure class="slate-figure" data-scene="help-find-all-notes">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="media/help-find-all-notes-dark.png">
    <img src="media/help-find-all-notes-light.png" alt="The Find in all notes panel searching for compost, with results grouped under three garden notes.">
  </picture>
  <figcaption>Results are grouped by note.</figcaption>
</figure>

## If something goes wrong

- **No results:** try different words, or turn off **Match case**, whole words or the regular expression.
- **Not a valid regular expression:** the pattern has a mistake. Fix it or turn the option off.
- **The search can't run:** your search is kept. Try again.

## Related

- [Find anything and run any action with Actions](use-actions.md)
- [Create notes and folders](create-notes-and-folders.md)
- [Add, edit and describe images](add-images.md)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20Find%20and%20replace)
