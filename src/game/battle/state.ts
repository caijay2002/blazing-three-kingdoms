import { manhattan, same, type Vec2 } from '../core/grid';
import { reachableTiles, type TerrainCost } from '../core/pathfind';
import { previewCombat, type CombatPreview } from '../core/combat';
import { weaponById } from '../data/weapons';
import { UNITS } from '../data/units';
import type { UnitStats } from '../core/types';

export type Side = 'player' | 'enemy';

export interface UnitState {
  id: string;
  name: string;
  side: Side;
  /** 职业 id，决定兵种图标的造型 */
  classId: string;
  hp: number;
  maxHp: number;
  stats: UnitStats;
  pos: Vec2;
  move: number;
  weaponId: string;
  /** 本回合是否已行动 */
  acted: boolean;
  dead: boolean;
}

export interface AttackRecord extends CombatPreview {
  attackerId: string;
  targetId: string;
  killed: boolean;
}

export interface BattleState {
  round: number;
  phase: Side;
  units: UnitState[];
  selectedId: string | null;
  /** 最近一次攻击结果，用于 UI 展示与验收断言 */
  lastAttack: AttackRecord | null;
  moveCount: number;
  attackCount: number;
  message: string;
}

export const BOARD_COLS = 12;
export const BOARD_ROWS = 8;

/** 本关全为平地：进入消耗 1，可通行。 */
export const FLAT_COST: TerrainCost = (p) => {
  if (p.x < 0 || p.y < 0 || p.x >= BOARD_COLS || p.y >= BOARD_ROWS) return null;
  return 1;
};

interface EnemySpawn {
  id: string;
  name: string;
  classId: string;
  pos: Vec2;
  stats: UnitStats;
  weaponId: string;
  move: number;
}

const ENEMY_SPAWNS: readonly EnemySpawn[] = [
  {
    id: 'yellow-turban-1', name: '黄巾力士', classId: 'heavy', pos: { x: 6, y: 2 }, weaponId: 'ironAxe', move: 4,
    stats: { maxHp: 20, str: 7, mag: 0, skill: 5, speed: 5, luck: 2, def: 4, res: 1 },
  },
  {
    id: 'yellow-turban-2', name: '黄巾力士', classId: 'heavy', pos: { x: 9, y: 3 }, weaponId: 'ironAxe', move: 4,
    stats: { maxHp: 20, str: 7, mag: 0, skill: 5, speed: 5, luck: 2, def: 4, res: 1 },
  },
  {
    id: 'yellow-turban-3', name: '黄巾弓手', classId: 'archer', pos: { x: 10, y: 5 }, weaponId: 'shortBow', move: 4,
    stats: { maxHp: 16, str: 6, mag: 0, skill: 7, speed: 6, luck: 3, def: 3, res: 1 },
  },
];

/** 赵云前出侦察，与黄巾前哨遭遇，构成开场即可交战的局面。 */
const PLAYER_SPAWNS: readonly { id: string; pos: Vec2 }[] = [
  { id: 'liubei', pos: { x: 2, y: 5 } },
  { id: 'guanyu', pos: { x: 1, y: 6 } },
  { id: 'zhangfei', pos: { x: 3, y: 6 } },
  { id: 'zhaoyun', pos: { x: 6, y: 3 } },
];

export function createBattle(): BattleState {
  const players: UnitState[] = PLAYER_SPAWNS.map(({ id, pos }) => {
    const def = UNITS[id];
    if (!def) throw new Error(`未知武将: ${id}`);
    return {
      id: def.id,
      name: def.name,
      side: 'player',
      classId: def.classId,
      hp: def.stats.maxHp,
      maxHp: def.stats.maxHp,
      stats: { ...def.stats },
      pos: { ...pos },
      move: def.move,
      weaponId: def.weaponId,
      acted: false,
      dead: false,
    };
  });

  const enemies: UnitState[] = ENEMY_SPAWNS.map((spawn) => ({
    id: spawn.id,
    name: spawn.name,
    side: 'enemy',
    classId: spawn.classId,
    hp: spawn.stats.maxHp,
    maxHp: spawn.stats.maxHp,
    stats: { ...spawn.stats },
    pos: { ...spawn.pos },
    move: spawn.move,
    weaponId: spawn.weaponId,
    acted: false,
    dead: false,
  }));

  return {
    round: 1,
    phase: 'player',
    units: [...players, ...enemies],
    selectedId: null,
    lastAttack: null,
    moveCount: 0,
    attackCount: 0,
    message: '点击己方武将，再点高亮格子移动',
  };
}

export function livingUnits(state: BattleState): UnitState[] {
  return state.units.filter((u) => !u.dead);
}

export function unitAt(state: BattleState, pos: Vec2): UnitState | undefined {
  return livingUnits(state).find((u) => same(u.pos, pos));
}

export function findUnit(state: BattleState, id: string): UnitState | undefined {
  return state.units.find((u) => u.id === id);
}

export function selectedUnit(state: BattleState): UnitState | undefined {
  return state.selectedId ? findUnit(state, state.selectedId) : undefined;
}

/** 可移动到的格子（不含已被占用的格子）。 */
export function moveTiles(state: BattleState): Map<string, number> {
  const unit = selectedUnit(state);
  if (!unit || unit.side !== 'player' || state.phase !== 'player') return new Map();
  const tiles = reachableTiles(unit.pos, unit.move, FLAT_COST);
  for (const other of livingUnits(state)) {
    if (other.id !== unit.id) tiles.delete(`${other.pos.x},${other.pos.y}`);
  }
  return tiles;
}

