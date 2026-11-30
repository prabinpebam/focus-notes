# Help articles and in-app links

The complete plan for Help: every article in its section, what it fixes, the screenshots it needs, and every place in the app that links to it (D-441).

> [!NOTE]
> **TL;DR.** Help grows from 2 finished articles and 9 section pages to **56 articles in seven sections** (D-441; D-442 moved two developer pages to the team docs).
> - **One article per task,** each meeting the [Help article definition of done](../plan/definition-of-done.md#help-article-definition-of-done): task-first steps, screenshots in light and dark from the build, a troubleshooting part, related articles, and links that resolve.
> - **Every problem message** the app can show maps to one *Fix a problem* article and a stable anchor, reached from the message's *How to fix this*.
> - **The app links in by ID** (`help:<article>#<anchor>`) from Settings sections, dialogs, wizard steps and problem messages. Nothing new is added to the writing window.
> - **One showcase dataset** of invented notes, projects and people feeds Help, the product site, the Store and the screenshot tests, so every picture makes sense and none shows anyone's real notes.

## How to read this plan

Each article has a stable **ID**: its file name in `site/help/` without `.md`, so `start-a-project` is `site/help/start-a-project.md`, at `/help/start-a-project/` on the product site (D-442). The ID never changes; a renamed article keeps a redirect at its old address ([Learn more links](site-and-help.md#learn-more-links), HLP-03).

| Column | Meaning |
| --- | --- |
| **Status** | *Planned*: not written yet; *(from …)* names the section page its words move out of. *Draft*: written and on the site, marked **Draft** at its top, not yet checked against every row of the [Help article definition of done](../plan/definition-of-done.md#help-article-definition-of-done) (screenshots still to capture, steps still to follow on the build). *Meets DoD*: every row holds, with evidence. Each article page shows the same status in its first line. |
| **Type** | The content type from the [writing guide](../design/help-writing.md#content-types): getting started, how-to, concept, troubleshooting, reference, FAQ, what's new. |
| **Traces** | The [user-can](spec/user-can.md) statements and requirements the article explains. |
| **Fixes** | The problem message families (`packages/views/messages/en.json` key prefixes) whose *How to fix this* lands on the article. |
| **Scenes** | The screenshot scenes the article needs, each captured light and dark. Scene names are the catalogue's names ([Screenshots](#screenshots-and-the-showcase-data)). |

The section pages in `site/help/` (`get-started.md`, `write.md` and so on) become each section's list of articles: a TL;DR, one line per article, and nothing else.

<h2 id="article-plan">Article plan</h2>

<h3 id="plan-get-started">Get started</h3>

| ID | Article | Type | Status | Traces | Fixes | Scenes |
| --- | --- | --- | --- | --- | --- | --- |
| `install-focus-notes` | Install Focus Notes on Windows | how-to | Done | UC-HELP-01, UC-SAFE-04 | — | `store-page` (the Store listing, a browser capture), `github-release` (the GitHub release page, a browser capture), `first-launch` |
| `start-a-project` | Start a project on this computer or on GitHub | getting started | Draft (waits on in-app link, WP-10.7) | UC-PROJ-01, UC-SETUP-05, UC-CANVAS-01 | `project.new.problem.*` (via `project-setup-stopped`) | `new-project-name`, `new-project-where`, `new-project-look`, `new-project-review`, `new-project-progress`, `project-first-note` |
| `connect-github` | Connect your GitHub account | how-to | Draft (waits on in-app link, WP-10.7) | UC-SETUP-01, UC-SETUP-03 | `toast.signOutFailed` | `settings-account-signed-out`, `sign-in-device-code`, `settings-account-signed-in` |
| `open-a-project-or-file` | Open a project or a file | how-to | Draft (waits on in-app link, WP-10.7) | UC-PROJ-02, UC-PROJ-05, UC-PROJ-08, UC-PROJ-10, UC-PROJ-11 | `file.settings.copyFailed` | `open-dialog`, `open-dialog-pinned`, `file-on-its-own` |
| `is-focus-notes-right-for-me` | Is Focus Notes right for me? | FAQ | Done | UC-HELP-01, UC-OWN-01 | — | `hero-note` |
| `update-focus-notes` | Update Focus Notes | how-to | Draft (H2 needs a real Store install) | UC-HELP-01 | — | — (the Store app's own Library; never captured) |
| `switch-to-the-store-version` | Move from the installer to the Store version | how-to | Draft (H2 needs a real Store install) | UC-HELP-01, UC-OWN-01 | — | — |
| `uninstall-focus-notes` | Uninstall Focus Notes | how-to | Draft (H2 needs a real Store install) | UC-HELP-01, UC-OWN-01 | — | — (Windows Settings; never captured) |

<h3 id="plan-write">Write</h3>

| ID | Article | Type | Status | Traces | Fixes | Scenes |
| --- | --- | --- | --- | --- | --- | --- |
| `format-your-writing` | Format with Markdown shortcuts, the toolbar and / | how-to | Done | UC-FMT-01, UC-FMT-02, UC-FMT-03, UC-FMT-05, UC-BLOCK-01 | `format.link.*` | `toolbar-format`, `slash-menu`, `link-card` |
| `use-focus-mode` | Use focus mode | how-to | Draft (waits on in-app link, WP-10.7) | UC-FOCUS-01, UC-FOCUS-02 | — | `focus-mode-on`, `focus-mode-off` |
| `make-tables` | Make and edit tables | how-to | Done | UC-TABLE-01, UC-TABLE-03, UC-TABLE-05, UC-TABLE-06, UC-TABLE-08 | `table.*` | `table-edit`, `table-menu` |
| `add-images` | Add, edit and describe images | how-to | Done | UC-IMG-01, UC-IMG-02, UC-IMG-03, UC-IMG-05, UC-BLOCK-04 | `image.*` | `image-in-note`, `image-menu`, `image-edit`, `image-caption-ai` |
| `find-and-replace` | Find and replace, in one note or all notes | how-to | Draft (waits on in-app link, WP-10.7) | UC-FIND-02, UC-FIND-04, UC-FIND-05, UC-FIND-06 | `findAll.*` | `find-in-note`, `find-all-notes` |
| `use-actions` | Find anything and run any action with Actions | how-to | Draft (waits on in-app link, WP-10.7) | UC-ACT-01, UC-ACT-02, UC-ACT-07, UC-FIND-01, UC-FIND-03 | `actions.contentMissing`, `spotlight.reason.*`, `actions.reason.*`, `spotlight.copyFailed` | `actions-search`, `actions-help-mode` |
| `change-the-look` | Change the theme, font and text size | how-to | Draft (waits on in-app link, WP-10.7) | UC-THEME-01, UC-THEME-02, UC-THEME-03, UC-THEME-06, UC-THEME-08 | `colors.failing` | `theme-gallery`, `settings-appearance`, `themes-light`, `themes-dark` |
| `customize-the-toolbar` | Choose the actions on your toolbar | how-to | Draft (waits on in-app link, WP-10.7) | UC-CANVAS-05 | `toolbar.customize.*` | `toolbar-customize` |
| `rewrite-with-ai` | Rewrite selected text with AI | how-to | Draft (waits on in-app link, WP-10.7) | UC-RWR-01, UC-RWR-02, UC-RWR-07, UC-RWR-10, UC-RWR-12, HLP-10 | `rewrite.error.*` | `rewrite-prompt`, `rewrite-result` |
| `connect-an-ai-service` | Connect an AI service | how-to | Draft (waits on in-app link, WP-10.7) | UC-RWR-05, UC-RWR-08, UC-RWR-09, HLP-10 | — (failures go to `ai-service-problem`) | `settings-ai-list`, `settings-ai-find`, `settings-ai-test-ok` |
| `print-a-note` | Print a note or save it as a PDF | how-to | Done | UC-SHARE-06 | `toast.printFailed` | `print-preview` |
| `connect-an-ai-agent` | Connect an AI agent with MCP | how-to | Draft (waits on in-app link, WP-10.7) | UC-AGENT-01, UC-AGENT-02, UC-AGENT-03 | `agents.*` | `settings-agents`, `agent-changes` |

<h3 id="plan-organize">Organize your notes</h3>

| ID | Article | Type | Status | Traces | Fixes | Scenes |
| --- | --- | --- | --- | --- | --- | --- |
| `create-notes-and-folders` | Create notes and folders | how-to | Draft (waits on the Files recapture) | UC-FILE-01, UC-FILE-02, UC-FILE-04, UC-FILE-12, UC-PROJ-07 | `newNote.*`, `files.createFailed` | `files-panel`, `new-note-in`, `quick-note` |
| `rename-move-and-delete` | Rename, move and delete notes and folders | how-to | Draft (waits on the Files recapture) | UC-FILE-05, UC-FILE-06, UC-FILE-07, UC-FILE-08, UC-FILE-10 | `files.nameError.*`, `files.moveFailed`, `files.renameFailed`, `files.deleteFailed` (via `file-action-failed`) | `files-menu`, `move-to-picker`, `undo-toast` |
| `restore-a-deleted-note` | Get a deleted note back | how-to | Draft (waits on the Files recapture) | UC-FILE-09 | `deleted.failed`, `files.restoreFailed` | `recently-deleted` |
| `see-earlier-versions` | See and restore an earlier version of a note | how-to | Draft (waits on in-app link, WP-10.7) | UC-SAFE-05 | `history.*` | `history-list`, `history-compare` |
| `import-notes` | Bring files from other apps into a project | how-to | Draft (waits on in-app link, WP-10.7) | UC-FILE-11 | `files.importFailed`, `quick.import.*` | `import-picker` |
| `manage-projects` | Change, remove or delete a project | how-to | Draft (waits on in-app link, WP-10.7) | UC-PROJ-04, UC-PROJ-06, UC-PROJ-12, UC-PROJ-13 | `project.delete.problem.*` (via `delete-project-stopped`), `project.settings.upload*` | `settings-project`, `delete-project-review`, `delete-project-done` |
| `edit-with-other-tools` | Edit your notes with other tools | how-to | Draft (waits on in-app link, WP-10.7) | UC-OWN-01, UC-AGENT-06 | `conflict.titleOutside`, `conflict.outsideAt` | `conflict-outside` |

<h3 id="plan-save">Save and back up</h3>

| ID | Article | Type | Status | Traces | Fixes | Scenes |
| --- | --- | --- | --- | --- | --- | --- |
| `how-saving-works` | How saving and backing up work | concept | Draft (waits on in-app link, WP-10.7) | UC-SAFE-01, UC-SAFE-06 | — | `status-backed-up`, `status-waiting`, `backup-details` |
| `back-up-now` | Back up to GitHub now | how-to | Done | UC-SAFE-01, UC-SAFE-06 | — | `backup-details`, `status-backing-up` |
| `work-offline` | Keep writing offline | how-to | Done | UC-SAFE-03, UC-SAFE-10 | `save.state.offline`, `sync.problem.offline` | `status-offline` |
| `use-another-computer` | Use your notes on another computer | how-to | Done | UC-SETUP-03, UC-SAFE-09 | `project.github.cloneFailed` | `open-from-github` |
| `resolve-a-conflict` | Choose between two versions of a note | how-to | Draft (waits on in-app link, WP-10.7) | UC-SAFE-02 | `conflict.*`, `sync.problem.conflict` | `conflict-view`, `conflict-outside` |
| `get-unsaved-work-back` | Get your words back after a crash | how-to | Draft (waits on in-app link, WP-10.7) | UC-SAFE-01 | `recovered.*`, `recoveryAlert.*` | `recovered-work` |

<h3 id="plan-share">Private notes and sharing</h3>

| ID | Article | Type | Status | Traces | Fixes | Scenes |
| --- | --- | --- | --- | --- | --- | --- |
| `public-and-private-notes` | Public and private notes | concept | Draft (waits on in-app link, WP-10.7) | UC-SHARE-01, UC-FILE-03 | — | `files-public-private` |
| `publish-a-note` | Publish a note to your website | how-to | Draft (waits on in-app link, WP-10.7) | UC-SHARE-01, UC-SHARE-02 | `sharing.publish.problem.*` (via `publishing-stopped`) | `publish-review`, `files-live`, `files-publishing` |
| `turn-on-sharing` | Turn on sharing and invite a person | how-to | Draft (waits on in-app link, WP-10.7) | UC-SHARE-08, UC-SHARE-09, UC-SHARE-12 | `sharing.setup.problem.*`, `sharing.invite.*` (via `sharing-stopped`) | `sharing-setup-review`, `sharing-invite` |
| `share-a-private-note` | Share a private note with a link or a code | how-to | Draft (waits on in-app link, WP-10.7) | UC-SHARE-03, UC-SHARE-05, UC-SHARE-07, UC-IMG-04 | `share.manage.problem.*`, `share.template.problem.*` | `share-review`, `share-ways-in`, `share-copied` |
| `manage-shares` | See, extend and withdraw your shares | how-to | Draft (waits on in-app link, WP-10.7) | UC-SHARE-04 | `share.item.*`, `sharing.listFailed` | `share-details`, `files-shared-icons` |
| `change-your-website` | Change how your website looks | how-to | Draft (waits on in-app link, WP-10.7) | UC-SHARE-10, UC-SHARE-11 | `site.appearance.*`, `site.problem.*` | `site-appearance`, `site-home` |
| `what-focus-notes-can-see` | What Focus Notes can and can't see | concept | Draft (waits on in-app link, WP-10.7) | UC-SHARE-08, UC-READ-01 | — | `share-reader` |

<h3 id="plan-fix">Fix a problem</h3>

Each article starts from the message's exact words, gives the causes in order of likelihood, and fixes each under its own stable anchor (the anchor a *How to fix this* link names). Every problem message family is listed once. Every article whose messages show in the app or the share reader is in the [link map](#link-map) through *How to fix this*, so it stays Draft until WP-10.7 wires those links; *Windows warns about the download* has no message of ours and is done.

| ID | Article | Status | Traces | Fixes (message families) | Scenes |
| --- | --- | --- | --- | --- | --- |
| `git-missing` | Git isn't installed or is too old | Draft (waits on in-app link, WP-10.7) | UC-HELP-05, UC-SETUP-02 | `firstRun.git.missing`, `diagnostics.git.*`, `project.home.offline.noGit` | `problem-git-missing` |
| `cant-sign-in` | Can't sign in to GitHub, or the code doesn't appear | Draft (waits on in-app link, WP-10.7) | UC-HELP-05, UC-SETUP-01 | `firstRun.signIn.problem.*`, `firstRun.signIn.tokenProblem.*`, `firstRun.connect.*`, `account.loginProblem`, `setup.problem.signedOut`, `setup.problem.auth` | `problem-sign-in-expired`, `problem-helper-off` |
| `couldnt-back-up` | Couldn't back up to GitHub | Draft (waits on in-app link, WP-10.7) | UC-HELP-05, UC-SAFE-03, UC-SAFE-10 | `sync.problem.*`, `trigger.syncProblem`, `account.syncProblem`, `commit.*` | `problem-backup-auth` |
| `couldnt-save` | A note couldn't be saved | Draft (waits on in-app link, WP-10.7) | UC-HELP-05, UC-SAFE-01 | `toast.saveFailed`, `trigger.saveProblem`, `save.state.error`, `quick.saveFailed`, `held.failed` | `problem-save-failed` |
| `project-setup-stopped` | Making or opening a project stopped | Draft (waits on in-app link, WP-10.7) | UC-HELP-05, UC-PROJ-01 | `setup.problem.*` (except the folder and sign-in ones), `project.new.*`, `project.open.*`, `project.github.*`, `project.launch.*`, `firstRun.workspace.*` | `problem-setup-stopped` |
| `folder-already-in-use` | That folder already has other files | Draft (waits on in-app link, WP-10.7) | UC-HELP-05, UC-OWN-02 | `setup.problem.folderTaken`, `setup.problem.linkedElsewhere`, `firstRun.workspace.problem.folderTaken`, `firstRun.workspace.problem.notGit`, `firstRun.workspace.problem.notWorkspace` | `problem-folder-taken` |
| `notes-folder-missing` | My notes folder is missing or moved | Draft (waits on in-app link, WP-10.7) | UC-HELP-05, UC-SAFE-08, UC-SAFE-09 | `recover.*`, `project.launch.missing`, `project.launch.missingNote` | `problem-folder-missing` |
| `sharing-stopped` | Sharing or an invitation didn't work | Draft (waits on in-app link, WP-10.7) | UC-HELP-05, UC-SHARE-08, UC-SHARE-09 | `sharing.setup.problem.*`, `sharing.invite.*`, `sharing.sharesUpdate.failed`, `share.progress.*` | `problem-sharing-setup` |
| `publishing-stopped` | A published page isn't live | Draft (waits on the Files recapture and WP-10.7) | UC-HELP-05, UC-SHARE-02 | `sharing.publish.problem.*`, `sharing.publish.follow*`, `site.problem.*`, `files.makePublicFailed`, `files.makePrivateFailed`, `webExport.failed` | `problem-publish-refused` |
| `share-link-wont-open` | A share link or code won't open | Draft (waits on in-app link, WP-10.7) | UC-HELP-05, UC-READ-02 | `share.reader.error*`, `unlock.error.*` | `problem-reader-wrong-code` |
| `ai-service-problem` | The AI service isn't working | Draft (WP-AI.9; waits on in-app link, WP-10.7) | UC-HELP-05, UC-RWR-05, HLP-10 | `ai.error.*`, `ai.test.*`, `ai.key.error`, `ai.scan.*`, `image.ai.failed` | `problem-ai-test-failed` |
| `delete-project-stopped` | Deleting a project stopped | Draft (waits on in-app link, WP-10.7) | UC-HELP-05, UC-PROJ-13 | `project.delete.problem.*`, `project.delete.step.*`, `project.delete.exportFailed`, `remove.failed`, `toast.cleanupFailed`, `toast.workspaceUpdateFailed` | `problem-delete-not-admin` |
| `file-action-failed` | A note or folder couldn't be moved, renamed or opened | Draft (waits on the Files recapture and WP-10.7) | UC-HELP-05, UC-FILE-06, UC-FILE-07 | `files.*Failed`, `files.nameError.*`, `files.reason.*`, `files.deleting.*`, `image.*` read, save, copy and edit failures, `toast.reveal*`, `toast.copy*`, `toast.exportFailed`, `toast.importFailed`, `format.link.copyFailed` | `problem-name-taken` |
| `download-warning` | Windows warns about the download | Done | UC-HELP-05, UC-HELP-01 | — (before the app runs) | — (a Windows dialog; never captured from the screen) |
| `cant-install-from-store` | Can't install from the Microsoft Store | Draft (H2 needs a real Store install) | UC-HELP-05, UC-HELP-01 | — (the Store's own messages, before the app runs) | — (the Store app; never captured) |
| `report-a-problem` | Report a problem or suggest an idea | Draft (waits on in-app link, WP-10.7) | UC-SAFE-07 | `feedback.problem.*`, `diagnostics.failed`, `app.viewFailed`, `task.failed`, `toast.actionFailed` | `feedback-problem`, `feedback-sent` |

<h3 id="plan-reference">Reference</h3>

| ID | Article | Type | Status | Traces | Fixes | Scenes |
| --- | --- | --- | --- | --- | --- | --- |
| `keyboard-shortcuts` | Keyboard shortcuts | reference | Draft (waits on in-app link, WP-10.7) | UC-KEY-01, UC-KEY-02, UC-KEY-03 | `keyboard.*` (conflicts, edit failed) | `settings-keyboard`, `keyboard-conflict` |
| `settings-explained` | Settings explained | reference | Draft (waits on in-app link, WP-10.7) | UC-THEME-02, UC-PROJ-04, UC-SHARE-10 | `toast.settingsFailed`, `toast.previewCarryOverFailed` | one per section: `settings-account`, `settings-project`, `settings-sharing`, `settings-ai-list`, `settings-agents`, `settings-file`, `settings-appearance`, `settings-keyboard`, `settings-about` |
| `where-files-are-kept` | Where Focus Notes keeps your files | reference | Draft (waits on in-app link, WP-10.7) | UC-OWN-01, UC-OWN-02, UC-OWN-03 | — | `files-in-explorer` |
| `whats-new` | What's new | what's new | Done | UC-HELP-03 | — | the release's own scenes |

**Moved to the team docs (D-442):** *Use the command-line tool* and *Open notes with focus-notes:// links* are developer material, now only in [Agents and automation](../architecture/agents.md#command-line-tool); Help doesn't link to them, and `agents.cli.failed` is fixed in place by Settings → Agents.

**Totals:** Get started 8, Write 12, Organize 7, Save and back up 6, Private notes and sharing 7, Fix a problem 16, Reference 4: **60 articles**, of which 11 are *Done* (they meet the [Help article DoD](../plan/definition-of-done.md#help-article-definition-of-done)) and 49 *Draft*, most waiting only on their in-app link (WP-10.7), and 0 *Planned*. Every problem message family in the catalogue is in exactly one *Fixes* cell; a message added later without a row fails the Help check ([the DoD](../plan/definition-of-done.md#help-article-definition-of-done)).

<h2 id="link-map">In-app link map</h2>

Every `help:` ID the app names, the article and anchor it opens, and the surfaces that carry it. Links open through the app's external-link policy (`bridge.openLink`, the system browser, no query string, no referrer). The registry is `HELP_TOPICS` in `packages/core/src/site.ts` (WP-10.7, on `vq-help-links-30nov` for the owner's review): a view names a topic and `help.open` opens it; an unknown topic opens Help home. A problem whose article depends on its cause gets its topic from its view model (`signInHelp`, `setupHelp`, `syncHelp`), so *How to fix this* lands on the cause's anchor. The address is `https://prabinpebam.github.io/focus-notes/help/<ID>/#<anchor>` (`helpPath`, D-442).

**Where links go, and where they never go.** Links sit only on existing surfaces: Settings section headings (*Learn more*), dialogs and wizard steps (*Learn more* in the footer's leading side or the step's description), problem messages (*How to fix this*), and *Help and docs* in the ⋯ menu and Actions. **The writing window is sacred:** no link, button or line is added to the editor, the toolbar, the status or the window's chrome. A problem notification over the writing window gets *How to fix this* only as its existing action slot, and only when it has no other action; it keeps auto-dismissing unless it's already must-read.

| `help:` ID | Opens | Surfaces |
| --- | --- | --- |
| `help:index` | Help home | ⋯ → *Help and docs*; Actions → *Help and docs*; macOS Help menu |
| `help:start-a-project#where` | Where to keep it | New project → step *Where to keep it* |
| `help:start-a-project#look` | Colour and logo | New project → step *Look* |
| `help:start-a-project#if-setup-stops` | If setup stops | New project → progress step, on a stop |
| `help:connect-github#sign-in` | Sign in | Settings → Account (signed out); first run → *Connect* step |
| `help:connect-github#device-code` | The sign-in code | Sign-in device code card |
| `help:open-a-project-or-file` | Open | Open… dialog footer |
| `help:use-focus-mode` | Focus mode | Settings → Appearance → *Focus mode* group |
| `help:change-the-look#themes` | Themes | Theme gallery; Settings → Appearance |
| `help:change-the-look#reading` | Font and size | Settings → Appearance → *Reading* group |
| `help:customize-the-toolbar` | Toolbar | Customize toolbar mode's *Done* bar (outside the writing area, existing bar only) |
| `help:connect-an-ai-service` | Connect | Settings → AI heading |
| `help:rewrite-with-ai` | Rewrite | Settings → AI → *Which one rewrites* group |
| `help:find-and-replace#all-notes` | Find in all notes | Find in all notes panel's empty and failed states |
| `help:use-actions` | Actions | Actions in help mode (`?`) |
| `help:create-notes-and-folders#choose-where` | Choose where to write | New note in… dialog |
| `help:restore-a-deleted-note` | Recently deleted | Recently deleted panel's empty state |
| `help:see-earlier-versions` | History | History view's empty and failed states |
| `help:import-notes` | Import | Import picker |
| `help:manage-projects#delete` | Delete a project | Delete project wizard, first step |
| `help:manage-projects#look` | Colour and logo | Settings → Project |
| `help:how-saving-works` | Backup status | Backup details card |
| `help:resolve-a-conflict` | Conflicts | Conflict view |
| `help:get-unsaved-work-back` | Recovered work | Recovered work card |
| `help:public-and-private-notes` | Public and private | Project intro (*Learn about projects*); Files' Public and Private roots' empty states |
| `help:publish-a-note` | Publish | Publish review dialog |
| `help:turn-on-sharing` | Turn on sharing | Turn on sharing dialog; Settings → Sharing heading |
| `help:share-a-private-note` | Share | Share… dialog |
| `help:manage-shares` | Share details | Share details… dialog |
| `help:change-your-website` | Site appearance | Settings → Sharing → *Site appearance* group |
| `help:what-focus-notes-can-see` | Privacy | Share… dialog's review step; Settings → About |
| `help:report-a-problem` | Feedback | Send feedback form; Settings → About → *Report a problem…* |
| `help:keyboard-shortcuts#conflicts` | Conflicts | Settings → Keyboard, conflicts heading and each conflict row |
| `help:settings-explained#<section>` | That section | Each Settings section without a task article: Account, This file, About |
| `help:where-files-are-kept` | Files on disk | Settings → Project → folder row |
| `help:connect-an-ai-agent` | MCP | Settings → Agents heading |
| `help:edit-with-other-tools` | Outside edits | Conflict view for an outside change |
| `help:<fix article>#<cause>` | The cause's fix | *How to fix this* on every problem message, per the *Fixes* column above; one anchor per cause, named for it (for example `help:couldnt-back-up#signed-out`, `help:cant-sign-in#code-expired`) |

<h2 id="screenshots-and-the-showcase-data">Screenshots and the showcase data</h2>

Every Help screenshot, the product site's scenes, the Store's screenshots and the capture-based tests use **one showcase dataset**: invented projects, notes, people, shares and states that make each scene read as real work and never show anyone's own notes (D-441). The dataset itself is specified by its own page, [Showcase data](../architecture/showcase-data.md) (built in `apps/desktop/e2e/showcase.ts`); this section lists what Help needs from it.

**Waiting for the Files recapture:** *A note or folder couldn't be moved, renamed or opened* (`help-problem-name-taken`) and *A published page isn't live* (`help-problem-publish-refused`) show no screenshot until the Files panel change is approved and those scenes are captured; their figures return then.

Captures follow [Screenshots](site-and-help.md#screenshots): the app's own window (`capturePage`, never the screen), light and dark, 2× where the site uses it, cropped to the window or to one region of it with a consistent frame, at rest with no scrollbar, and at most one highlight. A scene name is `help-<scene>-<light|dark>`, saved as `site/help/media/help-<scene>-<light|dark>.png` (D-442).

**Freshness (H6, WP-10.4):** every scene is mapped in `tools/site/help-scenes.json` to the views, components and messages it shows, and the site check warns about any shot whose sources or messages changed after its capture commit (see [Showcase data → Freshness](../architecture/showcase-data.md#freshness)). The build only warns, but an article with a stale shot doesn't meet H6 until the scene is captured again.

<h3 id="showcase-needs">What the showcase data must provide</h3>

| Need | For articles | Scenes |
| --- | --- | --- |
| **Projects:** three, each with its colour and logo: one on GitHub with Private and Public notes and a live website, one on this computer only, one older public-and-private layout; plus Local notes, pinned items and recent files | `start-a-project`, `open-a-project-or-file`, `manage-projects`, `settings-explained` | `open-dialog`, `open-dialog-pinned`, `settings-project`, `new-project-*` |
| **Notes:** about 15 in nested folders: an essay with headings, a reading list, a garden log with images and captions, journal entries, recipes, a project plan with a table and links between notes, a code block | every *Write* article, `is-focus-notes-right-for-me` | `hero-note`, `toolbar-format`, `slash-menu`, `link-card`, `table-*`, `image-*`, `focus-mode-*`, `find-*`, `actions-*` |
| **A signed-in GitHub account:** an invented name and avatar, never a real person; the signed-out state; a device code mid-sign-in | `connect-github`, `cant-sign-in` | `settings-account-*`, `sign-in-device-code`, `problem-sign-in-expired`, `problem-helper-off` |
| **Backup states:** backed up, saved here with 3 changes waiting, backing up, offline; the backup details card | Save and back up section | `status-*`, `backup-details` |
| **History and recovery:** a note with 5 or more versions; 2 recently deleted notes; recovered words after a crash | `see-earlier-versions`, `restore-a-deleted-note`, `get-unsaved-work-back` | `history-*`, `recently-deleted`, `recovered-work` |
| **Conflicts:** a note changed here and on GitHub, and one changed by another app | `resolve-a-conflict`, `edit-with-other-tools` | `conflict-view`, `conflict-outside` |
| **Publishing:** a published note live, one publishing, one that failed; the website home with its look | `publish-a-note`, `change-your-website`, `publishing-stopped` | `publish-review`, `files-live*`, `files-publishing`, `site-*` |
| **Shares:** a note shared by link, a folder by access code, one with a passcode expiring soon, one withdrawn; an invited person; the share reader open and asking for a code | Sharing section, `share-link-wont-open` | `share-*`, `files-shared-icons`, `sharing-*`, `reader-wrong-code` |
| **AI:** a local service and Copilot connected, an online one whose test failed; a rewrite prompt and its result; an image caption suggestion | `connect-an-ai-service`, `rewrite-with-ai`, `add-images`, `ai-service-problem` | `settings-ai-*`, `rewrite-*`, `image-caption-ai` |
| **Agents:** an MCP agent connected with its permissions and a list of its changes | `connect-an-ai-agent` | `settings-agents`, `agent-changes` |
| **Keyboard:** a custom binding and a conflict | `keyboard-shortcuts` | `settings-keyboard`, `keyboard-conflict` |
| **Problems:** each *Fix a problem* article's first cause shown in its own surface | Fix a problem section | every `problem-*` scene |
| **Feedback:** a filled problem report with its diagnostic report, and the sent state | `report-a-problem` | `feedback-problem`, `feedback-sent` |
| **Themes:** each built-in theme, light and dark, on the same note | `change-the-look` | `theme-gallery`, `themes-*` |

## Related

- [Help article definition of done](../plan/definition-of-done.md#help-article-definition-of-done), and the [Help set](../plan/definition-of-done.md#help-set-definition-of-done) it rolls up to.
- [Product site and help](site-and-help.md): the site, Learn more links and screenshots.
- [Writing help articles](../design/help-writing.md): the voice, content types and templates.
- [Help](https://prabinpebam.github.io/focus-notes/help/): the articles as they stand.
