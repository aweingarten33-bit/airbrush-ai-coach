import { Camera, Geometry, Mesh, Program, Renderer } from "ogl";

/**
 * Powder on a shaken plate. Sound makes a plate bend in standing waves, and loose powder walks to
 * the lines that stay still (Ernst Chladni, 1787). Every voice gets its own pair of waves, so
 * every voice makes its own figure. The powder only moves while there is sound.
 */
const VERTEX = /* glsl */ `
  attribute vec3 position;
  attribute float seed;
  uniform mat4 modelViewMatrix;
  uniform mat4 projectionMatrix;
  uniform float uPixel;
  uniform float uGrain;
  varying float vShade;
  void main() {
    vec4 seen = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * seen;
    float near = clamp((seen.z + 3.6) / 1.7, 0.0, 1.0);
    gl_PointSize = uPixel * uGrain * (0.75 + seed * 0.9) * mix(0.7, 1.5, near);
    vShade = mix(0.8, 1.0, near) * (0.84 + 0.16 * seed) + position.y * 0.5;
  }
`;
const FRAGMENT = /* glsl */ `
  precision mediump float;
  varying float vShade;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float soft = 1.0 - smoothstep(0.3, 0.5, d);
    gl_FragColor = vec4(vec3(0.95, 0.97, 1.0) * min(vShade, 1.04), 1.0) * soft;
  }
`;

/**
 * Waves of a round plate, for each voice: Maya, David, Rose, and the visitor.
 * How many petals, how many rings, and how strongly the rings pull against the petals.
 */
const WAVES: [number, number, number][] = [
  [6, 3, 0.6],
  [5, 4, 0.75],
  [8, 4, 0.55],
  [4, 2, 0.6],
];
const GRID = 180;

/** How far each spot of the plate swings, as a grid over -1 to 1. */
function figure([petals, rings, pull]: [number, number, number]) {
  const field = new Float32Array(GRID * GRID);
  for (let y = 0; y < GRID; y++)
    for (let x = 0; x < GRID; x++) {
      const [u, v] = [(x / (GRID - 1)) * 2 - 1, (y / (GRID - 1)) * 2 - 1];
      const r = Math.hypot(u, v);
      const around = Math.cos(petals * Math.atan2(v, u)) * Math.min(1, (r * 2.6) ** 2);
      field[y * GRID + x] =
        around * Math.sin(Math.PI * (r * rings * 0.9 + 0.1)) + pull * Math.cos(Math.PI * r * rings);
    }
  return field;
}

export type Sound = { level: number; voice: number };

