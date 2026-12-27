// torresluxo594.js — ACDM-86: evolução das 9 torres da Baía de Plasma (Torre Nexus 2088 torcida + as 8 Torres 2088).
//  1) Arquitetura 3D de alto padrão: molduras/montantes metálicos e lajes de pavimento com relevo (normal procedural),
//     vidro com reflexo Fresnel do céu, varandas 3D em balanço com guarda-corpo de vidro e montantes metálicos (InstancedMesh).
//  2) Interiores luxuosos iluminados com profundidade real: interior mapping procedural no shader da própria fachada
//     (salas com piso de mármore, teto com sanca de luz quente, paredes laterais, parede do fundo com painéis de madeira,
//     quadros, cortinas, mobiliário em silhueta e lustre), com LOD: ganha riqueza conforme a câmera se aproxima.
//  3) Neon calibrado: fitas e halos com brilho equilibrado (nem apagado nem estourado), leve realce de perto.
// Sem texturas novas, sem luzes dinâmicas, sem colisores, sem rede, sem innerHTML/eval. Lazy via src/t483.js (0 KB inicial).
import * as THREE from 'three';

const PARS_V = 'varying vec3 vLxW; varying vec3 vLxN; varying vec2 vLxUv;\n';
const PARS_F = [
  'varying vec3 vLxW; varying vec3 vLxN; varying vec2 vLxUv;',
  'uniform vec2 uLxGrid; uniform float uLxNight; uniform float uLxSeed; uniform float uLxDepth; uniform vec3 uLxFrame;',
  'float lxH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
  'float lxBox(vec2 p, vec2 a, vec2 b){ return step(a.x, p.x) * step(p.x, b.x) * step(a.y, p.y) * step(p.y, b.y); }',
  'float lxLine(float f, float w){ float d = min(f, 1.0 - f); float aa = fwidth(f) * 0.9 + 1e-4; return 1.0 - smoothstep(w - aa, w + aa, d); }',
  // interior mapping: sala em caixa atrás do vidro; devolve a cor do interior
  'vec3 lxRoom(vec2 g, vec3 V, vec3 N, vec3 T, float lod, float lod2, out float litOut){',
  '  vec2 cell = floor(g); vec2 f = fract(g);',
  '  float r = lxH(cell + uLxSeed); float r2 = lxH(cell * 1.31 + uLxSeed * 7.0 + 3.7); float r3 = lxH(cell * 2.17 + uLxSeed * 3.3 + 11.0);',
  '  float night = uLxNight;',
  '  float lit = step(0.30, r) * (0.35 + 0.65 * night) + step(0.86, r) * 0.25; lit = clamp(lit, 0.0, 1.0);',
  '  litOut = lit;',
  '  float wx0 = 0.07, wx1 = 0.93, wy0 = 0.10, wy1 = 0.93;',
  '  vec2 p = clamp((f - vec2(wx0, wy0)) / vec2(wx1 - wx0, wy1 - wy0), 0.0, 1.0);',
  '  vec3 B = vec3(0.0, 1.0, 0.0);',
  '  vec3 d = vec3(dot(V, T), dot(V, B), max(-dot(V, N), 0.04));',
  '  vec3 o = vec3(p.x, p.y, 0.0); float D = uLxDepth;',
  '  float tx = d.x > 0.0 ? (1.0 - o.x) / max(d.x, 1e-4) : -o.x / min(d.x, -1e-4);',
  '  float ty = d.y > 0.0 ? (1.0 - o.y) / max(d.y, 1e-4) : -o.y / min(d.y, -1e-4);',
  '  float tz = D / d.z;',
  '  float t = min(tz, min(tx, ty)); vec3 hp = o + d * t;',
  '  vec3 warm = vec3(1.0, 0.80, 0.55); vec3 cool = vec3(0.78, 0.88, 1.0);',
  '  vec3 lamp = mix(warm, cool, step(0.78, r2) * 0.6);',
  '  vec3 wallC = mix(vec3(0.86, 0.80, 0.70), vec3(0.78, 0.74, 0.68), r3);',
  '  vec3 c;',
  '  if (t >= tz - 1e-4) {', // parede do fundo
  '    vec2 q = hp.xy;',
  '    c = wallC;',
  '    float panel = step(0.5, fract(q.x * 6.0)) * 0.06;',
  '    c = mix(c, vec3(0.42, 0.28, 0.18), lxBox(q, vec2(0.0, 0.0), vec2(1.0, 0.42)) * (0.55 + 0.45 * r2));', // lambril de madeira
  '    c -= panel * lxBox(q, vec2(0.0, 0.0), vec2(1.0, 0.42));',
  '    c = mix(c, vec3(0.20, 0.30, 0.42), lxBox(q, vec2(0.30, 0.52), vec2(0.62, 0.80)) * step(0.35, r3));', // quadro
  '    c = mix(c, vec3(0.72, 0.58, 0.30), lxBox(q, vec2(0.30, 0.52), vec2(0.62, 0.80)) * step(0.35, r3) * (1.0 - lxBox(q, vec2(0.32, 0.54), vec2(0.60, 0.78))));',
  '    float curt = max(lxBox(q, vec2(0.0, 0.0), vec2(0.10 + 0.06 * r2, 1.0)), lxBox(q, vec2(0.90 - 0.06 * r3, 0.0), vec2(1.0, 1.0)));',
  '    c = mix(c, vec3(0.62, 0.52, 0.40), curt);', // cortinas
  '    if (lod > 0.01) {',
  '      c = mix(c, vec3(0.30, 0.22, 0.18), lod * lxBox(q, vec2(0.66, 0.0), vec2(0.86, 0.30)) * step(0.4, r));', // estante/aparador
  '      c = mix(c, lamp * 1.4, lod * step(length((q - vec2(0.76, 0.40)) * vec2(1.0, 1.3)), 0.045) * step(0.4, r));', // abajur
  '    }',
  '    c *= 0.78 + 0.22 * q.y;',
  '  } else if (t >= ty - 1e-4) {',
  '    if (d.y < 0.0) {', // piso: mármore claro com veios e reflexo
  '      vec2 q = vec2(hp.x, hp.z / D);',
  '      float vein = smoothstep(0.42, 0.5, abs(fract(q.x * 2.0 + q.y * 1.3 + r * 3.0) - 0.5));',
  '      c = mix(vec3(0.80, 0.76, 0.68), vec3(0.62, 0.58, 0.52), vein * 0.6);',
  '      c = mix(c, vec3(0.36, 0.24, 0.16), lxBox(q, vec2(0.18, 0.25), vec2(0.82, 0.85)) * 0.35 * step(0.5, r2));', // tapete
  '      c *= 1.08;',
  '    } else {', // teto com sanca de luz quente e lustre
  '      vec2 q = vec2(hp.x, hp.z / D);',
  '      c = vec3(0.92, 0.90, 0.86);',
  '      float cove = max(lxBox(q, vec2(0.04, 0.04), vec2(0.96, 0.10)), lxBox(q, vec2(0.04, 0.90), vec2(0.96, 0.96)));',
  '      cove = max(cove, max(lxBox(q, vec2(0.04, 0.04), vec2(0.10, 0.96)), lxBox(q, vec2(0.90, 0.04), vec2(0.96, 0.96))));',
  '      c = mix(c, lamp * 1.35, cove * (0.35 + 0.65 * lit));',
  '      float ch = step(length((q - vec2(0.5, 0.45)) * vec2(1.0, 0.8)), 0.07 + 0.05 * lod);',
  '      c = mix(c, lamp * 1.8, ch * (0.4 + 0.6 * lit));',
  '      if (lod2 > 0.01) { float arms = step(abs(q.y - 0.45), 0.012) * step(abs(q.x - 0.5), 0.16); c = mix(c, vec3(0.75, 0.62, 0.32), lod2 * arms); }',
  '    }',
  '  } else {', // paredes laterais
  '    vec2 q = vec2(hp.z / D, hp.y);',
  '    c = wallC * 0.82;',
  '    c = mix(c, vec3(0.55, 0.60, 0.70), lxBox(q, vec2(0.35, 0.45), vec2(0.75, 0.82)) * step(0.5, r3) * 0.7);',
  '  }',
  '  if (lod > 0.01) {', // mobiliário em silhueta num plano intermediário
  '    float zs = 0.55 + 0.25 * r2; float ts = zs * D / d.z; vec3 sp = o + d * ts;',
  '    if (ts < t) {',
  '      float sofa = lxBox(sp.xy, vec2(0.22, 0.0), vec2(0.70, 0.20 + 0.05 * r3));',
  '      float back = lxBox(sp.xy, vec2(0.22, 0.0), vec2(0.70, 0.34)) * step(0.5, r);',
  '      float tab = lxBox(sp.xy, vec2(0.40, 0.0), vec2(0.56, 0.12)) * step(r2, 0.5);',
  '      float m = max(sofa, max(back, tab));',
  '      c = mix(c, mix(vec3(0.30, 0.26, 0.30), vec3(0.55, 0.46, 0.36), r3), lod * m * 0.9);',
  '    }',
  '  }',
  '  float depthShade = 0.70 + 0.30 * (1.0 - clamp(t / (D * 1.5), 0.0, 1.0));',
  '  vec3 room = c * depthShade * mix(0.30, 1.18, lit) * mix(vec3(1.0), lamp, 0.35 * lit);',
  '  room += lamp * 0.10 * lit;',
  '  return room;',
  '}',
].join('\n');

