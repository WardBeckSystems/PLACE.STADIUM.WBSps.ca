/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The STADIUM (MIX ▸ STADIUM): an oval bowl, the field mown in stripes, and the stands that rise around it. The
 * listener is on the centre spot and faces the FRONT end.
 *
 *   where a position stands   Panned as in the ARENA: the angle around the centre spot is its direction, and the
 *                             distance is how much it is only there. The distance is also how LATE it is heard: sound
 *                             across a 120 × 80 m bowl at 343 m/s, at most about 0.17 s at the far end (shown while it
 *                             moves). When it moves while it plays, its delay glides: you hear it walk.
 *   how tall it stands        How loud (flat = OFF … +10 decibels).
 *
 * The TAP mixes (SUB MODULE - ENGINE.PLACE.WBSps.ca/rust/venues, /api/stadium) to wbs-stadium-mix. The rack, the faces and the hand
 * are the venue kit (src/modules/venue). This file is the place.
 *
 * Why: the user asked for it (user, 2026-12-06: "and stadium").
 *
 * Why a separate file: each place is its own module repository. Used by: src/app.ts (StadiumView).
 */

import { PlaceView } from '../../../../src/modules/venue/view';
import type { Place, V3, Draw } from '../../../../src/modules/venue/set';
import { textPicture } from '../../../../src/modules/venue/glow-pics';
import type { Format } from '../../../../src/modules/venue/client';

/** The half length (across the screen) and half width (into it) of the field, and its centre, in drawing metres. */
const HALF_LENGTH = 10, HALF_WIDTH = 6.5, CENTRE_DEPTH = 9.5;
/** The real half sizes of the bowl, in metres (FIELD in pan.rs of the TAP). Why: the delay. */
const REAL: [number, number] = [60, 40];
/** The speed of sound, metres per second. */
const SOUND = 343;
/** Gives position `slot` of `count` on a ring of radius `radius`, turned by `turn`. Why: the home positions. */
const ring = (slot: number, count: number, radius: number, turn: number): [number, number] => {
  const angle = (slot / count + turn) * Math.PI * 2;
  return [radius * Math.sin(angle), radius * Math.cos(angle)];
};
/** Gives an oval at height `height`, `halfSizes` field half sizes out. */
const oval = (halfSizes: number, height: number, pointCount = 90): V3[] => Array.from({ length: pointCount }, (_, pointIndex) => {
  const angle = (pointIndex / pointCount) * Math.PI * 2;
  return [Math.sin(angle) * HALF_LENGTH * halfSizes, height, CENTRE_DEPTH + Math.cos(angle) * HALF_WIDTH * halfSizes];
});
/** The speakers of each format: name, angle (degrees, 0 = FRONT), and the channel that lights it. */
const AZIMUTHS: Record<Format, [string, number, number][]> = {
  '2.0': [['L', -90, 0], ['R', 90, 1]],
  '4.0': [['L', -45, 0], ['R', 45, 1], ['Ls', -135, 2], ['Rs', 135, 3]],
  '5.1': [['L', -30, 0], ['R', 30, 1], ['C', 0, 2], ['Ls', -110, 4], ['Rs', 110, 5]],
};
/** Gives how late a position is heard, in milliseconds (the delay of the TAP). Why: shown while it moves. */
const lateMilliseconds = (panAcross: number, panDepth: number) => (Math.hypot(panAcross * REAL[0], panDepth * REAL[1]) / SOUND) * 1000;

