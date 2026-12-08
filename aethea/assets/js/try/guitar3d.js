/* The app's 3D acoustic guitar (Guitar3DScene, Guitar3DGeometry(+Strings), Guitar3DHeadstock, Guitar3DMaterials,
   GuitarRenderCoordinator) on three.js: same shapes and sizes, sunburst top, six strings that glow and shake when
   plucked, a fret from where you touch, and strums across the strings. */
import { Stage3D, THREE } from "./stage3d.js";
import { spectrum } from "./visualizer.js";

const YO = .94, FOV = 58;
export const STRINGS = [40, 45, 50, 55, 59, 64];                 // GuitarString.midiNote, low E to high E
const THICK = [.0036, .003, .0026, .0022, .0019, .0016];
const rgb = (r, g, b) => new THREE.Color().setRGB(r, g, b, THREE.SRGBColorSpace);
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .5, ...o });
const CREAM = rgb(.95, .93, .88);

/** Fret (1…20) at a point along the speaking string, or 0 in the open plucking zone (Guitar3DGeometry.fret). */
export function fretAt(y) {
  const nut = 2.3 - YO, scale = 1.95, f20 = nut - (1 - 2 ** (-20 / 12)) * scale;
  if (!(y > f20 && y < nut)) return 0;
  return Math.min(Math.max(Math.ceil(-12 * Math.log2(Math.max(.05, 1 - (nut - y) / scale))), 1), 20);
}

function sunburst() {
  const c = document.createElement("canvas"); c.width = c.height = 512; const x = c.getContext("2d");
  const g = x.createRadialGradient(256, 292, 0, 256, 292, 280);
  [[0, "rgb(18,115,245)"], [.4, "rgb(8,56,166)"], [.72, "rgb(5,20,71)"], [1, "rgb(5,8,15)"]].forEach(([o, col]) => g.addColorStop(o, col));
  x.fillStyle = "rgb(5,8,15)"; x.fillRect(0, 0, 512, 512); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function bodyShape() {
  const s = new THREE.Shape(), y = v => v - YO;
  s.moveTo(0, y(-.96));
  s.bezierCurveTo(.45, y(-.96), .72, y(-.78), .72, y(-.52)); s.bezierCurveTo(.72, y(-.22), .52, y(-.12), .48, y(.02));
  s.bezierCurveTo(.44, y(.14), .56, y(.22), .56, y(.34)); s.bezierCurveTo(.56, y(.48), .38, y(.56), .2, y(.56));
  s.lineTo(.16, y(.68)); s.lineTo(-.16, y(.68));
  s.bezierCurveTo(-.36, y(.68), -.56, y(.52), -.56, y(.34)); s.bezierCurveTo(-.56, y(.22), -.44, y(.14), -.48, y(.02));
  s.bezierCurveTo(-.52, y(-.12), -.72, y(-.22), -.72, y(-.52)); s.bezierCurveTo(-.72, y(-.78), -.45, y(-.96), 0, y(-.96));
  return s;
}
const mesh = (geo, mat, pos, name, rot) => { const m = new THREE.Mesh(geo, mat); if (pos) m.position.set(...pos); if (rot) m.rotation.set(...rot); if (name) m.name = name; return m; };
function segment(a, b, r, mat) {
  const d = new THREE.Vector3().subVectors(b, a), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 8), mat);
  m.position.addVectors(a, b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return m;
}

