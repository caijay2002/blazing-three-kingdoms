/**
 * 兵种图标：程序化 SVG，48×48 逻辑坐标、160×160 光栅。
 *
 * 造型参考 GBA《烈火之剑》战斗动画的比例语言：
 * - 约 3 头身，躯干收紧、腿拉长
 * - 半侧身，一条腿在前，肩线略斜 —— 避免「证件照」式的绝对对称
 * - 背后大片披风撑开轮廓
 * - 武器夸张放大、压在身体之上，占画面三分之一
 * - 粗深描边（先画宽黑线、再叠细色芯），少色阶、高饱和
 *
 * 四个兵种共用同一副骨架，差异全部落在武器、头饰、体型宽度与披风形状上。
 * 阵营只换调色板，造型代码一份。
 */

export type UnitClassKind = 'swordsman' | 'lancer' | 'heavy' | 'archer';
export type IconSide = 'player' | 'enemy';

interface Palette {
  /** 袍服 / 甲胄主色 */
  main: string;
  /** 亮部、肩甲 */
  light: string;
  /** 暗部、裤腿 */
  dark: string;
  /** 头发或头巾 */
  hair: string;
  /** 披风 */
  cape: string;
}

const OUTLINE = '#241c14';
const SKIN = '#f2cda6';
const SKIN_DARK = '#c99b76';
const STEEL = '#f0f6fb';
const STEEL_SHADE = '#a8bac8';
const WOOD = '#8a5a30';
const WOOD_DARK = '#6b4220';
const GOLD = '#d8a83c';
const CLOTH_RED = '#b8342a';
const ARROW_SHAFT = '#cdb98f';
const BOWSTRING = '#e8dfc8';

const PALETTES: Readonly<Record<IconSide, Palette>> = {
  player: { main: '#2f6fae', light: '#59a0d8', dark: '#1a3f63', hair: '#241c14', cape: '#a8342a' },
  enemy: { main: '#b8842a', light: '#dcae52', dark: '#6f4a14', hair: '#8f3125', cape: '#4e3a24' },
};

const SHADOW = '<ellipse cx="20" cy="45" rx="10.5" ry="2.1" fill="#1a1410" opacity="0.22"/>';

/** 两腿：左腿在前、右腿稍后；小腿加深色靴筒与翻边。 */
function legs(p: Palette, width = 3.6): string {
  const outline = width + 2.4;
  const parts: string[] = [];
  for (const [x1, x2] of [[17.2, 15], [22.8, 24.8]] as const) {
    parts.push(
      `<line x1="${x1}" y1="28.6" x2="${x2}" y2="44.6" stroke="${OUTLINE}" stroke-width="${outline}" stroke-linecap="round"/>`,
      `<line x1="${x1}" y1="28.6" x2="${x2}" y2="44.6" stroke="${p.dark}" stroke-width="${width}" stroke-linecap="round"/>`,
    );
    const bx1 = x1 + (x2 - x1) * 0.6;
    const by1 = 28.6 + (44.6 - 28.6) * 0.6;
    parts.push(
      `<line x1="${bx1}" y1="${by1}" x2="${x2}" y2="44.6" stroke="${OUTLINE}" stroke-width="${outline + 0.2}" stroke-linecap="round"/>`,
      `<line x1="${bx1}" y1="${by1}" x2="${x2}" y2="44.6" stroke="#3a2a1c" stroke-width="${width + 0.1}" stroke-linecap="round"/>`,
      `<line x1="${bx1 - 0.9}" y1="${by1}" x2="${bx1 + 1}" y2="${by1}" stroke="${OUTLINE}" stroke-width="1.7" stroke-linecap="round"/>`,
      `<line x1="${bx1 - 0.9}" y1="${by1}" x2="${bx1 + 1}" y2="${by1}" stroke="#7a5532" stroke-width="0.65" stroke-linecap="round"/>`,
    );
  }
  return parts.join('');
}

