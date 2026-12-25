// The one 3D moment: a hand of reel covers standing on a stage. Draws only when something moves.
const URL3 = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
export async function mountHero(host, covers, { onpick, onfocus, start = 0 }) {
  const T = await import(URL3);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const r = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  r.domElement.setAttribute('aria-hidden', 'true'); host.append(r.domElement);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 60), root = new T.Group(); scene.add(root);
  scene.add(new T.HemisphereLight(0xffffff, 0xd9c2a8, 2.1));
  const sun = new T.DirectionalLight(0xffffff, 2.2); sun.position.set(-3.2, 6.5, 6); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 7; sun.shadow.blurSamples = 16; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 5, bottom: -4, far: 24 }); scene.add(sun);
  const floor = new T.Mesh(new T.PlaneGeometry(40, 24), new T.ShadowMaterial({ opacity: .34, color: 0x0a1e23 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -1.62; floor.receiveShadow = true; scene.add(floor);

  const W = 1.72, H = W * 16 / 9;
  const rr = (w, h, q) => { const s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + q, y); s.lineTo(x + w - q, y); s.quadraticCurveTo(x + w, y, x + w, y + q); s.lineTo(x + w, y + h - q); s.quadraticCurveTo(x + w, y + h, x + w - q, y + h); s.lineTo(x + q, y + h); s.quadraticCurveTo(x, y + h, x, y + h - q); s.lineTo(x, y + q); s.quadraticCurveTo(x, y, x + q, y); return s; };
  const faceG = new T.ShapeGeometry(rr(W, H, .15), 10), p = faceG.attributes.position, uv = faceG.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / W + .5, p.getY(i) / H + .5);
  const bodyG = new T.ExtrudeGeometry(rr(W + .09, H + .09, .19), { depth: .1, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 2, curveSegments: 10 });
  const ink = new T.MeshStandardMaterial({ color: 0x0a1e23, roughness: .55 });
  const cards = covers.map((cv, i) => {
    const map = new T.CanvasTexture(cv); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
    const g = new T.Group(), body = new T.Mesh(bodyG, ink), face = new T.Mesh(faceG, new T.MeshStandardMaterial({ map, roughness: .62, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: .12 }));
    body.position.z = -.125; body.castShadow = body.receiveShadow = true; face.position.z = .004; face.receiveShadow = true;
    g.add(body, face); g.userData = { i, lift: 0 }; root.add(g); return g;
  });
  let cur = calm ? start : start + 3, want = start, spread = calm ? 1 : .15, tx = 0, ty = 0, rx = 0, ry = 0, hover = -1, raf = 0, dead = false, drag = null, moved = 0;
  const place = () => {
    root.rotation.set(rx, ry, 0);
    for (const g of cards) {
      const d = g.userData.i - cur, a = d * .43 * spread, near = Math.max(0, 1 - Math.abs(d));
      g.position.set(Math.sin(a) * 4.7, near * .06 - Math.abs(d) * .02 + g.userData.lift * .16, Math.cos(a) * 3.2 - 3.2 + near * .55 - Math.abs(d) * .02);
      g.rotation.set(-.05, a * .72, -d * .035 * spread); g.visible = Math.abs(d) < 4.6;
    }
    r.render(scene, cam);
  };
  const tick = () => {
    raf = 0; if (dead) return; let e = 0;
    const go = (v, t, k) => { const n = v + (t - v) * (calm ? 1 : k); e = Math.max(e, Math.abs(t - n)); return n; };
    cur = go(cur, want, .1); spread = go(spread, 1, .07); rx = go(rx, tx, .1); ry = go(ry, ty, .1);
    for (const g of cards) g.userData.lift = go(g.userData.lift, g.userData.i === hover ? 1 : 0, .18);
    place(); if (e > .0008) wake();
  };
  const wake = () => { if (!raf && !dead) raf = requestAnimationFrame(tick); };
  const size = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; cam.position.set(0, .5, Math.max(8.1, 6.3 / Math.max(.7, w / h) + 2)); cam.lookAt(0, -.02, 0); cam.updateProjectionMatrix(); wake(); };
  const ro = new ResizeObserver(size); ro.observe(host); size();
  const ray = new T.Raycaster(), v = new T.Vector2();
  const hit = e => { const b = r.domElement.getBoundingClientRect(); v.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(v, cam); return ray.intersectObjects(cards, true)[0]?.object.parent.userData.i ?? -1; };
  const go = i => { want = Math.max(0, Math.min(cards.length - 1, i)); onfocus?.(Math.round(want)); wake(); };
  const el = r.domElement;
  el.addEventListener('pointerdown', e => { drag = { x: e.clientX, w: want }; moved = 0; });
  const move = e => {
    if (drag) { moved = Math.abs(e.clientX - drag.x); if (moved > 6) { want = Math.max(-.3, Math.min(cards.length - .7, drag.w - (e.clientX - drag.x) / 130)); wake(); } }
    else if (e.pointerType === 'mouse') { const b = el.getBoundingClientRect(); if (!calm) { ty = ((e.clientX - b.left) / b.width - .5) * .34; tx = ((e.clientY - b.top) / b.height - .5) * .14; } hover = hit(e); el.style.cursor = hover < 0 ? 'grab' : 'pointer'; wake(); }
  };
  const up = e => { if (!drag) return; drag = null; if (moved > 6) go(Math.round(want)); else if (e.type === 'pointerup') { const i = hit(e); if (i >= 0) i === Math.round(want) ? onpick(i) : go(i); } };
  el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('pointerleave', e => { if (drag) up(e); tx = ty = 0; hover = -1; wake(); });
  el.addEventListener('webglcontextlost', e => { e.preventDefault(); host.dispatchEvent(new Event('herolost')); });
  return { go, next: () => go(Math.round(want) + 1), prev: () => go(Math.round(want) - 1),
    destroy() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); cards.forEach(g => { g.children[1].material.map.dispose(); g.children[1].material.dispose(); }); faceG.dispose(); bodyG.dispose(); r.dispose(); r.forceContextLoss?.(); el.remove(); } };
}
