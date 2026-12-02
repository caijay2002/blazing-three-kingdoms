/** 支援（羁绊）加成。C / B / A 为普通支援，S 为"义结"。 */

export type SupportRank = 'C' | 'B' | 'A' | 'S';

export interface SupportBonus {
  hit: number;
  avoid: number;
  crit: number;
}

const TABLE: Readonly<Record<SupportRank, SupportBonus>> = {
  C: { hit: 5, avoid: 5, crit: 0 },
  B: { hit: 10, avoid: 10, crit: 5 },
  A: { hit: 15, avoid: 15, crit: 10 },
  S: { hit: 20, avoid: 20, crit: 15 },
};

/** 无支援或未达到等级时返回全 0。 */
export function bonusFor(rank: SupportRank | null | undefined): SupportBonus {
  return rank ? TABLE[rank] : { hit: 0, avoid: 0, crit: 0 };
}

/** 相邻作战累积好感阈值（按次数），用于从 C 升到 B 等。 */
export const RANK_THRESHOLDS: Readonly<Record<SupportRank, number>> = {
  C: 20,
  B: 50,
  A: 90,
  S: 150,
};
