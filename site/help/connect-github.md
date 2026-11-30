---
status: draft
section: get-started
updated: 2026-11-30
---
# Connect your GitHub account

Sign in to GitHub so Focus Notes can back up your projects and share your notes.

> **TL;DR.** Open **Actions** (`Ctrl+/`), type *sign in* and choose **Sign in to GitHub…**. If this computer is already signed in, choose **Continue as** your name. Otherwise choose **Connect to GitHub**, copy the code, paste it on the GitHub page that opens, and approve. Focus Notes never sees your password.

**Applies to:** the desktop app on Windows. **You need:** a GitHub account. GitHub is a free website that stores files for you; [create a free account](https://github.com/signup) if you don't have one.

GitHub is optional. Without it, projects stay [on this computer only](../start-a-project/#where).

## Sign in {#sign-in}

1. Press `Ctrl+/` to open **Actions**, type *sign in* and choose **Sign in to GitHub…**. You can also open **Settings → Account** and choose **Sign in…**.
2. Wait while Focus Notes checks this computer. Git's sign-in helper (the part of Git that keeps your GitHub sign-in) may already know you.
3. If it says **You're connected** and shows your account, choose **Continue as** your name. You're done. **Use a different account** signs in as someone else.
4. Otherwise choose **Connect to GitHub** and follow [Enter the code on GitHub](#device-code).

![Settings, Account: GitHub, You're signed out of Focus Notes, with the Sign in button.](media/help-settings-account-signed-out-light.png "Sign in from Settings → Account.")

## Enter the code on GitHub {#device-code}

1. Focus Notes shows a short code under **Enter this code on GitHub**. Choose **Copy code and open GitHub**: it copies the code and opens GitHub's device page.
2. Sign in to GitHub there if it asks.
3. Paste the code and choose **Continue**.
4. Choose **Authorize** to let Git on this computer use your account.
5. Go back to Focus Notes. It says **Waiting for you to approve on GitHub…** until you approve, then shows your account.

![Enter the code on GitHub, showing the code WDJB-MJHT with Copy code and open GitHub, Cancel, and Waiting for you to approve on GitHub.](media/help-sign-in-device-code-light.png "The code is only for this sign-in and runs out after a few minutes.")

**Result:** **Settings → Account** shows your GitHub account and how you're signed in. Git on this computer uses the same sign-in, in Focus Notes and in your terminal.

![Settings, Account: signed in as Maya Chen, @maya-chen, with the GitHub mark, through Git Credential Manager, with Switch account, Sign out and Manage access on GitHub.](media/help-settings-account-signed-in-light.png "Signed in, and how.")

## Other ways to sign in {#other-ways}

- **Sign in in the browser instead** opens a GitHub sign-in window in place of the code.
- **Use a token instead** lets you paste a personal access token (a password-like key you make on GitHub). **Create a token on GitHub** opens the page to make one; create it for *All repositories*, then paste it. Git keeps it, not Focus Notes. Use this only if the other ways don't work for you.

## Sign out {#sign-out}

Open **Settings → Account** and choose **Sign out…**. **Switch account** signs in as someone else, and **Manage access on GitHub** opens GitHub's page for this sign-in. Signing out removes the sign-in from this computer. To revoke it fully, remove it in your GitHub settings too. Your notes stay on this computer and on GitHub.

## If something goes wrong

- **Install the sign-in helper** or **Turn on the sign-in helper** appears: Git's sign-in helper is missing or turned off. Follow the steps on that screen, then choose **Check for the helper app again**.
- **The code doesn't appear, or it expired:** start again from step 1; each try gets a new code.
- **You're offline:** connect to the internet, then try again. You can keep writing meanwhile.
- **Couldn't sign out of GitHub. Try again.** Choose **Sign out…** again. Your notes aren't affected.

For every sign-in message, see *Can't sign in to GitHub, or the code doesn't appear* in [Fix a problem](../fix-a-problem/).

## Related

- [Start a project on this computer or on GitHub](../start-a-project/)
- [How saving and backing up work](../how-saving-works/)
- [Settings explained](../settings-explained/)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20Connect%20your%20GitHub%20account)
