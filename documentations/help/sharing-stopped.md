# Sharing or an invitation didn't work

What to do when turning on sharing, making or updating a share, or inviting a person stops.

<p><span class="slate-badge slate-badge--warning">Draft</span> Not yet checked against the <a href="#plan/definition-of-done.md#help-article-definition-of-done">Help definition of done</a>: screenshots still to be captured, and steps still to be followed on the build.</p>

> [!NOTE]
> **TL;DR.** When sharing stops, your notes stay private and your draft is kept. The step that stopped says why. Most often you're offline, signed out of GitHub, or GitHub asked you to wait. Fix that, then choose **Retry**: it carries on from the step that stopped.

**Applies to:** the desktop app on Windows, in a project on GitHub.

## Which message do you see?

| You see | Go to |
| --- | --- |
| *Can't reach GitHub. Your notes stay private.* · *You're offline. Your share will publish when you're back online.* · *Can't reach GitHub. Reconnect, then retry…* | [You're offline](#offline) |
| *Sign in to GitHub in Settings → Account, then retry.* · *Sign in to GitHub again to publish this share.* | [Signed out](#signed-out) |
| *GitHub asked us to wait.* | [GitHub asked to wait](#rate-limited) |
| *GitHub refused to set up the site.* | [GitHub refused](#refused) |
| *A repository with that name already exists and isn't a Focus Notes site.* | [The site's name is taken](#taken) |
| *GitHub's build of your website failed twice…* · *GitHub hasn't put your website up yet.* · *Your website's repository kept changing on GitHub…* | [Your website didn't go up](#website) |
| *GitHub hasn't confirmed the invitation.* | [The invitation isn't confirmed](#invitation) |
| *Couldn't update your share with your latest changes.* | [A share didn't update](#share-update) |
| *Stopped at “…”. The steps before it are done and kept.* · *Sharing couldn't finish. Your draft is kept.* · *Sharing couldn't be turned on.* · *Couldn't save that. Try again.* | [A step stopped](#step-stopped) |
| *Choose a link, a passcode, or both.* · *Use 16 or more characters…* · *That passcode is too easy to guess.* · *Pick at least one note or folder.* · *Choose how long it works.* · *Choose a day within a year.* · *An access code couldn't be prepared.* · *Contents couldn't be counted.* | [Something in the form needs changing](#form) |
| *Write a message.* · *Keep it to 2,000 characters and 20 lines.* · *…isn't a placeholder.* · *Add {link}… so people can open the share.* · *Remove hidden or control characters…* | [The share message needs changing](#message) |
| *Couldn't list shared items.* · *Couldn't read who has access.* · *Couldn't prepare this preview.* · *Couldn't save these site choices.* | [A list or preview couldn't be read](#list) |

<figure class="slate-figure" data-scene="help-problem-sharing-setup">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="media/help-problem-sharing-setup-dark.png">
    <img src="media/help-problem-sharing-setup-light.png" alt="Turn on sharing with two steps ticked and Upload your site stopped, saying GitHub asked us to wait. Your notes stay private. Retry in a few minutes.">
  </picture>
  <figcaption>Done steps stay done; Retry carries on.</figcaption>
</figure>

<h2 id="offline">You're offline</h2>

Reconnect, then choose **Retry**. A share made offline publishes by itself when you're back online; choose the same Copy again to copy it.

<h2 id="signed-out">Signed out</h2>

Open **Settings → Account**, [connect again](connect-github.md#sign-in), then choose **Retry**. Your draft is kept.

<h2 id="rate-limited">GitHub asked to wait</h2>

GitHub limits how fast an account can make changes. Wait a few minutes, then choose **Retry**.

<h2 id="refused">GitHub refused</h2>

Your GitHub account can't create or change public repositories (an organisation's rules, or a sign-in that doesn't cover them). Check on GitHub that you can make a public repository, [sign in again](connect-github.md#sign-in) if needed, then choose **Retry**.

<h2 id="taken">The site's name is taken</h2>

Your account has a repository with your website's name that isn't a Focus Notes site. Rename or delete that repository on GitHub, then choose **Retry**. Focus Notes never writes into it.

<h2 id="website">Your website didn't go up</h2>

GitHub Pages (GitHub's free website service) builds your site after each change. Sometimes a build fails or takes a long time. Wait a few minutes, then choose **Retry**. If your notes also backed up to the same repository during the upload, Focus Notes uploads again on top by itself.

<h2 id="invitation">The invitation isn't confirmed</h2>

GitHub didn't say whether the invitation arrived. Choose **Retry**: it checks first, so the person isn't invited twice.

<h2 id="share-update">A share didn't update</h2>

The share still shows the previous version of the note. It tries again after your next change, or choose **Retry** on the notification.

<h2 id="step-stopped">A step stopped</h2>

The steps before it are done and kept. Choose **Retry** to carry on. If it stops at the same step again, check the message for that step above.

<h2 id="form">Something in the form needs changing</h2>

The message says what to change: turn on a link or an access code, use a longer or less guessable passcode (a few unrelated words work well), pick at least one note, or choose an expiry within a year. For an access code that couldn't be prepared, choose **New words** again.

<h2 id="message">The share message needs changing</h2>

The **Share information** message in **Settings → Sharing** needs words, at most 2,000 characters and 20 lines, only placeholders from the list, and `{link}` or `{site}` with `{accessCode}` so people can open the share.

<h2 id="list">A list or preview couldn't be read</h2>

Nothing changed. Choose **Retry**.

## Still stuck?

[Report a problem](report-a-problem.md). The report names the step that stopped, never your notes.

## Related

- [Share a private note with a link or a code](share-a-private-note.md)
- [See, extend and withdraw your shares](manage-shares.md)
- [A published page isn't live](publishing-stopped.md)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20Sharing%20stopped)
