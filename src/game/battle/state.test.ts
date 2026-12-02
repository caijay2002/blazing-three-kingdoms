import { describe, expect, it } from 'vitest';
import {
  attackTargets,
  battleSnapshot,
  clickTile,
  createBattle,
  endPlayerTurn,
  moveTiles,
  remainingEnemies,
  type BattleState,
} from './state';

function unitOf(state: BattleState, id: string) {
  const unit = state.units.find((u) => u.id === id);
  if (!unit) throw new Error(`缺少单位 ${id}`);
  return unit;
}

describe('战斗初始状态', () => {
  it('4 名蜀将、3 名黄巾，第 1 回合玩家阶段', () => {
    const state = createBattle();
    expect(state.units.filter((u) => u.side === 'player')).toHaveLength(4);
    expect(state.units.filter((u) => u.side === 'enemy')).toHaveLength(3);
    expect(state.round).toBe(1);
    expect(state.phase).toBe('player');
    expect(state.selectedId).toBeNull();
  });
});

describe('选中与移动', () => {
  it('点击己方武将可以选中并产生移动范围', () => {
    const state = createBattle();
    const result = clickTile(state, { x: 2, y: 5 });
    expect(result.kind).toBe('select');
    expect(state.selectedId).toBe('liubei');
    expect(moveTiles(state).size).toBeGreaterThan(0);
  });

  it('点击移动范围内空格会移动并计数', () => {
    const state = createBattle();
    clickTile(state, { x: 2, y: 5 });
    const result = clickTile(state, { x: 2, y: 4 });
    expect(result.kind).toBe('move');
    expect(state.moveCount).toBe(1);
    expect(unitOf(state, 'liubei').pos).toEqual({ x: 2, y: 4 });
  });

  it('点击范围外空格不会移动，而是取消选中', () => {
    const state = createBattle();
    clickTile(state, { x: 2, y: 5 });
    const result = clickTile(state, { x: 11, y: 0 });
    expect(result.kind).toBe('deselect');
    expect(state.moveCount).toBe(0);
    expect(unitOf(state, 'liubei').pos).toEqual({ x: 2, y: 5 });
  });

  it('不能移动到已被友军占据的格子', () => {
    const state = createBattle();
    clickTile(state, { x: 2, y: 5 }); // 刘备
    expect(moveTiles(state).has('3,6')).toBe(false); // 张飞所在格
  });
});

describe('攻击', () => {
  it('选中赵云后点击相邻黄巾即结算伤害', () => {
    const state = createBattle();
    const select = clickTile(state, { x: 6, y: 3 }); // 赵云
    expect(select.kind).toBe('select');
    expect(attackTargets(state).length).toBeGreaterThan(0);

    const attack = clickTile(state, { x: 6, y: 2 }); // 黄巾力士
    expect(attack.kind).toBe('attack');
    expect(state.attackCount).toBe(1);
    expect(state.lastAttack?.damage).toBeGreaterThan(0);
    expect(unitOf(state, 'yellow-turban-1').hp).toBeLessThan(20);
  });

  it('攻击后该单位本回合不能再选中', () => {
    const state = createBattle();
    clickTile(state, { x: 6, y: 3 });
    clickTile(state, { x: 6, y: 2 });

    const again = clickTile(state, { x: 6, y: 3 });
    expect(again.kind).toBe('none');
  });

  it('不在射程内的敌人不会产生攻击', () => {
    const state = createBattle();
    clickTile(state, { x: 2, y: 5 }); // 刘备
    const result = clickTile(state, { x: 10, y: 5 }); // 远处弓手
    expect(result.kind).toBe('none');
    expect(state.attackCount).toBe(0);
  });

  it('连续攻击可击杀并减少敌方数量', () => {
    const state = createBattle();
    for (let i = 0; i < 4; i++) {
      const target = state.units.find((u) => u.id === 'yellow-turban-1');
      if (!target || target.dead) break;
      state.units.find((u) => u.id === 'zhaoyun')!.acted = false;
      state.units.find((u) => u.id === 'zhaoyun')!.pos = { x: 6, y: 3 };
      clickTile(state, { x: 6, y: 3 });
      clickTile(state, { x: 6, y: 2 });
    }
    expect(unitOf(state, 'yellow-turban-1').dead).toBe(true);
    expect(remainingEnemies(state)).toBe(2);
  });
});

describe('回合与快照', () => {
  it('结束回合后回合数 +1 并清空行动标记', () => {
    const state = createBattle();
    clickTile(state, { x: 2, y: 5 });
    clickTile(state, { x: 2, y: 4 });
    endPlayerTurn(state);
    expect(state.round).toBe(2);
    expect(state.phase).toBe('player');
    expect(state.units.every((u) => !u.acted)).toBe(true);
  });

  it('快照包含探针所需字段', () => {
    const state = createBattle();
    const snap = battleSnapshot(state);
    expect(snap.round).toBe(1);
    expect(snap.phase).toBe('player');
    expect(snap.players).toBe(4);
    expect(snap.enemies).toBe(3);
    expect(snap.units.length).toBe(7);
  });

  it('全歼后剩余敌人为 0', () => {
    const state = createBattle();
    for (const unit of state.units) if (unit.side === 'enemy') unit.dead = true;
    expect(remainingEnemies(state)).toBe(0);
  });
});
