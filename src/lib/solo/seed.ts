/**
 * 世界种子解析（用户 2026-11-06：/solo 种子设置 + /match 终局披露）。
 * trim 后须为非负安全整数（0..2^53−1）；其余（空/小数/负号/溢出/杂字符）→ null
 * = 随机（现行为；client 以 crypto 生成 31 位）。
 */
export function parseSeed(raw: string | null): number | null {
    const s = (raw ?? "").trim();
    if (!/^\d+$/.test(s)) return null;
    const n = Number(s);
    return Number.isSafeInteger(n) ? n : null;
}
