import { Mesh, Program, Renderer, Texture, Triangle } from "ogl";

/** One picture turns to dust and the next settles in its place. */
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
  uniform sampler2D tFrom;
  uniform sampler2D tTo;
  uniform float uMix;
  varying vec2 vUv;
  float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  void main() {
    // Settles from the bottom up, with a grainy edge that lets go in the direction of the fall.
    float field = noise(vUv * 5.0) * 0.45 + noise(vUv * 22.0) * 0.2 + hash(floor(vUv * 420.0)) * 0.2;
    float edge = uMix * 1.9 - vUv.y * 0.75 - field * 0.95;
    float done = smoothstep(0.0, 0.16, edge);
    float loose = smoothstep(-0.28, 0.0, edge) * (1.0 - done);
    vec2 blown = (vec2(hash(floor(vUv * 260.0)), hash(floor(vUv * 260.0) + 3.0)) - vec2(0.5, 0.2)) * 0.09 * loose;
    vec3 colour = mix(texture2D(tFrom, vUv + blown).rgb, texture2D(tTo, vUv).rgb, done);
    colour = mix(colour, vec3(0.95, 0.96, 0.975), loose * (0.25 + 0.5 * hash(floor(vUv * 420.0) + 5.0)));
    gl_FragColor = vec4(colour, 1.0);
  }
`;

export async function startDissolve(canvas: HTMLCanvasElement, sources: string[], first: number) {
  const images = await Promise.all(
    sources.map(async (src) => {
      const image = new Image();
      image.src = src;
      await image.decode();
      return image;
    }),
  );
  const renderer = new Renderer({ canvas, dpr: 1, alpha: false, powerPreference: "low-power" });
  const gl = renderer.gl;
  const side = Math.min(800, Math.round(canvas.clientWidth * 2) || 800);
  renderer.setSize(side, side);
  canvas.style.width = canvas.style.height = "";
  const textures = images.map((image) => new Texture(gl, { image, generateMipmaps: false }));
  const uniforms = {
    tFrom: { value: textures[first] },
    tTo: { value: textures[first] },
    uMix: { value: 1 },
  };
  const program = new Program(gl, { vertex: VERTEX, fragment: FRAGMENT, uniforms });
  if (!gl.getProgramParameter(program.program, gl.LINK_STATUS)) throw new Error("no shader");
  const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

  let frame = 0;
  let shown = first;
  let wanted = first;
  let began = 0;
  function draw(now: number) {
    if (!began) began = now;
    const t = Math.min(1, (now - began) / 900);
    uniforms.uMix.value = t;
    renderer.render({ scene: mesh });
    if (t < 1) frame = requestAnimationFrame(draw);
    else {
      frame = 0;
      if (wanted !== shown) begin();
    }
  }
  function begin() {
    uniforms.tFrom.value = textures[shown];
    uniforms.tTo.value = textures[wanted];
    shown = wanted;
    began = 0;
    frame = requestAnimationFrame(draw);
  }
  frame = requestAnimationFrame(draw);

  return {
    show(next: number) {
      wanted = next;
      if (!frame && wanted !== shown) begin();
    },
    stop() {
      cancelAnimationFrame(frame);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
