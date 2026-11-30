/**
 * The showcase dataset (D-441): the one source of invented content every screenshot reads, for the Store
 * (store-catalog), the product site (site-catalog), Help articles and the review catalogues (showcase-catalog),
 * and the journeys that want a lived-in workspace. Documented in documentations/architecture/showcase-data.md.
 *
 * Everything here is invented: no real person, account, token, repository or address, and nothing leaves the
 * computer (the GitHub, the model and the sites are local fakes). It's deterministic: fixed names, dates and
 * pictures, so a capture and a test read the same every run. It's kept free of Playwright so
 * apps/desktop/test/showcase.test.ts can guard it.
 *
 * Every published note sits in a project with a public root (its public `notes/`), never under Private (main,
 * 27 November 19:13): only a private-only project shows a published globe under Private, so no fixture makes one.
 */
import { createServer } from "node:http";
import { join } from "node:path";
import { deflateSync } from "node:zlib";

/** The showcase's clock: the day every dated thing in it is written against. */
export const SHOWCASE_DATE = "2026-10-14T09:30:00+05:30";

/** The person the showcase belongs to: a fake GitHub account, nobody's real one. */
export const SHOWCASE_ACCOUNT = { login: "maya-chen", id: 4207, name: "Maya Chen" } as const;
/** The fake GitHub account the shared project is kept under. */
export const SCENE_ACCOUNT = SHOWCASE_ACCOUNT.login;

/** The note shared with a link (a private note), and the one published on the project's site (a public note). */
export const SHARED = "Lisbon trip";
export const PUBLISHED = "On writing slowly";

/** The rich note: every block the editor shows, a picture with its caption, and links to other notes. */
export const RICH = "Reading room";
/** Its picture: a floor plan drawn here (`floorPlan()`), written beside the note. */
export const RICH_PICTURE = "Projects/reading-room-plan.png";

const READING_ROOM = [
  "# Reading room",
  "",
  "Turning the spare room at the back into a **reading room**: one good chair, one lamp, and shelves for the books that live in boxes. Budget and dates are *rough*; the plan below is the one I keep coming back to.",
  "",
  `![Floor plan of the reading room, with the window, the chair and the shelves](reading-room-plan.png "The back room, about 3 by 4 metres, with the window on the east wall.")`,
  "",
  "## Plan",
  "",
  "1. Empty the room and patch the wall behind the door",
  "2. Paint: warm white on the walls, the ceiling left as it is",
  "3. Build the shelves, the same oak as the [kitchen shelves](Kitchen%20shelves.md)",
  "4. Move the chair in last, by the window",
  "",
  "## To do",
  "",
  "- [x] Measure the alcove",
  "- [x] Choose the paint",
  "- [ ] Order the oak boards",
  "- [ ] Find a lamp with a warm bulb",
  "",
  "## Costs",
  "",
  "| Item | Where | Cost |",
  "| --- | --- | ---: |",
  "| Oak boards | Timber yard | 180 |",
  "| Paint, two tins | Hardware shop | 46 |",
  "| Reading lamp | Second-hand market | 25 |",
  "",
  "> A room for reading needs only three things: light from the left, a chair you forget about, and a door that closes.",
  "",
  "## Shelf sizes",
  "",
  "```text",
  "alcove     112 cm wide, 240 cm high",
  "shelves    5 at 30 cm apart, 24 cm deep",
  "brackets   hidden, 2 per shelf",
  "```",
  "",
  "First books to unpack: everything on the [reading list](../Reading%20list.md), then the garden books for the [spring planting](../Garden/Spring%20planting.md).",
  "",
].join("\n");

