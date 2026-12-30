import { Mesh, Program, Renderer, Texture, Triangle } from "ogl";

import { smooth, writeLine, type Point } from "@/lib/hand";

/**
 * A layer of powder on a dark table. Writing pushes it aside: the middle of a stroke shows the
 * table, and the edges pile up and catch the light. `depth` is a plain picture of how hard each
 * spot was pressed; the shader turns it into height, light and grain. Nothing is drawn unless
 * something changed.
 */
const VERTEX = /* glsl */ `
  attribute vec2 uv;
  attribute vec2 position;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const FRAGMENT = /* glsl */ `
  precision highp float;
  uniform sampler2D tDepth;
  uniform vec2 uSize;
  uniform float uPixel;
  uniform vec3 uLight;
  varying vec2 vUv;

  float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  float noise(vec2 p) {
    p = mat2(0.788, 0.616, -0.616, 0.788) * p;
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  // x: how bare the table is. y: how much powder was pushed here from the stroke beside it.
  vec2 pressed(vec2 p) {
    vec2 d = texture2D(tDepth, p / uSize).rg;
    float rough = noise(p * 0.13) * 0.5 + noise(p * 0.42) * 0.32 + noise(p * 1.1) * 0.18 - 0.5;
    d.x += rough * 0.34 * smoothstep(0.02, 0.4, d.x);
    d.y += rough * 0.22 * smoothstep(0.02, 0.4, d.y);
    return d;
  }
  float form(vec2 d) {
    float groove = smoothstep(0.12, 0.88, d.x);
    return smoothstep(0.0, 0.95, d.y) * 11.0 * (1.0 - groove) - groove * 7.0;
  }
  float height(vec2 p) {
    vec2 d = pressed(p);
    float loose = 1.0 - smoothstep(0.5, 0.8, d.x);
    float drift = noise(p * 0.0045 + 3.0) * 34.0 + noise(p.yx * 0.013) * 8.0 + noise(p * 0.05) * 0.7;
    float clumps = pow(noise(p.yx * 0.23 + 9.0), 5.0) * (0.35 + d.y * 4.0);
    float grain = noise(p * 0.85) * 0.26 + hash(floor(p * uPixel)) * 0.17;
    return form(d) + (drift + clumps + grain) * loose;
  }
  // Walks towards the light. Anything taller on the way casts a soft shadow.
  float shadow(vec2 p, float from) {
    vec2 way = normalize(uLight.xy);
    float rise = uLight.z / length(uLight.xy);
    float dark = 0.0;
    for (int i = 1; i <= 10; i++) {
      float far = float(i) * 1.9;
      float there = form(texture2D(tDepth, (p + way * far) / uSize).rg);
      dark = max(dark, (there - from - far * rise) / (1.5 + far * 0.22));
    }
    return clamp(dark, 0.0, 1.0);
  }
  void main() {
    vec2 p = vUv * uSize;
    vec2 d = pressed(p);
    float h = height(p);
    vec3 n = normalize(vec3(h - height(p + vec2(1.0, 0.0)), h - height(p + vec2(0.0, 1.0)), 1.55));
    vec3 light = normalize(uLight);
    float level = light.z;
    float slope = dot(n, light) - level;
    float shade = shadow(p, form(d));

    // Low side light: the flat layer is a soft grey, so slopes can go lighter and darker.
    vec3 powder = mix(vec3(0.875, 0.893, 0.92), vec3(1.0, 0.998, 0.99), smoothstep(0.0, 0.5, slope));
    powder = mix(powder, vec3(0.46, 0.525, 0.64), smoothstep(0.0, 0.85, -slope));
    powder = mix(powder, vec3(0.56, 0.62, 0.725), shade * 0.72);

    float bare = smoothstep(0.52, 0.74, d.x);
    float film = (1.0 - smoothstep(0.6, 0.95, d.x)) * noise(p * 0.3) * 0.75;
    float specks = smoothstep(0.8, 0.98, noise(p * 0.6) * 0.62 + hash(floor(p * uPixel) + 7.0) * 0.38);
    vec3 table = mix(vec3(0.055, 0.145, 0.3), vec3(0.75, 0.8, 0.88), clamp(film + specks * 0.5, 0.0, 0.8));
    table *= 1.0 - smoothstep(0.0, 1.0, shade) * (1.0 - smoothstep(0.7, 1.0, d.x)) * 0.55;

    vec3 colour = mix(powder, table, bare);
    // The layer thins out to nothing, so it has no edge: the page is the powder.
    float fade = smoothstep(0.0, 170.0, p.y + (noise(p * 0.012) - 0.5) * 70.0);
    colour = mix(vec3(1.0), colour, max(fade, max(bare, smoothstep(0.0, 0.5, d.y) * 0.8)));
    gl_FragColor = vec4(colour, 1.0);
  }
`;

const LEVELS = 12;

type Options = {
  canvas: HTMLCanvasElement;
  /** Where the words go, in the canvas's own CSS pixels. */
  place: () => { lines: string[]; left: number; top: number; width: number; height: number };
  still: boolean;
};

export function startPowder({ canvas, place, still }: Options) {
  const renderer = new Renderer({
    canvas,
    dpr: Math.min(window.devicePixelRatio || 1, 2),
    antialias: false,
    alpha: false,
    powerPreference: "low-power",
  });
  const gl = renderer.gl;
  const depth = document.createElement("canvas");
  const words = document.createElement("canvas");
  const depthPen = depth.getContext("2d");
  const wordsPen = words.getContext("2d");
  if (!depthPen || !wordsPen) throw new Error("no 2d canvas");

  const texture = new Texture(gl, { image: depth, generateMipmaps: false });
  const uniforms = {
    tDepth: { value: texture },
    uSize: { value: [1, 1] },
    uPixel: { value: 1 },
    uLight: { value: [-0.6, 0.6, 0.42] },
  };
  const program = new Program(gl, { vertex: VERTEX, fragment: FRAGMENT, uniforms });
  if (!gl.getProgramParameter(program.program, gl.LINK_STATUS)) throw new Error("no shader");
  const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

  let scale = 1;
  let brush = 20;
  let brushes: HTMLCanvasElement[][] = [];
  let path: Point[] = [];
  let written = 0;
  let began = 0;
  let frame = 0;
  let size = { width: 0, height: 0 };
  let trail: (Point & { at: number })[] = [];
  let last: Point | null = null;
  // The light starts low on the left and drifts after the pointer, so the surface is seen as deep.
  let light = still ? 0 : -0.55;
  let lightGoal = 0;

  // Red is the finger, green is the wider ring of powder it pushes aside. "lighten" keeps the
  // strongest press at each spot, so crossing strokes don't add up.
  function makeBrushes(radius: number) {
    const paint = (radius: number, top: number, colour: (n: number) => string) => {
      const disc = document.createElement("canvas");
      disc.width = disc.height = Math.ceil(radius * 2);
      const pen = disc.getContext("2d") as CanvasRenderingContext2D;
      const fill = pen.createRadialGradient(radius, radius, 0, radius, radius, radius);
      for (let s = 0; s <= 10; s++) {
        const t = s / 10;
        fill.addColorStop(t, colour(Math.round(255 * top * (1 - t * t * (3 - 2 * t)))));
      }
      pen.fillStyle = "#000";
      pen.fillRect(0, 0, disc.width, disc.height);
      pen.fillStyle = fill;
      pen.fillRect(0, 0, disc.width, disc.height);
      return disc;
    };
    return Array.from({ length: LEVELS }, (_, i) => {
      const top = (i + 1) / LEVELS;
      return [
        paint(radius, top, (n) => `rgb(${n},0,0)`),
        paint(radius * 2.1, top, (n) => `rgb(0,${n},0)`),
      ];
    });
  }
  function press(pen: CanvasRenderingContext2D, p: Point, level: number) {
    for (const disc of brushes[Math.max(0, Math.min(LEVELS - 1, level))] ?? []) {
      pen.drawImage(disc, p.x * scale - disc.width / 2, p.y * scale - disc.height / 2);
    }
  }

  function measure() {
    const box = canvas.getBoundingClientRect();
    if (box.width === size.width && box.height === size.height) return;
    size = { width: box.width, height: box.height };
    renderer.setSize(box.width, box.height);
    canvas.style.width = canvas.style.height = "";
    scale = Math.min(window.devicePixelRatio || 1, 1.5, 1500 / box.width);
    for (const c of [depth, words]) {
      c.width = Math.round(box.width * scale);
      c.height = Math.round(box.height * scale);
    }
    uniforms.uSize.value = [box.width, box.height];
    uniforms.uPixel.value = renderer.dpr;

    const { lines, left, top, width, height } = place();
    const set = lines.map(writeLine);
    // A line of this hand is about 960 units tall with its tails.
    const unit = Math.min(
      width / Math.max(...set.map((l) => l.width)),
      height / (960 * set.length),
    );
    brush = Math.max(9, unit * 78);
    brushes = makeBrushes(brush * scale);
    path = set.flatMap((line, i) =>
      line.strokes.flatMap((stroke) =>
        smooth(
          stroke.map((p) => ({
            x: left + p.x * unit,
            y: top + (i * 960 + 800) * unit + p.y * unit,
          })),
          Math.max(1.5, brush * 0.1),
        ),
      ),
    );
    wordsPen!.fillStyle = "#000";
    wordsPen!.fillRect(0, 0, words.width, words.height);
    wordsPen!.globalCompositeOperation = "lighten";
    const done = written;
    written = 0;
    // After a resize, or for anyone who prefers less motion, the words are simply there.
    write(still || done > 0 ? path.length : 0);
  }

  function write(upTo: number) {
    for (; written < upTo; written++) {
      const p = path[written];
      if (p) press(wordsPen!, p, LEVELS - 1);
    }
  }

  // A phone that can't keep up gets fewer pixels rather than a stutter.
  let slow = 0;
  let before = 0;
  function keepUp(now: number) {
    const took = now - before;
    before = now;
    if (took > 26 && took < 400) slow++;
    if (slow > 8 && renderer.dpr > 1) {
      slow = 0;
      renderer.dpr = Math.max(1, renderer.dpr * 0.7);
      renderer.setSize(size.width, size.height);
      canvas.style.width = canvas.style.height = "";
      uniforms.uPixel.value = renderer.dpr;
    }
  }

  function draw(now: number) {
    frame = 0;
    keepUp(now);
    if (!began) began = now;
    const t = Math.min(1, (now - began) / 1900);
    write(Math.floor(path.length * (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2)));

    trail = trail.filter((p) => now - p.at < 5000);
    depthPen!.globalCompositeOperation = "copy";
    depthPen!.drawImage(words, 0, 0);
    depthPen!.globalCompositeOperation = "lighten";
    for (const p of trail) {
      const age = (now - p.at) / 5000;
      press(depthPen!, p, Math.floor((LEVELS - 1) * (1 - age * age)));
    }
    light += (lightGoal - light) * 0.045;
    const turn = 2.36 - light * 0.75;
    uniforms.uLight.value = [Math.cos(turn) * 0.85, Math.sin(turn) * 0.85, 0.42];
    texture.needsUpdate = true;
    renderer.render({ scene: mesh });
    if (written < path.length || trail.length || Math.abs(lightGoal - light) > 0.004) wake();
  }
  function wake() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function move(e: PointerEvent) {
    const box = canvas.getBoundingClientRect();
    const p = { x: e.clientX - box.left, y: e.clientY - box.top };
    if (p.y < 0 || p.y > box.height) {
      last = null;
      return;
    }
    if (!still) lightGoal = (p.x / box.width - 0.5) * 1.6;
    const from = last ?? p;
    const steps = Math.ceil(Math.hypot(p.x - from.x, p.y - from.y) / (brush * 0.3)) || 1;
    const at = performance.now();
    for (let i = 1; i <= Math.min(steps, 60); i++) {
      const k = i / steps;
      trail.push({ x: from.x + (p.x - from.x) * k, y: from.y + (p.y - from.y) * k, at });
    }
    if (trail.length > 900) trail = trail.slice(-900);
    last = p;
    wake();
  }
  // On a phone there is no pointer, so scrolling is what moves the light.
  const scrolled = () => {
    if (still || window.scrollY > size.height) return;
    lightGoal = Math.min(1, (window.scrollY / size.height) * 2.2);
    wake();
  };
  const lift = () => {
    last = null;
  };
  const lost = (e: Event) => {
    e.preventDefault();
    canvas.dispatchEvent(new CustomEvent("powder-lost"));
  };

  const area = canvas.parentElement ?? canvas;
  area.addEventListener("pointermove", move);
  area.addEventListener("pointerdown", lift);
  area.addEventListener("pointerleave", lift);
  area.addEventListener("pointercancel", lift);
  canvas.addEventListener("webglcontextlost", lost);
  window.addEventListener("scroll", scrolled, { passive: true });
  const watch = new ResizeObserver(() => {
    measure();
    wake();
  });
  watch.observe(canvas);
  measure();
  draw(performance.now());

  return () => {
    cancelAnimationFrame(frame);
    watch.disconnect();
    window.removeEventListener("scroll", scrolled);
    area.removeEventListener("pointermove", move);
    area.removeEventListener("pointerdown", lift);
    area.removeEventListener("pointerleave", lift);
    area.removeEventListener("pointercancel", lift);
    canvas.removeEventListener("webglcontextlost", lost);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
}
