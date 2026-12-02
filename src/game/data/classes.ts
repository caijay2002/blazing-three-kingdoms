import type { WeaponKind } from '../core/types';

export type Tier = 0 | 1 | 2;

export interface ClassDef {
  id: string;
  name: string;
  /** 0 = 基础，1 = 一转，2 = 二转 / 专属 */
  tier: Tier;
  /** 一转来源职业 */
  promotedFrom?: string;
  /** 可用武器类型 */
  weaponKinds: readonly WeaponKind[];
  /** 移动力 */
  move: number;
}

/** 八条职业线。骨架阶段先定义基础与一转，二转后续补全。 */
export const CLASSES: Readonly<Record<string, ClassDef>> = {
  swordsman: { id: 'swordsman', name: '剑客', tier: 0, weaponKinds: ['sword'], move: 5 },
  swordmaster: { id: 'swordmaster', name: '剑豪', tier: 1, promotedFrom: 'swordsman', weaponKinds: ['sword'], move: 6 },
  lancer: { id: 'lancer', name: '枪兵', tier: 0, weaponKinds: ['lance'], move: 5 },
  dragonLancer: { id: 'dragonLancer', name: '龙枪骑', tier: 1, promotedFrom: 'lancer', weaponKinds: ['lance'], move: 7 },
  heavy: { id: 'heavy', name: '重兵', tier: 0, weaponKinds: ['axe'], move: 5 },
  tigerGuard: { id: 'tigerGuard', name: '虎卫', tier: 1, promotedFrom: 'heavy', weaponKinds: ['axe'], move: 5 },
  archer: { id: 'archer', name: '弓手', tier: 0, weaponKinds: ['bow'], move: 5 },
  marksman: { id: 'marksman', name: '神射', tier: 1, promotedFrom: 'archer', weaponKinds: ['bow'], move: 6 },
  rider: { id: 'rider', name: '骑兵', tier: 0, weaponKinds: ['lance', 'sword'], move: 7 },
  lightCavalry: { id: 'lightCavalry', name: '轻骑', tier: 1, promotedFrom: 'rider', weaponKinds: ['lance', 'sword'], move: 8 },
  strategist: { id: 'strategist', name: '谋士', tier: 0, weaponKinds: ['fire', 'royal', 'dark'], move: 5 },
  militaryAdvisor: { id: 'militaryAdvisor', name: '军师', tier: 1, promotedFrom: 'strategist', weaponKinds: ['fire', 'royal', 'dark'], move: 6 },
  healer: { id: 'healer', name: '医者', tier: 0, weaponKinds: ['royal'], move: 5 },
  physician: { id: 'physician', name: '名医', tier: 1, promotedFrom: 'healer', weaponKinds: ['royal'], move: 6 },
  dancer: { id: 'dancer', name: '舞者', tier: 0, weaponKinds: [], move: 6 },
  celestial: { id: 'celestial', name: '天女', tier: 1, promotedFrom: 'dancer', weaponKinds: [], move: 7 },
};

export function classById(id: string): ClassDef {
  const cls = CLASSES[id];
  if (!cls) throw new Error(`Unknown class: ${id}`);
  return cls;
}

export function promotionsOf(classId: string): ClassDef[] {
  return Object.values(CLASSES).filter((cls) => cls.promotedFrom === classId);
}
