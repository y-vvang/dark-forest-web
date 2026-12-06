import { expect, test } from "bun:test";

import { V25_CONFIG } from "@/lib/engine/config";
import { snapshot } from "@/lib/engine/snapshot";
import { parseSeed } from "./seed";
import { SoloMatch } from "./match";

test("parseSeed: digits accepted (trim, leading zeros, null/empty → random)", () => {
    expect(parseSeed("1234567")).toBe(1234567);
    expect(parseSeed(" 42 ")).toBe(42);
    expect(parseSeed("007")).toBe(7);
    expect(parseSeed("0")).toBe(0);
    expect(parseSeed(null)).toBeNull();
    expect(parseSeed("")).toBeNull();
    expect(parseSeed("   ")).toBeNull();
});

test("parseSeed: junk / negative / float / notation / overflow → null (random fallback)", () => {
    expect(parseSeed("abc")).toBeNull();
    expect(parseSeed("12x")).toBeNull();
    expect(parseSeed("-5")).toBeNull();
    expect(parseSeed("1.5")).toBeNull();
    expect(parseSeed("1e3")).toBeNull();
    expect(parseSeed("0x10")).toBeNull();
    expect(parseSeed("99999999999999999999")).toBeNull(); // > 2^53−1
    expect(parseSeed("+7")).toBeNull();
});

test("same seed → same arrival tick (the replay anchor the seed feature promises)", () => {
    const a = new SoloMatch(1872181479, ["pacifist"], new Map(), V25_CONFIG);
    const b = new SoloMatch(1872181479, ["pacifist"], new Map(), V25_CONFIG);
    expect(b.arrivalTick).toBe(a.arrivalTick);
    expect(b.arrivalTick).toBeGreaterThan(0);
});

test("same seed + same opponents + same player actions → identical env (replay promise, review M-C)", () => {
    // 会话层确定性锚：两实例同种子同对手、玩家同动作序列推进 15 刻 → env 快照
    // 逐字段全等（防未来会话层改动静默破坏复现承诺；引擎层由金标准单独锚住）
    const run = () => {
        const m = new SoloMatch(1872181479, ["pacifist"], new Map(), V25_CONFIG);
        m.start();
        for (let i = 0; i < 15 && m.phase === "awaiting-action"; i++) m.submitAction(0, -1);
        return m;
    };
    const a = run();
    const b = run();
    expect(b.playerSlot).toBe(a.playerSlot);
    expect(b.env.t).toBe(a.env.t);
    expect(snapshot(b.env)).toEqual(snapshot(a.env));
});
