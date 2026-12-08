/* A small 3D stage for the Learn instruments: the app's SceneKit camera (orbit arcball with inertia, pinch to zoom)
   on three.js. Draws only while something moves, so an idle instrument costs nothing. */
import * as THREE from "../vendor/three/three.module.min.js";
export { THREE };

/** The app's edgeToEdgeDistance: far enough that a sphere of `radius` fits the narrower side of the view. */
export function fitDistance(aspect, fov, radius) {
  const half = fov * Math.PI / 360, limiting = Math.min(half, Math.atan(Math.tan(half) * Math.max(.2, aspect))) * .88;
  return radius / Math.sin(limiting);
}

export class Stage3D {
  /** host: element to fill; opts: {fov, radius, direction:[x,y,z], minFactor, maxFactor, onPointer} */
  constructor(host, opts) {
    this.host = host; this.opts = opts;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.append(this.renderer.domElement);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(opts.fov, 1, .02, 30);
    this.dir = new THREE.Vector3(...opts.direction).normalize();
    this.dist = 3; this.spin = new THREE.Quaternion(); this.vel = { x: 0, y: 0 };
    this.animators = new Set(); this.raf = 0; this.ray = new THREE.Raycaster();
    this.resize(); new ResizeObserver(() => this.resize()).observe(host);
    this.bind();
  }
  resize() {
    const w = this.host.clientWidth, h = this.host.clientHeight; if (!w || !h) return;
    this.renderer.setSize(w, h, false); this.camera.aspect = w / h;
    this.base = fitDistance(w / h, this.opts.fov, this.opts.radius); this.dist = this.base;
    this.camera.updateProjectionMatrix(); this.place(); this.draw();
  }
  place() {
    const d = this.dir.clone().applyQuaternion(this.spin), up = new THREE.Vector3(0, 1, 0).applyQuaternion(this.spin);
    this.camera.position.copy(d.multiplyScalar(this.dist)); this.camera.up.copy(up); this.camera.lookAt(0, 0, 0);
  }
  /** Turns the view like SceneKit's arcball: horizontal drag about the camera's up, vertical about its right. */
  turn(dx, dy) {
    const s = 2 * Math.PI / Math.max(this.host.clientWidth, 200);
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(this.spin), right = new THREE.Vector3(1, 0, 0).applyQuaternion(this.spin);
    const q = new THREE.Quaternion().setFromAxisAngle(up, -dx * s).multiply(new THREE.Quaternion().setFromAxisAngle(right, -dy * s));
    this.spin.premultiply(q).normalize(); this.place();
  }
  zoom(f) { const o = this.opts; this.dist = Math.min(Math.max(this.dist * f, this.base * o.minFactor), this.base * o.maxFactor); this.place(); this.wake(); }
  reset() { this.spin.identity(); this.vel = { x: 0, y: 0 }; this.dist = this.base; this.place(); this.wake(); }
  /** What the pointer is over: the first hit object with a name, and the hit point. */
  pick(e) {
    const r = this.renderer.domElement.getBoundingClientRect(), p = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.ray.setFromCamera(p, this.camera);
    for (const hit of this.ray.intersectObjects(this.scene.children, true)) { let o = hit.object; while (o && !o.name) o = o.parent; if (o) return { name: o.name, object: o, point: hit.point, hit }; }
    return null;
  }
  bind() {
    const el = this.renderer.domElement, pts = new Map(); let pinch = 0;
    el.style.touchAction = "none";
    el.addEventListener("pointerdown", e => {
      el.setPointerCapture(e.pointerId);
      const own = this.opts.onPointer?.("down", e) === true;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY, own, t: performance.now() });
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); }
      this.vel = { x: 0, y: 0 };
    });
    el.addEventListener("pointermove", e => {
      const p = pts.get(e.pointerId); if (!p) return;
      if (p.own) { this.opts.onPointer?.("move", e); p.x = e.clientX; p.y = e.clientY; return; }
      if (pts.size === 2) { p.x = e.clientX; p.y = e.clientY; const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinch) this.zoom(pinch / d); pinch = d; return; }
      const dx = e.clientX - p.x, dy = e.clientY - p.y, now = performance.now(), dt = Math.max(now - p.t, 8);
      this.turn(dx, dy); this.vel = { x: dx / dt * 16, y: dy / dt * 16 }; p.x = e.clientX; p.y = e.clientY; p.t = now; this.wake();
    });
    const end = e => { const p = pts.get(e.pointerId); if (!p) return; pts.delete(e.pointerId); pinch = 0;
      if (p.own) this.opts.onPointer?.("up", e); else if (performance.now() - p.t > 80) this.vel = { x: 0, y: 0 }; this.wake(); };
    el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
    // Plain wheel scrolls the page; pinch on a trackpad (ctrl) or ⌘/Ctrl+wheel zooms.
    el.addEventListener("wheel", e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); this.zoom(Math.exp(e.deltaY * .01)); }, { passive: false });
    el.addEventListener("dblclick", () => this.reset());
  }
  /** Keeps drawing while an animator returns true or the view still glides. */
  animate(fn) { this.animators.add(fn); this.wake(); }
  wake() { if (!this.raf) this.raf = requestAnimationFrame(t => this.tick(t)); }
  tick(t) {
    this.raf = 0; let busy = false;
    if (Math.abs(this.vel.x) + Math.abs(this.vel.y) > .05) { this.turn(this.vel.x, this.vel.y); this.vel.x *= .92; this.vel.y *= .92; busy = true; }
    for (const fn of this.animators) if (fn(t / 1000)) busy = true; else this.animators.delete(fn);
    this.draw(); if (busy && !document.hidden) this.wake();
  }
  draw() { this.renderer.render(this.scene, this.camera); }
  dispose() { this.renderer.dispose(); this.renderer.domElement.remove(); }
}
