# Share a private note with a link or a code

<p><span class="slate-badge slate-badge--warning">Draft</span> Not yet checked against the <a href="#plan/definition-of-done.md#help-article-definition-of-done">Help definition of done</a>: screenshots still to be captured, and steps still to be followed on the build.</p>

Let someone read one private note or folder, sealed so only people with the link or the access code can open it.

> [!NOTE]
> **TL;DR.** In **Files**, open the note's menu and choose **Share…**. Review what's in it, choose how long it lasts and **Link**, **Access code** or both, then choose **Copy share information** and paste it to the person. They read it in a browser, with no account. Editing the note later updates the share by itself.

**Applies to:** the desktop app on Windows, in a project on GitHub with sharing turned on. The first share in a project turns sharing on, and says what that makes before anything is created.

<h2 id="review">Choose and review what you share</h2>

1. In **Files**, open the note or folder's menu and choose **Share…**. For the note you're writing, use **⋯ → Note → Share…**.
2. Check the name. For a folder, check how many notes and folders it holds; **Review contents** opens a read-only list. Choose **Done** or press <kbd>Esc</kbd> to go back.
3. For a folder, choose whether to **Include notes added later**. It starts off.

Opening, reviewing or closing the dialog creates nothing. If this project can't share yet, the dialog says what to do instead: turn sharing on, link the project to GitHub in **Settings → Project**, or move a file on its own into a project.

<figure class="slate-figure" data-scene="help-share-review">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="media/help-share-review-dark.png">
    <img src="media/help-share-review-light.png" alt="The Share dialog for the folder Recipes, showing 6 notes and 1 folder with Review contents, and the expiry and ways to open below.">
  </picture>
  <figcaption>You see exactly what you're sharing.</figcaption>
</figure>

<h2 id="ways-in">Choose how it opens</h2>

1. Choose when it expires.
2. Turn on **Link**, **Access code**, or both. Link starts on.
   - **Link:** anyone with the link can open it.
   - **Access code:** a short code of generated words, or your own strong words. The reader types that one code.

At least one must be on to share.

<figure class="slate-figure" data-scene="help-share-ways-in">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="media/help-share-ways-in-dark.png">
    <img src="media/help-share-ways-in-light.png" alt="The ways to open: Link on, Access code on with a generated code, and an expiry of 30 days.">
  </picture>
  <figcaption>Use both for a link that also needs a code.</figcaption>
</figure>

<h2 id="copy">Copy and send it</h2>

1. Choose **Copy share information**, **Copy link** or **Copy access code**.
2. Wait while each step shows: the first copy saves the share and puts its sealed copy on your website. Nothing is copied before it can actually be opened.
3. Paste it into a message to the person.

**Result:** the **Share information** shows the message as the person will get it, ready to paste. Whoever gets it can pass it on, and copies they download stay after the share ends.

<figure class="slate-figure" data-scene="help-share-copied">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="media/help-share-copied-dark.png">
    <img src="media/help-share-copied-light.png" alt="The Share information message, written to the reader, with the link and access code, and Copied shown on the button.">
  </picture>
  <figcaption>The message is written to the person you send it to.</figcaption>
</figure>

<h2 id="published-note">Share a published note</h2>

A published note is already a web page anyone can read. **Share…** on it offers only **Copy link**, its web address, with no sealing and no access code.

<h2 id="updates">Your changes reach the share by themselves</h2>

When you edit a shared note, Focus Notes updates its share a few seconds after you stop typing, once your backup has run. The link, the access code and the expiry stay the same. If it can't (offline, for example), a notification says why, with **Retry**, and the share shows the previous version until then.

<h2 id="steps">While it works</h2>

Sharing can take a minute or two, because GitHub has to update your website. Done steps get a tick, the current one turns, and the time so far is shown. If a step stops, it says which one and why, and **Retry** carries on from there. Nothing done so far is lost.

## If something goes wrong

- **Sign in to GitHub again to publish this share:** your draft is kept. [Connect your GitHub account](connect-github.md), then choose **Retry**.
- **Offline:** your draft is kept. Choose **Retry** when you're back online.
- **A step stopped:** see *Sharing or an invitation didn't work* in [Fix a problem](fix-a-problem.md).

## Related

- [See, extend and withdraw your shares](manage-shares.md)
- [Add, edit and describe images](add-images.md)
- [How saving and backing up work](how-saving-works.md)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20Share%20a%20private%20note)
