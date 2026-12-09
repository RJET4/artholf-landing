// Where every circle should be for each "formation" of the orbit.
// Units are world units at z = 0: the screen spans -W..W and -H..H.

export type VP = { W: number; H: number; portrait: boolean };
export type Meta = { i: number; n: number; id: string; pillar: string; pk: number; pn: number };
export type Ctx = { pillar?: string; anchors?: Map<string, HTMLElement>; gather?: HTMLElement };
export type Target = {
  x: number; y: number; z: number;
  s: number;      // diameter
  o: number;      // opacity
  wob: number;    // idle drift amount
  hot?: boolean;  // can be hovered / clicked
  el?: HTMLElement; // land exactly on this element
};
export type FormationName = 'drift' | 'scatter' | 'rails' | 'pillar' | 'anchors' | 'ring' | 'globe' | 'dust' | 'gather';

const fract = (v: number) => v - Math.floor(v);
const rnd = (i: number, k: number) => fract(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);
const halton = (i: number, b: number) => {
  let f = 1, r = 0;
  while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); }
  return r;
};
const TAU = Math.PI * 2;
const GOLD = 2.39996;

const base = (i: number) => ({ bx: halton(i + 1, 2) * 2 - 1, by: halton(i + 1, 3) * 2 - 1, bz: rnd(i, 1) });

function dust(m: Meta, vp: VP): Target {
  const { bx, by, bz } = base(m.i);
  return { x: bx * vp.W * 2.3, y: by * vp.H * 2.3, z: -13 - bz * 7, s: 1.2, o: 0.2, wob: 0.35 };
}

export function formation(name: FormationName, m: Meta, vp: VP, t: number, ctx: Ctx): Target {
  const { W, H, portrait } = vp;
  const { bx, by, bz } = base(m.i);
  const k = portrait ? 0.62 : 1;

  switch (name) {
    case 'drift':
      return {
        // kept in the upper part of the screen so the small text at the bottom stays clear
        x: bx * W * (portrait ? 1.5 : 1.18), y: portrait ? by * H * 0.8 + H * 0.36 : (by * 0.74 + 0.36) * H,
        z: -7 + bz * 8, s: (1.0 + rnd(m.i, 2) * 1.35) * k, o: 1, wob: 0.42, hot: true,
      };

    case 'scatter': {
      // Thrown outwards and restless: the "before" picture.
      const a = rnd(m.i, 3) * TAU;
      const r = 0.92 + rnd(m.i, 4) * 0.8;
      return {
        x: Math.cos(a) * W * r * 1.25 + Math.sin(t * 0.9 + m.i) * 0.35,
        y: Math.sin(a) * H * r * 1.25 + Math.cos(t * 1.1 + m.i * 2) * 0.35,
        z: -9 + bz * 7, s: (0.5 + rnd(m.i, 2) * 1.2) * k, o: 0.38, wob: 0.55,
      };
    }

    case 'rails': {
      // Two tidy rows marching in opposite directions: the "after".
      const top = m.i % 2 === 0;
      const idx = Math.floor(m.i / 2);
      const per = Math.ceil(m.n / 2);
      const gap = 1.5 * k;
      const L = per * gap;
      const x = fract((idx * gap + t * 0.28 * (top ? 1 : -1)) / L) * L - L / 2;
      return { x, y: (top ? 1 : -1) * H * 0.86, z: 0, s: 1.05 * k, o: 1, wob: 0, hot: true };
    }

    case 'pillar': {
      if (m.pillar !== ctx.pillar) return { ...dust(m, vp), o: 0.14 };
      const fit = portrait ? 1 : Math.min(1, W / 6.7);
      const cx = portrait ? 0 : W * 0.5;
      const cy = portrait ? H * 0.36 : 0;
      if (m.pk === 0) return { x: cx, y: cy, z: 0.5, s: portrait ? Math.min(2.3, W * 1.25) : 3.3 * fit, o: 1, wob: 0.04, hot: true };
      const a = m.pk * GOLD + t * 0.07;
      const r = (1.75 + Math.sqrt(m.pk) * 0.44) * (portrait ? 0.72 : fit);
      return {
        x: cx + Math.cos(a) * r * 0.92, y: cy + Math.sin(a) * r, z: -0.4 - m.pk * 0.22,
        s: (0.8 + rnd(m.i, 5) * 0.6) * (portrait ? 0.7 : fit), o: 1, wob: 0.05, hot: true,
      };
    }

    case 'anchors': {
      const el = ctx.anchors?.get(m.id);
      if (el) return { x: 0, y: 0, z: 0, s: 1, o: 1, wob: 0, el, hot: true };
      return dust(m, vp);
    }

    case 'ring': {
      // A tilted orbit around the text in the middle.
      const a = (m.i / m.n) * TAU + t * 0.11;
      const rx = portrait ? W * 1.25 : Math.min(W * 0.93, H * 1.9);
      const ry = portrait ? H * 0.86 : H * 0.8;
      const depth = Math.sin(a);
      return { x: Math.cos(a) * rx, y: depth * ry, z: -depth * 2.2 - 1, s: 0.82 * k, o: 1, wob: 0.03, hot: true };
    }

    case 'globe': {
      // Circles spread over a turning sphere.
      const R = portrait ? W * 0.72 : Math.min(H * 0.86, W * 0.44);
      const cx = portrait ? 0 : W * 0.46;
      const cy = portrait ? H * 0.4 : 0;
      const phi = Math.acos(1 - (2 * (m.i + 0.5)) / m.n);
      const th = m.i * GOLD + t * 0.22;
      const sx = Math.sin(phi) * Math.cos(th), sy = Math.cos(phi), sz = Math.sin(phi) * Math.sin(th);
      return { x: cx + sx * R, y: cy + sy * R, z: sz * R - 1, s: R * 0.34, o: sz > -0.15 ? 1 : 0.28, wob: 0, hot: sz > 0 };
    }

    case 'gather': {
      const el = ctx.gather;
      if (!el) return dust(m, vp);
      return { x: 0, y: 0, z: 0, s: 1, o: ctx.anchors?.has(m.id) ? 1 : 0, wob: 0, el };
    }

    case 'dust':
    default:
      return dust(m, vp);
  }
}
