// Colours, materials and small parts shared by the crew.
import { hex, mottle, region } from '../lib/texture.mjs';

export const SKIN = ['#c89a72', '#a8774e', '#7a5232', '#e0b892'];
export const STEEL = { base: '#c8ccd2', layers: [mottle(0.06)] };
export const STEEL_DARK = '#5a5e66';
export const WOOD = { base: '#6a4426', layers: [mottle(0.1)] };
export const GOLD = { base: '#e8b830', layers: [mottle(0.1, { scale: 2 })] };
export const BONE = { base: '#e6e0cc', layers: [mottle(0.08)] };

/** Horizontal stripes (a sailor's shirt): `color` on every other pair of rows. */
export const sailorStripes = (color, period = 2) => (c, { p }) => (Math.floor(p[1] / period) % 2 === 0 ? hex(color) : c);

/** A wide leather belt round the waist, `y` pixels up. */
export const belt = (color, y, h = 1) => region(color, ({ p, face }) => face !== 'top' && face !== 'bottom' && p[1] >= y && p[1] < y + h);

/** Gold buttons down the front of a coat. */
export const buttons = (color, { from, to, x = 0.5 }) => region(color, ({ p, face, i }) => face === 'front' && Math.abs(p[0]) < x + 0.5 && p[1] > from && p[1] < to && Math.round(p[1]) % 2 === 0 && i >= 0);
