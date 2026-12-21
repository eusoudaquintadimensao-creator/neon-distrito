// Heróis originais de Neon Distrito (fantasias inventadas, sem marcas/emblemas de terceiros).
// Reaproveitam os esqueletos CC0 (Ela/Ele) com materiais próprios + acessórios procedurais presos aos ossos.
import * as THREE from 'three';

const M = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.55, metalness: 0 }, o));
const GLOW = (color, i = 2.2) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: i, roughness: 0.4, toneMapped: false });
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);

// prende uma malha a um osso numa posição/rotação do espaço do modelo (metros, modelo olhando para +z)
export function attach(model, bone, obj, off, k, rot) {
  model.updateMatrixWorld(true);
  const b = model.getObjectByName(bone) || model;
  const ms = model.getWorldScale(new THREE.Vector3()); const bx = ms.x / ms.y, bz = ms.z / ms.y; // "bulk" (largura extra)
  const target = new THREE.Vector3().setFromMatrixPosition(b.matrixWorld).add(new THREE.Vector3(off[0] * k * bx, off[1] * k, off[2] * k * bz));
  const bq = b.getWorldQuaternion(new THREE.Quaternion()), mq = model.getWorldQuaternion(new THREE.Quaternion());
  const bs = b.getWorldScale(new THREE.Vector3());
  const q0 = obj.quaternion.clone(); b.add(obj); obj.position.copy(b.worldToLocal(target));
  obj.quaternion.copy(bq.invert().multiply(mq).multiply(q0)); if (rot) obj.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(rot[0], rot[1], rot[2])));
  obj.scale.set(k * bx / bs.x, k / bs.y, k * bz / bs.z);
  obj.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
  return obj;
}
const grp = (...m) => { const g = new THREE.Group(); for (const x of m) g.add(x); return g; };
const mesh = (geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };

// t426: armadura tática de cinema (placas, ombreiras em camadas, braçadeiras, caneleiras, cinto com bolsos) — desenho próprio
export function limbTube(model, k, bone, next, r0, r1, m, extra = 0, up = 0) {
  model.updateMatrixWorld(true); const a = model.getObjectByName(bone), b = model.getObjectByName(next); if (!a || !b) return null;
  const pa = new THREE.Vector3().setFromMatrixPosition(a.matrixWorld), pb = new THREE.Vector3().setFromMatrixPosition(b.matrixWorld);
  const L = pa.distanceTo(pb) / (k || 1) * (1 + extra) + up; const dir = pb.clone().sub(pa).normalize().applyQuaternion(model.getWorldQuaternion(new THREE.Quaternion()).invert());
  const g = new THREE.CylinderGeometry(r0, r1, L, 12, 1, true); g.translate(0, -L / 2 + up, 0);
  const o = new THREE.Mesh(g, m); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir); return attach(model, bone, o, [0, 0, 0], k);
}
export function tacArmor(model, k, o) {
  // mangas do macacão (cobrem o braço inteiro)
  const suit = M(o.suit ?? 0x22262c, { metalness: 0.35, roughness: 0.55, side: THREE.DoubleSide });
  for (const s of ['L', 'R']) { limbTube(model, k, 'UpperArm' + s, 'LowerArm' + s, 0.075, 0.064, suit, 0.1, 0.03); limbTube(model, k, 'LowerArm' + s, 'Palm' + s, 0.064, 0.05, suit, 0.0, 0.03);
    limbTube(model, k, 'UpperLeg' + s, 'LowerLeg' + s, 0.092, 0.07, suit, 0.1, 0.02); limbTube(model, k, 'LowerLeg' + s, 'Foot' + s, 0.072, 0.062, suit, 0.0, 0.05); }
  const plate = M(o.plate, { metalness: o.pm ?? 0.75, roughness: o.pr ?? 0.32 }), trim = M(o.trim, { metalness: 0.85, roughness: 0.28 }), dark = M(0x16191e, { metalness: 0.4, roughness: 0.6 }), gl = GLOW(o.glow, 1.8);
  // peitoral em duas metades com vinco central e núcleo de luz
  for (const s of [-1, 1]) attach(model, 'Torso', grp(mesh(box(0.15, 0.17, 0.035), plate, 0, 0, 0, -0.12, s * 0.22, 0), mesh(box(0.15, 0.012, 0.04), trim, 0, -0.085, 0.004, -0.12, s * 0.22, 0)), [s * 0.072, 0.17, 0.125], k);
  if (o.core !== false) attach(model, 'Torso', mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.02, 6), gl, 0, 0, 0, Math.PI / 2), [0, 0.17, 0.155], k);
  // abdômen segmentado
  for (let i = 0; i < 3; i++) attach(model, 'Torso', mesh(box(0.16 - i * 0.012, 0.042, 0.03), i % 2 ? dark : plate), [0, 0.04 - i * 0.05, 0.13], k);
  // gola alta
  attach(model, 'Torso', mesh(new THREE.CylinderGeometry(0.075, 0.095, 0.06, 12, 1, true), dark), [0, 0.33, 0], k);
  // ombreiras em camadas
  for (const s of [1, -1]) { const sh = grp(mesh(new THREE.SphereGeometry(0.105, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.45), plate), mesh(new THREE.SphereGeometry(0.09, 12, 6, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.1), trim, 0, -0.015, 0), mesh(box(0.012, 0.012, 0.12), gl, s * 0.05, 0.05, 0));
    attach(model, s > 0 ? 'UpperArmL' : 'UpperArmR', sh, [s * 0.02, 0.035, 0], k); }
  // braçadeiras e joelheiras/caneleiras
  for (const s of ['L', 'R']) {
    attach(model, 'LowerArm' + s, grp(mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.16, 8), plate), mesh(box(0.02, 0.12, 0.012), gl, 0, 0, 0.052)), [0, -0.13, 0], k);
    attach(model, 'UpperLeg' + s, mesh(box(0.11, 0.17, 0.03), plate, 0, 0, 0, 0.05), [0, -0.2, 0.075], k);
    attach(model, 'LowerLeg' + s, grp(mesh(box(0.1, 0.24, 0.03), plate), mesh(new THREE.SphereGeometry(0.05, 8, 6), trim, 0, 0.15, 0.0), mesh(box(0.012, 0.16, 0.012), gl, 0, -0.01, 0.018)), [0, -0.15, 0.07], k);
  }
  // cinto tático com bolsos
  attach(model, 'Hips', mesh(new THREE.TorusGeometry(0.168, 0.02, 6, 22), dark, 0, 0, 0, Math.PI / 2), [0, 0.09, 0], k);
  for (const a of [-0.9, -0.35, 0.35, 0.9]) attach(model, 'Hips', mesh(box(0.06, 0.06, 0.035), dark, 0, 0, 0, 0, a), [Math.sin(a) * 0.17, 0.08, Math.cos(a) * 0.16], k);
  attach(model, 'Hips', mesh(box(0.07, 0.045, 0.02), trim), [0, 0.09, 0.172], k);
}
// capacete tático com viseira (formato próprio)
function helmet(model, k, shell, visor, open) {
  const g = grp(mesh(new THREE.SphereGeometry(0.155, 16, 12, 0, Math.PI * 2, 0, open ? Math.PI * 0.5 : Math.PI * 0.62), shell), mesh(box(0.2, open ? 0.02 : 0.035, 0.04), visor, 0, open ? 0.06 : 0.0, open ? 0.13 : 0.125));
  if (!open) g.add(mesh(box(0.11, 0.06, 0.05), shell, 0, -0.07, 0.12));
  return attach(model, 'Head', g, [0, 0.11, 0.005], k);
}

