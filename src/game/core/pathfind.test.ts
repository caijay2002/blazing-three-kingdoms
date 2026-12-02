import { describe, expect, it } from 'vitest';
import { reachableTiles } from './pathfind';
import { key, type Vec2 } from './grid';

const flat = () => 1;

describe('移动范围', () => {
  it('平坦地形移动力 3：可达曼哈顿距离 1–3 的所有格子（24 格）', () => {
    const reach = reachableTiles({ x: 0, y: 0 }, 3, flat);
    expect(reach.size).toBe(24);
  });

  it('不包含起点', () => {
    const reach = reachableTiles({ x: 5, y: 5 }, 2, flat);
    expect(reach.has(key({ x: 5, y: 5 }))).toBe(false);
  });

  it('不可通行地形会阻断路径', () => {
    const blocked = (p: Vec2) => (p.x === 1 && p.y === 0 ? null : 1);
    const reach = reachableTiles({ x: 0, y: 0 }, 1, blocked);
    expect(reach.has(key({ x: 1, y: 0 }))).toBe(false);
    expect(reach.has(key({ x: 0, y: 1 }))).toBe(true);
  });

  it('高消耗地形会缩短可及范围', () => {
    const forest = (p: Vec2) => (p.x < 0 ? 3 : 1);
    const reach = reachableTiles({ x: 0, y: 0 }, 3, forest);
    // 左侧每步消耗 3，因此只能走到 (-1,0)，不能到 (-2,0)
    expect(reach.has(key({ x: -1, y: 0 }))).toBe(true);
    expect(reach.has(key({ x: -2, y: 0 }))).toBe(false);
  });
});