/** The STADIUM place. Why: the venue kit draws and pans from it. */
export const STADIUM: Place = {
  key: 'stadium', name: 'STADIUM', cameraHeight: 14, cameraDepth: 16, hmax: 3.4, radius: 0.5, format0: '5.1',
  fit: [[-HALF_LENGTH * 1.55, 0, CENTRE_DEPTH], [HALF_LENGTH * 1.55, 0, CENTRE_DEPTH], [0, 6, CENTRE_DEPTH + HALF_WIDTH * 1.55], [0, -0.3, CENTRE_DEPTH - HALF_WIDTH * 1.55]],
  // The pan depth goes along the width of the field (into the screen), the pan across along its length.
  home: (positionIndex) => (positionIndex < 4 ? ring(positionIndex, 4, 0.25, 0.125) : positionIndex < 10 ? ring(positionIndex - 4, 6, 0.55, 0) : ring(positionIndex - 10, 6, 0.88, 1 / 12)),
  clamp: (panAcross, panDepth) => { const distance = Math.hypot(panAcross, panDepth); return distance > 1 ? [panAcross / distance, panDepth / distance] : [panAcross, panDepth]; },
  toWorld: (panAcross, panDepth) => [panAcross * HALF_LENGTH, CENTRE_DEPTH + panDepth * HALF_WIDTH],
  fromWorld: (worldAcross, worldDepth) => [worldAcross / HALF_LENGTH, (worldDepth - CENTRE_DEPTH) / HALF_WIDTH],
  speakers: (format) => AZIMUTHS[format].map(([speakerName, azimuth, channel]) => { const angle = (azimuth * Math.PI) / 180; return [speakerName, Math.sin(angle) * HALF_LENGTH * 1.18, 4.6, CENTRE_DEPTH + Math.cos(angle) * HALF_WIDTH * 1.18, channel]; }),
  moving: (position) => `${Math.round(lateMilliseconds(position.x, position.y))} ms`,
  drawFloor: ({ context: context, polygon: polygon, project: project, colours: colours, font, pixelRatio: devicePixelRatio, ppm: pixelsPerMetre }: Draw) => {
    // The stands, from the top tier down, and the track around the field.
    for (let tier = 6; tier >= 1; tier--) polygon(oval(1.08 + 0.07 * tier, 0.6 * tier), tier % 2 ? colours.seat : colours.edge);
    polygon(oval(1.08, 0.3), colours.edge);
    polygon(oval(1.04, 0), colours.floor);
    // The field, mown in stripes across it.
    const field = oval(1, 0);
    polygon(field, colours.field);
    const trace = (point: V3, pointIndex: number) => { const [screenAcross, screenDown] = project(point); if (pointIndex) context.lineTo(screenAcross, screenDown); else context.moveTo(screenAcross, screenDown); };
    context.save();
    context.beginPath(); field.forEach(trace); context.closePath(); context.clip();
    context.fillStyle = 'rgba(255,255,255,0.05)';
    for (let stripeAcross = -HALF_LENGTH; stripeAcross < HALF_LENGTH; stripeAcross += HALF_LENGTH / 5) {
      context.beginPath();
      ([[stripeAcross, 0, CENTRE_DEPTH - HALF_WIDTH], [stripeAcross + HALF_LENGTH / 10, 0, CENTRE_DEPTH - HALF_WIDTH], [stripeAcross + HALF_LENGTH / 10, 0, CENTRE_DEPTH + HALF_WIDTH], [stripeAcross, 0, CENTRE_DEPTH + HALF_WIDTH]] as V3[]).forEach(trace);
      context.fill();
    }
    // The lines: halfway, the centre circle.
    context.strokeStyle = 'rgba(255,255,255,0.45)'; context.lineWidth = devicePixelRatio;
    context.beginPath(); { const lineStart = project([0, 0, CENTRE_DEPTH - HALF_WIDTH]), lineEnd = project([0, 0, CENTRE_DEPTH + HALF_WIDTH]); context.moveTo(lineStart[0], lineStart[1]); context.lineTo(lineEnd[0], lineEnd[1]); }
    oval(0.16, 0, 48).forEach(trace);
    context.closePath(); context.stroke();
    context.restore();
    // The listener on the centre spot, facing FRONT.
    const [headAcross, headDown] = project([0, 0, CENTRE_DEPTH]), metre = pixelsPerMetre(CENTRE_DEPTH), headRadius = 0.45 * metre;
    context.fillStyle = colours.ink; context.beginPath(); context.ellipse(headAcross, headDown, headRadius, headRadius * 0.5, 0, 0, Math.PI * 2); context.fill();
    const [noseAcross, noseDown] = project([0, 0, CENTRE_DEPTH + 0.8]);
    context.beginPath(); context.moveTo(noseAcross, noseDown); context.lineTo(headAcross - headRadius * 0.5, headDown - headRadius * 0.1); context.lineTo(headAcross + headRadius * 0.5, headDown - headRadius * 0.1); context.closePath(); context.fill();
    const [frontAcross, frontDown] = project([0, 0.4, CENTRE_DEPTH + HALF_WIDTH * 1.06]);
    // A picture (#106): while the camera moves the floor is drawn on the set's canvas, where a text restyles the page.
    textPicture(context, 'FRONT', frontAcross, frontDown, font(0.7 * pixelsPerMetre(CENTRE_DEPTH + HALF_WIDTH)), colours.ink, 'bottom');
  },
};

/** The STADIUM view: the venue kit with this place. Why: src/app.ts builds it. */
export class StadiumView extends PlaceView {
  constructor(element: HTMLElement) {
    super(element, STADIUM, 'M456 STADIUM: an oval bowl. The angle round the centre spot is where it is heard from, how far away how late (sound crossing the field), how tall how loud. Drag a column to move it, drag its top (or the wheel) for its level');
  }
}
