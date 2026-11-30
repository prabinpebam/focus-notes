---
status: draft
section: fix-a-problem
updated: 2026-11-30
---
# A published page isn't live

What to do when publishing a note, unpublishing it, or changing your website's look doesn't finish.

> **TL;DR.** A note's globe in Files says whether its page is live: amber while GitHub Pages works, red with the reason if it isn't. Most reasons clear with **Retry publish** once you're online and signed in. If publishing stopped because the page would quote a private note, nothing was published.

**Applies to:** the desktop app on Windows, in a project with sharing turned on.

## Which message do you see?

| You see | Go to |
| --- | --- |
| *Not live yet · you're offline* · *You're offline. Nothing was published.* · *Can't reach GitHub. Reconnect, then retry.* · *You're offline, so your published note's old page is still live.* | [You're offline](#offline) |
| *Not live yet · you're signed out of GitHub* · *Sign in to GitHub again, then try again. Nothing was published.* | [Signed out](#signed-out) |
| *Not live yet · GitHub didn't allow the update* · *GitHub didn't allow the change to your site.* · *GitHub refused to update your website's repository.* | [GitHub didn't allow it](#refused) |
| *Not live yet · it quotes a private note* · *Publishing stopped: the site would include text from your private notes.* | [It quotes a private note](#leak) |
| *Not live yet · GitHub Pages couldn't build your site* · *…failed twice, so it isn't published yet.* · *GitHub's build of your website failed twice. Your website keeps its old look…* | [GitHub Pages couldn't build it](#pages) |
| *Not live yet · GitHub Pages didn't show the change within 10 minutes* · *GitHub didn't finish updating your site.* · *GitHub still hasn't updated your site after an hour.* | [GitHub Pages is slow](#slow) |
| *An image in this note can't be published.* | [An image can't be published](#media) |
| *What's in this folder changed.* | [The folder changed](#scope) |
| *Your site is already being updated.* · *GitHub asked us to wait.* · *Your website's repository kept changing on GitHub…* | [Wait, then try again](#busy) |
| *Sharing isn't set up for this project.* · *Publishing to your site isn't available here.* | [Sharing isn't on](#unconfigured) |
| *Couldn't move your published note to its new address.* | [A renamed note's page didn't move](#follow) |
| *Couldn't publish …* · *Couldn't unpublish …* · *Couldn't update your site.* · *Your website's look couldn't be changed.* · *Not live yet · the website couldn't be updated* · *Couldn't export your drafts.* | [Something else stopped it](#other) |

![Files with a red globe on the essay On slow mornings, and its tooltip saying Not live yet, GitHub Pages couldn't build your site, with Retry publish and View on GitHub in its menu.](media/help-problem-publish-refused-light.png "The globe says why the page isn't live.")

## You're offline {#offline}

Nothing was published, or the old page stays live. Reconnect, then choose **Retry publish** in the note's menu.

## Signed out {#signed-out}

[Connect your GitHub account](../connect-github/#sign-in) again, then choose **Retry publish**.

## GitHub didn't allow it {#refused}

Your account can no longer change your website's repository (its permissions changed, or your sign-in doesn't cover it). Check on GitHub that you can still push to it, [sign in again](../connect-github/#sign-in), then retry.

## It quotes a private note {#leak}

Focus Notes checks every page before it goes public. This one would have included words from a private note (a quote or an embedded note), so nothing was published. Remove the private text from the note, or make that other note public too, then publish again.

## GitHub Pages couldn't build it {#pages}

Choose **View on GitHub** to see GitHub's build log, then **Retry publish**. Builds sometimes fail on GitHub's side and work on the next try. Your notes are never affected.

## GitHub Pages is slow {#slow}

Your change is saved on GitHub; the page just hasn't updated yet. Focus Notes keeps checking, even after a restart. Choose **Retry publish** if it's been over an hour.

## An image can't be published {#media}

Published pages take JPEG or PNG images saved in this project. Replace the image with a JPEG or PNG ([Replace image…](../add-images/#copy-replace-save)), then publish again.

## The folder changed {#scope}

Notes were added to or removed from the folder after you reviewed it. Open **Publish** again to confirm what goes on your site.

## Wait, then try again {#busy}

Another update to your site is running, or GitHub asked to wait. Try again in a few minutes.

## Sharing isn't on {#unconfigured}

Turn on sharing in **Settings → Sharing**, then publish again.

## A renamed note's page didn't move {#follow}

Its old page is still live. Choose **Retry** on the notification.

## Something else stopped it {#other}

Nothing changed on your site. Choose **Retry publish** or **Retry**. If it keeps failing, [report a problem](../report-a-problem/).

## Still stuck?

[Report a problem](../report-a-problem/). The report names the step that stopped, never your notes.

## Related

- [Sharing or an invitation didn't work](../sharing-stopped/)
- [See, extend and withdraw your shares](../manage-shares/#published)
- [Can't sign in to GitHub, or the code doesn't appear](../cant-sign-in/)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20Published%20page%20not%20live)
