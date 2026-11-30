# Find anything and run any action with Actions

<p><span class="slate-badge slate-badge--warning">Draft</span> Not yet checked against the <a href="#plan/definition-of-done.md#help-article-definition-of-done">Help definition of done</a>: screenshots still to be captured, and steps still to be followed on the build.</p>

Open any note or folder by typing part of its name, and do anything in the app by saying what you want.

> [!NOTE]
> **TL;DR.** Press <kbd>Ctrl</kbd>+<kbd>/</kbd> to open **Actions**. Type part of a note's name, a folder, or what you want to do, like *bold* or *share*, then press <kbd>Enter</kbd>. Type <kbd>?</kbd> to see the shortcuts that narrow your search.

**Applies to:** the desktop app on Windows.

## Find a note or folder

1. Press <kbd>Ctrl</kbd>+<kbd>/</kbd>.
2. Type part of the note's title or path.
3. Press <kbd>Enter</kbd>.

**Result:** a note opens. A folder opens in Files, ready for the keyboard.

<figure class="slate-figure" data-scene="help-actions-search">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="media/help-actions-search-dark.png">
    <img src="media/help-actions-search-light.png" alt="Actions open with gar typed, listing the Garden folder and two garden notes above the action Go to heading.">
  </picture>
  <figcaption>Notes, folders and actions in one list.</figcaption>
</figure>

## Run an action

1. Press <kbd>Ctrl</kbd>+<kbd>/</kbd>.
2. Type what you want to do, for example *focus mode*, *share*, *new project* or *keyboard shortcuts*.
3. Press <kbd>Enter</kbd>.

**Result:** the action runs, or its dialog opens, and Actions closes. Actions are grouped by what they act on: **This selection** when you selected text (*Bold*, *Add link…*, *Rewrite with AI…*), then **This note**, **This project** and **App**.

If an action can't run yet, it says why and how to fix it.

<h2 id="keys">Keys in Actions</h2>

| Key | Does |
| --- | --- |
| <kbd>Enter</kbd> | Opens the result or runs the action, and closes Actions |
| <kbd>Shift</kbd>+<kbd>Enter</kbd> | Changes a toggle or setting and keeps Actions open with your search, for repeated adjustments |
| <kbd>↑</kbd> <kbd>↓</kbd> | Moves through the results |
| <kbd>Esc</kbd> | Closes Actions |

<h2 id="narrow">Narrow your search</h2>

Type <kbd>?</kbd> to see these in Actions.

| Type | To find |
| --- | --- |
| `>` | All actions |
| `#` | Headings in this note |
| `##` | Headings in all notes |
| `is:private` or `is:public` | Only private or only public notes |
| `in:essays/` | Only in a folder |
| `type:note` | Only one kind: note, folder, heading or command |
| `"exact words"` | An exact phrase in the text |

<figure class="slate-figure" data-scene="help-actions-help-mode">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="media/help-actions-help-mode-dark.png">
    <img src="media/help-actions-help-mode-light.png" alt="Actions after typing a question mark, listing the prefixes and filters with what each finds.">
  </picture>
  <figcaption>Type ? for this list.</figcaption>
</figure>

## If something goes wrong

- **Nothing matches:** try fewer letters, or remove a filter such as `is:private`.
- **An action says it can't run yet:** its line says why and how to fix it, for example by signing in to GitHub first.

## Related

- [Find and replace, in one note or all notes](find-and-replace.md)
- [Create notes and folders](create-notes-and-folders.md)
- [Settings explained](settings-explained.md)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20Actions)
