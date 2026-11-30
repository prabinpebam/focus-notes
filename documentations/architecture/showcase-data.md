# Showcase data: one invented workspace for every screenshot

The showcase is the one set of invented content that every picture of Focus Notes is taken from: the Microsoft Store listing, the product site, Help articles, and the review and test captures. One source means a screenshot in Help, on the site and in the Store shows the same notes, the same projects and the same person (D-441).

> [!NOTE]
> **TL;DR.** The data lives in [`apps/desktop/e2e/showcase.ts`](../../apps/desktop/e2e/showcase.ts): a person (Maya Chen, a fake GitHub account), four projects in their own colours and logos, about fifteen notes in folders that use every block the editor shows, generated pictures, two recently deleted notes, a shared and a published note, an AI rewrite over a local fake model, the theme cascade, and the problems Help explains. Everything is invented and nothing leaves the computer. `scene-capture.ts` and `scene-sharing.ts` launch the app on it; the `store`, `site` and `showcase` catalogues capture it. To add a state, add its data here and its scene to the showcase catalogue.

## What's in it

| Part | Export | What it holds |
| --- | --- | --- |
| The person | `SHOWCASE_ACCOUNT` | Maya Chen, `maya-chen` (id 4207), on the fake GitHub; `picture()` draws her profile picture |
| The main project | `SCENE_PROJECT`, `SCENE_NOTES`, `SCENE_SITE` | **Notebook**, green, book logo: a Private + Public project on `maya-chen/notebook` with its private notes as a submodule and a site at `maya-chen.github.io/notebook` |
| Notes | `DEMO_NOTES` | An essay (*On writing slowly*), a reading list with tasks, a garden log with a picture and caption, spring planting with a table, journal entries, a project plan (*Reading room*), and recipes, in the folders Garden, Journal, Projects and Recipes |
| The rich note | `RICH` | *Reading room*: bold and italic, a picture with its caption, numbered and bulleted lists, tasks, a table with a right-aligned column, a quote, a code block, and links to other notes |
| Pictures | `DEMO_PICTURES`, `HILLS` | A floor plan and a seed tray, drawn in code (`floorPlan()`, `seedlings()`), and the generated hills of *First light* (`FIRST_LIGHT`): nobody's photo |
| Sharing | `SHARED`, `PUBLISHED` | *Lisbon trip* is shared by link and access code (private); *On writing slowly* is published on the site (public) |
| Recently deleted | `DELETED_NOTES` | *Opening paragraph* (in Old drafts) and *Shopping*, deleted yesterday at 16:20 |
| Other projects | `OTHER_PROJECTS` | **Essays** (indigo, pen, this computer only), **Book draft** (amber, star, `maya-chen/book-draft`) and **Garden club** (teal, leaf, `garden-club/notes`) |
| Themes | `CASCADE` | Dusk with the monospaced font, Sepia with Atkinson Hyperlegible, Harbor dark with the sans-serif font, Paper with the serif font |
| AI | `AI_REWRITE`, `fakeRewriteModel()`, `aiSettings()` | A local fake model (*Ollama · llama3.2*) that rewrites a paragraph of the essay, streaming its answer and holding mid-way for the picture |
| Problems | `PROBLEMS` | Each problem Help explains: its id, the message the app shows (a key in `packages/views/messages/en.json`), how it's reached and, when captured, its scene |

### Rules the data keeps

- **Invented only.** No real person, account, token, repository, address or private note. GitHub, the site and the model are local fakes, so a capture never touches the network.
- **The same every run.** Names, notes, pictures and project looks are fixed; recently deleted notes are dated relative to the run (yesterday, 16:20) so they stay inside the 30 days the app lists. A share's expiry is 30 days from the run, so its date in the picture changes with the day it's taken.
- **Published notes are public.** A published note sits under its project's public root, never under Private (D-437); `apps/desktop/test/showcase.test.ts` checks it, and that every link resolves to a note or picture in the data and every problem names a real message.
- **Paths read like a person's.** With `FOCUS_NOTES_SCENE_ROOT=C:\Users\Public\Documents` the projects are made there, marked as fixtures, and removed after the run; a folder of the same name that isn't a fixture stops the run untouched.

