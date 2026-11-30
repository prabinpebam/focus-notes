---
status: done
section: get-started
updated: 2026-11-30
---
# Install Focus Notes on Windows

Get Focus Notes from the Microsoft Store, or download the installer from GitHub, and open it for the first time.

> **TL;DR.** Open [Focus Notes in the Microsoft Store](https://apps.microsoft.com/detail/9p8klfpdmhk3) and choose **Install**. The Store version updates itself and needs nothing else. If you can't use the Store, download the installer from the [latest release on GitHub](https://github.com/prabinpebam/focus-notes/releases/latest) instead. Either way, Focus Notes opens ready to write.

**Applies to:** Windows 10 (October 2018 Update or later) and Windows 11, 64-bit. You don't need a GitHub account to install or to write.

## Get it from the Microsoft Store {#store}

This is the way we recommend.

1. Open [Focus Notes in the Microsoft Store](https://apps.microsoft.com/detail/9p8klfpdmhk3). You can also open the **Microsoft Store** app and search for *Focus Notes*.
2. Choose **Install**. If your browser asks to open the Microsoft Store app, allow it, then choose **Install** there.
3. When it's done, choose **Open**.

**Result:** Focus Notes is installed for your Windows account, with a Start menu entry. The Store keeps it up to date.

![Focus Notes in the Microsoft Store: its icon, Prabin Pebam as the publisher, the line A calm writing app, and the Install button.](media/help-store-page-light.png "Choose Install. The Store does the rest.")

## Or download the installer from GitHub {#install}

Use this when the Store isn't available, for example on a computer where your organisation turned it off.

1. Go to the [latest release](https://github.com/prabinpebam/focus-notes/releases/latest).
2. Under **Assets**, download `Focus-Notes-<version>-win-x64.exe`. The `…-store-x64.msix` file is the Store's package; you don't need it.
3. Open the file you downloaded.
4. If **Windows protected your PC** appears, choose **More info**, then **Run anyway**. The installer isn't signed yet, so Windows doesn't know it; see [Windows warns about the download](#smartscreen).
5. Read and accept the licence terms, keep the suggested folder or choose another, then choose **Install**.
6. Choose **Finish**.

**Result:** Focus Notes installs for your Windows account only, with a Start menu entry. The release also lists `SHA256SUMS`, the checksums that let you confirm the file wasn't changed on the way.

![The Focus Notes release page on GitHub, with the Windows installer file highlighted under Assets.](media/help-github-release-light.png "The Windows installer is the file ending in win-x64.exe.")

## Which one should I choose? {#which}

Both are the same app, and your notes work the same in either.

| What differs | Microsoft Store | Installer from GitHub |
| --- | --- | --- |
| **Updates** | By themselves, through the Store | Download and run each new installer |
| **Git** (the tool that records each version of your notes) | Built in | Uses the Git on this computer; the first launch helps you install it |
| **Windows warning** | None: the Store signs it | *Windows protected your PC* until the installer is signed |

You can [move from the installer to the Store version](../switch-to-the-store-version/) later without losing anything.

## Open it the first time

Open **Focus Notes** from the Start menu. It opens ready to write. What you type is saved on this computer as you write.

![An empty note on first launch, saying Start writing, type / for blocks, or press Ctrl+/.](media/help-first-launch-light.png "The first launch is a note, ready to write.")

When you want your notes in a project with their own history, or backed up on GitHub, [start a project](../start-a-project/).

## Windows warns about the download {#smartscreen}

This applies only to the installer from GitHub. Microsoft Defender SmartScreen warns about apps that aren't signed or that few people have installed yet.

- **To check the file first:** compare its SHA-256 checksum with the one in `SHA256SUMS` on the release page. In PowerShell, run `Get-FileHash .\Focus-Notes-<version>-win-x64.exe`.
- **To install anyway:** choose **More info**, then **Run anyway**.
- **To avoid the warning:** [get it from the Microsoft Store](#store) instead.

More, including browser warnings: [Windows warns about the download](../download-warning/).

## If something goes wrong

- The Store won't install it, or **Install** does nothing: see [Can't install from the Microsoft Store](../cant-install-from-store/).
- *Windows protected your PC*, or your browser warns about the file: see [Windows warns about the download](../download-warning/).
- The installer version says Git is missing or too old: see [Git isn't installed or is too old](../git-missing/).
- Anything else: start from the message's words in [Fix a problem](../fix-a-problem/).

## Related

- [Update Focus Notes](../update-focus-notes/)
- [Start a project on this computer or on GitHub](../start-a-project/)
- [Is Focus Notes right for me?](../is-focus-notes-right-for-me/)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20Install%20Focus%20Notes)
