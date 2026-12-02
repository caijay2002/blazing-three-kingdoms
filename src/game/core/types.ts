/**
 * 共享类型定义。
 * 这一层不依赖 Phaser，保证 core 逻辑可被单元测试直接引用。
 */

/** 武器大类。近战三系构成三角，谋略三系构成第二套三角，弓独立。 */
export type WeaponKind = 'sword' | 'axe' | 'lance' | 'bow' | 'fire' | 'royal' | 'dark';

/** 单位八维。物理用 str/def，谋略用 mag/res。 */
export interface UnitStats {
  maxHp: number;
  str: number;
  mag: number;
  skill: number;
  speed: number;
  luck: number;
  def: number;
  res: number;
}

export interface Weapon {
  id: string;
  name: string;
  kind: WeaponKind;
  /** 威力 */
  might: number;
  /** 基础命中 */
  hit: number;
  /** 基础必杀 */
  crit: number;
  /** 射程 [最小, 最大] */
  range: readonly [number, number];
  /** 耐久 */
  uses: number;
}

/** 士气与支援共用的加成结构。 */
export interface Bonus {
  hit: number;
  avoid: number;
  crit: number;
}
