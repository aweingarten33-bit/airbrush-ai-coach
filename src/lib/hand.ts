/**
 * One-stroke handwriting, so a line can be drawn the way a finger would write it.
 * Letters from EMS Felix by Sheldon B. Michaels, after Felipa by Fontstage.
 * SIL Open Font License 1.1, https://openfontlicense.org
 * Each letter: [width, strokes], each stroke a flat list of x, y with y pointing up.
 */
const LETTERS: Record<string, [number, number[][]]> = {
  " ": [230, []],
  "'": [150, [[211, 794, 170, 611]]],
  "?": [
    558,
    [
      [198, 79, 164, 44, 208, 0, 239, 32, 198, 79],
      [
        180, 176, 167, 252, 195, 324, 268, 400, 343, 469, 397, 539, 425, 627, 413, 693, 369, 734,
        293, 731, 233, 696,
      ],
    ],
  ],
  W: [
    970,
    [
      [
        35, 403, 50, 495, 98, 592, 183, 652, 258, 665, 309, 639, 346, 567, 365, 472, 365, 120, 359,
        32, 413, 129, 504, 299, 586, 501, 630, 605, 674, 636, 639, 589, 627, 469, 630, 296, 662, 28,
        750, 192, 819, 331, 882, 472, 914, 567, 920, 624, 904, 646, 844, 646,
      ],
    ],
  ],
  a: [
    413,
    [
      [
        271, 425, 161, 432, 82, 397, 25, 296, 3, 167, 3, 66, 13, 16, 72, 76, 158, 195, 211, 284,
        252, 369, 271, 413, 227, 217, 205, 120, 198, 66, 192, 13, 255, 54, 365, 186, 413, 252,
      ],
    ],
  ],
  g: [
    334,
    [
      [
        -63, -167, -54, -167, 35, -170, 101, -151, 142, -110, 180, -19, 236, 435, 129, 438, 76, 410,
        25, 350, 0, 261, -16, 173, -22, 129, -22, 82, -16, 16, 41, 60, 113, 158, 170, 239, 208, 328,
        236, 397,
      ],
    ],
  ],
  h: [
    397,
    [
      [
        246, 759, 180, 759, 120, 731, 54, 643, 38, 545, 19, 425, 0, 280, -16, 164, -41, 22, 9, 139,
        82, 265, 154, 369, 211, 428, 236, 435, 246, 381, 217, 255, 192, 139, 176, 69, 167, 0, 258,
        79, 350, 186, 394, 255,
      ],
    ],
  ],
  i: [
    195,
    [
      [-35, 384, 16, 432, 41, 444, -3, 180, -22, 88, -22, 13, 54, 79, 113, 145, 198, 255],
      [66, 636, 66, 583, 57, 573],
    ],
  ],
  n: [
    447,
    [
      [
        -3, 391, 57, 441, 85, 460, 69, 384, 50, 252, 32, 161, 19, 76, 13, 22, 16, 6, 13, 72, 79,
        164, 129, 261, 186, 343, 246, 413, 277, 450, 293, 450, 302, 384, 277, 261, 255, 167, 236,
        94, 220, 3, 277, 50, 359, 135, 403, 198, 447, 255,
      ],
    ],
  ],
  o: [
    315,
    [
      [
        54, 3, 66, 3, 123, 32, 176, 91, 224, 180, 249, 271, 243, 359, 214, 406, 192, 450, 98, 406,
        38, 328, -3, 239, -9, 161, 3, 82, 22, 44, 54, 3,
      ],
    ],
  ],
  s: [
    318,
    [
      [
        261, 435, 202, 463, 151, 454, 101, 416, 82, 369, 101, 309, 148, 252, 189, 195, 214, 139,
        211, 88, 173, 41, 120, 9, 76, -3, 19, 22,
      ],
    ],
  ],
  t: [
    183,
    [
      [
        28, 504, 25, 444, -47, 438, 25, 447, 158, 450, 25, 447, 6, 274, -13, 158, -32, 88, -54, 3,
        19, 63, 110, 164, 176, 255,
      ],
    ],
  ],
};

export type Point = { x: number; y: number };

/** The strokes of one line of text, starting at 0,0 on the baseline, with y pointing down. */
export function writeLine(text: string): { strokes: Point[][]; width: number } {
  const strokes: Point[][] = [];
  let left = 0;
  for (const character of text) {
    const letter = LETTERS[character];
    if (!letter) continue;
    for (const flat of letter[1]) {
      const stroke: Point[] = [];
      for (let i = 0; i + 1 < flat.length; i += 2) {
        stroke.push({ x: left + (flat[i] ?? 0), y: -(flat[i + 1] ?? 0) });
      }
      strokes.push(stroke);
    }
    left += letter[0];
  }
  return { strokes, width: left };
}

/** Rounds the corners off a stroke and spaces its points evenly, `step` apart. */
export function smooth(stroke: Point[], step: number): Point[] {
  const at = (i: number) => stroke[Math.max(0, Math.min(stroke.length - 1, i))] as Point;
  const fine: Point[] = [at(0)];
  for (let i = 0; i < stroke.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let n = 1; n <= 8; n++) {
      const t = n / 8;
      const mix = (p: number, q: number, r: number, s: number) =>
        0.5 *
        (2 * q +
          (r - p) * t +
          (2 * p - 5 * q + 4 * r - s) * t * t +
          (3 * q - p - 3 * r + s) * t ** 3);
      fine.push({ x: mix(a.x, b.x, c.x, d.x), y: mix(a.y, b.y, c.y, d.y) });
    }
  }
  const even: Point[] = [at(0)];
  let gone = 0;
  for (let i = 1; i < fine.length; i++) {
    const from = fine[i - 1] as Point;
    const to = fine[i] as Point;
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    for (let d = step - gone; d <= length; d += step) {
      even.push({
        x: from.x + ((to.x - from.x) * d) / length,
        y: from.y + ((to.y - from.y) * d) / length,
      });
    }
    gone = (gone + length) % step;
  }
  return even;
}
