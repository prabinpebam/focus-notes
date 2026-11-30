# Report a problem or suggest an idea

<p><span class="slate-badge slate-badge--warning">Draft</span> Not yet checked against the <a href="#plan/definition-of-done.md#help-article-definition-of-done">Help definition of done</a>: screenshots still to be captured, and steps still to be followed on the build.</p>

Tell us about a problem or an idea from inside Focus Notes, with a diagnostic report that never includes your notes.

> [!NOTE]
> **TL;DR.** Open **Settings** and choose **Send feedback** at the bottom of the list, or type *feedback* in **Actions**. Choose **Problem** or **Idea**, add a title and details, then choose **Send** (signed in to GitHub) or **Continue on GitHub**. It becomes a public issue on GitHub.

**Applies to:** the desktop app on Windows.

## Open the feedback form

Use any of these:

- **Settings:** **Send feedback**, at the bottom of the list of sections.
- **⋯ menu:** **Send feedback…**, next to **Settings…**.
- **Actions** (<kbd>Ctrl</kbd>+<kbd>/</kbd>): type *feedback*, *bug* or *idea*.
- **Settings → About:** **Report a problem…** opens the form with **Problem** chosen.

## Fill it in

1. Choose **Problem** or **Idea**.
2. Give it a short title that says what happened or what you'd like.
3. Add the details: what you did, what you expected, and what happened instead.
4. For a problem, **Attach diagnostic report** is on. The report shows below it exactly as it will be posted. It never includes your notes, their names, paths, emails, passwords, keys or tokens.

<figure class="slate-figure" data-scene="help-feedback-problem">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="media/help-feedback-problem-dark.png">
    <img src="media/help-feedback-problem-light.png" alt="The feedback form with Problem chosen, a title and details filled in, and the diagnostic report shown under Attach diagnostic report.">
  </picture>
  <figcaption>You see the whole report before it's sent.</figcaption>
</figure>

## Send it

- **Signed in to GitHub:** choose **Send**. It becomes a public issue at [prabinpebam/focus-notes](https://github.com/prabinpebam/focus-notes/issues), posted as you, and the app shows its number.
- **Signed out:** choose **Continue on GitHub**. GitHub's new-issue page opens with your title and details filled in. If you attached the report, it's on your clipboard: paste it into the issue.

<figure class="slate-figure" data-scene="help-feedback-sent">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="media/help-feedback-sent-dark.png">
    <img src="media/help-feedback-sent-light.png" alt="The form after sending, showing the new issue's number with a link to open it on GitHub.">
  </picture>
  <figcaption>The issue's number links to it on GitHub.</figcaption>
</figure>

<h2 id="if-sending-fails">If sending fails</h2>

Your title and details are always kept.

| You see | Do this |
| --- | --- |
| *Couldn't reach GitHub. Your feedback is still here.* | Reconnect, then choose **Send** again. |
| *Your GitHub sign-in has expired.* · *You're signed out of GitHub. Continue there instead.* | Choose **Continue on GitHub**, or [sign in again](connect-github.md#sign-in) and send. |
| *GitHub didn't accept it from this sign-in.* | Some sign-ins only cover your own repositories. Choose **Continue on GitHub**. |
| *Something in it can't be sent. Check the title and details.* | Shorten the title, and remove unusual characters. |
| *It's already sending. Wait a moment.* · *Wait a few seconds, then try again.* | Wait, then send again. |
| *That's 5 sent this hour. Continue on GitHub instead.* | Choose **Continue on GitHub**. |
| *Couldn't make the diagnostic report* | Turn off **Attach diagnostic report** and send, or describe what you saw in the details. |

<h2 id="something-didnt-finish">A panel or an action didn't finish</h2>

| You see | Do this |
| --- | --- |
| *This panel couldn't load. Your notes are kept. Reload this panel or report the problem.* | Choose **Reload this panel**. If it happens again, report it from here. |
| *Couldn't complete this action. Review the result, then try again.* · *Didn't finish* | Check what changed, then run the action again. |

Your notes are kept in every case.

## Related

- [Connect your GitHub account](connect-github.md)
- [Settings explained](settings-explained.md)
- [Fix a problem](fix-a-problem.md)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20Report%20a%20problem)