/** The demo workspace: real writing, nobody's own notes, nothing private. */
export const DEMO_NOTES: Record<string, string> = {
  "On writing slowly.md": [
    "# On writing slowly",
    "",
    "Most of what I write well, I write slowly. Not because the words are hard to find, but because the room around them is loud.",
    "",
    "## The page in front of you",
    "",
    "A good first draft asks for one thing: the next sentence. Everything else can wait. The outline, the title, the doubts about the second paragraph all belong to tomorrow.",
    "",
    "So I keep the screen quiet. One note, one line at a time, and the rest of the page fades back until I'm ready to read it again.",
    "",
    "> Write as if no one will read it, then read it as if someone will.",
    "",
    "## What helps",
    "",
    "- A fixed time, the same each morning",
    "- No tabs, no inbox, no notifications",
    "- Stopping mid-sentence, so tomorrow starts easily",
    "",
    "## Revising",
    "",
    "Revision is where the slowness pays off. When the draft has had a night to settle, the weak sentences stand out on their own, and cutting them feels less like loss and more like tidying a desk.",
    "",
  ].join("\n"),
  "Reading list.md": "# Reading list\n\n- [x] Bird by Bird\n- [ ] The Elements of Style\n- [ ] Draft No. 4\n",
  "Garden/Spring planting.md": "# Spring planting\n\nTomatoes go in after the last frost. Basil beside them.\n\n| Bed | Plant | When |\n| --- | --- | --- |\n| North | Peas | March |\n| South | Tomatoes | May |\n",
  "Garden/Garden log.md": [
    "# Garden log",
    "",
    "## 12 April",
    "",
    "The first seedlings are up on the windowsill: peas in the long tray, tomatoes in the small pots.",
    "",
    `![Rows of green seedlings in a seed tray on a windowsill](seedlings.png "Day nine: the peas are ahead, as always.")`,
    "",
    "## 20 April",
    "",
    "Hardened the tomatoes off for an hour by the back door. Watered the peas, which are already leaning on their sticks.",
    "",
    "See the plan in [Spring planting](Spring%20planting.md).",
    "",
  ].join("\n"),
  "Garden/Compost notes.md": "# Compost notes\n\nGreens and browns, roughly one to two.\n",
  "Journal/Tuesday.md": "# Tuesday\n\nA long walk by the river before work. The first cold morning.\n",
  "Journal/Friday.md": "# Friday\n\nFinished the essay draft. Read it aloud once; cut the second paragraph.\n",
  "Journal/Sunday.md": "# Sunday\n\nRain all day. Sorted the boxes of books for the [reading room](../Projects/Reading%20room.md) and found the letters from the summer by the sea.\n",
  "Projects/Kitchen shelves.md": "# Kitchen shelves\n\nOak, oiled, three shelves above the counter.\n",
  [`Projects/${RICH}.md`]: READING_ROOM,
  "Recipes/Lentil soup.md": "# Lentil soup\n\nOnion, carrot, cumin, red lentils, lemon at the end.\n",
  "Recipes/Flatbread.md": "# Flatbread\n\n1. 250 g flour, a pinch of salt, 160 ml warm water\n2. Knead for five minutes, rest for twenty\n3. Roll thin and cook in a dry pan, a minute a side\n",
};

/** Pictures the demo notes show, by path beside them: made here, so nobody's photo is in a screenshot. */
export const DEMO_PICTURES: Record<string, () => Buffer> = { [RICH_PICTURE]: floorPlan, "Garden/seedlings.png": seedlings };

/** The shared project's name (its pill), colour (its outline and every accent, D-435) and logo. */
export const SCENE_PROJECT = { name: "Notebook", accent: "green", logo: "book" } as const;

const LISBON = "# Lisbon trip\n\nThree days in October. Tram 28 early, before the crowds; the miradouros at dusk.\n\n- Belém on the first morning\n- Fado in Alfama, Friday\n";

/**
 * The shared project as a Private + Public project: `public` are the files under its public `notes/` (each one on
 * its site, so each carries the globe), `private` the files under `private/notes/` (the shared note among them).
 */
export const SCENE_NOTES: { public: Record<string, string>; private: Record<string, string> } = {
  public: { [`${PUBLISHED}.md`]: DEMO_NOTES[`${PUBLISHED}.md`]! },
  private: {
    ...Object.fromEntries(Object.entries(DEMO_NOTES).filter(([path]) => path !== `${PUBLISHED}.md`)),
    [`${SHARED}.md`]: LISBON,
  },
};