/** 躯干：收腰梯形 + 三道甲片分线 + 铆钉 + 腰带扣。 */
function torso(p: Palette, shoulder = 6.6, waist = 5.4): string {
  return [
    `<path d="M${20 - shoulder} 19.4 L${20 + shoulder} 19.4 L${20 + waist} 28.8 L${20 - waist} 28.8 Z" fill="${p.main}" stroke="${OUTLINE}" stroke-width="2.2" stroke-linejoin="round"/>`,
    `<path d="M${20 - shoulder + 1.3} 20.3 L${20 + shoulder - 1.3} 20.3" stroke="${p.light}" stroke-width="1.5"/>`,
    `<path d="M${20 - shoulder + 0.9} 22.5 L${20 + shoulder - 0.9} 22.5" stroke="${OUTLINE}" stroke-width="0.45" opacity="0.5"/>`,
    `<path d="M${20 - shoulder + 1.1} 22.9 L${20 + shoulder - 1.1} 22.9" stroke="${p.light}" stroke-width="0.4" opacity="0.55"/>`,
    `<path d="M${20 - waist - 0.5} 24.5 L${20 + waist + 0.5} 24.5" stroke="${OUTLINE}" stroke-width="0.45" opacity="0.5"/>`,
    `<circle cx="${20 - waist + 1.1}" cy="23.6" r="0.42" fill="${GOLD}" opacity="0.85"/>`,
    `<circle cx="${20 + waist - 1.1}" cy="23.6" r="0.42" fill="${GOLD}" opacity="0.85"/>`,
    `<rect x="${20 - waist - 0.2}" y="25.2" width="${waist * 2 + 0.4}" height="3.1" rx="0.8" fill="${p.dark}" stroke="${OUTLINE}" stroke-width="1.2"/>`,
    `<rect x="18.7" y="25.7" width="2.6" height="2" rx="0.4" fill="${GOLD}" stroke="${OUTLINE}" stroke-width="0.5"/>`,
  ].join('');
}

/** 披风：从右肩垂到小腿；加褶皱暗线与下摆压边。 */
function cape(p: Palette): string {
  return [
    `<path d="M24.6 18.2 L34.2 26 L32.8 38 L23 39.2 L21.9 27.6 Z" fill="${p.cape}" stroke="${OUTLINE}" stroke-width="1.8" stroke-linejoin="round"/>`,
    `<path d="M27 20.8 L32 26.8 L31.2 35.4" fill="none" stroke="#ffffff" stroke-width="1.2" opacity="0.22"/>`,
    `<path d="M25.6 22.4 L24.5 37" stroke="#000000" stroke-width="0.5" opacity="0.22"/>`,
    `<path d="M29.2 25.2 L28.4 37.6" stroke="#000000" stroke-width="0.5" opacity="0.22"/>`,
    `<path d="M32 29 L31.4 37.4" stroke="#000000" stroke-width="0.45" opacity="0.18"/>`,
    `<path d="M23.2 37.9 L32.5 36.7" stroke="${OUTLINE}" stroke-width="0.7" opacity="0.45"/>`,
  ].join('');
}

/** 手臂胶囊。 */
function arm(p: Palette, x1: number, y1: number, x2: number, y2: number, width = 3): string {
  return [
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${OUTLINE}" stroke-width="${width + 2.4}" stroke-linecap="round"/>`,
    `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${p.main}" stroke-width="${width}" stroke-linecap="round"/>`,
  ].join('');
}

function head(cx = 20, cy = 11.9, r = 6.0): string {
  return [
    `<rect x="${cx - 2.1}" y="${cy + 4.6}" width="4.2" height="3.3" fill="${SKIN_DARK}"/>`,
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${SKIN}" stroke="${OUTLINE}" stroke-width="2"/>`,
    `<path d="M${cx - 3.1} ${cy + 4.2} A 3.8 3.8 0 0 0 ${cx + 3.1} ${cy + 4.2}" fill="none" stroke="${SKIN_DARK}" stroke-width="0.7" opacity="0.65"/>`,
    `<circle cx="${cx - r + 0.4}" cy="${cy + 0.6}" r="0.55" fill="${SKIN_DARK}" opacity="0.75"/>`,
  ].join('');
}

function eyes(y = 13, cx = 20): string {
  return [
    `<line x1="${cx - 3.2}" y1="${y}" x2="${cx - 1.9}" y2="${y}" stroke="${OUTLINE}" stroke-width="1.7" stroke-linecap="round"/>`,
    `<line x1="${cx + 0.7}" y1="${y}" x2="${cx + 2}" y2="${y}" stroke="${OUTLINE}" stroke-width="1.7" stroke-linecap="round"/>`,
  ].join('');
}

