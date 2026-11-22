import { describe, expect, it } from "vitest";
import { createAutosaver, type SaveState, type Timers } from "../src/lib/autosave";

/** Hand-driven clock: advance(ms) runs the timers that come due, in order. */
function fakeTimers() {
  let now = 0;
  let nextId = 1;
  const pending = new Map<number, { at: number; fn: () => void }>();
  const timers: Timers = {
    set(fn, ms) {
      const id = nextId++;
      pending.set(id, { at: now + ms, fn });
      return id;
    },
    clear(id) {
      pending.delete(id as number);
    },
    now: () => now,
  };
  const advance = (ms: number) => {
    const end = now + ms;
    for (;;) {
      const due = [...pending.entries()]
        .filter(([, t]) => t.at <= end)
        .sort((a, b) => a[1].at - b[1].at)[0];
      if (!due) break;
      pending.delete(due[0]);
      now = due[1].at;
      due[1].fn();
    }
    now = end;
  };
  return { timers, advance };
}

function setup(saveResult = true) {
  const { timers, advance } = fakeTimers();
  const saved: string[] = [];
  const states: SaveState[] = [];
  const saver = createAutosaver<string>({
    save: (v) => {
      saved.push(v);
      return saveResult;
    },
    onState: (s) => states.push(s),
    timers,
  });
  return { saver, saved, states, advance };
}

describe("autosave timing", () => {
  it("saves 0.3 s after the last change, once", () => {
    const { saver, saved, advance } = setup();
    saver.change("R");
    advance(100);
    saver.change("Ra");
    advance(100);
    saver.change("Ram");
    advance(299);
    expect(saved).toEqual([]);
    advance(1);
    expect(saved).toEqual(["Ram"]);
    advance(5000);
    expect(saved).toEqual(["Ram"]);
  });

  it("keeps saving at least every 2 s while the user types without a pause", () => {
    const { saver, saved, advance } = setup();
    for (let i = 1; i <= 50; i++) {
      saver.change(`v${i}`); // a key every 100 ms for 5 s
      advance(100);
    }
    expect(saved.length).toBeGreaterThanOrEqual(2);
    expect(saved[0]).toBe("v20"); // the first save comes at 2 s, not after the typing stops
    advance(300);
    expect(saved.at(-1)).toBe("v50");
  });

  it("flush saves at once (page hidden / closed) and only if something is waiting", () => {
    const { saver, saved, advance } = setup();
    saver.flush();
    expect(saved).toEqual([]);
    saver.change("Sharma Traders");
    saver.flush();
    expect(saved).toEqual(["Sharma Traders"]);
    advance(1000);
    expect(saved).toEqual(["Sharma Traders"]); // the timer was cancelled
  });

  it("dispose saves what is waiting", () => {
    const { saver, saved } = setup();
    saver.change("last words");
    saver.dispose();
    expect(saved).toEqual(["last words"]);
  });
});

describe("autosave status", () => {
  it("saving → saved", () => {
    const { saver, states, advance } = setup();
    saver.change("a");
    expect(states.at(-1)).toBe("saving");
    advance(300);
    expect(states.at(-1)).toBe("saved");
  });

  it("saving → failed when storage is full, so the page can say so", () => {
    const { saver, states, advance } = setup(false);
    saver.change("a");
    advance(300);
    expect(states.at(-1)).toBe("failed");
  });
});