// ---- t467: armadura de placas high-tech (desenho próprio): peitoral em placas, ombreiras em camadas, manoplas, grevas,
// botas blindadas, costas com aletas de luz e capacete fechado com viseira em faixa. Metal PBR, materiais compartilhados.
export const ARMOR = { low: false }; // main.js liga no modo leve: menos placas e menos lados
const MC = new Map(); // cache de materiais (mesma cor/liga = mesmo material em todos os heróis)
const MM = (c, m, r, e) => { const k = c + '|' + m + '|' + r + '|' + (e || 0); if (!MC.has(k)) MC.set(k, e ? GLOW(c, e) : new THREE.MeshStandardMaterial({ color: c, metalness: m, roughness: r, envMapIntensity: 1.5 })); return MC.get(k); };
const GC = new Map(); const geo = (k, f) => { if (!GC.has(k)) GC.set(k, f()); return GC.get(k); }; // geometrias compartilhadas
const MK = { UpperArm: 1.22, LowerArm: 1.15, UpperLeg: 1.1, LowerLeg: 1.06 }; // porte masculino (avatar.js MASC)
// placa cilíndrica facetada entre t0..t1 do osso → próximo osso (acompanha o membro)
export function segPlate(model, k, bone, next, t0, t1, r0, r1, m, sides = 8) {
  model.updateMatrixWorld(true); const a = model.getObjectByName(bone), b = model.getObjectByName(next); if (!a || !b) return null;
  const mk = model.userData.masc ? (MK[bone.replace(/[LR]$/, '')] || 1) : 1; r0 *= mk; r1 *= mk;
  const pa = new THREE.Vector3().setFromMatrixPosition(a.matrixWorld), pb = new THREE.Vector3().setFromMatrixPosition(b.matrixWorld);
  const Lt = pa.distanceTo(pb) / (k || 1) / (model.getWorldScale(new THREE.Vector3()).y || 1) * (model.getWorldScale(new THREE.Vector3()).y || 1); const L = (t1 - t0) * Lt;
  const dir = pb.clone().sub(pa).normalize().applyQuaternion(model.getWorldQuaternion(new THREE.Quaternion()).invert());
  const g = new THREE.CylinderGeometry(r0, r1, L, ARMOR.low ? 6 : sides, 1, false); g.translate(0, -L / 2 - t0 * Lt, 0);
  const o = new THREE.Mesh(g, m); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir); return attach(model, bone, o, [0, 0, 0], k);
}
export function plateArmor(model, k, o = {}) {
  const lo = ARMOR.low; const pm = Math.min(0.8, o.pm ?? 0.8), pr = Math.max(0.3, o.pr ?? 0.32); // metal com cor (reflete menos o chão escuro)
  const plate = MM(o.plate, pm, pr), trim = MM(o.trim, 0.85, 0.3), dark = MM(o.dark ?? 0x15181d, 0.6, 0.45), gl = MM(o.glow, 0, 0.4, 2.0);
  const z0 = model.userData.masc ? 0.018 : 0, w0 = model.userData.masc ? 1.14 : 1;
  // peitoral: duas placas peitorais anguladas + placa alta da clavícula + gola blindada
  for (const s of [-1, 1]) attach(model, 'Torso', grp(mesh(geo('pec', () => box(0.175, 0.15, 0.045)), plate, 0, 0, 0, -0.1, s * 0.26, 0), mesh(geo('pecT', () => box(0.17, 0.016, 0.05)), trim, 0, -0.082, 0.004, -0.1, s * 0.26, 0)), [s * 0.088 * w0, 0.19, 0.128 + z0], k);
  attach(model, 'Torso', mesh(geo('clav', () => box(0.26, 0.05, 0.05)), trim, 0, 0, 0, -0.45, 0, 0), [0, 0.29, 0.1 + z0 * 0.5], k);
  attach(model, 'Torso', mesh(geo('gorj', () => new THREE.CylinderGeometry(0.082, 0.105, 0.075, 8, 1, true)), dark), [0, 0.36, 0], k);
  // luz do peito em chevron (não é círculo): duas barras em V
  if (o.core !== false) attach(model, 'Torso', grp(mesh(geo('chv', () => box(0.075, 0.016, 0.012)), gl, 0.028, 0, 0, 0, 0, 0.5), mesh(geo('chv', () => box(0.075, 0.016, 0.012)), gl, -0.028, 0, 0, 0, 0, -0.5)), [0, 0.2, 0.158 + z0], k);
  // abdômen em placas (3 fileiras × 2) com vinco escuro no meio
  if (!lo) for (let i = 0; i < 3; i++) for (const s of [-1, 1]) attach(model, 'Torso', mesh(geo('ab' + i, () => box(0.072 - i * 0.006, 0.044, 0.032)), plate), [s * 0.04, 0.07 - i * 0.052, 0.12 + z0 * 0.6], k);
  else attach(model, 'Torso', mesh(geo('abL', () => box(0.15, 0.15, 0.03)), plate), [0, 0.02, 0.12 + z0 * 0.6], k);
  attach(model, 'Torso', mesh(geo('abS', () => box(0.012, 0.16, 0.034)), dark), [0, 0.02, 0.122 + z0 * 0.6], k);
  // laterais e costas com duas aletas de luz
  if (!lo) for (const s of [-1, 1]) attach(model, 'Torso', mesh(geo('rib', () => box(0.035, 0.17, 0.13)), trim), [s * 0.17 * w0, 0.13, 0.0], k);
  attach(model, 'Torso', mesh(geo('back', () => box(0.33, 0.3, 0.04)), plate), [0, 0.17, -0.128 - z0 * 0.4], k);
  if (!lo) for (const s of [-1, 1]) attach(model, 'Torso', mesh(geo('vent', () => box(0.018, 0.14, 0.012)), gl), [s * 0.07, 0.17, -0.152 - z0 * 0.4], k);
  // ombreiras em 3 camadas com friso de luz
  for (const s of [1, -1]) { const g = new THREE.Group();
    const c0 = mesh(geo('pau0', () => new THREE.SphereGeometry(0.112, lo ? 8 : 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5)), plate); c0.scale.set(1, 0.85, 1.02); g.add(c0);
    if (!lo) { const c1 = mesh(geo('pau1', () => new THREE.CylinderGeometry(0.108, 0.112, 0.05, 12, 1, false)), trim, s * 0.006, -0.03, 0); g.add(c1); }
    g.add(mesh(geo('pauG', () => box(0.014, 0.014, 0.15)), gl, s * 0.075, 0.02, 0)); attach(model, s > 0 ? 'UpperArmL' : 'UpperArmR', g, [s * 0.025, 0.035, 0], k); }
  // braços: placa do bíceps, manopla com punho largo e friso, mão blindada
  for (const s of ['L', 'R']) {
    // malha escura por baixo (sem pele aparecendo entre as placas)
    segPlate(model, k, 'UpperArm' + s, 'LowerArm' + s, -0.05, 1.08, 0.08, 0.07, dark, 6); segPlate(model, k, 'LowerArm' + s, 'Palm' + s, 0, 1.0, 0.068, 0.058, dark, 6);
    segPlate(model, k, 'UpperLeg' + s, 'LowerLeg' + s, 0, 1.05, 0.086, 0.07, dark, 6); segPlate(model, k, 'LowerLeg' + s, 'Foot' + s, 0, 1.1, 0.07, 0.066, dark, 6);
    segPlate(model, k, 'UpperArm' + s, 'LowerArm' + s, 0.28, 0.86, 0.085, 0.077, plate);
    segPlate(model, k, 'LowerArm' + s, 'Palm' + s, 0.12, 0.92, 0.073, 0.066, plate);
    segPlate(model, k, 'LowerArm' + s, 'Palm' + s, 0.86, 1.0, 0.079, 0.081, trim);
    if (!lo) attach(model, 'LowerArm' + s, mesh(geo('gStrip', () => box(0.016, 0.12, 0.012)), gl), [0, -0.14, 0.066], k);
    const h = mesh(geo('hand', () => new THREE.DodecahedronGeometry(0.052, 0)), plate); h.scale.set(1, 0.8, 0.85); attach(model, 'Palm' + s, h, [0, 0.035, 0], k);
    // pernas: coxote em duas placas, joelheira, greva e bota blindada
    segPlate(model, k, 'UpperLeg' + s, 'LowerLeg' + s, 0.06, 0.5, 0.094, 0.086, plate);
    segPlate(model, k, 'UpperLeg' + s, 'LowerLeg' + s, 0.5, 0.56, 0.088, 0.088, dark);
    segPlate(model, k, 'UpperLeg' + s, 'LowerLeg' + s, 0.56, 0.95, 0.086, 0.076, plate);
    attach(model, 'LowerLeg' + s, mesh(geo('knee', () => new THREE.SphereGeometry(0.06, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.55)), trim, 0, 0, 0, Math.PI / 2, 0, 0), [0, 0.0, 0.05], k);
    segPlate(model, k, 'LowerLeg' + s, 'Foot' + s, 0.1, 1.0, 0.074, 0.066, plate);
    if (!lo) attach(model, 'LowerLeg' + s, mesh(geo('sStrip', () => box(0.014, 0.16, 0.012)), gl), [0, -0.18, 0.07], k);
    attach(model, 'Foot' + s, grp(mesh(geo('boot', () => box(0.12, 0.09, 0.24)), plate, 0, 0, 0.035), mesh(geo('bootT', () => box(0.124, 0.02, 0.244)), dark, 0, -0.045, 0.035), mesh(geo('bootC', () => new THREE.CylinderGeometry(0.078, 0.074, 0.17, 8)), trim, 0, 0.1, -0.01)), [0, -0.0, 0.0], k);
  }
  // cinturão blindado com placa central
  attach(model, 'Hips', mesh(geo('belt', () => new THREE.CylinderGeometry(0.165, 0.172, 0.07, 10, 1, true)), dark), [0, 0.09, 0], k);
  attach(model, 'Hips', mesh(geo('buck', () => box(0.09, 0.055, 0.025)), trim), [0, 0.09, 0.172], k);
}
// capacete fechado (casco + máscara angulosa + viseira em faixa + crista); aberto = rosto à mostra com viseira levantada
export function plateHelmet(model, k, o = {}) {
  const shell = MM(o.shell, 0.9, 0.26), face = MM(o.face ?? o.shell, 0.9, 0.24), vis = MM(o.visor, 0, 0.4, 2.2), dark = MM(0x15181d, 0.6, 0.45);
  const g = grp(mesh(geo('hShell', () => new THREE.SphereGeometry(0.152, ARMOR.low ? 10 : 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.6)), shell),
    mesh(geo('hCrest', () => box(0.034, 0.024, 0.25)), face, 0, 0.145, -0.01));
  if (!o.open) {
    g.add(mesh(geo('hFace', () => box(0.17, 0.12, 0.05)), face, 0, -0.03, 0.118));
    g.add(mesh(geo('hChin', () => box(0.12, 0.05, 0.06)), face, 0, -0.1, 0.1, 0.35, 0, 0));
    for (const s of [-1, 1]) g.add(mesh(geo('hCheek', () => box(0.04, 0.12, 0.12)), shell, s * 0.12, -0.04, 0.05, 0, s * 0.15, 0));
    g.add(mesh(geo('hVis', () => box(0.16, 0.024, 0.012)), vis, 0, 0.012, 0.145));
    g.add(mesh(geo('hVent', () => box(0.06, 0.01, 0.012)), dark, 0, -0.07, 0.132));
  } else { g.add(mesh(geo('hVisUp', () => box(0.19, 0.03, 0.04)), vis, 0, 0.07, 0.125)); for (const s of [-1, 1]) g.add(mesh(geo('hEar', () => box(0.03, 0.08, 0.08)), shell, s * 0.15, -0.02, 0)); }
  return attach(model, 'Head', g, [0, 0.11, 0.005], k);
}

