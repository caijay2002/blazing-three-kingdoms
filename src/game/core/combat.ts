import type { UnitStats, Weapon, WeaponKind } from './types';

/**
 * 近战三角：剑克斧、斧克枪、枪克剑。
 * 剑 → 斧 → 枪 → 剑 形成闭环。
 */
const MELEE_ADVANTAGE: Readonly<Partial<Record<WeaponKind, WeaponKind>>> = {
  sword: 'axe',
  axe: 'lance',
  lance: 'sword',
};

/**
 * 谋略三角：火计克王道、王道克妖术、妖术克火计。
 * 对应火纹的 元素 → 光 → 暗 → 元素。
 */
const MAGIC_ADVANTAGE: Readonly<Partial<Record<WeaponKind, WeaponKind>>> = {
  fire: 'royal',
  royal: 'dark',
  dark: 'fire',
};

/** 优势/劣势的固定修正值。 */
export const TRIANGLE_BONUS = { hit: 15, damage: 1 } as const;

export function isMagic(kind: WeaponKind): boolean {
  return kind === 'fire' || kind === 'royal' || kind === 'dark';
}

export interface TriangleResult {
  hit: number;
  damage: number;
}

/**
 * 武器三角修正。
 * - 弓不参与任何三角（独立于体系之外）
 * - 物理与谋略分属两套三角，互不克制
 * - 同系无关时返回 0 修正
 */
export function triangleBonus(attacker: WeaponKind, defender: WeaponKind): TriangleResult {
  if (attacker === 'bow' || defender === 'bow') return { hit: 0, damage: 0 };
  if (isMagic(attacker) !== isMagic(defender)) return { hit: 0, damage: 0 };

  const table = isMagic(attacker) ? MAGIC_ADVANTAGE : MELEE_ADVANTAGE;
  if (table[attacker] === defender) return { hit: TRIANGLE_BONUS.hit, damage: TRIANGLE_BONUS.damage };
  if (table[defender] === attacker) return { hit: -TRIANGLE_BONUS.hit, damage: -TRIANGLE_BONUS.damage };
  return { hit: 0, damage: 0 };
}

/** 攻击力：物理取 str，谋略取 mag，再加武器威力。 */
export function attackPower(unit: UnitStats, weapon: Weapon): number {
  const base = isMagic(weapon.kind) ? unit.mag : unit.str;
  return base + weapon.might;
}

/** 回避 = 速度 × 2 + 幸运 + 地形回避。 */
export function avoidance(unit: UnitStats, terrainAvoid = 0): number {
  return unit.speed * 2 + unit.luck + terrainAvoid;
}

export interface SupportBonus {
  hit: number;
  avoid: number;
  crit: number;
}

export interface CombatInput {
  attacker: UnitStats;
  attackerWeapon: Weapon;
  defender: UnitStats;
  /** 防御方武器；无武器（如平民）时传 undefined，不参与三角 */
  defenderWeapon?: Weapon;
  support?: SupportBonus;
  /** 士气修正，-20 ~ +20，直接计入命中 */
  morale?: number;
  /** 防御方地形防御加成 */
  terrainDef?: number;
  /** 防御方地形回避加成 */
  terrainAvoid?: number;
}

export interface CombatPreview {
  damage: number;
  hitRate: number;
  critRate: number;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * 计算一次攻击的期望结果（只给数值，不掷骰）。
 *
 * 命中 = 武器命中 + 技×2 + 幸运/2 − 敌方回避 + 三角 + 支援 + 士气
 * 必杀 = 武器必杀 + 技/2 − 敌方幸运 + 支援
 * 伤害 = 攻击力 − 防御 − 地形防御 + 三角伤害修正
 */
export function previewCombat(input: CombatInput): CombatPreview {
  const { attacker, attackerWeapon, defender, defenderWeapon } = input;
  const triangle = defenderWeapon
    ? triangleBonus(attackerWeapon.kind, defenderWeapon.kind)
    : { hit: 0, damage: 0 };

  const defense = (isMagic(attackerWeapon.kind) ? defender.res : defender.def) + (input.terrainDef ?? 0);
  const damage = Math.max(0, attackPower(attacker, attackerWeapon) - defense + triangle.damage);

  const hitRate = clamp(
    attackerWeapon.hit +
      attacker.skill * 2 +
      Math.floor(attacker.luck / 2) -
      avoidance(defender, input.terrainAvoid ?? 0) +
      triangle.hit +
      (input.support?.hit ?? 0) +
      (input.morale ?? 0),
    0,
    100,
  );

  const critRate = clamp(
    attackerWeapon.crit + Math.floor(attacker.skill / 2) - defender.luck + (input.support?.crit ?? 0),
    0,
    100,
  );

  return { damage, hitRate, critRate };
}