function patchFacade(mat, grid, seed, depth) {
  const u = {
    uLxGrid: { value: new THREE.Vector2(grid[0], grid[1]) },
    uLxNight: { value: 0.85 },
    uLxSeed: { value: seed },
    uLxDepth: { value: depth },
    uLxNear: { value: 1 },
  };
  mat.userData.lx = u;
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = PARS_V + sh.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\n  vLxW = (modelMatrix * vec4(transformed, 1.0)).xyz;\n  vLxN = normalize(mat3(modelMatrix) * objectNormal);\n  vLxUv = uv;');
    let fs = PARS_F + '\nuniform float uLxNear;\n' + sh.fragmentShader;
    fs = fs.replace('#include <normal_fragment_maps>', [
      '#include <normal_fragment_maps>',
      '  vec3 lxN = normalize(vLxN);',
      '  vec3 lxT = normalize(cross(vec3(0.0, 1.0, 0.0), lxN) + vec3(1e-5, 0.0, 0.0));',
      '  vec3 lxV = normalize(vLxW - cameraPosition);',
      '  float lxDist = length(vLxW - cameraPosition);',
      '  vec2 lxG = vLxUv * uLxGrid;',
      '  vec2 lxF = fract(lxG);',
      '  float lxLod = 1.0 - smoothstep(90.0, 260.0, lxDist);',
      '  float lxLod2 = 1.0 - smoothstep(35.0, 110.0, lxDist);',
      '  float lxNearFade = 1.0 - smoothstep(700.0, 1300.0, lxDist);',
      '  float lxFw = max(fwidth(lxG.x), fwidth(lxG.y));',
      '  float lxSharp = 1.0 - smoothstep(0.22, 0.48, lxFw);',
      '  float lxMul = lxLine(lxF.x, 0.022 + 0.012 * lxLod) * lxSharp;',
      '  float lxSlab = lxLine(lxF.y, 0.05) * lxSharp;',
      '  float lxTrans = lxLine(fract(lxF.x * 2.0), 0.012) * lxLod * (1.0 - lxMul);', // travessa fina da janela panorâmica
      '  float lxFrame = max(lxMul, lxSlab);',
      // relevo: normais inclinadas nas bordas das molduras (dá volume 3D às molduras sem geometria)
      '  float lxSx = (lxF.x < 0.5 ? -1.0 : 1.0) * lxMul; float lxSy = (lxF.y < 0.5 ? -1.0 : 1.0) * lxSlab;',
      '  vec3 lxPn = normalize(lxN + lxT * lxSx * 0.55 + vec3(0.0, lxSy * 0.55, 0.0));',
      '  normal = normalize((viewMatrix * vec4(lxPn, 0.0)).xyz);',
    ].join('\n'));
    fs = fs.replace('#include <emissivemap_fragment>', [
      '#include <emissivemap_fragment>',
      '  float lxLit;',
      '  vec3 lxRoomC = lxRoom(lxG, lxV, lxN, lxT, lxLod, lxLod2, lxLit);',
      '  float lxFres = pow(1.0 - clamp(-dot(lxV, lxN), 0.0, 1.0), 3.0);',
      '  vec3 lxRefl = mix(vec3(0.10, 0.16, 0.28), vec3(0.42, 0.55, 0.75), clamp(reflect(lxV, lxN).y * 0.5 + 0.5, 0.0, 1.0));',
      '  float lxGlass = (1.0 - lxFrame) * (1.0 - step(0.93, lxF.x)) * step(0.07, lxF.x) * step(0.10, lxF.y) * (1.0 - step(0.93, lxF.y));',
      '  vec3 lxGlassC = mix(lxRoomC, lxRefl, clamp(0.10 + lxFres * 0.55 - lxLit * 0.08, 0.0, 0.7));',
      '  lxGlassC = mix(lxGlassC, vec3(0.55, 0.60, 0.66), lxTrans * 0.7);',
      '  vec3 lxBase = diffuseColor.rgb;',
      '  float lxInWin = step(0.07, lxF.x) * (1.0 - step(0.93, lxF.x)) * step(0.10, lxF.y) * (1.0 - step(0.93, lxF.y));',
      '  vec3 lxOut = mix(lxBase, lxGlassC, max(lxGlass, (1.0 - lxSharp) * (1.0 - lxFrame)) * 0.94);',
      '  vec3 lxMetal = vec3(0.80, 0.74, 0.62) * (0.62 + 0.38 * clamp(dot(lxPn, normalize(vec3(0.3, 0.8, 0.4))), 0.0, 1.0));',
      '  lxMetal = mix(lxMetal, vec3(0.86, 0.82, 0.72), lxSlab);',
      '  lxOut = mix(lxOut, lxMetal, lxFrame);',
      '  diffuseColor.rgb = mix(lxBase, lxOut, lxNearFade);',
      // emissão: interior iluminado + textura original suavizada
      '  vec3 lxEm = totalEmissiveRadiance * mix(1.0, 0.22, lxGlass * lxNearFade);',
      '  lxEm += lxRoomC * lxGlass * lxNearFade * (0.55 + 0.25 * lxLit);',
      '  lxEm += vec3(0.62, 0.55, 0.40) * lxFrame * 0.55;',
      '  totalEmissiveRadiance = lxEm;',
    ].join('\n'));
    sh.fragmentShader = fs;
    mat.userData.shader = sh;
  };
  mat.customProgramCacheKey = () => 'torresluxo594';
  mat.needsUpdate = true;
  return u;
}

