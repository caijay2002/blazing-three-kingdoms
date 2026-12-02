import type { Weapon } from '../core/types';

/** 基础武器与神兵。数值为首版平衡基准，后续通过单测与试玩调整。 */
export const WEAPONS: Readonly<Record<string, Weapon>> = {
  // —— 剑 ——
  ironSword: { id: 'ironSword', name: '铁剑', kind: 'sword', might: 5, hit: 90, crit: 0, range: [1, 1], uses: 45 },
  steelSword: { id: 'steelSword', name: '钢剑', kind: 'sword', might: 8, hit: 85, crit: 0, range: [1, 1], uses: 30 },
  // —— 重兵（斧系）——
  ironAxe: { id: 'ironAxe', name: '铁刀', kind: 'axe', might: 8, hit: 75, crit: 0, range: [1, 1], uses: 40 },
  steelAxe: { id: 'steelAxe', name: '钢刀', kind: 'axe', might: 11, hit: 70, crit: 0, range: [1, 1], uses: 25 },
  // —— 枪 / 戟 ——
  ironLance: { id: 'ironLance', name: '铁枪', kind: 'lance', might: 7, hit: 80, crit: 0, range: [1, 1], uses: 40 },
  spear: { id: 'spear', name: '长矛', kind: 'lance', might: 8, hit: 75, crit: 0, range: [1, 2], uses: 30 },
  // —— 弓 ——
  shortBow: { id: 'shortBow', name: '短弓', kind: 'bow', might: 5, hit: 85, crit: 5, range: [2, 2], uses: 40 },
  // —— 谋略 ——
  fireTome: { id: 'fireTome', name: '火计', kind: 'fire', might: 6, hit: 85, crit: 0, range: [1, 2], uses: 30 },
  royalStaff: { id: 'royalStaff', name: '王道', kind: 'royal', might: 4, hit: 90, crit: 0, range: [1, 2], uses: 35 },
  darkTome: { id: 'darkTome', name: '妖术', kind: 'dark', might: 7, hit: 75, crit: 0, range: [1, 2], uses: 25 },

  // —— 神兵 ——
  qinglongBlade: { id: 'qinglongBlade', name: '青龙偃月刀', kind: 'axe', might: 20, hit: 75, crit: 30, range: [1, 1], uses: 25 },
  zhangbaSpear: { id: 'zhangbaSpear', name: '丈八蛇矛', kind: 'lance', might: 16, hit: 80, crit: 10, range: [1, 2], uses: 25 },
  fangtianHalberd: { id: 'fangtianHalberd', name: '方天画戟', kind: 'lance', might: 22, hit: 80, crit: 20, range: [1, 2], uses: 20 },
  twinSwords: { id: 'twinSwords', name: '雌雄双股剑', kind: 'sword', might: 10, hit: 90, crit: 15, range: [1, 1], uses: 30 },
};

export function weaponById(id: string): Weapon {
  const weapon = WEAPONS[id];
  if (!weapon) throw new Error(`Unknown weapon: ${id}`);
  return weapon;
}
