# Definition of done

What "done" means at every level: a work package, a stage, a release, and the whole project. Each level has measurable criteria and named evidence, so a person or an agent can tell without judgment calls whether something is done.

> [!NOTE]
> **TL;DR.** Five nested production levels remain unchanged below. The owner approved exact d40b78a3 Rewrite/Settings UX and UI on 1 November; its combined runtime/test/config head passed complete Windows CI 41325681712. The **MAI** rows add CP-RWR-01 to the production bar and still retain the explicitly unmeasured renderer, screen-reader, contrast and live-account certification gaps. Runtime hardening proof is not complete stage or release certification. The **OFB** stage below is the owner's 6 November feedback batch: robust button, Switch, loading and notification rules, the "/" block menu and tables, images, Customize toolbar, Actions and the project border Switch, each done only when it can be tried in the owner's Preview.

## DoD backlog

**Owner backlog, 7 November evening.** These corrections supplement [Gap closure, 7 November (P0 and P1)](#gap-closure-7-november-p0-and-p1), not a replacement or a claim of runtime completion. [Requirements](../product/requirements.md), [work graph](work-graph.json), [implementation plan](implementation-plan.md) and [roadmap](roadmap.md) retain exactly one owning package and stage per requirement. All candidate designs need owner approval before wiring or tests.

### Backlog P0: every project entry starts writing

**Owner, 8 November 00:40; D-397 / PRJ-24 / WP-P.4 (MP).** This is the highest-priority correction; D-376's startup exclusions and the older nonempty/no-history chooser expectation are superseded.

| # | Done when | Evidence needed |
| --- | --- | --- |
| P0-entry.1 | New project local/GitHub, Open Projects card, Open project…, Recent, restored launch and new project window show an empty ordinary Untitled editor, focused with a collapsed caret, and NEVER initial Open when no note is available. | Built-app journeys through real entry handlers and project process/secondary-window identity, with loopback GitHub fakes only. |
| P0-entry.2 | A valid last note, including empty Markdown, restores unchanged. No history admits new writing without overwriting existing notes. Racing admission creates no duplicates; later user choices retain text and focus. Genuine read/auth errors expose recovery rather than pretending the project is empty. | Root/admission/navigation units and visible built-app restoration/race journeys; exact on-disk byte assertions. |
| P0-entry.3 | Explicit Open remains centred, wholly inside the client bounds, in empty/populated project windows at every supported size in light/dark, including after list loading. | Actual client/dialog bounds and centre measurements against approved D-375 geometry. |
| P0-entry.4 | Final candidate has all affected checks and one frozen exact commit; landing requires coordinator gateGO and its exact-head seven-green Windows gate. | Same-commit evidence, exact owned-PID cleanup and coordinator-approved run/landing record. |
| P0-entry.5 | **HIGH PRIORITY, 1.1.0 release-blocking; a repeated regression (owner, 23 November; about ten reports, still broken in Preview 1.1.0 at 7e224374).** The owner: "When a new project is created, when all steps are done, you should land on an empty file with the cursor blinking ready to type something. This is true while opening an empty project also. Right now, it opens the new app window for the project and opens up the open dialog again. This completely breaks the experience." For each entry (New project local, New project GitHub with fakes, Open Projects card, Open project…, Recent, launch restoration, new window for a project, an existing empty project, an existing project with no last-open note): exactly one window for the project, no Open dialog, an empty ordinary Untitled note, the editor focused with a collapsed caret, and a typed character lands in that note and on disk once the save settles. A valid last note still restores; no-project launch is unchanged (D-397). | One built-app journey per entry, invisible (`FOCUS_NOTES_E2E=1`), recorded RED against 7e224374 with the exact failed assertion, then GREEN on the fix commit; the owner's confirmation in Preview. **Root cause and local evidence, 23 November (W-P1, base 7e224374):** startup treated stale history as a stop: (A) the first-note certificate, kept per folder path in the root metadata and never purged, made admission throw for a project made again at a used folder or whose certified Untitled was deleted, renamed or replaced ("Couldn't finish creating the note", then Open); (B) a last note that no longer exists skipped admission and showed Open. Earlier journeys all began from clean history, so they never met either. Fix: a stale certificate is history, and admission falls back to reusing a blank Untitled or exclusively creating the next free one, never replacing content; a last note confirmed gone (not a failed read) starts writing. `e2e/project-entry-stale.spec.ts` (New project local and GitHub at a used folder, Projects card, Open project…, launch restoration after the note was deleted): 5/5 RED at 7e224374 (Open dialog shown, note textbox absent), 5/5 GREEN with the fix, together with `project-entry.spec.ts` and `project-startup.spec.ts` (Recent, new window, valid/empty last-note restoration, racing admission, existing empty and populated projects): 23/23. Owner confirmation in Preview pending. **Follow-up (coordinator review):** a blank reused past a stale certificate is now certified, so its saves advance it and a late arrival shares it; after a remembered note is confirmed gone, startup asks admission for an empty Untitled only (`"history"`), never a written certified note, keeping its bytes. Units RED on d11 then GREEN. **Per entry, built-app journeys (base 7e224374 → fix):** New project local and GitHub at a used folder: RED → GREEN; Projects card and Open project… after the only note was deleted: RED → GREEN; launch restoration after the last note was deleted, and after a different last note was deleted with the written first note kept: RED → GREEN; Recent onto an empty Untitled that replaced the certified note: GREEN → GREEN (preservation); new window for a note, existing empty project and populated project without history: clean-history journeys in `project-entry.spec.ts` and `project-startup.spec.ts`, GREEN at base and with the fix (secondary windows never admit a first note, so stale history doesn't reach them). All 25: GREEN. |

**Landed, 23 November:** the P0-entry.5 fix (`cd785cef`, `0ebc7744`) is on `main` in batch 1b `09f3ade6`, exact-head run 45165997392 seven of seven green. The owner's confirmation in Preview remains open.

**Try it:** open an empty linked project from Open → Projects; write immediately without dismissing Open. Close/reopen with an empty last note and without launch history. Explicitly open Open and resize: it stays centred and unclipped. Other notes and windows remain unchanged.

### Backlog (a): GitHub mark on Account

**Owner, 23:26:** "This view should have the GIthub Logo…". FRE-07 / WP-3.6 (M3), UC-SETUP-03.

| # | Done when | Evidence needed |
| --- | --- | --- |
| OB-a.1 | Settings → Account uses the existing GitHub mark as the account card's icon beside name and @handle, exactly once; no duplicate mark or enclosure. | View-document diff and owner review in light/dark, using signed-in fake data. |

**Try it:** open Settings → Account; the identity card shows one GitHub mark beside the name and @handle.

**Delivered evidence:** [8 November backlog checks and Preview proof](gate-evidence.md#github-reference-and-terminology-backlog-8-november).

### Backlog (b): remove the terminology notice

**Owner, 23:28:** "Stop showing this msg alltogether. Not needed at all." This removes "Your workspace is now called a project…" entirely. PRJ-11 / WP-P.17 (MP), UC-PROJ-01.

| # | Done when | Evidence needed |
| --- | --- | --- |
| OB-b.1 | The notice never appears for a fresh or upgraded profile. Its trigger, message keys, inventory row and notice tests are removed; Project terminology and all notes/IDs/history remain intact. | Removal diff and fresh/upgraded profile observation; production migration journey preserves data, without retaining notice-specific tests. |
| OB-b.2 | Projects → Approved terminology, slice 1 records the notice as superseded, not a surviving exception. | Documentation and copy-inventory check. |

**Try it:** start once with a fresh profile and once with an upgraded profile; neither shows the terminology notice.

**Delivered evidence:** [removal and preservation checks](gate-evidence.md#github-reference-and-terminology-backlog-8-november). Stored legacy preferences are preserved, not migrated or rewritten.

### Backlog (c): Find alignment

**Owner correction, 23:31 (D-395).** FND-01 / WP-1.10 (M1), UC-FIND-04; W-find owns implementation.

| # | Done when | Evidence needed |
| --- | --- | --- |
| OB-c.1 | One field row contains a stable centred chevron, field/count, previous/next and × in that order; count changes and replace expansion do not displace the chevron or end actions. | Owner review of fake-data states at narrow/wide sizes; after approval, scoped geometry/outcome journey. |
| OB-c.2 | Option switches align at the top when neighbouring labels wrap to extra lines. | Multiline candidate example; after approval, first-line alignment measurement in the built app. |

**Try it:** open Find, expand Replace and use a long option label; the row stays aligned and all end actions stay together.

**Evidence:** [built-app field/chevron geometry and 8/16/8 px option grouping](gate-evidence.md#familiar-find-in-all-notes-22-november).

### Backlog (d): familiar Find in all notes

**Owner correction, 23:31 (D-395).** FND-04 / WP-4.3 (M4), UC-FIND-02; D-398 authorizes the prepared candidate's production wiring and automated gates.

| # | Done when | Evidence needed |
| --- | --- | --- |
| OB-d.1 | All-notes Find uses the familiar in-note field/options arrangement, adding only its grouped results area. | Preserved candidate `d66fe47c`, D-398 authorization, and [light/dark built-app geometry, options and bounds](gate-evidence.md#familiar-find-in-all-notes-22-november). |
| OB-d.2 | A result still opens its note at the matching text; empty/error states retain query and offer recovery. | [Scoped keyboard-result, options-transfer and empty/invalid/error recovery checks](gate-evidence.md#familiar-find-in-all-notes-22-november). |

**Try it:** compare Find with Find in all notes, then choose a result; the controls are familiar and the note opens at the match.

**Landed, 22 November:** on `main` at `7e224374`, whose exact-head Windows run [45124828634](https://github.com/prabinpebam/focus-notes/actions/runs/45124828634) is seven of seven green. Before landing, [combined landed-G7 source checks](gate-evidence.md#familiar-find-in-all-notes-22-november) passed 71 focused units and all 16 related built-app journeys.

### Backlog (e): one Find surface

**Owner correction, 23:31 (D-395).** FND-01 / WP-1.10 (M1), with FND-04 / WP-4.3 (M4); UC-FIND-04/02.

| # | Done when | Evidence needed |
| --- | --- | --- |
| OB-e.1 | Opening either Find closes the other; neither shortcut nor result navigation leaves both surfaces visible. Each retains its own query when switching back. | [Built-app visible exclusivity and restored queries through shortcuts, menu, Actions and result navigation](gate-evidence.md#familiar-find-in-all-notes-22-november). |

**Try it:** type different queries into Find and Find in all notes, switch back and forth; only one is open and neither query is lost.

### Backlog (f): GitHub references are links

**Owner, 23:33:** "If you show a github link, it should be clickable to open that repo. Add all of these to a DoD backlog". D-393; PRJ-21 / WP-P.21 (MP), UC-PROJ-12; [external-links rule](../design/foundations.md#external-links).

| # | Done when | Evidence needed |
| --- | --- | --- |
| OB-f.1 | Every shown repository/account reference in Settings → Project and Account, Open cards, Projects, wizard Confirm, Backup, Share and Delete independently opens the exact github.com repository/profile in the default browser through the existing external-link policy, with an accessible name. | Enumerated surface audit; after approval, fake external-link interception verifies exact destinations and keyboard activation on each affected surface, with invalid destinations refused. |
| OB-f.2 | A card's reference action never opens the project as a side effect, and card opening still works; local-only projects show no fictional GitHub link. | Scoped outcome journey; accessible-name/focus assertions. |

**Try it:** tab to a shown repository or @handle and activate it; its repository/profile opens, without opening the enclosing card.

**Delivered evidence:** [enumerated landed-surface audit](../design/foundations.md#external-links) and [scoped checks and Preview proof](gate-evidence.md#github-reference-and-terminology-backlog-8-november). **Re-audit, 23 November:** the first-share and in-app Delete views are now landed (batch 2 `6aebf805`) and in the audit; every repository and account reference in them, and in Publish and Share, already opens on github.com, with journey coverage, so nothing is excluded any more. Site addresses (`owner.github.io/…`) are websites, not GitHub references.

### Backlog F4.2: delete a linked project (updated by D-413)

**Owner, 24 November 2026 (D-413, superseding D-394/D-400's one-time token step):** *"The flow of getting a token is complex, I had instructed to just show a step by step instruction on how to delete it on the web and come back and complete it in the app. If there's an automatic callback after the deletion on web is complete, that will be great. The current delete flow is complicated because getting the token is more complicated than deleting the repo on web."* On unsynced notes: *"Why ask for a save before deleting? Well in-case the user might want to recover later, but this should not be a blocker. You should get option to delete without saving."* On Consequences spacing: *"The spacing here is wrong. Content within a group should be closer together than the spacing between groups at a higher level. There's more gap between the list items than the spcing between the parent group and the adjacent group."* PRJ-23 / WP-P.23 (MP), SC-PROJ-08 → UC-PROJ-13; [flow](../experience/project-model.md#deleting-a-project).

| # | Done when | Evidence needed |
| --- | --- | --- |
| F4.2.1 | Web-delete step uses D-408 two-column `IconLayout` (GitHub icon col 1, numbered Danger Zone instructions and repo cards col 2, right-aligned footer with no Cancel beside ×, secondary Back & Check again, primary Open GitHub settings). Paired public site repo gets a second link + step. Unsynced notes warn with optional Save a copy… and immediate Delete without saving. Consequences removes Cancel beside × and enforces token spacing hierarchy (`title->desc < heading->list <= item->item < section->section`). | Built view + `ui:check`, unit tests, built journey with fake GitHub + geometry assertion + light/dark captures. |
| F4.2.2 | No one-time PAT/token or `delete_repo` OAuth flow exists. Clicking Open GitHub settings opens `https://github.com/<owner>/<repo>/settings` through the external-link policy. | Unit tests + built journey asserting external-link URL and zero `DELETE` / OAuth requests. |
| F4.2.3 | Automatic detection checks on window focus and via lightweight polling (5 s with backoff, stops on close) using the existing signed-in session. Treats a repo as deleted ONLY on authenticated `GET /repos/{owner}/{repo}` 404 AND `GET /user` 200 for the same account in the same check. 401/403/429/5xx/offline/timeouts show one honest status, respect `Retry-After`, and never recycle local files. | Core + desktop unit tests for detection state machine; built journey with fake 401/403/429/404-invalid-user and Check again. |
| F4.2.4 | Once all relevant repos (main, paired public site if present, private if selected) are confirmed gone, local cleanup runs automatically (moving the folder to Recycle Bin, keeping private notes by default with self-contained Git history and exact rollback per D-401) and shows the completion state. | Desktop unit tests + built journey verifying auto-advance, both-repos gate, Delete without saving, and completion state. |
| F4.2.5 | First real web-delete + automatic detection completes cleanly from Preview and retains any selected saved copies. | **Dependency: owner only (D-343).** Owner report in gate evidence; agents never delete a real repository. |

**Landed, 23 November:** F4.2.1–F4.2.4, with resume, already-gone and local-refusal fixes, landed in batch 2 `6aebf805` (exact-head run 45179887054, seven of seven green); fakes only. The entries below are the pre-landing record. F4.2.5 remains the owner's.

**22 November candidate evidence:** D-400 is accepted and its gh isolation prerequisite is disproven by official source. Delete never runs gh login/logout; an installed helper receives the approved memory-token recovery. Actual built-app journeys exercise the six states, named device verification, memory authorization, refusal/decline, retained credential bytes and accepted-request read-only Retry. Exact final commands and remaining integration gates are in [safe authorization evidence](gate-evidence.md#in-app-delete-safe-authorization-candidate-22-november). Earlier fake-gh success receipts are withdrawn as production isolation proof. F4.2.1–4 remain candidate evidence until the final combined gate/landing, not owner-only F4.2.5 certification.

**D-401 checkpoint limit:** actual retained-folder/Retry/foreign-refusal observations precede the final shared-environment guards. The final scoped selection is 60 passed/3 failed because inherited configuration is refused before copying; final guard compatibility, short-window scrolling, combined G7 writing admission and the final rebuilt receipt remain open. No final-source or native-history acceptance is claimed.

**D-401 successor repair:** the inherited-count compatibility failure above is resolved by the narrow managed/effective-configuration checks, with no environment reset. The repaired source passes 75 related desktop/core units; its built app passes all three retained-folder outcomes and the real 320×448 overflowing device dialog. Ordinary HEAD/show/status/top/non-bare stdout, note/draft bytes, rollback pointer/configuration hashes, End/Home scroll offsets and 4/8/16 Section gaps are in [the successor packet](gate-evidence.md#managed-host-retention-repair-22-november-first-successor-slice). This replaces the compatibility/short-window limits only; combined G7 writing admission, native owner certification, CI and landing remain open.

**D-401 authorized preflight:** the final source passes 80 scoped desktop/core cases. Actual foreign/shared/linked kept-private refusals now prove zero remote DELETE requests, no staging and intact original bytes. The newly built normal retention/rollback/selected-private flows pass; the tightened 320×448 keyboard receipt measures Home→End→Home at 0→82→0. Final static checks, three package types and scoped five-page headless rendering/changed anchors pass, with existing unregistered documentation references explicitly excluded. See [the preflight packet](gate-evidence.md#authorized-kept-private-preflight-22-november). Earlier failed and AFTER-public-DELETE receipts remain historical, not rewritten or waived.

**Actually landed G7 integration:** the clean checkpoint was locally integrated onto exact landed `454513f3…`; combined build/types/80 units/static checks and two retained actual outcomes pass. The authentic new-project-pill/old-mounted-writer regression still fails after full authorization settlement, and stops before typing. [Combined evidence](gate-evidence.md#serial-g7-integration-and-remaining-writer-blocker-22-november) preserves the failure. This is not combined acceptance, CI, landing or full-release certification.

**D-402 local writer repair:** the original failure above remains historical. Current-project restoration plus the owner-authorized missing-marker-only read-only current-record authority now passes the exact rebuilt project-switch case: the new Untitled is mounted before typing, saves only in the new project, and old note/uncommitted draft bytes and HEAD stay unchanged after full authorization settlement with zero granted DELETE. Retained Retry and foreign preflight pass in the same three-case run. [Causal proof](gate-evidence.md#current-project-startup-causal-proof-22-november) separates core fail-before, core-only Open failure, the reverted unbuilt proposal and approved native repair. Native-owner/full Delete, CI, landing and the complete release programme remain open.

**Try it:** review the actual renderer captures and their compiled/persistence receipts. After the candidate lands, the owner alone deletes one disposable GitHub project from Preview; authorization is one-time in the app, local cleanup waits for confirmation, and Open returns with honest success.

## Gap closure, 7 November (P0 and P1)

**Direction:** the owner, 7 November at 21:10: "Update any gaps and missing detail in the spec also. Let's systematically close all the P0 and P1 gaps. Prepare DoD and start implementation against it." D-378 resolves S1; D-379 sets the programme and real-account boundary. These rows supplement, not replace, MP and M5 certification. Builders record the actual commands, results and exact-head Windows CI in [gate evidence](gate-evidence.md). A runtime slice lands only on its own seven-of-seven green gate; fake-only evidence never closes an owner-dependent row.

| Group | Audit findings | Requirement owner / work package | Promise and user outcome |
| --- | --- | --- | --- |
| G0 | S1–S7 and the durable specification of every P0/P1 finding | Spec and plan, across the packages below | A builder can work from the spec and these rows without the audit |
| Landed fixes | F1; F4 except first real deletion | EDT-11, FIL-14, PRJ-19; PRJ-23 / WP-P.23 | UC-SAFE-01/06 and UC-PROJ-13: honest backup and safe deletion |
| G1 | F2 + S1 | PRJ-01 / WP-P.4 | CP-SCOPE-01, UC-PROJ-01: choose local or GitHub and start writing |
| G2 | F3 + F6 | PRJ-10 / WP-P.18; PRJ-12 / WP-P.11; SHR-05–16 in their existing packages | CP-SHARE-01, UC-SHARE-08/09/12: explicitly activate sharing and invite |
| G3 | F5 + S2 | SHR-25/26, SHR-04, SEC-06 / WP-P.22; SHR-20 in its existing package | CP-SHARE-01, UC-SHARE-02/10: publish for real without leaks |
| G4 | F7 | PRJ-09 / WP-P.8 | CP-SCOPE-01, UC-PROJ-08: edit a text file in place |
| G5 | F8 | FRE-11–13 / WP-5.14 | CP-SAFE-01, UC-SAFE-08–10: recover a moved or missing folder |
| G6 | F10 | SHR-17–19, SHR-23 / WP-P.10 | CP-SHARE-01, UC-SHARE-03–05, UC-READ-02: opaque codes and managed shares |
| G7 | F11 | PRV-02 / WP-3.6 | CP-SAFE-01: remove local traces across project profiles |

### G0: the specification and plan

| # | Done when | Evidence |
| --- | --- | --- |
| G0.1 | PRJ-01, CP-SCOPE-01, SC-PROJ-01, UC-PROJ-01 and the project-model reconciliation all say Git is always present and GitHub optional, with no public site at setup (S1, D-378). | Changed chain and requirement; `pnpm check` chain/plan checks. |
| G0.2 | F1–F8, F10 and F11 have durable requirements, failure branches, recovery and named outcome evidence; landed F1/F4 are distinguished from owner-dependent proof. Every G group maps to requirements, one owning WP per requirement, and a roadmap stage. | This section; experience pages; work graph and implementation-plan parity; `pnpm check`. F9 is not a P0/P1 audit row. |
| G0.3 | S2 gives the live publish package the leak gate; S3 dates macOS/Linux after v1; S4 points to the creation worker's repository-name ruling; S5 settles Spotlight; S6 replaces stale build claims; S7 distinguishes built history from unfinished search/duplicate. | D-382–D-386 and the durable pages/plan; no unowned or duplicate requirement in check-plan. |
| G0.4 | Changed pages render with exactly one H1 and resolving local links/anchors; runtime is unchanged and checks pass. | `pnpm check`; `node .\slate\scripts\runtime-host.mjs check --repo . --host documentations`; headless page/link check, with results in gate evidence. |

**Try it:** read New project, Sharing, Publish, opening a text file and folder recovery; each tells you what happens, what can fail and how to continue. Follow its acceptance rows and plan without opening the audit.

### F1 and F4: landed fixes, remaining owner proof

| # | Done when | Evidence |
| --- | --- | --- |
| F1.1 | A project with Git but no remote says Saved on this computer, with a local mark; neither its window nor Files calls a local commit Backed up (EDT-11, FIL-14, PRJ-19; UC-SAFE-01/06). | **Landed:** `b933b03e`, followed by combined delete/status heads `4ed4ad48`, `6667dc33`; recorded local/no-remote journeys and exact-head gate in [gate evidence](gate-evidence.md). |
| F4.1 | Delete accepts a New-project folder that is its own repository root, even without the older workspace marker; Local notes and foreign/nested roots stay refused; failure retains notes and recovery (PRJ-23, UC-PROJ-13). | **Landed:** `4ed4ad48`, `6667dc33`; exact-head Windows CI `42381219626`, seven of seven green, as recorded on main. |
| F4.x | The first real deletion from Preview follows the approved confirmation and D-394 in-app flow (F4.2; candidate pending approval), recycles only the approved local folder after remote confirmation and preserves retained private notes (PRJ-23, D-343). **Dependency: the owner.** | Owner's first-real-deletion report in gate evidence. Agents never perform or simulate this certification. |

**Try it:** in Preview, a local-only project says Saved on this computer. The owner alone tries Delete on one disposable real GitHub project and confirms the exact repositories and retained copies.

### G1: New project on this computer or on GitHub

| # | Done when | Evidence |
| --- | --- | --- |
| G1.1 | On this computer only creates a Git folder with no remote; it lands on an empty Untitled note with the caret, Open never shows; its status says it's kept on this computer, never "Backed up". | journey project-startup.spec.ts "Create project on this computer only…" picking the wizard option. |
| G1.2 | On GitHub, in a production build (no FOCUS_NOTES_CANDIDATE_GITHUB_API), creates exactly one private repository with the chosen repository name under the signed-in account through the app's signed-in GitHub client, sets origin, writes the project marker and Git identity and pushes the first commit; Backup, Delete and Remove then treat it as a GitHub project. | unit project-create.test.ts with the GitHub fake (createRepo once, private, name; origin; marker; identity); a unit proving production wiring uses the account client when no candidate variable is set; journey "Create project on GitHub…" through the loopback fake picking the GitHub option. |
| G1.3 | A taken or invalid repository name is refused before anything is made, at the repository-name field, keeping what was typed; nothing is created locally or on GitHub. | unit with the fake reporting the name taken. |
| G1.4 | If GitHub fails after the local folder exists (offline, refused, limit), the project opens as local with one honest status and a way to finish linking later; no blind automatic retries; nothing typed is lost. | unit with a failing fake. |
| G1.5 | Not signed in: On GitHub leads to sign-in or shows why it's unavailable; never silently local. | unit or journey. |
| G1.6 | Each wait over 100 ms (creating the repository, first push) has a wait-inventory row with its fn: measure and streams its steps. | perceived-performance.md row; journey "New project streams setup". |
| G1.7 | No test or agent run touches the real GitHub account. | fakes only in the diff. |
| G1.8 | The owner's first real creation from Preview succeeds (dependency: the owner). | **Repository verified by API; owner view pending.** Owner created from candidate 8a39752b at 23:27; private owned repository with its first commit verified read-only at 23:39. Signed-out browser 404 remains unresolved; see [G1 evidence](gate-evidence.md#g1-production-creation-7-november). |
| G1.9 | The landed commit's exact-head CI run is seven of seven green. | Exact commit and Windows run recorded in gate evidence. |

**Try it:** In Preview, New project, name it, choose On GitHub, Create: you land on an empty note, the private repository is on your GitHub account, and after the first save the status reads Backed up. Then New project, On this computer only, Create: you land on an empty note and the status says it's kept on this computer.

### G2: turn on sharing and invite a person

PRJ-10/12 and SHR-05–16 deliver UC-SHARE-08/09/12. Setup and invitation are independently landable slices; neither needs a new design of the approved D-335 dialogs.

| # | Done when | Evidence |
| --- | --- | --- |
| G2.1 | A GitHub project made by New project can turn on sharing without a candidate-site variable. Before its first Share/Publish, confirmation names the neutral editable public site repository and Pages URL, sealed versus plaintext output, and indefinite history; Cancel creates/pushes nothing (PRJ-10). | Production-wiring unit with candidate variables absent; setup fake asserts private project unchanged, one public-site creation only after confirmation; built journey from New project to first-share confirmation and Cancel. **Landed 23 November** in batch 2 `6aebf805` (run 45179887054, seven of seven green); pre-landing evidence: `fix-g2-setup-23nov` `f8639e68`/`fa9246df`/`6663f011` on `7db907e7`. `sharing-site-publish.test.ts` proves production setup with no candidate flag or publisher creates one paired public site and deploys its sealed build; `sharing-setup.spec.ts` (built, invisible) proves confirmed setup creates one site and Cancel writes nothing extra. 131 units and 7 journeys pass locally ([gate evidence](gate-evidence.md)). |
| G2.2 | Until production setup is available, Share is hidden for an unconfigured project and one honest reason in Sharing names the missing capability, not a Settings dead end. Offline, refused access or partial setup keeps notes and the chosen site name; Retry reconciles existing results, not duplicate repositories. | Availability slice reverted on main after failed CI (D-391); replacement remains local. `share-manage.test.ts` hides every entry for a missing vault even with a guessed site URL and restores configured sharing; `item-sharing.spec.ts` G2.2 checks the honest reason, absent Share/Turn on, unchanged private bytes and no access-file creation. Configured fixtures seed a real vault/site before startup; all 14 D-391/G2.2 selectors are covered by passing local runs with the separately authorized D-392 portal correction. Offline/refusal/partial-result setup and Cancel evidence remain pending with G2.1/G2.3, along with the exact-head seven-check gate and landing; this row is not closed. **Landed in `6aebf805` (run 45179887054):** `fix-g2-setup-23nov` adds an offline or refused push that keeps the chosen site and private bytes, with Retry reconciling without a second repository, and a push Pages doesn't serve yet never storing readiness. `6663f011` removes the superseded unavailable-setup journey from `project-startup.spec.ts` (84 lines; project-entry journeys untouched). |
| G2.3 | Confirmed setup creates/reuses the paired public site, sealing stays in the desktop, and no site credential can read the private repository. Turn off preserves working notes/media privately before removal; failed preservation stops removal; re-enable never silently republishes (PRJ-10, UC-SHARE-12). | Protocol fake request/permission assertions; preservation-failure and re-enable tests; production journey proves persisted pairing and unchanged private bytes. **Landed 23 November** in batch 2 `6aebf805` (run 45179887054, seven of seven green), with Turn off also withdrawing every active share (`a560f795`, `d913c4f7`); pre-landing evidence: `fix-g2-setup-23nov` units prove Turn off keeps private notes and deploys an empty site (no public notes, vault or keyrings), failed preservation stops removal and leaves sharing on, a queued share publish can't redeploy a removed site, re-enable never republishes, and a non-UTF-8 artifact or a private-project target is refused before any write; `sharing-setup.spec.ts` proves Turn off empties the site and re-enable never republishes. Fake GitHub and Pages only. |
| G2.4 | Invite person sends exactly one request through the signed-in GitHub client, not a local draft. Personal accounts offer Collaborator with the exact whole-project read/change/share-secret warning; organizations offer only their supported Read/Triage/Write/Maintain/Admin roles (PRJ-12). | Landed (`ca0e8d05`, on `main`): `sharing-people.test.ts` in desktop/core and `github.test.ts` verify signed-in target, role mapping, pagination and one concurrent request; `sharing-people.spec.ts` verifies the exact personal warning, confirmed target, pending row and all five organization roles. Rechecked on `main` `7db907e7` (23 Nov): 35 units and both built journeys pass; exact-head gate in G2.7. |
| G2.5 | Invalid account, duplicate invitation, offline/refused/rate-limited request preserves the person and role, names the error and recovery, and never claims Invited before GitHub accepts. Cancel sends nothing; repeated activation while pending cannot duplicate the request. | Local runtime candidate, not landed: protocol negatives cover invalid account/role, duplicate, existing collaborator, offline/lost response, refused, signed-out, rate-limited and server error; Retry reconciles an accepted lost response without another PUT. Core retains username/role with named recovery, and the built personal journey proves Cancel writes nothing, failure/Retry, retained input, no early success and writing while pending. Landed (`ca0e8d05`); rechecked on `main` `7db907e7` (23 Nov). |
| G2.6 | Setup, first push and invitation waits over 100 ms each have a named wait-inventory row, fn: measure and task steps; leaving the dialog keeps writing and task status available without losing input. | Invitation portion verified locally: wait inventory names `fn:sharing.people` and `fn:sharing.invite`; desktop streams check/send/accepted, the tracker survives closing, and the built journey writes while GitHub is pending without reopening a dismissed dialog. Invitation portion landed (`ca0e8d05`) and rechecked on `main` `7db907e7`. **Setup portion landed in `6aebf805`:** the Pages deploy runs inside `fn:sharing.setup.enable` (tracker `sharing.setup.enable`), and Turn off reuses tracker `sharing.change` with the dialog held until the site is actually off ([wait inventory](../architecture/perceived-performance.md#new-project-sharing-confirmation-d-396)). |
| G2.7 | All agent tests use protocol fakes; the runtime head's exact Windows gate is seven of seven green. | Invitation portion: units use in-process `FakeGitHub`; journeys point `FOCUS_NOTES_GITHUB_API` at a loopback server over the same fake, so no real invitation is sent. `main` `7e224374` run [45124828634](https://github.com/prabinpebam/focus-notes/actions/runs/45124828634) is seven of seven green, with both `sharing-people.spec.ts` journeys passing in shard 4; `7db907e7` changes no desktop path since it. Setup portion: protocol fakes only (`fake-pages.ts`, fake GitHub); its exact-head gate is met: `6aebf805`, run [45179887054](https://github.com/prabinpebam/focus-notes/actions/runs/45179887054), seven of seven green. Owner row G2.8 remains open. |
| G2.8 | First real sharing activation from Preview creates only the confirmed site and no private plaintext. **Dependency: the owner.** | Owner report and repository/Pages outcome in gate evidence, without notes/secrets. |
| G2.9 | First real invitation from Preview reaches the selected GitHub account with the confirmed role. **Dependency: the owner.** | Owner report of GitHub invitation, not a local draft, in gate evidence. |

**Try it:** in Preview, the owner turns on Sharing for a new GitHub project, checks the named public site and confirms. In People, invite a GitHub user and verify the invitation on GitHub; cancel a second invitation and verify nothing is sent.

### G3: publish and unpublish for real

SHR-20/25/26, SHR-04 and SEC-06 deliver UC-SHARE-02/10. WP-P.22 owns the live leak gate (S2); a retired work package cannot certify it.

| # | Done when | Evidence |
| --- | --- | --- |
| G3.1 | Confirmed Publish saves exactly the selected note/folder as plaintext public content, pushes through the signed-in client and waits for the Pages deployment of that exact commit before Published and Copy link. A local draft never counts as published (SHR-20/25/26). | Production wiring with candidate flags absent; protocol fake checks exact files/commit/deploy; built journey "Publish reaches Pages" through fake queued/building/success states. |
| G3.2 | Before every commit/deploy, the leak check rejects private plaintext, access secrets, source-derived readable share names and unsealed private media; a failure makes no public push/deploy and identifies recovery without printing sensitive content (SHR-04, SEC-06, SHR-23). | Leak-check fixtures/mutation cases; fake asserts zero push/deploy on rejection; CI gate attached to WP-P.22. |
| G3.3 | Folder contents are rechecked against the confirmed selection; additions never silently widen it. Missing/unsupported media stops with recovery instead of dropping images or exposing originals. No site is created before PRJ-10 confirmation. | Scope-change and media fake tests; journey cancel/first-site and changed-folder cases. |
| G3.4 | Unpublish preserves a private working copy and removes current public output after its deployment succeeds; warns honestly that existing Git history/reader copies cannot be withdrawn. Offline/refused/failed deploy keeps honest pending/error state and explicit Retry, never Published. | Fake preservation/push/deploy failures; journey unpublish and retry, exact private bytes retained. |
| G3.5 | One leavable task streams Saving to GitHub → Publishing → Published, or Removing from your site; waits over 100 ms have inventory rows and fn: measures. Closing a dialog never cancels a committed deploy or blocks writing. | Wait inventory and fake long-task journey, including leave/return and status for the exact commit. |
| G3.6 | Agent runs touch fakes only; the runtime head's exact Windows CI is seven of seven green. | Fake request assertions, exact-head run and leak-gate result in gate evidence. |
| G3.7 | First real Publish from Preview serves the confirmed content at the Pages URL; private content stays private. **Dependency: the owner pressing Publish.** | Owner report of public URL/outcome and leak-gate result in gate evidence, no private content. |
| G3.8 | First real Unpublish removes that item from the current site while preserving the private note. **Dependency: the owner.** | Owner report of current-site removal and retained note in gate evidence. |

**Status, 23 November:** G3.1–G3.6 landed in batch 2 `6aebf805` (exact-head run 45179887054, seven of seven green), fakes only, including published images with metadata removed and the packaged page renderer; see [the landings](gate-evidence.md#batch-1b-and-batch-2-landings-23-november). G3.7 and G3.8 remain the owner's.

**Leak gate, 23 November (D-411):** a line that is only an image reference to an image published in the same build no longer blocks Publish or Unpublish when a now-private note has the same line. Every other shared line still does. Fixed with W-SecCSP's L1 and L2 on `fix-gaps3-23nov`: JPEG thumbnails are dropped, and published images are placed before the leak check, with their paths checked.

**Try it:** the owner publishes one disposable note from Preview, leaves the task and writes elsewhere, then opens Copy link after Published. Unpublish it: the current site loses the note, the private working note stays, and old-history limits are stated plainly.

### G4: open and save a text file on its own

| # | Done when | Evidence |
| --- | --- | --- |
| G4.1 | Open file and Windows Open with accept .txt as well as .md/.markdown. A file outside a project opens its own window, saves plain text at the original path, creates no project/Git/remote and exposes no sharing/backup controls (PRJ-09, UC-PROJ-08). | File-dialog/association and routing units; built standalone .txt journey through Open file, plus Windows association evidence. |
| G4.2 | Text autosave/reopen preserves encoding, BOM, line endings and literal characters, without adding Markdown/front matter. Images and Markdown-only operations are unavailable with the existing reason; Save as Markdown is explicit, leaving the source intact. | Byte-level text round-trip cases (UTF-8/BOM, supported encodings, CRLF/LF); journey edits/reopens and explicitly converts a copy. |
| G4.3 | Dirty recovery survives restart; external changes show a conflict instead of overwriting; unreadable/unsupported input reports a recoverable error, and a file inside an open project routes there without an extra standalone copy. | Recovery/conflict/read-error/routing units and built journey asserting saved bytes and recovered text. |
| G4.4 | Open/save waits over 100 ms use their existing named feedback and fn: inventory measures; the runtime head's exact Windows CI is seven of seven green. | Wait inventory, targeted journey and exact-head run in gate evidence. |

**Try it:** Open file, choose a .txt outside your projects, type, close and reopen: it is still plain text in the same place. Images explain why they need Markdown; Save as Markdown makes a deliberate separate copy.

**Implementation evidence, 8 November:** five targeted built journeys cover G4.1–G4.3, including exact UTF-16 source/copy bytes, literal paste/undo with mixed endings, literal conflict copies, unsupported-input retry and dirty journal recovery. Units cover UTF-8/BOM, UTF-16LE/BE, CRLF/LF/CR, mixed/trailing lines, encoding-only conflicts, project routing and both package association declarations. Runtime `a30004e91cb24b2353780bf0bd2ef0c2bf165f3d` passed all seven Windows jobs in run 42461267072 and landed. A byte-identical scratch copy of the scheduled Preview passed normal-Shell literal UTF-16 autosave/reopen and standalone Settings checks with exposed-window proof; package fuses were preserved. G4.4's exact-head gate is met. Actual installed association registration and the packaged native copy picker remain independently unverified, so this is not a blanket G4 completion claim. See [gate evidence](gate-evidence.md#standalone-text-files-8-november).

### G5: recover a missing or moved notes folder

| # | Done when | Evidence |
| --- | --- | --- |
| G5.1 | Before Git, watcher or note access, startup checks the recorded folder; missing/disconnected/moved folders show recovery and create/write/download nothing without a choice (FRE-11, UC-SAFE-08). A missing folder never looks like a verified empty project. | Deterministic startup-order/no-write tests; journey removes or disconnects a disposable folder before launch and asserts no replacement. |
| G5.2 | Find the folder verifies a moved folder and opens its actual notes; restored folders and recognized Documents moves recover without destructive replacement. Cancel keeps the recovery state (FRE-12, UC-SAFE-09). | Moved/restored-folder fake/filesystem cases; same built journey locates and reopens the original exact content. |
| G5.3 | Download again, Sign in again and Start with an empty folder name what they do and act only after selection; collisions use a free folder, refusal/offline keeps recovery and credentials safe; starting fresh never destroys the missing project's record/history (FRE-12). | Account/download fakes, collision/cancel/failure units; journey exercises explicit empty-folder choice and preserved old record. |
| G5.4 | Account/sync trouble never blocks writing in available notes. Its alert names the problem and offers Sync now, Sign in again or Switch account; import verifies every file and retains recovery before recycling; mass external deletion pauses backup (FRE-13, UC-SAFE-10). | Verified (D-408, D-412): `packages/core/test/recovery-alert.test.ts` (all 9 alert causes, sign-in toast, actions, offline no-alert), `apps/desktop/test/sync-alert.test.ts` (mass-deletion pause/restore, verified-copy failure keeping original folder untouched), and built-app journeys `apps/desktop/e2e/recovery-alert.spec.ts` + `backup-card.spec.ts` (two-column `IconLayout` in corner and Files header, uninterrupted writing during fake auth failure, mass deletion pause + Restore them on disk). |
| G5.5 | Locate/download/reconciliation waits over 100 ms have named inventory rows and fn: measures; long work streams progress and permits leaving. Tests use disposable folders/accounts; exact-head Windows CI is seven of seven green. | Wait inventory, removed-and-recovered-folder journey, fake-only diff and exact-head run in gate evidence. |
| G5.6 | First real recovery download/account reconciliation, if needed, retains the owner's notes and uses only the chosen folder. **Dependency: the owner.** | Owner report from Preview in gate evidence; agents never move/remove the owner's folder or download its private contents for proof. |

**Status, 24 November:** G5.1–G5.3 and G5.5's recovery waits and journeys landed across batch 1b `09f3ade6` (run 45165997392) and batch 2 `6aebf805` (run 45179887054), both seven of seven green, on disposable folders and fakes. G5.4's two-column alert design was approved 24 November (D-408, D-412), with batch 3 wiring in progress; G5.6 remains the owner's.

**Try it:** using disposable notes, move the folder while the app is closed, reopen and choose Find the folder. The same text opens from its new place; Cancel or an unplugged drive never creates an empty replacement.

### G6: opaque share codes, shares list and information template

| # | Done when | Evidence |
| --- | --- | --- |
| G6.1 | Every new share has a cryptographically random 8-character code and opaque identifiers in URL, public paths, grant files and media; no source title/path/account-readable alias leaks. Collisions are regenerated before committing; existing grants stay usable without new revealing aliases (SHR-17/23, UC-SHARE-03, UC-READ-02). | Randomness/length/alphabet/collision units; leak-check fixtures for title/path/media; built fake share-and-open journey. SHR-23 is implemented first. |
| G6.2 | A shared file is marked in Files and its menus open Share details… (D-431), listing its shares by item, not code, with current expiry; Copy again reuses the grant, Extend updates its expiry, Withdraw removes current access after successful deployment. Expired/withdrawn readers get the correct unavailable state, never plaintext (SHR-18, UC-SHARE-04/05). | Fake persisted grants/deploy tests and journey create → copy → extend → withdraw → reopen; no duplicate grant on Copy. |
| G6.3 | The share-information template substitutes only `{title}`, `{link}`, `{accessCode}`, `{expires}` and `{site}`, never `{name}`; after disabled lines are omitted, it requires a working enabled link or site plus access code. Copy gives the exact rendered result; invalid output preserves the draft with correction/default and never claims copied/shared. Codes stay out of logs/public source (SHR-19). | Wired after D-412 approval (D-409, SHR-19): `itemTemplateProblem` / `itemInviteText` and `prepareWords` units (`packages/seal/test/item-sharing.test.ts`, `apps/desktop/test/share-access.test.ts`, `packages/core/test/share-manage.test.ts`), and built Electron journeys (`apps/desktop/e2e/item-sharing.spec.ts`) verifying recipient-voice message, single-row `CodeBlock` access code, template edit/live preview/copy-time validation/recovery/reset, and exact clipboard output. |
| G6.4 | Offline/refused/failed sealing or deployment never falsely confirms a share/extension/withdrawal; the original grant/draft remains with one recovery action. Pending cannot duplicate work; waits over 100 ms have named inventory rows and fn: measures. | Fake failure cases, streamed pending/retry journey and wait inventory. |
| G6.5 | Agents use fakes; runtime exact-head Windows CI is seven of seven green. First real code sharing, extension and withdrawal from Preview reaches the site and removes current access as stated. **Real-action dependency: the owner.** | Fake-only diff/exact-head run; separate owner reports for first real share, Extend and Withdraw in gate evidence. |

**Status, 24 November:** the G6.1–G6.4 runtime (opaque IDs, persisted item templates, item-share lifecycle, sealed images in code shares) landed in batch 2 `6aebf805` (run 45179887054, seven of seven green), fakes only. The share-information template's two-column layout (D-408) and the recipient-voice share message (D-409) were approved 24 November (D-412), with batch 3 wiring in progress; G6.5's real actions remain the owner's.

**Try it:** the owner shares a disposable private note with an 8-character code, copies its information again from Sharing, extends it, then withdraws it. The current reader loses access; neither the link nor the public files reveal the note's name.

### G7: purge local traces across project profiles

| # | Done when | Evidence |
| --- | --- | --- |
| G7.1 | Sign out clears that account's local indexes, recents, logs and Files pins across every project profile, not only the current window; no cleared private result returns after restart (PRV-02). | Two-profile cleanup unit and built journey populating/searching/pinning both profiles, signing out, restarting and checking both. |
| G7.2 | Remove from this computer clears the removed project's index/recents/logs/Files pins wherever cached, including Open, without clearing another project's data or deleting source notes, Git history or the remote. An open related window cannot repopulate stale caches (PRV-02). | Two-project/profile isolation and live-window cleanup tests; journey removes one and verifies other notes/pins remain. |
| G7.3 | Partial cleanup is reported with exact redacted scope and truthful typed file-lock/window-ack/notification/watch copy; unknown failures stay generic. Post-COMMIT notification and exact captured-generation/filter failures survive restart and Retry even without file-cleanup jobs. Expanded Details scroll while Close and Retry remain reachable at small sizes; no forced acknowledgement or silent success. Pending work keeps credentials and private text out of logs. Optional credential removal remains explicit, and sign-out stays separate from project deletion. | Notify/restart/no-job Retry, registration/runtime-watch errors, coalesced/superseded authority, disposal and dead-PID units; real Windows FileShare.None and throwing renderer-listener journeys with durable-generation, body/footer, actual Retry and source-preservation assertions. |
| G7.4 | Cleanup waits over 100 ms have named inventory rows and fn: measures and one honest task status; only disposable profiles/fakes are used and runtime exact-head Windows CI is seven of seven green. | Wait inventory, cross-profile journey, fake-only diff and exact-head run in gate evidence. |

**Try it:** with two disposable projects, pin and search notes in each, remove one and check that only its traces disappear. Sign out, restart and verify neither project's private search, Recent or Files pins remain.

**Landed, 22 November:** G7.1–G7.4 are met on `main` at `454513f3`, whose exact-head Windows run [45041833676](https://github.com/prabinpebam/focus-notes/actions/runs/45041833676) is seven of seven green (the `main` push run [45044534338](https://github.com/prabinpebam/focus-notes/actions/runs/45044534338) is green too). Fakes and disposable profiles only.

**Implementation evidence, 22 November:** static checks, monorepo typecheck, desktop build and 157 combined targeted tests pass. Eight built journeys pass together: shared-profile sign-out and isolated removal/restarts; real Windows locked-file Retry; actual throwing renderer-listener failure with exact-generation bookkeeping, real Retry/private-search clearing and bounded Details/footer at two small sizes; both source-preserving dark/reduced-motion frame cases; both unchanged PRJ-24 Create project cases. Source bytes, Git heads and remotes remain unchanged. Notification/watch/ack failures have restart/no-job Retry, coalescing/race/disposal/dead-session coverage. The root profile family shares Git's account; optional credential removal remains separate. The frozen-head seven-job CI and coordinator-owned normal-Shell acceptance are recorded separately in [gate evidence](gate-evidence.md#cross-profile-privacy-cleanup-22-november), not inferred from local tests.

**Against the promise, 7 November:** F1 and F4's folder acceptance are landed, but first-real deletion is not certified. G1–G7 close production gaps in that order; real-account rows remain visibly owner-dependent. G0 closes only after the durable spec and plan mappings are checked and on main. Fakes are implementation evidence, never substitutes for the owner's first real action.

## Project startup follow-up, 7 November

These bounded rows serve UC-PROJ-01/02 and SC-PROJ-01/07; they do not close the whole MP stage. They require the exact runtime head's Windows gate and scheduled Preview readiness before being called landed.

| Row | Observable outcome | Evidence needed |
| --- | --- | --- |
| PRJ-24 / D-397 (supersedes D-376 eligibility) | Every named project entry restores a valid note, including a blank note, or admits an empty ordinary Untitled with a focused caret when launch history is absent, NEVER Open first, even beside existing content. Independent racing processes and a late arrival open the same readable certified winner, with one file and no overwrite. Provenance survives normal atomic saves, never arbitrary/replaced/renamed files or redirected/replaced roots; a pre-certificate crash keeps the note for normal recovery. Contention yields and unrelated roots do not wait on another's preparation/Git save wait. Missing-note recovery and failed scans never authorize replacement; a later startup completion cannot replace a note the person chose. Explicit Open is centred and unclipped at all supported sizes in both themes. | Real built native child creation/card/picker/Recent journeys, blank and valid restoration, new-window editor/caret/no-Open assertions, measured client/dialog/control bounds at min/default/large sizes in light/dark, independent-helper and actual separate source-process winner/read/caret tests, filesystem/read/write/crash tests, responsive contention, ordinary save/collision/undo and core recovery/navigation tests |
| PRJ-25 / D-377 | Each sequential or simultaneous no-path launch adds a usable Open window in the same native singleton process. The original text/caret/draft survives, chooser metadata cannot replace its resume state, and explicit file/project-note/deep-link routes remain routed. | Native singleton/window/chooser journey including original content/caret, unchanged primary saved bytes and an actual explicit-file load; existing targeted routing tests |

**Try it:** in a disposable empty project, start and type into the first note, then reopen its saved file. With an existing note open, launch the same channel several times: each new window has Open; close its × and reopen Open without affecting the first note. Open an existing file explicitly and verify that it loads instead of adding another chooser. The owner's existing Preview is not relaunched by the worker.

## Owner feedback batch, 6 November (OFB)

**The owner, 6 November 10:39, word for word:** "- To little spacing between Switch toggle and the text label for it.
- Distinction between disabled section and enabled is not visible. I'm not even sure if the distinction exist. In this example, the section below when "Agens can connect" is off, the bottom section should be greyed out. It's also wrong to change the color of the switches enabled state when disabled. It should still have the right actual enabled color but faded with opcaity. Changing color gives the wrong read."

**The owner, 6 November 02:07, word for word:** "No left padding "Create new notes instead" btn. I can't be pointing thes out one by one. The design system should fix this in a robust manner." · "Hover state is different from rest state and is misaligned for "more options" btn. How can this even happen. What unnecesary complaexity you are adding here. Bts are the simplest and basic component, get these right at least." · "Why do you use btns for toggles, who does that. It's so confusing. Use proper components, use the swtich toggle for AI agent connecting options. If you are using btn for toggles anywhere else, change it to Switch toggle." · "Customize toolbar is still not integrated and you stopped work, why?? I'm waiting for these to be integrated and you stop. DO not waste time." · "Pin/unpin loading state has at least 2 variation, one with animation at the border and another with a circular spinner in the middle overlaid. We don't want multiple variations where the same thing would have done. So, de duplicate redundancies and minimise number of superfluous componenet variations without losing the core need and fucntionality." · "While typing "/" what do you mean "No blocks match. I should see the list of available blocks to pick and insert like in Notions or MS Loop. This feature is not working at all. I've no way to insert a table today." · "Image addition is still not implemented and you stop work. I've already told you all of these needs to be implemented, why stop before it's done." · "Most notification should auto dismiss. We make a notification a manual dismiss only if we want to force the user to read it. I just deleted a file and the confirmation of the delete is a manual dismiss. It doesn't warrant a manual dismiss. Audit all types of notifications and make sure it's the right type and fix all notifications." · "The improvement spec and framework for "Actions" look good. Implement this. I'll validate it by actual user testing." · "Make the Project color border, a togglable option with Switch toggle, on by default and the border thickness should be 2 px."

The direction is approved, so every row is built in *make this production-ready* with no design pause ([D-354 to D-360](decisions.md#d-354-buttons-keep-one-geometry-and-never-lose-their-padding)). A row is done only when its evidence is recorded in [gate evidence](gate-evidence.md#owner-feedback-batch-6-november-ofb) **and** the change is on green `main` and visible in the owner's Preview. Rows assert what a person sees in the built app, never that a handler fired. The system rules (OFB.1 to OFB.12) are enforced by checks that fail the build, so a defect of the same kind can't come back on another screen.

**Against the promise, 6 November afternoon: OFB is met.** All 31 allocated rows have matching evidence, including the explicitly scoped image slice. Final combined `ca6ae179` passed exact-head Windows CI `42179605825`; the scheduled Preview recorded `ready: ca6ae17` at 13:12. OFB.29 and OFB.32 to OFB.34 are unused numbers, not requirements or missing proofs; their not-applicable evidence is recorded alongside the stage. This does not close the remaining MP, image or MAI gates, or the owner's Actions acceptance.

**Try it (in Preview):**

1. Start the first run with existing notes ("We found your notes"). Every button ("Create new notes instead", "More options", "Back") has the same space before its label as after it. Hover, press and Tab onto "More options": only its colour changes; nothing moves or resizes.
2. Open Settings → Agents. Every on/off choice ("Agents can connect", "Read public notes" and the rest) is a Switch that slides on and off; there's no on/off button anywhere in Settings.
3. Open Settings → Project. "Project colour border" is a Switch, on by default; the window outline is 2 px in the project colour, and turning it off removes the outline at once and after a restart.
4. Pin and unpin a note in Files and a project in Open. Each shows the same pending arc on the control's own border, then a brief success outline. No spinner sits on top of any control.
5. Delete a note. "Deleted" appears and goes away by itself after a few seconds (Undo is offered while it shows). A failure that needs a choice stays until it's dismissed.
6. In a note, type "/" on an empty line. A list of every block appears at once, grouped (Text, Lists, Media, Advanced): headings, lists, to-do, quote, code, divider, table, image and the rest. Arrow down to Table and press Enter, or click it: a 3 × 3 table appears with the caret in its first cell. Type "tab" to filter; Esc closes the list and keeps what was typed.
7. Add an image by pasting, dropping, "/" Image and Insert image. It shows inline, saves next to the note, and survives a restart.
8. Open Customize toolbar from the toolbar. Reorder, hide and restore a command; the toolbar in the writing window changes at once and keeps the change after a restart.
9. Press the Actions shortcut, type a few letters and run an action; the [Actions spec](../experience/actions.md) Try it applies in full.

| Row | Done when | Evidence required |
| --- | --- | --- |
| OFB.1 | Every button variant (primary, secondary, subtle, danger, text, icon-and-label, menu button) has a token-driven inline padding greater than zero on both sides; no view or fragment can override it to zero. A label is never flush against its fill or outline. | Design-system check in `packages/ui` tests: renders every variant × size and fails on computed `padding-inline-start` or `-end` of 0 or on a literal (non-token) value; `pnpm check` runs it. Screenshot of the first-run "We found your notes" buttons, light and dark |
| OFB.2 | Rest, hover, pressed, focus-visible, disabled, pending and selected states of every button variant share identical geometry: same box, padding, border width and label position. Only colour, ink and the focus ring change. | The same check measures every variant in every state and fails on any difference in bounds, padding or border width (0 px tolerance); one built-app journey hovers, presses and focuses "More options" on the first run and asserts unchanged bounds frame by frame |
| OFB.3 | No surface draws a separate hover layer (pseudo-element, overlay or wrapper) offset from the button's own box; hover paints the button itself. | Lint or check over `packages/ui` styles fails on hover fills drawn outside the control's box; review of the "More options" fix names the removed cause |
| OFB.4 | The owner's two screenshots are fixed in the built app: "Create new notes instead", "More options" and "Back" have padding, and "More options" hover matches its rest geometry. | Built-app journey on the first-run step with existing notes; screenshots at default and narrow sizes, light and dark |
| OFB.5 | Every binary on/off setting uses the Switch primitive with its label, never a button with a pressed or selected state. Settings → Agents uses Switches for "Agents can connect", "Read public notes" and every other on/off choice. | Built-app journey: toggling each Agents Switch by click and by Space changes the setting and survives reopening Settings; screenshot light and dark |
| OFB.6 | An audit lists every `aria-pressed` button and every button with a selected state. Binary settings use Switch; writing-window toolbar mode icons (Focus mode, light/dark), editor formatting toggles and segmented choices of three or more are exceptions (D-368). | `ui:check` rejects binary setting buttons and admits only writing-toolbar icon modes, formatting and genuine grouped choices; the audit table is recorded in gate evidence |
| OFB.7 | A Switch commits like every other setting: the own-border pending arc while saving, success outline, failure keeps the old value with Retry outside the control; keyboard (Space) and screen-reader name and state (`role="switch"`, `aria-checked`). | Unit test of Switch states; journey with a refused write shows the old value kept and Retry; accessibility check names and states |
| OFB.8 | "Project colour border" is a Switch in Settings → Project, on by default for new and existing projects. On: the writing window shows a 2 px outline in the project colour, from a token. Off: no outline, nothing else changes; the choice survives restart. | Built-app journey: default on and measured 2 px border, turn off, outline gone, restart, still off; token check that the width is a token, not a literal |
| OFB.9 | One pending feedback pattern per need: compact controls (pins, icon buttons, Switches) use only the own-border pending arc (dashed under reduced motion), then a success or danger outline. The overlaid centre spinner is removed from pin and unpin everywhere (Files, Open, pinned lists). | Built-app journeys for pin and unpin in Files and Open with a slowed save: the arc shows, no spinner element exists over the control; the spinner variant is deleted from `packages/ui`, not hidden |
| OFB.10 | Duplicate state variants are removed design-system-wide: an inventory of loading, pending and commit variants per primitive keeps one per need and deletes the rest, without losing a state a person needs (pending, success, failure with Retry, reduced motion). | The inventory table in [UI states audit](../design/ui-states-audit.md) with kept and removed variants; component inventory count before and after; gallery shows only the kept variants |
| OFB.11 | Every notification is in one inventory with its type and reason: auto-dismiss by default (success and info, including "Deleted" with Undo); must-read (manual dismiss) only when the person has to read it or make a choice, such as data at risk or an error whose recovery needs a decision. | A test over the inventory fails when a notification has no type or reason, when any notification isn't in the inventory, or when a must-read row has no reason from the allowed list; the inventory is in the UI states audit |
| OFB.12 | The built app follows the inventory: deleting a note shows an auto-dismissing "Deleted" with Undo that goes away by itself; timers still pause on hover, focus and an inactive window; must-read notifications stay until dismissed. | Built-app journey deletes a note and asserts the notification disappears unaided within its timeout and Undo works while it shows; one must-read case asserts it stays |
| OFB.13 | Typing "/" on an empty line, or after a space, opens the block menu with every available block listed at once, grouped (for example Text, Lists, Media, Advanced), each with its icon and name, like Notion or Loop. "No blocks match" appears only when a typed query matches nothing. | Unit test: empty query returns every block in group order; built-app journey types "/" and asserts the visible list contains Table, Heading 1 to 3, Bulleted list, Numbered list, To-do, Quote, Code, Divider and Image |
| OFB.14 | The block menu works by keyboard and mouse: arrows move, Enter inserts, typing filters, Backspace past "/" closes it, Esc closes and keeps the typed text, a click inserts; it stays inside the window at every size and announces the active item to screen readers. | Journey by keyboard and by mouse; screenshot at the narrowest window size; accessibility name and active-descendant check |
| OFB.15 | Each block inserts what it names and the note saves it as Markdown that round-trips (heading, list, to-do, quote, code fence, divider, table, image). | Markdown round-trip units per block; journey inserts each block, saves, reopens and compares the file |
| OFB.16 | A person can insert a table from "/" and from the toolbar: 3 × 3 with a header row, caret in the first cell; Tab moves between cells and adds a row at the end; the table saves as a GitHub-flavoured Markdown table and reopens the same. | Built-app journey inserts, fills, saves, restarts and asserts the cell text on screen and the file's table text |
| OFB.17 | A person can add an image by paste, drop, "/" Image and Insert image (slice 1 of [Images](../experience/images.md)); it shows inline at once, is stored in normal Git next to the note within the 20 MiB cap (I1 accepted, D-360), and survives restart. | Built-app journey per entry path with fixture images; file written where the spec says; oversize image refused with a named reason and nothing written |
| OFB.18 | Image waits and failures follow the rules: a placeholder of the right size while it loads, a broken image offers Retry, no layout jump when it arrives, and the note text is never blocked or lost. | Journey with a slowed and a failing image load; screenshot of the placeholder and the failure state, light and dark |
| OFB.19 | The image controls approved in the mocks (images menu, Rounded corners, Limit height, Edit image) work in the built app for the slice delivered, or each missing one is listed honestly in gate evidence with its next slice. | Journey per delivered control; the remaining list in gate evidence |
| OFB.20 | Customize toolbar is reachable where the approved toolbar design puts it (the toolbar's own menu, and Settings if the design has it); reorder, hide, show and Reset change the live toolbar at once and persist across restart, with no added element in the writing window beyond the approved toolbar. | Built-app journey: open Customize toolbar, move and hide a command, close, assert the live toolbar order and visibility, restart, assert again, Reset |
| OFB.21 | Customize toolbar uses the design system as approved: its toggles are Switches, its buttons pass OFB.1 to OFB.3, it confirms each change per the UI states rules, and narrow windows wrap rather than clip. | Screenshots at default and narrow sizes, light and dark; the OFB.1–OFB.3 checks cover it |
| OFB.22 | Actions, stage MACT of the [Actions spec](../experience/actions.md), is built to the approved spec with the defaults on its open questions accepted, for the owner's own user testing. | **Met:** delivered Actions and Help evidence is in [gate evidence](gate-evidence.md#owner-feedback-batch-6-november-ofb); final `ca6ae179`, exact-green CI `42179605825`, Preview ready at 13:12 on 6 November. The owner's user-testing session remains the acceptance and is recorded when it happens; separate open MACT proofs are not claimed complete. |
| OFB.23 | Each item lands on green `main` as its own visible slice (smallest first), Preview shows it within 10 minutes, and the owner gets a one-line "try this" for it. No item is reported done before it's in Preview. | **Met:** per-item commits, gates and Preview markers are in [gate evidence](gate-evidence.md#owner-feedback-batch-6-november-ofb). Final combined `ca6ae179` landed on exact-green CI `42179605825`; Preview recorded `ready: ca6ae17` at 13:12, within 10 minutes of landing. Coordinator verified and sent the four Try-its to main at 13:13. |
| OFB.24 | The owner's corrections are rules: buttons, Switches, one pending pattern and notification types are in AGENTS.md's design-system rules, the [component catalog](../design/system/components.md#switch) and the [UI states audit](../design/ui-states-audit.md#owner-rules-6-november), backed by the checks in OFB.1, OFB.2, OFB.6 and OFB.11. | The commit that adds them; the checks failing on a deliberately broken fixture |
| OFB.25 | Every Switch has a positive token gap between track and label, owned by its root layout; default computed gap is 8 px. | The existing design-system renderer check asserts the token and 8 px computed gap; deliberately zero/literal gap fails |
| OFB.26 | Disabled controls retain their actual colours and fade once at `opacity.disabled` (40%), including the Switch label and reason; disabled On never looks Off. | Existing style lint rejects disabled hue overrides; renderer check compares enabled/disabled button and On/Off Switch colours and row/descendant opacity |
| OFB.27 | With Agents can connect Off, all four dependent Switch rows are faded, disabled, unfocusable and inoperable, keeping "Turn on Agents can connect first"; enabling the parent restores them without changing stored permissions. | Built Agents journey asserts computed opacity and colours, disabled semantics, Tab skips, click changes no value, parent enables and Tab reaches Read public notes |
| OFB.28 | Try it: Settings → Agents, turn Agents can connect Off. The four rows below fade and cannot change; Read public notes stays On in its real faded colour, and every track has a clear label gap. Turn the parent On: the rows become usable again. | Same journey, enabled/disabled captures, fast-check gate, landed main SHA and scheduled Preview ready marker; D-367 and instruction/foundations rules in the same commit |
| OFB.30 | The writing toolbar matches `863e7c2c^`: icon-only mode buttons, original icons, order, gap and panel padding; `aria-pressed` flips and the actual focus/theme changes. Settings Switches remain unchanged (OFB.5–OFB.7). | Render guard rejects labelled/Switch toolbar modes; built-app journey covers mode effects and pressed state; invisible pre-change/restored captures compare toolbar geometry and states. Try it: open the toolbar and toggle Focus mode and light/dark. |
| OFB.31 | Code blocks have a slightly different background fill, without a new border, using the same semantic token in editor and published output. Light/dark/contrast retain AA text. Existing inline code already shares `code.background`, so keeps that shared fill. | `pnpm tokens`, `pnpm check`, built-in contrast guard and light/dark own-window captures. Try it: write a fenced code block and switch light/dark; its fill is subtly distinct from the note. |
| OFB.35 | Owner: "Focus mode for table should focus the entire table. No sub highlighting within table." Every cell shares the whole-table undimmed band; outside paragraphs stay dimmed. Existing list, quote, callout and code-block granularity is unchanged. | **Met:** table units and the built-app mask journey passed on final `ca6ae179`, exact-green CI `42179605825`; Preview ready at 13:12 on 6 November. Every cell resolves to the table bounds, never a row or cell paragraph; the journey verifies all cells inside the computed full-strength mask and outside paragraphs in the dimmed mask. Try it: turn Focus mode on and move the caret between table cells; the entire table stays clear without internal highlighting. |

**What must not happen:** a note's text lost or blocked while any of this saves; a Switch that shows on while the setting is off; a notification that hides an error the person must act on; an element added to the writing window beyond the toolbar, the border and the approved image controls; any test window on the owner's screen.

## UI states, after visual approval

### Phase-2 Close-hover and Files pin

**Exact-brief acceptance, `26c3bd1f829d43a9a10021e2649b65531f19e728`:** the late full brief is reconciled. The same 68 focused units and all 12 combined native journeys pass; the exact clean pushed head was built before packaging. Native Close cases now exercise New note location, Settings, Share, Customize toolbar and Delete confirmation, plus New project and Idea feedback, at 1132 × 812 and 480 × 360 in light/dark. Every sampled frame and the post-hover state must have identical bounds and computed padding on semantic header/body/footer edges; every tooltip must be outside the modal. Toolbar/AI-design views were not edited.

Named pin proofs additionally assert the `Pin <name>` tooltip, `Unpin <name>` keyboard name, immediate appearance in Pinned, visible resting pin/pressed state, stable hover geometry, unchanged selection and note bytes, failure/Retry after selection changes, actual restart and touch access. New rows in Pinned intentionally move content below them; the resting icon's alignment is therefore measured relative to its row, not against the row's old absolute screen position.

The location fixture waits for the loaded/focused Hello note and actual new public-note state before typing/saving; its second opening uses the explicit status-pill action because automatic backup prompts once per session. The inherited Settings bounds fixture now waits for its real entry animation to settle. These are explicit prerequisites, not tolerance increases or waived assertions.

One corrected candidate at `focus-notes-work/preview/candidates/26c3bd1f` passed both Field notes/Garden notes inspection, then replaced only the newly authorized 62832/65092 review (scoped WhatIf first). Normal Shell receipt has no E2E variables. Per-PID proof verifies new Electron 4388 / launcher 14240 / HWND 2752998 after 22.0 s, 10/45 actually exposed points, bounds 1970,314–3102,1126. Both prior candidates were preserved, never regenerated.

The 07c2e31a rows below are the historical first delivery; the corrected combined proof uses the same documented commands and exact final head above.

Worker17 implemented owner item 7 before item 6. The existing five fixes are preserved. App local/origin are clean at `07c2e31a71fe4ae056fdf87c2a5742898f872de0`; its exact-head build passed all 12 combined native checks before packaging.

| Scoped check in worker17 | Result |
| --- | --- |
| `pnpm exec vitest run packages/core/test/files-app.test.ts packages/ui/test/file-tree-detail.test.tsx packages/core/test/project-settings.test.ts packages/core/test/theme-manager.test.ts tools/test/layers.test.mjs` | Passed, 68 tests: acknowledged row pin/unpin, concurrent pins, explicit hovered target, menu Retry after selection changes, preserved selection, existing Files, project/theme scope and structural layers |
| UI, UI-runtime and desktop package typechecks; scoped core typecheck using `scratch/ui-states-worker13-core-tsconfig.json` | Passed; external config now targets worker17 throughout, including Files tests |
| `node tools/check-boundaries.mjs`; `pnpm ui:check`; component inventory and schema regeneration | Passed: 784 documents / 82 components / 726 commands; existing hover-capability rule retained |
| Desktop build; `FOCUS_NOTES_E2E=1 pnpm --filter @focus-notes/desktop exec playwright test review-feedback.spec.ts --workers=1 -g "Close tooltip never"` | Passed, 2 native tests spanning three dialog variants, two sizes, both themes, repeated pointer/keyboard tooltip cycles and frame-by-frame geometry; body padding is independent of appended portal siblings |
| `FOCUS_NOTES_E2E=1 pnpm --filter @focus-notes/desktop exec playwright test review-feedback.spec.ts --workers=1 -g "Files pin swaps"` | Passed, 2 native tests: no row/label shift, explicit note/folder target without navigation, persisted pin/unpin, keyboard action, refused state write with exact Retry after selection changes, process restart, touch Unpin and exact note bytes |
| `pnpm --filter @focus-notes/desktop run build`, then `FOCUS_NOTES_E2E=1 pnpm --filter @focus-notes/desktop exec playwright test review-feedback.spec.ts ui-states.spec.ts --workers=1 -g "Files pin swaps\|Close tooltip never\|Settings keeps navigation\|Agents code Copy\|menu explanations\|full-app Connect\|Themes applies\|review feedback: project scheme\|theme and font choices"` | Passed on clean pushed `07c2e31a`: all 12 native journeys, preserving the original five fixes alongside the two additions |
| External `ui-states-candidate.cjs --feedback-only`, normal generated `Open review build.cmd` launch, per-PID exposure receipt | Passed: one candidate at `focus-notes-work/preview/candidates/07c2e31a`; both distinct projects, notes, Settings schemes, Open cards and loopback repositories inspected invisibly, with own-PID cleanup. Only then old Electron 2480 was closed via worker17's scoped script, WhatIf first; its launcher exited. New Electron 62832 / launcher 65092 / HWND 2621926 has no E2E variables, is titled Focus Notes, and passed actual monitor exposure after 21.6 s (20/45 points; bounds 1970,314–3102,1126). |
| `node .\slate\scripts\runtime-host.mjs check --repo . --host documentations` and external headless changed-page checker | Passed: changed audit/DoD/system/wait pages have one H1, resolving evidence anchors, no page-wide overflow and light/dark rendering |

**Why the repeated Close bug escaped:** the old owner build's Idea feedback dialog loses 24 px when a tooltip becomes its last child (580 → 556 px). Prior tooltip checks explicitly skipped dialog-height rules, while taller dialog content masked the padding loss. The shared primitive now declares content-slot edges; it does not patch a particular dialog's height or raise a z-index.

**Try it:** hover Close in Settings, New project and short Idea feedback; repeat, then focus Close by keyboard. None moves or resizes. In Files, hover a note/folder or focus its row, then use the pin in its type-icon slot. It must not open/select/expand that row. Restart and confirm Pinned persists; touch users can act without hover. Failure retains the acknowledged pins and offers Retry for the original target/value, never a replayed toggle.

All test apps use scoped finally cleanup. No full suite, CI wait, main app merge, release, real-account write, toolbar-customizer or AI-scan change is claimed. Phase 2 is not complete.

**Current owner review:** leave Electron 4388 and launcher 14240 open. Start future reviews only through the public normal Shell entry and require a new per-PID exposure receipt; do not drive, activate, move or blindly relaunch this review. Both Field notes and Garden notes are preserved. The old 9c512e40 candidate was not regenerated; protected Preview, galleries and docs were not stopped.

### Phase-2 fixed Settings navigation and combined checks, b83c1e0c

Settings uses the sealed navigation-height dialog variant: 600 px high/minimum, clamped to the available overlay space. Its body never scrolls. Tabs owns one content-only scroller while navigation and Send feedback remain outside it. A body shorter than the 400 px side-navigation budget, or too narrow for side-by-side content, uses wrapping horizontal tabs; navigation itself never gets a scrollbar. Other dialogs and Tabs retain their existing defaults.

| Scoped check on `b83c1e0c` | Result |
| --- | --- |
| `pnpm tokens`; UI and desktop package typechecks; `node tools/check-boundaries.mjs`; desktop build | Passed |
| `pnpm --filter @focus-notes/ui-runtime exec node src/cli/ui-check.ts --write`; `pnpm ui:check` | Passed, 783 documents / 82 components / 725 commands; contracts, fixtures and schemas committed together |
| `pnpm exec vitest run packages/core/test/project-settings.test.ts packages/core/test/theme-manager.test.ts tools/test/layers.test.mjs` | Passed, 35 focused unit/static tests on the combined implementation |
| `FOCUS_NOTES_E2E=1 pnpm --filter @focus-notes/desktop exec playwright test review-feedback.spec.ts ui-states.spec.ts --workers=1 -g "Settings keeps navigation\|Agents code Copy\|menu explanations\|full-app Connect\|Themes applies\|review feedback: project scheme\|theme and font choices"` | Passed, 8 native journeys on the combined implementation |

The Settings journey checks the navigation's unchanged bounds while real content scrolls, a non-scrolling dialog body, every category and feedback action in view, and vertical/short-window fallback orientation at 1400 × 850, 1024 × 720, 600 × 480 and 480 × 360. The native theme-refusal fixture now starts on an actual note rather than leaving the full-app empty Open surface active underneath Settings; the structural portal correctly prevents that full-app surface's covered controls being clicked. The older blur fixture waits for acknowledged scroll-edge state rather than racing startup scroll restoration. No production recovery or onboarding behavior was weakened.

**Try it:** open Settings → Agents and scroll long configuration content. Categories and Send feedback stay fixed. Make the window short: tabs wrap above the content, still without navigation scrolling. All five fixes are implemented in the candidate branch; packaging and verifying one exact-head, two-project owner candidate is still pending. No phase completion, main app merge, full suite, CI wait or release is claimed.

### Phase-2 code Copy overlay, a0e29706

The shared CodeBlock uses an absolute top-right IconButton, retaining the supplied localized Copy name/tooltip. Source text fills the code box rather than yielding a column to a text button; token-based top clearance avoids covering source bytes, and line breaks are preserved.

| Scoped check on `a0e29706` | Result |
| --- | --- |
| `pnpm tokens`; UI and desktop package typechecks; `pnpm ui:check`; `node tools/check-boundaries.mjs`; desktop build | Passed |
| `FOCUS_NOTES_E2E=1 pnpm --filter @focus-notes/desktop exec playwright test review-feedback.spec.ts --workers=1 -g "Agents code Copy"` | Passed: real Agents JSON block uses full text width; button is absolute/top-right/icon-only, is named Copy and exposes its keyboard tooltip; copying preserves exact JSON bytes in memory, never the owner's clipboard |

**Try it:** Settings → Agents, then focus or hover the small Copy icon at the code block's top-right. This is fix 4 of 5; Settings scrolling and the combined review candidate remain outstanding.

### Phase-2 menu description tooltips, f879f991

Shared MenuButton command, choice and submenu content keeps reasons as accessible descriptions rather than visible secondary lines. Tooltip placement reuses the existing Tooltip primitive; unavailable commands remain keyboard reachable, inert and described. No labels or behavior outside menu presentation change.

| Scoped check on `f879f991` | Result |
| --- | --- |
| UI and desktop package typechecks; `pnpm ui:check`; `node tools/check-boundaries.mjs`; desktop build | Passed |
| `FOCUS_NOTES_E2E=1 pnpm --filter @focus-notes/desktop exec playwright test review-feedback.spec.ts --workers=1 -g "menu explanations"` | Passed: Publish has its unchanged accessible name and stable reason description; description occupies no secondary row; tooltip appears on focus and hover and clears on focus departure |

**Try it:** open More and focus or hover Publish. Only its label appears in the menu; its explanation appears as a tooltip. No publishing is performed. This is fix 3 of 5, not phase completion; owner review remains unchanged.

### Phase-2 structural overlay layers, b031948f

The [window stacking contract](../design/system/overview.html#window-stacking) is implemented in the candidate only. One direct AppRoot host isolates full-app surfaces from panels; modal descendants send their menus back to the window root. Docked panels, floating panels, full-app surfaces, menus/tooltips and notifications have named, ordered token roles. The former raw scroll-fade index now uses the mask token. No app workflow or note persistence changed.

| Scoped check on `b031948f` | Result |
| --- | --- |
| `pnpm exec vitest run tools/test/layers.test.mjs` | Passed, 5 tests: semantic order, role aliases, raw-index mutation probes and scan, single-host/portal routing, anchored surface order |
| `pnpm --filter @focus-notes/ui run typecheck`; `pnpm --filter @focus-notes/desktop run typecheck`; `node tools/check-boundaries.mjs` | Passed |
| `pnpm tokens`; `pnpm --filter @focus-notes/ui-runtime exec node src/cli/ui-check.ts --write`; `pnpm ui:check` | Passed; generated catalog committed |
| `pnpm --filter @focus-notes/desktop run build` | Passed |
| `FOCUS_NOTES_E2E=1 pnpm --filter @focus-notes/desktop exec playwright test review-feedback.spec.ts --workers=1 -g "full-app Connect\|Themes applies"` | Passed, 3 journeys: both Themes restart paths; Settings and Connect use the single root host, Connect is the painted hit target above docked Files, note bytes unchanged |

**Try it:** keep Files docked, open Settings and Sign in to show Connect. Files and its header stay behind the full-app step; the title band remains available. No real sign-in was performed in verification. Test apps were closed with scoped finally cleanup; the owner's review was untouched. Menu tooltips, code Copy and Settings scrolling remain in progress.

### Phase-2 Themes project scope, bc45a4e1

The [owner's new feedback queue](../design/ui-states-audit.md#owner-feedback-queue-5-november) remains in progress. This is the first of five fixes, not phase completion. No app merge, full suite, CI wait, release or review-window replacement occurred.

| Exact scoped check in worker16 at `bc45a4e1` | Result |
| --- | --- |
| `pnpm exec vitest run packages/core/test/project-settings.test.ts packages/core/test/theme-manager.test.ts` | Passed, 30 tests: fixed-project choice/preview/refusal/Revert, unchanged defaults/other project, App-default path, stale sheet rejection and existing theme/reading behavior |
| `pnpm exec tsc --noEmit -p E:\Projects\side-projects\focus-notes-work\scratch\ui-states-worker13-core-tsconfig.json` | Passed; external config's extends/typeRoots/includes all target worker16 |
| `pnpm --filter @focus-notes/desktop run typecheck` | Passed |
| `pnpm ui:check` | Passed, 780 documents / 82 components / 725 commands; no generated schema changes |
| `pnpm --filter @focus-notes/desktop run build` | Passed |
| `FOCUS_NOTES_E2E=1 pnpm --filter @focus-notes/desktop exec playwright test review-feedback.spec.ts ui-states.spec.ts --workers=1 -g "Themes applies\|theme and font choices"` | Passed, 3 native journeys: both theme scopes with computed canvas/text tokens, sheet reopen and real process restart; existing refused theme/font Retry journey |

The regression first failed against the old built app with `html[data-theme="sepia"]` after a stored Dusk choice. The App-default baseline applied Dusk correctly. The new native fixtures assert Garden settings unchanged and exact note bytes retained; cleanup is finally-scoped to each test PID, dry-run before actual. The size-Retry unit fixture now allows startup persistence before injecting failure, so an unrelated startup toast cannot be mistaken for the tested Retry; no runtime recovery behavior was altered.

**Try it:** in Field notes with a fixed theme, open Settings → Appearance → Themes, choose a light and a dark theme, close/reopen the sheet and restart. This window follows the choices; Garden and app defaults do not change. Repeat with App default to verify the app slot still changes. Final owner candidate waits for the remaining four fixes.

**All eight design slices were approved** (owner, 4 November 14:06), including the compact border-spinner rule. The [audit's approval table](../design/ui-states-audit.md#visual-review-and-approval) records the authorization for phase 2. The rows below specify implementation evidence, not completed acceptance: silent failures land first, then commit states, with scoped typechecks, related unit tests and one journey per slice. App code stays on `vq-ui-states`; no full suite, CI wait or benchmarks are authorized by this increment.

| Slice | Wiring done when | Unit evidence, after approval | One related journey, after approval |
| --- | --- | --- | --- |
| D1 · Notifications (F3, F4, F10) | The notification host shows at most 3 pills, errors first; repeated subjects update/coalesce; errors and decision warnings stay until resolved or dismissed. Visible-only timers pause on hover, focus and window blur. Withdraw offers Undo only if it can restore the same link; otherwise explain the irreversible consequence before acting. | Queue priority/limit, coalescing, hard dismiss, visibility and pause/resume with fake clocks; notification region naming; same-link withdrawal restoration or irreversible confirmation. | Trigger 4 outcomes while writing, recover an error, dismiss a pill and see the next queued outcome without focus loss; withdraw and restore a reversible link. |
| D2 · Fields (F1, F2, F12) | TextField and ColorField use real commit results when bound to persisted fields: pending and confirmed each hold at least 200 ms, only the field locks; failed values remain editable with Retry/Revert; storage errors are never silent. Draft-only colour editing does not claim storage before Save. AI connection details commit independently; the provider-checked access key has its own explicit-save group. | Instant/slow/rejected writes; minimum beats; retained input; last-confirmed rollback; late response ordering and stable focus; key-check failure cannot claim Saved. | Change a project name and colour, inject a write failure, retry and reopen to find the stored values; distinguish connection details from the access-key Save. |
| D3 · Switches (F2) | A Switch committing a persisted value stays the same focusable element while pending; confirmation shows the stored value; a failure restores the last confirmed value with Retry, without blocking neighbours. Draft-only switches keep their existing Share/Apply boundary, without inventing per-toggle writes. | Instant/slow/rejected commits, 200 ms floor per beat, lock release at confirmation, stable focus and rollback. | Toggle watermark, force failure, use Retry and verify the kept value after reopening project settings. |
| D4 · Choices (F2, F14) | SegmentedControl, ThemeGallery and FontChoice confirm on the chosen option, lock only their group, and retain input on failure; keyboard browsing does not save every arrow step. Slider and PickerButton follow the same approved commit treatment. Hover styles in the audited components are hover-capability gated, with pressed feedback. | 500 ms pause/blur/release semantics; a single in-flight commit per group; stale-result ordering; Retry/Revert and keyboard focus; the static no-bare-hover enforcement rule. | Change appearance, theme and font using keyboard and pointer; inject failure, recover and reopen to check persistence; touch emulation never leaves hover stuck. |
| D5 · Empty spaces (F6) | Files, Open, AI connections, sharing and site-preview lists use the approved empty wrapper, minimum size, cause and next action; loading and errors never masquerade as empty. | First-use/filtered/cleared/all-done variants; section/view/component sizing; good-news tone; no empty flash during loading. | Visit the empty lists, use each available first action and see content replace the empty state in the same wrapper. |
| D6 · Recovery (F4, F5, F11, F15) | Open, New project, Local import, history and broken images expose a scoped recovery action and optional Details, keeping successful work and drafts. Failure copy names what is safe, including appearance and AI rewrite failures. No retry silently repeats completed destructive work. | Failure classification, preserved input, retry target and partial-result safety; optional Details; image alt fallback; safe-clause copy review. | Fail Open/import/history and an image read; retry from each surface without closing it or losing the draft. |
| D7 · Long operations (F7, F8, F13) | New project and Publish stream real steps, real-count progress and elapsed time with Cancel; failures name the failed step and preserve completed work; a crashed panel offers recovery without discarding the note. Native startup resolves the theme background before showing the window, without a blank or white frame. | Step transitions, known/unknown totals, cancellation and partial retry, retained draft, crash-boundary fallback, single outcome announcement and resolved startup scheme. | Start in light and dark, run a multi-step operation, cancel once and retry a failed step; recover a crashed panel with the note intact. |
| D8 · Section loading (F9) | Agents, the share item and history load independently in their own shape: 300 ms delay, at least 500 ms once visible, 3 shimmer passes then still; refresh keeps old content until replacement is ready. | Fast/slow/failed/empty load tracks; finite passes; reduced-motion static shapes; no stale overwrite or duplicate announcements. | Load and refresh the 3 sections with delayed/failed responses; navigation remains usable and Retry replaces only the affected section. |

**Try it in phase 1:** use the [review hub](http://127.0.0.1:5231/?f=mock.uistates.hub), compare Before/After and Play in light, dark and reduced motion. **Try it in phase 2:** perform the approved row's journey in the real app. Record exact-head evidence only after that slice's approval and implementation.

### Phase-2 evidence, 4 November

**W2 infrastructure is verified on `vq-ui-states` at `dbf53479`; no D2–D4 acceptance is claimed.** Rejected bound setters and action sequences report an error with Retry, stop dependent actions and preserve the original retry arguments. Keyboard/startup commands and unhandled renderer rejections use the same reporter. Settings writes are serialized and failed writes do not alter the confirmed appearance/reading values or leak into later writes.

| Check on `dbf53479` | Result |
| --- | --- |
| `pnpm --filter @focus-notes/core --filter @focus-notes/ui-runtime --filter @focus-notes/desktop run typecheck` | Passed; desktop typecheck repeated after journey edits |
| `pnpm exec vitest run packages/core/test/settings-failures.test.ts packages/core/test/app.test.ts packages/core/test/settings-app.test.ts packages/core/test/theme-manager-app.test.ts packages/ui-runtime/test/failures.test.tsx` | 4 files, 35 tests passed; the additional `theme-manager-app.test.ts` selector matched no file |
| `pnpm --filter @focus-notes/desktop run build` | Passed |
| `pnpm --filter @focus-notes/ui-runtime exec node src/cli/ui-check.ts --write` | Passed: 695 documents, 81 components, 549 commands; generated files unchanged |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test e2e/ui-states.spec.ts --workers=1 -g "a rejected settings write"` | Passed: a real isolated state-file write fails, Retry persists 110% scale, and reopening Settings shows that value. Cleanup ran with only the journey's PID, first with `-WhatIf`, then without. |

**Follow-up:** the modal host and project prerequisite gaps above are resolved in the following increment. W2's evidence remains historical; it does not by itself accept D2–D4.

### Phase-2 functional increment, bf1c5afd

`vq-ui-states` now includes the approved project/Open implementation through a normal merge (`36e93da4`), modal notification recovery (`5251ef0d`), the notification queue (`414b9341`) and the first commit-track controls (`bf1c5afd`). App code remains off main.

| Check | Result |
| --- | --- |
| `pnpm typecheck` after the project merge | Passed for all workspace packages |
| `pnpm --filter @focus-notes/core --filter @focus-notes/ui --filter @focus-notes/ui-runtime --filter @focus-notes/desktop run typecheck` | Passed on the commit-track increment |
| `pnpm exec vitest run packages/core/test/commits.test.ts packages/core/test/project-settings.test.ts packages/core/test/tasks.test.ts packages/core/test/settings-failures.test.ts packages/ui/test/commit-controls.test.tsx packages/ui-runtime/test/failures.test.tsx` | 6 files, 22 tests passed: separate 200 ms beats, stale confirmation timers, failed draft/Revert, 500 ms keyboard pause, stable focus, ordered project patches, rejected settings and local/global recovery |
| `pnpm exec vitest run packages/core/test/notifications.test.ts packages/core/test/app.test.ts packages/core/test/settings-failures.test.ts packages/ui/test/notification-layer.test.tsx packages/ui-runtime/test/failures.test.tsx` on the notification increment | 5 files, 27 tests passed: priority/queue, visible-only clocks, hard-dismiss actions/errors, coalescing, pause/resume and modal top-layer marker |
| `pnpm --filter @focus-notes/desktop run build` | Passed |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test e2e/ui-states.spec.ts --workers=1` | 3 journeys passed: rejected scale/Retry/reopening; F6 and pointer Retry above the open Settings modal; project-name blur/failure/retained draft/Retry/reopening |
| `pnpm --filter @focus-notes/ui-runtime exec node src/cli/ui-check.ts --write` | Generated schemas current; still fails on 54 inherited sharing/site-preview view findings. No new canvas finding remains. |
| `node E:\Projects\side-projects\focus-notes-work\scratch\ui-states-candidate.cjs` | Passed: copied exact-commit output into the candidate, opened it invisibly, used normal Project settings, saved name/watermark, rejected a real state-file write, retained the draft and recovered with Retry. Candidate and journey apps closed; PID-scoped cleanup ran first with `-WhatIf`, then without. |

**Try it:** open `E:\Projects\side-projects\focus-notes-work\preview\candidates\bf1c5afd\Open review build.cmd`, then Project → Name/Watermark and Appearance → Interface size. The candidate uses sample notes and its own profile.

**Acceptance remains partial.** W3's separate commit lane and the first W4/W5 controls are functional. Action-driven project colour/logo/font/theme pickers, other app settings, AI's separate save groups, watermark failure, the full notification queue/withdrawal journey, scoped recovery, empty wrappers, long-operation steps and section shimmer still need their own evidence. The 54 inherited `ui:check` findings are recorded, not silently waived. No full suite, CI wait or benchmark ran.

### Phase-2 project increment, fd5252ee

Colour/preset-logo commit feedback (`78d0a335`), font/theme trigger feedback (`c766d793`) and watermark refusal/recovery proof (`fd5252ee`) are pushed. GitHub repeatedly refused the ordinary branch updates with `Internal Server Error`; one `git push --no-thin origin vq-ui-states` succeeded without changing history. No app code is merged to main.

Project choices retain the attempted selection and error locally while the writing surface keeps its saved identity. Retry uses the latest attempted value, Revert does not write, and the persistent font/theme trigger carries the minimum feedback beat after its popover closes. A refused font/theme write clears its temporary preview, not the retained choice. Theme arrows remain preview-only; Use app default commits explicitly.

| Check | Result |
| --- | --- |
| `pnpm --filter @focus-notes/core --filter @focus-notes/ui --filter @focus-notes/ui-runtime --filter @focus-notes/desktop run typecheck` | Passed on the font/theme increment; core/desktop repeated after watermark test edits |
| `pnpm exec vitest run packages/core/test/project-settings.test.ts packages/core/test/commits.test.ts packages/ui/test/commit-controls.test.tsx packages/ui-runtime/test/failures.test.tsx` | 4 files, 17 tests passed on the combined increment: retained choices, unchanged saved identity, write-free Revert, focusable pending groups/triggers, repeated local Retry failures, preview cleanup, minimum beats and ordered project patches |
| `pnpm --filter @focus-notes/desktop run build` | Passed again at exact candidate head `fd5252ee` |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1` | 5 passed on the combined app build. Watermark's first attempt checked busy state on the RadioGroup rather than its wrapper and tried changing during its 200 ms pending hold; corrected to wait on the real wrapper. |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1 -g "a refused watermark"` | Passed after that selector correction, including failed On/Retry and failed Off/Revert; the actual writing-surface mark and write-free Revert are asserted |
| `pnpm --filter @focus-notes/ui-runtime exec node src/cli/ui-check.ts --write` | Generated contracts/current schemas: 0 fixture gaps, 0 stale files; still fails on the same 54 inherited sharing/site-preview findings |
| `node E:\Projects\side-projects\focus-notes-work\scratch\ui-states-candidate.cjs` | Passed at `fd5252ee`: normal Settings saved name/watermark/colour/logo/font/theme; real name/font write failures retained input and recovered via Retry. Candidate and every journey were invisible, closed, and followed by PID-scoped `-WhatIf` then actual cleanup. |

**Try it:** `E:\Projects\side-projects\focus-notes-work\preview\candidates\fd5252ee\Open review build.cmd`, then Project → Name/Colour/Logo/Watermark/Font/Theme. Synthetic notes and a separate profile only. The [approved gallery](http://127.0.0.1:5231/?f=mock.uistates.hub) remains running.

**Still partial:** SVG logo upload, other app settings, AI's details/key save groups, notification/withdrawal acceptance, scoped recovery, empty wrappers, streamed operations and section shimmer. Project settings evidence does not certify the other D2–D4 surfaces. No full suite, CI wait or benchmark ran.

### Phase-2 app choices and announcements, b7f54383

The app's Appearance and Paragraph spacing groups use the commit lane at pushed `9132ff95`. Named polite confirmation is added at pushed `b7f54383`: a bound control supplies its label, otherwise the outcome says “Change saved.” Confirmation happens once after successful storage, never for a pending or failed attempt, Revert or expiry; draft values never enter the announcement. The existing live region is reused, with no writing-window element added.

| Check on the combined increment | Result |
| --- | --- |
| `pnpm --filter @focus-notes/core --filter @focus-notes/ui-runtime --filter @focus-notes/desktop run typecheck` | Passed |
| `pnpm exec vitest run packages/core/test/project-settings.test.ts packages/core/test/theme-manager.test.ts packages/core/test/commits.test.ts packages/core/test/settings-failures.test.ts packages/ui-runtime/test/failures.test.tsx` | 5 files, 35 tests passed: independent groups, confirmed-value safety, ordered Retry, minimum beats, retained input, single named outcomes and no draft disclosure |
| `pnpm --filter @focus-notes/desktop run build` at `b7f54383` | Passed |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1` | All 7 scoped journeys passed together: scale, app mode/paragraph choices, modal F6/pointer Retry, project name, colour/logo, font/theme and watermark. Reopening preserves mode/spacing; the named live-region confirmation is accessible while Settings stays open. |
| `pnpm ui:check` | Still fails on the same 54 inherited sharing/site-preview findings; 0 fixture gaps, 0 stale generated files |
| `node E:\Projects\side-projects\focus-notes-work\scratch\ui-states-candidate.cjs` | Passed at exact pushed head `b7f54383`; normal Project settings plus app Appearance/Paragraph spacing and named polite confirmations were reached in the invisible candidate. Its synthetic profile/notes are separate. All apps closed; PID-scoped `-WhatIf` then actual cleanup ran. |

The theme-manager test's category list was updated for the Project section introduced by the prerequisite merge. No unrelated CI repair or quarantine was added. This is DOM/role evidence for announcements, not live screen-reader certification.

**Try it:** `E:\Projects\side-projects\focus-notes-work\preview\candidates\b7f54383\Open review build.cmd`. Project settings cover the project controls; Settings → Appearance → Open theme manager covers Appearance and Reading → Paragraph spacing. Remaining app controls/sliders, AI save groups, SVG logo upload and the other D1–D8 gaps above remain unaccepted. No full suite, CI wait or benchmark ran.

### Phase-2 reading sliders and SVG upload, 6a217238

Pushed `7d8811e3` wires the three Reading sliders. Live note preview does not write or change acknowledged appearance; release, blur or a 500 ms keyboard pause commits once. A failed write restores the note's stored appearance while keeping the attempted numeric value and its formatted output in the slider. Other sliders remain usable. Pushed `6a217238` wires SVG upload to the shared logo commit group: Retry reuses the sanitized source without reopening the picker, Revert discards it without writing, and picker cancellation emits no saved outcome. The upload button uses its own border, with recovery outside.

| Check | Result |
| --- | --- |
| `pnpm --filter @focus-notes/core --filter @focus-notes/ui --filter @focus-notes/ui-runtime --filter @focus-notes/desktop run typecheck` | Passed on the slider increment; core/desktop repeated and passed after SVG upload |
| `pnpm exec vitest run packages/core/test/theme-manager.test.ts packages/ui/test/commit-controls.test.tsx packages/ui-runtime/test/failures.test.tsx` | 3 files, 23 tests passed, including transient preview, refused-save rollback, formatted retained values, independent Retry and keyboard pause/blur/focus |
| `pnpm exec vitest run packages/core/test/project-settings.test.ts` | 9 tests passed, including retained upload source, picker cancellation, source-preserving Retry, write-free Revert and named confirmation |
| `pnpm --filter @focus-notes/desktop run build` | Passed for each slice |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1 -g "reading sliders"` | Passed: all three values persist and reopen; refused width keeps 85 characters, independent line spacing saves and Retry restores width |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1 -g "SVG logo upload"` | Passed: real sanitized SVG, actual state-write refusal, Retry with picker deliberately unavailable, later failed upload/Revert preserving the stored Rocket |
| `pnpm --filter @focus-notes/ui-runtime exec node src/cli/ui-check.ts --write` | Schemas regenerated; 0 fixture gaps, 0 stale files. Still fails on 54 inherited sharing/site-preview view findings; not a green static check |
| `node E:\Projects\side-projects\focus-notes-work\scratch\ui-states-candidate.cjs` | Passed at exact pushed head `6a217238`: normal project controls, SVG write refusal/Retry, Appearance/Paragraph spacing and all Reading sliders inspected invisibly |

Every journey and candidate closed its app and ran PID-scoped cleanup, `-WhatIf` first. The review gallery is detached from fresh folder `vq-ui-states-5` on port 5231; HTTP 200 verified. Clock marks recorded worker/production-ready; status says no matching clock, so reviews are tracked manually. No full suite, CI wait, benchmark or app-code merge to main ran.

**Try it:** `E:\Projects\side-projects\focus-notes-work\preview\candidates\6a217238\Open review build.cmd`. Settings → Project → Upload SVG; Settings → Appearance → Open theme manager → Reading. This remains partial D2–D4 acceptance; the other controls, AI save groups and D1/D5–D8 gaps remain.

### Phase-2 known-empty wrappers, 7d8f98fd

**Partial D5 plus inherited static gates, pushed on `vq-ui-states`.** Open/recent, Files, AI, Sharing and site-preview lists use the approved sealed wrapper in their own content. Filtered results say No matches and Clear search restores the list; first-use Open selects a folder; AI's Add connection opens its existing form. Delayed/failed AI reads never become known-empty. Sharing/preview first actions close their transient surface and open Files without toggling an already-open panel shut. Site navigation/section actions lead to Files' existing publish flow, not a new configuration UI.

| Check | Result |
| --- | --- |
| `pnpm check` | Passed, including boundaries, token ownership, generated component inventory and `ui:check`; no inherited static findings remain |
| `pnpm --filter @focus-notes/core --filter @focus-notes/ui --filter @focus-notes/ui-runtime --filter @focus-notes/desktop run typecheck` | Passed |
| `pnpm exec vitest run packages\core\test\project-open.test.ts packages\core\test\ai-app.test.ts packages\core\test\share-manage.test.ts packages\ui\test\commit-controls.test.tsx packages\ui-runtime\test\check.test.ts` | Passed: 118 tests; filtered clearing, known-empty/load-failure gating, sharing Files preservation, busy-menu focus/inertness and full-window overlay validation |
| `pnpm --filter @focus-notes/desktop run build` | Passed |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1 -g "known-empty wrappers"` | Passed: AI's first action opens/cancels its form in place; Open's filtered empty wrapper clears its search without navigating |
| Slate `runtime-host.mjs check --repo . --host documentations` from the worker folder | Passed for the updated component guidance/inventory |

EmptyState's unchanged sealed markup/styles now live in the primitive tier; NotificationRegion owns its matching token group. Other inherited styles use component aliases of their previous values; no visual redesign. Generated schemas/catalog are committed. The initial focused journey assumed Open was always a dialog; corrected to accept its existing full-window region. The touched Sharing unit's category list was stale after the inherited Project integration; corrected its expectation. Every app was invisible and closed with PID-scoped cleanup, `-WhatIf` first.

**Try it:** the next candidate refresh will include these wrappers; the current `6a217238` candidate still covers sliders/upload only. All-done/good-news cases and complete first-action/content-replacement journeys remain unaccepted; no full suite, CI wait, benchmark or app merge ran.

### Phase-2 independent section loading, 47101d57

**D8 wiring pushed; full phase 2 remains in progress.** `TaskTracker.section` delays the shape by 300 ms and holds its actual visible start for at least 500 ms, even on failure. Agents uses two approved rows, item-sharing one, history two. Each has three finite shimmer passes and static reduced motion. Refresh retains existing content. Agents failures offer local Retry; history list failure keeps prior versions and offers Retry. Sharing Retry reloads only its listing, keeps editable expiry/method choices and never creates a grant. Request identities discard late Agents/history replies, including a closed/reopened sheet for the same note.

| Check | Result |
| --- | --- |
| `pnpm exec vitest run packages\core\test\tasks.test.ts packages\core\test\agents-app.test.ts packages\core\test\note-history.test.ts packages\core\test\share-manage.test.ts` | Passed: 60 tests. Measured 299/300 ms reveal and 499/500 ms minimum boundaries; fast/no-shape, failed minimum, retained history, late replies and failed-sharing Retry retaining expiry |
| `pnpm --filter @focus-notes/core --filter @focus-notes/ui-runtime --filter @focus-notes/desktop run typecheck` | Passed |
| `pnpm check` and `pnpm ui:check` | Passed, no inherited static findings remain |
| `pnpm --filter @focus-notes/desktop run build` | Passed, rebuilt at exact pushed head before candidate creation |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1 -g "section loading"` | Passed: approved Agents row anatomy, exactly three passes, static reduced motion, old content retained during failed refresh and Retry. Only that read handler was faked; no real account/network writes |
| `node E:\Projects\side-projects\focus-notes-work\scratch\ui-states-candidate.cjs` | Passed at `47101d57`: normal Settings/project/reading/upload refusal/Retry, AI empty first action, real Agents data and filtered Open/Clear search inspected invisibly |
| Slate `runtime-host.mjs check --repo . --host documentations` from the worker folder | Passed for the updated wait inventory |

The touched Agents Undo test still assumed errors were appended after success; corrected its assertion for the already-built error-first queue. The existing 10,000-note sharing test caught a draft-input lock while preparation ran; removed that lock, preserving editable input while only share creation waits. All focused checks then passed. Every started app was invisible, closed, and followed by PID-scoped `-WhatIf` then actual cleanup.

**Try it:** `E:\Projects\side-projects\focus-notes-work\preview\candidates\47101d57\Open review build.cmd`. Settings → AI → Add connection/Cancel; Open → unmatched search → Clear search; Settings → Agents. Full desktop journeys through delayed sharing/history are still absent; individual history-version/restore recovery and other D1–D7 gaps remain. No full suite, CI wait, benchmark or app merge ran.

### Phase-2 theme and Reading font, e643bd48

The theme gallery and Reading font menu now use the approved commit track. Failed drafts remain local to Settings; the actual note retains its stored theme/font. Retry remembers the failed theme even after keyboard previewing another tile. Revert writes nothing. Choosing an opposite-scheme theme stores its slot and appearance mode together, avoiding a partially saved theme selection. Unknown theme/font values fail rather than claim success. MenuButton and IconButton support the existing own-border progress, outcome and reduced-motion treatment.

| Check on `e643bd48` | Result |
| --- | --- |
| `pnpm --filter @focus-notes/core --filter @focus-notes/ui --filter @focus-notes/ui-runtime --filter @focus-notes/desktop run typecheck` | Passed |
| `pnpm exec vitest run packages\core\test\theme-manager.test.ts packages\ui\test\commit-controls.test.tsx` | 26 passed: atomic scheme/slot write, retained draft, one named confirmation, write-free Revert, retry after preview, stable pending focus, inert compact triggers and keyboard preview without saving |
| `pnpm --filter @focus-notes/desktop run build` | Passed |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1 -g "theme and font choices"` | Passed: real storage refusal, stored note unchanged, theme Retry after another preview, font Revert/Retry and persistence after reopening |
| `pnpm check` and UI schema regeneration | Passed: no view findings, fixture gaps or stale generated output |

Journey apps were invisible, closed, and followed by own-PID cleanup (`-WhatIf`, then actual). No full suite, CI wait or app merge ran. GitHub rejected two ordinary non-thin pushes with `Internal Server Error`; a subsequent ordinary push of `b6375b3a` persisted this increment too. The refreshed candidate below includes both worker-6 commits.

### Phase-2 compact focus and docking, b6375b3a

The existing Focus mode toolbar button, Files pin and contents pin use the same own-border commit treatment. Roomy menu rows keep inline marks; Retry remains outside compact controls, in the existing notification. Persistence completes before the acknowledged value changes. Files previously discarded its persistence promise; refusal now surfaces and leaves the saved docking unchanged. Retry carries the original intended boolean, so an old Retry cannot toggle an already-correct setting backwards. Pending locks only its own command. These compact setting actions keep the toolbar open for feedback, without changing ordinary outside dismissal or adding writing-window elements.

| Check on `b6375b3a` | Result |
| --- | --- |
| `pnpm exec vitest run packages\core\test\settings-failures.test.ts packages\core\test\files-app.test.ts packages\core\test\outline.test.ts packages\ui\test\commit-controls.test.tsx` | 48 passed: refusal keeps stored values, exact-value Retry, duplicate-write lock, outline behavior and shared compact feedback |
| `pnpm exec vitest run packages\core\test\menu-bar.test.ts packages\core\test\files-menu.test.ts -t "sends the menu bar\|the pin keeps\|pinned from closed\|Mod\+O doesn\|docked \(D-187\)"` | 5 passed, 35 skipped: pending menu availability and existing Files docking behavior |
| `pnpm --filter @focus-notes/core --filter @focus-notes/ui --filter @focus-notes/ui-runtime --filter @focus-notes/desktop run typecheck` | Passed |
| `pnpm --filter @focus-notes/desktop run build` | Passed; output copied into the exact-head candidate after committing without further source edits |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1 -g "compact focus and docking"` | Passed: real state-file write refusal on all three controls, old value retained, outside Retry persists the intended value, note bytes unchanged |
| `pnpm check`, UI schema regeneration and component inventory | Passed, 773 documents, 82 components, 693 commands |
| `node E:\Projects\side-projects\focus-notes-work\scratch\ui-states-candidate.cjs --retry-inspection` | Passed at exact pushed head `b6375b3a`: theme/font, Focus mode, Files docking and contents docking reached through normal UI, alongside previous project/slider/empty-state paths |

The initial candidate inspection assumed Focus mode defaulted to Off; the app defaults to On. Its synthetic fixture now explicitly starts Off, then verifies On. The initial compact journey was obstructed by the existing project-renaming notice; it now dismisses that notice through its real button. Candidate and journey apps were invisible, closed and followed by own-PID cleanup.

**Unrelated inherited checks, not acceptance:** the broader six-file unit selection exposed existing Files menu pin-item/source expectations, notification ordering and native-menu command inventories; the exact affected cases above pass. Three old `m1-toolbar.spec.ts` UI-07 journeys stop before any compact action because their empty-start fixture no longer supplies the expected Note textbox. Their toolbar visibility expectation was updated for the deliberate behavior, but those journeys are not claimed green. No full suite, CI wait, merge or unrelated repair ran.

**Try it:** `E:\Projects\side-projects\focus-notes-work\preview\candidates\b6375b3a\Open review build.cmd`. Settings → Appearance → theme manager → Themes/Reading; then toolbar Focus mode, Files → Dock Files, More → Dock contents. Font size, AI save groups, notification acceptance, remaining recovery/streamed work and independent delayed history/share journeys remain in progress.

### Phase-2 Reading size, 399bd9c9

The existing size row reuses one inline CommitMark beside its number, not two competing button indicators. The attempted formatted size remains visible after refusal while the actual note keeps its acknowledged size. Smaller/Larger remain focusable but inert during their group's pending write; unrelated settings stay available. Retry saves the exact retained value even if another action has since reached a size boundary. Revert writes nothing. Menu and shortcut commands use the same commit lane, and font-size reset changes only size, not paragraph spacing or other reading choices.

| Check on `399bd9c9` | Result |
| --- | --- |
| `pnpm exec vitest run packages\core\test\theme-manager.test.ts packages\core\test\settings-failures.test.ts` | 29 passed: retained formatted draft, unchanged acknowledged note, exact Retry after another size change, write-free Revert, reset, invalid-value refusal and pending-group isolation |
| `pnpm exec vitest run packages\core\test\toolbar.test.ts -t "a setting keeps"` | 1 passed: size feedback keeps the toolbar open; an unrelated normal action still closes it |
| `pnpm exec vitest run packages\core\test\roots-app.test.ts -t "settings"` | 3 passed: workspace reading-setting synchronization remains intact |
| `pnpm --filter @focus-notes/core --filter @focus-notes/desktop run typecheck` | Passed |
| `pnpm check` and UI schema regeneration | Passed, 773 documents, 82 components, 694 commands |
| `pnpm --filter @focus-notes/desktop run build` | Passed at the final source state |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1 -g "Reading size"` | Passed: real storage refusal, retained output, unchanged actual editor size, exact Retry, write-free Revert, unrelated spacing preserved and reopened setting retained |

The journey waits for failure before repairing its synthetic blocked file; a visible draft alone is not proof the write has failed. No uncommitted draft is announced as saved. The invisible app closed and own-PID cleanup ran. No full suite, CI wait or merge ran. The candidate remains `b6375b3a`; it does not yet include `399bd9c9`.

**Try it after the next candidate refresh:** Settings → Appearance → theme manager → Reading → Smaller/Larger text. AI groups, full notification acceptance, recovery and streamed operations remain in progress.

### Phase-2 notification acceptance increment, 0db24cb0

The host now carries success, warning and progress as well as info/error. A progress outcome stays until replaced; replacing it with success resets the repetition count and starts the success lifetime. Errors, recovery actions and explicit decision warnings remain hard-dismiss outcomes. A notice that actually wraps receives `wait.noticeLong` (8 seconds) rather than the ordinary 6 seconds, preserving elapsed visible time rather than restarting its clock.

Recovery now keeps its original pill until the action succeeds, with only that action inert and own-border pending feedback. Failed Retry preserves the original command, arguments and coalescing subject. Notification dismissal/recovery restores its connected prior field, and F6 captures one notification ID instead of handing an old request to whichever pill happens to become first.

| Check on `0db24cb0` | Result |
| --- | --- |
| `pnpm exec vitest run packages\core\test\notifications.test.ts packages\core\test\settings-failures.test.ts packages\ui\test\notification-layer.test.tsx packages\ui-runtime\test\failures.test.tsx` | 25 passed: priority/limit, coalescing, hard dismiss, visible clocks, 8-second extension, progress-to-success replacement, retained Retry, captured F6 target and focus restoration |
| `pnpm --filter @focus-notes/core --filter @focus-notes/ui --filter @focus-notes/ui-runtime --filter @focus-notes/desktop run typecheck` | Passed |
| `pnpm check`, UI schema regeneration and component inventory | Passed, 774 documents, 82 components, 695 commands |
| `pnpm --filter @focus-notes/desktop run build` | Passed at final source state |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1 -g "four writing outcomes\|actually wrapped\|notification Retry stays"` | Initial run: 2 passed / 1 failed. Four-outcome and modal journeys passed; the wrapped fixture still consumed real time between clock calls. After pausing before triggering it, that case passed separately below |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1 -g "actually wrapped"` | Passed: real multi-line geometry, visible after 6 seconds and 7,999 ms, absent at exactly 8,000 ms |
| Final combined rerun of the three-case selector above on the unchanged pushed head | All 3 passed together (13.7 seconds); own-PID cleanup ran after each case |
| `node E:\Projects\side-projects\focus-notes-work\scratch\ui-states-candidate.cjs --retry-inspection` | Passed at exact pushed head `0db24cb0`: all worker-6 normal UI paths, Reading size, warning and repeated failed Retry followed by successful recovery and editor focus |

The four-outcome journey uses an actual refused setting, the unsupported-underline warning and two successful Replace all operations. Dismissing a pill reveals the queued outcome; a second refused Retry stays usable; success returns to the note with its expected text intact. These journeys uncovered the retained-Retry and F6-target bugs above, not just fixture issues. Wrapped timing is measured from a paused renderer clock: elapsed real test-run time is not counted as part of the promised 8 seconds.

Candidate and journey apps were invisible, closed and followed by own-PID `-WhatIf` and actual cleanup. No full suite, CI wait or merge ran. **D1 is still partial:** overlapping hover/focus causes need their own combined-state proof/fix; withdrawal still requires same-link restoration evidence or the irreversible confirmation. AI groups, remaining recovery/streamed work, complete empty-state acceptance and delayed history/share journeys remain in progress.

**Try it:** `E:\Projects\side-projects\focus-notes-work\preview\candidates\0db24cb0\Open review build.cmd`. Reading → Smaller/Larger text; while writing, an unsupported underline shows a warning. The separate journey injects the refused writes; the candidate contains only synthetic data.

### Phase-2 overlapping notification pauses, b68775f8

Hover and focus now pause a notification independently. The primitive reports only a change in their union, so leaving hover while a button remains focused, or leaving focus while hovering, cannot restart the timer. Focus moving between the pill's buttons also keeps the pause.

| Check on `b68775f8` | Result |
| --- | --- |
| `pnpm exec vitest run packages\ui\test\notification-layer.test.tsx packages\core\test\notifications.test.ts` | 10 passed; both overlap orders, internal focus movement, retained queue clocks and focus restoration |
| `pnpm --filter @focus-notes/ui --filter @focus-notes/desktop run typecheck` | Passed |
| `pnpm --filter @focus-notes/desktop run build` | Passed |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1 -g "notification lifetime stays paused"` | 2 passed: actual hover/F6 focus, 8 seconds with one cause remaining, then visible at the retained 4,999 ms and gone at 5,000 ms; note bytes unchanged |
| `pnpm check` | Passed, including generated component inventory and `ui:check` |

Both apps ran invisibly, closed and received own-PID cleanup (`-WhatIf`, then actual). The gallery migrated to fresh worker folder 7, HTTP 200 verified; only folder 6's verified gallery process was stopped, then its clean inactive folder removed. Candidate `0db24cb0` remains the latest inspected build until the next refresh. Withdrawal confirmation and AI groups are next; phase 2 is not complete. No full suite, CI wait or app merge ran.

### Phase-2 irreversible withdrawal, 46c0cb31

The existing access format rejects edits to a withdrawn grant. A subsequent share creates a different ID/link, so Undo cannot honestly restore the same link. The existing item and Settings confirmations remain; both now say that withdrawal cannot be undone and sharing again creates a new link. The publication delay and downloaded-copy limitation remain explicit. No vault or grant restoration mechanism was added.

| Check on `46c0cb31` | Result |
| --- | --- |
| `pnpm exec vitest run packages\core\test\share-manage.test.ts packages\seal\test\access.test.ts` | 68 passed; confirmation before mutation, cancel safety, refused reactivation and new-link identity |
| `pnpm --filter @focus-notes/core --filter @focus-notes/desktop run typecheck` | Passed; desktop repeated after final journey edits |
| `pnpm --filter @focus-notes/desktop run build` | Passed |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test item-sharing.spec.ts --workers=1 -g "SHR-16: first copy"` | Passed: real local sealing/publication, safe default Cancel, explicit irreversible consequence, cancelled grant unchanged, confirmed withdrawal, old link rejected after publication and exact pre-withdrawal note bytes kept |
| `pnpm check` | Passed |
| `node E:\Projects\side-projects\focus-notes-work\scratch\ui-states-candidate.cjs --retry-inspection` | Passed at exact pushed `46c0cb31`: existing project/Reading/compact/empty paths, retained Retry, actual wrapped notification overlap, final editor focus; invisible app closed and own-PID cleanup ran |

The initial sharing fixture opened the new Open surface without a selected note; it now explicitly selects its synthetic Hello note. The second assertion compared the note to its pre-publication text instead of retaining the ID assigned by publication; corrected to compare exact bytes immediately before withdrawal. The final journey passes. Candidate timing inspection initially left its pointer over the newly created pill after dismissing an earlier notice; moving it back to the editor before starting the clock measurement fixes the fixture. The candidate uses the standard renderer focus emulation, never OS focus.

**Try it:** `E:\Projects\side-projects\focus-notes-work\preview\candidates\46c0cb31\Open review build.cmd`. Notification overlap and the prior settings/Reading paths are inspected; withdrawal's proof is the separate synthetic sharing journey, not a real account. D1's requested irreversible alternative is verified. AI groups, remaining recovery/empty/streamed work and complete delayed history/share journeys remain in progress. No full suite, CI wait or app merge ran.

### Phase-2 independent AI details and checked key, 42e06fc0

The approved Connection details and Access key groups are now wired independently. Detail fields save on blur/Enter through the existing commit track, including its 200 ms pending/confirmed floors, retained attempted values and scoped Retry/Revert. Only the committing field locks. Provider choice persists its defaults, including ready Copilot defaults; discovery persists its actual endpoint/model and reuses a partial connection on Retry instead of requiring a removed full-form Save.

The separate **Save key** sends only a synthetic connection test, then stores the sealed key after the provider accepts it and storage succeeds. A name can still save during that check. Refusal preserves the previous key and the same-destination entry in the local password component; Retry resends that local entry, while Revert writes nothing. Raw keys never enter view models, commit values, generic retained retries or logs. A changed destination clears its local entry; a check begun for older details cannot attach its result to the changed configuration. An incomplete saved connection cannot send note text or silently become the Writer.

| Check on `42e06fc0` | Result |
| --- | --- |
| `pnpm exec vitest run apps\desktop\test\ai-commits.test.ts apps\desktop\test\ai-rewrite.test.ts apps\desktop\test\ai-own-key.test.ts packages\core\test\ai-app.test.ts packages\ui\test\secure-key-field.test.tsx` | 75 passed: independent/ordered detail writes, first-connection identity, retained failures, provider/default/discovery paths, synthetic checking before storage, sealed-only results, wrong-key/storage refusal, changed-destination rejection, local entry clearing, existing Writer semantics and OpenAI/Anthropic Rewrite through protocol fakes |
| `pnpm --filter @focus-notes/core --filter @focus-notes/ui --filter @focus-notes/ui-runtime --filter @focus-notes/desktop run typecheck` | Passed; desktop repeated after final journey edits |
| `pnpm --filter @focus-notes/ui-runtime exec node src\cli\ui-check.ts --write`, `node tools\component-inventory.mjs --write` and `pnpm check` | Passed: 777 documents, 82 components, 706 commands; related schemas and component inventory regenerated |
| `pnpm --filter @focus-notes/desktop run build` | Passed at final runtime source state |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1 -g "AI details commit independently\|known-empty wrappers"` | Both passed together: actual failed detail/independent neighbour/Retry, held synthetic key check with independent name save, provider 401, real storage refusal, retained key/Retry/Revert, successful sealed replacement, no note text in probes, exact note bytes, destination clearing, AI Add-to-content replacement and Open/Clear search |
| `node E:\Projects\side-projects\focus-notes-work\scratch\ui-states-candidate.cjs` | Passed at exact pushed head: previous project/Reading/compact/notification paths plus separate AI groups, persisted compatible-service choice and unavailable key Save; no provider request in candidate inspection |

The first-action fixture initially queried an uncheckable menu role; it now uses the real checkable service item. The key journey checks the button's existing border-progress child, not a nonexistent button attribute. Final scoped tests and journeys pass. Candidate and journey apps were invisible, closed and followed by own-PID cleanup, first `-WhatIf`, then actual.

**Try it:** `E:\Projects\side-projects\focus-notes-work\preview\candidates\42e06fc0\Open review build.cmd`. Settings → AI → Change shows the separate groups. Enter details and leave a field to save it; a key requires its own Save. The candidate contains no real key or usable provider. Remaining recovery, complete empty-state acceptance, streamed work and independent delayed/failed history/share journeys remain in progress. No full suite, CI wait or app merge ran.

### Phase-2 scoped Open recovery, cf5859a2

Open now keeps its error, expanded safe Details, query and old entries while only Retry is inert. List, open, pin and reveal failures retain the original command and arguments. Safe Details and diagnostics use only the existing whitelisted operation code, never the raw exception or path. Successful recovery returns focus to search. Closing/reopening invalidates old list replies. A successful pin followed by failed list refresh retries the list, not the completed toggle; cancelled pickers clear obsolete recovery.

| Check on `cf5859a2` | Result |
| --- | --- |
| `pnpm exec vitest run packages\core\test\project-open.test.ts packages\ui\test\status-row.test.tsx` | 11 passed: retained list/query, exact original targets, pin partial-success safety, stale-list guard, cancelled picker, mounted recovery/Details/focus and correct idle/pending button names |
| `pnpm --filter @focus-notes/core --filter @focus-notes/ui --filter @focus-notes/ui-runtime --filter @focus-notes/desktop run typecheck` | Passed; desktop repeated after final journey edits |
| `pnpm --filter @focus-notes/ui-runtime exec node src\cli\ui-check.ts --write`, `node tools\component-inventory.mjs --write` and `pnpm check` | Passed: 778 documents, 82 components, 708 commands; Open gallery data and related generated files updated |
| `pnpm --filter @focus-notes/desktop run build` | Passed after final runtime edits |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1 -g "Open retries the failed action"` | Passed: controlled list/open/pin IPC failures, held Retry with retained query/content/expanded Details, search focus after success, one pin despite a failed post-write list, exact note bytes and unchanged writing content |
| `node E:\Projects\side-projects\focus-notes-work\scratch\ui-states-candidate.cjs` | Passed at exact pushed head; earlier settings/Reading/compact/notification paths plus separate AI groups, actual Agents and filtered Open |

The journey caught the shared busy helper's persistent outcome-label semantics: passing pending words at rest incorrectly named the button “Trying again…”. StatusRow now passes them only while pending, with a unit assertion for the restored Retry name. Journey and candidate apps were invisible, closed and followed by own-PID `-WhatIf` and actual cleanup.

**Try it:** `E:\Projects\side-projects\focus-notes-work\preview\candidates\cf5859a2\Open review build.cmd`; Ctrl+Alt+O opens the retained-content surface. Controlled failures are in the scoped journey, not permanently injected into this candidate. This is not complete D6 acceptance: New project and Local import need partial-success-safe recovery; same-project note-read failure propagation, history/broken-image recovery, complete task timing, empty/streamed work and independent delayed history/share journeys remain in progress. No full suite, CI wait or app merge ran.

### Phase-2 partial-safe New/Local recovery, 651b1340

New project's completed `created` receipt is retained: a failed Open retries only that project, never creation. When creation itself fails before returning a receipt, setup may already exist; recovery keeps the choices and offers a location change instead of pretending creation can safely be replayed. A cancelled location picker leaves that error and draft intact.

Local import retains the original note, target and request ID through Retry. The desktop stages a complete file in the chosen destination, then publishes it with an exclusive hard link; collisions are never overwritten and a partial staging write cannot appear as a Markdown note. Completed in-session requests return their original copy receipt, including after a lost reply or concurrent Retry. Failed staging is cleaned before Retry. Unsupported hard-link destinations fail visibly rather than falling back to an unsafe partial write. The source note is never removed.

| Check on `651b1340` | Result |
| --- | --- |
| `pnpm exec vitest run apps\desktop\test\local-import.test.ts packages\core\test\project-open.test.ts` | 19 passed: lost/concurrent acknowledgement, one completed copy, exact original target/request, collision safety, partial staging and link refusal/cleanup, listing recovery, retained project choices and non-repeated creation |
| `pnpm --filter @focus-notes/core --filter @focus-notes/desktop run typecheck` | Passed after final journey edits |
| `pnpm --filter @focus-notes/ui-runtime exec node src\cli\ui-check.ts --write`, `node tools\component-inventory.mjs --write` and `pnpm check` | Passed: 778 documents, 82 components, 710 commands; generated output current |
| `pnpm --filter @focus-notes/desktop run build` | Passed after final runtime edits |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1 -g "New project and Local import recover"` | Passed: actual destination refusal, same-sheet Retry, one byte-exact imported note and unchanged source; controlled creation/Open refusal with retained choices, held Retry and exactly one creation |
| `node E:\Projects\side-projects\focus-notes-work\scratch\ui-states-candidate.cjs` | Passed at exact pushed head; earlier settings/Reading/compact/notification paths plus separate AI groups, actual Agents and filtered Open inspected invisibly |

The first journey reached and recovered Local import, then used “New project” instead of the real “New project…” label. Corrected the selector and the combined journey passed. Apps were invisible, closed and followed by own-PID cleanup (`-WhatIf`, then actual). Worker 8 verified both npm and pnpm Microsoft feeds, installed fresh dependencies/tokens, migrated only folder 7's verified gallery process to folder 8 and verified HTTP 200 before removing the clean inactive predecessor.

**Try it:** `E:\Projects\side-projects\focus-notes-work\preview\candidates\651b1340\Open review build.cmd`. Recovery failures are injected only in the scoped journey. This slice does not claim crash-persistent import receipts, resumable partial project setup or D7 streaming. Same-project note-read failure propagation, complete tracker/timing, history/broken-image recovery, complete empty-state acceptance and independent delayed history/share journeys remain in progress. No full suite, CI wait or app merge ran.

### Phase-2 same-project Open acceptance and waits, 8f1fb690

Open now treats a same-project note read as accepted only when the loader returns success. A rejected read keeps the acknowledged note, Open, its query and its exact Retry target mounted. Retry closes Open only after the actual note text loads. Failure to remember the next-launch path is separately reported after an accepted read; it no longer mislabels an already-open note as a failed Open. External open-note events keep their existing error presentation.

Open list, launch/file/project picker, pin and reveal operations use named task-tracker entries with `fn:project.list`, `fn:project.open`, `fn:project.pin` and `fn:project.reveal` measures. The list's skeleton is absent before 300 ms and remains for at least 500 ms once shown, including failed reads; refresh keeps old entries. Long pending labels include elapsed time after 3 seconds. Closing/reopening invalidates presentation work: an obsolete launch cannot close the new Open, and a late post-pin list or error cannot replace its results.

| Check on `8f1fb690` | Result |
| --- | --- |
| `pnpm exec vitest run packages\core\test\project-open.test.ts packages\core\test\tasks.test.ts packages\core\test\app.test.ts` | 38 passed: read refusal/Retry, metadata-only refusal, exact 300/500 ms boundary, fast-list absence, exact named success/failure measures and obsolete launch/post-pin replies |
| `pnpm --filter @focus-notes/core --filter @focus-notes/desktop run typecheck` | Passed on final source |
| `pnpm --filter @focus-notes/ui-runtime exec node src\cli\ui-check.ts --write`, `node tools\component-inventory.mjs --write` and `pnpm check` | Passed: 778 documents, 82 components, 710 commands; generated output current |
| `pnpm --filter @focus-notes/desktop run build` | Passed after final runtime edits |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1 -g "same-project Open\|Open retries the failed action"` | 2 passed on final source: actual same-project read rejection preserves the ready note and dialog; held Retry loads the target before closing. Existing scoped recovery still preserves Details/query and never repeats a completed pin |
| `node E:\Projects\side-projects\focus-notes-work\scratch\ui-states-candidate.cjs` | Exact pushed head built, inspected invisibly through the earlier normal settings/Reading/compact/notification/AI/Agents/Open paths and closed |

Both journeys and candidate inspection ended with own-PID cleanup (`-WhatIf`, then actual). No OS input, live account, full suite, CI wait or app merge ran. The action-generation guards cover Open presentation, not every concurrent note-loader race.

**Try it:** `E:\Projects\side-projects\focus-notes-work\preview\candidates\8f1fb690\Open review build.cmd`. The failed-read journey injects only its controlled target, not a permanent failure in the candidate. History/broken-image recovery, complete D5 and D8 acceptance, streaming, crash receipts and tracker coverage outside Open remain in progress.

### Phase-2 history recovery and independent section, ef03a581

History now retains the previous list and chosen preview on failure. Retry repeats the exact failed initial read, older page or version, not a fresh history request that discards loaded pages. The error and safe Details remain mounted while its action is inert. List and first-preview shapes use the shared 300 ms delay and 500 ms visible minimum. Back/close invalidate pending version reads.

Restore first saves the current draft; refusal never replaces it. A failed restored save leaves the preview/sheet and unsaved restored text available, retaining the original Undo snapshot across Retry. If the person edits after that refusal, Retry reviews the version again before a new explicit Restore, never overwriting the new draft. Restore and Undo announce success only after their save acknowledgement; failed Undo retains its exact save target and offers Retry. All read/restore/Undo diagnostics use fixed operation names and known error codes, never raw exception text or note paths.

| Check on `ef03a581` | Result |
| --- | --- |
| `pnpm exec vitest run packages\core\test\note-history.test.ts packages\core\test\history.test.ts packages\core\test\tasks.test.ts` | 33 passed: exact older-page/version Retry, retained preview, safe Details, exact first-preview 300/500 ms timing, obsolete Back response, pre-restore save refusal, changed-draft protection and original Undo retention across failed saves |
| `pnpm --filter @focus-notes/core --filter @focus-notes/desktop run typecheck` | Passed on final source |
| `pnpm --filter @focus-notes/ui-runtime exec node src\cli\ui-check.ts --write`, `node tools\component-inventory.mjs --write` and `pnpm check` | Passed: 778 documents, 82 components, 711 commands; generated output current |
| `pnpm --filter @focus-notes/desktop run build` | Passed after final tracker edits |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1 -g "History delays its own section"` | Passed on final source: real local Git history, held/failed list and version reads, independent shapes and Retry, actual restored/Undo disk writes refused then accepted; no success before the saved text. Two measures each for `fn:history.list`, `fn:history.version`, `fn:history.restore` and `fn:history.undo` |
| `node E:\Projects\side-projects\focus-notes-work\scratch\ui-states-candidate.cjs` | Exact pushed head built, earlier normal settings/Reading/compact/notification/AI/Agents/Open paths inspected invisibly and app closed |

The initial fixture had no selected note; it now explicitly selects its synthetic note. The old Spotlight lookup did not expose history in this fixture, so the journey uses the normal toolbar More menu rather than widening into search repair. It also caught a persistent busy-label error: idle restore labels must be empty, with pending/elapsed words derived from the tracker. Fixed and covered by units before the final passing run. Every run closed its own invisible app and performed own-PID `-WhatIf`, then actual cleanup.

**Try it:** `E:\Projects\side-projects\focus-notes-work\preview\candidates\ef03a581\Open review build.cmd`; toolbar More → Note history. Failures are injected only in the scoped journey. This accepts the independent delayed/failed history slice, not all D8: share-item proof, broken-image recovery, complete D5, streaming, crash receipts and remaining tracker coverage are still in progress. No full suite, CI wait or app merge ran.

### Phase-2 broken-image recovery, cd0cede9

The approved ImageFrame is now wired to actual file-read and browser-decode failures. Its alt, error and local Retry remain mounted during recovery; only that action is inert. Keyboard Retry retains focus through another refusal. Recovering one image does not disable another. Distinct failures coalesce into one retained notice per note; repeated failure of the same image does not add another notice/count.

Image sources now have their own checked list shape with explicit pending/failed fields, not colour-value items or an empty-string-only failure signal. Retry bypasses a failed cache entry without rereading successful images. Read replies check both path and document key; per-request tokens prevent an obsolete completion from releasing a newer same-source read. Native decode errors carry their document key and exact cached value, so an old error cannot mark a replacement broken. Destroyed/obsolete editor nodes do not initiate reads for the new note.

| Check on `cd0cede9` | Result |
| --- | --- |
| `pnpm exec vitest run packages\core\test\images-app.test.ts` | 6 passed: coalesced distinct failures, no repeat notice, exact scoped Retry/deduplication, retained failed state, 300/500 ms task boundaries, same-path generation/token isolation, obsolete failure suppression, invalid source/decode and old-value rejection |
| `pnpm --filter @focus-notes/core --filter @focus-notes/ui --filter @focus-notes/ui-runtime --filter @focus-notes/desktop run typecheck` | Passed on final runtime/journey source |
| `pnpm --filter @focus-notes/ui-runtime exec node src\cli\ui-check.ts --write`, `node tools\component-inventory.mjs --write` and `pnpm check` | Passed: 779 documents, 82 components, 713 commands; typed image list, retrying ImageFrame fixture, component inventory and committed UI schemas current |
| `pnpm --filter @focus-notes/desktop run build` | Passed after final runtime edits |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1 -g "Broken images keep their alt"` | Passed: actual missing PNG and corrupt PNG decode, two alt/Retry frames with one notice, held keyboard Retry/refusal with retained focus and no notice growth, independent successful recovery to two decoded 128 px PNGs; note and final image bytes unchanged by the app; five `fn:image.read` measures |
| `node E:\Projects\side-projects\focus-notes-work\scratch\ui-states-candidate.cjs` | Exact pushed head built, earlier normal settings/Reading/compact/notification/AI/Agents/Open paths inspected invisibly and app closed |

The gallery fixture's busy label initially used a raw text value where the checked contract requires a message/read. It now uses the existing localized Retry words; regeneration and static gates passed. The new image diagnostics log only a fixed operation and known error code. This is read/recovery evidence, not an end-to-end decode performance benchmark or new image-editing acceptance.

**Try it:** `E:\Projects\side-projects\focus-notes-work\preview\candidates\cd0cede9\Open review build.cmd`; in a synthetic note, reference an unavailable image, restore its file and choose its Retry. The controlled journey also tests a corrupt image and another refusal. All app runs were invisible and ended with own-PID `-WhatIf`, then actual cleanup. Complete D5, share-item D8 proof, streaming, crash receipts and remaining tracker coverage are still in progress. No full suite, CI wait or app merge ran.

### Phase-2 owner review launch, cd0cede9

The owner asked for the most complete reviewable app immediately, before the next implementation slice. Both implementation heads were clean/pushed. `git merge-base --is-ancestor origin/vq-open-cards HEAD` succeeded at exact `cd0cede9bb538495c982f9fe73fb6162a232c1a0`; latest Open head `34fa5dea` is already included, so no consolidation merge was required. The previously built exact-head candidate was reused, not replaced with a dirty build.

| Check | Result |
| --- | --- |
| `node E:\Projects\side-projects\focus-notes-work\preview\candidates\cd0cede9\review-launch.mjs --inspect` | Passed: invisible normal-UI Project/AI settings, Open, local-only GitHub repository list and Open file using a synthetic file-picker selection; inspection closed, own-PID `-WhatIf` then actual cleanup |
| `Open review build.cmd` | Launched visibly for the owner with a fresh `owner-review-profile`; process/window verified and local stand-in `/user/repos` returned HTTP 200 |
| Additional suites/CI | Not run, as requested for this priority launch; no runtime source or dependency changes, no app merge to main or release |

**Try it:** `E:\Projects\side-projects\focus-notes-work\preview\candidates\cd0cede9\Open review build.cmd`. Project/Reading settings and AI groups include all pushed phase-2 increments. Open from GitHub lists `review-user/example-notes` and clones only from the candidate's local bare repository; no real account is connected. The visible owner instance is explicitly exempt from ordinary inspection cleanup and stays open. This launch does not accept outstanding D5/D7/share-item D8 work.

### Phase-2 share-item independent section, 2ce9b22d

The share-item list now has delayed/failed desktop evidence independent of Agents and history. Retry retains the existing error row while only its action is inert; expiry and method choices stay editable. Successful reads clear the original failure. A failed refresh keeps acknowledged history instead of replacing it with a loading shape; closed/reopened item generations reject old results. Preparation uses the named `fn:share.item.prepare` task measure; diagnostics contain only the known error code.

| Check on `2ce9b22d` | Result |
| --- | --- |
| `pnpm exec vitest run packages\core\test\share-manage.test.ts packages\core\test\tasks.test.ts` | 40 passed: exact 300/500 ms shape timing, held error during Retry, editable expiry, retained history, no grant mutation and rejected late closed-item reads |
| `pnpm --filter @focus-notes/core run typecheck`; `pnpm --filter @focus-notes/desktop run typecheck` | Passed; desktop repeated after final journey correction |
| `pnpm --filter @focus-notes/ui-runtime exec node src\cli\ui-check.ts --write`; `pnpm check` | Passed: 779 documents, 82 components, 713 commands; no stale generated files |
| `pnpm --filter @focus-notes/desktop run build` | Passed |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1 -g "Share item delays its own section"` | Passed: held/refused real sharing-read handler, finite/static reduced-motion shapes, retained editable choices and history through Retry, four named measures, no access mutation, unchanged note bytes |

The first journey tried finding the selected private note in an unopened Files tree; the final fixture uses the normal toolbar More → Share action and passes. The invisible test app closed with own-PID `-WhatIf`, then actual cleanup; the expressly requested owner-review instance remained open and untouched.

**Try it after the next candidate refresh:** Share a synthetic note, change its expiry while preparing, and inspect its existing sharing history. Controlled failures belong only to the scoped journey. The currently open owner review remains the earlier `cd0cede9`; this slice is pushed but not in that running instance. Complete D5, D7 streaming/crash receipts, remaining tracker coverage and any remaining static/hover acceptance are still in progress. No full suite, CI wait or app merge ran.

### Phase-2 Files known-empty and first action, 6218b99d

Files no longer labels a collapsed nonempty root as empty. A filtered query checks actual matching content, independently of collapsed roots. Initial listing is now a named read task: unknown and failed reads cannot show the empty wrapper; failure offers scoped Retry with safe copy, retains its error while retrying and logs only a known diagnostic code. Watcher events and acknowledged note saves are queued over the scan snapshot, including bridges without watchers. Retry itself never writes a note.

| Check on `6218b99d` | Result |
| --- | --- |
| `pnpm exec vitest run packages\core\test\files-app.test.ts packages\core\test\workspace-app.test.ts packages\core\test\workspace-names.test.ts packages\core\test\tasks.test.ts` | 68 passed: collapsed/filter/unknown/failure distinctions, read-only Retry, duplicate Retry exclusion, retained watcher events and acknowledged saves, existing names and task timing |
| `pnpm --filter @focus-notes/core run typecheck`; `pnpm --filter @focus-notes/desktop run typecheck` | Passed; desktop repeated after final journey selectors |
| `pnpm --filter @focus-notes/ui-runtime exec node src\cli\ui-check.ts --write`; `pnpm check` | Passed: 779 documents, 82 components, 714 commands; generated files unchanged |
| `pnpm --filter @focus-notes/desktop run build` | Passed after final save-queue correction |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1 -g "Files distinguishes collapsed content"` | Passed: collapse retains nonempty truth, filtered empty clears its query, removing only the synthetic fixture note reveals known-empty, its own New note action fills the same connected Files body, one named listing measure |
| Exact pushed-head candidate inspection | `6218b99d` inspected invisibly through existing project/Reading/compact/notification/AI/Agents/Open flows and new collapsed/filtered Files; closed, own-PID `-WhatIf` then actual cleanup |

Two regressions failed before implementation. Early journey attempts corrected a missing last-note fixture, model-selection rather than DOM-focus navigation, the SearchField role and the empty action's visible text selector; the final unchanged-runtime repeat passed. No unrelated empty-start repair was made. Candidate inspection helper initially had a duplicate local declaration; fixed before it started an app. All started inspection/test instances closed; the explicitly requested `cd0cede9` owner instance stayed open.

**Try it:** `E:\Projects\side-projects\focus-notes-work\preview\candidates\6218b99d\Open review build.cmd` includes all prior slices and the local GitHub stand-in. Collapse Files, search for an absent title, then Clear search. The synthetic first-note replacement and refused listing Retry belong to scoped evidence, not the owner's notes. This is bounded D5 evidence, not acceptance of every empty/all-done surface or an independent delayed initial-scan journey. Recently-deleted read failure/good-news treatment, other first actions, D7 streaming/crash receipts, remaining tracker coverage and hover/static acceptance remain in progress. No full suite, CI wait or app merge ran.

### Phase-2 owner review refresh, 6218b99d

The owner's priority direction at 20:23 stopped the next implementation slice for an immediate latest combined launch. After `git fetch origin --no-recurse-submodules`, exact `git log vq-ui-states..origin/vq-open-cards` returned no commits: Open cards are already included in pushed `6218b99d80d9c7783cb271204d2f2a81f84d83b3`. No merge, source change or additional build was needed; the exact candidate already built and inspected at 20:19 was reused without rolling back image recovery.

| Check | Result |
| --- | --- |
| `node E:\Projects\side-projects\focus-notes-work\preview\candidates\6218b99d\review-launch.mjs --inspect` | Passed again: normal Project/AI settings, Open, local-only GitHub repository list and Open file with synthetic picker selection; invisible inspection closed with own-PID `-WhatIf`, then actual cleanup |
| `E:\Projects\side-projects\focus-notes-work\preview\candidates\6218b99d\Open review build.cmd` | Separate visible owner-review instance left open; actual Electron PID 51232, launcher parent 55868, exact candidate command verified; loopback `/user/repos` returned HTTP 200 |
| Earlier owner instance | PID 51996 and parent 60712 remain open and untouched; neither was silently replaced |
| Suites/CI/app merge | Not run: priority launch reused exact verified output, with no runtime changes |

**Try it:** the launcher above includes Open file/Open from GitHub, broken-image recovery and all later sharing/Files slices. The GitHub list is a synthetic loopback stand-in with a local bare repository, not a real account. This expressly requested visible instance stays open. Phase 2 remains in progress; the launch does not accept remaining D5/D7 or hover/static work.

### Phase-2 Recently deleted honest states, 71e94423

Recently deleted distinguishes unknown, loading, failed and acknowledged empty results. A failed first read never says Nothing deleted; refresh failure keeps acknowledged rows. Read-only Retry retains its error, locks only that action and cannot restore or delete notes. Closing/reopening invalidates old results; successful Restore invalidates the old read too. The shared named section task supplies exact 300/500 ms shape timing and `fn:history.deleted`. Diagnostics contain only the fixed operation and known code. A refused Git log now rejects the listing instead of silently returning a partial/empty result.

The approved success StatusRow replaces both bare empty-history branches, gated on a successful empty read. The colour editor's existing All colours pass branch also uses the approved success row. No writing-window element, new workflow or destructive replay was added.

| Check on `71e94423` | Result |
| --- | --- |
| `pnpm exec vitest run packages\core\test\files-app.test.ts -t "Recently deleted known-empty"` before implementation | All 3 new regressions failed: failure became empty, refresh discarded rows and the first shape appeared before 300 ms |
| `pnpm exec vitest run packages\core\test\files-app.test.ts packages\core\test\tasks.test.ts` | 36 passed: retained rows/error, duplicate Retry exclusion, read-only recovery, late closed/reopened result rejection, exact 299/300 and 499/500 ms boundaries, real task measure and existing Files behavior |
| `pnpm exec vitest run apps\desktop\test\git-conflicts.test.ts -t "FIL-10: Recently deleted"` | 3 passed: real Git listing/restoration and controlled log refusal followed by acknowledged empty history |
| `pnpm --filter @focus-notes/core --filter @focus-notes/desktop run typecheck` | Passed on final runtime/journey source |
| `pnpm --filter @focus-notes/ui-runtime exec node src\cli\ui-check.ts --write`; `pnpm check` | Passed: 779 documents, 82 components, 715 commands; generated schemas unchanged |
| `pnpm --filter @focus-notes/desktop run build` | Passed |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1 -g "Recently deleted never calls failed history empty"` | Passed: real Git history behind held/refused IPC, no false empty during loading/failure, retained rows/error through Retry, actual restoration, then successful empty read shown as good news in the same connected Files body; 5 named measures and unchanged existing note bytes |

An intermediate measurement assertion ran under mocked performance; moved it to the real-clock failure/Retry unit. Static validation required both repeat fallback branches; each is now gated on acknowledged empty state. A nonexistent command metadata property was replaced by the existing Spotlight exclusion mechanism. Final focused checks passed. The invisible journey closed and received own-PID `-WhatIf`, then actual cleanup; both explicitly requested owner-review instances stayed open.

**Try it after the next candidate refresh:** Files → Recently deleted. The currently visible owner review is still `6218b99d`; this increment is pushed, not silently installed into that running app. Complete D5 first actions, independently delayed initial Files, D7 and hover/static acceptance remain in progress. No full suite, CI wait or app merge ran.

### Phase-2 independent initial Files scan, b830a17c

A test-only entrypoint wraps the existing IPC registration before importing the unchanged built main entrypoint. It holds the actual first-ever workspace scan, then refuses that read; no renderer reload, replacement application state, production test hook or live account is involved. A second held request delegates to the real scan. The note remains open throughout.

| Check on `b830a17c` | Result |
| --- | --- |
| `pnpm --filter @focus-notes/desktop run typecheck` | Passed |
| `pnpm check`; `git diff --check` | Passed; 779 documents, 82 components, 715 commands |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1 -g "Files initial scan is independent"` | Passed: real first-scan held/refused before any successful listing; three section shapes, bounded three-cycle shimmer and static reduced motion; no false empty; safe local error, held Retry, editable retained filter and editor; actual notes after Retry/Clear search, same connected Files body, two `fn:workspace.list` measures and exact unchanged note bytes |
| Build | Reused the final runtime build verified for `71e94423`; this increment changes only journey code and its test launcher helper |

The initial test expected six shapes and different copy; corrected it to the approved three-shape Files section and existing message. The final journey passed in 4.7 seconds. Its invisible app closed and own-PID `-WhatIf`, then actual cleanup found no leftovers. Both expressly requested visible owner instances stayed open. Complete D5 first actions, D7 and hover/static acceptance remain in progress; no full suite, CI wait or app merge ran.

### Phase-2 honest Sharing settings list, e1ce6940

Settings' sharing list now has its own known-empty guard: an unknown or refused list cannot claim Nothing shared yet. A named section task supplies delayed/held shapes and read-only Retry. Failure and acknowledged rows remain while retrying. Repeated in-flight loads are excluded; an old read cannot overwrite a newer successful listing change. Filtered emptiness says No matches and Clear filters restores All plus an empty query without reading, writing or changing the open note. Known first use retains the existing Open Files route.

| Check on `e1ce6940` | Result |
| --- | --- |
| `pnpm exec vitest run packages\core\test\share-manage.test.ts -t "known-empty sharing settings"` before implementation | All 3 initial regressions failed: no known-empty/failure distinctions, wrong filtered cause/action and no named section timing |
| `pnpm exec vitest run packages\core\test\share-manage.test.ts packages\core\test\tasks.test.ts` | 44 passed: existing sharing behavior, unknown/refused/known empty, exact 299/300 and 499/500 ms, retained rows/error, duplicate Retry exclusion, read-free filter clear, unchanged note and newer successful listing protection |
| `pnpm --filter @focus-notes/core --filter @focus-notes/desktop run typecheck` | Passed; desktop repeated after final journey edits |
| `pnpm --filter @focus-notes/ui-runtime exec node src\cli\ui-check.ts --write`; `node tools\component-inventory.mjs --write`; `pnpm check`; `git diff --check` | Passed: 779 documents, 82 components, 716 commands; committed generated output unchanged |
| `pnpm --filter @focus-notes/desktop run build` | Passed after final runtime/view edits |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1 -g "Sharing settings distinguish\|Files initial scan is independent\|Recently deleted never calls failed history empty"` | All 3 passed together: initial Files scan, real deleted history/restoration and independent Settings listing. Sharing proves three ItemCard shapes/nine shimmer parts, bounded/reduced-motion treatment, safe local refusal, held Retry, known-empty Open Files route, filtered Clear filters, retained acknowledged rows through failed refresh, editable query, five `fn:sharing.list` measures, zero grant writes and exact unchanged note bytes |
| `node E:\Projects\side-projects\focus-notes-work\scratch\ui-states-candidate.cjs --retry-inspection` | Passed at exact pushed head: previous project/Reading/compact/notification/AI/Agents/Open paths plus truthful Files, Recently deleted good news and Sharing first-action/filter treatment through normal UI |

Static validation caught empty literal titles in skeleton ItemCards; they now use the existing localized loading message. The journey initially looked for Files' body marker inside Settings and counted three shimmer parts rather than three cards/nine parts; final selectors match the actual approved components. Candidate inspection initially used a non-Git sample without deleted-history support; a valid-format, local-only synthetic Git workspace enabled the real normal-UI path. No production-only test hook or live account was added.

**Try it:** `E:\Projects\side-projects\focus-notes-work\preview\candidates\e1ce6940\Open review build.cmd`. This exact candidate includes all worker-10 slices, was inspected invisibly and closed with own-PID `-WhatIf`, then actual cleanup. It was not silently launched in place of the owner's visible `6218b99d` review. This proves safe empty causes and the existing Open Files route, not every site-preview first-action content replacement. Remaining D5 variants, D7 and hover/static acceptance stay in progress; no full suite, CI wait or app merge ran.

### Phase 2: streamed New project

Actual backend check/folder/profile steps stream through sender-scoped IPC with an active request ID. The repository step exists only where the backend actually performs it; Open is the final core step. Progress counts completed receipts, not simulated time. Elapsed appears at 3 seconds. Cancel stops at the next safe boundary, preserves completed files and never replays uncertain creation; a completed profile receipt skips Open on Cancel and permits Open-only Retry. Failure marks its actual step and keeps choices. Cancellation announces Stopped rather than Failed. The progress state replaces the large preflight cards so its actions stay visible. Exact-candidate inspection also exposed an inherited Open command-title ICU argument error; a neutral metadata title fixes it without changing the platform-specific folder action.

| Scoped check | Result |
| --- | --- |
| `pnpm exec vitest run packages\core\test\project-open.test.ts packages\core\test\tasks.test.ts apps\desktop\test\project-create.test.ts` | 32 passed: real local step order, safe cancellation boundaries, byte-exact partial-folder protection, active-request filtering, duplicate action exclusion, exact 2999/3000 ms elapsed, completed receipt/Open-only Retry, stopped outcome and valid command title |
| `pnpm --filter @focus-notes/desktop run typecheck`; `pnpm --filter @focus-notes/ui-runtime exec node src\cli\ui-check.ts --write`; `pnpm check`; `pnpm --filter @focus-notes/desktop run build`; `git diff --check` | Passed; 779 view documents, 82 components, 718 commands; generated output unchanged |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1 -g "New project streams\|New project and Local import recover"` | Both passed: actual held loopback repository reports 2/5 steps, Cancel preserves the folder without opening/replaying it, recovery controls stay in view, note bytes unchanged; existing import and completed-create Retry behavior preserved |
| `node E:\Projects\side-projects\focus-notes-work\scratch\ui-states-candidate.cjs --feedback-only`; `node E:\Projects\side-projects\focus-notes-work\scratch\inspect-project-create11.cjs 65f42cfc` | Exact pushed head inspected invisibly: both named/coloured/logoed sample projects, matching Settings schemes, Open/GitHub lists and actual creation progress/Cancel; all inspection apps closed with own-PID WhatIf then cleanup |

Initial journey failures were fixture-only: native progress exposes `value`, not a redundant ARIA attribute; the creation parent must be isolated rather than the shared temporary directory; a held response must release only once. The passing final journey uses a private fixture parent and cleans its synthetic partial folder. Screenshots in `focus-notes-work\review\ui-states-long-ops` were inspected and show reachable actions before and after Cancel.

**Try it:** `E:\Projects\side-projects\focus-notes-work\preview\candidates\65f42cfc\Open review build.cmd`; Ctrl+Alt+O → New project. Controlled repository delays belong to the scoped journey/inspection, not the owner's notes or a real account. This candidate retains Field notes and Garden notes; Ctrl+Alt+O → Garden notes opens its second window. The existing visible `f2127c67` review was not replaced. Publish, first clone/push, W9 and remaining phase-2 acceptance stay in progress; no full suite, CI wait, main app merge or release ran.

### Phase-2 local site operations, b70e3334

Site preparation counts actual per-note read/build receipts plus acceptance of the completed preview. Cancel waits for the current read and rejects the replacement before changing articles or settings; previous content and the note stay intact. Read failure marks its real step and offers local Retry, preserving the error through recovery. The existing Publish action only collects paths and writes a local draft; Apply collects and atomically saves local appearance. Both show those actual steps, never invented remote upload/deployment. Save failures retain choices and offer scoped Retry. Cancel is unavailable once an atomic write has begun; completion is never misreported as cancelled.

| Scoped check on `b70e3334` | Result |
| --- | --- |
| `pnpm exec vitest run packages\core\test\sharing-preview.test.ts packages\core\test\share-manage.test.ts packages\core\test\tasks.test.ts` | 49 passed: actual counts, exact 2999/3000 ms elapsed, retained preview/note, cancellation before acceptance, failure-step/read-only Retry, Apply snapshot lock, failed-input recovery and duplicate local-publication exclusion |
| `pnpm --filter @focus-notes/desktop run typecheck`; `pnpm --filter @focus-notes/ui-runtime exec node src\cli\ui-check.ts --write`; `node tools\component-inventory.mjs --write`; `pnpm check`; `git diff --check` | Passed; 779 documents, 82 components, 720 commands; generated catalogue updated |
| `pnpm --filter @focus-notes/desktop run build` | Passed after final runtime/copy changes |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1 -g "Site preview counts actual reads"` | Passed: held/refused real reads, elapsed, safe Cancel/Retry, actual article replacement, refused/held atomic Apply, correct 50% progress, persisted appearance/local publication paths, all three named measures and unchanged note bytes |
| Exact-head candidate | Both distinct sample projects inspected invisibly and closed. Separate synthetic local Git workspace passed actual 33% preview/elapsed/Cancel/Retry and local Apply inspection; note bytes stayed unchanged and own app closed |

The journey caught a real percentage mismatch: ProgressBar takes 0–100, not a 0–1 fraction. The model and measurable assertions now use that contract. Other failed attempts corrected fixture-only labels, the toolbar shortcut and the elapsed format. All test/inspection apps closed with own-PID WhatIf and actual cleanup. No real account, GitHub write, remote deployment, full suite, CI wait or app merge ran.

**Try it:** `E:\Projects\side-projects\focus-notes-work\preview\candidates\b70e3334\Open review build.cmd`. Settings → Sharing → Preview site; controlled delays/refusals belong to the separate synthetic inspection, not owner notes. The current visible `f2127c67` review remains open. Phase 2, first clone/push and W9 remain unfinished.

### Phase-2 first-setup cancellation, a9425fee

The existing setup engine reports every actual step and its Git download percentage. Its UI now also counts completed/skipped receipts out of the real nine steps and offers safe Cancel: the active step finishes, its receipt is saved, and the next step does not start. Files, repositories and local receipts are never removed by Cancel. A stopped receipt survives reopening; Resume passes the existing options and skips completed steps. The final private-first push stays atomic: a stop request waits for its result, success shows all nine receipts, and refusal stays a failure with recovery rather than a false cancellation. This is setup only, not the separate Open-from-GitHub clone path.

| Scoped evidence | Result |
| --- | --- |
| `pnpm exec vitest run apps\desktop\test\setup.test.ts apps\desktop\test\setup-git.test.ts packages\core\test\first-run.test.ts` | 93 passed, including existing real local Git setup, preserved retry/idempotency and the new UI count/Cancel/Resume and clone/final-push regressions |
| `pnpm exec vitest run apps\desktop\test\setup.test.ts -t "setup cancellation keeps completed receipts"` | Final 3 passed; added refusal-after-Cancel keeps the offline failure and all eight prior receipts. Reopening retains the cancelled receipt |
| `pnpm --filter @focus-notes/desktop run typecheck`; `pnpm check`; `git diff --check` | Passed; 779 documents, 82 components, 722 commands |
| `pnpm --filter @focus-notes/desktop run build` | Passed |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1 -g "First setup stops after its real clone receipt"` | Passed in invisible Electron: actual 4/9→5/9 clone receipt, elapsed, safe Cancel, persisted receipt, Resume without repeating clone, actual 8/9→9/9 private-first push, completed-not-cancelled truth, equal local/remote Git heads and unchanged synthetic note |
| Exact-head candidate `a9425fee` | Both Field notes and Garden notes, their distinct settings and both loopback repositories inspected invisibly and closed; owner `f2127c67` remained untouched |

Two engine regressions first failed because Cancel did not exist. The first journey attempt used an outdated exact action name; using the current composite Create-my-notes accessible name fixed only the fixture. The passing journey closed its own app with own-PID cleanup. PowerShell's tracked module-analysis cache changed during that cleanup and was restored, not committed. All repository/API activity in the journey was synthetic and local; no real account write, full suite, CI wait, main app merge or release ran.

**Try it:** `E:\Projects\side-projects\focus-notes-work\preview\candidates\a9425fee\Open review build.cmd` retains both review projects. First-run controlled waits and local remotes belong to the separate synthetic journey, not those review projects or owner data. Separate clone cancellation, W9 and remaining phase-2 acceptance stay in progress.

### Phase-2 existing-project download, 025fe72f

Open-from-GitHub now streams actual completed/total receipts, including discovery of private/link work after the public clone. Optional steps are not presumed complete before discovery. Cancel finishes the active Git command, then stops at the public/private/link boundary without deleting files or opening the window into an incomplete workspace. In-process Resume checks the retained folder and continues missing private/link work; it does not call clone again. The original Open action routes to that receipt too, preventing a second download. If work finishes before the stop takes effect, the UI says Download finished and offers Open downloaded notes. A stop before any download says nothing was downloaded.

| Scoped evidence | Result |
| --- | --- |
| `pnpm exec vitest run apps\desktop\test\first-run.test.ts packages\core\test\first-run.test.ts` | 78 passed, including two new real-Git boundary regressions: cancel after public/private receipts, retain note bytes and resume without another clone |
| `pnpm exec vitest run packages\core\test\first-run.test.ts -t "clone receipts\|stop arrives after"` | 2 additional UI regressions passed: streamed count/elapsed, Cancel without opening, original Open reuses the receipt, late completion offers Open instead of Resume |
| `pnpm exec vitest run apps\desktop\test\first-run.test.ts -t "FRE-06"` | Final 8 real-Git tests passed after adding receipt checks for refused linking/configuration |
| `pnpm --filter @focus-notes/desktop run typecheck`; `pnpm check`; `git diff --check`; desktop build | Passed; 779 documents, 82 components, 724 commands |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1 -g "Existing project clone stops safely"` | Passed in invisible Electron: actual 1/3 receipt and elapsed, safe Cancel before private work, retained public note edited before Resume, same-folder private checkout on main, no second clone folder, Ready and unchanged edited bytes |
| Exact-head candidate | Both distinct sample projects and loopback repositories inspected invisibly and closed at `025fe72f`; the visible `f2127c67` review was not touched |

Both backend regressions failed first against the old implementation because it ignored the stop boundary. One native journey attempt used the project title rather than the existing Open button; the corrected normal-UI journey passed. Own apps closed; only the test-created tracked PowerShell cache was restored. The retained-folder receipt is deliberately in-process only; reopening uses the existing checked Open-a-folder route. No crash-resumable creation/import, real-account write, full suite, CI wait, main app merge or release is claimed.

**Try it:** `E:\Projects\side-projects\focus-notes-work\preview\candidates\025fe72f\Open review build.cmd`. Both review projects remain available. Controlled existing-project clone delays belong to the separate synthetic local-remote journey. W9 and remaining D5/D7 acceptance are still in progress.

### Phase-2 panel recovery and hover, afbd3c3c

The failed view now has a danger row with Reload panel and Report problem. Reload changes only that boundary's key: repeated failure remains recoverable and sibling nodes and note state keep their identity. A new panel Feedback draft uses fixed safe copy with diagnostics off; opening it never sends or navigates. Existing draft kind and words are kept. Other failed-panel surfaces yield while Feedback is open. The gallery supplies the same fallback and Feedback view rather than failing again on a missing recovery document.

Rewrite failures after a partial answer abort the rewrite and explicitly keep the original text; generic connection-test errors remain unchanged. A stale capture says current text is kept and supports reselecting or placing the caret again. Appearance-storage failure promises only unchanged current appearance, not an unverified rollback of every file. New-project disabled reasons distinguish validation, atomic creation without cancellation support, requested stopping, and the final noncancellable Open.

All CSS `:hover` selectors now require an actual hover-capable media ancestor, including mixed and ancestor selectors. Nonhover focus/active/expanded/drag/pinned behavior stays independent; Files' menu affordance and Open's pin remain available without hover. Native light/dark first-run checks verify the existing themed-frame handshake; no speculative startup rewrite was needed.

| Scoped evidence | Result |
| --- | --- |
| `pnpm exec vitest run packages\core\test\ai-app.test.ts packages\core\test\project-open.test.ts packages\core\test\feedback.test.ts packages\ui-runtime\test\failures.test.tsx tools\test\check-boundaries.test.mjs` | 128 passed: client remount/repeated failure, same sibling and note, safe draft/no diagnostics or send, existing draft preservation, partial rewrite abort, accurate pending reasons and positive/negative AST hover probes |
| `pnpm exec tsc -p E:\Projects\side-projects\focus-notes-work\scratch\ui-states-worker13-core-tsconfig.json` | Passed for all core source plus the three affected core test files; external configuration only |
| `pnpm --filter @focus-notes/ui-runtime run typecheck`; `pnpm --filter @focus-notes/desktop run typecheck` | Both passed |
| `pnpm --filter @focus-notes/ui-runtime exec node src\cli\ui-check.ts --write`; `pnpm check`; `git diff --check` | Passed; generated catalog included; 780 documents, 82 components, 725 commands |
| `pnpm --filter @focus-notes/desktop run build` | Passed |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1 -g "First-run (light\|dark) shows\|Files hover responds"` | Final 3 passed together: native window still hidden at the themed-frame report in both schemes against the opposite system scheme, opaque resolved app canvas/nonzero geometry, one mark/no timeout; actual touch-capability emulation clears Files hover while pointer and Shift+F10 menus work and note bytes remain unchanged |
| Exact-head candidate `afbd3c3c` | Field notes and Garden notes, actual notes, distinct schemes/settings, both Open cards and both loopback repositories inspected invisibly, then closed with own-PID cleanup |

Repository-wide `pnpm typecheck` remains red on the unchanged older `sharing-preview.test.ts` fixture, which lacks `PlatformBridge.defaultNotePath`. The affected core source/tests, runtime and desktop types above pass; no unrelated fixture repair was folded into W9. Initial native probes corrected only their selectors/emulation: the filename selector replaces a Windows regex path, CDP touch emulation replaces an unsupported hover-media override, and Files' actual `data-row-more` span replaces a nonexistent button. The final combined native run passed. No full frame-integrity corpus, full suite, CI wait, main app merge, release or real GitHub write is claimed.

**Try it:** `E:\Projects\side-projects\focus-notes-work\preview\candidates\afbd3c3c\Open review build.cmd`. Both distinct synthetic projects remain available. Controlled panel failure belongs to the client regression; native startup/touch behavior belongs to the focused Electron journeys. The owner's visible `f2127c67` remains open. Remaining D5/D7 first-action/content-replacement/all-done acceptance is still in progress; phase 2 is not complete.

### Phase-2 native recovery and empty first actions, 12834be2

The W9 implementation now has actual Electron acceptance for a crashed Settings panel, beyond its client-rendered regression. A test-only DOM fault causes the boundary to fail, repeated Reload stays recoverable, and Report problem opens fixed safe Feedback with diagnostics off and no exception text. After removing the fault, Reload remounts Settings. The same editor node, page time origin, note bytes and single native window remain intact; no production crash hook was added.

Open's two empty columns each invoke their actual Open project action through the real IPC/backend path. Only the native picker and initial empty listing are controlled. Choosing the current synthetic folder closes Open without spawning another app; reopening shows real project/note entries instead of either empty state. All three site-preview first actions use the existing Files route, not invented link/section editors. Adding actual public notes and reopening the preview replaces its navigation, section and published-note empty treatments with real content. Their neutral wrappers have nonzero minimum height. Private sample note bytes stay unchanged.

| Scoped evidence | Result |
| --- | --- |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1 -g "A crashed native panel\|Open and Recent empty\|Site preview first actions"` | Final 3 passed together; panel recovery, both Open first actions and all three site-preview first actions/content replacement |
| `pnpm --filter @focus-notes/desktop run typecheck`; `pnpm check`; `git diff --check` | All passed; only the journey file changed, with no shipping-code change or unnecessary rebuild |
| Exact pushed candidate `12834be2` | Both Field notes and Garden notes, actual notes, distinct schemes/settings, both Open cards and both loopback repositories inspected invisibly, then closed with own-PID cleanup |

Initial fixture failures corrected only control queries: the diagnostic opt-in is a toggle button, and each empty wrapper is selected by its own title rather than an incorrectly ancestor-scoped nested locator. Final combined results above passed. This does not claim complete D5/D7 acceptance, every all-done variant or full frame integrity. No full suite, CI wait, main app merge, release, actual remote publication or real-account application write ran.

**Try it:** `E:\Projects\side-projects\focus-notes-work\preview\candidates\12834be2\Open review build.cmd`. Both distinct synthetic projects remain available. Native panel fault injection is test-only; the recovery controls are the real product. The owner's visible `f2127c67` stays open. Remaining acceptance must still be matched to the D5/D7 rows; phase 2 is not complete.

### Phase-2 site empty variants, 20406d26

The site has four list fallbacks, not four normally reachable empty lists. Navigation and section cards derive from the same article snapshot; the fourth fallback belongs to the selected section's article list. An empty section cannot be selected through normal navigation. A client-rendered regression explicitly selects that defensive state through the existing core command, renders the real site view and checks its cause and Choose note action. That action closes preview/Settings, opens Files and writes no appearance or draft state; no section editor or new product path was added.

The native journey now checks every reachable empty cause/action against the actual 160 px section minimum and rendered height. Real public notes replace all three first-use lists; after removing only those two synthetic public files and waiting for the real watcher, a fresh preview returns to all three known-empty states without stale article content. Private sample note bytes remain unchanged.

| Scoped evidence on `20406d26` | Result |
| --- | --- |
| `pnpm exec vitest run packages\ui-runtime\test\empty-states.test.tsx` | 1 passed: actual fourth-list client fallback, cause/action, existing Files route and no persistence |
| `pnpm --filter @focus-notes/ui-runtime --filter @focus-notes/desktop run typecheck`; final desktop typecheck; `pnpm check`; `git diff --check` | Passed; 780 documents, 82 components, 725 commands |
| `pnpm --filter @focus-notes/desktop run build` | Passed in the fresh worker checkout; shipping source is unchanged |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1 -g "Site preview first actions"` | Final 1 passed: exact sizing/copy, three first actions, real content replacement and subsequent cleared state, unchanged private note and one native window |
| Exact pushed candidate `20406d26` | Both Field notes and Garden notes, their distinct Settings schemes, Open cards and loopback repositories inspected invisibly, then closed with own-PID cleanup |

**Try it:** `E:\Projects\side-projects\focus-notes-work\preview\candidates\20406d26\Open review build.cmd`. The visible `f2127c67` owner review remains open. This is bounded D5 acceptance; remaining rows are still being matched to their evidence, not silently accepted. No full suite, CI wait, main app merge, release, remote publication or real-account application write ran.

### Phase-2 cleared AI and startup pixels, cf63f90d

The real AI journey now adds a connection, acknowledges its local record, removes the last connection and verifies the empty cause/action returns inside the same connected Settings wrapper. The persisted connection list is actually empty; no provider request or real account is used. Native Files checks distinguish its 32 px filtered component minimum from its 160 px cleared section minimum and verify the actual section height.

Light and dark native startup tests now request a PNG at the existing first-frame report, while the report observes the window hidden. The existing pixel classifier rejects blank, substantially transparent and wrong-scheme content within the drawn window, excluding the intentional transparent frame margin. Both schemes pass, with the system deliberately set opposite the saved scheme. This is report-triggered native-pixel evidence, not a continuous pre-show frame stream or proof of every startup delay.

| Scoped evidence on `cf63f90d` | Result |
| --- | --- |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1 -g "Files.*empty\|Known-empty AI\|First-run (light\|dark) shows"` | 5 passed: two native startup schemes, site first-action/cleared acceptance, initial Files read and Files cleared/filter sizing. The `Known-empty AI` selector matches no title; the next command explicitly runs that journey |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1 -g "known-empty wrappers"` | 1 passed: actual AI Add/Cancel/add/remove, retained Settings wrapper and filtered Open Clear search |
| `pnpm --filter @focus-notes/desktop run typecheck`; `pnpm check`; `git diff --check` | Passed; 780 documents, 82 components, 725 commands. Shipping runtime is unchanged, so the existing worker build is reused |
| Headless existing-gallery `EmptyState.0` to `.3`, light/dark and system/reduced motion | 16 passed: component/section/view minimums are 32/160/320 px; rendered heights meet the minimums; all-done has the good tone and no unnecessary action. The gallery's unchanged primitive/token source was compared to this head; this is fixture evidence, not a new native product route |
| Exact pushed candidate `cf63f90d` | Both distinct sample projects, their actual Settings schemes, Open cards and loopback repositories inspected invisibly, then closed with own-PID cleanup |

**Try it:** `E:\Projects\side-projects\focus-notes-work\preview\candidates\cf63f90d\Open review build.cmd`. The visible `f2127c67` remains open. Phase 2 still needs final row-by-row acceptance; no full suite, CI wait, main app merge, release, remote publication or real-account application write ran.

### Phase-2 single outcomes and startup frame stream, a7363402

The D7 announcement check found a real gap: long operations could announce a generic task end as well as their local outcome. A stopped clone/setup receipt could even resolve successfully and be followed by generic Done. The tracker now defaults to its unchanged all-outcome behavior, with explicit ownership for these operations: New project and preview/Apply retain a tracker success but leave errors/stops to their live recovery row; local Publish leaves outcomes to its notification/recovery row; first setup/download leave their interpreted receipts to their result cards. Wait announcements, real steps, elapsed time, measures, cancellation and retained receipts are unchanged.

The two startup tests now subscribe to native compositor frames before page loading begins and stop 300 ms after the ready screen, after two animation frames. Only frames delivered after the native window is shown are classified; hidden frames are counted separately. The final combined run classified 7 shown light frames and 7 shown dark frames with no blank, substantially transparent or wrong-scheme drawn window. The existing hidden first-report snapshot also remains checked. This closes the scoped first-show stream gap in the previous increment, not the broad DSK-09 recovery/transition corpus or every possible startup delay.

| Scoped evidence on `a7363402` | Result |
| --- | --- |
| New tracker/local-Publish regressions before the fix | 7 failed as expected: duplicate generic success/failure/stop outcomes; 2 additional first-setup/download regressions also reproduced duplicate receipt outcomes before those owners were wired |
| `pnpm exec vitest run packages/core/test/tasks.test.ts packages/core/test/sharing-preview.test.ts packages/core/test/project-open.test.ts packages/core/test/first-run.test.ts` | Final 102 passed: all/success/none outcome modes, local Publish refusal/Retry with no early or duplicate success, stopped New-project/download receipts, first-setup resume and preserved completed work |
| `pnpm exec tsc --project E:\Projects\side-projects\focus-notes-work\scratch\ui-states-worker13-core-tsconfig.json --noEmit`; `pnpm --filter @focus-notes/desktop run typecheck`; `pnpm check`; `git diff --check` | Passed: source and scoped valid fixtures, desktop, 780 documents/82 components/725 commands. The older sharing-preview fixture's unrelated missing `defaultNotePath` still blocks repository-wide typecheck; its bridge was not repaired or excluded from unit execution |
| `pnpm --filter @focus-notes/desktop run build` | Passed after the combined runtime change |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1 -g "First-run (light\|dark) shows\|Site preview counts actual reads\|New project streams actual setup\|Existing project clone stops\|First setup stops"` | Final 6 passed together: subscribed startup schemes, existing-download and first-setup safe resume, local preview/Apply/Publish recovery and one acknowledged Publish status without generic Done, and New-project partial cancellation |
| Exact pushed candidate `a7363402` | Both distinct sample projects, actual Settings schemes, Open cards and loopback repositories inspected invisibly, then closed with own-PID cleanup |

**Try it:** `E:\Projects\side-projects\focus-notes-work\preview\candidates\a7363402\Open review build.cmd`. The owner's visible `f2127c67`, gallery 5231 and docs 8787 remain available. Existing-clone receipts remain in-process only; stopped first-setup receipts persist; uncertain creation/import replay is not crash-resumable. Phase 2 remains in progress pending the final row-by-row evidence reconciliation. No full suite, CI wait, main app merge, release or real-account application write ran.

### Phase-2 reachable colour all-done state, a055bbe8

The existing good-news row was attached to the empty fallback of the five editable colour rows. Those rows remain present even when every contrast pair passes, so the intended success row was unreachable. The real summary now uses the approved success StatusRow when all pairs pass and keeps the existing announced failure summary otherwise. It reuses the same words and tokens, adds no action and does not hide the colour editor. Only one live all-pass message is rendered.

| Scoped evidence on `a055bbe8` | Result |
| --- | --- |
| New client-rendered all-done regression before the view fix | Failed as expected: no rendered success row despite all pairs passing |
| `pnpm exec vitest run packages/ui-runtime/test/empty-states.test.tsx packages/core/test/theme-manager.test.ts -t "fourth site\|colour failures\|THM-13"` | Final 6 passed, 14 unrelated cases not selected: real site fallback, actual colour failure-to-success view replacement in the same wrapper, one polite good-news row with no action, contrast guard/fix and unchanged note/save calls |
| `pnpm --filter @focus-notes/desktop --filter @focus-notes/ui-runtime run typecheck`; `pnpm --filter @focus-notes/ui-runtime exec node src/cli/ui-check.ts --write`; `pnpm check`; `git diff --check` | Passed; generated schemas unchanged, 780 documents/82 components/725 commands |
| `pnpm --filter @focus-notes/desktop run build` | Passed |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1 -g "Colour contrast all-done"` | 1 passed: actual Settings-to-colour-editor route, typed failing colour, real Fix Text action, exactly one returned success status without an unnecessary action, same editor node, unchanged note bytes and one native window |
| Exact pushed candidate `a055bbe8` | Both distinct sample projects, actual Settings schemes, Open cards and loopback repositories inspected invisibly, then closed with own-PID cleanup |

**Separate check finding:** initially selecting the whole theme-manager unit file exposed one unrelated size-retry fixture failure: its first toast was the refused opened-note persistence outcome, not the expected font Retry. That fixture and font behavior were not changed; the D5 run above selects only the colour cases. This is recorded for consolidation, not silently counted as a green full file or repaired inside the colour increment.

**Try it:** `E:\Projects\side-projects\focus-notes-work\preview\candidates\a055bbe8\Open review build.cmd`. The visible `f2127c67` remains open; final phase-2 reconciliation remains in progress. No full suite, CI wait, main app merge, release or real-account application write ran.

### Phase-2 repeated retained outcomes, 06d4f939

The next recovery attempt must also have one outcome. After the generic/local duplicate was removed, a repeated refusal with identical text could leave its already-mounted live error row unchanged. A targeted regression reproduced the missing repeated announcement. These owners now explicitly reannounce only an unchanged retained outcome; a newly rendered or changed local outcome still owns its normal live announcement. The tracker wait, visual row, typed input and successful work remain intact.

| Scoped evidence on `06d4f939` | Result |
| --- | --- |
| Repeated local-Publish refusal regression before the correction | Failed as expected: the second refusal supplied no new outcome announcement |
| `pnpm exec vitest run packages/core/test/tasks.test.ts packages/core/test/sharing-preview.test.ts packages/core/test/project-open.test.ts packages/core/test/first-run.test.ts` | Final 102 passed: two refused local saves followed by one acknowledged success; repeated failed Open of an already-created project with creation called once; repeated stopped download with one clone, retained folder and final accepted Open; default tracker and receipt behavior preserved |
| `pnpm exec tsc --project E:\Projects\side-projects\focus-notes-work\scratch\ui-states-worker13-core-tsconfig.json --noEmit`; `pnpm --filter @focus-notes/desktop run typecheck`; `pnpm check`; `git diff --check`; `pnpm --filter @focus-notes/desktop run build` | Passed; source/scoped valid-fixture types, desktop, 780 documents/82 components/725 commands and rebuilt runtime |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1 -g "Site preview counts actual reads\|New project streams actual setup\|Existing project clone stops\|First setup stops"` | Final 4 passed together: all affected native operation owners retain their cancellation/recovery and acknowledged local outcomes. Repeated same-text refusals are unit evidence, not falsely reported as repeated native fault injection |
| Exact pushed candidate `06d4f939` | Both distinct sample projects, actual Settings schemes, Open cards and loopback repositories inspected invisibly, then closed with own-PID cleanup. A first packaging attempt correctly refused the test-created PowerShell cache delta; only that known delta was restored before inspection |

**Try it:** `E:\Projects\side-projects\focus-notes-work\preview\candidates\06d4f939\Open review build.cmd`. The owner's visible `f2127c67` remains open. Phase 2 remains in progress; D8's section-tracker/local-live-outcome overlap still needs a scoped reconciliation rather than an implicit acceptance. No full suite, CI wait, main app merge, release or real-account application write ran.

### Phase-2 section outcome ownership, 1d3deccf

The D8 reconciliation reproduced two distinct defects: a slow section refusal could announce generic Didn't finish as well as its local live error, while a repeated refusal could leave the retained error unchanged and announce no new outcome. `section(...)` now accepts the same explicit outcome policy as other tracker operations, retaining the default for unrelated callers. Agents, item sharing and history reads request success-only tracker outcomes: their wait and legitimate Done remain, and their live error owns failure. Only an unchanged retained error gets one explicit reannouncement. Existing generation, selected-version, open-sheet and project guards remain in place.

Agents also keeps its failed row mounted during Retry, using the existing StatusRow busy action and words; it no longer clears the row or replaces it with first-load skeletons. Item-sharing choices/history and history entries/previews retain their existing behavior. Read retries do not create a share or write note bytes. History restore/Undo outcome ownership is deliberately unchanged by this D8 fix.

| Scoped evidence on `1d3deccf` | Result |
| --- | --- |
| New focused regressions before the correction | 9 failed, 1 passed, 82 not selected: reproduced generic failure overlap and missing/cleared retained outcomes |
| `pnpm exec vitest run packages/core/test/tasks.test.ts packages/core/test/agents-app.test.ts packages/core/test/note-history.test.ts packages/core/test/share-manage.test.ts` | Final 92 passed: explicit/default modes, exact 300/500 ms failure hold, instant/slow Agents and item-sharing refusals, repeated list/older-page/version refusals, retained drafts/content, read-only Retry and successful recovery |
| `pnpm exec tsc --project E:\Projects\side-projects\focus-notes-work\scratch\ui-states-worker13-core-tsconfig.json --noEmit`; `pnpm --filter @focus-notes/desktop run typecheck`; `pnpm --filter @focus-notes/ui-runtime exec node src/cli/ui-check.ts --write`; `pnpm check`; `git diff --check` | Passed; source and 4 scoped valid-fixture files, desktop and 780 documents/82 components/725 commands. Generated schemas unchanged. The unrelated older sharing-preview missing-`defaultNotePath` fixture is not repaired or counted as a green repository-wide typecheck |
| `pnpm --filter @focus-notes/desktop run build` | Passed |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1 -g "section loading uses\|Share item delays its own section\|History delays its own section"` | Final 3 passed together: native 1,100 ms read refusals cross the tracker's 1-second announcement threshold; initial and repeated outcomes appear once in observed live-region mutations, with no generic Didn't finish. Agents and sharing also repeat a retained-content refresh refusal. Same recovery nodes, busy Retry, editable choices, finite/static shimmer, usable navigation, local Git restore/Undo and exact measures are retained |
| Exact pushed candidate `1d3deccf` | Both distinct sample projects, actual Settings schemes, Open cards and loopback repositories inspected invisibly, then closed with own-PID cleanup |

**Evidence boundary:** the native observer records connected polite status text changes, including the main live region's clear/next-frame repeated-message cycle. It proves rendered announcement ownership and repetition, not a named screen-reader's spoken timing. Repeated older-page refusal is unit evidence; the native history journey repeats list and version refusals. These results close the concrete D8 overlap, not by themselves every D1–D8 acceptance clause.

**Try it:** `E:\Projects\side-projects\focus-notes-work\preview\candidates\1d3deccf\Open review build.cmd`. The owner's visible `f2127c67`, gallery 5231 and docs 8787 remain unchanged. Phase 2 is in progress pending final clause-by-clause reconciliation. No full suite, CI wait, main app merge, release or real-account application write ran.

### Phase-2 named field and switch contracts, 9c512e40

The clause-level review found that the recorded generic commit proof did not directly exercise ColorField or Switch. Watermark's actual control is SegmentedControl, not Switch. New component and renderer regressions now cover both named primitives. They exposed one real contract omission: ColorField's value and commit event were not declared bindable, so a declared persisted ColorField received no setter handler. Its contract now uses the existing binding path; the matching generated schemas are committed. No markup, styling, new control or persistence workflow is added.

The actual theme colour fields edit an in-memory copy until Save, item-sharing switches edit choices until Share, and site reader Focus is a local preview control. They must not acquire disk writes or premature Saved announcements just to look like persisted fields. The D2/D3 wording above now makes that existing boundary explicit. The persisted contract is tested with declared fixture setters; the native product checks separately prove draft-only behavior and watermark's actual saved-value recovery.

| Scoped evidence on `9c512e40` | Result |
| --- | --- |
| Initial named-primitive regression run | 3 failed, 2 passed, 15 not selected. ColorField's missing commit handler was a product contract defect. Two other failures were fixture issues: command spies receive context as a second argument, and happy-dom incorrectly activates a labelled checkbox when its nested Retry button is clicked |
| `pnpm exec vitest run packages/ui/test/commit-controls.test.tsx packages/ui-runtime/test/failures.test.tsx packages/core/test/commits.test.ts` | Final 23 passed: same focused DOM nodes, field editability after refusal, pending-group isolation, stored Switch value, exact repeated Retry, acknowledged success, write-free Revert and shared exact 199/200 ms pending/confirmed boundaries |
| Headless Chromium against existing gallery `Switch.6` | Passed: Retry invokes no native checkbox change and leaves it unchecked. Switch, Button, CommitMark and lockfile hashes match worker 15; no production Switch change was made to accommodate the happy-dom artifact |
| `pnpm --filter @focus-notes/ui --filter @focus-notes/ui-runtime --filter @focus-notes/desktop run typecheck`; final `pnpm --filter @focus-notes/desktop run typecheck`; `pnpm --filter @focus-notes/ui-runtime exec node src/cli/ui-check.ts --write`; `node tools/component-inventory.mjs --write`; `pnpm check`; `git diff --check`; `pnpm --filter @focus-notes/desktop run build` | Passed; ColorField binding is represented in all 3 generated UI schemas, 780 documents/82 components/725 commands |
| `FOCUS_NOTES_E2E=1` with `pnpm --filter @focus-notes/desktop exec playwright test ui-states.spec.ts --workers=1 -g "Colour contrast all-done\|a refused watermark\|Site preview counts actual reads"` | Final 3 passed together: actual colour edits/Fix perform zero settings writes before Save; native reader Focus toggles twice on the same focused element with zero early settings writes; existing local Apply/Publish failure recovery and persisted watermark Retry/Revert remain intact |
| Exact pushed candidate `9c512e40` | Both distinct sample projects, actual Settings schemes, Open cards and loopback repositories inspected invisibly, then closed with own-PID cleanup |

**Try it:** `E:\Projects\side-projects\focus-notes-work\preview\candidates\9c512e40\Open review build.cmd`. The visible `f2127c67`, gallery 5231 and docs 8787 remain unchanged. Named persisted ColorField/Switch behavior is contract-fixture proof, not a claim that the current draft-only controls now save individually. No full suite, CI wait, main app merge, release or real-account application write ran.

### Phase-2 clause reconciliation, 9c512e40

The audit's [D1–D8 map](../design/ui-states-audit.md#current-phase-2-evidence-reconciliation) is now reconciled against each row's observable clauses, including the newly found named-primitive gap and D8 initial/repeated outcomes. All 37 earlier recorded increment heads were verified as ancestors of `1d3deccf`; `9c512e40` directly follows it. Historical partial-slice paragraphs record what was missing at that time, not new open work after their later evidence.

| Row | Clauses matched to recorded scoped proof | Boundary, not an invented implementation task |
| --- | --- | --- |
| D1 | 3 visible/error-first/coalesced outcomes; hard-dismiss warnings/errors; visible-only clocks and overlapping hover/focus/blur; queued reveal, retained recovery and focus; irreversible withdrawal explained before acting | Synthetic publication proves the supported irreversible branch; no same-link Undo is falsely promised |
| D2 | Declared TextField/ColorField persistence; separate 200 ms beats; local locks, editable failed draft, exact Retry/Revert and stale ordering; independent AI details and provider-checked sealed key | Actual colour-copy editing remains a draft. Protocol fakes, not live-provider certification |
| D3 | Named Switch's stable focusable input, saved boolean during pending/failure, exact Retry and acknowledged success; shared 200 ms timing; actual watermark failure/Retry/Revert and native local reader Focus | Watermark is segmented; no false claim that it is the Switch component or that draft switches save individually |
| D4 | Segmented/ThemeGallery/FontChoice and compact PickerButton/MenuButton/IconButton feedback; retained attempts, group-only locking and one in-flight write; keyboard preview/500 ms pause, slider release/blur; actual persistence/reopening and AST/touch hover guard | The unrelated full-theme size-retry fixture failure stays recorded for later consolidation, not silently counted as green |
| D5 | Files/Open/AI/Sharing/site known-empty versus loading/error; first-use/filtered/cleared variants, first actions and same-wrapper content replacement; exact component/section/view minimums; actual colour and deleted-history good news without an unnecessary action | The fourth site fallback is defensive/client-rendered, not a fourth normal first-use route |
| D6 | Exact Open/New/Local/history/image recovery, optional safe Details, retained drafts/successful work, safe appearance/rewrite copy; no completed pin/create/import replay; actual read/decode and save acknowledgements | Completed import/clone receipts are in-process only; uncertain creation/import is not crash-resumable and must never be replayed blindly |
| D7 | Actual step/count streams, exact elapsed threshold, safe-boundary Cancel, failed-step/partial receipts and final atomic outcomes; native repeated panel Reload/safe Feedback; resolved startup theme and shown-frame stream; single initial/repeated outcomes | Publish saves a local draft, not remote deployment. Startup proof is scoped first-show evidence, not the broad DSK-09 corpus |
| D8 | Independent Agents/share/history tracks, exact 299/300 and 499/500 ms boundaries, 3-pass/static reduced-motion shimmer, retained refresh content, stale guards and exact scoped Retry; native first/repeated live outcomes with no generic duplicate | Older-page repeated refusal is unit proof; native list/version repetitions are DOM/live-region proof, not named screen-reader certification |

**Review state:** no additional unmet implementation clause was identified within this authorized scoped evidence review. The branch and latest two-project candidate are ready for the owner's implementation review through the original main chat; this is not a phase-complete, merge or release declaration. Cross-slice consolidation/full validation was not authorized or run. The older sharing-preview type fixture and separate size-retry fixture remain explicit unrelated findings, not new scope or silent waivers.

### Phase-2 visible implementation review, 9c512e40

The original main chat requested that the latest candidate be opened for the owner, keeping the visible `f2127c67` review open. The canonical candidate launcher now runs `9c512e40` with its separate owner-review profile: Electron PID `64408`, launcher PID `39212`, session `uistates-owner-review15`. The launcher receipt records these identities. The window is visible; no OS keys, focus activation, maximising or window movement was used. Both distinct sample projects remain available, and the loopback repository endpoint returned both Field notes and Garden notes. The older owner review, gallery 5231 and docs 8787 remain untouched and available.

**Try it in the already-open latest window:**

1. Press Ctrl+Alt+O and choose Garden notes to open the second project's separate window. Compare its green/leaf identity and dark Settings with Field notes' blue/rocket identity and light Settings.
2. In Settings → Project, change a name, colour or watermark; in Appearance, try theme/font/Reading values. Committed feedback follows the acknowledged save. Both projects keep their own choices.
3. Visit Settings → Agents, More → Share and More → Note history. Their loading/recovery stays within the section; controlled initial/repeated refusals are in the scoped journeys, not permanently injected into this review.
4. In the theme manager → Edit colors, type a failing colour and use Fix Text. The success row replaces the failure summary; editing the colour copy does not save it before the existing explicit Save.

Only synthetic notes and loopback repositories are connected. This opens a review, not a phase-complete, merge, release or real-GitHub-testing result. Keep both owner-review instances open until the owner directs otherwise.

## Projects and simpler sharing

**MP design approved for projects, Files, Local notes and images (owner, 3 November 19:39: "The UI and UX looks good"); sharing and publishing approved at the same time, with MP.26 to MP.29 holding the built surfaces to those mocks (D-335). No implementation acceptance is claimed.** These rows define the future evidence, not tests to run before design approval. [Projects](../experience/projects.md), [Sharing](../design/views/sharing.md) and [the implementation plan](implementation-plan.md#mp) own the flows.

**Owner acceptance, 3 November 13:35:** all six follow-up product choices are accepted, including indefinite public Git history, keeping the site repository, opaque shares, personal-account invites, UX-led naming migration and proportionate browser retirement. Evidence below belongs to future approved implementation, not a reason to reopen accepted decisions.

**Try it (after approval/build):** open two projects called Work and Book. Search in Work for a Book-only phrase; nothing appears. Create a note in Book with New note in…, change its heading, pin its folder, reopen it from Recent and confirm the filename stayed. Capture a Local note and open a `.txt` in place while signed out. Share a folder, review its contents, cancel once, then enable sharing with the public-site explanation and send an access code. Read it on the website, withdraw it and inspect pending publication honestly. Publish a different page with Paper while the app stays dark. Quit with Book's note open and start again: it reopens at the same caret. Press Ctrl+Alt+O, find Work and open it in its own window.

| Row | Done when | Evidence required |
| --- | --- | --- |
| MP.1 | UC-PROJ-01 to UC-PROJ-03: separate histories/windows; own paired Public root usable, foreign roots/IDs rejected; private/public crossing needs confirmation and site permission. No symlink bypass or lost draft. | Two-project/pair journey, denied site-write and canonical-path units, crash/restore checks |
| MP.34 | Proposed UC-PROJ-13 / PRJ-23: deliberate one-project deletion, exact consequences, private notes kept by default and preserved before parent cleanup, export/write safeguards, typed confirmation, GitHub handoff, no automatic local deletion on 404/lost access, explicit confirmation and recoverable local recycling; honest partial results, unrelated projects retained, success pill visible inside Open. | Future approved implementation only: protocol fakes for 200→404, lost repo access with GET /user 200, account/SSO/rate-limit/policy changes and partial remote deletion; fake filesystem export/preservation/write/recycle failures and Cancel/restart; built light/dark/narrow flow review with keyboard and screen-reader checks. Never delete an owner's repository or files to validate it. |
| MP.2 | UC-PROJ-04 to UC-PROJ-06: name survives colour/logo Off; Recent distinguishes same titles; project/folder/note pins follow moves and unpin deletes nothing. | Light/dark/contrast/narrow visual review, keyboard/screen-reader pass, pin identity units |
| MP.3 | UC-PROJ-07/08, UC-FILE-08/09: local files survive failed writes/external edits; Local notes Undo/local recovery survives restart, failed retention prevents deletion and restore never overwrites collisions. No bespoke 30-day gate, implicit upload or timed purge; Save as leaves original intact. | Local filesystem/network journey, encoding/denied-write/conflict/crash corpus, local-delete/restart/retention-failure/collision checks |
| MP.4 | UC-FILE-02 and UC-FILE-12: first-save name remains after title edits; picker cancel creates nothing; explicit rename updates links exactly once. | File-operation units and project/folder picker journey |
| MP.5 | UC-RWR-01, UC-RWR-12 and UC-FIND-03: Ctrl+Enter generates once, IME never sends; caret mode sends no note context and exact Undo/Stop restores; Enter dismisses Spotlight. | Built in WP-P.1 / WP-P.2, 3 November; CI integration pending. `spotlight-app.test.ts`, `ai-app.test.ts`, `rewrite-stream.test.ts`, desktop `ai-rewrite.test.ts`: 118 units passed, including command-error/query retention. Focused `SPT-10:` and `RWR-91, RWR-92:` journeys passed; the latter inserts at a real collapsed caret, checks the local provider request contains only the prompt, and checks exact disk Undo. `pnpm check`, `pnpm typecheck`, desktop build and Slate runtime check passed. |
| MP.6 | UC-SHARE-03/05/07/08: fixed target/review/counts/switches; cancel creates no grant/site; explicit first-share confirmation and honest wait. Rendered share information contains an enabled link or site plus access code, never successful unusable output. | Approved light/dark/narrow states; publish failure/nested focus; Link-only/Passcode-only/both × template placeholder matrix |
| MP.7 | UC-SHARE-04 and UC-READ-02: new access codes, generic errors, expiry/withdrawal and old grant compatibility; no plaintext or secret in public output/logs. | Sealed-reader fixtures, build-output leak scan, security review and legacy-grant migration corpus |
| MP.8 | UC-SHARE-09: GitHub roles are actual permissions; collaborator warning includes all private notes and secrets; no fake personal Read role. | API protocol fakes; owner-authorized live organization/personal smoke before real invites (owner supplies accounts) |
| MP.9 | UC-SHARE-10: approved browser retirement replaces editor/demo/vault with the website; owner's drafts, if any, get one-click local export before removal. Failed/cancelled export keeps draft access; no heavy inventory, byte-equivalence or retention gate. | Export download/open and failed-export preservation (`apps/web/test/export-drafts.test.ts`, `apps/web/e2e/web-retirement.spec.ts`); absent retired routes (`/demo/`, `/app/` editor/vault) and intact `/n/` and `/s/` links (`tools/test/site-retired-demo.test.mjs`, `apps/web/e2e/site.spec.ts`, D-412) |
| MP.10 | UC-SHARE-08 / CP-SAFE-01: Turn off preserves public-source working copies privately, then removes current shared/published content at next successful publish, never the repository/private notes. First-share confirmation has one history line; failed preservation stops removal, offline stays pending. | Cancel/no-side-effect, copy-failure/collision and removal/retry/re-enable fixtures; inspect retained notes/repository/history and current output |
| MP.11 | UC-PROJ-04: uploaded SVG validated before rendering; active/external/oversize/unsupported inputs fail explicitly, old logo/draft survives; Apply publishes only sanitized chosen assets. | Passive-SVG adversarial fixtures, no-network protocol check, Apply/Cancel and light/dark/contrast visual review |
| MP.12 | UC-SHARE-10: public-only home/sections/counts/excerpts/articles, no shared metadata; all 1,000 fixture articles reachable, at most 50 direct entries/page; theme/focus controls work without an editor. | Public/private/shared leak fixture, deep-tree/navigation link inventory, narrow/keyboard/reduced-motion visual review |
| MP.13 | UC-SHARE-11: real-renderer preview, public inventory by default, fonts/theme/size independent of app; Apply is not Publish, Cancel/error loses no draft or saved values. | Preview state views and focused save/cancel/no-network/private-exclusion checks |
| MP.14 | UC-SHARE-03 / SHR-23: no source-name/title/path derivation in any share link, code, published share path or filename, including media; only random opaque identifiers. | Short/Unicode/encoded-name fixtures, injected slug/hash rejection, generator-provenance and rename/collision cases; pre-commit and deploy leak failures reveal no private text |
| MP.15 | UC-PROJ-01 / PRJ-11: existing user finds the same note, folder and settings under Project; answers three questions unaided from the figure: where are my notes now, what is the site, and what does turning sharing on create. Paths, links, IDs and history are unchanged. | First-run/upgrade copy and light/dark/narrow/keyboard review; existing-pair fixture confirms no move/reclone or extra consent/setup |
| MP.16 | UC-SHARE-08 / D-305: turning sharing off stops access, not just listings. Shared links stop opening and published notes are back among private notes after the next publish; the site holds no key or secret for the private repository, and no scheduled deploy remains for an existing pair. | Protocol fake listing deploy keys, secrets and workflows before and after; reader fixture refusing withdrawn shares; one owner-authorized check on a test pair |
| MP.17 | UC-SHARE-07 / D-311: a note created in, or moved into, a shared folder is never published unless **Include notes added later** is on or the owner chooses **Add them**. | Seal-output fixture before and after adding a note, with the switch off and on |
| MP.18 | UC-SHARE-03 / D-307: a second Share… on the same item creates a second link; the first link keeps its expiry and methods until changed from its own row, which says the change applies to everyone holding it. | Two-grant fixture; reader opens both; Change… copy check |
| MP.19 | UC-SHARE-05 / D-308: on a platform without a share sheet, the primary action reads Copy share information and copies a usable message; on macOS, Share… opens the sheet; cancelling the sheet copies nothing. | Platform-gated view-model units; A-SHR-01 spike result recorded before the Windows behaviour is chosen |
| MP.20 | UC-PROJ-02 / D-309: with two projects open, *Open with* on a file inside each lands in its own project window; a file outside both opens a file window; a second app launch never starts a second process. A project window's Projects list shows no other project's files. | Single-instance routing units (`second-instance`, `open-file` queued before ready); two-project journey after approval |
| MP.21 | Sign-in expired and offline: share, first share, invite and Turn off each keep the draft, say what happened, and resume the same operation after sign-in or reconnection, creating nothing twice. | Protocol fakes returning 401 and network failure mid-operation; idempotent retry checks |
| MP.22 | UC-PROJ-04 / PRJ-04, PRJ-19: a project window shows only the note, the colour outline, the project pill after Backed up and the optional watermark; no title band, page heading, tinted Files heading, caption line or tinted dialog header (D-324, D-325). The pill is as tall as Backed up with about 6 px visible inset and 4 px logo to text (D-331). | Visual baselines of the approved mocks 1 to 8 in light, dark and contrast; a measured-inset check of the pill and Backed up |
| MP.23 | UC-PROJ-04 / PRJ-18: Settings → Project matches mock 2; the Font and Theme tiles keep 128 × 96 px for every value, their popovers show ThemeGallery and FontChoice tiles with full names, and pointing or focusing previews in the window preview (D-323, D-329, D-330). | Tile-size check over every font and theme; light/dark/narrow visual review; keyboard path through both popovers |
| MP.24 | UC-PROJ-07/08 / PRJ-19: Local notes and a file on its own show the local-drive pill in Backed up's place, never a backup status; a long path ellipsizes in the middle keeping drive and folder; pressing it shows the file selected in File Explorer or Finder (D-333). | Path-ellipsis units (short, long, UNC, macOS); a shell-reveal protocol fake per platform; screen-reader name check |
| MP.25 | UC-PROJ-06 / FIL-19: Files is headed by the project's name in the title role and holds Pinned, Recent, Private and Public as equal collapsible sections; reveal items say Show in File Explorer / Finder / file manager (D-328, D-332). | Visual baseline of mock 3; collapse and keyboard units; copy check of every reveal item per platform |
| MP.26 | UC-SHARE-03/05/07/08 / SHR-13 to SHR-16, SHR-24: Share… from the Files row menu and ⋯ → Note, the share dialog (item card, Include notes added later, How it opens, actions, Share information, Shared before), Review contents, the first-share step and the offline, signed-out, large-folder and deleted states match approved mocks 1 to 11 (D-335); nothing is added to the writing window and every dialog is the standard one (D-336). | Visual comparison with the mock entries in light, dark and 320 px; copy check against the approved messages; keyboard path including Escape from Review contents back to the intact draft |
| MP.27 | UC-SHARE-04 / UC-SHARE-09 / UC-SHARE-12 / SHR-18, PRJ-10, PRJ-12: Settings → Sharing (Show, Find by item, Copy again, Extend, Withdraw, Delete record, Turn off sharing with its progress) and People (Invite… for organization and personal-account projects, Pending, Cancel invite) match approved mocks 12 to 14. | Visual comparison light/dark/narrow; protocol fakes for each action's result line; personal and organization invite copy checks |
| MP.28 | UC-SHARE-10 / UC-SHARE-11 / SHR-20, SHR-22: Publish… confirms in the standard dialog and reports with the toast; Preview site fills the window with the site's theme, font and size from Settings → Sharing, and Close preview restores the app's look exactly (D-337), matching mocks 11 and 15. | Visual comparison; a check that the app's theme attributes are unchanged after Close preview and Apply |
| MP.29 | DSY-15: the shipped Switch is the approved primitive (label, On/Off word, description, disabled reason) and its name and state word, like SegmentedControl's labels, sit within 1 px of the control's centre on the measured ink in light and dark (D-331, D-335). | Gallery fixtures; ink-centre measurement in light and dark; keyboard (Space) and screen-reader name check |
| MP.30 | UC-PROJ-09 / PRJ-14: launch opens the last-edited note (the last window closed) in its project's window at its caret and scroll, with no screen first; a quit with several windows reopens them all; a missing note opens its project's recovery; nothing to reopen shows Open. | Restart journey with caret/scroll check; several-window quit/reopen; deleted-note and empty-state fixtures |
| MP.31 | UC-PROJ-10 / UC-PROJ-11 / PRJ-15 to PRJ-17: Ctrl+Alt+O (⌥⌘O) opens Open outside any project, with one search over Recent and Projects, the four actions, frecency ranking (open +1, editing session +2, 14-day half-life, one decay date per item) and items opening in their own window; columns stack below 640 px; pins in Open and in Files stay separate. | Frecency units (decay, removal forgets score); window-routing units; narrow/keyboard visual review; pin-scope units |
| MP.32 | UC-SHARE-10 / SHR-25 (D-349, needs the owner's yes to P1): on today's workspace, Publish… → Publish moves the note into the public notes, saves it to GitHub and its page appears at `/n/<path>/`; Unpublish moves it back and the page disappears at the next deploy; a link to an unpublished note shows as plain text (D-350); nothing private is uploaded. | Core and desktop units against GitHub protocol fakes (move, commit, push, refusal, conflict); seal render fixtures for the page and the plain-text link; the owner's own first live publish (D-343). **Try it:** publish a note with Publish…, wait for Published, open Copy link in a browser; then Unpublish and reload after the next deploy. |
| MP.33 | UC-SHARE-02 / SHR-26 (D-351): publish and unpublish show one task in the bottom pill (Saving to GitHub… → Publishing… → Published, or Removing from your site…), Published only after the Pages deployment for that commit succeeded and the page answers; failure keeps the state *Not live yet* with Retry; after 10 minutes *Still publishing*; the writing window gains nothing. | Tracker and status units against fake deployment APIs (success, failure, slow, superseded commit); one journey with the fake; wait inventory rows `fn:publish.note` and `fn:publish.unpublish`. **Try it:** publish, keep writing while Publishing… shows, and see Published with Copy link; with the network off, see Not live yet and Retry. |

**WP-P.9 candidate increments (3 November):** MP.6/26 have partial local proof for fixed target, real counts/switches, cancellation with no grant/site, nested Review/Escape/focus, generated words, usable enabled-method information and ready-before-copy actions. The actual-app publication journey holds the site at 404, proves no clipboard write, then publishes real sealed assets and opens both enabled reader methods. Reopening creates a second grant while preserving the first.

**Third increment (D-339), local evidence:** MP.17 now includes full-membership **Add them**, resolving trusted note identities without rotating either reader credential; seal and desktop boundary fixtures refuse unreviewed membership and duplicate identities. MP.18 includes item-specific Shared before, Copy link without a new grant, and withdrawal confirmation/cancellation; Change… remains undesigned. MP.19 has Windows clipboard, serialized native callbacks and cancellation/race regressions, not actual macOS share-sheet cancellation proof. MP.26 includes an opt-in bounded review (10,000 rows, at most 200 mounted, keyboard/type-ahead and retained focus), progressive counts/rows, saved-control locks, elapsed/staged waits and signed-out/deleted recovery wiring. Recovery journeys and the approved narrow/light/dark comparison remain pending.

MP.7/WP-P.10 has no-name access-code readers, authenticated encrypted authorization revisions, legacy reader compatibility and BOM/duplicate-ID/opaque-ID regressions. Readiness checks both enabled methods and every required ciphertext; the actual native handoff rejects stale membership, root or site. The security reviewer closed the findings after a final static inspection. Four headless reader journeys and the actual-app Add them/reader-continuity journey pass; exact-head Windows CI remains required. Change…, template editing, first-site setup and public-item shares stay excluded. [Gate evidence](gate-evidence.md#wp-p9-item-dialog-candidate) records exact checks and limits; local proof does not mark these rows accepted or permit integration.

**Against the promise:** MP is not complete. No product decisions remain from the six owner questions. Future implementation must prove opaque output and honest collaborator access; the accepted migration/retirement plans are proportionate to unmoved files and the owner's own drafts, not a hypothetical user migration.

**Specification review, 3 November:** the one requested grounding critique found three gaps, corrected here and on their durable pages: authorized private/site-root scope (MP.1), local deletion recovery without Git (MP.3) and enabled-method-aware share-template validation (MP.6). Final source additions introduced passive uploaded logos and the website/preview rows MP.11 to MP.13. No UX sign-off, implementation, live account action or future evidence is claimed.

## Inline images (planned)

**Owner priority and scope, 6 November 14:17:** “Our original image spec had "Caption with AI" and the UX design was also done.” / “Let's complete the image feature first.” Track A builds the approved UX in separate Describe, Menu, Print, connected-integration AI caption, and moves/copies/standalone-sidecar milestones. Published images and encrypted sharing remain outside this track. The separately redesigned crop/edit dialog was approved at 20:56 (D-372) and subsequently landed with the combined media closure.

**Design approved (owner, 3 November 19:39, mock 9).** [Exact source, flows, figures and copy](../experience/images.md) deliver UC-IMG-01 to UC-IMG-06 through WP-9.1 / WP-9.3 to WP-9.5. Built rows link their gate evidence; remaining rows name future evidence.

**Try it (after approval/build):** drop a small picture and a tall one into a private note. Compare Column/Wide/Actual size; right-click the tall one and untick Limit height. Select both with text, right-click, and see Rounded corners mixed; choose it (all on), then Undo. Replace/copy one image, crop/rotate its preview, cancel, then choose Done and verify reference Undo and Restore original. Generate/review a caption with an existing image-capable integration. Once encrypted sharing is built and approved, share the illustrated note, verify its images through the authorized reader and inspect public output for plaintext/names; reopen Markdown and a missing-image case.

**Scoped closure, 7 November:** WP-9.3 / IMG-05 is done on green `main`; [managed asset closure evidence](gate-evidence.md#inline-images-managed-asset-closure-7-november) covers the filesystem/rebasing portion of IMG.7 and the retained-original integration of IMG.4. This does not mark all of IMG.7, encrypted sharing or the whole image stage done. Save as remains an owner decision; no new command is implied.

| Row | Done when | Future evidence |
| --- | --- | --- |
| IMG.1 | UC-IMG-01: drop/picker insert within 20 MiB/40 MP/20-image bounds, all-or-none asset-before-reference; original external sources unchanged, corrupt/failed/closed-target insertion leaves no dangling note reference. | Import/transaction/restart corpus at exact boundaries, denied write, target edit/delete and malformed-format fixtures; no remote request |
| IMG.2 | UC-IMG-02: all three proportional modes and Limit height bounds hold at 320/768/1440 px; Actual never upscales; mixed selection leaves text/unselected images unchanged, one Undo; last successful defaults survive restart. | Layout geometry and selection-state fixtures, failed-default persistence, light/dark/contrast/zoom/reduced-motion visual review after design sign-off |
| IMG.3 | UC-IMG-01: Cut is conditional on successful clipboard write; Replace/Save never silently overwrites external sources; metadata contains no absolute private path. | Clipboard refusal/cancel/replace/Undo/taken-destination fixtures and explicit error/retry |
| IMG.4 | UC-IMG-03 / D-372: crop/rotate preview/Cancel changes no stored bytes; Done stages a bounded new managed copy with an external-version guard, preserves the original and changes only the selected reference in one Undo; Restore original works without Git and other note references keep their pixels. | Pixel dimensions/orientation/rotation, encode/write/conflict and shared-reference fixtures; built crop/Undo/Redo/reopen, move/Restore/Undo, Duplicate/Restore/Undo and Make public/Restore/Undo evidence on `0bb2f1c1` in the [managed asset closure](gate-evidence.md#inline-images-managed-asset-closure-7-november) |
| IMG.5 | UC-IMG-04 / SHR-23: exact selected media decrypts only under authorized grants; no private image bytes, plaintext thumbnail, source metadata, names/paths or unrelated asset in public Git/artifact/index/cache. Missing media blocks ready state. | Synthetic public/private/shared media fixture, tamper/wrong-grant cases, binary/metadata/path/provenance leak checks before commit/deploy; the reader shows decrypted images from in-page `data:` URLs (no `blob:` URLs to dispose, `2f0f72b4`) and makes no plaintext service-worker writes |
| IMG.6 | UC-IMG-05: explicit capable integration sees only one stripped image/instruction; no title/path/note, silent fallback or model hosting. Review/Use caption inserts one undoable caption; Stop/error/changed target preserves old text. | Protocol fakes for capable/incapable integrations, payload/metadata/network allowlist, malicious caption as plain text, old-caption restore and changed/deleted-image fixtures |
| IMG.7 | UC-IMG-06: untouched standard images/unknown directives round-trip; edited typed attributes persist, relative refs rebase on move/copy, broken image retains source/alt; keyboard crop and menu paths work. | Markdown corpus, private/public/local/standalone filesystem cases, 320 px/read-only/alt-caption semantics and keyboard/screen-reader review |
| IMG.8 | UC-IMG-01 to UC-IMG-06: every wait answers within 100 ms and uses its named inventory status; old pixels/draft remain until replacement is ready; decode/encode never blocks the main process. | Scoped wait/frame/worker-resource observations after approval against existing performance budgets; no speed claim from the specification |
| IMG.9 | UC-IMG-06 / D-310: every image the app writes shows as a picture in a plain Markdown viewer; a default image has no attribute block; description and caption can be written by hand (**Edit description…**, **Add caption**). | Markdown corpus rendered by a CommonMark/GFM reference renderer (an `<img>` for every image); menu and keyboard checks for description and caption |
| IMG.10 | UC-IMG-02 / IMG-11: nothing is drawn on or around an image (no ⋯ button, border, backdrop or placeholder); transparent images show as they are; selection is the editor's tint; the menu opens only by right-click, the context-menu key or Shift+F10 and holds Rounded corners (last used) and Limit height (on by default), mixed for a selection; Auto caption reads Auto caption with AI…; Edit image's fields and rotate/reset group sit on one row (D-326, D-327, D-334). | Visual baselines of mock 9 in light and dark; context-menu keyboard journey; mixed-selection units; menu copy check |
| IMG.11 | UC-IMG-01 / IMG-01 (WP-9.7, D-349 slice 1): Ctrl+V, drop, Insert image…, /image and Spotlight each add a PNG, JPEG or WebP as a file in `assets/images/` and a relative standard Markdown image in one Undo; a refused file names the reason and changes nothing. | Import units for each entry point and refusal; Markdown corpus round trip; one journey that pastes and drops into the built app and checks the file on disk and the picture on screen. **Try it:** copy a screenshot and press Ctrl+V in a note; drag a photo in; use Insert image…; then open the note on GitHub and see the pictures. |
| IMG.12 | UC-SHARE-06 / IMG-12 (WP-9.8, D-348): print and Save as PDF show every local image inside the margins, never split across pages, caption below; a missing image prints its description; the dialog opens after *Preparing images for print…*. | `image-print.spec.ts` inspects portrait/landscape PDFs with tall, wide, transparent and missing fixtures, image placements within 0.75 in margins, captions, description, decoded pixels and unchanged Markdown. Core/UI/decode units cover failure, reuse and cancellation; [gate evidence](gate-evidence.md#inline-images-print-and-save-as-pdf). **Try it:** print a note with a tall photo and a missing image, and save it as PDF. |
| IMG.13 | UC-SHARE-10 / IMG-13 (WP-9.9, needs the owner's yes to P3): publishing a note publishes exactly its referenced images with location and camera metadata stripped; unpublishing removes them at the next deploy; a missing image stops the publish with Locate image…. | Publish fixtures checking the public tree holds only referenced images and no EXIF/XMP/IPTC; refusal fixture for a missing image. **Try it:** publish a note with a phone photo, open it on the site, download the image and check it has no location. **Status, 23 November:** referenced-only publishing with stripped metadata landed in batch 2 `6aebf805`; a fixture proves Unpublish removes images only that note used and keeps those another published note uses. A missing image stops the publish with the existing media problem; **Locate image… is deferred**. |

**Against the promise (5 November):** images are partly built: display, the image menu, crop and the missing-image state (WP-9.1, WP-9.4); adding images is not. The [readiness assessment](../experience/images.md#readiness-assessment-5-november) orders the rest. Highest-risk proofs are encrypted media closure, atomic/destructive saves and image-only provider payloads. Validate those in scoped work after the owner reviews JSON views; this document does not approve their UX or authorize real-note writes.

## Actions (MACT)

**Approved by the owner, 6 November 02:07 (D-361 to D-364); built in production-ready on `wp-mact`, validated by the owner's own use.** From the owner's Spotlight note of 5 November ([Actions](../experience/actions.md), [framework](../architecture/actions-framework.md), [plan](implementation-plan.md#mact)). These rows define future evidence.

**Try it (after approval and build, about ten minutes):**

1. Press <kbd>Ctrl</kbd>+<kbd>/</kbd> with nothing selected. The field says *Find and act*; the word "Spotlight" appears nowhere. Arrow through every row with an empty field, then type `>` and arrow through the whole catalogue. Every row is something you'd set out to do; no *Cancel*, *Retry*, *Next* or duplicate label.
2. Type `share`, then `rename`, then `publish`. Each row names what it acts on (*Share this note…*, *Rename project…*), and the highlighted row says what will happen.
3. Select a word and open Actions. *This selection* is first; Enter on *Bold* bolds it and closes; <kbd>Ctrl</kbd>+<kbd>Z</kbd> undoes it.
4. Type a folder's name and press Enter. Files opens with that folder revealed and focused.
5. Remove your AI connection, select text and type `short`. *Make shorter with AI…* says *Connect to AI first*; the next row, *Connect to AI…*, takes you there. Reconnect, try again: the prompt opens pre-filled and nothing is sent until <kbd>Ctrl</kbd>+<kbd>Enter</kbd>.
6. Open a standalone `.md` file and open Actions. *Sign in to GitHub…* (or *Sign out*) and *Keyboard shortcuts* work; no project action is listed.
7. Run five actions picked at random from the `>` list. Each does what its row said.

| Row | Done when | Evidence required |
| --- | --- | --- |
| MACT.1 | UC-ACT-08 / ACT-01, ACT-02: only catalogued actions are listed; each has a passing check that runs it from Actions and asserts the visible outcome; uncatalogued commands still run from their keys and dialogs. | Repository check failing on an entry without proof; one parametrized journey asserting each entry's outcome (not that a handler ran); a key-only command still works |
| MACT.2 | UC-ACT-06 / ACT-07: labels unique, shared verbs name their object, synonyms never equal a label, the active row shows its outcome. | Catalogue check output (no duplicates; look-alike pairs reviewed); Try it step 2 by the owner |
| MACT.3 | UC-ACT-01 / ACT-03, ACT-04: *Actions*, *Find and act*, no user-facing "Spotlight"; files and folders follow Files' rules in this project; a folder opens Files focused; a body match opens at its line. | String inventory scan; two-project scope check; folder-focus journey; Try it steps 1 and 4 |
| MACT.4 | UC-ACT-03, UC-ACT-05 / ACT-05, ACT-06, ACT-15: groups by anchor in order; context captured on open; a changed context refuses with the query kept; empty field and `>` browse as specified; groups and outcomes read by a screen reader. | Snapshot and stale-context units; selection-action journey with undo; keyboard and screen-reader pass in light, dark and contrast |
| MACT.5 | UC-ACT-07 / ACT-08: impossible actions hidden; blocked ones unavailable with their reason and the fix as the next row. | Availability units over signed-out, no-AI, local-only project and standalone-window contexts; Try it step 5 |
| MACT.6 | UC-ACT-02, UC-ACT-05 / ACT-09, ACT-11: the Ready and New rows listed, relabelled and each proven; Candidates and deliberately-out rows absent; every effect uses its existing confirmation and undo. | MACT.1's journey covering every listed entry; per effect, one journey asserts the way back (`edit` with Ctrl+Z, `toggle` by running it again, `files` through Recently deleted) and a `visibility` or `destructive` row asks first; an `outbound` row shows its destination before anything is sent; Try it steps 6 and 7 |
| MACT.7 | UC-ACT-02 / ACT-12: no network request while typing; no new destination; availability ≤ 2 ms at 150 actions; opening within SPT-07. | Network-monitor check while typing (as SPT-08); a destination allow-list test that fails on any host not already used by the app; `fn:actions.available` and `SPT-07.panelOpenMs` in `pnpm bench` |
| MACT.8 | UC-ACT-04 / ACT-10: AI rows open the approved prompt, pre-filled for presets; nothing sent from Actions; only anchor and prompt sent; blocked without a connection. | Fake local provider request inspection; Try it step 5 |
| MACT.9 | UC-ACT-09 / ACT-13, ACT-14 (only if the owner says yes): saved prompts and templates in app-data `actions.json` valid against `schemas/actions.schema.json`; clashes refused with words kept; unreadable file leaves built-ins working; no code runs. | Schema fixtures (valid, newer version read-only, unknown fields kept); clash and corrupt-file units; owner creates and uses one of each |
| MACT.10 | UC-ACT-08 / ACT-16: every listed action also has a visible pointer path; uncatalogued commands without one are listed for review. | Catalogue check failing on an entry without `alsoIn`; its review list attached to WP-A.2's evidence |

## Settings AI single-list stage

**Approved at 19:59, 1 November:** the owner accepted UX and UI of exact `d40b78a345b7fe79262116b270b3a908c0966eac`, including shared centering/opaque hover, discovery grouping, prominent Default, stable focused row/editor/scroll and Add last. Production hardening has 217 targeted passing units and six passing real-app journeys, plus the complete green Windows runtime/test/config gate on `ece4c25c722f96c572232c5c58398c9f25d74260`; [current gate evidence](gate-evidence.md#current-production-candidate-checks) supplies its exact commands/results/run and retains live-account/assistive-technology limitations. Earlier evidence below is historical, not a claim that the revised design remains unapproved.

**D-267 · WP-AI.15 / MAI · integrated, locally verified; owner acceptance pending.** CP-RWR-01 → SC-RWR-04 → UC-RWR-05 / UC-RWR-08 → AIS-16. Exact published Settings implementation c4335741 is integrated into own-candidate over 86631980, preserving the CLI companion and inline prompt. Combined checks and the five related journeys pass; see [candidate evidence](rewrite-acceptance.md#settings-list-combined-candidate-1-november). The owner-review refresh follows these checks; production acceptance is not implied.

| Row | Done when | Evidence required |
| --- | --- | --- |
| UX-LIST.1 | Empty, one and multiple connections render one list; no Writer menu, Use as Writer or local section; one Find on this PC button and exact scan explanation. | Settings journey and light/dark captures at default and narrow sizes |
| UX-LIST.2 | Keyboard/assistive technology expose one saved Default with checked semantics; Space selects and arrows navigate; actions do not also select, no nested interactive controls. | Role/keyboard journey assertions and UI behaviour units |
| UX-LIST.3 | Settings choice is next Rewrite's Writer; choosing Rewrite integration changes the same ID seen on Settings reopen. No independent default store. | Core Writer tests and Settings/Rewrite round-trip journey |
| UX-LIST.4 | Pending and failed saves retain the previous choice and show named feedback; deleting the default clears it; empty never invents a connection. | Controlled bridge failure/pending/deletion units and journey |
| UX-LIST.5 | Icons, model/locality, key and Test state remain honest; unsupported/unknown discovery is not ready; no note text sent by choosing or finding. | Discovery fake tests; light/dark/narrow captures; bounded call assertions |
| UX-LIST.6 | Find and the scan explanation are one related responsive row above the list; Add is last; Default badge is emphasized; no redundant signed-in/default/local-empty prose. | Approved exact d40b78a3; current static view checks and six related journeys pass; signed-in discovery still announces its translated availability without visible success prose |
| UX-LIST.7 | Default selection changes existing row state/paint only, preserving native radio focus, panel/editor identity, scroll and input; errors remain explicit. | Native busy-radio unit preserves identity/focus and rejects choices; Settings journey preserves the radio, panel, editor and scroller nodes and keyboard focus |

### Try it

Open Settings → AI with two fake connections. Select the second row, see **Default**, open Rewrite and confirm the same integration. Choose the first integration there, reopen Settings and confirm its badge. Use arrow keys and Space; Test, Change and Remove must not also select. Delay and reject the settings write: the old Default remains, with **Remembering your choice…** or an explicit error. Remove the default, then inspect empty, one-row and unknown discovery states. Repeat in light/dark and at a narrow window.

### Spec evidence, 1 November 12:10

| Check | Result |
| --- | --- |
| `pnpm check` in own-ai-default-list | Passed: chain and plan include AIS-16 exactly once in WP-AI.15 / MAI; 393 view documents and 71 contracts unchanged. Kit-copy checks skipped because isolated worktree submodules are not checked out. |
| `node E:\Projects\side-projects\focus-notes\slate\scripts\runtime-host.mjs check --repo . --host documentations` in own-ai-default-list | Passed; canonical pinned runtime invoked read-only from the checked-out kit. |
| `git diff --check` | Passed. |
| `node E:\Projects\side-projects\focus-notes-work\scratch\own-list-render.mjs` | Passed 26 changed reader-page/theme cases in headless Edge on a private ephemeral port, never 8787. One H1 per page, theme and SVG fit assertions; new target headings rendered. Settings light/dark captures inspected, readable. Browser/server closed in finally. |

**Historical spec-only boundary (145eb45c): runtime evidence was not yet available.** UX-LIST.1 to UX-LIST.5 were open at that boundary. Initial check found missing TypeScript; approved-feed offline frozen-lockfile install restored it without downloads or manifest changes. The next check needed generated tokens; `pnpm tokens` fixed that prerequisite, then the complete check passed. Build was queued because live POP owned overlapping core AI state, AI unit tests, message catalogue and generated schemas. No runtime, test, message or schema file was edited by that spec. The implementation and combined evidence below supersede that historical queue state.

### Settings implementation evidence, 1 November

| Row | Checked evidence |
| --- | --- |
| UX-LIST.1 | `AIS-16: Settings Default is one list shared with Rewrite` passed: 0, 1, 2 and 30 rows; absent Writer menu/Use as Writer/local heading; one Find button and exact scan line. Captures include light/dark two-row views at normal and 480-wide viewport sizes. |
| UX-LIST.2 | ItemCard units passed for 30 native radios, one checked value, action outside label and pending disabled selection. Journey passed ArrowDown, Space, direct selection and independent Change/Remove; explicit native radio names and checked state asserted. |
| UX-LIST.3 | Core units and journey passed Settings → Rewrite → Settings with the same saved Writer ID, preserving Rewrite draft; no second preference or store. |
| UX-LIST.4 | Core units passed delayed/rejected writes retaining the previous default and explicit error/retry; journey deletion clears the Writer and all checked rows. The first journey exposed the old implicit next-connection fallback; main removal now clears it, with main-service tests also proving an edit does not invent a replacement. |
| UX-LIST.5 | Existing API/Copilot contract fake tests passed, including discovery outcome honesty; unchanged icon/locality/key/Test information checked in captures. Core round-trip records only Writer calls, no rewrite requests. |

**Commands and results in the isolated worktree:**

- `pnpm exec vitest run packages/core/test/ai-app.test.ts packages/ui/test/item-card-choice.test.tsx apps/desktop/test/ai-rewrite.test.ts apps/desktop/test/ai-contract.test.ts apps/desktop/test/ai-copilot-contract.test.ts`: **158 passed**.
- `pnpm --filter @focus-notes/core run typecheck`, `pnpm --filter @focus-notes/ui run typecheck`, `pnpm --filter @focus-notes/desktop run typecheck`: **passed**.
- `pnpm --filter @focus-notes/desktop run build`: **passed**, existing renderer chunk-size warning.
- `pnpm --filter @focus-notes/desktop exec playwright test e2e/air-safeguards.spec.ts e2e/air-rewrite.spec.ts --workers=1 -g 'AIS-16: Settings Default|D-265, D-266: inline|AIS-13, AIS-14:|AIS-04, AIS-13:|AI Rewrite: streams'` with `FOCUS_NOTES_E2E=1`: **5 passed**, including four coupled POP/stream/direct-Generate/picker journeys.
- `pnpm --filter @focus-notes/ui-runtime exec node src/cli/ui-check.ts --write`, `node tools/component-inventory.mjs`, `pnpm check`: **passed**, generated schemas/catalogue in this implementation commit; 396 documents, 71 contracts. Kit checks skipped because worktree submodules are unchecked.
- Canonical Slate runtime check and `git diff --check`: **passed**.

Captures are in `focus-notes-work\scratch\own-list-ui`; normal/narrow Settings light/dark images inspected. Native radio plus badge/border make selection visible without colour alone; actions remain sibling controls and wrap in narrow views. Test apps quit in finally; PID-scoped close-test-apps WhatIf then actual reported 0 leftovers. That isolated implementation did not change the owner app/settings/profile, notes/private content, Preview or 8787. No real inference, full suite, CI wait or screen-level benchmark. Combined integration now passes 401 related units and all five journeys, with fresh captures in `focus-notes-work\scratch\own-int2-ui`; [candidate evidence](rewrite-acceptance.md#settings-list-combined-candidate-1-november) records the commands. Owner acceptance and full assistive-technology/forced-colours audit remain pending.

## OWNER-TESTABLE Rewrite UX stage

**Mode:** show me the UX sooner · work with me (D-255). **Status: OPEN, in the owner's hands.** The review build of `fix-ai-rewrite-simple` (452e44ba plus the dialog scroll fix, 59fb5449) is open on the owner's review profile with their Ollama Writer. The 30 October version of this stage (Ctrl+K, three variations, Accept and Discard, whole-file New file, restart recovery of variations) was dropped with D-256.

### Done when

Every row traces to CP-RWR-01.

| Row | Trace | Done when | Evidence |
| --- | --- | --- | --- |
| UX-RWR.1 | UC-RWR-05, UC-RWR-08 | The owner connects their own service in Settings → AI (Find on this computer, or Add connection with a key), tests it, and it's the Writer. | The owner, in the review build |
| UX-RWR.2 | UC-RWR-01 | The owner selects text, opens Rewrite with <kbd>Ctrl+Shift+R</kbd> and the text menu, uses a preset and their own prompt. | The owner |
| UX-RWR.3 | UC-RWR-02, UC-RWR-06 | Generate locks the note, the selection shimmers, the answer streams in place in the rainbow and fades. | The owner; `rewrite-stream.test.ts` |
| UX-RWR.4 | UC-RWR-07 | One <kbd>Ctrl+Z</kbd> gives back the exact original, <kbd>Ctrl+Y</kbd> the rewrite; <kbd>Esc</kbd> mid-stream and a stopped server both leave the original. | The owner; `rewrite-stream.test.ts`, `ai-rewrite.test.ts` |
| UX-RWR.5 | UC-RWR-02 | **Safety, not deferred:** no note is lost or half-written, text outside the selection never changes, and the saved note holds the original until a rewrite finishes. | Unit tests; the owner on their own notes |
| UX-RWR.6 | UC-RWR-05 | **Privacy, not deferred:** text goes only to the Writer's address; keys never show in the window, a log or the notes. | `ai-rewrite.test.ts` (sealed keys); code review |
| UX-RWR.7 | UC-RWR-01, UC-RWR-02 | The owner says the UX is right, or names what to change. | The owner's words, in the progress log |

### Try it: five minutes, by the owner

<ol class="slate-steps">
  <li class="slate-step"><p class="slate-step__title">Connect</p><p>Settings → AI → <strong>Find on this computer</strong> → <strong>Set up</strong> on Ollama → <strong>Save connection</strong> → <strong>Test connection</strong>. Or <strong>Add connection</strong> with a cloud service and your key.</p></li>
  <li class="slate-step"><p class="slate-step__title">Rewrite</p><p>Select a paragraph, press <kbd>Ctrl+Shift+R</kbd>, choose <strong>Make concise</strong>, then <strong>Generate</strong>. Watch the shimmer, the stream and the fade.</p></li>
  <li class="slate-step"><p class="slate-step__title">Undo and redo</p><p><kbd>Ctrl+Z</kbd>: the exact original. <kbd>Ctrl+Y</kbd>: the rewrite.</p></li>
  <li class="slate-step"><p class="slate-step__title">Stop and fail</p><p>Rewrite again and press <kbd>Esc</kbd> halfway. Stop Ollama and rewrite once more: the error, and your original.</p></li>
</ol>

### What's left after the owner accepts

The owner's next changes (live Markdown while streaming, platform key names: WP-AI.12), WP-AI.13 (user judgement and leaving mid-rewrite), the inline prompt below (WP-AI.14), and WP-AI.9's evidence, then the desktop gate before `main`.

### Inline prompt popover definition of done

**Delivers:** UC-RWR-10 and UC-RWR-11, with UC-RWR-01 and UC-RWR-09 under CP-RWR-01. **Status: built and locally verifying, 1 November; candidate integration and owner acceptance pending.** WP-AI.14 belongs to MAI (D-265, D-266). Mode: show me the UX sooner; fast checks and one targeted rewrite journey, not the full suite or a CI wait before the owner sees it.

| Row | Trace / done when | Local implementation evidence | Try it |
| --- | --- | --- | --- |
| UX-POP.1 | UC-RWR-01, UC-RWR-10; RWR-87: all entry points open the same inline non-modal prompt, with no passage preview, backdrop, document scroll lock or full-screen conversion. Selection remains marked while prompt controls take focus. | PASS: `ui:check`; D-265 journey; reviewed light/dark captures at normal and 480 × 360 sizes | Select a paragraph, open Rewrite, type a prompt and scroll the note; selected words remain visible in the document, not copied into the popover. |
| UX-POP.2 | UC-RWR-10; RWR-87/88: exactly two initial textarea lines, content growth/shrink up to the token/viewport limit; normally only textarea overflow. When the complete prompt's chrome cannot fit the short usable viewport, the existing prompt scrolls to keep all controls reachable. One x and retained side/fragment during scrolling, no panel-size reflow loop. | Owner approved d40b78a3; current edge-resize unit and normal/480 x 360 light/dark journey pass with Generate in viewport | Type, paste several lines, then erase. Scroll slowly in both directions: no horizontal jitter. At very short heights, scroll the prompt to Generate without leaving the editor viewport. |
| UX-POP.3 | UC-RWR-10; RWR-88: selection/dialog leaving either edge morphs into one directional return button; return scrolls selection into view and restores the same prompt/focus, reversible with reduced motion. | Current fractional Return geometry and edge-resize regressions; light/dark journey passes both Return directions and reduced motion with retained draft | Write a prompt; scroll beyond each edge, use Return to selection, then repeat by scrolling back. Try reduced motion; draft never changes. |
| UX-POP.4 | UC-RWR-11; RWR-89: deselect with zero prompt characters dismisses automatically with no warning, request or write; moving focus among prompt controls is not deselection. | PASS: `ai-app.test.ts` draft units; D-265 empty-prompt and control-focus journey branches | Open Rewrite without typing; click elsewhere in the note. It closes immediately. Open again and focus Prompt or the integration picker; it stays open. |
| UX-POP.5 | UC-RWR-11; RWR-90: deselect with written, whitespace or preset text opens exactly one loss confirmation. Keep editing/Escape restores the original range, exact draft and prompt focus; Discard prompt accepts deselection and clears the draft. | PASS: core draft units, real-editor observer regression, repeated Escape/Keep editing/Discard journey; confirmation light/dark captures and keyboard checks | Type “Make warmer”, click elsewhere: read the loss warning. Choose Keep editing, then try Escape on the warning. Deselect again and Discard prompt; nothing sends or writes. Repeat with a preset and whitespace. |
| UX-POP.6 | UC-RWR-09; AIS-14: no first-send disclaimer, consent or extra Send step/gate; icon, service, model, This computer/Cloud and remembered picker remain. Data-safety and stale-capture protections are unchanged. | PASS: core/provider units with absent/stale consent and stale-note regression; direct first-send fake-service safeguards journeys; reviewed captures | On a disposable connection with no saved consent, open Rewrite: just the active integration, prompt, presets and actions. Generate sends once directly to that integration. Cancel sends nothing. |
| UX-POP.7 | RWR-87/88, D-265: shared preset text/icon centering and symmetric padding; Return hover is opaque and highlighted, with the same draft restored at first/middle/last document boundaries. | Owner approved d40b78a3; current journey asserts opaque highlighted Return hover, centered icon/label and symmetric padding; both directional returns retain the exact draft | Hover both return directions, restore the draft on the first press, then Cancel; inspect preset labels with and without icons. |

**Documentation evidence (1 November):** `pnpm check` passed (chain, plan, licenses, generated files and UI contracts); the pinned Slate runtime check passed. All 17 affected reader pages, including the regenerated component and view inventories, rendered with one H1 in headless Edge in light and dark (34 cases), figures stayed within the content column, and the new DoD/design anchors resolved. Historical link and anchor-parser observations were recorded separately, not repaired in this slice. This is documentation evidence; implementation proof is below.

**Local proof (1 November):** UX-POP.1: `ui:check` passes for 394 documents / 71 components; the D-265 actual-app journey opens a named non-modal region and reviews normal/small light/dark captures. UX-POP.2/3: `selection-placement.test.ts` covers fragment visibility, bounding-box gaps and full clamping; that journey scrolls entirely offscreen and back without losing the exact draft. UX-POP.4/5: `ai-app.test.ts` covers empty, whitespace and preset drafts; the journey covers empty dismissal, repeated same-caret deselection after both Escape and Keep editing, prompt focus and Discard without sending or writing. `format.test.ts` holds the native-selection observer regression. UX-POP.6: absent/stale consent and changed captures are covered by core/provider units; all three `air-safeguards` journeys pass, including direct first Generate, private disposable selection/Cancel/undo and the remembered picker. The affected aggregate is 206 passed / five opt-in live tests skipped.

**Against the promise:** these six rows have local implementation proof, not owner acceptance or a full MAI gate. The extra stream journey also passes, including external overwrite and switching notes. Its initial panel failure was caused by the new listener effect accessing an unmounted Tiptap view during note replacement; obtaining the owning document from the mounted column fixes that lifecycle access without changing saving or conflict handling. The [design](../design/rewrite-with-ai.md#selection-anchoring-and-dismissal) defines the selection and focus rules; the [acceptance matrix](rewrite-acceptance.md) records the delivery limit. The owner's current candidate remains `52bf0dfe` until accepted integration.

## MAI rewrite definition of done

**Production gate open.** This adds CP-RWR-01 to the project Definition of Done and UC-RWR-01, UC-RWR-02 and UC-RWR-05 to UC-RWR-09 to the MAI stage.

**Try it:** the owner's five minutes above, in a release build.

| Row | Done when | Evidence |
| --- | --- | --- |
| MAI.1 | UC-RWR-01: every entry opens the inline prompt on the selection, with the key named for the platform; no selection explains why; presets never send. UC-RWR-10 and UC-RWR-11 meet UX-POP.1 to UX-POP.5. | Journey (QLT-08); `text-menu.test.ts`, `keymap-layers.test.ts`; WP-AI.14 evidence |
| MAI.2 | UC-RWR-02: the answer streams in place, formatted, with the note read-only; only the selection changes; only the prompt and selection are sent. | `rewrite-stream.test.ts`, `ai-rewrite.test.ts`; journey |
| MAI.3 | UC-RWR-07: one undo step; <kbd>Esc</kbd>, Stop, every error and switching notes restore the exact original and stop the request. | `rewrite-stream.test.ts`; journey with a failing fake |
| MAI.4 | UC-RWR-05, UC-RWR-08: every service kind's request shape, key sealing, address rules, discovery and Test behave as specified. | `ai-rewrite.test.ts`; security review (SEC-09) |
| MAI.5 | UC-RWR-05, UC-RWR-09: every prompt shows the integration, model and locality; choosing another connection persists for the next rewrite; user judgement replaces the private-page guard and first-send disclaimer/consent (UX-POP.6). | Unit and journey tests, one/two-connection light/dark captures (WP-AI.11, WP-AI.13, WP-AI.14; D-261, D-262, D-266) |
| MAI.6 | UC-RWR-06: the rainbow is at least 4.5:1 in every frame in light and dark, never hides the focus band, and reduced motion and forced colours show ordinary text. | Look in the gallery; contrast check |
| MAI.7 | Every row of the [acceptance matrix](rewrite-acceptance.md) has evidence; the [wait rows](../architecture/perceived-performance.md#rewrite-waits) are measured (open and Stop within 100 ms). | Acceptance matrix; `fn:rewrite.*` |
| MAI.8 | GATE-MAI: the owner accepts the feature; reviews approve; Windows app CI is green; Help matches what ships. | WP-AI.9 |

**Against the promise:** the approved flow is built and its current targeted checks pass. The retained static security reviewer reports no findings, but supplies no comprehensive file-level certification or live SDK/account proof. Every connection kind is tested against protocol fakes; historical live Ollama evidence remains distinct. The [current gate evidence](gate-evidence.md#current-production-candidate-checks) lists full-gate, contrast, screen-reader and latency limitations honestly; they are not silently closed.

## The levels

| Level | Applies to | Decided by | Evidence lives in |
| --- | --- | --- | --- |
| **Definition of ready** | A work package before it starts | The orchestrator agent | The work package brief |
| **Work package definition of done** | Each work package (one or more pull requests) | The verifier agent, then the required reviewers | The pull request's evidence record |
| **Stage definition of done** | Each stage, M0 to M8 | The owner, at the stage gate | The stage gate issue on GitHub |
| **Release definition of done** | Each public release, starting with 1.0 at M5 | The owner | The release checklist issue |
| **Project definition of done** | Focus Notes as a whole, after M8 | The owner | The final release checklist |
| **Help article definition of done** | Each Help article and the Help set as a whole (stage MH onward, D-441) | CI for the automated checks, then a reviewer who has never used Git | The article's commit and the [Help articles plan](../product/help-articles.md) |

Evidence records live with the work on GitHub (pull requests and issues), not in these docs. These docs change only to describe what was actually built, and a page's manifest status becomes `stable` when the stage that builds it passes its gate.

<h2 id="definition-of-ready" data-reader-personas="engineering product">Definition of ready</h2>

A work package can start only when all of these are true:

- Every work package it depends on is Done, and so is the previous stage's gate (unless it's marked *lookahead*).
- Its requirements trace to user-can capabilities, and the spec pages that define them have no open questions. Gaps go to [Decisions](decisions.md) first.
- Each requirement has its acceptance checks written as test names, before any code: what will be tested, and with which fixture.
- Any view it adds is sketched as a view document outline: components, view model, and commands.
- Any new component, token, command, network destination, dependency, or file format is named, so the matching process can run (component process, license check, decision).
- It's small enough: about a week of work, in pull requests of about 400 changed lines or fewer. If not, split it.

<h2 id="work-package-definition-of-done" data-reader-personas="engineering">Work package definition of done</h2>

| Area | Done means | Evidence |
| --- | --- | --- |
| **Behavior** | Every acceptance check for its requirements is automated and passes. Manual checks are allowed only where automation is impossible (for example a screen reader pass), and are scripted and recorded. | Test names and results, mapped to requirement IDs |
| **No regressions** | All earlier tests and journey tests pass on Windows, macOS and Linux (required since the platform parity pass, [D-196](decisions.md), amending [D-112](decisions.md)). | CI run |
| **Design system** | `ui:check` passes. No raw values, markup, or styles outside the allowed places. Any new component or token went through the [component process](../design/system/overview.html#adding-or-changing-a-component). Every new variant and state has a fixture and an approved visual baseline. | CI run, gallery link, baseline approvals |
| **Visual quality** | Every new or changed surface passes the [visual quality checklist](../design/foundations.md#visual-quality): inside the window, never edge to edge, inside its container, uniform padding, gaps between items, fading scroll edges, aligned rows, grouped spacing, and anchored tooltips. Its geometry rules are checked in journeys at the default window size and at the minimum (480 × 360), and it's reviewed critically in screenshots in a light and a dark theme. It scores **VVS ≥ 70 (≥ 80 for onboarding and empty states), no criterion below 10** on the [visual vs verbose score](../design/visual-score.html): the anchor and word budget measured in journeys, the other three scored by the design-system-reviewer. | Journey results, screenshots, the five VVS criterion scores per surface |
| **Accessibility** | Zero axe violations. Keyboard path tested for each new interaction. Accessible names present. Focus order and focus return checked. | Test results, keyboard journey test |
| **Performance** | `pnpm bench --check` passes: no measure regresses beyond its noise allowance (10% unless the budgets file says otherwise). New budgets this package owns are met on reference hardware and added to the budgets file. Every new wait a person can feel has a named measure, a class and its pattern, and a row in the [wait inventory](../architecture/perceived-performance.md#the-wait-inventory) (PRF-13). No transition shows a blank or white frame, and nothing reloads the page to change state (DSK-09). | Benchmark report; the "no silent wait" and frame-integrity journeys |
| **Security and privacy** | CodeQL and dependency audit clean of high and critical findings. No new network destination, permission, or stored data without a decision and an updated data inventory. The threat model is updated if the attack surface changed. | CI run, diff of the inventory and threat model |
| **Code quality** | Strict TypeScript with no `any` escapes, lint clean, no unexplained `TODO`, and code an independent reviewer can follow. | Review approval |
| **Licensing** | The license check passes and new notices are in `THIRD_PARTY_NOTICES`. | CI run |
| **Docs and traceability** | The spec pages describe exactly what was built. Any deviation is recorded as a decision. The work graph status is updated. | Docs diff, decision IDs |
| **Reviews** | The reviews the work package lists (code, design system, accessibility, security) approve, and the owner approves anything the [escalation rules](agentic-loop.html#escalation) name. | Approvals |
| **Integrated** | Merged to `main`, and the nightly build from that commit installs and starts on Windows; macOS and Linux report without blocking until the platform parity pass ([D-112](decisions.md)). | Nightly build link |

<h2 id="help-article-definition-of-done" data-reader-personas="product design">Help article definition of done</h2>

An article in Help is done when every row holds (D-441, strengthening D-168). The [Help articles plan](../product/help-articles.md#article-plan) names each article, what it traces to, the messages it fixes, its scenes and its in-app links; the [writing guide](../design/help-writing.md) holds the voice and templates. *Automated* rows become checks in `pnpm check` as WP-10.2, WP-10.4 and WP-10.7 build them; until a row's check exists, the reviewer checks it by hand and the evidence says so.

| # | Check | Done means | Evidence | Try it |
| --- | --- | --- | --- | --- |
| H1 | **One task, task-first title** | One article per task in the plan, never two tasks in one page. The title is verb-first (troubleshooting: the reader's words), sentence case, 10 words or fewer, and matches the plan row. One H1, a TL;DR that gives the answer, one content type with its parts in order. | Automated: the article's ID, title and type match its plan row; template parts in order | Read only the title and the TL;DR: you know whether this page answers your question and roughly how. |
| H2 | **Steps that work on the current build** | Numbered steps, one action each, verb first, the app's exact labels in bold, keys in key style, and the result stated after them. A reviewer follows every step on the current release build and gets the result. | Review on the build named in the footer: commit, date, pass or the step that failed | Follow the steps in the owner's Preview without any other help; you reach the stated result. |
| H3 | **Screenshots wherever they help** | Every step whose control isn't obvious from its label, every result, and every problem article's message has a screenshot. Each is from the capture catalogue, in light and dark (the reader's theme picks one), 2× where the site uses it, cropped to the window or one region with the standard frame, at rest, no scrollbar, at most one highlight. | Automated: each image referenced exists in both themes and is from the catalogue; review of framing | Switch the docs between light and dark: every picture switches with them and shows exactly what the step describes. |
| H4 | **Showcase data only** | Every screenshot shows the [showcase dataset](../product/help-articles.md#screenshots-and-the-showcase-data): invented projects, notes, account and people. No real person, no owner note, no real token, path with a real user name, or private content. | Automated: captures come only from showcase scenes; review | Look at any screenshot: every name, note and account in it is from the showcase set. |
| H5 | **Alt text** | Every image has alt text that says what it shows and why it matters for the step (not "screenshot of…"), and a caption only when it adds something. | Automated: no image without alt text, no alt text that starts with "Screenshot"; review | Read the article with images off: the steps still make sense. |
| H6 | **Fresh** | Every screenshot was captured from a build no older than the views it shows: a view document, component or message it shows changed later fails the check, and regeneration is one command. The footer names the release and last-updated date. | Automated freshness check (WP-10.4); footer present | Change a label a screenshot shows: the check fails until the scene is captured again. |
| H7 | **Plain words** | About grade 8 or below (fails above 9). Every technical word explained on first use. No "simply", "just", "easy", "click here", "see below" or Latin abbreviations. | Automated reading level and word list; review | Give it to someone who has never used Git: they don't stop on a word. |
| H8 | **A troubleshooting part** | Every how-to and getting-started article ends with *If something goes wrong*: the likely problems for its task, each one line with a link to its *Fix a problem* anchor. | Automated: the section exists and every link resolves | Make the task fail (go offline, for example): the article's troubleshooting part names what you see. |
| H9 | **Every problem message has its fix** | Each *Fix a problem* article starts from the message's exact words, gives causes in order of likelihood with the simplest fix first, puts each cause under a stable `<h2 id>` anchor, and ends with *Still stuck?* (Report a problem). Every message family in the catalogue maps to exactly one article in the plan. | Automated: quoted messages match `packages/views/messages/en.json`; every problem key family has a plan row | Trigger any problem in the app, choose *How to fix this*: the page opens at the cause you have, in the same words. |
| H10 | **Linked from the app where applicable** | Every surface the [link map](../product/help-articles.md#link-map) names for this article carries its `help:` ID, and the ID, page and anchor exist. Links open in the system browser through the external-link policy. Nothing is added to the writing window. | Automated: the registry, the view documents and the anchors agree (WP-10.7) | Open the Settings section or dialog the link map names, choose *Learn more*: this article opens at the right section. |
| H11 | **Links and anchors resolve** | Every link and anchor resolves, in Help and to the app's own pages; link text names the target. | Automated: Slate runtime check and the link check | Use every link in the article: none is broken or lands at the top of the wrong page. |
| H12 | **Related articles** | Two to four *Related* articles, each from the same task family or its *Fix a problem* article. | Automated count; review | From the end of the article you can reach the next thing you'd want to do. |
| H13 | **Applies to, and current** | *Applies to* (desktop, system) and prerequisites where needed under the TL;DR; last-updated date and release in the footer. | Automated | The top of the page tells you whether it's for your computer before you read the steps. |
| H14 | **Accessible** | Zero axe violations in light and dark. Headings in order with no skipped levels. Keys and labels are text, never only in pictures. | Automated | Tab through the page and use a screen reader's heading list: the steps are all reachable and in order. |
| H15 | **No tracking** | *Was this helpful?* opens a pre-filled GitHub issue. The page makes no request to another origin. | Automated | Open the page with the network panel: nothing goes anywhere but the docs site. |
| H16 | **Understood** | A person who has never used Git completes the article's task using only the article (sampled for each section at the stage gate). | Usability check record | Hand the article to a new writer: they finish without asking you anything. |

<h3 id="help-set-definition-of-done">Help set definition of done</h3>

Help as a whole is done ("120%", the owner, 30 November) when every article in the [plan](../product/help-articles.md#article-plan) meets the rows above and:

| # | Done means | Evidence | Try it |
| --- | --- | --- | --- |
| HS1 | All 58 planned articles are published, registered in `docs-manifest.json`, and listed on their section's page; no section says *Coming soon*. | Manifest diff; the section pages | Open [Help](https://prabinpebam.github.io/focus-notes/help/): every section lists only real articles. |
| HS2 | Every problem message family in the catalogue reaches a fix article and anchor through *How to fix this*. | The link check's coverage report: 0 unmapped families | Search the app's messages for any problem: each has its article. |
| HS3 | Every row of the [link map](../product/help-articles.md#link-map) is wired in the app and opens the right section. | The link check (WP-10.7); one journey per link family | Open each Settings section, wizard and dialog in the map: *Learn more* opens its article. |
| HS4 | Every scene the articles name is in the capture catalogue, regenerates from the showcase data with one command, and is fresh. | Catalogue run log; freshness check | Run the Help catalogue: every image in Help is rewritten, none is left over. |
| HS5 | Help's search finds each article from everyday words and synonyms ("log in", "sign in", "login"; "backup", "save"). | Search spot-check of 20 queries | Search Help for *login*: *Connect your GitHub account* is first. |
| HS6 | The usability check: five people who have never used Git complete *Start a project* and *Can't sign in to GitHub* using only the articles. | Usability record | — |

**How H16 is read (Coordinator13, 30 November; D-441):** H16 is met by the set-level sample at the stage gate (HS6), not article by article. An article's `status` becomes `done` when H1 to H15 hold. One whose in-app link (H10) isn't wired yet stays Draft until WP-10.7 lands, and the plan table says so.

<h2 id="stage-definition-of-done" data-reader-personas="product engineering">Stage definition of done</h2>

Every stage, in addition to its own exit criteria in the [implementation plan](implementation-plan.md):

1. **All work packages Done**, and every requirement in the stage passes its acceptance checks.
2. **The demo script passes** on a clean Windows 11 machine, installed from the stage's preview build, run by the owner. macOS (current release) and Ubuntu LTS are covered at the platform parity pass ([D-112](decisions.md)).
3. **The demo is automated.** The demo script is an end-to-end journey test, and it joins the regression suite for every later build.
4. **All earlier journeys pass.** Nothing a previous stage delivered has regressed.
5. **No S1 or S2 defects open** in anything shipped so far. S3 defects have an owner and a planned stage.
6. **The quality bar holds** for everything shipped so far: performance budgets, accessibility, the design system, security, and privacy at the [release level](#release-definition-of-done), scoped to what exists.
7. **Docs match the build**: the pages for this stage's features describe what was built, their manifest status is `stable`, and the roadmap says what you can do now.
8. **Decisions and risks reviewed.** Decisions the stage settled are recorded. Proposed decisions it relied on are confirmed or changed by the owner. [Risks](risks.md) are reviewed.
9. **The loop improves.** A short retrospective on the [agentic loop](agentic-loop.html) records what slowed or misled the agents, and the role instructions are updated.
10. **The owner accepts it** at the gate, by running the demo themselves.

### Defect severity

| Severity | Meaning | Example |
| --- | --- | --- |
| **S1** | Data loss, a security or privacy breach, or a crash or hang on a common path | Typed text lost after a sync, private text in a public build |
| **S2** | A P0 capability broken with no reasonable workaround | Can't create a folder; focus mode drifts off the caret's row |
| **S3** | Broken with a workaround, or a P1 capability broken | Snap Layouts missing on one monitor arrangement |
| **S4** | Cosmetic, or wording | A tooltip shows the wrong shortcut glyph |

<h2 id="release-definition-of-done" data-reader-personas="product design engineering">Release definition of done</h2>

The product-wide quality bar. It applies to every public release, for everything that release contains. Version 1.0 (M5) must meet all of it for M0 to M5, except the first Microsoft Store release, v1.0.0, which is held to the smaller [indie release bar](gate-evidence.md#version-1-0-for-the-microsoft-store) the owner approves ([D-202](decisions.md) (10)).

| Quality | The bar | How it's verified |
| --- | --- | --- |
| **Complete** | Every P0 requirement in scope passes. Every user-can in scope passes its acceptance criterion. Every scenario in scope can be walked end to end. Every boundary (`UNSUP-*`) behaves as stated. | Requirement tests, journey tests per scenario |
| **Calm and consistent** | Every view matches its design page, with no unreviewed deviations, and passes the [visual quality checklist](../design/foundations.md#visual-quality), and meets its [VVS](../design/visual-score.html) threshold. Zero design-system violations. Every view has approved baselines in light, dark, high contrast, compact, and reduced transparency. All copy follows [Foundations → Words](../design/foundations.md#words). | Design review against each design page, `ui:check`, visual regression, copy review |
| **Fast** | Every budget in [Performance and quality](../architecture/performance-and-quality.md#performance-budgets) is met at p95 on reference hardware, in three consecutive runs. | Benchmarks in CI and on reference machines |
| **Reliable** | No text is ever lost: the fault-injection suite (process kill during save and commit, power loss, network loss mid-push, full disk, two computers editing) runs 1,000 randomized rounds without loss. A 72-hour scripted soak shows no memory growth above 10% and no crash. The round-trip corpus passes at 100%. | Fault-injection and soak reports |
| **Secure** | The OWASP ASVS Level 2 checklist and the Electron security checklist are complete. Zero high or critical CodeQL or dependency findings. The leak check catches every planted secret in its test suite. The sealing design and code have an independent review (the security-review agent and a human reviewer). The threat model is current. | Checklists, scan reports, review record |
| **Private** | A network capture across every journey shows only the allowed destinations. No telemetry. Signing out or removing a workspace deletes exactly what the data inventory lists. | Capture report, inventory test |
| **Accessible** | WCAG 2.2 AA across the app (including the visitor view, *Unlock*, and *Use this app for yourself*), public and shared pages, and these docs. Every scenario can be completed with the keyboard alone, and with NVDA, Narrator, VoiceOver (macOS and iPadOS), and Orca. Windows contrast themes, 200% zoom, and 320 px reflow work. | Audit record, screen-reader journey scripts |
| **International** | IME, dead-key, AltGr, and non-Latin layout suites pass. Right-to-left notes render and edit correctly. Pseudo-localized builds (40% longer, accented strings) show no clipping or truncation. | Input suites, pseudo-localization screenshots |
| **Installable and updatable** | Clean installs pass on the whole support matrix: Windows until the platform parity pass, and macOS and Linux only after it, before any release for them ([D-112](decisions.md)). Updating from the previous release keeps every note and setting. Uninstalling leaves only what the docs say. Release assets have checksums, an SBOM, and attestations that verify. | Install matrix report, update test, `gh attestation verify` |
| **Usable** | Five people new to Focus Notes, in a moderated test: at least four write their first note in the browser, and finish the desktop setup and save a note to GitHub, each in five minutes or less without help, and the average System Usability Scale score is 80 or higher. | Usability test notes |
| **Documented** | Docs describe the release exactly. Release notes, the privacy statement, and `SECURITY.md` are current. | Docs review |
| **Licensed** | The license check passes and `THIRD_PARTY_NOTICES` is complete. | CI run |
| **Operable** | The release runbook has been rehearsed, including pulling a bad release and pointing users back to the previous one, and a security-report drill has been run. | Rehearsal record |

From M7, **agent-ready** joins the bar: the MCP server passes the MCP Inspector checks, the agent permission and safety tests pass, and every agent change is attributed and undoable.

<h2 id="project-definition-of-done" data-reader-personas="product design engineering">Project definition of done</h2>

Focus Notes is done (as planned, before the *Later* components) when:

1. **Every stage from M0 to M8 has passed its gate**, and every P0 and P1 requirement passes.
2. **The final release meets the release definition of done in full**, including the agent-ready bar and signed, automatically updating builds.
3. **All 12 customer promises are demonstrably kept**: for each promise, its scenarios pass as journey tests, and the owner signs off on a walkthrough.
4. **The spec and the product agree.** Every docs page is `stable`, every requirement links to its passing tests, and the chain check and the plan check pass.
5. **Every decision is closed.** No decision remains *Proposed*.
6. **Every risk is closed or explicitly accepted** by the owner.
7. **No S1, S2, or S3 defects are open.**
8. **Anyone can carry it on.** A new contributor (person or agent) can go from a fresh clone to a merged, gate-passing change using only `AGENTS.md`, these docs, and the work graph.

<h2 id="when-checks-run" data-reader-personas="engineering product">When checks run</h2>

The bar above never weakens, but each check runs at the moment that matches its cost and the risk it covers (D-113, D-255, [The agentic loop → Throughput](agentic-loop.html#throughput)):

| Moment | Checks | Time budget |
| --- | --- | --- |
| **Each change, before the owner sees it** | Typecheck of the packages touched, `ui:check`, the boundary check, and the unit tests and journeys for what changed | 5 minutes or less |
| **Each merge to `main`** | Sized to the risk (D-255). Low-risk UI-only changes (tokens, primitive styling, view documents, copy) land on their fast checks. Desktop runtime changes (main, preload or IPC, file I/O and saving, sync or Git, security or privacy, build or packaging) wait for their Windows CI on the pushed work branch, batched on one merge candidate. The full suite runs only when every item in [AGENTS.md → Before the full suite](../../AGENTS.md#before-the-full-suite-d-255) is true. A failing gated check is never waived as "the same as main" or "a flake": fix it, or quarantine it explicitly, with a scope, an owner and an expiry recorded in the gate evidence | Before the merge, for runtime changes only |
| **Before a stage gate** | Everything in the work package and stage definitions of done: guard journeys, the accessibility audit, the visual quality checklist on every surface, the [VVS](../design/visual-score.html) of every surface (anything below its threshold goes into the feedback queue), the bench on a quiet machine | Once per stage |
| **Before a release** | Everything, on every platform (D-112) | Once per release |

A work package is **Done** only when every check in its definition has passed at least once at the right moment; "verifying" means its fast checks pass and its full checks are scheduled.

<h2 data-reader-personas="product engineering">Plan decisions</h2>

| ID | Decision | Rationale | Alternatives rejected |
| --- | --- | --- | --- |
| PD-DOD-01 | Five nested levels, each with evidence. | Agents and people need the same unambiguous test for "done", and each level builds on the one below. | One general checklist, which is either too vague for a pull request or too heavy for a stage. |
| PD-DOD-02 | The full quality bar applies from the first stage, scoped to what exists. | Quality debt in safety, accessibility, and the design system compounds, and is the hardest debt to pay back. | A hardening stage before 1.0. |
| PD-DOD-03 | Demo scripts become journey tests. | Visible progress stays visible: a later change can't break an earlier stage's promise unnoticed. | Manual demos only. |
| PD-DOD-04 | Measurable bars with named evidence, including usability. | "Done" decided by numbers and records, not by how confident someone feels. | Qualitative sign-off. |