// moldura 3D externa: casca levemente saliente que só desenha montantes e lajes (descarta o resto)
function makeFrameShell(src, grid, seed) {
  const geo = src.geometry.clone();
  const pos = geo.attributes.position, nor = geo.attributes.normal;
  if (nor) {
    for (let i = 0; i < pos.count; i++) {
      pos.setXYZ(i, pos.getX(i) + nor.getX(i) * 0.22, pos.getY(i) + nor.getY(i) * 0.05, pos.getZ(i) + nor.getZ(i) * 0.22);
    }
    pos.needsUpdate = true;
  }
  const mat = new THREE.MeshBasicMaterial({ color: 0xbfae86, fog: true });
  const u = { uLxGrid: { value: new THREE.Vector2(grid[0], grid[1]) } };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = 'varying vec2 vLxUv;\nvarying vec3 vLxW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  vLxUv = uv; vLxW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = 'varying vec2 vLxUv;\nvarying vec3 vLxW;\nuniform vec2 uLxGrid;\nfloat lxLine(float f, float w){ float d = min(f, 1.0 - f); float aa = fwidth(f) * 0.9 + 1e-4; return 1.0 - smoothstep(w - aa, w + aa, d); }\n' +
      sh.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n  vec2 lxF = fract(vLxUv * uLxGrid);\n  float lxM = max(lxLine(lxF.x, 0.05), lxLine(lxF.y, 0.07));\n  float lxSfw = max(fwidth(vLxUv.x * uLxGrid.x), fwidth(vLxUv.y * uLxGrid.y));\n  if (lxM < 0.5 || lxSfw > 0.2 || length(vLxW - cameraPosition) > 420.0) discard;');
  };
  mat.customProgramCacheKey = () => 'torresluxo594shell';
  const m = new THREE.Mesh(geo, mat);
  m.name = 'molduraLuxo594';
  m.castShadow = false; m.receiveShadow = false;
  src.parent.add(m);
  m.position.copy(src.position); m.quaternion.copy(src.quaternion); m.scale.copy(src.scale);
  return m;
}

