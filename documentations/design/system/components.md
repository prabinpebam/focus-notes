# Component catalog

**Shared anatomy revision, 1 November 18:12 regression (D-265/D-266/D-267; approval pending):** Button, PillButton and MenuButton text/pill/select triggers reuse the native-control reset and complete font line box from `packages/ui/src/primitives/control.css.ts`. The supplied confirmation screenshot disproved cap-to-baseline trimming: it cut off descenders when paired with hidden label overflow. Labels now ellipsize only inline, remain visible vertically, and are flex-centered inside token minimum heights with symmetric padding. Floating controls preserve opaque surface paint under hover/pressed highlights; ordinary secondary controls also layer highlights over their resting surface. Inline's `related` contract groups an action and its explanation with named related spacing and responsive wrapping; independent groups use section spacing. ItemCard's saved selected badge is accent-filled with on-accent text and semibold weight. `ui:check` includes static full-line/non-clipping/minimum-height invariants in `packages/ui-runtime/src/cli/design-source.ts`. The gallery's normal/floating matrix contains `Copy Agjpqy` for every Button variant/size/no-start-end icon combination and Pill/Menu controls. Labels are single-line; long labels ellipsize rather than wrap. These source checks are not visual approval.

**ItemCard choice implementation (D-267):** the existing primitive accepts `choiceGroup`, `choiceValue` and saved `selected`, emitting `choose` from a native radio. Its radio label contains icon/title/detail/Default badge only; the default slot remains a sibling, so action controls never select it. Arrow keys and Space use the browser's radio model; pending marks the radio `aria-disabled` and suppresses activation without native disabling, replacing it, or dropping focus. Selected background paint is composited over the existing opaque card, not a transparent replacement. No new component or selection store.

