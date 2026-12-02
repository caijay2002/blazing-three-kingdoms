/**
 * 兵种图标：程序化 SVG，48×48 的 Q 版正面立绘。
 * 四个兵种共用同一套骨架（头/躯干/腿的比例一致），靠武器与头饰拉开识别度；
 * 阵营只换配色，造型不变。纯字符串拼接，无外部图片依赖。
 */

export type UnitClassKind = 'swordsman' | 'lancer' | 'heavy' | 'archer';
export type IconSide = 'player' | 'enemy';

interface Palette {
  /** 袍服主色 */
  main: string;
  /** 袍服亮部 / 甲片 */
  light: string;
  /** 袍服暗部 / 裤腿 */
  dark: string;
  /** 头发或头巾 */
  hair: string;
}

const OUTLINE = '#241c14';
const SKIN = '#f0c9a4';
const SKIN_DARK = '#c99b76';
const STEEL = '#f0f6fb';
const WOOD = '#8a5a30';
const WOOD_DARK = '#7a4a22';
const GOLD = '#c8952f';
const CLOTH_RED = '#b8342a';
const ARROW_SHAFT = '#c9b48a';
const BOWSTRING = '#e8dfc8';

const PALETTES: Readonly<Record<IconSide, Palette>> = {
  player: { main: '#2f6b9e', light: '#5089bd', dark: '#1b4160', hair: '#241c14' },
  enemy: { main: '#a8792c', light: '#cfa24a', dark: '#6b4a16', hair: '#8f3125' },
};

const SHADOW = '<ellipse cx="22" cy="44.6" rx="10.5" ry="2.4" fill="#1a1410" opacity="0.16"/>';

/** 两条腿的胶囊描边：先粗黑边再细色芯。 */
function legs(p: Palette, width = 4.2, spread = 0): string {
  const outline = width + 2.8;
  const list: string[] = [];
  for (const [x, dir] of [
    [18 - spread, -1],
    [26 + spread, 1],
  ] as const) {
    list.push(
      `<line x1="${x}" y1="32" x2="${x + dir}" y2="42.6" stroke="${OUTLINE}" stroke-width="${outline}" stroke-linecap="round"/>`,
      `<line x1="${x}" y1="32" x2="${x + dir}" y2="42.6" stroke="${p.dark}" stroke-width="${width}" stroke-linecap="round"/>`,
    );
  }
  return list.join('');
}

/** 躯干梯形 + 中缝 + 腰带。 */
function torso(p: Palette, top = 7, bottom = 9): string {
  return [
    `<path d="M${22 - top} 21.5 L${22 + top} 21.5 L${22 + bottom} 33 L${22 - bottom} 33 Z" fill="${p.main}" stroke="${OUTLINE}" stroke-width="2.2" stroke-linejoin="round"/>`,
    `<line x1="22" y1="21.5" x2="22" y2="33" stroke="${p.dark}" stroke-width="1.5"/>`,
    `<rect x="${22 - bottom}" y="28.6" width="${bottom * 2}" height="3.4" rx="1" fill="${p.dark}" stroke="${OUTLINE}" stroke-width="1.3"/>`,
  ].join('');
}

/** 手臂胶囊。 */
function arm(p: Palette, x1: number, y1: number, x2: number, y2: number, width = 3.6): string {
  return [
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${OUTLINE}" stroke-width="${width + 2.8}" stroke-linecap="round"/>`,
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${p.main}" stroke-width="${width}" stroke-linecap="round"/>`,
  ].join('');
}

function head(): string {
  return [
    `<rect x="19.4" y="18.6" width="5.2" height="4.2" fill="${SKIN_DARK}"/>`,
    `<circle cx="22" cy="14" r="8" fill="${SKIN}" stroke="${OUTLINE}" stroke-width="2.2"/>`,
  ].join('');
}

function eyes(y = 15.4): string {
  return [
    `<line x1="18.4" y1="${y}" x2="19.9" y2="${y}" stroke="${OUTLINE}" stroke-width="1.9" stroke-linecap="round"/>`,
    `<line x1="24.1" y1="${y}" x2="25.6" y2="${y}" stroke="${OUTLINE}" stroke-width="1.9" stroke-linecap="round"/>`,
  ].join('');
}

