---
status: draft
section: write
updated: 2026-11-30
---
# Print a note or save it as a PDF

Print the note you're writing, laid out for paper, or save it as a PDF.

> **TL;DR.** Choose the trigger at the top of the window, then **⋯ → Print…**, or type *print* in **Actions** and choose **Print this note…**. Windows' print dialog opens: pick a printer, or **Microsoft Print to PDF** to save a PDF.

**Applies to:** the desktop app on Windows.

## Print {#print}

1. Open the note.
2. Choose the trigger, the small dot at the top of the window, then **⋯ → Print…**. Or press `Ctrl+/`, type *print* and choose **Print this note…**.
3. In the print dialog, choose a printer, or **Microsoft Print to PDF** to save a PDF.
4. Choose **Print**.

**Result:** the note prints on a white page at 12 pt with 0.75 inch margins, whatever your theme. Pictures fit inside the margins and keep their captions. Printing never changes your note.

There's no print shortcut, because `Ctrl+P` opens notes.

## Add page numbers {#page-numbers}

Turn on **Page numbers when printing**, right after **Print…** in ⋯. Each page then shows its number and the total, like *2 / 5*. The choice is kept on this computer.

## Start a new page where you want {#page-breaks}

Pages break on their own, never right after a heading or in the middle of a table row or list item. To start a new page at a certain place, put this on a line of its own:

```
<!-- pagebreak -->
```

It doesn't show in the note, and other Markdown apps hide it too.

## If something goes wrong

- **Couldn't print the note:** check the printer, then try again.
- **A picture is missing on paper:** its description prints instead, or *Image unavailable*. See [Add, edit and describe images](../add-images/#print).

## Related

- [Add, edit and describe images](../add-images/)
- [Share a private note with a link or a code](../share-a-private-note/)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20Print%20a%20note)
