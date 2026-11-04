import { describe as suite, expect, it, vi } from "vitest";
import { describe, formatLogs, logger, recentLogs } from "../src/lib/log";

suite("logger", () => {
  it("keeps warnings and errors in a ring buffer of 20", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const log = logger("test");
    for (let i = 0; i < 25; i++) log.error(new Error(`boom ${i}`));
    log.warn("careful", { a: 1 });
    const entries = recentLogs();
    expect(entries).toHaveLength(20);
    expect(entries.at(-1)).toMatchObject({ level: "warn", ns: "test", msg: 'careful {"a":1}' });
    expect(formatLogs(entries.slice(-1))).toMatch(/warn test: careful/);
    spy.mockRestore();
  });

  it("debug and timers are silent when debugging is off (node, no window)", () => {
    const spy = vi.spyOn(console, "debug").mockImplementation(() => {});
    const log = logger("quiet");
    log.debug("hidden");
    log.time("x")();
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
  });

  it("describes errors on one line", () => {
    expect(describe(new TypeError("bad"))).toMatch(/^TypeError: bad/);
    expect(describe({ x: 1 })).toBe('{"x":1}');
  });
});
