/** 回合状态机。纯逻辑，不依赖 Phaser。 */

export type Side = 'player' | 'enemy';

export interface TurnState {
  /** 第几回合（玩家回合与敌方回合交替计一次为半回合） */
  round: number;
  side: Side;
  /** 本阶段已行动的 unitId */
  acted: Set<string>;
}

export function createTurn(): TurnState {
  return { round: 1, side: 'player', acted: new Set() };
}

export function markActed(state: TurnState, unitId: string): TurnState {
  state.acted.add(unitId);
  return state;
}

export function canAct(state: TurnState, unitId: string): boolean {
  return state.side === 'player' && !state.acted.has(unitId);
}

/** 结束当前阶段：玩家 → 敌方（回合数不变）；敌方 → 玩家（回合数 +1）。 */
export function endPhase(state: TurnState): TurnState {
  if (state.side === 'player') {
    return { round: state.round, side: 'enemy', acted: new Set() };
  }
  return { round: state.round + 1, side: 'player', acted: new Set() };
}
