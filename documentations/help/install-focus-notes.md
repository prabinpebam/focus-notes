# Install Focus Notes on Windows

<p><span class="slate-badge slate-badge--warning">Draft</span> Not yet checked against the <a href="#plan/definition-of-done.md#help-article-definition-of-done">Help definition of done</a>: screenshots still to be captured, and steps still to be followed on the build.</p>

Download Focus Notes, install it, and open it for the first time.

> [!NOTE]
> **TL;DR.** Download `Focus-Notes-<version>-win-x64.exe` from the [latest release on GitHub](https://github.com/prabinpebam/focus-notes/releases/latest), open it, and follow the installer. If Windows SmartScreen warns you, choose **More info**, then **Run anyway**. Focus Notes opens ready to write.

**Applies to:** Windows 10 (October 2018 Update or later) and Windows 11, 64-bit. You don't need a GitHub account to install or to write.

## Download

1. Go to the [latest release](https://github.com/prabinpebam/focus-notes/releases/latest).
2. Under **Assets**, download `Focus-Notes-<version>-win-x64.exe`.

The release also lists `SHA256SUMS`, the checksums that let you confirm the file wasn't changed on the way.

<figure class="slate-figure" data-scene="help-store-listing">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="media/help-store-listing-dark.png">
    <img src="media/help-store-listing-light.png" alt="The Focus Notes release page on GitHub, with the Windows installer file highlighted under Assets.">
  </picture>
  <figcaption>The Windows installer is the file ending in <code>win-x64.exe</code>.</figcaption>
</figure>

<h2 id="install">Install</h2>

1. Open the file you downloaded.
2. If **Windows protected your PC** appears, choose **More info**, then **Run anyway**. The builds aren't signed yet, so Windows doesn't know the app; see [Windows warns about the download](#smartscreen).
3. Read and accept the licence terms.
4. Keep the suggested folder, or choose another, then choose **Install**.
5. Choose **Finish**.

**Result:** Focus Notes installs for your Windows account only, with a Start menu entry. It brings its own copy of Git, the tool that records each version of your notes.


## Open it the first time

Open **Focus Notes** from the Start menu. It opens ready to write. What you type is saved on this computer as you write.

<figure class="slate-figure" data-scene="help-first-launch">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="media/help-first-launch-dark.png">
    <img src="media/help-first-launch-light.png" alt="Focus Notes on first launch, ready to write, with the small toolbar at the top.">
  </picture>
  <figcaption>The first launch is a note, not a setup screen.</figcaption>
</figure>

When you want your notes in a project with their own history, or backed up on GitHub, [start a project](start-a-project.md).

<h2 id="smartscreen">Windows warns about the download</h2>

Microsoft Defender SmartScreen warns about apps that aren't signed or that few people have installed yet. Focus Notes builds aren't signed yet.

- **To check the file first:** compare its SHA-256 checksum with the one in `SHA256SUMS` on the release page. In PowerShell, run `Get-FileHash .\Focus-Notes-<version>-win-x64.exe`.
- **To install anyway:** choose **More info**, then **Run anyway**.
- **If your organisation blocks it:** ask whoever manages your computer. Focus Notes can't change that.

More, including browser warnings: [Windows warns about the download](download-warning.md).

## Updates

To update, download the newer installer from the [latest release](https://github.com/prabinpebam/focus-notes/releases/latest) and run it. Your notes and projects are kept: they live in their own folders, not in the app.

## Related

- [Start a project on this computer or on GitHub](start-a-project.md)
- [Connect your GitHub account](connect-github.md)
- [Is Focus Notes right for me?](is-focus-notes-right-for-me.md)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20Install%20Focus%20Notes)
