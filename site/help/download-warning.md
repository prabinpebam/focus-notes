---
status: done
section: fix-a-problem
updated: 2026-11-30
---
# Windows warns about the download

What to do when Windows SmartScreen or your browser warns about the Focus Notes installer.

> **TL;DR.** Focus Notes builds aren't signed yet, so Windows doesn't recognise them. Check the file's checksum if you like, then choose **More info** and **Run anyway**. Or get Focus Notes from the [Microsoft Store](https://apps.microsoft.com/detail/9p8klfpdmhk3), which doesn't warn.

**Applies to:** Windows 10 and 11.

## Which message do you see?

| You see | Go to |
| --- | --- |
| *Windows protected your PC* | [SmartScreen](#smartscreen) |
| Your browser says the file *isn't commonly downloaded* | [Browser warning](#browser) |
| *This app has been blocked by your system administrator* | [Blocked by your organisation](#blocked) |

## SmartScreen {#smartscreen}

1. Choose **More info**.
2. Check that the app is `Focus-Notes-<version>-win-x64.exe`.
3. Choose **Run anyway**.

## Browser warning {#browser}

In the browser's downloads list, choose the file's **⋯** menu, then **Keep**. In Microsoft Edge, choose **Show more**, then **Keep anyway**.

## Check the file first {#checksum}

1. Open **PowerShell** in your Downloads folder.
2. Run `Get-FileHash .\Focus-Notes-<version>-win-x64.exe`.
3. Compare the result with the line for that file in `SHA256SUMS` on the [release page](https://github.com/prabinpebam/focus-notes/releases/latest). They must match exactly.

## Blocked by your organisation {#blocked}

Whoever manages your computer blocks apps that aren't approved. Ask them; Focus Notes can't change that.

## Still stuck?

[Open an issue on GitHub](https://github.com/prabinpebam/focus-notes/issues) and say what you see.

## Related

- [Install Focus Notes on Windows](../install-focus-notes/)
- [Is Focus Notes right for me?](../is-focus-notes-right-for-me/)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20Download%20warning)
