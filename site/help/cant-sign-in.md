---
status: draft
section: fix-a-problem
updated: 2026-11-30
---
# Can't sign in to GitHub, or the code doesn't appear

What to do when connecting to GitHub stops, the code runs out of time, or Focus Notes says your sign-in stopped working.

> **TL;DR.** Most sign-in problems clear by starting again: open **Settings → Account** and connect. A code that ran out of time just needs a new one. If Focus Notes says there's *nowhere safe to keep the sign-in*, Git's sign-in helper is missing or turned off. Your notes are always kept on this computer meanwhile.

**Applies to:** the desktop app on Windows.

## Which message do you see?

| You see | Go to |
| --- | --- |
| *The code ran out of time. Try again.* | [The code expired](#code-expired) |
| *Connecting didn't finish. Try again when you're ready.* · *Connecting didn't finish. Try again.* | [Connecting didn't finish](#didnt-finish) |
| *Can't reach GitHub. Check your internet connection, then try again.* · *Can't reach GitHub, so the token was cleared.* | [You're offline](#offline) |
| *GitHub didn't accept that. Connect again.* · *GitHub didn't accept that token, so it was cleared.* · *That didn't work, so the token was cleared.* | [GitHub didn't accept it](#not-accepted) |
| *There's nowhere safe to keep the sign-in.* · *Install the sign-in helper* · *There's nowhere safe to keep it, so it was cleared.* | [The sign-in helper is missing](#no-helper) |
| *Git's sign-in helper is turned off in your Git settings.* · *Turn on the sign-in helper* | [The sign-in helper is turned off](#helper-off) |
| *Not backed up · sign in to GitHub* · *Your notes aren't being backed up: GitHub sign-in stopped working.* · *GitHub didn't accept your sign-in. Sign in again, then retry.* · *Git isn't signed in to GitHub on this computer.* · *@name · Not synced* | [Your sign-in stopped working](#signed-out) |

![Connect your GitHub account, saying The code ran out of time. Try again., with Connect to GitHub and Back.](media/help-problem-sign-in-expired-light.png "An expired code only needs a new one.")

## The code expired {#code-expired}

Each code lasts a few minutes. Choose **Connect to GitHub** again for a new code, then follow [Enter the code on GitHub](../connect-github/#device-code). Paste it soon after it appears.

## Connecting didn't finish {#didnt-finish}

You closed GitHub's page, chose **Cancel** on GitHub, or the approval didn't arrive.

1. Choose **Connect to GitHub** again.
2. On GitHub's page, choose **Authorize**, and wait until Focus Notes shows your account.

If the code doesn't appear at all, choose **Sign in in the browser instead**.

## You're offline {#offline}

Check that you can open [github.com](https://github.com) in your browser. If you're on a work or school network, it may block GitHub's sign-in pages; try another network. Then try again. A token you pasted was cleared for safety; paste it again.

## GitHub didn't accept it {#not-accepted}

- **With a code:** start again for a new code.
- **With a token:** the token is wrong, expired, or doesn't cover your repositories. On GitHub, make a new one for **All repositories**, with **Create a token on GitHub**, and paste the whole token.

## The sign-in helper is missing {#no-helper}

Focus Notes keeps your GitHub sign-in in Git's sign-in helper (Git Credential Manager on Windows), never in its own files.

1. Choose **Install the sign-in helper**. It opens the helper's download page.
2. Install it with its suggested choices.
3. Go back to Focus Notes and choose **Check again**, then connect.

## The sign-in helper is turned off {#helper-off}

Your Git settings tell Git not to use a sign-in helper.

1. Open **Terminal** or **PowerShell**.
2. Run `git config --global credential.helper manager`.
3. Go back to Focus Notes and check again, then connect.

## Your sign-in stopped working {#signed-out}

GitHub stopped accepting the sign-in on this computer: it was revoked, it expired, or your password changed. Your notes are saved here, and backups wait.

1. Open **Settings → Account**.
2. Connect again, and follow [Sign in](../connect-github/#sign-in).

**Result:** the status goes back to **Backing up…**, then **Backed up**, and anything waiting is sent.

![Install the sign-in helper, saying There's nowhere safe to keep the sign-in. Install the sign-in helper, then try again; with Install the sign-in helper, Check again and Back.](media/help-problem-helper-off-light.png "The screen says what's missing and how to fix it.")

## Still stuck?

[Report a problem](../report-a-problem/). The diagnostic report says which sign-in helper Git uses, never your password or token.

## Related

- [Connect your GitHub account](../connect-github/)
- [Couldn't back up to GitHub](../couldnt-back-up/)
- [Git isn't installed or is too old](../git-missing/)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20Can't%20sign%20in)
