# Product site and help

The public face of Focus Notes: the page a person lands on before installing, screenshots they can examine, and Help when a task needs more than a sentence. Written for people who write, not people who build software.

> [!NOTE]
> **TL;DR.** The project repository's GitHub Pages site becomes the product site (D-167).
> - **`/` is the landing page,** visual first (D-174): a short headline, a large app scene, featured screenshots, small tiles and downloads. The explanations live in Help.
> - **Help is the product site's `/help/`** (D-442, reversing D-181): built from `site/help/` through the design system, separate from these team docs. 58 planned articles in eight sections ([Help articles and in-app links](help-articles.md), D-441) named by what the reader wants to do, each one a single content type from the [writing guide](../design/help-writing.md).
> - **No browser writing demo** (D-292). `/demo/` and `/app/` retire to the clean website; preserve existing drafts through local recovery first.
> - **The app links into the help centre** by article ID (*Learn more*, *How to fix this*). CI fails on any ID or anchor that doesn't exist.
> - **Screenshots are captured from the release build in CI** with the demo workspace, in light and dark (D-169).
> - **The site follows the app's rules:** the design system's tokens and components, no tracking, no requests to other sites, WCAG 2.2 AA.
>
> Stage MH records the existing product site; MP replaces browser-demo clauses, not the landing/Help/screenshots. The website-only direction and in-app site preview are planned, not deployed by this specification.

## Who it's for

| Reader | Arrives from | Wants |
| --- | --- | --- |
| **Visitor** | A search, a shared link, the repository on GitHub | To know what it is, whether it suits them, and to try it before installing |
| **New writer** | The downloads, the installer, the first run | To get set up without knowing what Git is |
| **Writer** | *Learn more* in the app, a problem message, the Help menu | A plain answer for the thing in front of them, then back to writing |
| **Power user** | The README, the team docs' [Agents and automation](../architecture/agents.md), and Help's *Connect an AI agent with MCP* and *Keyboard shortcuts* | The CLI and `focus-notes://` links stay in the team docs, out of Help (D-442) |

The specification under `/documentations/` stays for people building Focus Notes. The help centre never links to it for a task; a concept article may link to it at the end, as *For the curious*.

## The site's addresses

These are the **product repository's** routes, not every project website's home. A user's project website has its own public home, folder sections/article lists, optional logo, theme/focus controls and article pages, with in-app theme/font/default-size preview: [Published website](../experience/published-site.md). Do not replace the product landing page with an owner-notes feed. Shared-only material is excluded from all public navigation/index counts.