export function startPlate(canvas: HTMLCanvasElement, hear: () => Sound) {
  const renderer = new Renderer({
    canvas,
    dpr: Math.min(window.devicePixelRatio || 1, 2),
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    powerPreference: "low-power",
  });
  const gl = renderer.gl;
  const camera = new Camera(gl, { fov: 32, near: 0.1, far: 20 });

  const count = window.innerWidth < 700 ? 14000 : 30000;
  const position = new Float32Array(count * 3);
  const scatter = (a: number) => {
    const r = Math.sqrt(Math.random()) * 0.99;
    const t = Math.random() * Math.PI * 2;
    position[a] = Math.cos(t) * r;
    position[a + 2] = Math.sin(t) * r;
  };
  const seed = new Float32Array(count);
  const lift = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    scatter(i * 3);
    seed[i] = Math.random();
  }
  const geometry = new Geometry(gl, {
    position: { size: 3, data: position, usage: gl.DYNAMIC_DRAW },
    seed: { size: 1, data: seed },
  });
  const uPixel = { value: renderer.dpr };
  const uGrain = { value: 1 };
  const program = new Program(gl, {
    vertex: VERTEX,
    fragment: FRAGMENT,
    uniforms: { uPixel, uGrain },
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  program.setBlendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  if (!gl.getProgramParameter(program.program, gl.LINK_STATUS)) throw new Error("no shader");
  const mesh = new Mesh(gl, { mode: gl.POINTS, geometry, program });
  mesh.frustumCulled = false;

  const figures = WAVES.map(figure);
  let frame = 0;
  let shown = false;
  let level = 0;
  let turn = 0;
  let turnGoal = 0;
  let width = 0;
  // The first time it is seen it settles into a figure by itself, then lies still.
  let hum = 1;

  function shake(field: Float32Array) {
    const reach = 0.02 + level * 0.045;
    for (let i = 0; i < count; i++) {
      const a = i * 3;
      let x = position[a] as number;
      let z = position[a + 2] as number;
      const gx = Math.max(1, Math.min(GRID - 2, Math.round(((x + 1) / 2) * (GRID - 1))));
      const gz = Math.max(1, Math.min(GRID - 2, Math.round(((z + 1) / 2) * (GRID - 1))));
      const at = gz * GRID + gx;
      const swing = field[at] as number;
      const size = Math.abs(swing);
      if (level > 0.02) {
        // Downhill towards the still lines, thrown about more where the plate swings more.
        // Close to a still line it rests where it lands, which is what builds a ridge.
        const pull = level * 0.2 * Math.max(0, 1 - 0.12 / (size + 0.001));
        const dx = ((field[at + 1] as number) - (field[at - 1] as number)) * swing;
        const dz = ((field[at + GRID] as number) - (field[at - GRID] as number)) * swing;
        const throwBy = reach * Math.min(1, size + 0.06);
        x += -dx * pull + (Math.random() - 0.5) * throwBy;
        z += -dz * pull + (Math.random() - 0.5) * throwBy;
        if (x * x + z * z > 0.99) scatter(a);
        else {
          position[a] = x;
          position[a + 2] = z;
        }
        if ((lift[i] as number) <= 0.001 && Math.random() < 0.16 * level) {
          lift[i] = (0.04 + size * 0.2) * level * (0.4 + (seed[i] as number));
        }
      }
      const up = (lift[i] as number) * 0.84;
      lift[i] = up;
      position[a + 1] = up;
    }
  }

  function draw() {
    frame = 0;
    if (!shown) return;
    const sound = hear();
    hum = Math.max(0, hum - 1 / 200);
    const wanted = Math.max(sound.level, hum > 0 ? 0.55 * Math.min(1, hum * 3) : 0);
    level += (wanted - level) * (wanted > level ? 0.5 : 0.14);
    if (level < 0.004) level = 0;
    shake(figures[sound.voice] ?? (figures[0] as Float32Array));
    const attribute = geometry.attributes["position"];
    if (attribute) attribute.needsUpdate = true;
    turn += (turnGoal - turn) * 0.06;
    place();
    renderer.render({ scene: mesh, camera });
    wake();
  }
  function place() {
    camera.position.set(Math.sin(turn) * 3.2, 2.5, Math.cos(turn) * 3.2);
    camera.lookAt([0, -0.06, 0]);
  }
  function wake() {
    if (!frame && shown) frame = requestAnimationFrame(draw);
  }
  function fit() {
    const box = canvas.getBoundingClientRect();
    if (!box.width || box.width === width) return;
    width = box.width;
    renderer.setSize(box.width, box.height);
    canvas.style.width = canvas.style.height = "";
    // Always fits the plate's width, whatever the shape of the box.
    const aspect = box.width / box.height;
    camera.perspective({ aspect, fov: Math.max(25, 32 / aspect) });
    uGrain.value = Math.max(1.15, Math.min(2, box.width / 420));
  }

  const move = (e: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    turnGoal = ((e.clientX - box.left) / box.width - 0.5) * 0.5;
  };
  const watch = new ResizeObserver(fit);
  watch.observe(canvas);
  const near = new IntersectionObserver((entries) => {
    shown = entries.some((e) => e.isIntersecting);
    wake();
  });
  near.observe(canvas);
  canvas.addEventListener("pointermove", move);
  fit();

  return () => {
    shown = false;
    cancelAnimationFrame(frame);
    watch.disconnect();
    near.disconnect();
    canvas.removeEventListener("pointermove", move);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
}
