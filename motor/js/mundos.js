// ===================== MUNDOS LISTOS: bosque, playa, desierto, nieve =====================
// const M_ = escenario(A_, 'bosque'|'playa'|'desierto'|'nieve', {camino: true})  -> { G, X, camino, pon, nubes, luz, B, cosa }
// Misma forma que calleGrande: x=0 es el centro, la cámara suele mirar hacia z negativa, el personaje va cerca de z=0.
// Cada mundo vive lejos de los otros, así que nunca se ven entre sí. Los colores cambian solos en cada video (vh).
const escenario = (A_, tipo = 'bosque', o = {}) => { const { sc } = A_, X0 = { bosque: 2000, playa: 3000, desierto: 4000, nieve: 5000 }[tipo] || 2000, G = grp(sc, X0, 0, 0), L = [], q = new THREE.Object3D();
  const B = (x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0) => L.push([GE.caja, x, y, z, w, h, d, c, rx, ry, rz]);
  const F = (geo, x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0) => L.push([geo, x, y, z, w, h, d, c, rx, ry, rz]);
  const suelo = (w, d, x, z, y, c) => { const m = msh(new THREE.PlaneGeometry(w, d).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ color: vh(c), roughness: .95 }), G, x, y, z); m.castShadow = false; m.receiveShadow = true; return m; };
  const r = k => _hr(k + MUNDO * 13.1), lejos = (x, z) => Math.abs(x) > 6 || z < -40 || z > 14;
  const arbol = (x, z, s, hoja = 0x3aa848, tronco = 0x8a5a34) => { B(x, 1.2 * s, z, .7 * s, 2.4 * s, .7 * s, tronco); F(GE.cono, x, 3.6 * s, z, 3.4 * s, 3 * s, 3.4 * s, hoja); F(GE.cono, x, 5.2 * s, z, 2.5 * s, 2.4 * s, 2.5 * s, hoja); };
  const redondo = (x, z, s, hoja = 0x5cc43c) => { B(x, 1.1 * s, z, .6 * s, 2.2 * s, .6 * s, 0x8a5a34); F(GE.sph, x, 3.2 * s, z, 3.6 * s, 3.2 * s, 3.6 * s, hoja); };
  const roca = (x, z, s, c = 0x9a9aa4) => F(GE.ico, x, s * .35, z, s * 1.4, s, s * 1.2, c, r(x) * 3, r(z) * 3, 0);
  const montes = (c, cima) => { for (const [x, z, rr, h] of [[-220, -380, 120, 160], [-120, -440, 95, 130], [190, -400, 120, 170], [300, -330, 100, 125], [-320, -300, 100, 120], [40, -470, 90, 110]]) { msh(new THREE.CylinderGeometry(2, rr, h, 7).toNonIndexed(), new THREE.MeshStandardMaterial({ color: vh(c), roughness: 1, flatShading: true }), G, x, h / 2 - 3, z); if (cima) msh(new THREE.CylinderGeometry(1.6, rr * .34, h * .335, 7).toNonIndexed(), new THREE.MeshStandardMaterial({ color: cima, roughness: 1, flatShading: true }), G, x, h * .84 - 2.4, z); } };
  if (tipo === 'bosque') {
    suelo(900, 900, 0, -200, -.02, 0x4cb83a); if (o.camino !== false) suelo(7, 500, 0, -200, 0, 0xc09a5a);
    for (let i = 0; i < 1400; i++) { const x = (r(i) - .5) * 400, z = 30 - r(i * 3) * 430; if (Math.abs(x) < 6) continue; (r(i * 7) < .65 ? arbol : redondo)(x, z, .8 + r(i * 5) * 1.1, r(i * 11) < .5 ? 0x2e9a40 : 0x48b844); }
    for (let i = 0; i < 160; i++) { const x = (r(i * 17) - .5) * 60, z = 20 - r(i * 19) * 120; if (Math.abs(x) < 4.5) continue; F(GE.sph, x, .4, z, 1.6, 1, 1.6, 0x3aa83a); }
    for (let i = 0; i < 40; i++) { const x = (r(i * 23) - .5) * 30, z = 10 - r(i * 29) * 60; if (Math.abs(x) < 4) continue; B(x, .25, z, .18, .5, .18, 0xfff6e8); F(GE.sph, x, .55, z, .7, .4, .7, 0xe83a3a); }
    for (let i = 0; i < 30; i++) roca((r(i * 31) - .5) * 40, 10 - r(i * 37) * 80, .6 + r(i) * 1.4);
    montes(0x5a8a5a, 0xffffff);
  } else if (tipo === 'playa') {
    suelo(900, 160, 0, -20, -.02, 0xf6dca0); const mar = suelo(900, 800, 0, -470, -.25, 0x2ab4ec); mar.material.emissive = C(0x0a4a7a); mar.material.emissiveIntensity = .25; mar.material.roughness = .25;
    for (let i = 0; i < 26; i++) B((i - 13) * 34, -.15, -62, 30, .1, 3, 0xffffff);
    for (let i = 0; i < 70; i++) { const x = (r(i) - .5) * 300, z = 40 - r(i * 3) * 45; if (!lejos(x, z)) continue; const s = 1 + r(i * 5) * .6, a = (r(i * 7) - .5) * .5; for (let k = 0; k < 6; k++) B(x + Math.sin(a) * k * .9 * s, .45 * s + k * .9 * s, z, .55 * s, 1, .55 * s, 0x9a6a3a, 0, 0, -a); const tx = x + Math.sin(a) * 5.4 * s, ty = 5.6 * s; for (let k = 0; k < 6; k++) F(GE.caja, tx, ty, z, 4 * s, .12, .9 * s, 0x2ea84a, 0, k * PI / 3, -.35); }
    const SOM = [0xff4a5a, 0xffc81e, 0x2a8af0, 0x18b8a0, 0xff6ab0];
    for (let i = 0; i < 40; i++) { const x = (r(i * 13) - .5) * 120, z = 12 - r(i * 17) * 60; if (!lejos(x, z)) continue; B(x, 1.3, z, .12, 2.6, .12, 0xffffff); F(GE.cono, x, 2.75, z, 3.4, .9, 3.4, SOM[i % 5]); B(x + 1.6, .03, z + .5, 1, .05, 2, SOM[(i + 2) % 5]); }
    for (let i = 0; i < 20; i++) roca((r(i * 41) - .5) * 200, 30 - r(i * 43) * 60, .8 + r(i) * 2, 0xb8a890);
    for (const [x, z, s] of [[-140, -300, 40], [180, -380, 55]]) { F(GE.sph, x, 0, z, s * 2, s * .5, s * 1.4, 0xf6dca0); for (let k = 0; k < 8; k++) arbol(x + (r(k + x) - .5) * s, z + (r(k * 3 + z) - .5) * s * .5, 3 + r(k) * 2, 0x2ea84a); }
  } else if (tipo === 'desierto') {
    suelo(900, 900, 0, -200, -.02, 0xf0c070); if (o.camino !== false) suelo(7, 500, 0, -200, 0, 0xd8a050);
    for (let i = 0; i < 90; i++) { const x = (r(i) - .5) * 500, z = -20 - r(i * 3) * 400; if (Math.abs(x) < 20) continue; F(GE.sph, x, 0, z, 30 + r(i * 5) * 50, 8 + r(i * 7) * 14, 20 + r(i * 9) * 30, 0xf4c878); }
    for (let i = 0; i < 160; i++) { const x = (r(i * 11) - .5) * 220, z = 25 - r(i * 13) * 220; if (!lejos(x, z)) continue; const s = .7 + r(i * 15) * 1; B(x, 2 * s, z, .9 * s, 4 * s, .9 * s, 0x3aa848); if (r(i) < .7) { B(x - .9 * s, 2.2 * s, z, 1 * s, .5 * s, .6 * s, 0x3aa848); B(x - 1.25 * s, 2.9 * s, z, .55 * s, 1.5 * s, .55 * s, 0x3aa848); } if (r(i * 3) < .6) { B(x + .9 * s, 1.6 * s, z, 1 * s, .5 * s, .6 * s, 0x3aa848); B(x + 1.25 * s, 2.3 * s, z, .55 * s, 1.4 * s, .55 * s, 0x3aa848); } }
    for (let i = 0; i < 40; i++) roca((r(i * 21) - .5) * 120, 20 - r(i * 23) * 120, .6 + r(i) * 2, 0xc88a50);
    for (const [x, z, s] of [[-90, -320, 70], [-10, -380, 90], [110, -340, 60]]) F(new THREE.ConeGeometry(.5, 1, 4), x, s / 2, z, s * 1.4, s, s * 1.4, 0xe8b860, 0, PI / 4, 0);
  } else if (tipo === 'nieve') {
    suelo(900, 900, 0, -200, -.02, 0xf4f8ff); const lago = suelo(70, 50, 30, -70, .01, 0xa8dcf8); lago.material.roughness = .15;
    for (let i = 0; i < 1100; i++) { const x = (r(i) - .5) * 400, z = 30 - r(i * 3) * 430; if (Math.abs(x) < 6 || (Math.abs(x - 30) < 40 && Math.abs(z + 70) < 30)) continue; const s = .8 + r(i * 5) * 1.1; arbol(x, z, s, 0x2a7a4a, 0x6a4a2a); F(GE.cono, x, 6.2 * s, z, 1.6 * s, 1.2 * s, 1.6 * s, 0xffffff); }
    for (let i = 0; i < 12; i++) { const x = (r(i * 51) - .5) * 40, z = 5 - r(i * 53) * 40; if (Math.abs(x) < 5) continue; F(GE.sph, x, .7, z, 1.5, 1.4, 1.5, 0xffffff); F(GE.sph, x, 1.8, z, 1.1, 1, 1.1, 0xffffff); F(GE.sph, x, 2.6, z, .75, .7, .75, 0xffffff); F(GE.cono, x, 2.6, z + .45, .14, .5, .14, 0xff8a1e, PI / 2, 0, 0); }
    for (let i = 0; i < 30; i++) roca((r(i * 61) - .5) * 60, 10 - r(i * 63) * 80, .6 + r(i), 0xe8eef8);
    montes(0xb8c4d8, 0xffffff);
  }
  // todo en pocas mallas instanciadas (rápido aunque haya miles de cosas)
  const porGeo = new Map(); L.forEach(e => { if (!porGeo.has(e[0])) porGeo.set(e[0], []); porGeo.get(e[0]).push(e); });
  porGeo.forEach((lst, geo) => { const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .8, flatShading: geo === GE.ico }), lst.length); lst.forEach(([, x, y, z, w, h, d, c, rx, ry, rz], i) => { q.position.set(x, y, z); q.rotation.set(rx, ry, rz); q.scale.set(w, h, d); q.updateMatrix(); im.setMatrixAt(i, q.matrix); im.setColorAt(i, C(vh(c))); }); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; G.add(im); });
  const camino = (p0, g0, p1, g1, f0, f1, e) => A_.camino([p0[0] + X0, p0[1], p0[2]], [g0[0] + X0, g0[1], g0[2]], [p1[0] + X0, p1[1], p1[2]], [g1[0] + X0, g1[1], g1[2]], f0, f1, e);
  const pon = (n_, x, z, ry, pose, cara, k = {}) => A_.pon(n_, X0 + x, z, ry, pose, cara, { y: 0, ...k });
  const nubes = () => A_.nubes(i => [X0 + (i - 12) * 46, 95 + _hr(i) * 45, -250 - _hr(i * 3) * 160, .8 + _hr(i * 5) * .6]);
  const luz = () => { const { sun, hem, dirS } = A_; dirS.set(.38, .72, .68).normalize(); sun.color.set(tipo === 'desierto' ? 0xfff0d8 : 0xfffaf0); sun.intensity = tipo === 'nieve' ? 2.4 : 2.9; hem.color.set(0xffffff); hem.groundColor.set(tipo === 'bosque' ? 0xa8c8a0 : tipo === 'desierto' ? 0xe8c8a0 : 0xc8d4e8); hem.intensity = 2.1; sc.environmentIntensity = .7; };
  // cosa(geo, x, y, z, w, h, d, color): agrega un objeto propio de la historia (fijo, no se esconde)
  const cosa = (geo, x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0) => { const m = msh(geo, PL(c), G, x, y, z, w, h, d); m.rotation.set(rx, ry, rz); return m; };
  return { G, X: X0, camino, pon, nubes, luz, B, cosa }; };
