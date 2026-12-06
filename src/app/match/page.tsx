"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import {
    ActionGrid,
    type ActionId,
    type PendingAction,
} from "@/components/action-grid";
import { AuxButtons } from "@/components/aux-buttons";
import { EndOverlay } from "@/components/end-overlay";
import { EventLog } from "@/components/event-log";
import { StarChart } from "@/components/star-chart";
import { StatusPanel } from "@/components/status-panel";
import { BrandLink, TopBar } from "@/components/top-bar";
import { useI18n } from "@/i18n";
import { ACTION_NUM } from "@/lib/solo/gates";
import type { MarkerView } from "@/lib/solo/view";
import { useSoloMatch } from "@/lib/solo/client";

/** gates.ActionId ↔ action-grid 的 ActionId（同名结构，显式对应） */
const ARMED_NUM: Record<ActionId, number> = {
    silent: ACTION_NUM.silent,
    develop: ACTION_NUM.develop,
    broadcast: ACTION_NUM.broadcast,
    reveal: ACTION_NUM.reveal,
    observe: ACTION_NUM.observe,
    domain: ACTION_NUM.domain,
    invade: ACTION_NUM.invade,
    strike: ACTION_NUM.strike,
};

/** 目标武装集（v2.4）：strike/observe 有最近已知兜底；invade/reveal 必须显式目标 */
const TARGETING: ReadonlySet<ActionId> = new Set(["strike", "invade", "reveal", "observe"]);
/** 有「跳过=最近已知」兜底的两动作（env2_v24.py:489-491/567-569） */
const SKIPPABLE: ReadonlySet<ActionId> = new Set(["strike", "observe"]);

/** useSearchParams 必须包 Suspense（Next 16 预渲染要求）——外壳负责边界 */
export default function MatchPage() {
    return (
        <Suspense
            fallback={
                <div className="grid min-h-svh place-items-center">
                    <p className="anim-alert-blink text-base text-dim">…</p>
                </div>
            }
        >
            <MatchConsole />
        </Suspense>
    );
}

