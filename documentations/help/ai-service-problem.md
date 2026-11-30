# The AI service isn't working

What to do when a rewrite, a caption or **Test connection** fails, starting from what Focus Notes says.

<p><span class="slate-badge slate-badge--warning">Draft</span> Not yet checked against the <a href="#plan/definition-of-done.md#help-article-definition-of-done">Help definition of done</a>: screenshots still to be captured, and steps still to be followed on the build.</p>

> [!NOTE]
> **TL;DR.** Your text is never changed by a failed rewrite or caption. Open **Settings → AI** and choose **Test connection** on the service: it sends one made-up line, never your notes. The message says what to fix, and often adds *The service said: “…”* with the service's own words.

**Applies to:** the desktop app on Windows. Rewrite and captions are desktop only.

## Which message do you see?

| You see | Go to |
| --- | --- |
| *No Writer yet. Add a connection in Settings → AI.* · *That connection is gone.* | [No service chosen](#not-configured) |
| *The service refused the key.* · *This service needs an API key.* · *Enter the key again for the new address.* · *That key can't be used.* · *The key couldn't be saved.* · *Couldn't use the system keychain on this computer.* | [The key](#key) |
| *Couldn't reach the service.* · *Nothing is answering at that address.* · *Couldn't find the service's address.* | [Can't reach the service](#unreachable) |
| *The server doesn't have that model.* · *The service doesn't know that model or address.* · *The service turned the request down.* · *Choose or type a model.* | [The model](#model) |
| *The service is busy or out of quota.* · *The service took too long to answer.* · *The service had a problem.* · *The service couldn't answer.* · *The service stopped with an error.* | [The service is busy or failing](#busy) |
| *Copilot CLI wasn't found on this computer.* · *Copilot's login isn't available to this integration.* | [GitHub Copilot](#copilot) |
| *Use an https:// address, or http://127.0.0.1…* · *The service's secure connection couldn't be verified…* · *The service tried to send the request somewhere else…* · *The service's answer couldn't be read.* | [The address](#address) |
| *Enter the deployment name from Azure.* · *Enter your Cloudflare account ID.* · *You have the most connections allowed.* · *The connection couldn't be saved.* | [A connection field](#fields) |
| *The text is too long for this service.* · *The service sent back no text.* | [The text](#text) |
| *Rewrite needs your OK before it sends text to this connection.* | [Your OK is needed](#consent) |
| *The note changed after capture.* | [The note changed](#stale) |
| *Couldn't write this caption.* | [A caption failed](#caption) |
| *Some apps could not be checked.* · *The scan could not be stopped.* | [Find on this PC didn't finish](#scan) |

<figure class="slate-figure" data-scene="help-problem-ai-test-failed">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="media/help-problem-ai-test-failed-dark.png">
    <img src="media/help-problem-ai-test-failed-light.png" alt="Settings, AI, with an online service's card saying Test failed: The service refused the key. Check it in Settings → AI, and The service said: invalid API key.">
  </picture>
  <figcaption>Test connection shows the service's own words.</figcaption>
</figure>

<h2 id="not-configured">No service chosen</h2>

Open **Settings → AI**, add a service or choose **Find on this PC**, and choose which one rewrites. See [Connect an AI service](connect-an-ai-service.md).

<h2 id="key">The key</h2>

An API key is the password-like code a service gives you. In **Settings → AI**, open the service and paste its key again, in one line, with no spaces. A key never follows an edited address, so a new address needs the key again. Then choose **Test connection**.

<h2 id="unreachable">Can't reach the service</h2>

- **A server on this computer** (Ollama or LM Studio, for example): start it, then test again.
- **An online service:** check you're online, and check the address for typos.

<h2 id="model">The model</h2>

Choose a model from the list in **Settings → AI**, or type its exact name as the service spells it. A local server needs the model downloaded first.

<h2 id="busy">The service is busy or failing</h2>

Wait the time it says, then try again. *Out of quota* means your plan with that service ran out; check your account with them.

<h2 id="copilot">GitHub Copilot</h2>

Focus Notes uses the Copilot command-line tool already on this computer. Install it, then sign in to it in a terminal (`copilot`, then `/login`). Then choose **Find on this PC** again.

<h2 id="address">The address</h2>

Use an `https://` address, or `http://127.0.0.1` or `http://localhost` for a server on this computer. If the secure connection couldn't be verified or the request was redirected, nothing was sent: check the address you were given.

<h2 id="fields">A connection field</h2>

Fill in the field it names. To add another connection when you have the most allowed, remove one first.

<h2 id="text">The text</h2>

Select less text and try again. If the service sent back nothing, your original is unchanged; try again or another service.

<h2 id="consent">Your OK is needed</h2>

The first time you send words to a connection, Focus Notes asks first. Review where your words go, and confirm.

<h2 id="stale">The note changed</h2>

The note changed while the rewrite was being prepared. Your current text is kept. Select the text again and retry.

<h2 id="caption">A caption failed</h2>

Your existing caption is unchanged. Try again, or choose another service that can read images.

<h2 id="scan">Find on this PC didn't finish</h2>

Results found so far are kept. Choose **Find on this PC** again.

## Still stuck?

[Report a problem](report-a-problem.md). The report never includes your notes, your keys or what you sent.

## Related

- [Connect an AI service](connect-an-ai-service.md)
- [Rewrite selected text with AI](rewrite-with-ai.md)
- [Add, edit and describe images](add-images.md#caption-with-ai)

---

*Describes Focus Notes 1.1.0 on Windows. Last updated 30 November 2026.* [Was this helpful? Tell us on GitHub](https://github.com/prabinpebam/focus-notes/issues/new?title=Help%3A%20AI%20service%20problem)