/** 剑客：束发髻 + 红发带，长剑斜举过肩。 */
function swordsman(p: Palette): string {
  return [
    SHADOW,
    `<line x1="27" y1="30" x2="42.5" y2="6" stroke="${OUTLINE}" stroke-width="7" stroke-linecap="round"/>`,
    `<line x1="27" y1="30" x2="42.5" y2="6" stroke="${STEEL}" stroke-width="3.8" stroke-linecap="round"/>`,
    `<line x1="25" y1="28" x2="31" y2="32" stroke="${OUTLINE}" stroke-width="4.6" stroke-linecap="round"/>`,
    `<line x1="25" y1="28" x2="31" y2="32" stroke="${GOLD}" stroke-width="2.1" stroke-linecap="round"/>`,
    `<line x1="27.4" y1="30.4" x2="24.8" y2="35" stroke="${OUTLINE}" stroke-width="4" stroke-linecap="round"/>`,
    `<line x1="27.4" y1="30.4" x2="24.8" y2="35" stroke="${WOOD_DARK}" stroke-width="1.9" stroke-linecap="round"/>`,
    legs(p),
    arm(p, 15.5, 24, 12.6, 32.5),
    torso(p),
    arm(p, 27.6, 23.5, 28.6, 30),
    head(),
    `<path d="M14.1 13.9 A8 8 0 0 1 29.9 13.9 Q22 8 14.1 13.9 Z" fill="${p.hair}"/>`,
    `<circle cx="22" cy="6.4" r="2.7" fill="${p.hair}"/>`,
    `<line x1="14.7" y1="12.6" x2="29.3" y2="12.6" stroke="${CLOTH_RED}" stroke-width="2.2" stroke-linecap="round"/>`,
    eyes(),
  ].join('');
}

/** 枪兵：圆盔红缨，长枪竖立护身。 */
function lancer(p: Palette): string {
  return [
    SHADOW,
    `<line x1="35" y1="44" x2="35" y2="9" stroke="${OUTLINE}" stroke-width="5.6" stroke-linecap="round"/>`,
    `<line x1="35" y1="44" x2="35" y2="9" stroke="${WOOD}" stroke-width="3.2" stroke-linecap="round"/>`,
    `<path d="M35 1 L40.2 10.8 L35 8.4 L29.8 10.8 Z" fill="${STEEL}" stroke="${OUTLINE}" stroke-width="1.9" stroke-linejoin="round"/>`,
    `<path d="M35 9.6 Q31.4 12.6 30.4 16" fill="none" stroke="${CLOTH_RED}" stroke-width="2.6" stroke-linecap="round"/>`,
    legs(p),
    arm(p, 15.5, 24, 12.4, 32),
    torso(p),
    arm(p, 27.8, 23.6, 33.8, 27),
    head(),
    `<path d="M13.9 14.2 A8.2 8.2 0 0 1 30.1 14.2 L30.1 11.2 Q22 5.6 13.9 11.2 Z" fill="${p.main}" stroke="${OUTLINE}" stroke-width="2.1" stroke-linejoin="round"/>`,
    `<path d="M22 6.2 Q22 2.4 25.6 1.4" fill="none" stroke="${CLOTH_RED}" stroke-width="3" stroke-linecap="round"/>`,
    eyes(),
  ].join('');
}

/** 重兵：宽肩护甲 + 宽檐盔，巨斧扛于肩上。 */
function heavy(p: Palette): string {
  return [
    `<ellipse cx="22" cy="44.6" rx="11.5" ry="2.4" fill="#1a1410" opacity="0.16"/>`,
    `<line x1="26" y1="38" x2="37.5" y2="9" stroke="${OUTLINE}" stroke-width="5.8" stroke-linecap="round"/>`,
    `<line x1="26" y1="38" x2="37.5" y2="9" stroke="${WOOD_DARK}" stroke-width="3" stroke-linecap="round"/>`,
    `<path d="M38 6 C45.5 9 46.6 16 43.6 22 C39 19.6 36.6 13.2 37 8.6 Z" fill="${STEEL}" stroke="${OUTLINE}" stroke-width="2" stroke-linejoin="round"/>`,
    `<path d="M38.6 10.4 C42 12.4 42.6 16.6 41.4 19.6" fill="none" stroke="#a8b6c2" stroke-width="1.2" stroke-linecap="round"/>`,
    legs(p, 4.8, 0.8),
    arm(p, 14.5, 24.5, 11.8, 33, 4),
    `<path d="M12.5 21 L31.5 21 L33 33.5 L11 33.5 Z" fill="${p.main}" stroke="${OUTLINE}" stroke-width="2.3" stroke-linejoin="round"/>`,
    `<path d="M15.2 22.4 L28.8 22.4 L28.2 27.6 L15.8 27.6 Z" fill="${p.light}" stroke="${OUTLINE}" stroke-width="1.3"/>`,
    `<rect x="11" y="28.8" width="22" height="3.8" rx="1" fill="${p.dark}" stroke="${OUTLINE}" stroke-width="1.3"/>`,
    `<ellipse cx="14.2" cy="22" rx="3.9" ry="3.1" fill="${p.light}" stroke="${OUTLINE}" stroke-width="1.8"/>`,
    `<ellipse cx="29.8" cy="22" rx="3.9" ry="3.1" fill="${p.light}" stroke="${OUTLINE}" stroke-width="1.8"/>`,
    arm(p, 28.5, 24.5, 31, 30, 4),
    head(),
    `<path d="M13.4 13.6 A8.4 8.4 0 0 1 30.6 13.6 L32 16 L12 16 Z" fill="${p.main}" stroke="${OUTLINE}" stroke-width="2.1" stroke-linejoin="round"/>`,
    `<line x1="13.1" y1="16" x2="13.7" y2="20.2" stroke="${p.dark}" stroke-width="2.4" stroke-linecap="round"/>`,
    `<line x1="30.9" y1="16" x2="30.3" y2="20.2" stroke="${p.dark}" stroke-width="2.4" stroke-linecap="round"/>`,
    eyes(17.6),
  ].join('');
}