function build(root) {
  const wood = std(rgb(.03, .04, .07), { roughness: .3 });
  // Body: dark wood sides and back, the sunburst top on the front, a cream binding along the edge.
  const shape = bodyShape(), body = mesh(new THREE.ExtrudeGeometry(shape, { depth: .28, bevelEnabled: false, curveSegments: 48 }), wood, [0, 0, -.14], "body");
  root.add(body);
  const top = new THREE.ShapeGeometry(shape, 48), uv = top.attributes.uv, p = top.attributes.position;
  top.computeBoundingBox(); const bb = top.boundingBox;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) - bb.min.x) / (bb.max.x - bb.min.x), (p.getY(i) - bb.min.y) / (bb.max.y - bb.min.y));
  const topMat = std(0xffffff, { map: sunburst(), roughness: .25 });
  root.add(mesh(top, topMat, [0, 0, .1405], "body"));
  const edge = new THREE.Line(new THREE.BufferGeometry().setFromPoints(shape.getPoints(96).map(v => new THREE.Vector3(v.x, v.y, .141))), new THREE.LineBasicMaterial({ color: CREAM }));
  root.add(edge);
  // Soundhole and rosette.
  const holeY = .22 - YO;
  root.add(mesh(new THREE.CylinderGeometry(.21, .21, .02, 48), std(rgb(.05, .05, .05)), [0, holeY, .139], "soundHole", [Math.PI / 2, 0, 0]));
  for (const [r, w, c] of [[.225, .003, 0xffffff], [.245, .008, rgb(.15, .28, .48)], [.265, .004, 0xffffff]])
    root.add(mesh(new THREE.TorusGeometry(r, w, 8, 64), std(c), [0, holeY, .141], "soundHole"));
  // Bridge, saddle, pins.
  const by = -.42 - YO, bone = std(rgb(.96, .94, .88)), dark = std(rgb(.08, .08, .08));
  root.add(mesh(new THREE.BoxGeometry(.54, .13, .016), std(rgb(.18, .1, .06)), [0, by, .148], "bridge"));
  root.add(mesh(new THREE.BoxGeometry(.38, .016, .014), std(CREAM), [0, by + .03, .158], "saddle"));
  for (let i = 0; i < 6; i++) { const x = -.11 + i * .044; root.add(mesh(new THREE.SphereGeometry(.008, 12, 8), bone, [x, by - .024, .156], "bridge"), mesh(new THREE.SphereGeometry(.003, 8, 6), dark, [x, by - .024, .163], "bridge")); }
  // Neck, heel, fretboard, nut.
  const neckMat = std(rgb(.22, .12, .07));
  root.add(mesh(new THREE.BoxGeometry(.21, 1.7, .12), neckMat, [0, 1.48 - YO, .08], "fretboard"), mesh(new THREE.BoxGeometry(.19, .14, .2), neckMat, [0, .7 - YO, -.02], "heel"));
  root.add(mesh(new THREE.BoxGeometry(.22, 2.14, .014), std(rgb(.14, .08, .05)), [0, 1.25 - YO, .147], "fretboard"));
  root.add(mesh(new THREE.BoxGeometry(.19, .02, .016), std(CREAM), [0, 2.31 - YO, .158], "nut"));
  // Frets and inlays; the 12th (one octave up) glows violet with a double dot.
  const fretMat = std(rgb(.85, .85, .85), { metalness: .9, roughness: .3 }), octMat = std(rgb(.72, .58, 1), { emissive: rgb(.45, .28, .92), emissiveIntensity: .65 });
  const dotMat = std(rgb(.95, .95, .95)), octDot = std(rgb(.85, .76, 1), { emissive: rgb(.56, .36, 1), emissiveIntensity: .85 });
  for (let f = 1; f <= 20; f++) {
    const fy = 2.3 - YO - (1 - 2 ** (-f / 12)) * 1.95, prev = 2.3 - YO - (1 - 2 ** (-(f - 1) / 12)) * 1.95, mid = (fy + prev) / 2, oct = f === 12;
    root.add(mesh(new THREE.CylinderGeometry(oct ? .0032 : .002, oct ? .0032 : .002, .21, 6), oct ? octMat : fretMat, [0, fy, .155], "frets", [0, 0, Math.PI / 2]));
    if ([3, 5, 7, 9, 15, 17, 19].includes(f)) root.add(mesh(new THREE.SphereGeometry(.006, 12, 8), dotMat, [0, mid, .1545], "fretboard"));
    else if (oct) for (const dx of [-.045, .045]) root.add(mesh(new THREE.SphereGeometry(.0085, 12, 8), octDot, [dx, mid, .155], "fretboard"));
  }
  // Headstock: 3+3 paddle tilted back, chrome posts, washers, shafts and buttons.
  const nutY = 2.31 - YO, tilt = -.18, head = new THREE.Group(); head.position.set(0, nutY, .14); head.rotation.x = tilt; root.add(head);
  const hp = new THREE.Shape(); hp.moveTo(-.095, 0); hp.lineTo(-.125, .22); hp.lineTo(-.12, .4); hp.quadraticCurveTo(-.06, .48, 0, .5); hp.quadraticCurveTo(.06, .48, .12, .4); hp.lineTo(.125, .22); hp.lineTo(.095, 0);
  head.add(mesh(new THREE.ExtrudeGeometry(hp, { depth: .038, bevelEnabled: false, curveSegments: 24 }), [topMat, wood], [0, 0, -.038], "head"));
  const chrome = std(rgb(.92, .92, .92), { metalness: .95, roughness: .15 }), posts = [];
  for (const [px, py] of [[-.068, .12], [-.068, .25], [-.068, .38], [.068, .38], [.068, .25], [.068, .12]]) {
    const side = px < 0 ? -1 : 1;
    head.add(mesh(new THREE.TorusGeometry(.013, .0025, 6, 20), chrome, [px, py, .002], "pegs"), mesh(new THREE.CylinderGeometry(.0065, .0065, .036, 12), chrome, [px, py, .018], "pegs", [Math.PI / 2, 0, 0]),
      mesh(new THREE.CylinderGeometry(.003, .003, .045, 8), chrome, [side * .125, py, -.012], "pegs", [0, 0, Math.PI / 2]), mesh(new THREE.CylinderGeometry(.014, .014, .01, 16), chrome, [side * .15, py, -.012], "pegs", [0, 0, Math.PI / 2]));
    posts.push(new THREE.Vector3(px, nutY + py * Math.cos(tilt) - .018 * Math.sin(tilt), .14 + py * Math.sin(tilt) + .018 * Math.cos(tilt)));
  }
  // Strings: tail, speaking length and head run; an invisible tube around each is what a touch lands on.
  const pinY = -.444 - YO, saddleY = -.39 - YO, action = .165, strings = [], touch = new THREE.MeshBasicMaterial({ visible: false });
  for (let i = 0; i < 6; i++) {
    const pinX = -.11 + i * .044, nutX = -.075 + i * .03, t = (saddleY - pinY) / (nutY - pinY), saddleX = pinX + t * (nutX - pinX);
    const mat = std(i < 3 ? rgb(.86, .72, .46) : rgb(.9, .93, .97), { metalness: .85, roughness: .35, emissive: 0x000000 }), g = new THREE.Group();
    g.name = "string_" + i; root.add(g);
    const a = new THREE.Vector3(saddleX, saddleY, action), b = new THREE.Vector3(nutX, nutY, action);
    g.add(segment(new THREE.Vector3(pinX, pinY, .156), a, THICK[i], mat), segment(a, b, THICK[i], mat), segment(b, posts[i], THICK[i] * .85, mat), segment(a, b, .011, touch));
    strings.push({ g, mat, until: 0, d: .004 + (5 - i) * .0014, dur: .016 + i * .003, color: new THREE.Color().setRGB(...spectrum(i / 5), THREE.SRGBColorSpace) });
  }
  return strings;
}