/** 剑客：束发髻 + 朱红发带，长剑带尖、斜指左下。 */
function swordsman(p: Palette): string {
  return [
    SHADOW,
    cape(p),
    legs(p),
    arm(p, 13.2, 21.2, 13.6, 26.4),
    torso(p),
    `<ellipse cx="13.2" cy="20" rx="2.6" ry="2.2" fill="${p.light}" stroke="${OUTLINE}" stroke-width="1.5"/>`,
    `<ellipse cx="26.8" cy="20" rx="2.6" ry="2.2" fill="${p.light}" stroke="${OUTLINE}" stroke-width="1.5"/>`,
    // 剑：黑色底三角 + 钢色剑身三角，带出剑尖
    `<polygon points="12.6,23.2 16.8,26.4 2.8,42.4" fill="${OUTLINE}" stroke="${OUTLINE}" stroke-width="1.6" stroke-linejoin="round"/>`,
    `<polygon points="13.3,24 15.8,25.7 4,41" fill="${STEEL}" stroke="none"/>`,
    `<line x1="11.2" y1="23.2" x2="16.8" y2="27" stroke="${OUTLINE}" stroke-width="4" stroke-linecap="round"/>`,
    `<line x1="11.2" y1="23.2" x2="16.8" y2="27" stroke="${GOLD}" stroke-width="2" stroke-linecap="round"/>`,
    `<line x1="14.6" y1="24.6" x2="17.2" y2="21" stroke="${OUTLINE}" stroke-width="3.2" stroke-linecap="round"/>`,
    `<line x1="14.6" y1="24.6" x2="17.2" y2="21" stroke="${WOOD_DARK}" stroke-width="1.4" stroke-linecap="round"/>`,
    arm(p, 26.2, 21, 25, 27),
    head(),
    `<path d="M13.7 11 A6.4 6.4 0 0 1 26.3 11 Q20 5.7 13.7 11 Z" fill="${p.hair}"/>`,
    `<circle cx="20" cy="4.6" r="2.2" fill="${p.hair}"/>`,
    `<line x1="14" y1="9.9" x2="26" y2="9.9" stroke="${CLOTH_RED}" stroke-width="1.9" stroke-linecap="round"/>`,
    eyes(),
  ].join('');
}

/** 枪兵：圆盔红缨，长枪压在身前、自左下斜贯右上。 */
function lancer(p: Palette): string {
  return [
    SHADOW,
    cape(p),
    legs(p),
    arm(p, 13.2, 21.2, 12, 26),
    torso(p),
    `<ellipse cx="13.2" cy="20" rx="2.6" ry="2.2" fill="${p.light}" stroke="${OUTLINE}" stroke-width="1.5"/>`,
    `<ellipse cx="26.8" cy="20" rx="2.6" ry="2.2" fill="${p.light}" stroke="${OUTLINE}" stroke-width="1.5"/>`,
    // 长枪：压在躯干之上，保证整根可见
    `<line x1="6.6" y1="45.4" x2="28.4" y2="9.4" stroke="${OUTLINE}" stroke-width="4.6" stroke-linecap="round"/>`,
    `<line x1="6.6" y1="45.4" x2="28.4" y2="9.4" stroke="${WOOD}" stroke-width="2.3" stroke-linecap="round"/>`,
    `<polygon points="32.4,3.2 30.6,9.9 27.4,8.2" fill="${STEEL}" stroke="${OUTLINE}" stroke-width="1.5" stroke-linejoin="round"/>`,
    `<path d="M28 10.4 Q24.6 13.2 23.4 16.6" fill="none" stroke="${CLOTH_RED}" stroke-width="2.3" stroke-linecap="round"/>`,
    arm(p, 26.2, 21, 28.6, 25.6),
    head(),
    `<path d="M13.5 12.2 A6.5 6.5 0 0 1 26.5 12.2 L26.5 9.6 Q20 5 13.5 9.6 Z" fill="${p.main}" stroke="${OUTLINE}" stroke-width="2" stroke-linejoin="round"/>`,
    `<path d="M20 5.2 Q20 2 23 1.6" fill="none" stroke="${CLOTH_RED}" stroke-width="2.5" stroke-linecap="round"/>`,
    eyes(13.6),
  ].join('');
}