/** 弓手：软帽，左手持弓，背上露出两支箭。 */
function archer(p: Palette): string {
  return [
    SHADOW,
    `<path d="M13.4 5 Q4.2 24 13.4 43" fill="none" stroke="${OUTLINE}" stroke-width="5" stroke-linecap="round"/>`,
    `<path d="M13.4 5 Q4.2 24 13.4 43" fill="none" stroke="${WOOD}" stroke-width="2.5" stroke-linecap="round"/>`,
    `<line x1="13.4" y1="5.6" x2="13.4" y2="42.4" stroke="${BOWSTRING}" stroke-width="1.2"/>`,
    `<line x1="27.5" y1="21" x2="32.6" y2="9.4" stroke="${OUTLINE}" stroke-width="2.8" stroke-linecap="round"/>`,
    `<line x1="27.5" y1="21" x2="32.6" y2="9.4" stroke="${ARROW_SHAFT}" stroke-width="1.4" stroke-linecap="round"/>`,
    `<path d="M32.6 9.4 L35.4 6.4 L34.2 10.6 Z" fill="${CLOTH_RED}" stroke="${OUTLINE}" stroke-width="0.9"/>`,
    `<line x1="29.4" y1="20.2" x2="34" y2="10.4" stroke="${OUTLINE}" stroke-width="2.6" stroke-linecap="round"/>`,
    `<line x1="29.4" y1="20.2" x2="34" y2="10.4" stroke="${ARROW_SHAFT}" stroke-width="1.3" stroke-linecap="round"/>`,
    `<path d="M34 10.4 L36.9 7.6 L35.5 11.6 Z" fill="${CLOTH_RED}" stroke="${OUTLINE}" stroke-width="0.9"/>`,
    legs(p, 3.8),
    arm(p, 15.5, 24, 13.2, 29, 3.4),
    `<path d="M15 21.5 L29 21.5 L31 33 L13 33 Z" fill="${p.main}" stroke="${OUTLINE}" stroke-width="2.2" stroke-linejoin="round"/>`,
    `<path d="M17.2 23.8 L26.8 23.8" stroke="${p.light}" stroke-width="1.7"/>`,
    `<path d="M16.5 26.6 L27.5 26.6" stroke="${p.light}" stroke-width="1.7"/>`,
    `<rect x="13" y="28.6" width="18" height="3.4" rx="1" fill="${p.dark}" stroke="${OUTLINE}" stroke-width="1.3"/>`,
    arm(p, 28, 24, 30.5, 30.5, 3.4),
    head(),
    `<path d="M14 13.6 A8 8 0 0 1 30 13.6 Q22 7.4 14 13.6 Z" fill="${p.hair}"/>`,
    `<line x1="14.4" y1="12.8" x2="29.6" y2="12.8" stroke="${p.dark}" stroke-width="2.2" stroke-linecap="round"/>`,
    eyes(),
  ].join('');
}

const ART: Readonly<Record<UnitClassKind, (p: Palette) => string>> = {
  swordsman,
  lancer,
  heavy,
  archer,
};

const KIND_ORDER: readonly UnitClassKind[] = ['swordsman', 'lancer', 'heavy', 'archer'];
const SIDE_ORDER: readonly IconSide[] = ['player', 'enemy'];

/**
 * 生成一张兵种图标的 SVG 源码。
 * 光栅尺寸取 160×160（而非 viewBox 的 48），保证在棋格内放大显示时不糊。
 */
export function unitIconSvg(kind: UnitClassKind, side: IconSide): string {
  const palette = PALETTES[side];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="160" height="160">${ART[kind](palette)}</svg>`;
}

/** 纹理 key，用于在 TextureManager 中取图。 */
export function unitIconKey(kind: UnitClassKind, side: IconSide): string {
  return `unit-${kind}-${side}`;
}

function toDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** 预加载清单：4 兵种 × 2 阵营。 */
export const UNIT_ICONS: readonly { key: string; uri: string }[] = KIND_ORDER.flatMap((kind) =>
  SIDE_ORDER.map((side) => ({
    key: unitIconKey(kind, side),
    uri: toDataUri(unitIconSvg(kind, side)),
  })),
);

const CLASS_KIND: Readonly<Record<string, UnitClassKind>> = {
  swordsman: 'swordsman',
  swordmaster: 'swordsman',
  lancer: 'lancer',
  dragonLancer: 'lancer',
  rider: 'lancer',
  lightCavalry: 'lancer',
  heavy: 'heavy',
  tigerGuard: 'heavy',
  archer: 'archer',
  marksman: 'archer',
};

/** 职业 → 图标造型。尚未绘制专属造型的职业回退到剑客。 */
export function iconKindForClass(classId: string): UnitClassKind {
  return CLASS_KIND[classId] ?? 'swordsman';
}
