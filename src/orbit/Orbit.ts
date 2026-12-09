import * as THREE from 'three';
import type { Item } from '../content/projects';
import { formation, type Ctx, type FormationName, type Meta, type VP } from './formations';

const CAM_Z = 12;
const FOV = 35;

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity, uDim, uHover, uReady;
  uniform vec2 uUv;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv - 0.5;
    float d = length(p);
    float aa = fwidth(d) * 1.5;
    float mask = 1.0 - smoothstep(0.5 - aa, 0.5, d);
    vec2 uv = p * uUv / (1.0 + uHover * 0.1) + 0.5;
    vec3 c = texture2D(uMap, uv).rgb * uDim;
    c = mix(vec3(0.07), c, uReady);
    // thin rim so dark images still read as discs
    c += smoothstep(0.47, 0.5, d) * 0.06;
    gl_FragColor = vec4(c, mask * uOpacity);
    #include <colorspace_fragment>
  }
`;

type Node = {
  item: Item; meta: Meta; mesh: THREE.Mesh; mat: THREE.ShaderMaterial;
  x: number; y: number; z: number; s: number; o: number;
  rate: number; seed: number; attach: number; hover: number;
};

export class Orbit {
  onHover: (item: Item | null) => void = () => {};
  hovered: Item | null = null;

  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
  private nodes: Node[] = [];
  private vp: VP = { W: 1, H: 1, portrait: false };
  private name: FormationName = 'drift';
  private ctx: Ctx = {};
  private pointer = { x: 0, y: 0, tx: 0, ty: 0, active: false };
  private scrollVel = 0;
  private last = 0;
  private videos: HTMLVideoElement[] = [];
  // 1 = normal; lower values slow the drift and spin (used for 'Reduce Motion')
  private speed = 1;

  constructor(private canvas: HTMLCanvasElement, items: Item[], opts: { dpr: number; maxVideos: number; speed?: number }) {
    this.speed = opts.speed ?? 1;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(opts.dpr);
    this.renderer.setClearColor(0x000000, 0);
    this.camera.position.z = CAM_Z;

    const geo = new THREE.PlaneGeometry(1, 1);
    const loader = new THREE.TextureLoader();
    const counts: Record<string, number> = {};
    const totals: Record<string, number> = {};
    items.forEach((it) => (totals[it.pillar] = (totals[it.pillar] ?? 0) + 1));
    // lead items take slot 0 of their pillar
    const ordered = [...items].sort((a, b) => Number(b.lead) - Number(a.lead));
    const pk = new Map<string, number>();
    ordered.forEach((it) => { pk.set(it.id, counts[it.pillar] ?? 0); counts[it.pillar] = (counts[it.pillar] ?? 0) + 1; });

    items.forEach((item, i) => {
      const mat = new THREE.ShaderMaterial({
        vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, depthTest: false,
        uniforms: {
          uMap: { value: null }, uOpacity: { value: 0 }, uDim: { value: 1 }, uHover: { value: 0 },
          uReady: { value: 0 }, uUv: { value: new THREE.Vector2(1, 1) },
        },
      });
      const mesh = new THREE.Mesh(geo, mat);
      this.scene.add(mesh);
      const seed = Math.abs(Math.sin(i * 91.7) * 1000) % 1;
      this.nodes.push({
        item, mesh, mat, seed,
        meta: { i, n: items.length, id: item.id, pillar: item.pillar, pk: pk.get(item.id)!, pn: totals[item.pillar] },
        x: (seed - 0.5) * 2, y: (((seed * 7) % 1) - 0.5) * 2, z: -40, s: 0.4, o: 0,
        rate: 1.7 + seed * 1.5, attach: 0, hover: 0,
      });

      loader.load(item.img, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        // keep the still as the poster for the video circle
        if (!(mat.uniforms.uMap.value instanceof THREE.VideoTexture)) mat.uniforms.uMap.value = tex;
        mat.userData.still = tex;
        mat.userData.fadeIn = true;
      });
    });

    // start the loops once the stills are up, one after another
    const withVideo = this.nodes.filter((n) => n.item.video).slice(0, opts.maxVideos);
    withVideo.forEach((n, k) => window.setTimeout(() => this.attachVideo(n), 1800 + k * 450));
    this.resize();
  }

  private attachVideo(node: Node) {
    const video = document.createElement('video');
    video.muted = true; video.loop = true; video.playsInline = true; video.preload = 'auto';
    video.setAttribute('muted', ''); video.setAttribute('playsinline', '');
    video.src = node.item.video!;
    this.videos.push(video);
    const swap = () => {
      const tex = new THREE.VideoTexture(video);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true; // upload the frame we already have, even if playback pauses right after
      node.mat.uniforms.uMap.value = tex;
      const ar = video.videoWidth / video.videoHeight || 1;
      node.mat.uniforms.uUv.value.set(ar < 1 ? 1 : 1 / ar, ar < 1 ? ar : 1);
      node.mat.userData.fadeIn = true;
    };
    // only swap once a real frame has been decoded, so the circle never flashes black
    const v = video as HTMLVideoElement & { requestVideoFrameCallback?: (cb: () => void) => void };
    if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(() => swap());
    else video.addEventListener('timeupdate', swap, { once: true });
    video.play().catch(() => {});
  }

  setFormation(name: FormationName, ctx: Ctx = {}) {
    this.name = name;
    this.ctx = ctx;
  }

  setPointer(clientX: number, clientY: number) {
    this.pointer.tx = (clientX / window.innerWidth) * 2 - 1;
    this.pointer.ty = -((clientY / window.innerHeight) * 2 - 1);
    this.pointer.active = true;
  }
  clearPointer() { this.pointer.active = false; }
  setScrollVelocity(v: number) { this.scrollVel = v; }
  setPlaying(on: boolean) { this.videos.forEach((v) => (on ? v.play().catch(() => {}) : v.pause())); }

  resize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    const H = Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * CAM_Z;
    this.vp = { H, W: H * (w / h), portrait: w / h < 0.85 };
  }

  tick(time: number) {
    const dt = Math.min(0.05, Math.max(0.001, time - this.last));
    this.last = time;
    const { vp, pointer: P } = this;
    const iw = window.innerWidth, ih = window.innerHeight;
    P.x += (P.tx - P.x) * (1 - Math.exp(-dt * 5));
    P.y += (P.ty - P.y) * (1 - Math.exp(-dt * 5));
    const vel = THREE.MathUtils.clamp(this.scrollVel, -60, 60) * 0.004;

    let best: Node | null = null;
    let bestZ = -1e9;

    const st = time * this.speed;
    for (const n of this.nodes) {
      const T = formation(this.name, n.meta, vp, st, this.ctx);
      let tx = T.x, ty = T.y, ts = T.s;
      let ex = 0, ey = 0, es = 0;
      if (T.el) {
        const r = T.el.getBoundingClientRect();
        ex = ((r.left + r.width / 2) / iw * 2 - 1) * vp.W;
        ey = -((r.top + r.height / 2) / ih * 2 - 1) * vp.H;
        es = (r.width / ih) * 2 * vp.H;
        tx = ex; ty = ey; ts = es;
        n.attach = Math.min(1, n.attach + dt * 1.3);
      } else {
        n.attach = Math.max(0, n.attach - dt * 3);
        tx += Math.sin(st * 0.42 + n.seed * 40) * T.wob;
        ty += Math.cos(st * 0.36 + n.seed * 70) * T.wob;
      }

      const k = 1 - Math.exp(-dt * n.rate * (T.el ? 2.2 : 1));
      n.x += (tx - n.x) * k;
      n.y += (ty - n.y) * k;
      n.z += (T.z - n.z) * k;
      n.s += (ts - n.s) * k;
      n.o += (T.o - n.o) * (1 - Math.exp(-dt * 3.5));

      // once attached, lock to the element so it scrolls with the page exactly
      const a = n.attach * n.attach * (3 - 2 * n.attach);
      let x = n.x, y = n.y, s = n.s;
      if (T.el) { x += (ex - x) * a; y += (ey - y) * a; s += (es - s) * a; }

      // depth parallax from pointer + a little scroll inertia
      const depth = 0.12 + (n.z + 9) * 0.035;
      const free = 1 - a;
      x -= P.x * depth * free;
      y -= P.y * depth * free * 0.7;
      y += vel * (n.z + 10) * 0.12 * free;

      // hover test at this circle's depth
      const f = CAM_Z / (CAM_Z - n.z);
      const wasHover = this.hovered === n.item;
      if (P.active && T.hot && n.o > 0.6) {
        const px = (P.tx * vp.W) / f, py = (P.ty * vp.H) / f;
        if (Math.hypot(px - x, py - y) < s * 0.5 && n.z > bestZ) { best = n; bestZ = n.z; }
      }
      n.hover += ((wasHover ? 1 : 0) - n.hover) * (1 - Math.exp(-dt * 9));

      n.mesh.position.set(x, y, n.z);
      n.mesh.scale.setScalar(s * (1 + n.hover * 0.1));
      n.mesh.renderOrder = n.z + n.hover * 5;
      const u = n.mat.uniforms;
      u.uOpacity.value = n.o;
      u.uHover.value = n.hover;
      u.uDim.value = THREE.MathUtils.clamp(1 + n.z * 0.075, 0.2, 1) + n.hover * 0.15;
      if (n.mat.userData.fadeIn) u.uReady.value = Math.min(1, u.uReady.value + dt * 1.6);
      n.mesh.visible = n.o > 0.01;
    }

    const next = best ? (best as Node).item : null;
    if (next !== this.hovered) { this.hovered = next; this.onHover(next); }
    this.renderer.render(this.scene, this.camera);
  }
}
