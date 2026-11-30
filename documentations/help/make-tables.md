# Make and edit tables

Insert a table, move through it with the keyboard, add rows and columns, and sort it.

<p><span class="slate-badge slate-badge--warning">Draft</span> Not yet checked against the <a href="#plan/definition-of-done.md#help-article-definition-of-done">Help definition of done</a>: screenshots still to be captured, and steps still to be followed on the build.</p>

> [!NOTE]
> **TL;DR.** Type <kbd>/</kbd>, choose **Table**, and start typing in the first header cell. <kbd>Tab</kbd> moves to the next cell, and <kbd>Tab</kbd> in the last cell adds a row. Right-click a cell for rows, columns and sorting. Tables are saved as plain Markdown tables.

**Applies to:** the desktop app on Windows.

<h2 id="insert">Insert a table</h2>

1. On an empty line, type <kbd>/</kbd> and choose **Table**, or choose **Insert table** in **Actions**.
2. Type the first header. The caret starts there.

You can also paste cells copied from a spreadsheet: they become a new table, or fill the cells you're in.

<figure class="slate-figure" data-scene="help-table-edit">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="media/help-table-edit-dark.png">
    <img src="media/help-table-edit-light.png" alt="A sowing plan table with columns Crop, Sow and Harvest, the caret in a cell of the second row.">
  </picture>
  <figcaption>A table in a garden plan.</figcaption>
</figure>

## Move around

| Keys | Does |
| --- | --- |
| <kbd>Tab</kbd> / <kbd>Shift</kbd>+<kbd>Tab</kbd> | Next / previous cell; <kbd>Tab</kbd> in the last cell adds a row |
| Arrow keys | Move between cells at the edges of the text |
| <kbd>Enter</kbd> | A new line inside the cell's text, saved as a line break |

<h2 id="rows-and-columns">Add, remove and move rows and columns</h2>

Right-click a cell, or use its row or column handle:

- **Insert row above** / **Insert row below**, **Insert column left** / **Insert column right**.
- **Delete row**, **Delete column**.
- Drag a row's or column's handle to move it.

Point between two rows or columns for a **+** to insert one right there.

<figure class="slate-figure" data-scene="help-table-menu">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="media/help-table-menu-dark.png">
    <img src="media/help-table-menu-light.png" alt="A table cell's right-click menu with Insert row above, Insert row below, Insert column left, Insert column right, Delete row, Delete column, Sort column A to Z and Sort column Z to A.">
  </picture>
  <figcaption>Everything for rows and columns is in the cell's menu.</figcaption>
</figure>

<h2 id="sort">Sort a table</h2>

Right-click a cell in the column to sort by, then choose **Sort column A to Z** or **Sort column Z to A**. It sorts once; one <kbd>Ctrl</kbd>+<kbd>Z</kbd> puts the rows back.

<h2 id="align">Align a column</h2>

Use the column's handle to align it left, centre or right. The alignment is saved in the Markdown table.

## If something goes wrong

- **Couldn't copy the table:** try again. The table isn't changed.
- **A change you didn't mean:** press <kbd>Ctrl</kbd>+<kbd>Z</kbd>. Every table edit undoes in one step.

## Related

- [Format with Markdown shortcuts, the toolbar and /](format-your-writing.md)
- [Use focus mode](use-focus-mode.md)
- [Keyboard shortcuts](keyboard-shortcuts.md)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20Make%20tables)
