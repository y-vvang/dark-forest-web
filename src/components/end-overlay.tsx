import Link from "next/link";
import { useState } from "react";

import { useI18n, type MessageKey } from "@/i18n";
import type { EndView } from "@/lib/solo/match";

/** 死因五值（end.kind==="dead" 时 cause 已收窄出空串——"" 由会话层折叠为 "unknown"，
 *  同刻复用清死因的 Q19 兜底；unknown 须映射自身而非回落饿死——走查回归 2026-11-06） */
const CAUSE_KEY = {
    starve: "cause.starve",
    strike: "cause.strike",
    invade: "cause.invade",
    mutual: "cause.mutual",
    unknown: "cause.unknown",
} as const satisfies Record<"starve" | "strike" | "invade" | "mutual" | "unknown", MessageKey>;

type DeadCause = keyof typeof CAUSE_KEY;

function isDeadCause(c: string): c is DeadCause {
    return (
        c === "starve" || c === "strike" || c === "invade" || c === "mutual" || c === "unknown"
    );
}

/**
 * End-of-match overlay (DESIGN.md §10.8). No last-man-standing victory
 * exists in this world — surviving to tick 250 IS the win. Third state
 * (2026-10-02): the player died before their own birth (world heat death).
 * `advised`（2026-10-10 模型参谋）：用过即披露一行——AI 辅助 = 非独立生存（诚实标记）。
 * `onAgain`（2026-10-13 在线模式）：提供时以回调钮替代 /solo 链接（在线 = 再排一次
 * 入下一个世界；单人默认行为不变）。
 */
export function EndOverlay({
    end,
    advised,
    tMax,
    seed,
    onAgain,
    againLabel,
}: {
    end: EndView;
    advised?: boolean;
    tMax?: number;
    /** 世界种子披露（用户 2026-11-06）：单人传入、在线不传（隐藏）——复现同一世界 */
    seed?: number;
    onAgain?: () => void;
    againLabel?: MessageKey;
}) {
    const { t } = useI18n();
    // 种子点击复制（用户 2026-12-03）：写剪贴板并附"已复制"标记；非安全上下文/权限失败静默
    const [copied, setCopied] = useState(false);
    const copySeed = () => {
        const clip = navigator.clipboard;
        if (clip === undefined || seed === undefined) return;
        void clip.writeText(String(seed)).then(() => setCopied(true), () => {});
    };

    return (
        <div className="fixed inset-0 z-50 grid place-items-center bg-void/80 p-4">
            <div className="w-full max-w-md rounded-panel border border-strong bg-panel p-6">
                {end.kind === "dead" ? (
                    <>
                        <h2 className="text-xl text-lethal">{t("end.dead.title")}</h2>
                        <p className="tnum mt-2 text-base text-dim">
                            {t("end.dead.cause", {
                                cause: t(isDeadCause(end.cause) ? CAUSE_KEY[end.cause] : "cause.unknown"),
                            })}
                        </p>
                        <p className="tnum text-base text-dim">
                            {t("end.dead.survived", { ticks: end.ticks })}
                        </p>
                        <p className="tnum text-base text-dim">
                            {t("end.stats", { kills: end.kills, loot: end.loot.toFixed(1) })}
                        </p>
                    </>
                ) : end.kind === "won" ? (
                    <>
                        <h2 className="text-xl text-self">{t("end.alive.title")}</h2>
                        <p className="tnum mt-2 text-base text-dim">
                            {t("end.alive.body", { t: tMax ?? 250, n: end.nAlive })}
                        </p>
                    </>
                ) : (
                    <>
                        <h2 className="text-xl text-dim">{t("end.unborn.title")}</h2>
                        <p className="mt-2 text-base text-dim">{t("end.unborn.body")}</p>
                    </>
                )}
                {seed !== undefined && (
                    <button
                        type="button"
                        onClick={copySeed}
                        aria-label={t("aria.copySeed")}
                        className="tnum mt-2 text-base text-dim underline decoration-dotted underline-offset-4 hover:text-ink"
                    >
                        {t("end.seed", { seed })}
                        {copied && <span className="ml-1 text-xs text-faint">{t("end.seedCopied")}</span>}
                    </button>
                )}
                {advised === true && (
                    <p className="mt-3 text-xs text-faint">{t("end.advisorUsed")}</p>
                )}

                <div className="mt-6 grid gap-2">
                    {onAgain !== undefined ? (
                        <button
                            type="button"
                            onClick={(e) => {
                                e.currentTarget.disabled = true;
                                onAgain();
                            }}
                            className="rounded-panel bg-self px-3 py-2 text-center text-base font-bold text-panel"
                        >
                            {t(againLabel ?? "online.requeue")}
                        </button>
                    ) : (
                        <Link
                            href="/solo"
                            className="rounded-panel bg-self px-3 py-2 text-center text-base font-bold text-panel"
                        >
                            {t("end.again")}
                        </Link>
                    )}
                    <Link
                        href="/"
                        className="rounded-panel border border-subtle px-3 py-2 text-center text-base text-dim hover:border-strong hover:text-ink"
                    >
                        {t("end.home")}
                    </Link>
                </div>
            </div>
        </div>
    );
}