export class TorresLuxo594 {
  constructor(G) {
    this.G = G;
    this.built = false;
    this.wait = 0;
    this.facades = [];
    this.shells = [];
    this.balconies = [];
    this.neon = [];
    this.uniforms = [];
    this.stats = { torres: 0, fachadas: 0, varandas: 0, neon: 0 };
  }

  findSkin8(t) {
    let best = null;
    t.ext.group.traverse(o => { if (o.isMesh && o.material && o.material.isMeshPhysicalMaterial && o.material.emissiveMap && o.geometry.attributes.uv) best = o; });
    return best;
  }
  findSkin5(T5) {
    let best = null;
    T5.group.traverse(o => { if (!best && o.isMesh && o.geometry && o.geometry.type === 'BufferGeometry' && o.material && o.material.map && o.geometry.attributes.position.count > 1500) best = o; });
    return best;
  }

  build() {
    const N = this.G.nov;
    const nov = N;
    const parts = nov && nov.parts ? nov.parts : null;
    if (!parts) return false;
    const T8 = parts.torres2088, T5 = parts.torre524;
    if (!T8 || !T5 || !T8.towers || T8.towers.length < 8) return false;
    const skin5 = this.findSkin5(T5);
    if (!skin5) return false;
    this.built = true;

    // Torre torcida (Nexus 2088): uv = (j/segs)*8 , (i/rings)*28 sobre 8 colunas x ~10,67 linhas por ladrilho
    const jobs = [{ skin: skin5, grid: [5.0, 5.2], seed: 4.2, depth: 1.35, group: T5.group, kind: 5 }];
    T8.towers.forEach((t, i) => {
      const s = this.findSkin8(t);
      // uv = u*2 , (y - yStart)/3.9/32  → 1 andar por 1/32 em v; ~44 colunas na volta (22 por unidade de u)
      if (s) jobs.push({ skin: s, grid: [15, 32], seed: 1.7 + i * 2.3, depth: 1.25, group: t.ext.group, kind: 8, t });
    });
    for (const j of jobs) {
      const u = patchFacade(j.skin.material, j.grid, j.seed, j.depth);
      this.uniforms.push(u);
      this.facades.push(j.skin);
      j.skin.name = j.skin.name || 'fachadaLuxo594';
      this.shells.push(makeFrameShell(j.skin, j.grid, j.seed));
      this.addBalconies(j);
      this.tuneNeon(j.group, j.kind);
      this.stats.torres++;
    }
    this.stats.fachadas = this.facades.length;
    return true;
  }

