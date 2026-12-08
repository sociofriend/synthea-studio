/* The app's 3D dhol (Dhol3DScene, DholRenderCoordinator) on three.js: barrel, skins, hoops and rope zigzag; the centre
   plays Dum, the skin Slap or Tak, the hoop Tik, the wood a knock. Skins glow and bounce on every stroke. */
import { Stage3D, THREE } from "./stage3d.js";

const rgb = (r, g, b) => new THREE.Color().setRGB(r, g, b, THREE.SRGBColorSpace);
// Grid rows of the dhol's strokes (DholStroke.row: Drum.gridOrder without the extras); a knock is the Rim row.
export const STROKE_ROW = { dum: 0, slide: 1, muted: 2, slap: 3, tak: 4, ka: 5, tik: 6, roll: 7, knock: 8 };
const GLOW = { center: rgb(.33, .64, 1), slap: rgb(.54, .43, .82), edge: rgb(.49, .7, .9), rim: rgb(.6, .9, .8), wood: rgb(.35, .2, .1) };

/** Mounts the dhol in `host`; `onStroke(row)` plays it. */
export function mountDhol(host, onStroke) {
  const LEN = 2.3, RAD = .96, H = LEN / 2;
  const wood = new THREE.MeshStandardMaterial({ color: rgb(.46, .29, .16), roughness: .45 }), skin = new THREE.MeshStandardMaterial({ color: rgb(.91, .88, .81), roughness: .7 });
  const center = new THREE.MeshStandardMaterial({ color: rgb(.82, .78, .7), roughness: .7 }), hoop = new THREE.MeshStandardMaterial({ color: rgb(.62, .65, .7), metalness: .75, roughness: .35 });
  const rope = new THREE.MeshStandardMaterial({ color: rgb(.93, .91, .86), roughness: .8 });
  const stage = new Stage3D(host, { fov: 60, radius: 1.62 * .88 / .9, direction: [.78, .06, .62], minFactor: .45, maxFactor: 1, onPointer(kind, e) {
    if (kind !== "down") return false;
    const h = stage.pick(e); if (!h) return false;
    let stroke;
    if (h.name === "centerSkin") stroke = "dum";
    else if (h.name === "frontSkin") { const c = h.object.worldToLocal(h.point.clone()); stroke = Math.hypot(c.x, c.z) < .65 ? "slap" : "tak"; }
    else if (h.name === "hoop" || h.name === "rearHoop") stroke = "tik";
    else if (h.name === "rearSkin") stroke = "tak";
    else stroke = "knock";
    strike(stroke); return true;
  } });
  const sc = stage.scene, root = new THREE.Group(); sc.add(root);
  const key = new THREE.PointLight(0xffffff, 1.2 * Math.PI / 2, 0, 0); key.position.set(3, 4, 4.5); sc.add(key);
  const rim = new THREE.PointLight(rgb(.5, .7, .95), .6 * Math.PI / 2, 0, 0); rim.position.set(-3.5, -2, -3); sc.add(rim);
  sc.add(new THREE.AmbientLight(0xffffff, .55 * Math.PI / 2));
  const cyl = (r, h, mat, name, x) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 64), mat); m.rotation.z = Math.PI / 2; m.position.x = x; m.name = name; root.add(m); return m; };
  const barrel = cyl(RAD, LEN, wood, "barrel", 0), front = cyl(RAD * .98, .04, skin, "frontSkin", H + .01), mid = cyl(RAD * .42, .046, center, "centerSkin", H + .015);
  cyl(RAD * .98, .04, skin, "rearSkin", -H - .01);
  for (const [x, name] of [[H, "hoop"], [-H, "rearHoop"]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(RAD * .99, .04, 12, 80), hoop); t.rotation.y = Math.PI / 2; t.position.x = x; t.name = name; root.add(t); }
  const r = RAD * 1.01, strut = (a, b) => { const d = new THREE.Vector3().subVectors(b, a), m = new THREE.Mesh(new THREE.CylinderGeometry(.016, .016, d.length(), 8), rope);
    m.position.addVectors(a, b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); m.name = "rope"; root.add(m); };
  const ring = (x, t) => new THREE.Vector3(x, Math.cos(t) * r, Math.sin(t) * r);
  for (let i = 0; i < 14; i++) { const t0 = i / 14 * Math.PI * 2, t1 = (i + .5) / 14 * Math.PI * 2, t2 = (i + 1) / 14 * Math.PI * 2; strut(ring(-H, t0), ring(H, t1)); strut(ring(H, t1), ring(-H, t2)); }

  let litUntil = 0, hitAt = -1, kind = null;
  function strike(stroke) {
    onStroke(STROKE_ROW[stroke]);
    const now = performance.now() / 1000; litUntil = now + .35; hitAt = now; kind = stroke;
    [center, skin, hoop, wood].forEach(m => m.emissive.setHex(0));
    if (["dum", "slide", "muted"].includes(stroke)) center.emissive.copy(GLOW.center);
    else if (stroke === "slap") skin.emissive.copy(GLOW.slap);
    else if (["tak", "ka", "roll"].includes(stroke)) skin.emissive.copy(GLOW.edge);
    else if (stroke === "tik") hoop.emissive.copy(GLOW.rim);
    else wood.emissive.copy(GLOW.wood);
    stage.animate(step);
  }
  // Skin bounce (scale to .9 in 30 ms, back in 80 ms), the Tik hop of the barrel, and the knock's lift (DholSceneModel).
  function step(t) {
    const a = t - hitAt, ease = u => 1 - (1 - u) * (1 - u);
    let s = 1, lift = 0;
    if (kind === "knock") lift = a < .08 ? .04 * ease(a / .08) : a < .2 ? .04 * (1 - ease((a - .08) / .12)) : 0;
    else if (kind === "tik") lift = a < .03 ? .025 * ease(a / .03) : a < .1 ? .025 * (1 - ease((a - .03) / .07)) : 0;
    else s = a < .03 ? 1 - .1 * ease(a / .03) : a < .11 ? .9 + .1 * ease((a - .03) / .08) : 1;
    front.scale.setScalar(s); mid.scale.setScalar(s); barrel.position.y = lift;
    if (t >= litUntil) [center, skin, hoop, wood].forEach(m => m.emissive.setHex(0));
    return t < litUntil || a < .2;
  }
  stage.draw();
  return { stage, strike };
}