/** Mounts the guitar in `host`; `onPluck(midi)` sounds a string. Returns {stage, strum(indexes)}. */
export function mountGuitar(host, onPluck) {
  let strings, last = null, lastPt = null;
  const local = p => stage.root.worldToLocal(p.clone());
  const hitString = e => { const h = stage.pick(e); if (!h || !h.name.startsWith("string_")) return null; return { i: +h.name.slice(7), fret: fretAt(local(h.point).y) }; };
  const pluck = (i, fret) => { const s = strings[i]; s.until = performance.now() / 1000 + .45; s.mat.emissive.copy(s.color); onPluck(STRINGS[i] + fret); stage.animate(vibrate); };
  const stage = new Stage3D(host, { fov: FOV, radius: 1.82, direction: [0, .04, 1], minFactor: .2, maxFactor: 1.6, onPointer(kind, e) {
    if (kind === "down") { const h = hitString(e); if (!h) return false; pluck(h.i, h.fret); last = h.i; lastPt = { x: e.clientX, y: e.clientY }; return true; }
    if (kind === "move" && last != null) {
      // Sample along the drag so a fast strum never skips a string (GuitarRenderCoordinator.samplePoints).
      const n = Math.min(12, Math.max(1, Math.ceil(Math.hypot(e.clientX - lastPt.x, e.clientY - lastPt.y) / 8)));
      for (let k = 1; k <= n; k++) { const h = hitString({ clientX: lastPt.x + (e.clientX - lastPt.x) * k / n, clientY: lastPt.y + (e.clientY - lastPt.y) * k / n });
        if (!h || h.i === last) continue; const step = h.i > last ? 1 : -1; for (let j = last + step; ; j += step) { pluck(j, h.fret); if (j === h.i) break; } last = h.i; }
      lastPt = { x: e.clientX, y: e.clientY };
    }
    if (kind === "up") last = null;
  } });
  const sc = stage.scene;
  const key = new THREE.DirectionalLight(0xffffff, 1.1 * Math.PI / 2); key.position.set(0, 0, 1).applyEuler(new THREE.Euler(-.35, .4, 0)); sc.add(key);
  const fill = new THREE.PointLight(0xffffff, .75 * Math.PI / 2, 0, 0); fill.position.set(0, .2, 2.4); sc.add(fill);
  const rim = new THREE.PointLight(rgb(.5, .75, 1), .55 * Math.PI / 2, 0, 0); rim.position.set(-2.2, 1.8, -1.8); sc.add(rim);
  sc.add(new THREE.AmbientLight(0xffffff, .65 * Math.PI / 2));
  stage.root = new THREE.Group(); stage.root.rotation.z = -Math.PI / 4; sc.add(stage.root);
  strings = build(stage.root);
  // Each plucked string shakes sideways for 450 ms, glowing in its spectrum colour (GuitarSceneModel.updateVibrating).
  function vibrate(t) {
    let busy = false;
    for (const s of strings) {
      if (t < s.until) { const ph = ((t / s.dur) % 4); s.g.position.x = s.d * (ph < 1 ? -ph : ph < 3 ? -1 + (ph - 1) : 1 - (ph - 3)); busy = true; }
      else if (s.g.position.x || s.mat.emissive.getHex()) { s.g.position.x = 0; s.mat.emissive.setHex(0); }
    }
    return busy;
  }
  stage.draw();
  return { stage, strum: idx => idx.forEach((i, k) => setTimeout(() => pluck(i, 0), k * 30)) };
}