/** The shared project's site, where its public notes are and its shares open. */
export const SCENE_SITE = `https://${SCENE_ACCOUNT}.github.io/notebook/`;

/**
 * Notes the shared project deleted, for Recently deleted: committed, then deleted in a later commit, the way the
 * app keeps them (a commit that adds a note, then one that deletes it).
 */
export const DELETED_NOTES: Record<string, string> = {
  "Old drafts/Opening paragraph.md": "# Opening paragraph\n\nThe first version, before the essay found its question.\n",
  "Shopping.md": "# Shopping\n\n- Lemons\n- Red lentils\n- Sandpaper, fine\n",
};

/** A note with a picture, for the Store's pictures and publishing scenes; its picture is `HILLS` (generated). */
export const FIRST_LIGHT = [
  "# First light",
  "",
  "Up before the house woke, and out along the ridge path on a clear morning, while the valley was still blue.",
  "",
  "![Rolling hills under a pale morning sun](first-light.jpg \"The ridge path, a few minutes after sunrise.\")",
  "",
  "The pines on the far slope caught the light first. By the time I turned back, the mist had lifted off the lower fields.",
  "",
].join("\n");
/** A calm illustration (generated, nobody's photo) for the pictures and publishing scenes. */
export const HILLS = join(import.meta.dirname, "store-hills.jpg");

/**
 * Note history: the essay draft's earlier versions, oldest first, each committed `daysAgo` before the run at 09:30,
 * before the note as it is now (`Journal/Friday.md` in DEMO_NOTES), so Note history lists six versions.
 */
export const HISTORY_NOTE = "Journal/Friday.md";
export const NOTE_VERSIONS: readonly { daysAgo: number; text: string }[] = [
  { daysAgo: 12, text: "# Friday\n\nStarted the essay.\n" },
  { daysAgo: 9, text: "# Friday\n\nStarted the essay. Three pages, mostly notes.\n" },
  { daysAgo: 6, text: "# Friday\n\nThe essay draft is nearly there. The second paragraph still drags.\n" },
  { daysAgo: 4, text: "# Friday\n\nFinished the essay draft. The second paragraph still drags.\n" },
  { daysAgo: 2, text: "# Friday\n\nFinished the essay draft. Read it aloud twice.\n" },
];

export type ShowcaseProject = { name: string; accent: string; logo: string; notes: Record<string, string>; github?: string };

/**
 * The other projects on this computer, for Open's Projects cards: each its own colour and logo, two kept on GitHub
 * (`github` is owner/name on the fake). The Store shows the first two (its window is smaller).
 */
export const OTHER_PROJECTS: readonly ShowcaseProject[] = [
  {
    name: "Essays", accent: "indigo", logo: "pen",
    notes: {
      "On beginnings.md": "# On beginnings\n\nEvery essay starts as a question.\n",
      "On endings.md": "# On endings\n\nStop one paragraph before you think you should.\n",
    },
  },
  {
    name: "Book draft", accent: "amber", logo: "star", github: `${SHOWCASE_ACCOUNT.login}/book-draft`,
    notes: {
      "Chapter one.md": "# Chapter one\n\nThe harbour was quiet that winter.\n",
      "Characters.md": "# Characters\n\n- Ines, the ferry pilot\n- Tomas, her brother, who keeps the lighthouse\n",
    },
  },
  {
    name: "Garden club", accent: "teal", logo: "leaf", github: "garden-club/notes",
    notes: { "Seed swap.md": "# Seed swap\n\nSaturday at ten, by the greenhouse.\n" },
  },
];

/** The cascade, back to front: one note in four themes and fonts (D-223); the front one is light. */
export const CASCADE = [
  { appearance: "dark", darkTheme: "dusk", contentFont: "mono" },
  { appearance: "light", lightTheme: "sepia", contentFont: "hyperlegible" },
  { appearance: "dark", darkTheme: "harbor-dark", contentFont: "sans" },
  { appearance: "light", lightTheme: "paper", contentFont: "serif" },
] as const;

