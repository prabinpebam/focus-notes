# Connect your GitHub account

<p><span class="slate-badge slate-badge--warning">Draft</span> Not yet checked against the <a href="#plan/definition-of-done.md#help-article-definition-of-done">Help definition of done</a>: screenshots still to be captured, and steps still to be followed on the build.</p>

Sign in to GitHub so Focus Notes can back up your projects and share your notes.

> [!NOTE]
> **TL;DR.** Open **Actions** (<kbd>Ctrl</kbd>+<kbd>/</kbd>), type *sign in* and choose **Sign in to GitHub…**. If this computer is already signed in, choose **Continue as** your name. Otherwise choose **Connect to GitHub**, copy the code, paste it on the GitHub page that opens, and approve. Focus Notes never sees your password.

**Applies to:** the desktop app on Windows. **You need:** a GitHub account. GitHub is a free website that stores files for you; [create a free account](https://github.com/signup) if you don't have one.

GitHub is optional. Without it, projects stay [on this computer only](start-a-project.md#where).

<h2 id="sign-in">Sign in</h2>

1. Press <kbd>Ctrl</kbd>+<kbd>/</kbd> to open **Actions**, type *sign in* and choose **Sign in to GitHub…**. You can also open **Settings → Account**.
2. Wait while Focus Notes checks this computer. Git's sign-in helper (the part of Git that keeps your GitHub sign-in) may already know you.
3. If it says **You're connected** and shows your account, choose **Continue as** your name. You're done. **Use a different account** signs in as someone else.
4. Otherwise choose **Connect to GitHub** and follow [Enter the code on GitHub](#device-code).

<figure class="slate-figure" data-scene="help-settings-account-signed-out">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="media/help-settings-account-signed-out-dark.png">
    <img src="media/help-settings-account-signed-out-light.png" alt="Settings, Account, signed out, with the Connect your GitHub account card and its Connect to GitHub button.">
  </picture>
  <figcaption>Connect from Settings → Account.</figcaption>
</figure>

<h2 id="device-code">Enter the code on GitHub</h2>

1. Focus Notes shows a short code under **Enter this code on GitHub**. Choose **Copy**; your browser opens GitHub's device page.
2. Sign in to GitHub there if it asks.
3. Paste the code and choose **Continue**.
4. Choose **Authorize** to let Git on this computer use your account.
5. Go back to Focus Notes. It says **Waiting for you to approve on GitHub…** until you approve, then shows your account.

<figure class="slate-figure" data-scene="help-sign-in-device-code">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="media/help-sign-in-device-code-dark.png">
    <img src="media/help-sign-in-device-code-light.png" alt="The Enter the code on GitHub step, showing an eight-character code with a Copy button and Waiting for you to approve on GitHub under it.">
  </picture>
  <figcaption>The code is only for this sign-in and expires after a few minutes.</figcaption>
</figure>

**Result:** **Settings → Account** shows your GitHub account and how you're signed in. Git on this computer uses the same sign-in, in Focus Notes and in your terminal.

<figure class="slate-figure" data-scene="help-settings-account-signed-in">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="media/help-settings-account-signed-in-dark.png">
    <img src="media/help-settings-account-signed-in-light.png" alt="Settings, Account, signed in as an example account, with its avatar and Signed in through Git Credential Manager under it.">
  </picture>
  <figcaption>Signed in, and how.</figcaption>
</figure>

<h2 id="other-ways">Other ways to sign in</h2>

- **Sign in in the browser instead** opens a GitHub sign-in window in place of the code.
- **Use a token instead** lets you paste a personal access token (a password-like key you make on GitHub). **Create a token on GitHub** opens the page to make one; create it for *All repositories*, then paste it. Git keeps it, not Focus Notes. Use this only if the other ways don't work for you.

<h2 id="sign-out">Sign out</h2>

Open **Settings → Account** and choose **Sign out…**. Signing out removes the sign-in from this computer. To revoke it fully, remove it in your GitHub settings too. Your notes stay on this computer and on GitHub.

## If something goes wrong

- **Install the sign-in helper** or **Turn on the sign-in helper** appears: Git's sign-in helper is missing or turned off. Follow the steps on that screen, then choose **Check for the helper app again**.
- **The code doesn't appear, or it expired:** start again from step 1; each try gets a new code.
- **You're offline:** connect to the internet, then try again. You can keep writing meanwhile.
- **Couldn't sign out of GitHub. Try again.** Choose **Sign out…** again. Your notes aren't affected.

For every sign-in message, see *Can't sign in to GitHub, or the code doesn't appear* in [Fix a problem](fix-a-problem.md).

## Related

- [Start a project on this computer or on GitHub](start-a-project.md)
- [How saving and backing up work](how-saving-works.md)
- [Settings explained](settings-explained.md)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20Connect%20your%20GitHub%20account)