// t431: traje de titã (gigantes): armadura marinho/grafite com placas prata, emblema de sol dourado e energia dourada nos punhos — desenho próprio
export function titanSuit(model, k, o = {}) {
  plateArmor(model, k, { plate: o.plate ?? 0xb9c0c8, trim: o.trim ?? 0x1c2a44, dark: o.suit ?? 0x1c2a44, glow: 0xffc44d, pm: 0.92, pr: 0.22, core: false }); // t467: placas
  const silver = M(0xc9ced6, { metalness: 0.95, roughness: 0.2 }), sun = GLOW(0xffc44d, 2.6), navy = M(o.suit ?? 0x1c2a44, { metalness: 0.5, roughness: 0.4 });
  // emblema de sol: disco + 12 raios finos alternados (desenho próprio)
  const em = grp(mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.02, 16), sun, 0, 0, 0, Math.PI / 2));
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, L = i % 2 ? 0.05 : 0.08; em.add(mesh(box(0.012, L, 0.012), sun, Math.cos(a) * (0.05 + L / 2), Math.sin(a) * (0.05 + L / 2), 0, 0, 0, a - Math.PI / 2)); }
  attach(model, 'Torso', em, [0, 0.17, 0.162], k);
  // ombreiras prata grandes por cima, cinto prata com placa central
  // (t467: ombreiras/cinto/manoplas agora vêm da armadura de placas)
  // manoplas prata e energia dourada em volta dos punhos
  const fx = new THREE.MeshBasicMaterial({ color: 0xffc44d, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  for (const s of ['L', 'R']) { attach(model, 'Palm' + s, grp(mesh(new THREE.SphereGeometry(0.07, 10, 8), navy), mesh(new THREE.IcosahedronGeometry(0.11, 1), fx)), [0, 0.04, 0], k); }
}

export const HEROES = {
  teia: {
    id: 'teia', label: 'Vértice', name: 'Ágil e escaladora', base: 'ela', height: 1.72, power: 'teia', emoji: '🪝',
    powerTxt: 'escala paredes e se balança entre os prédios com um gancho de cabo',
    colors: { Shirt: 0x1d3f45, Pants: 0x15181d, Shoes: 0x22272e, Hair: 0x15181d, HairBase: 0x15181d, Skin: 0x15181d },
    fallback: { skin: 0x15181d, shirt: 0x1d3f45, pants: 0x15181d, hair: 0x15181d, stripe: 0x4ff7e0 },
    gear(model, k) {
      helmet(model, k, M(0x1c2127, { metalness: 0.7, roughness: 0.3 }), GLOW(0x4ff7e0, 1.8));
      tacArmor(model, k, { plate: 0x2a3038, trim: 0x4b5560, glow: 0x4ff7e0 });
      // lançadores de cabo nos pulsos
      for (const s of ['L', 'R']) attach(model, 'Palm' + s, mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.08, 8), M(0x0b0e14, { metalness: 0.6 })), [0, 0.07, 0], k);
    },
  },
  solar: {
    id: 'solar', label: 'Armadura Solar', name: 'Voa e paira', base: 'ele', height: 1.86, power: 'voo', emoji: '☀️',
    powerTxt: 'voa e paira no céu de Lúmen',
    colors: { Shirt: 0x2b2e33, Pants: 0x24272c, Socks: 0x2b2e33, Hair: 0x2b2e33, Eyes: 0x2b2e33, Skin: 0x24272c },
    metal: { Shirt: 0.7, Pants: 0.55, Socks: 0.7, Hair: 0.7, Skin: 0.55, Eyes: 0.7 },
    fallback: { skin: 0x24272c, shirt: 0x2b2e33, pants: 0x24272c, hair: 0x2b2e33, stripe: 0xd9b45a },
    gear(model, k) {
      const sun = GLOW(0xfff1b8, 2.4);
      plateHelmet(model, k, { shell: 0x3a3f47, face: 0xc9a24e, visor: 0x9fdcff });
      plateArmor(model, k, { plate: 0xc9a24e, trim: 0x3a3f47, glow: 0xffd27a, pm: 0.92, pr: 0.24, core: false }); // t467: armadura de placas grafite/dourada
      // emblema solar: hexágono com raios (desenho próprio)
      const em = grp(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.02, 6), sun, 0, 0, 0, Math.PI / 2));
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + Math.PI / 6; em.add(mesh(box(0.01, 0.035, 0.01), sun, Math.cos(a) * 0.065, Math.sin(a) * 0.065, 0, 0, 0, a - Math.PI / 2)); }
      attach(model, 'Torso', em, [0, 0.17, 0.16], k);
      const flame = new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
      const jets = [];
      for (const s of ['L', 'R']) { const j = mesh(new THREE.ConeGeometry(0.07, 0.45, 8), flame, 0, -0.25, 0, Math.PI); j.visible = false; jets.push(j); attach(model, 'Foot' + s, j, [0, -0.05, 0.03], k); }
      for (const s of ['L', 'R']) { const j = mesh(new THREE.ConeGeometry(0.04, 0.22, 8), flame, 0, -0.12, 0, Math.PI); j.visible = false; jets.push(j); attach(model, 'Palm' + s, j, [0, -0.05, 0], k); }
      model.userData.jets = jets;
    },
  },
  colosso: {
    id: 'colosso', label: 'Colosso', name: 'Gigante gentil', base: 'ele', height: 2.35, bulk: 1.36, power: 'forca', emoji: '💪',
    powerTxt: 'super pulo e levanta carros (com cuidado, sem estragar nada)',
    colors: { Shirt: 0x1c2a44, Pants: 0x18233a, Socks: 0x1c2a44, Hair: 0x14110e, Eyes: 0x1a1a1a, Skin: 0x8d5a3b },
    fallback: { skin: 0x8d5a3b, shirt: 0x1c2a44, pants: 0x18233a, hair: 0x14110e, stripe: 0xc9ced6 },
    gear(model, k) { titanSuit(model, k); },
  },
  sentinela: {
    id: 'sentinela', label: 'Sentinela', name: 'Escudo e impulso', base: 'ele', height: 1.82, power: 'escudo', emoji: '🛡️',
    powerTxt: 'arrancada com escudo que quica nas paredes',
    colors: { Shirt: 0x1e3a44, Pants: 0x22262c, Socks: 0x22262c, Hair: 0x2a1c12, Eyes: 0x1a1a1a, Skin: 0xb07a52 },
    fallback: { skin: 0xb07a52, shirt: 0x1e3a44, pants: 0x22262c, hair: 0x2a1c12, stripe: 0xd9b45a },
    gear(model, k) {
      const steel = M(0x2f353d, { metalness: 0.75, roughness: 0.32 }), gold = M(0xc9a24e, { metalness: 0.85, roughness: 0.3 }), teal = GLOW(0x4ff7e0, 1.4);
      plateHelmet(model, k, { shell: 0x2f353d, visor: 0x4ff7e0, open: true });
      plateArmor(model, k, { plate: 0x3a434d, trim: 0xc9a24e, dark: 0x1e3a44, glow: 0x4ff7e0, pm: 0.85, pr: 0.3 });
      // escudo hexagonal de aço com aro dourado e anel turquesa (desenho próprio)
      const sh = grp(mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 6), gold), mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.036, 6), steel), mesh(new THREE.TorusGeometry(0.15, 0.012, 6, 6), teal, 0, 0.02, 0, Math.PI / 2), mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.045, 6), teal));
      sh.children.forEach(c => { if (c.geometry.type === 'TorusGeometry') { c.rotation.set(0, Math.PI / 2, 0); c.position.set(0.02, 0, 0); } else c.rotation.z = Math.PI / 2; });
      model.userData.shield = attach(model, 'LowerArmL', sh, [0.09, -0.12, 0.02], k);
    },
  },
  ferreo: {
    id: 'ferreo', label: 'Férreo', name: 'Levita com estilo', base: 'ele', height: 1.88, power: 'levitar', emoji: '🌀',
    powerTxt: 'levita e flutua devagar (pose séria, mas gente boa)',
    colors: { Shirt: 0x30343a, Pants: 0x26292e, Socks: 0x26292e, Hair: 0x2c2c2c, Eyes: 0x1a1a1a, Skin: 0xb98a66 },
    fallback: { skin: 0xb98a66, shirt: 0x30343a, pants: 0x26292e, hair: 0x2c2c2c, stripe: 0x9ea6ad },
    gear(model, k) {
      const cloth = M(0x24272b, { roughness: 0.85, side: THREE.DoubleSide });
      plateHelmet(model, k, { shell: 0x8f979f, face: 0x6d757d, visor: 0xffc46b });
      plateArmor(model, k, { plate: 0x9aa2aa, trim: 0x30343a, glow: 0xffc46b, pm: 0.92, pr: 0.22 });
      // t467: capa estreita e reta só nas costas (sem silhueta de vestido): não alarga para baixo, fica atrás dos ombros largos
      const capeGeo = new THREE.PlaneGeometry(0.4, 1.0, 4, 6); capeGeo.translate(0, -0.52, 0);
      const pos = capeGeo.attributes.position; for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i); pos.setZ(i, x * x * 1.4 + y * 0.1); pos.setX(i, x * (1 + y * 0.12)); } capeGeo.computeVertexNormals();
      const capeM = mesh(capeGeo, cloth); attach(model, 'Torso', grp(capeM), [0, 0.3, -0.17], k); model.userData.cape = capeM;
    },
  },
  tita: {
    id: 'tita', label: 'Titã', name: 'Pisão de onda', base: 'ele', height: 2.5, bulk: 1.2, power: 'impacto', emoji: '🌊',
    powerTxt: 'pisão no chão que solta uma onda de luz (só visual)',
    colors: { Shirt: 0x2a2d33, Pants: 0x202328, Socks: 0x2a2d33, Hair: 0x1a1410, Eyes: 0x1a1a1a, Skin: 0x6b4a35 },
    fallback: { skin: 0x6b4a35, shirt: 0x2a2d33, pants: 0x202328, hair: 0x1a1410, stripe: 0xd9a441 },
    gear(model, k) {
      const gold = M(0xb48a3c, { metalness: 0.85, roughness: 0.3 });
      plateArmor(model, k, { plate: 0x4a5059, trim: 0xb48a3c, dark: 0x2a2d33, glow: 0x4ff7e0, pm: 0.9, pr: 0.26 });
      // braçadeira de impacto (desenho próprio): placas facetadas e um núcleo turquesa
      const g = grp(mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.16, 6), gold), mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 6), GLOW(0x4ff7e0, 2.2), 0, -0.02, 0.065, Math.PI / 2));
      model.userData.gauntlet = attach(model, 'LowerArmR', g, [0, -0.1, 0], k);
    },
  },
  atlas: {
    id: 'atlas', label: 'Atlas Índigo', name: 'Onda de choque dourada', base: 'ele', height: 2.4, bulk: 1.34, power: 'onda', emoji: '🌅',
    powerTxt: 'pisão que solta uma onda de choque dourada e derruba postes, guarda-sóis e palmeiras (ninguém se machuca)',
    colors: { Shirt: 0x1a2440, Pants: 0x161f36, Socks: 0x1a2440, Hair: 0x141826, Eyes: 0xdfe5ee, Skin: 0x3f5fa8 },
    fallback: { skin: 0x3f5fa8, shirt: 0x1a2440, pants: 0x161f36, hair: 0x141826, stripe: 0xffc44d },
    gear(model, k) {
      const skin = M(0x3f5fa8, { roughness: 0.55 });
      titanSuit(model, k, { suit: 0x1a2440 });
      // rosto próprio: queixo quadrado, olhos prata e cicatriz na sobrancelha esquerda
      attach(model, 'Head', mesh(box(0.15, 0.06, 0.08), skin), [0, -0.005, 0.085], k);
      const eye = GLOW(0xe6ecf5, 1.2); for (const s of [-1, 1]) attach(model, 'Head', mesh(box(0.03, 0.012, 0.01), eye), [s * 0.045, 0.1, 0.132], k);
      attach(model, 'Head', mesh(box(0.008, 0.045, 0.01), M(0x8fa6d8, { roughness: 0.4 }), 0, 0, 0, 0, 0, 0.35), [0.05, 0.125, 0.132], k);
    },
  },
  // ==== ESQUADRÃO SOLARA SKY 2088 (9 personagens fiéis ao site oficial, acrescentados sem remover os clássicos) ====
  sky_colosso: {
    id: 'sky_colosso', sky2088: true, badge: 'SKY 2088', cor: '#ff8a4c',
    label: 'Colosso Maré', name: 'Gigante semi-robótico', role: 'Gigante semi-robótico',
    funcao: 'Resgate pesado', traje: 'Placas que se expandem e travam como armadura de carga',
    bio: 'Ex-mergulhador de resgate do porto, ganhou um exotraje de bronze-coral depois de um acidente. Com 3,4 metros, ergue barcos encalhados, segura pontes e abre caminho em enchentes. Fala pouco e sorri muito.',
    base: 'ele', height: 2.65, bulk: 1.42, power: 'forca', emoji: '🦾',
    powerTxt: 'super pulo, ergue veículos com cuidado e resistência pesada de resgate',
    stats: { walk: 1.06, jump: 1.28, swim: 1.25, air: 1.05, nitro: 1.15, reward: 1.2 },
    statsDesc: ['💪 Força +28% pulo', '🌊 Nado +25%', '💰 Resgate +20%'],
    colors: { Shirt: 0x3b241c, Pants: 0x261d1c, Socks: 0x2b211f, Hair: 0x1a120d, Eyes: 0x1a1a1a, Skin: 0x8f593c },
    metal: { Shirt: 0.72, Pants: 0.65, Socks: 0.75 },
    fallback: { skin: 0x8f593c, shirt: 0xcd7f4a, pants: 0x261d1c, hair: 0x1a120d, stripe: 0xff6e4a },
    gear(model, k) {
      const bronze = new THREE.MeshPhysicalMaterial({ color: 0xc97b46, metalness: 0.88, roughness: 0.24, clearcoat: 0.55, clearcoatRoughness: 0.25 });
      const coral = new THREE.MeshPhysicalMaterial({ color: 0xff6e4a, metalness: 0.6, roughness: 0.3, clearcoat: 0.7 });
      const hydro = M(0x1b2028, { metalness: 0.75, roughness: 0.38 });
      const gl = GLOW(0xff8a4c, 2.4);
      plateArmor(model, k, { plate: 0xc97b46, trim: 0xff6e4a, dark: 0x261d1c, glow: 0xff8a4c, pm: 0.9, pr: 0.24, core: false });
      attach(model, 'Torso', grp(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 12), hydro, 0, 0, 0, Math.PI / 2), mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.036, 12), gl, 0, 0, 0.004, Math.PI / 2)), [0, 0.16, 0.158], k);
      for (const s of [-1, 1]) {
        attach(model, 'Torso', grp(mesh(box(0.14, 0.1, 0.16), bronze), mesh(box(0.145, 0.024, 0.165), coral, 0, 0.02, 0)), [s * 0.23, 0.28, 0], k);
        attach(model, 'Palm' + (s < 0 ? 'L' : 'R'), grp(mesh(box(0.12, 0.13, 0.12), bronze), mesh(box(0.125, 0.022, 0.125), gl, 0, -0.02, 0)), [0, 0.02, 0], k);
      }
    },
  },
  sky_iris: {
    id: 'sky_iris', sky2088: true, badge: 'SKY 2088', cor: '#29f0ff',
    label: 'Íris Sombra', name: 'Agente de inteligência', role: 'Agente de inteligência',
    funcao: 'Investigação e navegação', traje: 'Tecido que muda de cor e computador de pulso holográfico',
    bio: 'Investigadora da Guarda Costeira de Solara. Encontra pessoas desaparecidas, desmonta golpes e mapeia a cidade com hologramas antes de cada missão do esquadrão.',
    base: 'ela', height: 1.72, power: 'teia', emoji: '🕶️',
    powerTxt: 'infiltração ágil com cabo tático e navegação holográfica',
    stats: { walk: 1.18, jump: 1.12, swim: 1.1, air: 1.12, nitro: 1.18, reward: 1.15 },
    statsDesc: ['⚡ Agilidade +18%', '🧭 Radar & Voo +12%', '💰 Bônus +15%'],
    colors: { Shirt: 0x114b5f, Pants: 0x0e2a38, Shoes: 0x1c2530, Hair: 0x111318, HairBase: 0x111318, Skin: 0xc28e6b },
    metal: { Shirt: 0.45, Pants: 0.4 },
    fallback: { skin: 0xc28e6b, shirt: 0x114b5f, pants: 0x0e2a38, hair: 0x111318, stripe: 0x29f0ff },
    gear(model, k) {
      const stealth = new THREE.MeshPhysicalMaterial({ color: 0x135368, metalness: 0.55, roughness: 0.28, clearcoat: 0.75 });
      const silver = new THREE.MeshPhysicalMaterial({ color: 0xc8d6e5, metalness: 0.9, roughness: 0.2 });
      const holo = new THREE.MeshBasicMaterial({ color: 0x29f0ff, transparent: true, opacity: 0.62, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
      const gl = GLOW(0x29f0ff, 2.2);
      tacArmor(model, k, { suit: 0x0f3b4c, plate: 0x165e75, trim: 0xc8d6e5, glow: 0x29f0ff, pm: 0.6, pr: 0.26 });
      // visor tático translúcido + colar prata
      attach(model, 'Head', grp(mesh(box(0.17, 0.042, 0.06), holo, 0, 0.095, 0.11), mesh(box(0.18, 0.012, 0.065), silver, 0, 0.118, 0.105)), [0, 0, 0], k);
      // computador de pulso holográfico no braço esquerdo
      attach(model, 'LowerArmL', grp(mesh(new THREE.CylinderGeometry(0.056, 0.052, 0.12, 10), stealth), mesh(box(0.05, 0.07, 0.018), gl, 0, 0, 0.055), mesh(new THREE.PlaneGeometry(0.18, 0.12), holo, 0, 0.02, 0.12, -0.35, 0, 0)), [0, -0.06, 0], k);
    },
  },
  sky_kaua: {
    id: 'sky_kaua', sky2088: true, badge: 'SKY 2088', cor: '#ffb13b',
    label: 'Kauã Salto', name: 'Acrobata escalador', role: 'Acrobata escalador',
    funcao: 'Escalada e entregas urgentes', traje: 'Luvas de aderência e botas magnéticas que acendem ao grudar',
    bio: 'Tem 18 anos e cresceu fazendo parkour na Ocean Drive. Sobe qualquer prédio para levar kits de primeiros socorros, soltar drones presos e chegar onde o aerotáxi não pousa.',
    base: 'ele', height: 1.76, power: 'teia', emoji: '🧗',
    powerTxt: 'parkour de alta velocidade, escala fachadas de vidro e se balança entre torres',
    stats: { walk: 1.24, jump: 1.22, swim: 1.1, air: 1.06, nitro: 1.2, reward: 1.15 },
    statsDesc: ['🏃 Corrida +24%', '🦘 Pulo +22%', '🔥 Nitro +20%'],
    colors: { Shirt: 0xff8c1a, Pants: 0xebeff5, Socks: 0xff8c1a, Hair: 0x1a120b, Eyes: 0x1a1a1a, Skin: 0x9c6540 },
    fallback: { skin: 0x9c6540, shirt: 0xff8c1a, pants: 0xebeff5, hair: 0x1a120b, stripe: 0xffb13b },
    gear(model, k) {
      const orange = new THREE.MeshPhysicalMaterial({ color: 0xff8c1a, metalness: 0.25, roughness: 0.38, clearcoat: 0.45 });
      const white = new THREE.MeshPhysicalMaterial({ color: 0xf4f7fb, metalness: 0.15, roughness: 0.35, clearcoat: 0.5 });
      const gl = GLOW(0xffb13b, 2.4);
      // cabelo cacheado volumoso
      const curls = grp();
      const hairM = M(0x18100a, { roughness: 0.85 });
      for (const [cx, cy, cz, r] of [[0, 0.22, 0, 0.11], [-0.07, 0.2, 0.03, 0.07], [0.07, 0.2, 0.03, 0.07], [0, 0.2, -0.07, 0.08], [-0.06, 0.19, -0.05, 0.07], [0.06, 0.19, -0.05, 0.07]]) curls.add(mesh(new THREE.SphereGeometry(r, 8, 6), hairM, cx, cy, cz));
      attach(model, 'Head', curls, [0, 0, 0], k);
      // colete parkour branco e laranja + mochila compacta de kits
      attach(model, 'Torso', grp(mesh(box(0.28, 0.32, 0.22), orange), mesh(box(0.18, 0.24, 0.08), white, 0, 0.03, -0.14), mesh(box(0.14, 0.03, 0.02), gl, 0, 0.12, 0.12)), [0, 0.08, 0], k);
      // luvas de aderência + botas magnéticas luminosas
      for (const s of ['L', 'R']) {
        attach(model, 'Palm' + s, grp(mesh(new THREE.CylinderGeometry(0.048, 0.044, 0.1, 10), orange), mesh(new THREE.TorusGeometry(0.048, 0.012, 6, 12), gl, 0, 0.02, 0, Math.PI / 2)), [0, 0.03, 0], k);
        attach(model, 'Foot' + s, grp(mesh(box(0.11, 0.07, 0.22), white, 0, -0.01, 0.04), mesh(box(0.116, 0.02, 0.228), gl, 0, -0.04, 0.04)), [0, 0, 0], k);
      }
    },
  },
  sky_nuno: {
    id: 'sky_nuno', sky2088: true, badge: 'SKY 2088', cor: '#5ef0ff',
    label: 'Nuno Céu', name: 'Herói voador superforte', role: 'Herói voador superforte',
    funcao: 'Resgate aéreo', traje: 'Aletas de propulsão que se abrem como asas',
    bio: 'Piloto de testes que fundiu o corpo a um traje de voo iônico. Segura aerotáxis em pane, leva barcos de volta à praia e é o mais rápido do céu de Miami 2088.',
    base: 'ele', height: 1.88, bulk: 1.12, power: 'voo', emoji: '🪽',
    powerTxt: 'voo iônico supersônico com aletas propulsoras e pilotagem de elite',
    stats: { walk: 1.14, jump: 1.2, swim: 1.15, air: 1.22, nitro: 1.25, reward: 1.15 },
    statsDesc: ['🪽 Voo Iônico', '✈️ Aeronaves +22%', '🔥 Nitro +25%'],
    colors: { Shirt: 0xeaf4ff, Pants: 0xdbe9f6, Socks: 0x00bcd4, Hair: 0x201812, Eyes: 0x1a1a1a, Skin: 0xc9926b },
    metal: { Shirt: 0.5, Pants: 0.45, Socks: 0.7 },
    fallback: { skin: 0xc9926b, shirt: 0xeaf4ff, pants: 0xdbe9f6, hair: 0x201812, stripe: 0x5ef0ff },
    gear(model, k) {
      const pearl = new THREE.MeshPhysicalMaterial({ color: 0xf0f6ff, metalness: 0.35, roughness: 0.16, clearcoat: 1.0, clearcoatRoughness: 0.1 });
      const cyan = new THREE.MeshPhysicalMaterial({ color: 0x00d9f5, metalness: 0.75, roughness: 0.22, clearcoat: 0.7 });
      const gl = GLOW(0x5ef0ff, 2.5);
      plateArmor(model, k, { plate: 0xeaf4ff, trim: 0x00d9f5, dark: 0x1b3347, glow: 0x5ef0ff, pm: 0.55, pr: 0.18, core: true });
      // aletas de propulsão nas costas que se abrem como asas
      const pack = grp(mesh(box(0.24, 0.3, 0.1), pearl), mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 12), gl, 0, 0.04, -0.05, Math.PI / 2));
      for (const s of [-1, 1]) {
        pack.add(mesh(box(0.46, 0.13, 0.025), pearl, s * 0.3, 0.1, -0.04, 0, -s * 0.22, s * 0.24));
        pack.add(mesh(box(0.42, 0.03, 0.03), gl, s * 0.3, 0.04, -0.04, 0, -s * 0.22, s * 0.24));
        pack.add(mesh(box(0.32, 0.08, 0.02), cyan, s * 0.24, -0.03, -0.05, 0, -s * 0.2, s * 0.12));
      }
      attach(model, 'Torso', pack, [0, 0.14, -0.15], k);
      const flame = new THREE.MeshBasicMaterial({ color: 0x5ef0ff, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
      const jets = [];
      for (const s of ['L', 'R']) {
        const jf = mesh(new THREE.ConeGeometry(0.07, 0.48, 8), flame, 0, -0.26, 0, Math.PI); jf.visible = false; jets.push(jf); attach(model, 'Foot' + s, jf, [0, -0.05, 0.03], k);
        const jp = mesh(new THREE.ConeGeometry(0.042, 0.24, 8), flame, 0, -0.12, 0, Math.PI); jp.visible = false; jets.push(jp); attach(model, 'Palm' + s, jp, [0, -0.05, 0], k);
      }
      model.userData.jets = jets;
    },
  },
  sky_jaci: {
    id: 'sky_jaci', sky2088: true, badge: 'SKY 2088', cor: '#a6ff3b',
    label: 'Jaci Flecha', name: 'Arqueira tecnológica', role: 'Arqueira tecnológica',
    funcao: 'Cabos de resgate e sinalização', traje: 'Arco dobrável de carbono e visor de mira',
    bio: 'Nascida nos Glades, transformou o arco da avó em uma ferramenta de resgate: dispara cabos de tirolesa, drones sinalizadores e boias infláveis com precisão milimétrica.',
    base: 'ela', height: 1.74, power: 'teia', emoji: '🏹',
    powerTxt: 'cabos de tirolesa de precisão, sinalização tática e agilidade de caça',
    stats: { walk: 1.16, jump: 1.18, swim: 1.12, air: 1.1, nitro: 1.18, reward: 1.15 },
    statsDesc: ['🏹 Precisão +18% pulo', '⚡ Corrida +16%', '🔥 Nitro +18%'],
    colors: { Shirt: 0x252a30, Pants: 0x1b1f24, Shoes: 0x252a30, Hair: 0x140e0a, HairBase: 0x140e0a, Skin: 0xa66e4a },
    metal: { Shirt: 0.4, Pants: 0.35 },
    fallback: { skin: 0xa66e4a, shirt: 0x252a30, pants: 0x1b1f24, hair: 0x140e0a, stripe: 0xa6ff3b },
    gear(model, k) {
      const carbon = new THREE.MeshPhysicalMaterial({ color: 0x232830, metalness: 0.65, roughness: 0.3, clearcoat: 0.5 });
      const lime = GLOW(0xa6ff3b, 2.3);
      const hairM = M(0x140e0a, { roughness: 0.75 });
      tacArmor(model, k, { suit: 0x1d2228, plate: 0x2c333c, trim: 0x14181e, glow: 0xa6ff3b, pm: 0.65, pr: 0.3 });
      // tranças longas + visor de mira verde-limão no olho direito
      for (const s of [-1, 1]) attach(model, 'Head', grp(mesh(new THREE.CylinderGeometry(0.026, 0.018, 0.48, 8), hairM, 0, -0.22, 0), mesh(new THREE.TorusGeometry(0.022, 0.007, 6, 10), lime, 0, -0.4, 0, Math.PI / 2)), [s * 0.095, 0.06, -0.06], k);
      attach(model, 'Head', grp(mesh(box(0.08, 0.036, 0.02), new THREE.MeshBasicMaterial({ color: 0xa6ff3b, transparent: true, opacity: 0.65, toneMapped: false }), -0.042, 0.095, 0.135), mesh(box(0.09, 0.01, 0.024), carbon, -0.042, 0.114, 0.13)), [0, 0, 0], k);
      // arco dobrável de carbono nas costas + aljava de drones sinalizadores
      const bow = grp(mesh(new THREE.TorusGeometry(0.36, 0.018, 8, 18, Math.PI * 1.1), carbon, 0, 0, 0, 0, 0, -Math.PI * 0.55), mesh(box(0.008, 0.68, 0.008), lime, -0.1, 0, 0));
      attach(model, 'Torso', bow, [0.06, 0.12, -0.16], k, [0, 0, 0.35]);
    },
  },
  sky_lumi: {
    id: 'sky_lumi', sky2088: true, badge: 'SKY 2088', cor: '#6fffe0',
    label: 'Lumi Arcana', name: 'Feiticeira de energia', role: 'Feiticeira de energia',
    funcao: 'Proteção e energia', traje: 'Painéis translúcidos que viram asas de luz',
    bio: 'Pesquisadora de energia solar que aprendeu a moldar luz. Desvia enchentes, ergue pontes de luz para pedestres e acende a cidade inteira quando falta energia.',
    base: 'ela', height: 1.75, power: 'voo', emoji: '✨',
    powerTxt: 'asas de luz solar para voar e recarga super-rápida de energia/nitro',
    stats: { walk: 1.12, jump: 1.16, swim: 1.12, air: 1.15, nitro: 1.38, reward: 1.2 },
    statsDesc: ['✨ Asas de Luz', '⚡ Nitro +38%', '💰 Bônus +20%'],
    colors: { Shirt: 0xf4f5fa, Pants: 0xe8eaf2, Shoes: 0xd9b45a, Hair: 0xd6dce6, HairBase: 0xc5cdd9, Skin: 0x7a4b32 },
    metal: { Shirt: 0.3, Shoes: 0.85 },
    fallback: { skin: 0x7a4b32, shirt: 0xf4f5fa, pants: 0xe8eaf2, hair: 0xd6dce6, stripe: 0x6fffe0 },
    gear(model, k) {
      const gold = new THREE.MeshPhysicalMaterial({ color: 0xffd166, metalness: 0.92, roughness: 0.18, clearcoat: 0.8 });
      const lightWing = new THREE.MeshBasicMaterial({ color: 0x6fffe0, transparent: true, opacity: 0.52, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
      const goldGl = GLOW(0xffd166, 2.2);
      const dreadM = M(0xd8dfe8, { roughness: 0.45, metalness: 0.25 });
      // dreads prateados
      const dreads = grp();
      for (let i = -3; i <= 3; i++) dreads.add(mesh(new THREE.CylinderGeometry(0.017, 0.013, 0.36, 6), dreadM, i * 0.032, -0.08, -0.08 - Math.abs(i) * 0.006, 0.14, 0, i * 0.06));
      attach(model, 'Head', dreads, [0, 0.08, 0], k);
      // peitoral branco/dourado + painéis translúcidos que viram asas de luz
      attach(model, 'Torso', grp(mesh(box(0.24, 0.26, 0.06), gold, 0, 0.14, 0.11), mesh(new THREE.OctahedronGeometry(0.045, 0), goldGl, 0, 0.16, 0.15)), [0, 0, 0], k);
      const wings = grp();
      for (const s of [-1, 1]) {
        wings.add(mesh(new THREE.PlaneGeometry(0.55, 0.22), lightWing, s * 0.34, 0.16, -0.05, 0, -s * 0.32, s * 0.28));
        wings.add(mesh(new THREE.PlaneGeometry(0.42, 0.16), lightWing, s * 0.28, -0.02, -0.06, 0, -s * 0.28, s * 0.08));
        wings.add(mesh(box(0.46, 0.018, 0.018), gold, s * 0.3, 0.22, -0.04, 0, -s * 0.32, s * 0.28));
      }
      attach(model, 'Torso', wings, [0, 0.14, -0.14], k);
      for (const s of ['L', 'R']) attach(model, 'Palm' + s, mesh(new THREE.TorusGeometry(0.08, 0.012, 8, 16), GLOW(0x6fffe0, 2.4), 0, 0.02, 0, Math.PI / 2), [0, 0, 0], k);
    },
  },
  sky_dara: {
    id: 'sky_dara', sky2088: true, badge: 'SKY 2088', cor: '#ffb020',
    label: 'Dara Égide', name: 'Líder do Esquadrão Solara', role: 'Líder do Esquadrão Solara',
    funcao: 'Liderança e proteção', traje: 'Bracelete que projeta escudo de luz âmbar',
    bio: 'Comandante do Esquadrão Solara. Projeta um escudo hexagonal de luz sólida para proteger pessoas de destroços e tempestades, e coordena cada resgate pelo rádio.',
    base: 'ela', height: 1.78, power: 'escudo', emoji: '🛡️',
    powerTxt: 'escudo hexagonal de luz âmbar e liderança que multiplica recompensas',
    stats: { walk: 1.1, jump: 1.1, swim: 1.1, air: 1.14, nitro: 1.2, reward: 1.3 },
    statsDesc: ['🛡️ Escudo Âmbar', '💰 Recompensas +30%', '✈️ Voo +14%'],
    colors: { Shirt: 0x24272c, Pants: 0x1c1f24, Shoes: 0x24272c, Hair: 0xbcc4cf, HairBase: 0x9aa4b2, Skin: 0x9c6b4e },
    metal: { Shirt: 0.55, Pants: 0.45 },
    fallback: { skin: 0x9c6b4e, shirt: 0x24272c, pants: 0x1c1f24, hair: 0xbcc4cf, stripe: 0xffb020 },
    gear(model, k) {
      const amber = new THREE.MeshPhysicalMaterial({ color: 0xffb020, metalness: 0.88, roughness: 0.22, clearcoat: 0.7 });
      const shieldM = new THREE.MeshBasicMaterial({ color: 0xffb020, transparent: true, opacity: 0.46, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
      const gl = GLOW(0xffb020, 2.4);
      plateArmor(model, k, { plate: 0x2f343c, trim: 0xffb020, dark: 0x1b1e23, glow: 0xffb020, pm: 0.82, pr: 0.26, core: true });
      // ombreiras de comandante + escudo hexagonal de luz âmbar no braço esquerdo
      for (const s of [-1, 1]) attach(model, 'Torso', mesh(box(0.12, 0.04, 0.14), amber), [s * 0.2, 0.26, 0], k);
      const hex = grp(
        mesh(new THREE.CircleGeometry(0.32, 6), shieldM, 0, 0, 0.07),
        mesh(new THREE.RingGeometry(0.28, 0.32, 6), gl, 0, 0, 0.072),
        mesh(new THREE.CylinderGeometry(0.056, 0.052, 0.1, 10), amber)
      );
      attach(model, 'LowerArmL', hex, [0, -0.06, 0], k, [0, Math.PI / 2, 0]);
    },
  },
  sky_rafael: {
    id: 'sky_rafael', sky2088: true, badge: 'SKY 2088', cor: '#9cc8ff',
    label: 'Rafael Costa', name: 'Piloto de aerotáxi', role: 'Piloto de aerotáxi',
    funcao: 'Pilotagem e turismo', traje: 'Jaqueta com fibras de luz e fone de cabine',
    bio: 'Gente como a gente: piloto de aerotáxi, conhece cada skyport da cidade e conta as melhores histórias do rádio. É o seu guia no modo carreira.',
    base: 'ele', height: 1.80, power: 'escudo', emoji: '🎧',
    powerTxt: 'mestre de helicópteros e aviões com bônus máximo de pilotagem e nitro',
    stats: { walk: 1.08, jump: 1.05, swim: 1.05, air: 1.28, nitro: 1.25, reward: 1.2 },
    statsDesc: ['🚁 Pilotagem +28%', '🔥 Nitro +25%', '💰 Turismo +20%'],
    colors: { Shirt: 0x5ea8ff, Pants: 0x222c3c, Socks: 0x1d2430, Hair: 0x241911, Eyes: 0x1a1a1a, Skin: 0xc99672 },
    fallback: { skin: 0xc99672, shirt: 0x5ea8ff, pants: 0x222c3c, hair: 0x241911, stripe: 0x9cc8ff },
    gear(model, k) {
      const jacket = new THREE.MeshPhysicalMaterial({ color: 0x5ea8ff, metalness: 0.18, roughness: 0.42, clearcoat: 0.35 });
      const dark = M(0x1b2230, { metalness: 0.6, roughness: 0.35 });
      const fiber = GLOW(0x7be0ff, 2.1);
      // jaqueta de piloto com fibras de luz
      attach(model, 'Torso', grp(mesh(box(0.3, 0.36, 0.22), jacket), mesh(box(0.31, 0.02, 0.23), fiber, 0, 0.14, 0), mesh(box(0.024, 0.34, 0.02), fiber, 0.08, 0, 0.112), mesh(box(0.024, 0.34, 0.02), fiber, -0.08, 0, 0.112)), [0, 0.08, 0], k);
      // fone de cabine + microfone + barba curta
      const headset = grp(
        mesh(new THREE.TorusGeometry(0.115, 0.012, 8, 16, Math.PI), dark, 0, 0.13, 0),
        mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.026, 12), dark, -0.115, 0.09, 0, 0, 0, Math.PI / 2),
        mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.026, 12), dark, 0.115, 0.09, 0, 0, 0, Math.PI / 2),
        mesh(box(0.09, 0.008, 0.008), fiber, -0.07, 0.055, 0.09, 0, 0.5, 0)
      );
      attach(model, 'Head', headset, [0, 0, 0], k);
    },
  },
  sky_bia: {
    id: 'sky_bia', sky2088: true, badge: 'SKY 2088', cor: '#ff6b4a',
    label: 'Bia Moreira', name: 'Salva-vidas e engenheira de drones', role: 'Salva-vidas e engenheira de drones',
    funcao: 'Resgate no mar', traje: 'Corta-vento de salva-vidas e controle de drones',
    bio: 'Salva-vidas da Praia de Solara e inventora de drones de resgate. Monta, conserta e pilota a frota de drones que vigia o mar.',
    base: 'ela', height: 1.70, power: 'escudo', emoji: '🛟',
    powerTxt: 'nado ultra-rápido, controle de drones de resgate e estabilidade no mar',
    stats: { walk: 1.14, jump: 1.1, swim: 1.4, air: 1.16, nitro: 1.15, reward: 1.18 },
    statsDesc: ['🏊 Nado +40%', '🚁 Drones/Voo +16%', '💰 Resgate +18%'],
    colors: { Shirt: 0xe63946, Pants: 0x1d3557, Shoes: 0xf1faee, Hair: 0x4a2c18, HairBase: 0x4a2c18, Skin: 0xd49c79 },
    fallback: { skin: 0xd49c79, shirt: 0xe63946, pants: 0x1d3557, hair: 0x4a2c18, stripe: 0xff6b4a },
    gear(model, k) {
      const red = new THREE.MeshPhysicalMaterial({ color: 0xe63946, metalness: 0.12, roughness: 0.36, clearcoat: 0.5 });
      const white = M(0xf8fafc, { roughness: 0.3 });
      const gl = GLOW(0x5ce1ff, 2.0);
      // rabo de cavalo + corta-vento vermelho com faixas refletivas
      attach(model, 'Head', mesh(new THREE.ConeGeometry(0.055, 0.24, 8), M(0x4a2c18, { roughness: 0.75 }), 0, 0.04, -0.14, -2.6, 0, 0), [0, 0.08, 0], k);
      attach(model, 'Torso', grp(mesh(box(0.28, 0.32, 0.2), red), mesh(box(0.29, 0.03, 0.21), white, 0, 0.06, 0), mesh(box(0.29, 0.025, 0.21), white, 0, -0.06, 0)), [0, 0.08, 0], k);
      // controle de drones no pulso + mini drone de resgate no ombro
      attach(model, 'LowerArmR', grp(mesh(box(0.09, 0.06, 0.03), M(0x1e2430, { metalness: 0.7 })), mesh(box(0.065, 0.04, 0.01), gl, 0, 0, 0.018)), [0, -0.08, 0.05], k);
      const drone = grp(mesh(box(0.14, 0.04, 0.12), red), mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.01, 10), gl, -0.08, 0.025, 0.06), mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.01, 10), gl, 0.08, 0.025, 0.06), mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.01, 10), gl, -0.08, 0.025, -0.06), mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.01, 10), gl, 0.08, 0.025, -0.06));
      attach(model, 'Torso', drone, [0.22, 0.32, -0.06], k);
    },
  },
};
// ajustes de material: brilho metálico e partes que brilham
export function heroMaterials(H, mats) {
  for (const m of mats) {
    if (H.metal && H.metal[m.name] != null) { m.metalness = H.metal[m.name]; m.roughness = 0.32; }
    if (H.glow && H.glow[m.name] != null) { m.emissive = new THREE.Color(H.glow[m.name]); m.emissiveIntensity = 1.6; }
  }
}