| Address | Serves | Notes |
| --- | --- | --- |
| `/` | [The landing page](#the-landing-page) | Was the owner's Focus Notes app until D-167 |
| `/help/` | [Help](https://prabinpebam.github.io/focus-notes/help/): the home with the seven sections (D-442) | `/help/<section>/` lists a section's articles; `/help/<id>/` is an article |
| `/demo/` | [Retired demo route](#the-demo) | Clean website/download route after existing-draft recovery; no editor |
| `/#download` | Downloads: the landing page's last section (D-184) | The [Microsoft Store listing](#microsoft-store-listing) first, then the latest GitHub Release with its checksums (D-445); the old `/download/` redirects here |
| `/app/` | Retired browser editor (D-292) | Redirect to website; public pages stay at `/n/` |
| `/n/` | The owner's public notes (D-139) | Unchanged |
| `/s/` | The share reader, where share links point | Unchanged: it reads the sealed files from the site's root, as before |
| `/documentations/`, `/schemas/`, `/llms.txt` | The specification, the JSON Schemas, the map for language models | Unchanged |
| `/privacy/` | The privacy statement: nothing is collected | Linked from every page's footer |

<h2 id="the-landing-page">The landing page</h2>

Visual first, in the manner of apple.com's product pages (D-174). Pictures carry the page, and the words are few. If something can be shown, it's shown.

**The source for 1.1.0 (D-437)** is the owner's own framing, quoted with their permission for marketing ("Use this for marketing."): *Distraction free writing, lightweight and fast. Keep it simple, just use it casually to type your notes, OR scale and handle complexities with multiple projects, version controls and collaboration using GitHub. Share a note in private with link and access code, for free with GitHub pages. Publish a note as a website, for free with GitHub pages. Integrate AI editing with local AI models or APIs. Open source with MIT license and free to adapt and use for yourself.* The page keeps their claims and order, tightened to the copy rules; it measures 116 words.

| # | Section | Content |
| --- | --- | --- |
| 1 | **Hero** | One headline of at most 6 words, one line of at most 14 words, Microsoft's *Download from the Microsoft Store* badge with *Or download the installer from GitHub* under it (D-445), and a large desktop scene with a real note open and fully legible. |
| 2 | **Featured sections** | At most 5, in the owner's 1.1.0 order (D-437): keep it simple or scale (projects, Git version control, GitHub collaboration), share a note privately, publish notes as a website, AI editing with local models or APIs. Each has an optional eyebrow (none in 1.1.0), a headline of at most 5 words, one line of at most 14 words, and a large screenshot, or a short loop if motion sells it. |
| 3 | **Tiles** | One grid of small tiles, an icon and at most 4 words each. In 1.1.0: plain Markdown files, works offline, MIT license, nothing tracked. |
| 4 | **Closing** | The open-source section (D-437): one line (*Open source. Free to adapt and use.*) above the tiles, downloads again and one Learn how it works link to Help; no writing demo. |
| 5 | **Download** (`#download`, D-184, D-445) | An eyebrow, a headline (*Free for Windows.*), the *Download from the Microsoft Store* badge, *Or download the installer from GitHub* to the latest release, a caption that the Store version updates itself and the installer isn't signed yet, and *How to install*. Every *Download* on the site goes here. |

**Not on the landing page:** prose paragraphs and bulleted prose. The questions people ask before installing, *Is it for you?* and how it works are help centre articles, reached through *Learn how it works*.

**Limits, checked when the site is built:** at most about 140 words of visible text (D-434; 120 before 1.1.0) outside the navigation and footer, no text block over 20 words, and VVS ≥ 80 (D-127). Every image has alt text, a width and a height. The type is the system's display sans, never the note font. Every claim is true of the release it links to.
<h2 id="microsoft-store-listing">The Microsoft Store listing</h2>

Focus Notes is published in the Microsoft Store (D-202), and the Store is the site's primary download (D-445).

| | |
| --- | --- |
| **Listing** | [Focus Notes in the Microsoft Store](https://apps.microsoft.com/detail/9p8klfpdmhk3) |
| **Product ID** | `9P8KLFPDMHK3` |
| **Address the site uses** | `https://apps.microsoft.com/detail/9p8klfpdmhk3`, with no `hl` or `gl` so the Store picks the visitor's language and market (`SITE_STORE`, `storeUrl` in `site/landing.json`) |
| **Badge** | Microsoft's *Download from the Microsoft Store* artwork, unchanged, from `get.microsoft.com` (en-US light and dark, 161 × 44), kept in `site/media/store-badge-light.svg` and `store-badge-dark.svg` and never loaded from Microsoft. The **SiteBadge** primitive shows the dark one on a light page and the light one on a dark page. |
| **Where it's linked** | The landing page's hero and Download section, every site page's footer, and Help: [Install](https://prabinpebam.github.io/focus-notes/help/install-focus-notes/), Update, Move to the Store version, *Can't install from the Microsoft Store*, *Windows warns about the download* and What's new |
| **The listing's words** | Generated from this site by `tools/release/store-listing.mjs` (`store/listing.en-US.md`); see [Microsoft Store](../plan/microsoft-store.md) |

The site check allows `https://apps.microsoft.com` as a link only; nothing on the site loads from it.

<h2 id="the-help-centre">The help centre</h2>

Help is the product site's `/help/` (D-442): [Help](https://prabinpebam.github.io/focus-notes/help/), built from `site/help/<id>.md` (the home `index.md`, eight section pages and the articles) by `tools/site/build.mjs` through the site's renderer and the design system, with no Slate shell: the `siteHelp` view (breadcrumbs, the TL;DR in a filled band, the article, and a footer with no link to the team docs). It's separate from these team docs: Help never links to the specification, and it's never reviewed through the Slate site. Its articles are written for people who write, in the [writing guide's](../design/help-writing.md) voice.

- **An article's source:** front matter `status` (`draft` or `done`; a section page is `section`), `section` (its section's ID) and `updated`; then Markdown: one H1, a TL;DR quote, headings with stable anchors as `## Title {#anchor}`, keys as code (`Ctrl+/`), and screenshots as `![alt](media/help-<scene>-light.png "caption")`, which the site shows as the light and dark pair from `site/help/media/`.
- **A review build** (`--review`, the owner's review server only) shows each article's status as a banner and the plan's planned articles as stubs. A production build never has either, and a link to an article that isn't written yet keeps its words, unlinked.
- **Old addresses:** `documentations/#help/index.md`, which shipped apps open from *Help and docs*, is kept as one hidden page that sends readers to `/help/`.

### Categories

Seven categories (eight until D-442 moved the developer section out), named by what the reader is trying to do (NN/g: five to eight top-level groups by user goal). The complete list, with each article's traces, the problem messages it fixes, its screenshots and its in-app links, is the [article plan](help-articles.md#article-plan) (D-441); the table below is the original first set, kept for history.

| Category | Articles (first set) |
| --- | --- |
| **Get started** | Get started with Focus Notes · Install Focus Notes on Windows, macOS or Linux · Connect your GitHub account · Try Focus Notes in your browser · Is Focus Notes right for me? |
| **Write** | Write and format with Markdown shortcuts · Use focus mode · Make tables · Find and replace · Use Spotlight to find anything · Change text size, theme and font |
| **Organize your notes** | Create, rename, move and delete notes and folders · Pin the Files panel · Duplicate a note · Restore a deleted note |
| **Save and back up** | How saving and backing up work · Save to cloud now · Work offline · Use your notes on another computer · Resolve a conflict |
| **Private notes and sharing** | Public and private notes · Make a note public or private · Share a private note with an access code · Read your private notes in a browser · What Focus Notes can and can't see |
| **Fix a problem** | Git isn't installed or is too old · Can't connect to GitHub · The sign-in code doesn't appear · Couldn't back up to GitHub · That folder already has other files · Windows SmartScreen or macOS warns about the download · My notes look different on another computer · Report a problem |
| **Reference** | Keyboard shortcuts · Where Focus Notes keeps your files · Settings explained |
| **For developers and AI agents** (removed by D-442) | Connect an AI agent (MCP) moved to Write · Edit your notes with other tools moved to Organize · the command-line tool and `focus-notes://` links are in the team docs |

Plus **What's new** (release notes) and the FAQ, linked from every page's footer.

### Pages

- **The help centre's home:** [Help](https://prabinpebam.github.io/focus-notes/help/), the seven sections, with *Fix a problem* placed prominently.
- **An article:** breadcrumbs, the title, *Applies to*, the body in its content type's shape, then *Related articles*, *Was this helpful?*, the last-updated date and the release it describes.
- **Search:** the docs' own search, in the browser (HLP-09).

<h2 id="learn-more-links">Learn more links</h2>

The app links into the help centre wherever a setting, a step or a message needs more than its one line:

- **The link names an article ID,** for example `help:connect-github#device-code`, in the view document. `packages/views/help-links.json` maps each ID to its article, and the app turns it into `https://prabinpebam.github.io/focus-notes/help/<id>/#<anchor>` (D-442; `helpPath` in `packages/core/src/site.ts`). Until WP-10.7 moves them, the app's *Help and docs* still opens the docs' address (`HELP_URL`), whose hidden page sends readers to `/help/`.
- **Desktop:** links open in the system browser. **In the browser:** links open in a new tab. Both carry no query string, no referrer and no identifier.
- **Every problem message** the app can show gets a *How to fix this* link to its troubleshooting article (HLP-06).
- **Help → Help centre** in the ⋯ menu and Spotlight opens the help centre's home.
- **Every ID, its anchor and the surfaces that carry it** are in the [link map](help-articles.md#link-map) (D-441). Links sit only on existing surfaces; nothing is added to the writing window.
- **The check:** CI fails when a view document names an ID that isn't in the registry, the registry names an article or anchor that doesn't exist, or a link anywhere on the site is broken (HLP-03).

<h2 id="the-demo">The demo</h2>

**Retired, not deferred (D-292).** The implementation inventory below is historical. Future product pages use screenshots/read-only website examples and downloads, never Try the demo, Reset demo or a browser-writing funnel. WEB-01 preserves existing local drafts before removing runtime/routes/caches; it does not clear a visitor's store. Planned; the published site hasn't changed yet.

**Rewrite Help (HLP-10):** [Rewrite selected text with AI](https://prabinpebam.github.io/focus-notes/help/rewrite-with-ai/) and [Connect an AI service](https://prabinpebam.github.io/focus-notes/help/connect-an-ai-service/), linked from [Write](https://prabinpebam.github.io/focus-notes/help/write/). They say Rewrite is desktop only and never advise installing or hosting a model inside Focus Notes.

- **What it is:** the web app built for the demo: the template's starting notes plus about ten sample notes that show focus mode, formatting, a table, folders, a public and a private note, and links between notes.
- **Kept in the browser:** everything stays in the visitor's browser. Nothing is sent anywhere, and nothing needs signing in. *Save to GitHub*, sharing and the vault are shown as they are in the desktop app, but they explain what they'd do there instead of acting.
- **Clearly a demo:** a quiet banner says it's a demo, with *Download* and *Reset demo*. *Reset demo* restores the sample notes.
- **Built from the same code:** the demo is built from the same commit as the release it links to, so it never shows features the release doesn't have.
- **As built (D-177):** the web app's demo build (`vite build --mode demo`, `apps/web/dist-demo/`), which the site's builder places at `/demo/` (`--demo`) in place of the placeholder page, in the same Pages run as `/app/`. Its notes live in their own IndexedDB database (`focus-notes-demo`), never the web app's, and it reads nothing from the site: no `/n/`, no vault. On the first visit it writes the sample notes (`apps/web/src/demo/notes.ts`: the screenshots' essay, garden, journal, project and recipe notes, a welcome note and a formatting tour) under a **Private** and a **Public** root, and opens on the welcome note at its top, the caret at the start of its title, so focus mode shows its first lines at full contrast (again after *Reset demo*). It opens light, whatever the system's setting, until the visitor chooses. The banner is three of the design system's small buttons in the bottom corner: *Download* (primary, to the site's downloads), *Reset demo* and a quiet *Demo: notes stay in this browser* (it says what the desktop app does instead). *Reset demo* empties the demo's database, writes the sample notes again, and starts the app again. A new note goes in the Private root (D-171).
- **Not yet (D-177):** *Save to GitHub*, sharing and the vault shown as in the desktop app with their explanations; until then the banner's *Demo* pill explains them.

## Screenshots

Desktop scenes of the app with the demo workspace (D-169, D-176). From D-441 the demo workspace is the one **showcase dataset** shared by Help, this site, the Store and the screenshot tests; what Help needs from it is in [Screenshots and the showcase data](help-articles.md#screenshots-and-the-showcase-data).

- **The window alone:** the app's own window at its real size, its rounded corners kept, shown large, with a soft shadow under it, or a soft glow for a dark window on a dark page (D-176).
- **No banding:** served as AVIF 4:4:4 with a WebP fallback, at 1440 and 720 pixels wide, with width and height set. Quality wins over size.
- **Light and dark** (D-437, amending D-176): every landing scene has both variants, and the visitor's setting picks one.
- **The scenes** (D-437): the hero (*On writing slowly* open in the editor, focus mode off), Open with the showcase's projects, Share details over *Lisbon trip*, the essay published on Maya Chen's Notebook website (Sepia and Dusk, a serif font, from `apps/web/e2e/website-catalog.spec.ts`), and Rewrite with AI over a selected paragraph with a model on this computer. Every app scene is in the showcase's **Notebook** project.
- **No scrollbar** in any scene: each is captured at rest, the pointer away and nothing scrolling, when the app's minimal scrollbar is hidden.
- **The same sample notes** throughout: an essay, a reading list, a garden, a journal, projects and recipes, written for the demo and never anyone's own.
- **At most one highlight** where the reader must look.
- **Alt text** that says what the image shows, and a caption when it adds something.
- **Kept current:** `apps/desktop/e2e/site-catalog.spec.ts` captures the window (`webContents.capturePage`, never the screen) and `tools/site/scenes.py` cuts it out and encodes it. On CI the screenshot catalogue can regenerate them for each release (`tools/review/catalogs.mjs`, a `site` catalogue). A check will fail if a view a screenshot shows changed after the screenshot was taken.

<h2 id="how-the-site-is-built">How the site is built</h2>

As built in WP-10.1 (HLP-08). The landing page's words are a draft for WP-10.5, the help centre has its categories but no articles yet (WP-10.2, WP-10.3), and `/demo/` is a placeholder until WP-10.6.

- **Content in `site/`:** `landing.json` is the landing page (D-174): the headline, its line, the hero's screenshot, the featured sections with their stable anchors (`start`, then each feature's ID, then `get-focus-notes`, then `download`), and the closing line. The tiles, buttons and downloads are in its view document. `privacy.md` and `demo.md` are plain pages; downloads are the landing page's last section, not a page (D-184). Support Help is in `help/`: its articles, section pages and home, with their screenshots in `help/media/` (D-442). Screenshots go in `media/`, from the `site` catalogue (`apps/desktop/e2e/site-catalog.spec.ts`): a curated demo workspace, the app's own window captured with `webContents.capturePage`, light and dark, as WebP.
- **The design system, as the public pages use it (D-114):** core turns the Markdown into view models (`packages/core/src/site.ts`), and two view documents render them: `siteLanding` and `sitePage` (IA-VIEW-SITE). Their components are **SitePage**, **SiteSection**, **SiteLink**, **SiteText**, **SiteFigure** and **SiteGrid**, with **NoteContent** for the plain pages' words, and their words outside the content are messages. There's no hand-written HTML or CSS.
- **The renderer and the builder:** `apps/web/site/render.ts` is built to `apps/web/dist-site/` with the site's stylesheet and fonts. `tools/site/build.mjs` renders every page at its address, including Help at `/help/` and `/help/<id>/` (D-442; `--review` adds statuses and planned stubs for the owner's review server only), copies `media/` and `help/media/`, and places the owner's app at `/app/` and the share reader at `/s/`.
- **The owner's app at `/app/`:** the web app's build also makes `dist-app/`, the same app reading the notes and sealed files from the folder above it. They stay at the site's root, where `/n/` and `/s/` have always found them, so no published address changes. Notes written in the browser stay too, because the site's origin is the same. The app never had addresses of its own below `/` (no routes, no service worker), so nothing needs a redirect: a bookmark of `/` opens the landing page, whose footer links to `/app/`.
- **Light and dark** follow the visitor's setting, and every page is readable at 320 px.
- **Nothing from another origin:** the pages have no script, and their Content-Security-Policy allows only the site's own styles, fonts and pictures. The builder fails when a page links to an address the site doesn't have, to a missing anchor, or to any other site than GitHub, or names another origin anywhere else.
- **Checked in CI:** the builder's tests (`tools/test/site-build.test.mjs`, `packages/core/test/site.test.ts`) and the site journey (`apps/web/e2e/site.spec.ts`). The journey builds the site with a fixture instance and checks every page with axe in light and dark, with no request to another origin. It also checks the landing page's LCP, INP and CLS on a throttled profile (PRF-12), and that the app at `/app/`, `/n/` and `/s/` still work.

## Quality and done

Each article meets the [help article definition of done](../plan/definition-of-done.md#help-article-definition-of-done) before it's published, and Help as a whole meets the [Help set definition of done](../plan/definition-of-done.md#help-set-definition-of-done) (D-441). The site as a whole meets HLP-01 to HLP-09, PRV-01, A11Y-01 and PRF-12 in CI. A usability check with five people who have never used Git, who must complete *Get started* and *Can't connect to GitHub* using only the articles, closes the stage.