function MatchConsole() {
    const { t } = useI18n();
    const router = useRouter();
    const params = useSearchParams();
    const session = useSoloMatch(params.get("op"), params.get("seed"));
    // 模型 B（用户确认 2026-10-09）：格只「选择」，执行按钮是唯一提交入口。
    // 姿态（静默/发展）跨刻保留；一次性动作为 pending，刻后回退姿态。
    const [armed, setArmed] = useState<ActionId | null>(null);
    const [stance, setStance] = useState<ActionId>("silent");
    const [pending, setPending] = useState<PendingAction | null>(null);

    // ESC 退出目标选择（状态逻辑；动画仍是 CSS-only）
    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "Escape") setArmed(null);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);

    const state = session.state;
    useEffect(() => {
        if (state.status === "redirect") router.replace("/solo");
    }, [state.status, router]);

    if (state.status === "redirect") return null;
    if (state.status === "loading")
        return (
            <div className="grid min-h-svh place-items-center">
                <p className="anim-alert-blink text-base text-dim">{t("solo.loading")}</p>
            </div>
        );

    const v = state.view;
    const hasKnown =
        v.targetCandidates.length > 0 ||
        v.markers.some(
            (m) =>
                m.state === "known" ||
                m.state === "observed" ||
                m.state === "public" ||
                m.state === "domain",
        );
    const targeting = armed !== null && TARGETING.has(armed);

    const onSelect = (id: ActionId) => {
        if (id === "silent" || id === "develop") {
            setStance(id); // 姿态：持久保留
            setPending(null);
        } else if (pending?.id === id) {
            setPending(null); // 再点同一动作 = 取消待执行，回退姿态
        } else {
            setPending({ id }); // 一次性动作：进入待执行
        }
    };

    const onPick = (civ: MarkerView) => {
        if (armed === null || civ.state === "self" || civ.state === "domain") return;
        setPending({ id: armed, target: civ.id }); // 选中目标即成 pending、退出武装
        setArmed(null);
    };

    const onExecute = () => {
        if (armed !== null) return; // 武装中：先选目标或取消
        if (pending !== null) {
            session.submitAction(ARMED_NUM[pending.id], pending.target ?? -1);
            setPending(null); // 提交即清（单机同步结算下视觉即"刻后回退姿态"）
        } else {
            session.submitAction(ARMED_NUM[stance], -1); // 稳态：以姿态推进
        }
    };

    const executeDisabled =
        armed !== null || v.self === null || v.phase !== "awaiting-action";

    const tickStr = `${String(v.tick).padStart(3, "0")}/${v.tMax}`;

    return (
        <div className="flex min-h-svh flex-col">
            <TopBar
                left={<BrandLink />}
                right={
                    <>
                        <span>
                            {t("match.tick")} <span className="text-ink tnum">{tickStr}</span>
                        </span>
                        <span>
                            {t("match.alive")} <span className="text-ink tnum">{v.nAlive}</span>
                        </span>
                        <span>
                            {t("match.pool")}{" "}
                            <span className="text-ink tnum">{v.freePool.toFixed(1)}</span>
                        </span>
                    </>
                }
            />
            <main className="flex flex-1 flex-col gap-3 p-3">
                {armed !== null && (
                    <div className="flex items-center justify-between rounded-panel border border-lethal bg-panel px-3 py-2">
                        <p className="text-sm text-lethal">{t("match.target")}</p>
                        <div className="flex gap-2">
                            {armed !== null && SKIPPABLE.has(armed) && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setPending({ id: armed, target: -1 }); // 最近已知兜底
                                        setArmed(null);
                                    }}
                                    className="rounded-panel border border-subtle px-2 py-1 text-xs text-dim hover:border-strong hover:text-ink"
                                >
                                    {t("match.target.skip")}
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={() => setArmed(null)}
                                className="rounded-panel border border-subtle px-2 py-1 text-xs text-dim hover:border-strong hover:text-ink"
                            >
                                {t("match.target.cancel")}
                            </button>
                        </div>
                    </div>
                )}

                <div className="flex flex-1 flex-col gap-3 lg:flex-row">
                    <div className="flex-1">
                        <div className="mx-auto w-2/3">
                            <StarChart
                                civs={v.markers}
                                selectableIds={targeting ? v.targetCandidates : []}
                                pingIds={[]}
                                invaderIds={v.invasion !== null ? [v.invasion.invaderId] : []}
                                onPick={onPick}
                            />
                        </div>
                    </div>
                    <div className="flex flex-col gap-3 lg:w-1/2">
                        {v.self !== null ? (
                            <StatusPanel
                                tech={v.self.tech}
                                res={v.self.res}
                                inDomain={v.self.inDomain}
                                gates={[v.panel.gateObserveTech, v.panel.gateStrikeTech]}
                                resMax={v.panel.resMax}
                            />
                        ) : (
                            <div className="rounded-panel border border-subtle bg-panel px-3 py-4 text-center">
                                <p className="anim-alert-blink text-sm text-dim">
                                    {t("match.waitBirth")}
                                </p>
                            </div>
                        )}
                        <AuxButtons reward={v.reward} onAdvise={session.advise} />
                        <ActionGrid
                            tech={v.self?.tech ?? 0}
                            res={v.self?.res ?? 0}
                            hasKnown={hasKnown}
                            valid={v.valid}
                            stance={stance}
                            pending={pending}
                            armed={armed}
                            onSelect={onSelect}
                            onArm={setArmed}
                            onExecute={onExecute}
                            executeDisabled={executeDisabled}
                            cfg={v.cfg}
                            rechoice={v.invasion}
                            onRechoice={(a) => session.submitRechoice(a)}
                            onKeepOriginal={() => session.cancelRechoice()}
                        />
                    </div>
                </div>

                {/* 日志首行常驻世界种子（用户 2026-12-03——与终局披露同源，复现入口） */}
                <EventLog
                    events={[{ tick: 0, key: "log.seed", params: { seed: session.seed } }, ...v.log]}
                />

                {v.end !== null && (
                    <EndOverlay end={v.end} advised={session.advised} tMax={v.tMax} seed={session.seed} />
                )}
            </main>
        </div>
    );
}
