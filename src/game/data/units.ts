import type { UnitStats } from '../core/types';

export type Faction = 'shu' | 'wei' | 'wu' | 'qun';

export interface UnitDef {
  id: string;
  name: string;
  faction: Faction;
  classId: string;
  stats: UnitStats;
  weaponId: string;
  /** 移动力 */
  move: number;
}

/** 首批示例武将（骨架阶段先放 6 名，后续按设计文档补到 36 名）。 */
export const UNITS: Readonly<Record<string, UnitDef>> = {
  liubei: {
    id: 'liubei', name: '刘备', faction: 'shu', classId: 'swordsman', weaponId: 'ironSword', move: 5,
    stats: { maxHp: 22, str: 7, mag: 2, skill: 8, speed: 8, luck: 6, def: 7, res: 3 },
  },
  guanyu: {
    id: 'guanyu', name: '关羽', faction: 'shu', classId: 'heavy', weaponId: 'qinglongBlade', move: 5,
    stats: { maxHp: 28, str: 12, mag: 1, skill: 9, speed: 7, luck: 4, def: 10, res: 2 },
  },
  zhangfei: {
    id: 'zhangfei', name: '张飞', faction: 'shu', classId: 'heavy', weaponId: 'zhangbaSpear', move: 5,
    stats: { maxHp: 30, str: 13, mag: 1, skill: 6, speed: 6, luck: 3, def: 11, res: 2 },
  },
  zhaoyun: {
    id: 'zhaoyun', name: '赵云', faction: 'shu', classId: 'lancer', weaponId: 'ironLance', move: 6,
    stats: { maxHp: 25, str: 9, mag: 1, skill: 12, speed: 13, luck: 7, def: 8, res: 3 },
  },
  caocao: {
    id: 'caocao', name: '曹操', faction: 'wei', classId: 'swordsman', weaponId: 'ironSword', move: 5,
    stats: { maxHp: 24, str: 8, mag: 6, skill: 10, speed: 9, luck: 8, def: 8, res: 5 },
  },
  sunjian: {
    id: 'sunjian', name: '孙坚', faction: 'wu', classId: 'heavy', weaponId: 'steelAxe', move: 5,
    stats: { maxHp: 26, str: 10, mag: 2, skill: 9, speed: 9, luck: 5, def: 9, res: 3 },
  },
};

export function unitById(id: string): UnitDef {
  const unit = UNITS[id];
  if (!unit) throw new Error(`Unknown unit: ${id}`);
  return unit;
}
