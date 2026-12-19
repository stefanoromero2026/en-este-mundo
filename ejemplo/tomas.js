// EJEMPLO: "a todos les crece la nariz cuando mienten". Copia la FORMA de este archivo, no la historia.
const hacerTomas = A_ => { const { sc, P, X, GT, tiembla, W3 } = A_; const E_ = hacerExtra(A_), C_ = calleGrande(A_, { hueco: 66, autos: false, tiendas: ['PANADERÍA', 'SÚPER', 'CORREO', 'TACOS', 'HELADOS', 'CAFÉ', 'ROPA', 'ZAPATOS', 'PIZZA', 'FLORES', 'BANCO', 'FARMACIA'] }), { camino, pon } = C_, X0 = C_.X;
  // ---- caras y poses que se repiten ----
  const FEL = { boca: 'abre', ojos: 'arco' }, SUS = { boca: 'oh', ceja: -.8, cejaY: 1.2 }, SERIO = { boca: 'neutra', ceja: .4 }, NERV = { boca: 'triste', ceja: -.7, cejaY: .9, mira: [.4, 0] };
  // ---- personajes nuevos ----
  E_.nuevo('vecino', { ropa: 0x3ac88a, pant: 0x24262e, pelo: 0x1a1210, peinado: 'corto', bigote: 1, piel: 0xc98a64, deco: 1 });
  E_.nuevo('cartero', { ropa: 0x2a62e0, pant: 0x1e2a50, gorra: 0x2a62e0, mochila: 1, peinado: 'corto', pelo: 0x2a1810, piel: 0xf0c4a0 });
  E_.nuevo('mama', { ropa: 0xff6ab0, falda: 0x7a4ab0, pelo: 0x3a2014, peinado: 'chongo', piel: 0xe0a882, pestanas: 1 });
  // ---- la nariz que crece: un cilindro pegado a la cara ----
  const narices = [0, 1, 2, 3, 4, 5].map(() => { const g = E_.oculta(grp(sc)); msh(new THREE.CylinderGeometry(.05, .08, 1, 12), PL(0xe8a07a), g, 0, .5, 0); g.rotation.order = 'YXZ'; return g; });
  const nariz = (A, i, largo) => { const g = narices[i], p = W3(A.cab, 0, .22, .27); g.visible = true; g.position.copy(p); g.rotation.set(PI / 2, A.g.rotation.y, 0); g.scale.set(1, Math.max(.05, largo), 1); };
  // ---- multitud: cientos de personas con nariz larga en la avenida ----
  const gente = (zc = -20, n = 90, p = 'quieto') => { const L = []; for (let i = 0; i < n; i++) { const x = (_hr(i * 3) - .5) * 16, z = zc - _hr(i * 7) * 60; L.push({ x: X0 + x, z, y: Math.abs(x) > 6 ? .12 : 0, ry: (_hr(i) - .5) * 1.2, v: i, p, s: .9 + _hr(i * 5) * .2 }); } GT.pon(L); };
  const lejos = E_.masa(800); const fondo = () => { for (let i = 0; i < 800; i++) { const x = (i % 10 - 4.5) * 1.6 + (_hr(i * 3) - .5), z = -30 - Math.floor(i / 10) * 2.4; lejos.put(i, X0 + x, Math.abs(x) > 6 ? .12 : 0, z, (_hr(i * 5) - .5) * 2, 0, .95); } lejos.on(800); };
  const base = () => { C_.nubes(); fondo(); };
  const tomas = [
    // 0. vista GIGANTE desde el cielo: la avenida llena de gente con narices larguísimas
    ['', (u, dt) => { base(); gente(-6, 90); for (let i = 0; i < 6; i++) { const A = pon(['vecino', 'cartero', 'mama', 'panadera', 'taxista', 'alcalde'][i], (i - 2.5) * 2.2, -4 - (i % 2) * 3, 0, {}, FEL); nariz(A, i, 2.5 + i * .6); } camino([0, 42, 40], [0, 0, -30], [0, 18, 22], [0, 1, -10], 60, 52); }],
    // 1. "menos a mí": el protagonista solo, el único sin nariz larga
    ['menos', (u, dt) => { base(); gente(-8, 60); pon('yo', 0, 2, 0, { bL: [-.3, -.3, 0], bR: [-.3, .3, 0] }, FEL); camino([0, 1.5, 7.5], [0, 1.2, 2], [0, 1.4, 6.2], [0, 1.25, 2], 42); }],
    // 2. HUS HUS HUS
    ['hus', (u, dt) => { base(); pon('yo', 0, 2, 0, husPose(X.hus ?? .61), HUSCARA); const k = Math.exp(-((dt % .2) * 14)); camino([0, 1.25, 5.5 - k * .25], [0, 1.45, 2], [0, 1.25, 5.3 - k * .25], [0, 1.45, 2], 46); tiembla(.02 * k); }],
    // 3. "porque yo nunca miento"
    ['porque', (u, dt) => { base(); pon('yo', 0, 2, 0, { bR: [-1.6, .1, -.4] }, SERIO); camino([.6, 1.4, 5.2], [0, 1.3, 2], [.4, 1.35, 4.6], [0, 1.3, 2], 40); }],
    // 4. el vecino: su nariz llega hasta la panadería
    ['vecino', (u, dt) => { base(); const A = pon('vecino', 2, 0, -PI / 2, {}, FEL); nariz(A, 0, .3 + u * 9); camino([-1, 1.8, 6], [2, 1.4, 0], [-3, 2.2, 7], [-2, 1.4, 0], 50); X.texto = ['"NO TENGO HAMBRE"', 380, 90, '#ffffff', 1]; }],
    // 5. el cartero: la nariz llegó, él todavía no
    ['cartero', (u, dt) => { base(); const A = pon('cartero', -4, -6 + u * 2, 0, { bL: [-.6, -.2, .4], bR: [-.6, .2, -.4] }, FEL); nariz(A, 1, 6); camino([2, 1.6, 4], [-4, 1.3, -4], [1.5, 1.5, 3], [-4, 1.3, -3], 52); X.texto = ['"YA VOY"', 380, 120, '#ffffff', 1]; }],
    // 6. la mamá pregunta por los platos
    ['hoy', (u, dt) => { base(); pon('mama', -.8, 2, PI / 2, { bR: [-1.5, .05, -.05] }, SERIO); pon('yo', .8, 2, -PI / 2, {}, NERV); camino([0, 1.6, 7.5], [0, 1.3, 2], [0, 1.5, 7], [0, 1.3, 2], 40); }],
    // 7. dice que sí: ¡le crece la nariz! + HUS final
    ['hus', (u, dt) => { base(); const A = pon('yo', 0, 2, 0, husPose(X.hus ?? .61), HUSCARA); nariz(A, 2, .2 + Math.min(1, dt * 2) * 3); const k = Math.exp(-((dt % .2) * 14)); camino([2.5, 1.5, 5], [0, 1.4, 1], [3, 1.6, 5.5], [0, 1.4, 1], 48); tiembla(.02 * k); X.flash = Math.max(0, .5 - dt * 2); }]];
  const siempre = () => { E_.esconde(); nivelesOff(); C_.luz(); };
  return { tomas, siempre, sfx: [[0, 'fuuu', .1, 1.1], [1, 'pop', 0, .8], [3, 'tic', 0, .8], [4, 'fuuu', .3, 1], [5, 'pop', .2, 1], [6, 'golpe', 0, .8], [7, 'bum', 0, 1.1]] }; };