/** 当前选中单位在射程内的敌方目标。 */
export function attackTargets(state: BattleState): UnitState[] {
  const unit = selectedUnit(state);
  if (!unit || state.phase !== 'player') return [];
  const weapon = weaponById(unit.weaponId);
  return livingUnits(state).filter((other) => {
    if (other.side !== 'enemy') return false;
    const distance = manhattan(unit.pos, other.pos);
    return distance >= weapon.range[0] && distance <= weapon.range[1];
  });
}

export type ClickResult =
  | { kind: 'select'; unitId: string }
  | { kind: 'move'; unitId: string }
  | { kind: 'attack'; targetId: string; damage: number; killed: boolean }
  | { kind: 'deselect' }
  | { kind: 'none' };

/**
 * 处理一次棋盘点击。
 * 选中己方单位后点击射程内敌人即结算一次攻击（M1 采用一击结算，确认对话留给 M2）。
 */
export function clickTile(state: BattleState, pos: Vec2): ClickResult {
  if (state.phase !== 'player') return { kind: 'none' };

  const clicked = unitAt(state, pos);

  if (clicked && clicked.side === 'enemy') {
    const targets = attackTargets(state);
    if (!targets.some((t) => t.id === clicked.id)) {
      state.message = '目标不在射程内';
      return { kind: 'none' };
    }
    return resolveAttack(state, clicked.id);
  }

  if (clicked && clicked.side === 'player') {
    if (clicked.acted) {
      state.message = `${clicked.name} 本回合已行动`;
      return { kind: 'none' };
    }
    state.selectedId = clicked.id;
    state.message = `已选择 ${clicked.name}`;
    return { kind: 'select', unitId: clicked.id };
  }

  const tiles = moveTiles(state);
  if (tiles.has(`${pos.x},${pos.y}`)) {
    const unit = selectedUnit(state);
    if (!unit) return { kind: 'none' };
    unit.pos = { ...pos };
    state.moveCount += 1;
    state.message = `${unit.name} 移动到 (${pos.x}, ${pos.y})`;
    return { kind: 'move', unitId: unit.id };
  }

  state.selectedId = null;
  state.message = '点击己方武将，再点高亮格子移动';
  return { kind: 'deselect' };
}

function computePreview(state: BattleState, targetId: string): CombatPreview | null {
  const attacker = selectedUnit(state);
  const target = findUnit(state, targetId);
  if (!attacker || !target) return null;
  return previewCombat({
    attacker: attacker.stats,
    attackerWeapon: weaponById(attacker.weaponId),
    defender: target.stats,
    defenderWeapon: weaponById(target.weaponId),
  });
}

function resolveAttack(state: BattleState, targetId: string): ClickResult {
  const attacker = selectedUnit(state);
  const target = findUnit(state, targetId);
  if (!attacker || !target) return { kind: 'none' };

  const preview = computePreview(state, targetId);
  if (!preview) return { kind: 'none' };

  target.hp = Math.max(0, target.hp - preview.damage);
  const killed = target.hp === 0;
  if (killed) target.dead = true;

  attacker.acted = true;
  state.attackCount += 1;
  state.lastAttack = {
    attackerId: attacker.id,
    targetId,
    damage: preview.damage,
    hitRate: preview.hitRate,
    critRate: preview.critRate,
    killed,
  };
  state.selectedId = null;
  state.message = killed
    ? `${attacker.name} 击败了 ${target.name}！`
    : `${attacker.name} 对 ${target.name} 造成 ${preview.damage} 点伤害`;

  return { kind: 'attack', targetId, damage: preview.damage, killed };
}

/** 结束玩家回合：清空行动标记并进入下一回合。 */
export function endPlayerTurn(state: BattleState): void {
  if (state.phase !== 'player') return;
  state.selectedId = null;
  state.phase = 'enemy';
  for (const unit of state.units) unit.acted = false;
  state.round += 1;
  state.phase = 'player';
  state.message = `第 ${state.round} 回合开始`;
}

export function remainingPlayers(state: BattleState): number {
  return livingUnits(state).filter((u) => u.side === 'player').length;
}

export function remainingEnemies(state: BattleState): number {
  return livingUnits(state).filter((u) => u.side === 'enemy').length;
}

/** 对外快照：供预览探针断言，不含 Phaser 对象。 */
export function battleSnapshot(state: BattleState) {
  return {
    round: state.round,
    phase: state.phase,
    selected: state.selectedId,
    moveCount: state.moveCount,
    moveOptions: moveTiles(state).size,
    attackCount: state.attackCount,
    players: remainingPlayers(state),
    enemies: remainingEnemies(state),
    lastAttack: state.lastAttack
      ? {
          attackerId: state.lastAttack.attackerId,
          targetId: state.lastAttack.targetId,
          damage: state.lastAttack.damage,
          hitRate: state.lastAttack.hitRate,
          killed: state.lastAttack.killed,
        }
      : null,
    units: livingUnits(state).map((u) => ({
      id: u.id,
      side: u.side,
      hp: u.hp,
      maxHp: u.maxHp,
      x: u.pos.x,
      y: u.pos.y,
      acted: u.acted,
    })),
  };
}
