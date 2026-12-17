// The Web Lock that the tab holds while a turn runs
// (https://github.com/BristolMyersSquibb/blockr/wiki/Rewrite-1.4#proposal).
// Chrome freezes a background tab unless it holds a Web Lock, and a frozen tab
// stops its tasks and fails its WebSockets
// (https://github.com/workadventure/workadventure/pull/6740).
// The lock is named for the tab, since a tab that waits for another tab's lock
// is not protected.
// Only the browser reads the name, so the name need not take the shape of
// core's ids.
// The name holds the 122 random bits of crypto.randomUUID(), so that no other
// tab draws it.
// The tab draws the name the first time that it takes the lock, and keeps the
// name.
// A page outside a secure context, as one served over plain HTTP to a host
// other than localhost, has no Web Locks, so its turns run without one.
// Such a page lacks crypto.randomUUID() as well, and never draws a name.

// The lock's name, once the tab has drawn it.
let drawn: string | undefined;

// What of the browser's LockManager the lock takes.
export type Locks = Pick<LockManager, "request">;

// The LockManager of the page, or undefined outside a secure context, where
// the browser leaves navigator.locks out, though the DOM's types declare it.
// A page that gives null in its place, as happy-dom does, has none either.
export function pageLocks(): Locks | undefined {
  return (globalThis.navigator as { locks?: Locks | null } | undefined)?.locks ?? undefined;
}

// Takes the tab's lock, and resolves with the function that releases it, once
// the browser grants the lock. Where the page has no Web Locks, or the browser
// refuses the lock, it resolves with a function that does nothing.
export function holdLock(locks: Locks | undefined): Promise<() => void> {
  if (locks === undefined) return Promise.resolve(nothing);
  const name = (drawn ??= `blockr.assistant-turn-${crypto.randomUUID()}`);
  return new Promise((resolve) => {
    let release = nothing;
    const held = new Promise<void>((done) => {
      release = done;
    });
    locks
      .request(name, () => {
        resolve(release);
        return held;
      })
      .catch(() => {
        resolve(nothing);
      });
  });
}

function nothing(): void {
  // Nothing to release.
}
