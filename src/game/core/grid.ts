/** 网格坐标与基础运算。纯逻辑，不依赖 Phaser。 */

export interface Vec2 {
  x: number;
  y: number;
}

export const DIRECTIONS: readonly Vec2[] = [
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
];

export function key(p: Vec2): string {
  return `${p.x},${p.y}`;
}

export function same(a: Vec2, b: Vec2): boolean {
  return a.x === b.x && a.y === b.y;
}

export function manhattan(a: Vec2, b: Vec2): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

export function inBounds(p: Vec2, width: number, height: number): boolean {
  return p.x >= 0 && p.y >= 0 && p.x < width && p.y < height;
}

/** 是否在武器射程内（按曼哈顿距离判定）。 */
export function inRange(from: Vec2, to: Vec2, range: readonly [number, number]): boolean {
  const d = manhattan(from, to);
  return d >= range[0] && d <= range[1];
}