## How each catalogue uses it

| Catalogue | Spec | Starts with | Shows |
| --- | --- | --- | --- |
| Microsoft Store (`store`) | `e2e/store-catalog.spec.ts` | `startDemo` and `startSharedProject({ compact: true })` | The note, focus mode, the cascade, Projects (the first two other projects), a new project, Find in all notes, a picture, Files, Share details, publishing, and the setup with GitHub |
| Product site (`site`, local) | `e2e/site-catalog.spec.ts` | `startDemo` and `startSharedProject` | The hero, themes, Projects, Files, Share details and the AI rewrite, light and dark |
| Showcase (`showcase`) | `e2e/showcase-catalog.spec.ts` | `startSharedProject({ deleted: true })` | The rich note, Files with folders open, Recently deleted, Projects, Themes and the offline problem, light and dark |
| First run (`fre-catalog`) | `e2e/fre-catalog.spec.ts` | The fake GitHub world | Setup's states, with the showcase's profile picture |
| Help (`help`) | `e2e/help-catalog.spec.ts` | `startSharedProject`, with fakes for each problem | Every screenshot in support Help, light and dark, saved as `site/help/media/help-<scene>-<theme>.png` |

Run one locally (invisible windows, the app's own pixels):

```powershell
$env:FOCUS_NOTES_E2E = '1'
$env:FOCUS_NOTES_CAPTURE_SHOWCASE = '1'
$env:FOCUS_NOTES_SCENE_ROOT = 'C:\Users\Public\Documents'
$env:FOCUS_NOTES_SHOWCASE_OUT = '..\focus-notes-work\review\showcase'
pnpm --filter @focus-notes/desktop exec playwright test e2e/showcase-catalog.spec.ts --workers=1
```

On CI, the **Review captures** workflow runs any of them at every window size: `gh workflow run review-captures.yml --ref <branch> -f catalog=showcase`.

## How to add a state

1. **Add the data** to `showcase.ts`: a note in `DEMO_NOTES`, a picture in `DEMO_PICTURES`, a project in `OTHER_PROJECTS`, or a problem in `PROBLEMS`. Keep it invented and fixed. A word the Store's Find in all notes scene searches for (*morning*) mustn't appear in a new note, or its count changes.
2. **Reach it in the launcher** when it's a state rather than content: an option on `startSharedProject` (as `deleted` adds Recently deleted), or a fake the scene sets up (a remote moved away for offline, as the showcase's `problem-offline` does).
3. **Capture it** in `showcase-catalog.spec.ts` as `<scene>-<theme>`; Help's scenes are named `help-<scene>-<light|dark>` and saved in `site/help/media/` (D-442; [Help articles → Showcase needs](../product/help-articles.md#showcase-needs)).
4. **Check it:** `pnpm exec vitest run apps/desktop/test/showcase.test.ts`, the desktop typecheck, and the catalogue you touched, locally.
5. **Map a Help scene** in `tools/site/help-scenes.json`: the view documents, components and view models it shows, and the prefixes of the message keys on screen (see [Freshness](#freshness)).

## Freshness

A Help screenshot is only as good as the build it came from (H6 in [the Help article DoD](../plan/definition-of-done.md#help-article-definition-of-done), WP-10.4). `tools/site/help-scenes.json` maps every scene in `site/help/media/` to what it shows: `sources` (view documents in `packages/views`, components in `packages/ui`, view models in `packages/core`) and `messages` (key prefixes in `en.json`). A scene that isn't from the app, such as the Store listing, is marked `external`.

`tools/site/freshness.mjs` reads the commit that last changed each shot (its capture; for a pair, the older theme), then warns when a mapped file changed in a later commit or a mapped message has a different value now. The site check (`node tools/site/build.mjs …`) runs it and prints each stale shot as a warning, with the commit or keys that changed; it never fails the build. Run it on its own with `node tools/site/freshness.mjs`. In a shallow clone, as on CI, it says it wasn't checked. To clear a warning, capture the scene again with the Help catalogue and commit the shots.

The map itself is checked by `tools/test/help-freshness.test.mjs`: every shot has an entry, every path exists and every prefix names a real key, so a renamed view or component fails the unit tests until the map follows it.
