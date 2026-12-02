import { describe, expect, it } from 'vitest';
import { previewCombat, triangleBonus } from './combat';
import type { UnitStats, Weapon } from './types';

const sword: Weapon = { id: 'sword', name: '剑', kind: 'sword', might: 5, hit: 90, crit: 0, range: [1, 1], uses: 20 };
const axe: Weapon = { id: 'axe', name: '斧', kind: 'axe', might: 8, hit: 75, crit: 0, range: [1, 1], uses: 20 };
const lance: Weapon = { id: 'lance', name: '枪', kind: 'lance', might: 7, hit: 80, crit: 0, range: [1, 1], uses: 20 };
const bow: Weapon = { id: 'bow', name: '弓', kind: 'bow', might: 5, hit: 85, crit: 5, range: [2, 2], uses: 20 };
const fire: Weapon = { id: 'fire', name: '火计', kind: 'fire', might: 6, hit: 85, crit: 0, range: [1, 2], uses: 20 };
const royal: Weapon = { id: 'royal', name: '王道', kind: 'royal', might: 4, hit: 90, crit: 0, range: [1, 2], uses: 20 };

const attacker: UnitStats = { maxHp: 20, str: 8, mag: 2, skill: 8, speed: 8, luck: 5, def: 6, res: 3 };
const defender: UnitStats = { maxHp: 20, str: 6, mag: 2, skill: 6, speed: 8, luck: 5, def: 6, res: 3 };

describe('武器三角 · 近战', () => {
  it('剑克斧，获得命中 +15 / 伤害 +1', () => {
    expect(triangleBonus('sword', 'axe')).toEqual({ hit: 15, damage: 1 });
  });

  it('斧克枪', () => {
    expect(triangleBonus('axe', 'lance')).toEqual({ hit: 15, damage: 1 });
  });

  it('枪克剑，形成闭环', () => {
    expect(triangleBonus('lance', 'sword')).toEqual({ hit: 15, damage: 1 });
  });

  it('被克制时获得 -15 / -1', () => {
    expect(triangleBonus('axe', 'sword')).toEqual({ hit: -15, damage: -1 });
  });

  it('同系武器无修正', () => {
    expect(triangleBonus('sword', 'sword')).toEqual({ hit: 0, damage: 0 });
  });
});

describe('武器三角 · 边界', () => {
  it('弓不参与任何三角', () => {
    expect(triangleBonus('bow', 'sword')).toEqual({ hit: 0, damage: 0 });
    expect(triangleBonus('sword', 'bow')).toEqual({ hit: 0, damage: 0 });
  });

  it('物理与谋略互不克制', () => {
    expect(triangleBonus('fire', 'sword')).toEqual({ hit: 0, damage: 0 });
    expect(triangleBonus('sword', 'fire')).toEqual({ hit: 0, damage: 0 });
  });

  it('谋略三角：火计克王道', () => {
    expect(triangleBonus('fire', 'royal')).toEqual({ hit: 15, damage: 1 });
  });
});

describe('战斗预览', () => {
  it('剑攻枪（劣势）：枪克剑，命中与伤害都受惩罚', () => {
    // 攻击力 = 8 + 5 = 13；防御 6；三角 -1 → 伤害 6
    // 命中 = 90 + 8*2 + 5/2 - (8*2+5) - 15 = 72
    // 必杀 = 0 + 4 - 5 = -1 → 下限 0
    const result = previewCombat({ attacker, attackerWeapon: sword, defender, defenderWeapon: lance });
    expect(result.damage).toBe(6);
    expect(result.hitRate).toBe(72);
    expect(result.critRate).toBe(0);
  });

  it('防御方无武器时不触发三角', () => {
    const withTriangle = previewCombat({ attacker, attackerWeapon: sword, defender, defenderWeapon: axe });
    const without = previewCombat({ attacker, attackerWeapon: sword, defender });
    expect(without.damage).toBe(withTriangle.damage - 1);
  });

  it('地形防御会降低伤害，且不会为负', () => {
    const result = previewCombat({
      attacker, attackerWeapon: sword, defender, defenderWeapon: lance, terrainDef: 99,
    });
    expect(result.damage).toBe(0);
  });

  it('士气与支援命中叠加后仍被限制在 0-100', () => {
    const result = previewCombat({
      attacker, attackerWeapon: sword, defender, defenderWeapon: bow,
      morale: 20, support: { hit: 15, avoid: 0, crit: 0 },
    });
    expect(result.hitRate).toBeLessThanOrEqual(100);
    expect(result.hitRate).toBeGreaterThanOrEqual(0);
  });

  it('谋略攻击使用 mag 与 res', () => {
    const mage: UnitStats = { ...attacker, mag: 12, str: 3 };
    const result = previewCombat({ attacker: mage, attackerWeapon: fire, defender, defenderWeapon: royal });
    // 攻击力 12+6=18，res 3，三角 +1 → 16
    expect(result.damage).toBe(16);
  });
});