**D-267, Settings connection choice (built ItemCard adaptation):** one radio-like choice target per row, with explicit Default name/checked state and token-only selected/focus appearance; Test/Change/Remove are sibling controls, never interactive descendants. Reuse existing radio/list behaviour in the lowest UI tier; any missing capability requires a documented contract, states/stories and regenerated schemas before the view can use it. Identity/status content stays separate from selection. See [Settings spec](../../experience/ai-settings.md#single-list-default-choice-d-267-planned).

The design system's components: what each one is for, its variants and key props, the accessibility pattern it implements, and which views and IA components use it. Every row says whether the component is **implemented** (a registered contract a view can name), **composed** (built from implemented parts in a view document, or drawn inside another implemented component), or **planned** (no contract yet, so no view can use it). Views are assembled only from implemented components.

> [!NOTE]
> **TL;DR.** **91 registered contracts**: **61 primitives** (Text, Icon, Button, TextField, SearchField, Slider, FileTree, WindowControls, and so on), **5 host components** that wrap imperative DOM (EditorSurface, TableControls, BlockHandle, WindowFrame, TextMenu), **20 layouts** (AppRoot, Stack, Section, IconLayout, Inline, Columns, Surface, Layer, Positioner, Sheet, and so on), **1 block component** (NoteContent, which renders a note's blocks on published pages and on paper), and **4 compound components** (Trigger, Toolbar, Dialog, SecureKeyField). The [implemented inventory](#inventory) is generated from those contracts and checked by `pnpm check`, so its names and counts can't drift (D-200). The guidance tables below also keep composed entries (Spotlight, the find bar, the formatting toolbar and other surfaces built in the canvas view document) and planned entries (Checkbox, Select, VirtualList, and others), each marked. The view schema is generated from the contracts (DSY-05).

<h2 id="button-geometry" data-reader-personas="design engineering">Button geometry</h2>

**D-354 · OFB.1–OFB.4.** Button, IconButton and MenuButton always keep positive token-driven inline padding inside their own painted box. The legacy `bleed` input remains readable by existing view documents, but can no longer remove padding, shrink the control or paint a negative-inset pseudo-element. This supersedes the earlier D-111/D-123 edge-alignment exception for these controls. Small buttons may still have an invisible, unpainted hit extension.

**Removed cause of the owner's "More options" drift:** Button's bleed rule zeroed the start padding and moved the fill to a negative-inset `::before`. The floating-control hover rule then painted a second fill on the button's smaller box. The two painted rectangles had different sizes and origins. Both rest and interaction paint now belong to the button itself; no offset paint layer remains. Text MenuButton and IconButton shared that fragile pattern and now use the same own-box rule.

`pnpm check` renders the actual Button variant × size × icon-position matrix, ordinary and floating, plus IconButton, PillButton, TriggerButton, PickerButton and all MenuButton trigger variants, in an invisible Chromium renderer. It checks positive computed/token-sourced inline padding, identical bounds, border widths and label position through rest, hover, pressed, focus-visible, disabled, pending and selected, and rejects painted pseudo-elements. A deliberately broken fixture proves detection of zero/literal padding, a one-pixel state shift and an offset hover layer. The found-notes journey measures the real first-run actions through mouse and keyboard interaction and captures default/narrow, light/dark evidence.

<h2 id="switch" data-reader-personas="design engineering">Switch</h2>

**DSY-15 · IA-CMP-SWITCH · UC-SHARE-03.** A registered sealed primitive (WP-P.16): `packages/ui/src/primitives/Switch`, its contract, fixtures and generated schema. Reuse existing control sizing, focus, label and pending conventions; do not draw switches in views or repurpose low-contrast chips.

**Approved design (owner, 3 November 19:39, D-335):** the primitive (`packages/ui/src/primitives/Switch`, tokens `cmp.switch.*`, `size.switchTrack` 40 px and `size.switchThumb` 18 px) is the design of record. Props: `label`, `checked` (bindable), `onLabel` / `offLabel` (the On/Off word beside the name, hidden from the accessible name because the switch role states it), `description` (one muted line under the name), `disabled` and `disabledReason` (shown in place of the description). The track (24 px tall, accent fill when on, a strong outline when off) is centred on a 32 px row, and the name and state word are centred on the track (measured 0 px off in light and dark); the description sits under the name. **Pending** and **refused change** below are specified but not designed yet.

| Contract | Required behaviour |
| --- | --- |
| Meaning | A binary on/off choice, not a radio option or action button. Link/Passcode and Include notes added later in Share, Focus in the site, and boolean Settings rows use it. |
| Writing toolbar exception | D-368: Focus mode and light/dark in the writing-window toolbar stay icon-only toggle buttons with `aria-pressed`, never labelled Switches. Binary Settings choices still use Switch. |
| Anatomy | Visible text label, track, thumb, On/Off text twin; checked fill plus thumb position. No one-sided accent border. All colours, dimensions, opacity and motion are tokens. |
| Semantics | Native checkbox with switch semantics or equivalent APG switch; accessible name matches label; checked exposed; Space toggles once, Tab follows ordinary form order. |
| States | Off/on, rest, hover, pressed, focus-visible, disabled, pending and refused change. No native disabled focus loss during pending; retain the persisted value until confirmed, with named tracker feedback. |
| Contrast/size | Essential non-text 3:1, text 4.5:1 on its actual surface; visible focus and minimum 44 px target; light, dark, more contrast/forced colours. No colour-only meaning. |
| Motion | Short token thumb transition, instant under reduced motion. No looping animation or layout shift. |
| Validation | In Share both methods may be off; the dialog then shows **“Keep Link or Passcode on to share this item.”** and disables its actions (D-335), rather than refusing the toggle. Stories show long labels at 320 px. |

Gallery and component checks follow design approval, not this docs-only design task. Generated implemented-inventory counts below remain unchanged.

**Owner rules, 6 November (D-354 to D-356, [OFB stage](../../plan/definition-of-done.md#owner-feedback-batch-6-november-ofb)):**

- **Switch for every on/off setting.** A button with `aria-pressed` or a selected state is allowed only for an editor formatting toggle or a segmented choice of three or more; `ui:check` fails on any other (D-355).
- **Button geometry is sealed.** Every Button variant has token-driven inline padding greater than zero on both sides, and all its states (rest, hover, pressed, focus-visible, disabled, pending, selected) share one box; only colour, ink and the focus ring change, on the button itself. A design-system check measures every variant in every state (D-354).
- **One pending variant.** Compact controls show the own-border pending arc, then a success or danger outline; overlaid spinners are not a variant of any primitive (D-356).

<h2 id="inventory" data-reader-personas="design engineering">Implemented inventory</h2>

The table below is generated from the registered contracts (`schemas/ui/catalog.v1.json`, which `ui:check` keeps equal to the contracts in `packages/ui`). Don't edit it by hand: run `node tools/component-inventory.mjs`. `pnpm check` runs it with `--check`, which fails when the table is stale, when the TL;DR's counts differ, when a guidance row marked *Implemented* names a component that isn't registered in that tier, when a *Composed* or *Planned* row names one that is, or when a registered component has no *Implemented* row (D-200).

| Status | Meaning |
| --- | --- |
| **Implemented** | A registered contract. *Implemented as a primitive* (or another tier) marks a component documented in one section but built in another tier. |
| **Composed** | No contract of its own: built in a view document from implemented components, or drawn inside one. The row says which. |
| **Planned** | No contract yet. A view that names it fails validation. |

A declared state is covered by a fixture, reached by a named journey, or listed as a gap with its reason (D-198); the fixture count says nothing about states the fixtures don't reach. The product site's components (`Site*`) are registered in the site's own registry, not the app's.

<!-- generated:component-inventory: node tools/component-inventory.mjs; do not edit by hand -->

**91 registered contracts:** 61 primitives, 5 host components, 20 layouts, 1 block component, 4 compound components.

| Component | Tier | Declared states | Fixtures | States listed as gaps |
| --- | --- | --- | ---: | --- |
| EmptyState | primitive | `rest` | 4 | None |
| OpenItem | primitive | `rest`, `selected` | 37 | None |
| NotePreviewRow | primitive | `rest`, `hover`, `focusVisible`, `menuOpen`, `previewOpen`, `loading` | 3 | `hover`, `focusVisible`, `menuOpen`, `previewOpen` |
| ImageCrop | primitive | `rest`, `editing` | 9 | None |
| ToolbarComposer | primitive | `rest`, `dragging`, `holding`, `lifted`, `full` | 2 | `dragging`, `holding`, `lifted` |
| Text | primitive | `rest` | 20 | None |
| Heading | primitive | `rest` | 4 | None |
| Icon | primitive | `rest` | 17 | None |
| Button | primitive | `rest`, `hover`, `pressed`, `selected`, `focusVisible`, `disabled`, `busy` | 57 | `hover`, `pressed`, `focusVisible` |
| IconButton | primitive | `rest`, `hover`, `pressed`, `selected`, `mixed`, `focusVisible`, `disabled`, `busy`, `pending`, `confirmed`, `failed` | 11 | `hover`, `pressed` |
| Tooltip | primitive | `hidden`, `visible` | 4 | `visible` |
| SignalDot | primitive | `rest` | 3 | None |
| TriggerButton | primitive | `rest`, `hover`, `pressed`, `focusVisible` | 3 | `hover`, `pressed`, `focusVisible` |
| Divider | primitive | `rest` | 2 | None |
| PopoverPanel | primitive | `closed`, `open` | 8 | `open` |
| MenuButton | primitive | `closed`, `open`, `itemFocused`, `itemDisabled`, `itemChecked`, `busy`, `pending`, `confirmed`, `failed` | 14 | None |
| Shortcut | primitive | `rest` | 2 | None |
| SearchField | primitive | `rest`, `focused`, `filled`, `invalid` | 16 | `focused` |
| SegmentedControl | primitive | `rest`, `hover`, `selected`, `focusVisible`, `pending`, `confirmed`, `failed` | 9 | `hover`, `focusVisible` |
| DialogPanel | primitive | `open`, `entering`, `exiting` | 8 | `entering`, `exiting` |
| Spinner | primitive | `rest` | 2 | None |
| CommitMark | primitive | `rest`, `pending`, `confirmed`, `failed` | 5 | None |
| Skeleton | primitive | `rest` | 9 | None |
| LiveRegion | primitive | `rest` | 1 | None |
| Toast | primitive | `rest`, `paused`, `focusVisible` | 6 | `paused`, `focusVisible` |
| ResultList | primitive | `rest`, `active`, `disabled` | 6 | None |
| Tabs | primitive | `rest`, `hover`, `selected`, `focusVisible` | 5 | `hover`, `focusVisible` |
| MorphPanel | primitive | `closed`, `opening`, `open`, `closing` | 3 | None |
| TextField | primitive | `rest`, `focused`, `invalid`, `pending`, `confirmed`, `failed` | 23 | `focused` |
| PillButton | primitive | `rest`, `hover`, `pressed`, `focusVisible` | 6 | `hover`, `pressed`, `focusVisible` |
| FileTree | primitive | `rest`, `hover`, `focusVisible`, `selected`, `current`, `multiSelected`, `editing`, `invalid`, `dropTarget`, `pending`, `readOnly`, `menuOpen`, `pinAvailable`, `pinPending`, `pinConfirmed`, `pinFailed`, `deleting`, `deleteFailed`, `siteMarked` | 5 | `hover`, `focusVisible`, `dropTarget`, `menuOpen` |
| VersionPane | primitive | `rest`, `changed`, `empty` | 2 | None |
| WindowControls | primitive | `hidden`, `shown`, `buttonHover`, `closeHover`, `focusVisible`, `layoutsOpen`, `zoneHover` | 3 | `buttonHover`, `focusVisible`, `zoneHover` |
| ThemeGallery | primitive | `rest`, `hover`, `selected`, `focusVisible`, `previewing`, `pending`, `confirmed`, `failed` | 6 | `hover`, `focusVisible` |
| Slider | primitive | `rest`, `hover`, `dragging`, `focusVisible`, `pending`, `confirmed`, `failed` | 6 | `hover`, `dragging`, `focusVisible` |
| ColorField | primitive | `rest`, `focused`, `invalid`, `pending`, `confirmed`, `failed` | 6 | `focused` |
| AppMark | primitive | `rest` | 3 | None |
| StepMark | primitive | `rest` | 9 | None |
| ItemCard | primitive | `rest`, `selected`, `disabled` | 13 | None |
| SaveState | primitive | `rest`, `hover`, `pressed`, `focusVisible`, `savedLocal`, `pending`, `syncing`, `synced`, `offline`, `error` | 6 | `hover`, `pressed`, `focusVisible` |
| StepDots | primitive | `rest` | 3 | None |
| StatusRow | primitive | `rest`, `recovering` | 7 | None |
| CodeBlock | primitive | `rest` | 2 | None |
| VersionCompare | primitive | `rest` | 1 | None |
| StrengthMeter | primitive | `rest` | 5 | None |
| Switch | primitive | `rest`, `checked`, `disabled`, `hover`, `focusVisible`, `pending`, `confirmed`, `failed` | 8 | `hover`, `focusVisible` |
| ProgressBar | primitive | `rest` | 3 | None |
| DatePicker | primitive | `rest`, `focused`, `open`, `invalid`, `readOnly` | 4 | `focused`, `open` |
| ProjectMark | primitive | `rest`, `selected`, `pending`, `confirmed`, `failed` | 43 | None |
| ImageFrame | primitive | `rest`, `selected`, `broken`, `retrying`, `loading` | 16 | None |
| FontChoice | primitive | `rest`, `selected`, `pending`, `confirmed`, `failed` | 11 | None |
| ProjectPill | primitive | `rest` | 27 | None |
| PickerButton | primitive | `rest`, `selected`, `pending`, `confirmed`, `failed` | 26 | None |
| ScanRadar | primitive | `rest` | 4 | None |
| OpenedFiles | primitive | `rest`, `current`, `truncated`, `siteMarked`, `hover`, `pressed`, `focusVisible`, `menuOpen`, `empty` | 2 | `hover`, `pressed`, `focusVisible`, `menuOpen` |
| TabSwitcher | primitive | `rest`, `open`, `active`, `truncated`, `siteMarked`, `hover`, `menuOpen`, `noRoom`, `hidden` | 3 | `hover`, `menuOpen`, `noRoom` |
| SiteLink | primitive | `rest`, `hover`, `focus` | 6 | `hover`, `focus` |
| SiteText | primitive | `rest` | 10 | None |
| SiteFigure | primitive | `rest` | 3 | None |
| SiteBadge | primitive | `rest`, `focus` | 2 | `focus` |
| SiteThemeShowcase | primitive | `light`, `dark`, `focus` | 1 | `dark`, `focus` |
| EditorSurface | host component | `empty`, `editing`, `readOnly` | 1 | `readOnly` |
| TableControls | host component | `hidden`, `hover`, `handleHover`, `menuOpen`, `insertPoint`, `dragging`, `resizing`, `rangeSelected` | 0 | `hidden`, `handleHover` |
| BlockHandle | host component | `hidden`, `shown`, `pressed`, `menuOpen`, `dragging` | 0 | `hidden` |
| WindowFrame | host component | `rest`, `bandHover`, `fullScreenHidden`, `moving`, `resizing`, `menuOpen` | 0 | `bandHover`, `fullScreenHidden` |
| TextMenu | host component | `closed`, `open`, `itemFocused`, `itemDisabled` | 1 | None |
| NotificationRegion | layout | `rest` | 1 | None |
| Stack | layout | `rest` | 21 | None |
| Section | layout | `rest` | 3 | None |
| IconLayout | layout | `rest` | 3 | None |
| Inline | layout | `rest` | 23 | None |
| Columns | layout | `rest` | 2 | None |
| Surface | layout | `rest` | 30 | None |
| Layer | layout | `rest` | 20 | None |
| Center | layout | `rest` | 11 | None |
| AppRoot | layout | `rest` | 44 | None |
| ToolbarRow | layout | `rest` | 1 | None |
| Field | layout | `rest`, `error` | 2 | None |
| Positioner | layout | `above`, `below`, `offscreen` | 6 | `offscreen` |
| Sheet | layout | `rest`, `entering`, `pinned`, `docked` | 5 | `entering` |
| ProjectScope | layout | `rest` | 35 | None |
| ReaderPage | layout | `rest` | 1 | None |
| PrintPage | layout | `rest` | 2 | None |
| SitePage | layout | `rest` | 3 | None |
| SiteSection | layout | `rest` | 5 | None |
| SiteGrid | layout | `rest` | 1 | None |
| NoteContent | block component | `rest` | 2 | None |
| SecureKeyField | compound component | `empty`, `pending`, `confirmed`, `failed` | 4 | None |
| Trigger | compound component | `rest`, `hover`, `pressed`, `focusVisible`, `open`, `problem` | 2 | `pressed`, `focusVisible` |
| Toolbar | compound component | `rest` | 1 | None |
| Dialog | compound component | `open`, `entering`, `exiting` | 10 | `entering`, `exiting` |

<!-- /generated:component-inventory -->

<h2 id="integration-icons" data-reader-personas="design engineering">Integration icons</h2>

The existing **Icon** primitive also renders AI service marks (D-263). Paths are local design-system data in `packages/ui/src/ai-brand-paths.json`, never SVG in view documents. Brand fixtures in the generated gallery cover every asset. No new primitive or tokens: `size` remains `s`, `m` or `l` using `cmp.icon.size.*`; paths use `currentColor` for light, dark, contrast and forced colours. Beside a service name the mark is decorative and hidden from assistive technology. Standing alone it requires `label`, which becomes `role="img"` and `aria-label`; it is never focusable.

| API or asset | Contract |
| --- | --- |
| `aiConnectionIcon(kind): IconName` | Exported from `@focus-notes/ui/contracts` (Node-safe) and `@focus-notes/ui`; covers all 26 supported kinds plus Copilot, Claude Code, Codex and Gemini CLI aliases. Unknown kinds return `link`. Does not enable a transport. |
| `AI_CONNECTION_ICONS` | Explicit read-only kind-to-icon table for picker reuse |
| Simple Icons revision `90646e4bf7f3b89df6c37e65baf3e7bc759a517c` | 12 CC0-1.0 paths: Ollama, LM Studio, vLLM, Anthropic, Claude, Claude Code, Gemini, Mistral, DeepSeek, Perplexity, OpenRouter, Hugging Face |
| GitHub Copilot from the same catalogue | MIT (Octicons); its full licence and source ship in the generated third-party notices |
| Neutral fallbacks | Existing Fluent icons (MIT): `code` for local servers / Codex, `cloud` for cloud services, `link` for custom connections |

Brand names remain their owners' trademarks. CC0 is not a trademark licence and Simple Icons notes that per-brand rights may differ. Use only to identify the actual service, never to imply endorsement or status. Docker, NVIDIA and Cloudflare explicitly require authorization for their logos, so their artwork is not shipped. Other absent/uncleared artwork also stays neutral. Each included path records the pinned SVG source, upstream source, licence and guidelines/source URL in `THIRD_PARTY_NOTICES.md`; review terms when updating assets.

**Try it:** open the gallery's Icon brand fixtures in light and dark; open Settings → AI with an Ollama or Claude connection. The card's name and status stay visible beside its mark. No hover, pressed, loading or disabled state is introduced by a decorative icon.

The Copilot CLI connection kind is `copilot-cli`: `aiConnectionIcon("copilot-cli")` returns `aiCopilot` (GitHub Copilot, MIT). The alias is tested explicitly; its icon does not imply on-device inference.

<h2 id="contracts" data-reader-personas="engineering">Contracts</h2>

Each component declares a contract in `packages/ui`. `ui:check` turns the contracts into the view JSON Schema, the gallery's fixtures, and the catalog published for agents (DSY-13), and fails when the committed copies in `schemas/ui` differ (D-138). Each component's React props are written beside its contract, and every registry is built with `defineRegistry` (`packages/ui/src/register.ts`), which checks them against the contract at compile time (D-199). Contracts are also exported keyed by type as `contractsByType`, and a contract can declare `requiresId`, which `ui:check` enforces (ResultList, FileTree). This is the contract for `Button`, abridged from `schemas/ui/contracts.v1.json`:

```json
{
  "type": "Button",
  "tier": "primitive",
  "props": {
    "label":          { "kind": "message", "required": true },
    "variant":        { "kind": "enum", "values": ["primary", "secondary", "subtle", "danger"], "default": "secondary" },
    "size":           { "kind": "enum", "values": ["s", "m", "l"], "default": "m" },
    "icon":           { "kind": "icon" },
    "iconPosition":   { "kind": "enum", "values": ["start", "end"], "default": "start" },
    "busy":           { "kind": "boolean", "default": false },
    "disabled":       { "kind": "boolean", "default": false },
    "disabledReason": { "kind": "message", "requiredWhen": "disabled" }
  },
  "events": { "press": {} },
  "slots": {},
  "states": ["rest", "hover", "pressed", "selected", "focusVisible", "disabled", "busy"],
  "uncovered": {
    "hover": "Pointer hover: a static fixture can't show it, and no journey checks it yet."
  },
  "tokens": "cmp.button.*",
  "a11y": { "pattern": "button", "name": "label" }
}
```

| Field | Meaning |
| --- | --- |
| `props` | Every prop, typed. Kinds: `message` (a string key), `icon` (an icon name), `token` (a token name from one group, such as `space`), `command` (a command ID), `boolean`, `number` (with a range), `enum`, and list kinds whose items are checked against the data types they hold (`commandItems`, `menuSections`, and so on, D-198). A view may bind a prop to state. There are no free-text strings and no open objects. |
| `events` | Named events a view may attach actions to, with the payload's type. |
| `slots` | Named child areas, each listing the component types it accepts and how many. |
| `states` | Every visual state. `ui:check` requires each one to be rendered by a fixture (`covers`), reached by a journey that exists (`journeys`), or listed in `uncovered` with its reason (D-198). Approved pixel baselines for states are **planned (DS-A03)**. |
| `tokens` | The component's own tokens. It may read nothing else; the boundary check enforces this (D-197). |
| `a11y` | The ARIA Authoring Practices pattern, and which prop provides the accessible name. |

**Busy state (D-199, narrowed by D-356).** Button, IconButton and ItemCard take `busy` as a boolean bound to the task tracker (`busyProps` in `packages/core/src/tasks.ts`). One shared hook, `useBusy` (`packages/ui/src/behaviors/busy.ts`), turns it into `data-busy` phases and sets `aria-busy`; it has no timer of its own. IconButton keeps its glyph and immediately uses the same own-border arc as a pending commit, dashed with reduced motion; its centre Spinner and delay token are deleted. A roomy Button may still replace its existing icon cell after `cmp.button.busy.signDelay` (`{wait.signDelay}`, 300 ms), while compact commits use own-border feedback. Task `done` words show for 1.5 s. A busy control is inert but not dimmed and keeps its width; Button can show a `busyLabel`. A region being updated shows an indeterminate `ProgressBar` line placed by its view, and no component times its own waits ([Waits](../components/feedback-and-dialogs.md#waits), PRF-08). Direct boolean `busy` does not supply the tracker's minimum display time. See the [per-primitive inventory](../ui-states-audit.md#owner-feedback-batch-6-november-pending-pattern-inventory).

<h2 id="primitives" data-reader-personas="design engineering">Primitives</h2>

| Component | Status | Variants and key props | Pattern | Used by |
| --- | --- | --- | --- | --- |
| **Text** | Implemented | `role`: caption, secondary, body, emphasis, title, label. Labels are 16 px / 600; body is 14 px / 400; hints use secondary 13 px / 400 (D-258). `tone`: default, muted, accent, danger, warning, success. `lines` (truncate), `value` (message or binding) | Text | Everywhere |
| **Heading** | Implemented | `level` 1 to 3 (interface headings, not note headings): 28, 24, 20 px, all bold (700); `value`. The shared ramp separates Settings section headers from subsection labels (D-258) | Heading | Sheets, dialogs, settings |
| **Icon** | Implemented | `name` (Fluent registry), `size` s/m/l, `filled` | Image, or hidden when decorative | Everywhere |
| **Shortcut** | Implemented | `keys` (key caps in the platform's symbols, from a view model, which takes them from the command registry) and `label` (the chord in words). Caps are hidden from screen readers, which read the words instead | Text, with an accessible name that says the keys in words | Menus, tooltips, Spotlight, cheat sheet |
| **Button** | Implemented | `variant` primary, secondary, subtle, danger. `danger` is only for the one action that destroys (**Delete project…** and its final confirm): `color.danger` fill, `color.onDanger` text, the shared hover and pressed overlays, focus ring and disabled opacity; the contrast guard checks its text at rest, hovered and pressed in every theme (D-pending, the owner, 5 November). `size`, `icon`, `busy`, `disabledReason`, `toggle` with `pressed`, `autoFocus` (takes focus when it appears: a confirmation's *Cancel*, D-100, or a first-run step's primary action, D-101). Inside an editor companion (Positioner), a pointer press leaves focus in the note | Button, or toggle button | Dialogs, forms, banners, the formatting toolbar's Link, the first run |
| **IconButton** | Implemented | `icon`, `label` (required), `variant` subtle or frost, `toggle` with `pressed`, and `mixed` for a toggle that applies to only part of what it acts on (`aria-pressed="mixed"`, a lighter fill) | Button, or toggle button | Toolbar, window controls, find bar, formatting toolbar |
| **Link** | Planned | `label`, `command` (internal) or `url` (opened through the `link.open` command). The product site's links are **SiteLink** | Link | Help text, About |
| **Checkbox** | Planned | `label`, `checked` (bindable), `indeterminate` | Checkbox | Lists, settings |
| **RadioGroup** | Planned | `label`, `options` (bound list), `value` (bindable), `orientation`. Today SegmentedControl serves settings choices | Radio group | Settings |
| **Switch** | Implemented as a primitive (WP-P.16; pending and error states planned) | `label`, `description`, `checked` (bindable), `onLabel`/`offLabel` (On/Off), `disabledReason` (approved design, D-335), `pending`, `disabledReason`, `error`; `cmp.switch.*` tokens owned by Switch. A refused change never flips `checked`: the error shows through `aria-describedby` and a polite live region | Switch | Settings, share dialog (Link, Passcode, Include notes added later) |
| **TextField** | Implemented | `label`, `description`, `error`, `value` (bindable), `placeholder`, `icon`, `type` text, email, url, or password (secrets). `labelHidden` keeps the label for screen readers only, for one-line editors | Text box | Forms, rename, link editor, passcodes |
| **TextArea** | Planned | As TextField, plus `rows` | Text box, multi-line | Invite message |
| **SearchField** | Implemented | `label`, `value` (bindable), `placeholder`, `clearLabel`, `autoFocus`, `keyScope` (the first run's repository search is `repoField`, Spotlight's `spotlightField`, Find in all notes' `findAllField`), `chip` (a mode shown before the text, such as Spotlight's All or Commands; hidden from screen readers, so the label says the mode in words). <kbd>Esc</kbd> clears it, or passes on to close the dialog when it's already empty | Search box | Spotlight, Files, Settings |
| **SecretField** | Planned | `label`, `value`, `reveal` toggle, `strength` (bound). Today passphrases use TextField `type` password with a **StrengthMeter** | Text box, with a reveal button | Passcodes, tokens |
| **NumberStepper** | Planned | `label`, `value`, `min`, `max`, `step`, `format` | Spin button | Font size row |
| **Select** | Planned | `label`, `options`, `value` (bindable) | Select (list box popup) | Settings |
| **Combobox** | Planned | `label`, `options` (bound, filtered by a view model), `value` | Combobox | Move to |
| **Slider** | Implemented | `label`, `value`, `min`, `max`, `step`, `format`. As built (D-108): `value` bindable, `valueText` shown beside the label ("60 characters"), `format` number or percent for what's spoken; changes apply as it moves; `cmp.slider.*` | Slider | Reading width, line spacing, focus dim |
| **SegmentedControl** | Implemented | `label` (visible), `options` (2 to 5, from a view model), `value` (bindable), `orientation` (`horizontal`, or `vertical`: one full-width row per choice, for labels that don't fit side by side, D-123). Arrow keys move and select | Radio group, drawn as segments | Appearance, find options, cheat sheet filters |
| **Badge** | Composed | `tone`, `value`. No contract: ItemCard draws its own badge (`badge`, such as Public or Private) | Text | Visibility, agent changes, status |
| **Tag** | Planned | `value`, `removable` | Button, when removable | Filters |
| **Swatch** | Composed | `color` (a token or a theme's value), `selected`, `label`. As built (D-108), not a component of its own: ThemeGallery draws its tiles' samples and ColorField its swatch | Radio or button | Theme gallery, color editor |
| **ColorField** | Implemented | As built (D-108): `label` (required), `value`, `swatch` (only `#rgb` or `#rrggbb` is painted), `description` (said with it: the contrast it's checked against), `invalid`, `error`, `focusRequest`; event `commit`. A hex field committed on <kbd>Enter</kbd> or on leaving it, so typing never applies half a color; <kbd>Esc</kbd> puts the value back; `cmp.colorField.*` | Text box | Theme manager → Edit colors |
| **DatePicker** | Implemented | `label` (required), `value`, `min`, `max`, `description`, `invalid`; event `change`. A day typed segment by segment or picked on a calendar that opens from its button, every part named in the locale's words (D-143); `cmp.datePicker.*` | Date picker: spin buttons, and a dialog with a grid | An audience's last day |
| **SignalDot** | Implemented | `tone` red, warning, danger (size from `cmp.signalDot.size`) | Decorative, with status in its parent's name | Trigger, save state |
| **TriggerButton** | Implemented | `label` (required), `tone`, `expanded`, `shortcut`. A 30 px frosted circle holding a SignalDot, with a 32 px (44 px touch) hit area | Menu button | Trigger |
| **SaveState** | Implemented | `state` (savedLocal, pending, syncing, synced, offline, error; required), `label` (required), `text`, `interactive`; event `press`. An always-outlined circle; with `text` (Backing up…, Backed up) it widens to a pill with the project pill's insets (`cmp.saveState.paddingStart`/`paddingEnd`), so the icon and the text's end sit about 6 px from the edges; while backing up its own border becomes the shared travelling arc (D-356: only the arc moves, never the glyph, the text or the box; a still dashed border with reduced motion); it can open the backup-details card (EDT-11, UI-12, D-132); `cmp.saveState.*` | Button | The save indicator (UI-12) |
| **PopoverPanel** | Implemented | `label` (required), `open`, `placement`; slots `trigger` and `content`; event `openChange`. Frosted, anchored, closes on Esc (in one press, even over a tooltip) and outside click, and moves focus to its first action | Dialog (non-modal popover) | Trigger's toolbar, Share, link editor |
| **DialogPanel** | Implemented | `label` (required), `open`, `size` s, m (Spotlight's 640 px, `layout.dialogM`), l, or xl (the conflict resolver's, `layout.dialogXL`), `placement` center or top (about 20% down, `layout.dialogTop`, as Spotlight opens), `material` raised or frosted (the theme's frost); slots `header`, `fixed`, the scrolling body, and `footer`; event `openChange`. The scrim, the raised panel, focus kept inside and returned on close, <kbd>Esc</kbd> and scrim click to close. The body takes focus so it can be scrolled from the keyboard, and uses the minimal scrollbar | Dialog (modal) | Dialog, and through it Settings, the cheat sheet, and confirmations |
| **VersionPane** | Implemented | `label` (required), `blocks` (`versionBlocks` from a view model: id, text, changed), `emptyText`, `changedLabel`. One version of a note as plain-text blocks; changed blocks get `color.findMatch` and a mark at their start, and screen readers hear `changedLabel` before them. Tokens `cmp.versionPane.*` (D-102) | Region, labelled by its heading | The conflict resolver (IA-CMP-CONFLICT) |
| **MorphPanel** | Implemented | `label` (required), `open`; slots `trigger` and `content`; event `openChange`. Closed it's the trigger's circle; open, the circle grows into the content's frosted shape (sizes measured from the content, `motion.morph`) while the trigger shrinks away and the content fades in after `motion.enter`. Esc and clicking outside close it, and it reverses (UI-10) | Dialog (non-modal) | The trigger's toolbar |
| **MenuButton** | Implemented | `icon`, `label` (required), `variant` icon, pill, or text (pill and text show `text`; text adds a chevron, as in Turn into), `placement` bottom end, bottom start, or top start, `sections` (command items from a view model), event `action`. Checkable items use `menuitemcheckbox`; each item shows its shortcut. An unavailable item stays reachable by the arrow keys, says why under its label (part of its name), and does nothing when chosen, and a menu opened from the keyboard starts on its first available item; in a narrow window a submenu opens below its item (D-100, D-104). Its menu (`CommandMenu`) is also what FileTree, BlockHandle, TableControls, WindowFrame, and TextMenu open | Menu button | ⋯ menu, block menu, account pill (UI-12), Turn into |
| **PillButton** | Implemented | `label` (required), event `press`. Muted caption text in a pill with no fill or border until pointed at or focused; full opacity, so it keeps AA contrast | Button | *Unlock* and the owner's name in the account pill (UI-12), *Use this app for yourself*, and *Read only · Copy to my notes* |
| **EmptyState** | Implemented | `title`, `detail`, `icon`, `size` component/section/view, neutral/good `tone`, optional `actionLabel` and `action`. A sealed styled wrapper, therefore a primitive; only for known-empty results, never loading or failure | Text and optional button | Open, Files, AI, Sharing and site preview |
| **CommitMark** | Implemented | Pending, confirmed and failed in one fixed trailing slot; compact controls reuse its own-border progress treatment. Failure actions retain Retry and Revert | Status, no colour-only meaning | Committed controls |
| **OpenItem** | Implemented | Project card or recent-file row; open, reveal-folder and pin targets remain independent; token-only isolated hit layers | Button group | Open |
| **NotePreviewRow** | Implemented | A note shown by its title, two-line excerpt and meta; the whole row opens it, a transient ⋯ menu (and right-click) holds its actions, a hover or focus preview uses the popover panel's card (D-440) | Button with a menu button | Recently deleted |
| **ItemCard** | Implemented | `title` (required), `detail`, `badge`, `icon`, `avatar`, `initials`, `mark`, `size` m or l, `personal`, `label`, `busy`, `disabled`, `skeleton`, `autoFocus`; event `press`; a default slot for its actions. One thing shown rather than described: an account, a workspace, or an option (D-126, D-127); `cmp.itemCard.*` | Group, named by its label | The first run's account and workspace choices |
| **AppMark** | Implemented | `size` m or l, `label`. The app icon drawn from the brand tokens, a dark tile in a dark theme (D-126, D-135); decorative unless labelled | Image | The full-window setup's hero |
| **FontChoice** | Implemented | `font` mono, sans, serif, hyperlegible, dyslexic or system; `label`; `selected`; a toggle button drawing a large Aa and the font's name in that font, so a writing font is chosen by eye (D-316) | Toggle button | Settings → Project (mocks, awaiting approval) |
| **PickerButton** | Implemented | `label`, `value`, `font`, `theme`, `chevron`, `selected`; a compact button, or (`variant` fontTile/themeTile) a fixed-size tile with its label small on top and the value drawn (an Aa in the font, the theme rendered small) and named, showing only a setting's current value (a font's name in that font, or a theme's name with its swatch) that opens its choices in a PopoverPanel; without the chevron, an option in the popover's grid (D-323) | Button | Settings → Project's Font and Theme (mocks, awaiting approval) |
| **ScanRadar** | Implemented | `label`, `phase` (scanning, found, none, error), `targets` (name, address, icon, status, result), `count`, `checkingLabel`, `announceResult`. Real results settle each row immediately; reduced motion removes sweep and pulse (DD-RWR-12) | Named group; one completion announcement from its host, or its own polite live region | Settings → AI, Find on this computer |
| **ToolbarComposer** | Implemented | `items`, `groups`, `max`, localized drag/keyboard announcements; event `change` commits a complete ordered list. Reuses the real MorphPanel, ToolbarRow and IconButtons; transient accent outline only on the active drop target (D-345). | Toolbar and catalogue groups, keyboard pick/drop and live region | Customize toolbar in More and Settings → Keyboard (OFB.20–OFB.21) |
| **ProjectPill** | Implemented | `name`, `logo`, `src`, `accent`, `label`; pressable. A window's project at the end of its status row, after Backed up and exactly as tall as it (`size.iconL`), with equal padding at both ends and its words centred on the line (the shared control metrics): the logo and name on a soft fill of the accent, the name in the text colour, truncated with an ellipsis; pressing it opens Settings → Project (D-317) | Button | Every project window's status row (mocks, awaiting approval) |
| **ImageFrame** | Implemented | `src` (a data URL the shell made), `alt`, `mode` column, wide, actual or thumb, `fitHeight` (on by default), `rounded`, `selected`, `hint` (No description), `crop` and `rotation` for Edit image. An inline image in the note's flow with a token backdrop behind transparency (IMG, D-300) | Image | Images in notes, Edit image, Auto caption (mocks, awaiting approval) |
| **ImageCrop** | Implemented | Passive source and decoded dimensions; draft crop, aspect, quarter-turn rotation and flips. Eight named handles plus move; Arrow / Shift+Arrow adjusts by 1 / 10 source pixels, Enter emits commit. The same geometry renders the result. Never writes assets. | Image crop | [Image editing design](../../experience/images.md#crop-and-rotate-dialog), D-372; strict-design gallery only, owner approval pending |
| **ProjectMark** | Implemented | `logo` one of 24 presets (Fluent geometry), `upload` (a sanitized SVG data URL in `src`) or `none` (`initials`); `accent` one of 12 presets or `app`; `plate` tint, neutral or solid; `size` s, m, l, xl or watermark; `selected`; pressable as a toggle in the logo and colour pickers. A project's identity (D-313); the watermark hides in more contrast, forced colours and reduced transparency; decorative unless labelled | Image, or toggle button | The title band, the Files heading, Projects, Settings → Project (mocks, awaiting approval) |
| **StepMark** | Implemented | `icon` (required), `tone` neutral, accent, danger, or success, `size` hero or compact, `busy`, `label`. A setup step's icon in a large tile; while the step waits a ring turns around it, still with reduced motion (D-127, D-135, D-132); decorative unless labelled | Image | Setup steps, the backup card |
| **StepDots** | Implemented | `current`, `total`, `label` (required). One dot per step, done steps filled, the current one longer (D-142); named as a whole ("Step 2 of 4") | Image | The first run |
| **StatusRow** | Implemented | `message` (required), `tone` danger, warning, info, or success, `icon`. One status on a tinted row, announced politely when it appears (D-142) | Status | Setup problems |
| **CodeBlock** | Implemented | `value` (required), `label`, `copyLabel` (required), `size` m or l; event `copy`. Something to type or paste elsewhere, such as a terminal command or a one-time code, in monospace with its own Copy (D-142). Not a note's code block, which NoteContent and the editor draw | Group, named by its label | Setup steps |
| **VersionCompare** | Implemented | `found`, `needed`, `foundLabel`, `neededLabel` (all required), `label`. The version found against the version needed, as two pills with an arrow (D-142) | Group, named by its label | Setup's tool checks |
| **StrengthMeter** | Implemented | `value`, `label` (required), `valueText`. Four segments toned by a passphrase's strength, with a word beside them (D-142) | Meter | Passphrase fields |
| **Spinner** | Implemented | `size`, `label` | Progress bar, indeterminate | Busy buttons, saving rows in Files, "Checking changes…" ([Waits](../components/feedback-and-dialogs.md#waits)) |
| **Skeleton** | Implemented | `shape` line, text, tile, avatar, row or card; text matches one surrounding text line (`1lh`), while line keeps its existing bar height; `width` full, long, medium or short. A placeholder shaped like content on its way, with a light that passes three times (4.5 s) and then stands still; still with reduced motion, a plain GrayText shape in forced colours (D-208). Its fill and light are black or white at an opacity (`color.skeleton`, `color.skeletonHighlight`), so it takes the hue of whatever surface it's on, a project tint included (D-353); `cmp.skeleton.*` | None: always hidden, the region beside it carries the one status | ItemCard skeletons in the first run, the spelling menu's "Checking spelling…", Settings' account, sharing, agents and About while they load, Send feedback's report, history and Recently deleted; Open's project stats use text (D-346) |
| **ProgressBar** | Implemented | `value`, `max`, `label`. A determinate bar for work that reports how far it has got, read out as a percentage; the words beside it say what the work is (PRF-13, D-149) | Progress bar | Setup, publishing, long work |
| **LiveRegion** | Implemented | `message` (required), `announceKey`. A polite announcement with nothing on screen; `cmp.liveRegion.*` | Status (live region) | Announcements that have no visible text |
| **Divider** | Implemented | `orientation` | Separator | Menus, toolbars |
| **Tooltip** | Implemented | `target` (by ID), `label`, `shortcut`. Renders inside its control's outermost landmark, so all content stays in landmarks (D-100) | Tooltip | Every icon button |
| **WindowControls** | Implemented | `label`, `minimizeLabel`, `maximizeLabel`, `restoreLabel`, `closeLabel`, `layoutsLabel` (all required), `maximized` and `reveal` (bindings), `layouts` (`vm.window.layouts`: each layout's zones, each a command); events `action` and `dismiss` (<kbd>Esc</kbd> on a button, the canvas closes the toolbar and the caret goes back to the note). Minimize, maximize or restore, and close (red on hover), hidden until the band is hovered (in full screen, once the pointer reaches the top edge, D-106), a button has focus, the window isn't active, or the toolbar is open. They sit in the 44 px title bar band, at its end. Hovering maximize for `window.snapLayoutsDelay`, or <kbd>↓</kbd> on it, opens the Snap Layouts picker: each layout a small screen whose zones are buttons of at least 24 × 24 px, moved between with the arrow keys, wrapping in a narrow window. Tokens `cmp.windowControls.*` (D-104) | Group of buttons; the picker is a non-modal dialog | The Windows and Linux title bar (IA-CMP-TITLEBAR) |

ResultList, Tabs, FileTree, ThemeGallery, and Toast are primitives too; they're described with the compounds they were first planned as, below. The product site's primitives (SiteLink, SiteText, SiteFigure, SiteThemeShowcase) are under [SitePage](#compound-components).

### Host components

Primitives that wrap a library needing direct DOM access. They have contracts like any other primitive, and views use them like any other component. A host's states are reached by the journeys its contract names (D-198), not by gallery fixtures.

| Component | Status | Wraps | Contract highlights |
| --- | --- | --- | --- |
| **EditorSurface** | Implemented | Tiptap and ProseMirror. Note content renders through the editor's own node views, with the same rules as the [block components](#block-components). | `note` (binding), `readOnly`, `measure`, events `selectionChange`, `contextMenu` |
| **TableControls** | Implemented | The table controls drawn over the note from geometry the editor surface publishes: row, column, and table handles with menus and drag to reorder, the + insertion point, New row and New column bars, the column tint, the range outline, and the cell menu ([Tables](../components/tables.html), D-96) | Labels and menus from `vm.table`, `menuRequest`; events `action` (`id`, `table`, `row`, `col`, `index`, `from`, `to`) and `close`. Tokens `cmp.tableControls.*` |
| **BlockHandle** | Implemented | The block handle drawn in the gutter beside the hovered block from geometry the editor surface publishes: a six-dot grip that answers on pointer-down, opens the block menu, and drags the block between blocks with an accent drop line, scrolling the note near its edges ([Text formatting → Block handle](../components/text-formatting.html#block-handle), D-160) | Label and menu from `vm.block`, `menuRequest` (Shift+F10, the Menu key); events `action` (`id`, `block`, `to`) and `close`. Its menu ends the note's auto-scroll as it opens (DEF-21). Tokens `cmp.blockHandle.*` |
| **FocusMask** | Composed | The focus-mode mask that tracks the caret's whole paragraph ([Focus mode](../../experience/focus-mode.md)). Drawn by EditorSurface's own styles, with the dim level from AppRoot's `focusDim` | `active` (binding), `dim` (token) |
| **WindowFrame** | Implemented | The app-built window's behavior on Windows and Linux (D-104): moving by the band (double-click maximizes, right-click opens the system menu), showing the window controls while the pointer is on the band, and in full screen only once it reaches the top edge (`window.revealEdge`, DSK-04, D-106), the resize handles on every edge and corner, the system menu (<kbd>Alt</kbd>+<kbd>Space</kbd>), and the keys of its Move and Size. The shape and shadow are AppRoot's `frame`; the snap preview is drawn by the shell, outside the window | `frame` (native, rounded, square), `resizable`, `fullScreen`, `menu`, `menuLabel`, `menuRequest`, `menuX`, `menuY`, `keyboard` (bindings); events `drag`, `toggleMaximize`, `menu`, `action`, `key`. Tokens `cmp.windowFrame.*` |
| **TextMenu** | Implemented | The right-click menu in text on Windows and Linux (D-204, EDT-14): the spell checker's suggestions, Add to dictionary, and Cut, Copy, Paste and Select all, as the shell sent them, drawn as `CommandMenu` at the pointer so it follows the theme. It flips or shifts to stay in the window and scrolls in a short one; Esc, a click or right-click outside, a scroll, the window losing focus or a resize close it, and the caret and selection go back to the text or field as they were. Shortcuts are plain text, as in every menu. An unavailable item (Cut with nothing selected, No suggestions) shows as unavailable, its shortcut too; in forced colors the focused item is in Highlight and unavailable ones in GrayText. macOS shows the system's menu, in the app's appearance. 1 fixture | `label`, `sections` (from `vm.textMenu`), `request`, `x`, `y`, `open`; events `action` (`id`) and `close`. Tokens `cmp.menuButton.*` |
| **ColorArea** | Planned | The 2-D color picker, with custom themes (WP-8.2) | `value` (binding), `channels` |
| **VirtualList** | Planned | A virtualized scroller for long lists and trees | `items` (binding), `itemHeight` (token), with an item template from the view |

<h2 id="layouts" data-reader-personas="design engineering">Layouts</h2>

| Component | Status | Variants and key props | Pattern | Used by |
| --- | --- | --- | --- | --- |
| **NotificationRegion** | Implemented | Named region for three pills and a queued count; host owns queue, pausing and timers; `cmp.notificationRegion.*` | Region | Canvas notification layer above dialogs |

Layout props accept only token names: `gap`, `padding`, and `inset` take `space.*` relationship roles, `width` takes `layout.*` sizes, and alignment takes enums. Layout props may vary by size class where the contract allows it.

**Scroll-frame anatomy ([SP-13](../spacing-audit.md#scroll-frames-and-focus-clearance-sp-13)):** DialogPanel, Tabs and Sheet keep their functional scrolling wrappers unpadded and edge to edge. Their immediate content layouts own token insets and scrollable end room, at least the focus-ring width plus offset. Dialog forwards the same `contentInset` contract as DialogPanel; `contentInset: false` on any of these surfaces lets immediate child regions own their padding and leaves full-bleed rows or dividers possible. Navigation dialogs delegate the inset to Tabs' navigation and panel content rather than wrapping both in blanket padding. At compact heights, wrapped navigation scrolls independently and preserves a token minimum panel height so a whole picker tile and its ring remain visible. Sheet bands, headers and footers keep independent insets; at short heights the main region scrolls header and body together.

| Component | Status | What it does | Key props |
| --- | --- | --- | --- |
| **Stack** | Implemented | Children in a column | `gap`, `align`, `padding` |
| **Section** | Implemented | Groups by space alone (D-345, [SP-12](../spacing-audit.md#settings-grouping-sp-12)): heading and section-wide context in the heading slot, `stackPair` apart; header to body `stackItem`; body items `stackGroup`; Sections sit `stackSection` apart, or `stackRegion` when they hold labelled fields with hints (Settings → Project). No border, fill or extra inset. | Optional `heading` slot, default item slot, `id`; no spacing overrides |
| **Inline** | Implemented | Children in a row | `gap`, `align`, `justify`, `wrap`, `padding` |
| **ToolbarRow** | Implemented | A row with the toolbar role: one tab stop, arrow keys, Home and End between its items. A new `focusRequest` moves focus into it (<kbd>Alt+F10</kbd>) | `label` (required), `focusRequest` |
| **IconLayout** | Implemented | The app-wide two-column layout for dialogs, alert cards and popover cards ([D-408](../../plan/decisions.md#d-408-dialogs-and-cards-two-columns-icon-first-actions-trailing)). Column 1 holds only the icon or visual; column 2 holds the title and its line (`stackPair`), then `stackGroup` below it the body, details, progress and fields (`stackItem` apart), and the actions below with the largest gap (`cmp.iconLayout.actionsGap`, 24 px), at the trailing edge, secondary first and primary last (D-374). Nothing wraps under the icon; with no icon it is one column with the same trailing actions. No border, fill or inset of its own: the enclosing Surface, PopoverPanel or Dialog owns the one inset, `insetXl` (32 px) for a dialog and `insetLg` (24 px) for a card. A Dialog with its `visual` slot renders through it; `ui:check` enforces the rule. | `icon`, `heading`, default and `actions` slots; no props |
| **Columns** | Implemented | Children side by side in equal columns while each has room (`layout.sheetMin`), one under the other when it doesn't (D-142): two short fields on one row, so a setup step fits the window | `gap` |
| **Grid** | Planned | Children in columns. Columns covers equal columns today, and SiteGrid the product site's tiles | `columns` (1 to 6) or `minItem` (a size token), `gap` |
| **Center** | Implemented | Centers content up to a maximum width | `maxWidth` (for example `layout.measure`), `gutter` |
| **Split** | Planned | Two panes, optionally resizable | `start` and `end` sizes (tokens), `resizable`, `collapseBelow` (a size class) |
| **Spacer** | Planned | Takes the remaining space in a Stack or Inline | None |
| **ProjectScope** | Implemented | A project's accent, colour theme and writing font over a subtree (D-313, D-316): token scopes on the semantic roles, so several project looks or a live preview can sit side by side | `accent` 12 presets or app; `theme` any app theme or app (Follow app); `font` any writing font or app; optional `contentSize` 14–32 for the website preview's local reading size; `part` window (the subtle colour outline), canvas (the whole scoped background without a frame) or plain; never a tinted title bar (D-324). The website preview uses this scope, not a second AppRoot that would change document-wide appearance. |
| **Surface** | Implemented | The only way to get a background, border, radius, or shadow | `variant` canvas, frost, raised, sunken, inverted. `shape` window, sheet, popover, control. `padding` |
| **ScrollArea** | Planned | Scrolling with consistent scrollbars and edge fades | `axis`, `fade` |
| **Layer** | Implemented | Puts its content on a layer (contextual, trigger, panel, dialog, toast, tooltip) at a fixed position, with the right order. Its content may use frost. It can form a landmark, and put the desktop title bar band under its content: the window's top `layout.titleBar` (44 px), the drag region, which its own content (the trigger) never is (DSK-02, D-106) | `layer`, `position` (topBand, topEnd (the window controls, in the 44 px band, D-104, D-106), belowTopBand, fill, center, bottomCenter, bottomStart), `landmark` (none, banner, main, complementary, region) with `label` (main: the first run's card, while no note shows, D-101), `dragBand`; later `scrim`, `trapFocus`, `restoreFocus` |
| **Positioner** | Implemented | Anchors floating content to a range in the note (the selection, a link, or the `/` the slash menu opened at) that the editor surface publishes: centered on it or lined up with its start, never covering it, flipping below near the top band (always below on touch screens), kept 12 px inside the window, following it as it scrolls, and hidden while it's out of view. Its content may use frost. Tokens `cmp.positioner.*` | `anchor` selection, link, or caret, `placement` above or below, `align` center or start, `offset` (space token), `landmark` none or region, `label` |
| **Show** | Planned | Shows children only in some size classes, platforms, or pointer types | `sizeClass`, `platform`, `pointer` |
| **AppRoot** | Implemented | The root of every view. Applies the theme (`data-theme`) and the token modes (platform, reduced motion, reduced transparency, coarse pointer) to the document, and holds the global token stylesheet. With `frame` rounded or square (Windows and Linux) the page is transparent and the window is drawn inside it: 20 px corners, the shadow in a 16 px margin, and the container for fixed layers and every menu, tooltip, and dialog (D-104). The reading settings override their tokens on the root (`lineHeight`, `measure` in characters, `focusDim`; `paragraphSpacing` is a token mode), and `themeColors` lays an edited copy's colors over the theme (color tokens and `#rrggbb` values only, D-108) | `scheme`, `platform`, `frame` (native, rounded, square), `lineHeight`, `measure`, `paragraphSpacing`, `focusDim`, `themeColors` |
| **ReaderPage** | Implemented | A published page (IA-VIEW-PUBLIC, WP-5.1, D-114): a skip link, the reading column as the `main` landmark, and a quiet footer; follows the reader's light or dark preference and reads from 320 px wide. Tokens `cmp.readerPage.*` | `skipLabel`, a `footer` slot |
| **PrintPage** | Implemented | A note laid out for paper (SHR-12, WP-8.12, D-230): hidden on screen; while printing, the only thing on the page, in Paper's colors at the print text size (12 pt), with the print margin and, with `pageNumbers` on (D-231), the page number and count at the foot of every page (the named pages `fn-print` and `fn-print-numbered`, written by the tokens build). Tokens `cmp.printPage.*` | `pageNumbers`, a default slot (the canvas puts NoteContent in it) |

Field and Sheet are layouts too; they're described with the compounds they were first planned as, below. The product site's layouts (SitePage, SiteSection, SiteGrid) are under SitePage there.

Frost appears only through `Surface variant="frost"`, and `Surface` refuses frost unless it's inside a floating `Layer`. That enforces the foundations rule that frost is only for things that float over text ([Foundations → Surfaces](../foundations.md#surfaces-and-elevation)).

<h2 id="block-components" data-reader-personas="design engineering">Block components</h2>

**Code fill (OFB.31, owner, 6 November: "Code blocks should have slightly different bg color."):** editor and published NoteContent already share `code.background`, also used by existing inline code. Its fill now follows the note's own hue: black at 8% in light themes, white at 8% in dark themes; contrast themes use 16% black / 20% white. No border or layout change is added; the contrast guard checks code text on the composited fill.

As built (WP-5.1, D-114), note content renders on published pages through one block component, **NoteContent**, read-only, inside the ReaderPage layout. The editor draws the same blocks as its own node views, with the same rules, so a note looks identical in both places. The per-block components first planned here are parts of NoteContent, not registered contracts. Each block also has a registration in the [block registry](../../architecture/editor-engine.md#block-registry-contract).

| Component | Status | Renders |
| --- | --- | --- |
| **NoteContent** | Implemented | A note's blocks (`blocks`, a view model's note as the Markdown bridge parses it), read-only; optional `focusMode` dims the other reading blocks using the shared focus token. Select a block with the pointer, or focus the document and use Up/Down. Default rendering is unchanged; tokens `cmp.noteContent.*`, aliasing the same semantic tokens as the editor surface |
| **ParagraphBlock** | Composed | Paragraphs, with `dir="auto"`. Drawn inside NoteContent and by the editor |
| **HeadingBlock** | Composed | Note headings 1 to 6, using the `font.content.h*` ratios. Drawn inside NoteContent and by the editor |
| **ListBlock** | Composed | Bulleted, numbered, and task lists, with task checkboxes. Drawn inside NoteContent and by the editor |
| **QuoteBlock** | Composed | Block quotes. Drawn inside NoteContent and by the editor |
| **CodeBlock** | Composed | A note's code, with syntax colors from `code.syntax.*`. Drawn inside NoteContent and by the editor; the registered CodeBlock primitive is a different thing (something to copy, in setup) |
| **TableBlock** | Composed | Loop-style tables. In the editor the table renders through the editor surface's own styles (`cmp.editorSurface.table*`), and its grips and insert lines are the TableControls host component (D-96, [Tables](../components/tables.html)) |
| **DividerBlock** | Composed | Horizontal rules. Drawn inside NoteContent and by the editor |
| **InlineMarks** | Composed | Bold, italic, strikethrough, inline code, links, and find highlights. Drawn inside NoteContent and by the editor |
| **UnknownBlock** | Composed | Unknown component syntax, kept verbatim and shown read-only (EXT-05). Drawn inside NoteContent and by the editor |
| **ImageBlock** | Planned | EXT-03 / IMG-01 to IMG-10: typed src/alt/caption/display/rounded/fitHeight, proportional bounds, reserved loading/error box; same render contract in editor/site/share. Sealed token-owned media primitive plus data-composed figure/menu/edit/caption surfaces; [flows and states](../../experience/images.md). No code/token/schema changes in this spec. |
| **GalleryBlock** | Planned | Later (EXT-04); not part of the inline-image scope |

<h2 id="compound-components" data-reader-personas="design engineering">Compound components</h2>

Compounds compose primitives, layouts, and other compounds. They hold behavior (keyboard handling, focus movement, state machines) but never markup or styles. Only three are built as compounds; most of the entries first planned here became primitives or layouts, or are composed in a view document, and their rows say which.

| Component | Status | Composes | Delivers | Notes |
| --- | --- | --- | --- | --- |
| **Trigger** | Implemented | TriggerButton | IA-CMP-TRIGGER, IA-CMP-SAVESTATE | The save state is a `SignalDot` tone, not a separate badge. |
| **Toolbar** | Implemented | ToolbarRow, IconButton, Divider, MenuButton | IA-CMP-TOOLBAR | Takes `items` (command items) and `more` (menu sections for ⋯) from a view model. Shows at most six and moves the rest into ⋯ by itself (UI-04). Roving focus. |
| **Menu**, **MenuItem**, **MenuSection** | Composed | Layer, Surface, Stack, Text, Icon, Shortcut | IA-CMP-OVERFLOW, IA-CMP-CONTEXTMENU | Items name a `command`. Supports submenus, checkable items, and inline rows such as the font size row. As built, the menu is MenuButton's `CommandMenu`, fed `menuSections`; there's no standalone Menu contract. |
| **ContextMenu** | Composed | Menu, Positioner | IA-CMP-CONTEXTMENU | Opens at the pointer, or at the focused element with <kbd>Shift</kbd>+<kbd>F10</kbd>. As built, the desktop's context menus are native menus from the command registry, and FileTree, BlockHandle, TableControls, and WindowFrame open `CommandMenu` themselves. The right-click menu in text is TextMenu on Windows and Linux, and the system's menu on macOS (D-204). |
| **Popover** | Composed | Layer, Positioner, Surface, Stack, Heading | IA-VIEW-SHARE, IA-CMP-LINK | A titled, anchored panel. As built, the PopoverPanel primitive placed in the view document. |
| **HoverCard** | Composed | Popover | IA-CMP-LINK | Opens on hover or focus after a delay, never on its own. The link hover card is composed in the canvas view document (D-91). |
| **Dialog** | Implemented | DialogPanel, Heading, IconButton (close), Inline | IA-VIEW-SETTINGS, IA-VIEW-SHORTCUTS | `title` and `closeLabel` are required. `size` s, l, or xl. A `toolbar` slot holds controls that stay put above the scrolling body. Full-screen in the compact size class. |
| **SecureKeyField** | Implemented | TextField (password), Button | IA-VIEW-SETTINGS (AI) | `label` and `saveLabel`. The key stays in the field until Save, goes out once in the `save` event and the field clears; it's never bound to a view model. |
| **ConfirmDialog** | Composed | Dialog | IA-CMP-DIALOG | Takes the object's name and a verb. The confirm button names the action (Foundations → Words). Composed in the canvas view document from Dialog and Buttons (`vm.confirm`). |
| **Sheet** | Implemented as a layout | Its own frosted surface (D-94) | IA-VIEW-FILES, IA-VIEW-THEME, IA-VIEW-HISTORY | `label`, `side` start or end, `width` files, theme, or find (a `layout.sheet*` token; find is Find in all notes', D-110), `keyScope` (`files`, `findAll`); slots `header`, the body (which scrolls), and `footer` (Files' Recently deleted, D-102); event `close` (<kbd>Esc</kbd>, or a click on the note). A complementary landmark, not modal. Tokens `cmp.sheet.*`. |
| **CommandPalette** | Composed | Layer, Surface, SearchField, ResultList, Inline, Shortcut | IA-VIEW-SPOTLIGHT | Modes and prefixes come from a view model. As built (WP-4.2, D-109): Spotlight is composed in the canvas view from a frosted `DialogPanel` (size m, placement top), a `SearchField` with its mode chip, a `ResultList`, and caption `Text` in the footer, like Move to… (D-94). |
| **ResultList** | Implemented as a primitive | VirtualList, Inline, Icon, Text, Badge, Shortcut | Spotlight, Move to, slash menu, Find in all notes | List box pattern, with groups and per-item actions. Built as a primitive (WP-1.4): its owner keeps focus and points at the active item, and the list is also a tab stop that takes the arrow keys, Home, End, and Enter itself (WP-1.3). `width` fill or menu (the slash menu's 320 px); `height` content (up to a popover's height) or fill (what a side sheet gives it, D-110). One API for Spotlight (D-109) and Find in all notes (D-110), unified when they merged: an item with `header` heads a group of the items after it, up to the next header (a `role="group"` named by the header's label and its muted `description`: Spotlight's Top hit, Notes, Commands…; a note with its path, visibility, and count), and the arrow keys pass over headers; `highlights` and `descriptionHighlights` mark where the query matched, in bold on the find highlight (`cmp.resultList.match`, its text `matchText`, `matchWeight`, `matchRadius`); a `state` at the end of the row ("On", "16 px", a match's note) is read with it. Group tokens: `groupGap`, `header`, `headerWeight`, `headerPaddingBlock`; the state's color `state`. |
| **ResultItem** | Composed | Inline, Icon, Text, Shortcut | Spotlight, Move to, slash menu, Find in all notes | Each of ResultList's `items`, drawn by ResultList. |
| **FindAllSheet** | Composed | Sheet (`side` end, `width` find, `keyScope` findAll), Heading, IconButton, SearchField (`keyScope` findAllField, driving the list), Text, ResultList (`height` fill) | IA-VIEW-CANVAS | Find in all notes (FND-04). Composed in the canvas view document from catalog parts, like the find bar (D-76, D-110). The summary is a live region. |
| **FileTree** | Implemented as a primitive | Draws its rows (D-94): Icon, Spinner, and its own name field | IA-VIEW-FILES | Tree pattern on a flat list of rows with `aria-level` and `aria-multiselectable`, with type-ahead, multiple selection, drag and drop, and inline naming. `items` (tree items from a view model), `focusId`, `focusRequest`, `editValue` (bindable), `editLabel`, `editError`; events `select`, `expand`, `action`, `drop`, `editChange`, `editBlur`. Its keys are commands scoped to `filesTree` and `filesEdit`. Tokens `cmp.fileTree.*`; its code loads when first shown. Paging through VirtualList comes with long trees. |
| **OpenedFiles** | Implemented as a primitive | Icon, MenuButton, Tooltip | IA-CMP-OPENEDFILES (IA-VIEW-FILES) | Wired in Files above Pinned (D-410, FIL-20, WP-P.24): the open notes as bordered tab buttons, each a file icon, the name (ellipsis) and a close × on hover or keyboard focus; one click activates; the header's ⋯ holds Close all; renders nothing with no items. A labelled list of buttons, the active one `aria-current="page"`. `label`, `items` (tree items), `menu`, `menuLabel`, `closeLabel`; events `activate`, `close`, `menuAction`. Tokens `cmp.openedFiles.*`. |
| **TabSwitcher** | Implemented as a primitive | Icon, IconButton | IA-CMP-OPENEDFILES (IA-VIEW-CANVAS) | The opened-files rail (owner, 29 November; D-439): the document minimap's rail mirrored on the left edge, one mark per opened file; hover opens a frosted card of the Opened files rows in panel order (no new row variant), Ctrl+Tab the same card in the same order with the next file highlighted, Ctrl+Shift+Tab the previous (Tab and Shift+Tab move while Ctrl is held, releasing Ctrl opens, Esc cancels); its title row reads *Opened files* with the pin, which docks Files, at its end; each row has the Opened files tab's × on hover and on the highlighted row, and its right-click opens the file's Files menu then Close tab. Hidden with fewer than two files, while Files is docked, or without room. The rail is a button (`aria-expanded`), the list a listbox with `aria-activedescendant`. `label`, `items`, `activeId`, `keyboard`, `rail`, `railShown`, `pinLabel`, `closeLabel`, `tabMenu`, `tabMenuLabel`, `tabMenuFor`, `closeTabLabel`; events `choose`, `open`, `activeChange`, `dismiss`, `pin`, `close`, `tabMenu`, `tabMenuAction`. Tokens `cmp.tabSwitcher.*`. |
| **Tabs** | Implemented as a primitive | Inline, Text, Stack | Theme manager, Settings' categories | Tabs pattern. `label`, `items`, `value` bindable; `orientation` vertical puts the list on the inline start, `cmp.tabs.listWidth` wide, with the up and down arrows (Settings, D-103); `autoFocus` focuses the selected tab when the tabs appear (Settings opens on its category). |
| **NavList** | Planned | Stack, Icon, Text | Settings categories | Navigation list with the current item marked. Settings' categories use vertical Tabs today (D-103). |
| **Field** | Implemented as a layout | Stack, Text | Every form | Label, control, description, and error in one consistent arrangement; the group is named by the label. |
| **SettingsRow** | Planned | Inline, Stack, Text, and one control | IA-VIEW-SETTINGS | The label and description on the left, the control on the right, stacked in the compact size class. |
| **Toast** | Implemented as a primitive | Layer, Surface, Inline, Text, Button | IA-CMP-TOAST | `message` (required), `tone` info or error, `actionLabel`, `dismissLabel` (required), `focusRequest`; events `action`, `dismiss`, `pausedChange`. A live region (errors as alerts). One toast at a time, with an optional action and Undo; pauses while hovered or focused, and <kbd>Esc</kbd> dismisses it. Optical insets: the text starts 12 px in, and the block and end padding (`cmp.toast.paddingBlock`, `paddingInlineEnd`, 4 px) allow for the close button's own inset and glyph bearing, so the text and the × glyph sit about 14 to 15 px from every edge and the focus ring stays inside the border. |
| **ToastRegion** | Composed | Layer | IA-CMP-TOAST | The place toasts appear: a Layer on the toast layer in the view document. |
| **Banner** | Planned | Surface, Inline, Icon, Text, Button | Note history, sync problems | Inline, persistent until resolved. |
| **EmptyState** | Composed | Center, Stack, Icon, Text, Button | Files, Spotlight, Sharing | One sentence and at most one action. As built, views show a muted Text where a list is empty. |
| **FindBar** | Composed | Surface (`keyScope` findBar), Stack, Inline, SearchField (`keyScope` findField and replaceField), IconButton, Button, Text | IA-CMP-FINDBAR | Composed in the canvas view document rather than as a compound (D-76). Match count and notices are live regions. |
| **FormattingToolbar** | Composed | Positioner, Surface (`keyScope` formatToolbar), ToolbarRow, MenuButton (text), IconButton, Button, Divider | IA-CMP-FORMAT | Composed in the canvas view document rather than as a compound (D-91). Follows the selection. Its items are commands, and `vm.format` says which show. |
| **LinkEditor** | Composed | Positioner, Surface (`keyScope` linkEditor), Stack, Inline, TextField, Button, Text | IA-CMP-LINK | Composed in the canvas view document (D-91). Opens with <kbd>Mod</kbd>+<kbd>K</kbd> or the toolbar's Link. |
| **SlashMenu** | Composed | Positioner (`anchor` caret, `align` start, region "Block menu"), Surface, ResultList (`width` menu), Text | IA-CMP-SLASH | Composed in the canvas view document, like the formatting toolbar (D-91, D-93). Items come from the block registry through `vm.slash`; the editor surface reports the `/query` with its `slash` event and drives the list while focus stays in the note. |
| **BlockHandle** | Implemented as a host | Positioner, IconButton, Menu | IA-CMP-HANDLE | Drag handle and block menu. Built as a host component that draws its grip itself, like TableControls (see [Host components](#host-components), D-160), with the menu MenuButton opens (`CommandMenu`). |
| **TableControls** | Implemented as a host | Positioner, IconButton, Menu | IA-CMP-TABLE | Row and column grips, insert lines, and the cell menu. Built as a host component that draws them itself (see [Host components](#host-components), D-96), with the menus MenuButton opens (`CommandMenu`). |
| **MovePicker** | Composed | Dialog, SearchField, ResultList | IA-CMP-MOVE | Folder picker. Composed in the canvas view document from these parts, like the find bar (D-76, D-91, D-94). |
| **ConflictResolver** | Composed | Dialog, Split, DiffView, Button | IA-CMP-CONFLICT | Side-by-side choice with a merged preview. As built (D-102): composed in the canvas view from an xl Dialog, Inline, Buttons, and two VersionPane primitives, without a merged preview. |
| **DiffView** | Planned | Stack, block components (read-only), Badge | IA-VIEW-HISTORY, IA-CMP-CONFLICT | Highlights changed blocks with `color.findMatch` style tokens. For the resolver, the **VersionPane** primitive (D-102) does this for one version; note history (IA-VIEW-HISTORY) still needs DiffView with block components. |
| **TitleBar** | Composed | Inline, IconButton, Show, WindowFrame | IA-CMP-TITLEBAR | Platform variants. Hidden on macOS, which draws its own. As built (D-104): the canvas view places the band, the WindowFrame host, and the WindowControls primitive directly; there's no TitleBar compound. |
| **SnapLayoutPicker** | Composed | Popover, Grid, Button | IA-CMP-TITLEBAR | Windows snap layouts, for the app-built window. As built, drawn inside the WindowControls primitive (D-104). |
| **StepFlow**, **StepCard** | Composed | Center, Surface, Stack, ProgressBar, Inline, Button | IA-VIEW-FRE | Setup steps with Back and Continue. As built, composed in the canvas view document, with StepMark, StepDots, ItemCard, and StatusRow (D-126, D-142). |
| **ThemeCard** | Composed | Grid, Surface, Swatch, Text | IA-VIEW-THEME | Each tile of ThemeGallery, drawn by it. |
| **ThemeGallery** | Implemented as a primitive | Grid, Surface, Swatch, Text | IA-VIEW-THEME | Live preview on focus, revert on <kbd>Esc</kbd>. As built (D-108): `label`, `items` (`themeTiles`), `value` (the theme showing), `previewing`, `focusRequest`; events `preview`, `choose`, `revert`. A list box whose selection follows keyboard focus; each tile's sample is drawn in its own theme's colors (`data-theme-sample`, `cmp.themeGallery.sample*`). |
| **ColorEditor** | Composed | Stack, ColorArea, Slider, TextField, Swatch | IA-VIEW-THEME | Shows the contrast guard result. As built (D-108), composed in the theme view from ColorField rows and Fix buttons, the result in words; the ColorArea picker comes with custom themes (WP-8.2). |
| **ShareRow** | Planned (WP-P.9) | ItemCard, Badge (state with text), Button, MenuButton | IA-VIEW-SHARE (Shared before), Settings → Sharing | One share: opening methods, expiry, state badge with text; Copy link, Copy access code, Change…, Withdraw. No recipient name (D-285, D-307); no one-sided border. AudienceRow and AudienceList are retired with named audiences. |
| **ShortcutList** | Planned | Stack, SearchField, Text, Shortcut | IA-VIEW-SHORTCUTS | Search by name or by pressing the keys. |
| **CopyField** | Planned | Inline, TextField (read-only), IconButton | Sharing, Settings → Agents | Copies and announces "Copied". For setup, the CodeBlock primitive has its own Copy. |
| **KeyValueList** | Planned | Stack, Inline, Text | Settings → About, diagnostics | Read-only facts. |
| **ReaderPage** | Implemented as a layout | Center, Stack, NoteContent | IA-VIEW-PUBLIC | The published note, rendered to static HTML. See [Layouts](#layouts). |
| **PasscodeGate** | Composed | TextField, Button | IA-VIEW-PUBLIC | The share reader's passcode entry. As built, composed in the share reader's view document from a password TextField, a Button, and Text, inside ReaderPage (WP-5.4). |
| **SitePage**, **SiteSection**, **SiteGrid** | Implemented as a layout | Stack, Inline, Text, Icon, NoteContent | IA-VIEW-SITE | The product site's pages (WP-10.1): a skip link, the site's navigation and a footer around the content; sections with stable anchors, some on a raised band; a grid of tiles for the visual-first landing page (D-174). Rendered to static HTML with no script (HLP-08). |
| **SiteBadge** | Implemented as a primitive | A link around a picture | IA-VIEW-SITE | Microsoft's *Download from the Microsoft Store* badge, its own artwork unchanged and served from the site, the dark one on a light page and the light one on a dark page, as a link to the Store page (D-445) |
| **SiteLink**, **SiteText**, **SiteFigure**, **SiteThemeShowcase** | Implemented as a primitive | Plain anchors, text, images, and radio buttons | IA-VIEW-SITE | Plain links, the brand, navigation with the current page marked, and two call-to-action looks; the display type; the app's window as a screenshot with its size and a shadow (or a glow, dark on dark); every theme's screenshot chosen by swatches and a *Light / Dark* switch by radio buttons (D-169, D-174, D-176). |

<h2 data-reader-personas="product design engineering">Design decisions</h2>

| ID | Decision | Serves | Rationale | Alternatives rejected |
| --- | --- | --- | --- | --- |
| DD-CMP-01 | Behavior for every interactive primitive comes from one accessible behavior library (React Aria Components, D-58). | UC-KEY-02, UC-THEME-09 | Keyboard, focus, and screen-reader behavior is the hardest part to get right and the easiest to get inconsistent. One audited source covers it. | Writing each widget's behavior by hand. |
| DD-CMP-02 | `Surface` is the only way to get a background, border, radius, or shadow, and frost only works inside a floating `Layer`. | UC-CANVAS-02 | The foundations' surface and elevation rules become impossible to break rather than easy to forget. | Background and border props on every layout. |
| DD-CMP-03 | Text props take message keys or bindings, never literal strings. | UC-AGENT-06 | Every word can be translated (I18N-01), reviewed in one place, and checked by agents against the strings file. | Inline English in views. |
| DD-CMP-04 | Block rendering is shared by the editor and the publisher. | UC-READ-01 | A reader sees the note exactly as the writer did. | A separate stylesheet for published pages. |
| DD-CMP-05 | The implemented inventory (names, tiers, states, fixture counts) is generated from the registered contracts, and each guidance row says whether it's implemented, composed, or planned; `pnpm check` fails when they disagree (D-200). | UC-AGENT-06 | Authors and agents choose from what exists, and a hand-written list can't silently drift from the code (audit DS-A07). | A hand-maintained list; generating the whole page and losing the human guidance. |