/**
 * AI rewrite (D-437): the paragraph of On writing slowly that's selected, the prompt, and the answer the local
 * fake model streams, chunk by chunk, holding before chunk `hold` until released.
 */
export const AI_REWRITE = {
  provider: "ollama", name: "Ollama", model: "llama3.2",
  paragraph: "So I keep the screen quiet. One note, one line at a time, and the rest of the page fades back until I'm ready to read it again.",
  prompt: "Make it warmer, and a little shorter",
  hold: 5,
  answer: ["So I keep ", "the room quiet: ", "one note, ", "one gentle line at a time, ", "while the rest of the page ", "rests until I'm ready for it."],
} as const;

/** A model on this computer that speaks Ollama's API, streaming AI_REWRITE's answer; nothing leaves the machine. */
export async function fakeRewriteModel() {
  let release = () => {};
  const held = new Promise<void>((r) => { release = r; });
  const { model, answer, hold } = AI_REWRITE;
  const server = createServer((req, res) => {
    if (req.url === "/api/tags") { res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify({ models: [{ name: model }] })); return; }
    if (req.url !== "/api/chat") { res.writeHead(404).end(); return; }
    req.resume();
    req.on("end", async () => {
      res.writeHead(200, { "content-type": "application/x-ndjson" });
      for (const [i, content] of answer.entries()) {
        if (i === hold) await held;
        res.write(`${JSON.stringify({ model, message: { role: "assistant", content }, done: false })}\n`);
        await new Promise((r) => setTimeout(r, 30));
      }
      res.end(`${JSON.stringify({ model, message: { role: "assistant", content: "" }, done: true })}\n`);
    });
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  return {
    release,
    endpoint: `http://127.0.0.1:${(server.address() as { port: number }).port}`,
    close: () => new Promise<void>((resolve) => { release(); server.closeAllConnections(); server.close(() => resolve()); }),
  };
}

/** The AI settings file (DATA_FILES.ai) that points the writer at the fake model. */
export const aiSettings = (endpoint: string) => ({
  version: 2, writer: "local",
  connections: [{ id: "local", provider: AI_REWRITE.provider, name: AI_REWRITE.name, endpoint, model: AI_REWRITE.model }],
});

/**
 * The problems Help shows, each with the message the app says (a key in packages/views/messages/en.json) and how
 * the showcase reaches it. `scene` names the showcase-catalog capture when one exists; the rest are reached by the
 * journey named in `how`, and come to the catalogue as Help needs them.
 */
export const PROBLEMS = [
  { id: "sync-offline", message: "sync.problem.offline", icon: "save.state.offline", how: "the shared project's remote moved away, then Sync now (m3-git.spec.ts)", scene: "problem-offline" },
  { id: "sync-conflict", message: "sync.problem.conflict", how: "another computer pushes a different edit first (m3-conflicts.spec.ts)" },
  { id: "sync-auth", message: "sync.problem.auth", how: "the fake GitHub refuses the token" },
  { id: "sync-locked", message: "sync.problem.locked", how: "an index.lock left in the project" },
  { id: "sync-identity", message: "sync.problem.identity", how: "Git without user.name and user.email" },
  { id: "save-failed", message: "toast.saveFailed", how: "the note's file made read-only" },
  { id: "setup-offline", message: "setup.problem.offline", how: "the fake GitHub's routes dropped (fre-fakes network().down)" },
  { id: "sign-in-expired", message: "firstRun.signIn.problem.expired", how: "the device code times out (fre-catalog)" },
  { id: "git-missing", message: "firstRun.git.missing", how: "Git not found on PATH (fre-catalog)" },
  { id: "share-expired", message: "share.manage.state.expired", how: "a share whose expiry has passed" },
  { id: "unlock-offline", message: "unlock.error.offline", how: "the reader page with its site unreachable" },
] as const;

/** A PNG of `width` × `height` from `pixel(x, y)` → [r, g, b], as a Buffer. */
export function png(width: number, height: number, pixel: (x: number, y: number) => readonly [number, number, number]): Buffer {
  const raw = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 3 + 1)] = 0;
    for (let x = 0; x < width; x++) raw.set(pixel(x, y), y * (width * 3 + 1) + 1 + x * 3);
  }
  const crcTable = Array.from({ length: 256 }, (_, k) => {
    let c = k;
    for (let i = 0; i < 8; i++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (buf: Buffer) => {
    let c = 0xffffffff;
    for (const byte of buf) c = crcTable[(c ^ byte) & 0xff]! ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type: string, data: Buffer) => {
    const len = Buffer.alloc(4), sum = Buffer.alloc(4), td = Buffer.concat([Buffer.from(type, "ascii"), data]);
    len.writeUInt32BE(data.length);
    sum.writeUInt32BE(crc(td));
    return Buffer.concat([len, td, sum]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}

/** A 128 px picture for the profile card: a head and shoulders on a warm gradient, as a PNG data URL. */
export function picture(): string {
  const n = 128;
  const buf = png(n, n, (x, y) => {
    const head = (x - 64) ** 2 + (y - 50) ** 2 < 22 ** 2;
    const body = (x - 64) ** 2 / 44 ** 2 + (y - 128) ** 2 / 46 ** 2 < 1;
    const t = (x + y) / (2 * n);
    return head ? [246, 214, 190] : body ? [52, 84, 128] : [Math.round(232 - 60 * t), Math.round(150 - 40 * t), Math.round(96 + 40 * t)];
  });
  return `data:image/png;base64,${buf.toString("base64")}`;
}

/** The reading room's floor plan: walls, the east window, the shelves along the alcove and the chair by the window. */
export function floorPlan(): Buffer {
  const W = 720, H = 420;
  const inside = (x: number, y: number, x0: number, y0: number, x1: number, y1: number) => x >= x0 && x < x1 && y >= y0 && y < y1;
  return png(W, H, (x, y) => {
    const grid = x % 24 === 0 || y % 24 === 0;
    const wall = inside(x, y, 60, 50, 660, 370) && !inside(x, y, 72, 62, 648, 358);
    const window = inside(x, y, 648, 140, 660, 280);
    const door = inside(x, y, 60, 280, 72, 350);
    const shelves = inside(x, y, 96, 62, 400, 92) && (x - 96) % 60 < 56;
    const chair = (x - 560) ** 2 + (y - 210) ** 2 < 42 ** 2;
    const lamp = (x - 600) ** 2 + (y - 300) ** 2 < 14 ** 2;
    const rug = inside(x, y, 430, 150, 620, 300);
    if (window) return [120, 176, 214];
    if (door) return [244, 238, 226];
    if (wall) return [74, 70, 66];
    if (lamp) return [240, 196, 96];
    if (chair) return [176, 104, 72];
    if (shelves) return [168, 128, 84];
    if (rug) return [214, 196, 170];
    return grid ? [232, 226, 214] : [244, 238, 226];
  });
}

/** Seedlings in a tray on a windowsill: soil, rows of green shoots, the window's light behind. */
export function seedlings(): Buffer {
  const W = 640, H = 400;
  return png(W, H, (x, y) => {
    if (y < 150) return [Math.round(206 + y / 6), Math.round(224 + y / 12), 236];
    if (y < 168) return [226, 220, 208];
    if (y > 330) return [120, 92, 70];
    const col = (x - 40) % 70, row = Math.floor((x - 40) / 70);
    const stem = x > 40 && x < 600 && col > 30 && col < 36 && y > 230 + (row % 3) * 10 && y < 300;
    const leaf = x > 40 && x < 600 && (((col - 22) ** 2) / 196 + ((y - 228 - (row % 3) * 10) ** 2) / 49 < 1 || ((col - 46) ** 2) / 196 + ((y - 224 - (row % 3) * 10) ** 2) / 49 < 1);
    if (stem || leaf) return leaf ? [92, 156, 76] : [118, 170, 92];
    return y > 290 ? [88, 64, 48] : [244, 238, 226];
  });
}
