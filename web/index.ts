/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (1@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The STADIUM (MIX ▸ STADIUM; user, 2026-12-06: "and stadium"): an oval bowl, the field mown in stripes, the stands
 * rising round it; the listener on the centre spot facing the FRONT end.
 *
 *   where a position stands   panned as the ARENA: the angle round the centre spot is its direction, the distance
 *                             how much only there; and how far away it stands is how LATE it is heard: sound
 *                             crossing a 120 × 80 m bowl at 343 m/s, up to about 0.17 s at the far end (shown while
 *                             it is moved). Moved while it plays, its lateness glides: you hear it walk.
 *   how tall it stands        how loud (flat = OFF … +10 dB)
 *
 * The TAP mixes (PLACE.STAGE.WBSps.ca/rust/venues, /api/stadium) to wbs-stadium-mix. The rack, the faces and the hand are the venue kit
 * (src/modules/venue): this is the place.
 */

import { PlaceView } from '../../src/modules/venue/view';
import type { Place, V3, Draw } from '../../src/modules/venue/set';
import type { Format } from '../../src/modules/venue/client';

/** the field's half length (across the screen) and half width (into it), and its centre, in drawing metres; the
 *  real bowl (the TAP's pan.rs FIELD) for the lateness */
const A = 10, B = 6.5, ZC = 9.5;
const REAL: [number, number] = [60, 40];
const SOUND = 343;
const ring = (n: number, count: number, r: number, turn: number): [number, number] => {
  const a = (n / count + turn) * Math.PI * 2;
  return [r * Math.sin(a), r * Math.cos(a)];
};
const oval = (k: number, y: number, n = 90): V3[] => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2;
  return [Math.sin(a) * A * k, y, ZC + Math.cos(a) * B * k];
});
const AZ: Record<Format, [string, number, number][]> = {
  '2.0': [['L', -90, 0], ['R', 90, 1]],
  '4.0': [['L', -45, 0], ['R', 45, 1], ['Ls', -135, 2], ['Rs', 135, 3]],
  '5.1': [['L', -30, 0], ['R', 30, 1], ['C', 0, 2], ['Ls', -110, 4], ['Rs', 110, 5]],
};
/** how late a position is heard, ms (the TAP's delay_s) */
const lateMs = (x: number, y: number) => (Math.hypot(x * REAL[0], y * REAL[1]) / SOUND) * 1000;

export const STADIUM: Place = {
  key: 'stadium', name: 'STADIUM', camY: 14, z0: 16, hmax: 3.4, r: 0.5, format0: '5.1',
  fit: [[-A * 1.55, 0, ZC], [A * 1.55, 0, ZC], [0, 6, ZC + B * 1.55], [0, -0.3, ZC - B * 1.55]],
  // the y of the pan runs along the field's width (into the screen), x along its length (across)
  home: (k) => (k < 4 ? ring(k, 4, 0.25, 0.125) : k < 10 ? ring(k - 4, 6, 0.55, 0) : ring(k - 10, 6, 0.88, 1 / 12)),
  clamp: (x, y) => { const r = Math.hypot(x, y); return r > 1 ? [x / r, y / r] : [x, y]; },
  toWorld: (x, y) => [x * A, ZC + y * B],
  fromWorld: (X, Z) => [X / A, (Z - ZC) / B],
  speakers: (f) => AZ[f].map(([n, az, ch]) => { const a = (az * Math.PI) / 180; return [n, Math.sin(a) * A * 1.18, 4.6, ZC + Math.cos(a) * B * 1.18, ch]; }),
  moving: (p) => `${Math.round(lateMs(p.x, p.y))} ms`,
  drawFloor: ({ g, poly, P, c, font, dpr, ppm }: Draw) => {
    // the stands, top tier down, and the track round the field
    for (let i = 6; i >= 1; i--) poly(oval(1.08 + 0.07 * i, 0.6 * i), i % 2 ? c.seat : c.edge);
    poly(oval(1.08, 0.3), c.edge);
    poly(oval(1.04, 0), c.floor);
    // the field, mown in stripes across it
    const field = oval(1, 0);
    poly(field, c.field);
    g.save();
    g.beginPath(); field.forEach((p, i) => { const [x, y] = P(p); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); g.clip();
    g.fillStyle = 'rgba(255,255,255,0.05)';
    for (let x = -A; x < A; x += A / 5) {
      g.beginPath();
      ([[x, 0, ZC - B], [x + A / 10, 0, ZC - B], [x + A / 10, 0, ZC + B], [x, 0, ZC + B]] as V3[]).forEach((p, i) => { const [sx, sy] = P(p); if (i) g.lineTo(sx, sy); else g.moveTo(sx, sy); });
      g.fill();
    }
    // the lines: halfway, the centre circle
    g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = dpr;
    g.beginPath(); { const p = P([0, 0, ZC - B]), q = P([0, 0, ZC + B]); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); }
    oval(0.16, 0, 48).forEach((p, i) => { const [x, y] = P(p); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    g.closePath(); g.stroke();
    g.restore();
    // the listener on the centre spot, facing FRONT
    const [hx, hy] = P([0, 0, ZC]), m = ppm(ZC), hr = 0.45 * m;
    g.fillStyle = c.ink; g.beginPath(); g.ellipse(hx, hy, hr, hr * 0.5, 0, 0, Math.PI * 2); g.fill();
    const [nx, ny] = P([0, 0, ZC + 0.8]);
    g.beginPath(); g.moveTo(nx, ny); g.lineTo(hx - hr * 0.5, hy - hr * 0.1); g.lineTo(hx + hr * 0.5, hy - hr * 0.1); g.closePath(); g.fill();
    const [fx, fy] = P([0, 0.4, ZC + B * 1.06]);
    g.font = font(0.7 * ppm(ZC + B)); g.textAlign = 'center'; g.textBaseline = 'bottom'; g.fillText('FRONT', fx, fy);
  },
};

export class StadiumView extends PlaceView {
  constructor(el: HTMLElement) {
    super(el, STADIUM, 'M456 STADIUM: an oval bowl. The angle round the centre spot is where it is heard from, how far away how late (sound crossing the field), how tall how loud. Drag a column to move it, drag its top (or the wheel) for its level');
  }
}