/** 重兵：宽檐盔 + 双肩甲，巨斧扛于右肩外侧，体型最宽。 */
function heavy(p: Palette): string {
  return [
    '<ellipse cx="20" cy="45" rx="11.8" ry="2.1" fill="#1a1410" opacity="0.22"/>',
    `<path d="M25 18 L35.4 25.6 L34.4 37.8 L24.2 39 L22.8 27.4 Z" fill="${p.cape}" stroke="${OUTLINE}" stroke-width="1.8" stroke-linejoin="round"/>`,
    // 巨斧：柄在身体右侧外，斧刃朝右上张开
    `<line x1="28.4" y1="45" x2="35" y2="12" stroke="${OUTLINE}" stroke-width="5" stroke-linecap="round"/>`,
    `<line x1="28.4" y1="45" x2="35" y2="12" stroke="${WOOD_DARK}" stroke-width="2.6" stroke-linecap="round"/>`,
    `<path d="M35 11 C42 12 45.2 18.8 41.6 25 C37 21.6 34.6 15.4 33.6 12.2 Z" fill="${STEEL}" stroke="${OUTLINE}" stroke-width="2" stroke-linejoin="round"/>`,
    `<path d="M36.2 14 C40 16 42 19.4 41.2 22.6" fill="none" stroke="${STEEL_SHADE}" stroke-width="1.2" stroke-linecap="round"/>`,
    legs(p, 4.2),
    arm(p, 12.6, 21.4, 10.6, 27.4, 3.4),
    `<path d="M12 19 L28 19 L26.2 28.8 L13.8 28.8 Z" fill="${p.main}" stroke="${OUTLINE}" stroke-width="2.3" stroke-linejoin="round"/>`,
    `<path d="M13.9 20.4 L26.1 20.4 L25.5 25 L14.5 25 Z" fill="${p.light}" stroke="${OUTLINE}" stroke-width="1.2"/>`,
    `<rect x="13.6" y="25.2" width="12.8" height="3.3" rx="0.8" fill="${p.dark}" stroke="${OUTLINE}" stroke-width="1.2"/>`,
    `<ellipse cx="12.4" cy="20.2" rx="3.5" ry="2.9" fill="${p.light}" stroke="${OUTLINE}" stroke-width="1.7"/>`,
    `<ellipse cx="27.6" cy="20.2" rx="3.5" ry="2.9" fill="${p.light}" stroke="${OUTLINE}" stroke-width="1.7"/>`,
    arm(p, 27.2, 21.8, 29.4, 26.4, 3.4),
    head(20, 12, 6.3),
    `<path d="M13.2 11.6 A6.8 6.8 0 0 1 26.8 11.6 L28.2 13.8 L11.8 13.8 Z" fill="${p.main}" stroke="${OUTLINE}" stroke-width="2" stroke-linejoin="round"/>`,
    `<line x1="12.6" y1="13.8" x2="13.1" y2="17.4" stroke="${p.dark}" stroke-width="2.1" stroke-linecap="round"/>`,
    `<line x1="27.4" y1="13.8" x2="26.9" y2="17.4" stroke="${p.dark}" stroke-width="2.1" stroke-linecap="round"/>`,
    eyes(15),
  ].join('');
}

/** 弓手：软帽，左手持大弓，背后露出两支箭。 */
function archer(p: Palette): string {
  return [
    SHADOW,
    cape(p),
    `<path d="M12.8 3.2 Q1.4 24 12.8 44.8" fill="none" stroke="${OUTLINE}" stroke-width="4.8" stroke-linecap="round"/>`,
    `<path d="M12.8 3.2 Q1.4 24 12.8 44.8" fill="none" stroke="${WOOD}" stroke-width="2.5" stroke-linecap="round"/>`,
    `<line x1="12.8" y1="3.8" x2="12.8" y2="44.2" stroke="${BOWSTRING}" stroke-width="1.1"/>`,
    `<line x1="26.6" y1="20.4" x2="32" y2="7.8" stroke="${OUTLINE}" stroke-width="2.5" stroke-linecap="round"/>`,
    `<line x1="26.6" y1="20.4" x2="32" y2="7.8" stroke="${ARROW_SHAFT}" stroke-width="1.2" stroke-linecap="round"/>`,
    `<path d="M32 7.8 L34.8 5 L33.6 9.4 Z" fill="${CLOTH_RED}" stroke="${OUTLINE}" stroke-width="0.9"/>`,
    `<line x1="28.6" y1="19.6" x2="33.6" y2="9" stroke="${OUTLINE}" stroke-width="2.3" stroke-linecap="round"/>`,
    `<line x1="28.6" y1="19.6" x2="33.6" y2="9" stroke="${ARROW_SHAFT}" stroke-width="1.2" stroke-linecap="round"/>`,
    `<path d="M33.6 9 L36.4 6.2 L35.1 10.4 Z" fill="${CLOTH_RED}" stroke="${OUTLINE}" stroke-width="0.9"/>`,
    legs(p, 3.3),
    arm(p, 13.2, 21.4, 12, 26.6, 2.8),
    torso(p, 6.4, 5.8),
    `<path d="M14.8 21.4 L25.2 21.4" stroke="${p.light}" stroke-width="1.4"/>`,
    `<path d="M14.4 23.8 L25.6 23.8" stroke="${p.light}" stroke-width="1.4"/>`,
    arm(p, 26, 21.4, 27.2, 26.6, 2.8),
    head(),
    `<path d="M13.7 10.9 A6.3 6.3 0 0 1 26.3 10.9 Q20 5.7 13.7 10.9 Z" fill="${p.hair}"/>`,
    `<line x1="14.1" y1="10.1" x2="25.9" y2="10.1" stroke="${p.dark}" stroke-width="1.9" stroke-linecap="round"/>`,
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
 * 光栅 320×320（viewBox 仍是 48）——为细线、铆钉、褶皱留足采样密度；
 * 显示时缩到棋格内约 89px，缩小不会糊，放大也不会碎。
 */
export function unitIconSvg(kind: UnitClassKind, side: IconSide): string {
  const palette = PALETTES[side];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="320" height="320">${ART[kind](palette)}</svg>`;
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
