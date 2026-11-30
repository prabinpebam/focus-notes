---
status: draft
section: get-started
updated: 2026-11-30
---
# Install Focus Notes on Windows

Download Focus Notes, install it, and open it for the first time.

> **TL;DR.** Download `Focus-Notes-<version>-win-x64.exe` from the [latest release on GitHub](https://github.com/prabinpebam/focus-notes/releases/latest), open it, and follow the installer. If Windows SmartScreen warns you, choose **More info**, then **Run anyway**. Focus Notes opens ready to write.

**Applies to:** Windows 10 (October 2018 Update or later) and Windows 11, 64-bit. You don't need a GitHub account to install or to write.

## Download

1. Go to the [latest release](https://github.com/prabinpebam/focus-notes/releases/latest).
2. Under **Assets**, download `Focus-Notes-<version>-win-x64.exe`. The `…-store-x64.msix` file above it is the Microsoft Store package; you don't need it.

The release also lists `SHA256SUMS`, the checksums that let you confirm the file wasn't changed on the way.

![The Focus Notes release page on GitHub, with the Windows installer file highlighted under Assets.](media/help-store-listing-light.png "The Windows installer is the file ending in win-x64.exe.")

## Install {#install}

1. Open the file you downloaded.
2. If **Windows protected your PC** appears, choose **More info**, then **Run anyway**. The builds aren't signed yet, so Windows doesn't know the app; see [Windows warns about the download](#smartscreen).
3. Read and accept the licence terms.
4. Keep the suggested folder, or choose another, then choose **Install**.
5. Choose **Finish**.

**Result:** Focus Notes installs for your Windows account only, with a Start menu entry. It brings its own copy of Git, the tool that records each version of your notes.


## Open it the first time

Open **Focus Notes** from the Start menu. It opens ready to write. What you type is saved on this computer as you write.

![An empty note on first launch, saying Start writing, type / for blocks, or press Ctrl+/.](media/help-first-launch-light.png "The first launch is a note, ready to write.")

When you want your notes in a project with their own history, or backed up on GitHub, [start a project](../start-a-project/).

## Windows warns about the download {#smartscreen}

Microsoft Defender SmartScreen warns about apps that aren't signed or that few people have installed yet. Focus Notes builds aren't signed yet.

- **To check the file first:** compare its SHA-256 checksum with the one in `SHA256SUMS` on the release page. In PowerShell, run `Get-FileHash .\Focus-Notes-<version>-win-x64.exe`.
- **To install anyway:** choose **More info**, then **Run anyway**.
- **If your organisation blocks it:** ask whoever manages your computer. Focus Notes can't change that.

More, including browser warnings: [Windows warns about the download](../download-warning/).

## Updates

To update, download the newer installer from the [latest release](https://github.com/prabinpebam/focus-notes/releases/latest) and run it. Your notes and projects are kept: they live in their own folders, not in the app.

## If something goes wrong

- *Windows protected your PC*, or your browser warns about the file: see [Windows warns about the download](../download-warning/).
- Focus Notes says Git is missing or too old: see [Git isn't installed or is too old](../git-missing/).
- Anything else: start from the message's words in [Fix a problem](../fix-a-problem/).

## Related

- [Start a project on this computer or on GitHub](../start-a-project/)
- [Connect your GitHub account](../connect-github/)
- [Is Focus Notes right for me?](../is-focus-notes-right-for-me/)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20Install%20Focus%20Notes)
