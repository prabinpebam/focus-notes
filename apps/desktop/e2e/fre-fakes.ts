/**
 * Fakes the setup journeys share beyond github-world.ts: holding or dropping the fake GitHub's
 * requests by route, for the states in between, and the account's picture (fre-catalog, store-catalog).
 */
import type { World } from "./github-world.ts";

/** Holds or drops requests to the fake GitHub by route ("POST /repos/ada/notes-private/keys"), for states in between. */
export function network(w: World) {
  const holds = new Map<string, { gate: Promise<void>; open: () => void; hit: () => void; reached: Promise<void> }>();
  const down = new Set<string>();
  const fetch = w.gh.fetch;
  (w.gh as unknown as { fetch: typeof fetch }).fetch = async (input, init) => {
    const route = `${init?.method ?? "GET"} ${new URL(input).pathname}`;
    const h = holds.get(route);
    if (h) {
      h.hit();
      await h.gate;
    }
    if (down.has(route)) throw new TypeError("fetch failed");
    return fetch(input, init);
  };
  return {
    down,
    /** Holds every call to `route` until the returned function is called; `reached` resolves once one arrives. */
    hold(route: string) {
      let open!: () => void, hit!: () => void;
      const gate = new Promise<void>((r) => (open = r));
      const reached = new Promise<void>((r) => (hit = r));
      holds.set(route, { gate, open, hit, reached });
      return { reached, release: () => (holds.delete(route), open()) };
    },
  };
}

/** The account's picture, from the showcase dataset (D-441). */
export { picture } from "./showcase.ts";