  // varandas 3D em balanço: segue os vértices reais da pele (raio e centro variam com a forma ondulada/torcida)
  addBalconies(j) {
    const geo = j.skin.geometry;
    const pos = geo.attributes.position;
    const rows = new Map();
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i); const k = Math.round(y * 4);
      let r = rows.get(k); if (!r) { r = { y: 0, x: 0, z: 0, n: 0, pts: [] }; rows.set(k, r); }
      r.y += y; r.pts.push(i); r.n++;
    }
    const rings = [...rows.values()].map(r => { r.y /= r.n; for (const i of r.pts) { r.x += pos.getX(i); r.z += pos.getZ(i); } r.x /= r.n; r.z /= r.n; return r; }).sort((a, b) => a.y - b.y);
    if (rings.length < 4) return;
    const y0 = rings[0].y, y1 = rings[rings.length - 1].y;
    const levels = j.kind === 5 ? 7 : 6;
    const SEGS = 40;
    const slabGeo = new THREE.BoxGeometry(1, 0.62, 4.6);
    const railGeo = new THREE.BoxGeometry(1, 1.25, 0.07);
    const postGeo = new THREE.BoxGeometry(0.08, 1.15, 0.08);
    const slabMat = new THREE.MeshBasicMaterial({ color: 0xcfc3a8 });
    const railMat = new THREE.MeshStandardMaterial({ color: 0xbfe6f2, metalness: 0.25, roughness: 0.08, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false });
    const postMat = new THREE.MeshBasicMaterial({ color: 0xd9c89c });
    const total = levels * SEGS;
    const slabs = new THREE.InstancedMesh(slabGeo, slabMat, total);
    const rails = new THREE.InstancedMesh(railGeo, railMat, total);
    const posts = new THREE.InstancedMesh(postGeo, postMat, total);
    const d = new THREE.Object3D();
    let n = 0;
    for (let L = 0; L < levels; L++) {
      const fy = y0 + (y1 - y0) * ((L + 1) / (levels + 1));
      let ring = rings[0]; for (const r of rings) if (Math.abs(r.y - fy) < Math.abs(ring.y - fy)) ring = r;
      // perfil do anel: ângulo → raio
      const pts = ring.pts.map(i => { const x = pos.getX(i) - ring.x, z = pos.getZ(i) - ring.z; return { a: Math.atan2(z, x), r: Math.hypot(x, z) }; }).sort((p, q) => p.a - q.a);
      const radAt = (a) => {
        while (a < -Math.PI) a += Math.PI * 2; while (a > Math.PI) a -= Math.PI * 2;
        let lo = pts[0], hi = pts[pts.length - 1];
        for (let k = 0; k < pts.length; k++) { if (pts[k].a <= a) lo = pts[k]; }
        for (let k = pts.length - 1; k >= 0; k--) { if (pts[k].a >= a) hi = pts[k]; }
        return Math.max(lo.r, hi.r);
      };
      // varandas alternadas: setores de 3 segmentos com varanda, 2 sem (ritmo arquitetônico)
      for (let s = 0; s < SEGS; s++) {
        const grp = Math.floor(s / 1) % 5;
        if (grp >= 3) continue;
        const a0 = (s / SEGS) * Math.PI * 2 - Math.PI, a1 = ((s + 1) / SEGS) * Math.PI * 2 - Math.PI;
        const am = (a0 + a1) * 0.5;
        const rr = radAt(am);
        const p0 = new THREE.Vector3(Math.cos(a0) * radAt(a0), 0, Math.sin(a0) * radAt(a0));
        const p1 = new THREE.Vector3(Math.cos(a1) * radAt(a1), 0, Math.sin(a1) * radAt(a1));
        const len = p0.distanceTo(p1) * 1.04;
        const out = 2.3;
        const cx = ring.x + Math.cos(am) * (rr + out), cz = ring.z + Math.sin(am) * (rr + out);
        const rotY = Math.PI / 2 - am;
        d.position.set(cx, ring.y + 0.05, cz); d.rotation.set(0, rotY, 0); d.scale.set(len, 1, 1); d.updateMatrix();
        slabs.setMatrixAt(n, d.matrix);
        const rx = ring.x + Math.cos(am) * (rr + 4.5), rz = ring.z + Math.sin(am) * (rr + 4.5);
        d.position.set(rx, ring.y + 0.9, rz); d.updateMatrix();
        rails.setMatrixAt(n, d.matrix);
        d.position.set(ring.x + Math.cos(a0) * (radAt(a0) + 4.5), ring.y + 0.9, ring.z + Math.sin(a0) * (radAt(a0) + 4.5)); d.scale.set(1, 1, 1); d.updateMatrix();
        posts.setMatrixAt(n, d.matrix);
        n++;
      }
    }
    slabs.count = n; rails.count = n; posts.count = n;
    slabs.name = 'varandasLuxo594'; rails.name = 'guardaCorpoLuxo594'; posts.name = 'montantesVarandaLuxo594';
    for (const m of [slabs, rails, posts]) { m.castShadow = false; m.receiveShadow = false; m.instanceMatrix.needsUpdate = true; j.skin.parent.add(m); this.balconies.push(m); }
    this.stats.varandas += n;
  }

  tuneNeon(group, kind) {
    const seen = new Set();
    group.traverse(o => {
      if (!o.isMesh || !o.material || Array.isArray(o.material)) return;
      const m = o.material;
      if (m.toneMapped !== false || m.map) return;
      if (!(m.isMeshBasicMaterial)) return;
      if (o.name && /Luxo594/.test(o.name)) return;
      const c = m.color; const mx = Math.max(c.r, c.g, c.b), mn = Math.min(c.r, c.g, c.b);
      if (mx - mn < 0.25) return; // só cores saturadas (fitas neon), não branco/cinza
      if (!m.userData.lxNeon) {
        m.userData.lxNeon = { color: c.clone(), opacity: m.opacity };
        if (m.transparent && m.blending === THREE.AdditiveBlending) m.opacity = m.userData.lxNeon.opacity * 0.62; // halo
        else c.multiplyScalar(0.80);
      }
      if (!seen.has(m)) { seen.add(m); this.neon.push({ m, halo: m.transparent && m.blending === THREE.AdditiveBlending }); }
    });
    this.stats.neon = this.neon.length;
  }

  update(dt, t, camera) {
    const G = this.G;
    if (!G.started) return;
    if (!this.built) {
      if (!this.t0) this.t0 = performance.now();
      if (performance.now() - this.t0 < 800) return;
      // construção única e leve (sem depender do orçamento por quadro de _tryBuild)
      try { this.build(); } catch (e) { this.built = true; this.err = String(e && e.message || e); console.warn('torresluxo594', e); }
      return;
    }
    const night = G.env && typeof G.env.night === 'number' ? G.env.night : 0.85;
    for (const u of this.uniforms) u.uLxNight.value = night;
    // LOD das varandas e molduras 3D: só perto (leve de longe)
    if (camera) {
      const cp = camera.position;
      for (const s of this.shells) { const p = s.getWorldPosition(_v); s.visible = p.distanceTo(cp) < 560; }
      for (const b of this.balconies) { const p = b.getWorldPosition(_v); b.visible = p.distanceTo(cp) < 900; }
      // neon: leve realce de perto, contido de longe
      for (const e of this.neon) {
        const o = e.m.userData.lxNeon; if (!o) continue;
        if (!e.halo) { e.m.color.copy(o.color).multiplyScalar(0.80); }
      }
    }
  }

  inspect() {
    return { built: this.built, err: this.err || null, ...this.stats, shells: this.shells.length, balcMeshes: this.balconies.length };
  }
}
const _v = new THREE.Vector3();
