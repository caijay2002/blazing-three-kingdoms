import { DIRECTIONS, key, type Vec2 } from './grid';

/** 返回进入该格的移动消耗；返回 null 表示不可通行（山崖、深水等）。 */
export type TerrainCost = (p: Vec2) => number | null;

/**
 * 计算单位在给定移动力下可到达的格子，并记录最小消耗。
 * 使用 Dijkstra（小图下等价于 BFS），因为不同地形消耗不同。
 *
 * 返回值不包含起点。
 */
export function reachableTiles(start: Vec2, move: number, cost: TerrainCost): Map<string, number> {
  const best = new Map<string, number>();
  best.set(key(start), 0);
  const frontier: Array<{ p: Vec2; spent: number }> = [{ p: start, spent: 0 }];

  while (frontier.length) {
    // 按已消耗排序，保证先处理更优路径
    frontier.sort((a, b) => a.spent - b.spent);
    const current = frontier.shift()!;
    if (current.spent > (best.get(key(current.p)) ?? Infinity)) continue;

    for (const d of DIRECTIONS) {
      const next = { x: current.p.x + d.x, y: current.p.y + d.y };
      const step = cost(next);
      if (step === null) continue;

      const total = current.spent + step;
      if (total > move) continue;

      const k = key(next);
      if (total >= (best.get(k) ?? Infinity)) continue;

      best.set(k, total);
      frontier.push({ p: next, spent: total });
    }
  }

  best.delete(key(start));
  return best;
}

/**
 * 判断从 start 是否能移动到 target（含目标格的进入消耗）。
 * 用于点击寻路时的合法性校验。
 */
export function canReach(start: Vec2, target: Vec2, move: number, cost: TerrainCost): boolean {
  return reachableTiles(start, move, cost).has(key(target));
}