// ---- "traje nano-metal": roupa tecnológica metálica escura com linhas de luz (estilo próprio de Lúmen) para todos os personagens jogáveis
const SUIT_CLOTH = ['Shirt', 'Pants', 'Socks', 'Shoes']; const SUIT_SKIN = new Set(['teia', 'solar']);
export const SUIT_GLOW = { ela: 0xff4f8b, ele: 0x19e3ff, teia: 0x9cff3a, solar: 0xffd23f, colosso: 0xffc44d, sentinela: 0x4fb3ff, ferreo: 0xff6a2a, tita: 0xb36bff, atlas: 0xffc44d, sky_colosso: 0xff8a4c, sky_iris: 0x29f0ff, sky_kaua: 0xffb13b, sky_nuno: 0x5ef0ff, sky_jaci: 0xa6ff3b, sky_lumi: 0x6fffe0, sky_dara: 0xffb020, sky_rafael: 0x9cc8ff, sky_bia: 0xff6b4a };
export function nanoSuit(A, model, mats, k) {
  const glow = SUIT_GLOW[A.id] ?? 0x29f0ff; const hsl = {};
  for (const m of mats) {
    const cloth = SUIT_CLOTH.includes(m.name) || (m.name === 'Skin' && SUIT_SKIN.has(A.id)); // nesses heróis a "pele" já é o macacão/armadura
    if (!cloth) continue;
    m.color.getHSL(hsl, THREE.SRGBColorSpace); m.color.setHSL(hsl.h, Math.min(hsl.s, 0.5), A.hero ? 0.17 : 0.13, THREE.SRGBColorSpace); m.metalness = 0.85; m.roughness = 0.24; m.envMapIntensity = 1.4; m.emissive = new THREE.Color(glow).multiplyScalar(0.05); m.emissiveIntensity = 1;
  }
  const gm = GLOW(glow, 2.0); const line = (w, h, d) => mesh(box(w, h, d), gm);
  try {
    // peito em V, linha central e cinto de luz
    attach(model, 'Torso', grp(line(0.24, 0.026, 0.02).rotateZ(0.55).translateX(0.08), line(0.24, 0.026, 0.02).rotateZ(-0.55).translateX(-0.08)), [0, 0.06, 0.135], k);
    attach(model, 'Torso', line(0.024, 0.22, 0.02), [0, -0.06, 0.14], k);
    attach(model, 'Torso', line(0.024, 0.3, 0.02), [0, 0.0, -0.13], k);
    attach(model, 'Hips', line(0.34, 0.03, 0.26), [0, 0.06, 0], k);
    // nós de luz nos ombros, cotovelos, joelhos e punhos
    const dot = (r) => mesh(new THREE.SphereGeometry(r, 10, 8), gm);
    for (const s of ['L', 'R']) { attach(model, 'UpperArm' + s, dot(0.04), [0, 0, 0], k); attach(model, 'LowerArm' + s, dot(0.035), [0, 0, 0], k); attach(model, 'LowerLeg' + s, dot(0.04), [0, 0, 0.05], k); attach(model, 'Palm' + s, dot(0.03), [0, 0, 0], k); }
  } catch (e) { console.info('traje nano-metal parcial:', e && e.message); }
}
