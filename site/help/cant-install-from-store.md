---
status: draft
section: fix-a-problem
updated: 2026-11-30
---
# Can't install from the Microsoft Store

What to do when the Microsoft Store won't install or update Focus Notes.

> **TL;DR.** Most often the Store app itself needs a reset or an update: run `wsreset.exe`, then try **Install** again. If the Store is turned off on your computer, or Windows is too old, download the [installer from GitHub](../install-focus-notes/#install) instead. Your notes are never affected.

**Applies to:** Windows 10 and Windows 11.

## What you see

| You see | Go to |
| --- | --- |
| **Install** does nothing, or the download stops or fails | [The Store app is stuck](#stuck) |
| The browser page's **Install** doesn't open anything | [The Store app doesn't open](#no-store-app) |
| The Store says the app doesn't work on this device | [Windows is too old](#windows-too-old) |
| The Store won't open, or says your organisation blocked it | [Your organisation turned the Store off](#blocked) |
| Not enough space | [The drive is full](#space) |

## The Store app is stuck {#stuck}

1. Close the Microsoft Store app.
2. Press `Win+R`, type `wsreset.exe` and press `Enter`. A blank window opens, then the Store opens by itself.
3. In the Store, choose **Library** (or **Downloads**), then **Get updates** (or **Check for updates**), so the Store app itself is up to date.
4. Open [Focus Notes in the Microsoft Store](https://apps.microsoft.com/detail/9p8klfpdmhk3) and choose **Install** again.

If it still fails, restart the computer and try once more.

## The Store app doesn't open {#no-store-app}

When the web page's **Install** opens nothing, your browser may have blocked it. Allow it to open **Microsoft Store**, or open the **Microsoft Store** app from the Start menu and search for *Focus Notes*.

## Windows is too old {#windows-too-old}

Focus Notes needs Windows 10 October 2018 Update (version 1809) or later, 64-bit. Run **Windows Update**, then try again.

## Your organisation turned the Store off {#blocked}

On a work or school computer the Store may be turned off. Ask whoever manages the computer, or use the [installer from GitHub](../install-focus-notes/#install) if you're allowed to install apps.

## The drive is full {#space}

The Store version needs about 500 MB free. Free some space, for example in **Settings** → **System** → **Storage**, then try again.

## Still stuck?

[Report a problem](../report-a-problem/) once Focus Notes runs, or [open an issue on GitHub](https://github.com/prabinpebam/focus-notes/issues) and say what the Store shows. The [installer from GitHub](../install-focus-notes/#install) is always there as another way in.

## Related

- [Install Focus Notes on Windows](../install-focus-notes/)
- [Update Focus Notes](../update-focus-notes/)
- [Windows warns about the download](../download-warning/)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20Can't%20install%20from%20the%20Store)
