// v7.4.1-p1 — Motor principal Babylon.js 9.38.0 (CDN oficial fixado).
// Toda a autoridade de física/rede continua no servidor e no shared.js.
const EXPECTED_BABYLON = '9.38.0';
const INSPECTOR_URL = 'https://cdn.babylonjs.com/v' + EXPECTED_BABYLON + '/inspector/babylon.inspector.bundle.js';
let B = null;
let engineVersion = 'unknown';
let engine = null, scene = null, camera = null, pipeline = null;
let terrain = null, mapGroup = null, safeRing = null, shadow = null;
let viewRoot = null, weaponMesh = null, leftHand = null, rightHand = null, laser = null;
let weaponSkinRoot = null, weaponSkinBind = null, weaponSkinToken = 0, weaponModelRoot = null;
let gizmo = null, inspectorReady = false;
const entities = new Map(), skinRoots = new Map(), skelMap = new Map();
const ANIM_GROUPS = new Map();
const natureBases = [];
const entityPitches = new Map();
const ctxRef = {};

export const worldToBabylon = (x, mapY, h) => new B.Vector3(x, h, -mapY);
export const babylonToWorld = v => ({ x: v.x, mapY: -v.z, h: v.y });

function envTexture(targetScene) {
  try {
    return B.CubeTexture.CreateFromPrefilteredData(
      'https://assets.babylonjs.com/environments/environmentSpecular.env', targetScene || scene);
  } catch (e) { return null; }
}

function precomputeTerrain() {
  return new Promise(resolve => {
    let cache = null;
    try {
      const w = new Worker('/fps/src/workers/terrain-worker.js');
      let settled = false;
      const done = () => { if (!settled) { settled = true; try { w.terminate(); } catch (e) {} resolve(cache); } };
      w.onmessage = e => { cache = e.data && e.data.heights ? e.data : null; done(); };
      w.onerror = done;
      w.postMessage({ step: 2, size: 144 });
      setTimeout(done, 1200);
    } catch (e) { resolve(null); }
  });
}
function buildTerrain(c, cached) {
  terrain = new B.Mesh('terrain', scene);
  const pos = [], idx = [], col = [], uv = [], step = 2, MW = 144, MH = 144;
  const row = Math.floor(MW / step) + 1;
  let hi = 0;
  for (let y = 0; y <= MH; y += step) {
    for (let x = 0; x <= MW; x += step) {
      const h = cached && cached.heights && cached.heights[hi] !== undefined
        ? cached.heights[hi++] : (c.terrainHeight ? c.terrainHeight(x, y) : 0);
      pos.push(x, h, -y); uv.push(x / 8, y / 8);
      const hx = c.terrainHeight ? c.terrainHeight(x + 1, y) - h : 0;
      const hz = c.terrainHeight ? c.terrainHeight(x, y + 1) - h : 0;
      const slope = Math.hypot(hx, hz);
      let rgb;
      if (slope > 1.1 || h > 5.4) rgb = [128, 126, 122];       // rocha / pico
      else if (h < -1.6) rgb = [86, 104, 78];                  // vale úmido
      else rgb = [112, 126, 88];                               // grama
      const zone = c.zoneBlendColor ? c.zoneBlendColor(x, y) : null;
      if (zone) rgb = [rgb[0] * .65 + zone[0] * .35, rgb[1] * .65 + zone[1] * .35, rgb[2] * .65 + zone[2] * .35];
      col.push(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, 1);
    }
  }
  for (let j = 0; j < row - 1; j++) for (let i = 0; i < row - 1; i++) {
    const a = j * row + i, b = a + 1, d = a + row, e = d + 1;
    idx.push(a, d, b, b, d, e);
  }
  const vd = new B.VertexData();
  vd.positions = pos; vd.indices = idx; vd.colors = col; vd.uvs = uv;
  vd.normals = []; B.VertexData.ComputeNormals(pos, idx, vd.normals);
  vd.applyToMesh(terrain);
  const mat = new B.PBRMaterial('terrainMat', scene);
  const dt = new B.DynamicTexture('terrainTex', { width: 512, height: 512 }, scene, false);
  const g = dt.getContext();
  g.fillStyle = '#6f7a68'; g.fillRect(0, 0, 512, 512);
  let s = 1337;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 9000; i++) {
    const v = Math.floor(90 + rnd() * 70);
    g.fillStyle = 'rgba(' + v + ',' + (v + 6) + ',' + (v - 8) + ',.35)';
    g.fillRect(rnd() * 512, rnd() * 512, 1 + rnd() * 3, 1 + rnd() * 3);
  }
  dt.update();
  mat.albedoTexture = dt; mat.bumpTexture = dt; mat.metallic = 0; mat.roughness = .95;
  mat.useVertexColors = true;
  terrain.material = mat; mat.backFaceCulling = false; terrain.receiveShadows = true;
  scene.fogMode = B.Scene.FOGMODE_EXP2;
  scene.fogDensity = .012;
}

const propMaterials = new Map();
function propMaterial(kind) {
  if (propMaterials.has(kind)) return propMaterials.get(kind);
  const colors = { concreto: ['#8a8d86', '#6d716c'], metal: ['#5c6872', '#39444c'],
    madeira: ['#7a5b3e', '#503c2a'], asfalto: ['#4b5156', '#33393e'], gelo: ['#9fc4d2', '#7099aa'],
    rocha: ['#6f6a63', '#413e39'] };
  const [a, b] = colors[kind] || colors.concreto;
  const mat = new B.PBRMaterial('propMat_' + kind, scene);
  const dt = new B.DynamicTexture('propTex_' + kind, { width: 256, height: 256 }, scene, false);
  const g = dt.getContext(); g.fillStyle = a; g.fillRect(0, 0, 256, 256);
  let s = 9871; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = Math.random() < .5 ? a : b;
    g.globalAlpha = .18 + rnd() * .3;
    g.fillRect(rnd() * 256, rnd() * 256, 1 + rnd() * 9, 1 + rnd() * 5);
  }
  g.globalAlpha = 1; dt.update();
  mat.albedoTexture = dt; mat.bumpTexture = dt; mat.metallic = kind === 'metal' ? .55 : .05;
  mat.roughness = .82; mat.backFaceCulling = false;
  propMaterials.set(kind, mat);
  return mat;
}
function propKind(modelId) {
  const id = String(modelId || '').toLowerCase();
  if (/car|vehicle|drone|truck/.test(id)) return 'metal';
  if (/barrier|crate|building|platform/.test(id)) return 'concreto';
  if (/lamp|beacon|terminal|obelisk/.test(id)) return 'metal';
  if (/rock|cliff|stone/.test(id)) return 'rocha';
  if (/tree|bush|vegetation/.test(id)) return 'madeira';
  if (/ice|glacier|crypt/.test(id)) return 'gelo';
  return 'asfalto';
}
function buildMap(c) {
  propMaterials.clear();
  if (mapGroup) { mapGroup.dispose(false, true); mapGroup = null; }
  if (safeRing) { safeRing.dispose(); safeRing = null; }
  mapGroup = new B.TransformNode('mapObjects', scene);
  const objects = c.getMapObjects ? c.getMapObjects() : [];
  const groups = new Map();
  for (const o of objects) {
    const kind = propKind(o.modelId);
    if (!groups.has(kind)) groups.set(kind, []);
    groups.get(kind).push(o);
  }
  for (const [kind, list] of groups) {
    const base = B.MeshBuilder.CreateBox('propBase_' + kind, { size: 1 }, scene);
    base.material = propMaterial(kind); base.position.y = -1000;
    for (const o of list) {
      const m = base.createInstance('prop_' + (o.id || Math.random()));
      const sc = o.scale || 1;
      m.scaling.set(sc, sc, sc);
      m.position.copyFrom(worldToBabylon(o.x, o.y, (o.z || 0) + .5 * sc));
      m.rotation.set(o.rotX || 0, -(o.yaw || 0), o.rotZ || 0);
      m.parent = mapGroup;
      if (shadow) shadow.addShadowCaster(m);
    }
  }
  const sz = c.SAFE_ZONE || { x: 72.5, y: 79.5, radius: 18 };
  safeRing = B.MeshBuilder.CreateTorus('safeZone', { diameter: sz.radius * 2, thickness: .28, tessellation: 96 }, scene);
  safeRing.position.copyFrom(worldToBabylon(sz.x, sz.y, .1));
  const sm = new B.StandardMaterial('safeMat', scene);
  sm.emissiveColor = new B.Color3(.2, .75, 1); sm.alpha = .35; sm.disableLighting = true;
  safeRing.material = sm;
  // Vegetação instanciada e poeira por setor.
  try {
    const trunk = B.MeshBuilder.CreateCylinder('treeBase', { height: 2.4, diameterTop: .2, diameterBottom: .45, tessellation: 6 }, scene);
    const tm = new B.PBRMaterial('treeMat', scene);
    tm.albedoColor = new B.Color3(.24, .3, .2); tm.roughness = .95;
    trunk.material = tm; trunk.position.y = -1000;
    let s = 4242; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 140; i++) {
      const x = 4 + rnd() * 136, y = 4 + rnd() * 136;
      if (Math.hypot(x - sz.x, y - sz.y) < 24) continue;
      const h = c.terrainHeight ? c.terrainHeight(x, y) : 0;
      trunk.thinInstanceAdd(B.Matrix.Scaling(.7 + rnd(), .8 + rnd() * .8, .7 + rnd()).multiply(B.Matrix.Translation(x, h + 1.2, -y)));
    }
    const dust = new B.ParticleSystem('dust', 350, scene);
    const dtex = new B.DynamicTexture('dustTex', { width: 32, height: 32 }, scene, false);
    const dg = dtex.getContext(); dg.fillStyle = '#d8c9a0'; dg.beginPath(); dg.arc(16, 16, 14, 0, 7); dg.fill(); dtex.update();
    dust.particleTexture = dtex; dust.emitter = new B.Vector3(sz.x, 4, -sz.y);
    dust.minEmitBox = new B.Vector3(-30, -3, -30); dust.maxEmitBox = new B.Vector3(30, 4, 30);
    dust.color1 = new B.Color4(.7, .62, .45, .25); dust.color2 = new B.Color4(.4, .5, .5, .15);
    dust.minSize = .08; dust.maxSize = .3; dust.minLifeTime = 2; dust.maxLifeTime = 5;
    dust.emitRate = 40; dust.direction1 = new B.Vector3(-.2, .1, -.2); dust.direction2 = new B.Vector3(.2, .4, .2);
    dust.start();
  } catch (e) {}
}

function buildViewmodel(c) {
  viewRoot = new B.TransformNode('viewRoot', scene);
  viewRoot.parent = camera;
  const wid = c.weaponId || 'ar';
  const bind = (c.weaponSkins && c.weaponSkins[wid]) || {};
  weaponMesh = B.MeshBuilder.CreateBox('viewWeapon', { width: .12, height: .13, depth: .62 }, scene);
  const wm = new B.PBRMaterial('viewWeaponMat', scene);
  wm.albedoColor = new B.Color3(.29, .33, .37); wm.metallic = .7; wm.roughness = .4;
  weaponMesh.material = wm; weaponMesh.parent = viewRoot;
  const barrel = B.MeshBuilder.CreateBox('barrel', { width: .06, height: .06, depth: .34 }, scene);
  barrel.position.z = .42; barrel.parent = weaponMesh;
  leftHand = B.MeshBuilder.CreateBox('leftHand', { width: .1, height: .1, depth: .26 }, scene);
  rightHand = B.MeshBuilder.CreateBox('rightHand', { width: .1, height: .1, depth: .26 }, scene);
  const hm = new B.PBRMaterial('gloveMat', scene);
  hm.albedoColor = new B.Color3(.25, .28, .32); hm.roughness = .9;
  leftHand.material = rightHand.material = hm;
  leftHand.parent = rightHand.parent = viewRoot;
  leftHand.position.set(-.05, -.05, .18); rightHand.position.set(.05, -.07, -.1);
  const pos = bind.pos || [.22, -.2, -.42];
  weaponMesh.position.set(pos[0], pos[1], -pos[2]);
  const rot = bind.rot || [0, 0, 0];
  weaponMesh.rotation.set(rot[0], rot[1], rot[2]);
  laser = B.MeshBuilder.CreateLines('laser', { points: [B.Vector3.Zero(), B.Vector3.Zero()] }, scene);
  laser.color = new B.Color3(1, .35, .3); laser.alpha = .55;
  laser.parent = viewRoot;
}

// v7.4.2 — aplica a skin GLB da arma ao viewmodel (Babylon), com troca atômica.
// O wrapper (weaponSkinRoot) recebe pos/rot/scale ABSOLUTOS; o modelo filho
// (weaponModelRoot) nunca é escalado — evita aplicação duplicada e mantém a
// reaplicação idempotente. A orientação é SEMPRE manual (binding.rot); o maior
// eixo NÃO define a direção do cano.
// Novo modo explícito: scaleMode="normalized" usa length (m) × lengthScale (×)
// sobre a maior dimensão real da hierarquia. Sem scaleMode, o legado continua
// exatamente como antes (scale absoluto aplicado cru).
export async function setWeaponSkin(skin, binding) {
  if (!scene || !viewRoot) return false;
  const token = ++weaponSkinToken;
  if (weaponSkinRoot) { try { weaponSkinRoot.dispose(false, true); } catch (e) {} weaponSkinRoot = null; }
  weaponModelRoot = null;
  weaponSkinBind = binding || null;
  if (!skin) {
    if (weaponMesh) weaponMesh.setEnabled(true);
    return true;
  }
  const url = skin.glbUrl || skin.url || (skin.glb ? './assets/skins/' + skin.id + '.glb' : null);
  if (!url) { if (weaponMesh) weaponMesh.setEnabled(true); return false; }
  try {
    const res = await B.SceneLoader.ImportMeshAsync('', url, '', scene);
    if (token !== weaponSkinToken) { for (const m of res.meshes) m.dispose(); return false; }
    const imported = res.meshes[0];
    imported.computeWorldMatrix(true);
    const wrapper = new B.TransformNode('weaponSkinWrapper', scene);
    wrapper.parent = viewRoot;
    imported.parent = wrapper;
    imported.getChildMeshes().forEach(m => { if (m.material) m.material.backFaceCulling = false; });
    // Dimensões reais da hierarquia (transformações herdadas incluídas), medidas
    // ANTES de qualquer transformação do wrapper — base estável e idempotente.
    const bv = imported.getHierarchyBoundingVectors ? imported.getHierarchyBoundingVectors() : null;
    let baseLen = 0;
    if (bv) {
      baseLen = Math.max(bv.max.x - bv.min.x, bv.max.y - bv.min.y, bv.max.z - bv.min.z);
    } else {
      const dims = imported.getBoundingInfo().boundingBox.maximumWorld
        .subtract(imported.getBoundingInfo().boundingBox.minimumWorld);
      baseLen = Math.max(dims.x, dims.y, dims.z);
    }
    const normalized = !!(binding && binding.scaleMode === 'normalized');
    let finalScale;
    if (normalized) {
      const refLen = Number(binding.length) || .55;
      const extra = Number(binding.lengthScale);
      finalScale = (refLen / (baseLen || 1)) * (Number.isFinite(extra) ? extra : 1);
    } else {
      finalScale = Number(binding && binding.scale || skin.fitScale || 1);
    }
    wrapper.scaling.setAll(finalScale);
    const pos = (binding && binding.pos) || skin.weaponOffset || [.22, -.2, -.42];
    wrapper.position.set(pos[0], pos[1], -pos[2]);
    const rot = (binding && binding.rot) || [0, 0, 0];
    wrapper.rotation.set(rot[0], rot[1], rot[2]);
    weaponModelRoot = imported;
    weaponSkinRoot = wrapper;
    if (weaponMesh) weaponMesh.setEnabled(false);
    return true;
  } catch (e) { console.warn('[Babylon] weapon skin falhou', skin.id, e.message); return false; }
}

// v7.4.2 — medidas do viewmodel da arma no espaço LOCAL da câmera (p/ testes e F3).
export function weaponMeasure() {
  if (!weaponModelRoot || !scene || !camera) return null;
  try {
    weaponModelRoot.computeWorldMatrix(true);
    const bv = weaponModelRoot.getHierarchyBoundingVectors ? weaponModelRoot.getHierarchyBoundingVectors() : null;
    if (!bv) return null;
    const mn = bv.min, mx = bv.max;
    const inv = camera.getWorldMatrix().clone(); inv.invert();
    let frontZ = -Infinity, backZ = Infinity, frontName = '', backName = '';
    let frontWorld = null, backWorld = null;
    for (const m of weaponModelRoot.getChildMeshes()) {
      m.computeWorldMatrix(true);
      const p = m.getAbsolutePosition();
      const local = B.Vector3.TransformCoordinates(p, inv);
      if (local.z > frontZ) { frontZ = local.z; frontName = m.name; frontWorld = p.clone(); }
      if (local.z < backZ) { backZ = local.z; backName = m.name; backWorld = p.clone(); }
    }
    const out = {
      lengthX: +(mx.x - mn.x).toFixed(4), lengthY: +(mx.y - mn.y).toFixed(4), lengthZ: +(mx.z - mn.z).toFixed(4),
      maxLength: +Math.max(mx.x - mn.x, mx.y - mn.y, mx.z - mn.z).toFixed(4),
      min: [mn.x, mn.y, mn.z].map(n => +n.toFixed(3)), max: [mx.x, mx.y, mx.z].map(n => +n.toFixed(3)),
      frontMesh: frontName, frontZ: +frontZ.toFixed(3), backMesh: backName, backZ: +backZ.toFixed(3)
    };
    // Projeção em pixels (espaço de tela) — validação visual numérica e reproduzível.
    if (engine && frontWorld && backWorld) {
      const w = engine.getRenderWidth(), h = engine.getRenderHeight();
      if (w && h) {
        const vp = camera.viewport.toGlobal(w, h);
        const tr = scene.getTransformMatrix();
        const proj = (x, y, z) => B.Vector3.Project(new B.Vector3(x, y, z), B.Matrix.Identity(), tr, vp);
        let sMin = null, sMax = null;
        for (const x of [mn.x, mx.x]) for (const y of [mn.y, mx.y]) for (const z of [mn.z, mx.z]) {
          const v = proj(x, y, z);
          if (!sMin) { sMin = { x: v.x, y: v.y }; sMax = { x: v.x, y: v.y }; }
          else {
            sMin.x = Math.min(sMin.x, v.x); sMin.y = Math.min(sMin.y, v.y);
            sMax.x = Math.max(sMax.x, v.x); sMax.y = Math.max(sMax.y, v.y);
          }
        }
        const f = proj(frontWorld.x, frontWorld.y, frontWorld.z);
        const b = proj(backWorld.x, backWorld.y, backWorld.z);
        out.screen = { w, h,
          min: [+sMin.x.toFixed(0), +sMin.y.toFixed(0)], max: [+sMax.x.toFixed(0), +sMax.y.toFixed(0)],
          front: [+f.x.toFixed(0), +f.y.toFixed(0), +f.z.toFixed(3)],
          back: [+b.x.toFixed(0), +b.y.toFixed(0), +b.z.toFixed(3)] };
      }
    }
    return out;
  } catch (e) { return null; }
}

// v7.4.1 — preview das skins nativas (sem GLB) no palco escuro do Lobby/Oficina.
export function showNativePreview(canvas, skin) {
  if (!B || !canvas || !skin) return null;
  const old = previews.get(canvas);
  if (old) { old.engine.stopRenderLoop(); old.engine.dispose(); previews.delete(canvas); }
  const eng = new B.Engine(canvas, true, { preserveDrawingBuffer: true, stencil: true });
  canvas.style.background = '#0f172a';
  const sc = new B.Scene(eng); sc.clearColor = new B.Color4(.035, .05, .08, 1);
  const cam = new B.ArcRotateCamera('nativePreviewCam', -Math.PI / 2, 1.15, 3.6, new B.Vector3(0, .9, 0), sc);
  cam.attachControl(canvas, true); cam.wheelPrecision = 45; cam.minZ = .01; cam.maxZ = 200;
  const key = new B.DirectionalLight('nativeKey', new B.Vector3(-.6, -1, .4), sc); key.intensity = 1.05;
  const fill = new B.HemisphericLight('nativeFill', new B.Vector3(.3, 1, -.4), sc); fill.intensity = .45;
  const rim = new B.DirectionalLight('nativeRim', new B.Vector3(.7, -.3, -.8), sc); rim.intensity = .5;
  const mat = (hex, metallic) => {
    const m = new B.PBRMaterial('nativeMat_' + hex.replace('#', ''), sc);
    m.albedoColor = B.Color3.FromHexString(hex || '#8a8f96');
    m.metallic = metallic || .1; m.roughness = .72; return m;
  };
  const wide = Number(skin.wide || 1);
  const body = B.MeshBuilder.CreateCapsule('nativeBody', { height: 1.15, radius: .28 * wide }, sc);
  body.position.y = .82; body.material = mat(skin.body);
  const head = B.MeshBuilder.CreateSphere('nativeHead', { diameter: .42, segments: 16 }, sc);
  head.position.y = 1.62; head.material = mat(skin.head);
  for (const side of [-1, 1]) {
    const arm = B.MeshBuilder.CreateCapsule('nativeArm' + side, { height: .78, radius: .09 }, sc);
    arm.position.set(side * .34 * wide, 1.02, 0); arm.rotation.z = side * .12; arm.material = mat(skin.limb);
    const leg = B.MeshBuilder.CreateCapsule('nativeLeg' + side, { height: .86, radius: .11 }, sc);
    leg.position.set(side * .14 * wide, .24, 0); leg.material = mat(skin.limb);
  }
  if (skin.pauldrons) for (const side of [-1, 1]) {
    const p = B.MeshBuilder.CreateSphere('nativePauldron' + side, { diameter: .28, segments: 12 }, sc);
    p.position.set(side * .38 * wide, 1.28, 0); p.scaling.y = .6; p.material = mat(skin.head || '#c6a24a', .6);
  }
  const ref = B.MeshBuilder.CreateBox('nativeSilhouette', { width: .42, height: 1.75, depth: .22 }, sc);
  ref.position.set(-.85, .875, 0);
  const rm = new B.StandardMaterial('nativeSilMat', sc);
  rm.wireframe = true; rm.alpha = .3; rm.emissiveColor = new B.Color3(.18, .52, .68); ref.material = rm;
  eng.runRenderLoop(() => sc.render());
  const ctrl = { engine: eng, scene: sc, camera: cam,
    setAnim() {}, resize() { eng.resize(); },
    dispose() { eng.stopRenderLoop(); eng.dispose(); previews.delete(canvas); } };
  previews.set(canvas, ctrl);
  return ctrl;
}

function updateEntities(c) {
  const wanted = new Set();
  const list = [...(c.netRemote ? c.netRemote() : []), ...(c.mobs || [])];
  for (const e of list) {
    wanted.add(e.id);
    let m = entities.get(e.id);
    if (!m) {
      m = B.MeshBuilder.CreateCapsule('ent_' + e.id, { height: 1.7, radius: .35 }, scene);
      const mat = new B.PBRMaterial('entMat_' + e.id, scene);
      mat.albedoColor = B.Color3.FromHexString(e.color || '#ffd23f');
      m.material = mat; entities.set(e.id, m);
      if (shadow) shadow.addShadowCaster(m);
    }
    m.position.copyFrom(worldToBabylon(e.x, e.y, (e.h || 0) + .85));
    m.rotation.y = (e.dir || 0) + Math.PI / 2;
    entityPitches.set(e.id, e.pitch || 0);
    const moving = !!e.moving;
    m.position.y += moving ? Math.abs(Math.sin(performance.now() / 110)) * .05 : 0;
    m.setEnabled(e.alive !== false);
    if (e.skinId && c.getSkin) {
      const skin = c.getSkin(e.skinId);
      const old = skinRoots.get(e.id);
      if (old && old.metadata && skin && old.metadata.skinId !== skin.id) {
        try { old.dispose(false, true); } catch (err) {}
        skinRoots.delete(e.id);
      }
      if (skin && (skin.url || skin.glbUrl) && !skinRoots.has(e.id)) loadSkin(m, skin, e.id);
    }
  }
  for (const [id, m] of entities) if (!wanted.has(id)) { m.dispose(); entities.delete(id); }
}
async function loadSkin(parent, skin, id) {
  try {
    const url = skin.glbBuffer ? null : (skin.glbUrl || skin.url);
    const res = await B.SceneLoader.ImportMeshAsync('', url || '', skin.glbBuffer || '', scene);
    const root = res.meshes[0];
    root.metadata = { skeleton: res.skeletons && res.skeletons[0], skinId: skin.id, entityId: id };
    root.parent = parent; root.scaling.setAll(skin.fitScale || 1);
    root.rotation.y = skin.frontYaw || 0;
    root.getChildMeshes().forEach(m => { if (m.material) m.material.backFaceCulling = false; });
    skinRoots.set(id, root);
    const skeleton = res.skeletons && res.skeletons[0];
    if (skeleton) {
      for (const [state, srcGroup] of ANIM_GROUPS) {
        if (!srcGroup.retargetAnimationGroup) continue;
        try {
          const rg = srcGroup.retargetAnimationGroup(skeleton);
          if (rg) { rg.enableBlending = true; rg.blendingSpeed = .14; rg.name = state; }
        } catch (err) { /* esqueleto incompatível */ }
      }
    }
  } catch (e) { console.warn('[Babylon] skin falhou', id, e.message); }
}

export async function loadAllAnimPack() {
  try {
    const pack = await (await fetch('/fps/api/animpack', { cache: 'no-store' })).json();
    let loaded = 0;
    for (const [key, url] of Object.entries(pack.glb || {})) {
      if (ANIM_GROUPS.has(key)) continue;
      try {
        const res = await B.SceneLoader.ImportMeshAsync('', url, '', scene);
        for (const g of (res.animationGroups || [])) ANIM_GROUPS.set(key, g);
        loaded++;
      } catch (e) { /* clipe inválido é ignorado */ }
    }
    console.log('[Babylon] AnimPack: ' + loaded + ' animation group(s) carregado(s).');
    return loaded;
  } catch (e) { return 0; }
}
export async function initBabylon(c) {
  ctxRef.merged = Object.assign(ctxRef, c);
  if (!window.BABYLON) throw new Error('Babylon.js CDN indisponível');
  B = window.BABYLON;
  if (!B.Engine) throw new Error('Babylon.js Engine indisponível (CDN/vendor)');
  engineVersion = B.Engine.Version || 'unknown';
  if (engineVersion !== EXPECTED_BABYLON) {
    console.warn('[Babylon] versão ' + engineVersion + ' diferente da fixada (' + EXPECTED_BABYLON + ')');
  }
  if (B.SceneLoader && B.SceneLoader.IsPluginForExtensionAvailable &&
      !B.SceneLoader.IsPluginForExtensionAvailable('.glb')) {
    console.warn('[Babylon] plugin GLB não registrado — loaders não carregados');
  }
  if (!B.SkyMaterial) console.warn('[Babylon] materials library ausente (SkyMaterial)');
  const canvas = c.canvas;
  engine = new B.Engine(canvas, true, { preserveDrawingBuffer: true, stencil: true });
  scene = new B.Scene(engine);
  scene.clearColor = new B.Color4(.06, .1, .13, 1);
  try {
    const sky = new B.Layer('skyGradient', '', scene, true);
    const dt = new B.DynamicTexture('skyTex', { width: 16, height: 256 }, scene, false);
    const g = dt.getContext(), grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#101d2b'); grad.addColorStop(.45, '#294b60');
    grad.addColorStop(.78, '#7fa5a4'); grad.addColorStop(1, '#c9b48a');
    g.fillStyle = grad; g.fillRect(0, 0, 16, 256); dt.update(); sky.texture = dt;
  } catch (e) {}
  try {
    if (B.SkyMaterial) {
      const skybox = B.MeshBuilder.CreateBox('skyBox', { size: 900 }, scene);
      const sm = new B.SkyMaterial('skyMat', scene);
      sm.turbidity = 6; sm.rayleigh = 1.4; sm.luminance = .85; sm.mieCoefficient = .006;
      sm.mieDirectionalG = .8; sm.inclination = .48; sm.azimuth = 2.4;
      sm.sunPosition = new B.Vector3(240, 120, -180);
      skybox.material = sm; skybox.infiniteDistance = true;
    }
  } catch (e) {}
  const env = envTexture(); if (env) scene.environmentTexture = env;
  camera = new B.UniversalCamera('gameCam', new B.Vector3(72.5, 3, -79.5), scene);
  camera.fov = c.fov || 1.05; camera.minZ = .05; camera.maxZ = 400;
  scene.activeCamera = camera;
  scene.onAfterAnimationsObservable.add(() => {
    for (const [id, root] of skinRoots) {
      const sk = root.metadata && root.metadata.skeleton;
      const pitch = entityPitches.get(id) || 0;
      if (!sk || !pitch) continue;
      for (const b of sk.bones) {
        const n = (b.name || '').toLowerCase();
        if (/head/.test(n)) b.rotation.x += Math.max(-.35, Math.min(.35, pitch * .25));
        else if (/chest|spine/.test(n)) b.rotation.x += Math.max(-.25, Math.min(.25, pitch * .18));
      }
    }
  });
  const hemi = new B.HemisphericLight('hemi', new B.Vector3(0, 1, 0), scene);
  hemi.intensity = .9;
  const sun = new B.DirectionalLight('sun', new B.Vector3(-.5, -1, .4), scene);
  sun.position = new B.Vector3(96, 80, -96); sun.intensity = 1.1;
  shadow = new B.ShadowGenerator(1024, sun);
  shadow.usePercentageCloserFiltering = true;
  const terrainCache = await precomputeTerrain();
  buildTerrain(c, terrainCache); buildMap(c); buildViewmodel(c);
  loadAllAnimPack(); loadNatureAssets();
  pipeline = new B.DefaultRenderingPipeline('post', true, scene, [camera]);
  pipeline.bloomEnabled = true; pipeline.bloomThreshold = .85; pipeline.bloomWeight = .35;
  pipeline.toneMappingEnabled = true;
  pipeline.toneMappingType = B.ImageProcessingConfiguration.TONEMAPPING_ACES;
  pipeline.fxaaEnabled = true; pipeline.sharpenEnabled = true;
  return true;
}

async function loadNatureAssets() {
  if (natureBases.length || !scene) return;
  for (const url of ['/fps/assets/cc0/tree.glb', '/fps/assets/cc0/cliff-rock.glb']) {
    try {
      const res = await B.SceneLoader.ImportMeshAsync('', url, '', scene);
      for (const m of res.meshes) {
        if (!m.getTotalVertices || !m.getTotalVertices()) continue;
        m.position.y = -1000; natureBases.push(m);
      }
    } catch (e) {}
  }
  scatterNature();
}
function scatterNature() {
  const c = ctxRef.merged || {}, sz = c.SAFE_ZONE || { x: 72.5, y: 79.5, radius: 18 };
  let s = 9321; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (const base of natureBases) {
    base.thinInstanceCount = 0;
    const isTree = /tree/i.test(base.name) || natureBases.indexOf(base) === 0;
    for (let i = 0; i < (isTree ? 90 : 70); i++) {
      const x = 4 + rnd() * 136, y = 4 + rnd() * 136;
      if (Math.hypot(x - sz.x, y - sz.y) < 26) continue;
      const h = c.terrainHeight ? c.terrainHeight(x, y) : 0;
      const k = (isTree ? .8 : .35) + rnd() * (isTree ? .8 : .5);
      base.thinInstanceAdd(B.Matrix.Scaling(k, k, k).multiply(B.Matrix.Translation(x, h, -y)));
    }
  }
}
export function rebuildMap() {
  if (scene) { buildMap(ctxRef.merged || {}); scatterNature(); }
}
export function setQuality(q) {
  if (!pipeline) return;
  pipeline.bloomEnabled = q !== 'baixo'; pipeline.fxaaEnabled = q !== 'baixo';
  pipeline.sharpenEnabled = q === 'alto';
  if (shadow) shadow.getShadowMap().renderList = q === 'baixo' ? [] : shadow.getShadowMap().renderList;
}
let orbitCam = null;
export function setStudioCamera(mode) {
  if (!scene || !camera || !engine) return false;
  const canvas = engine.getRenderingCanvas();
  if (mode === 'orbit') {
    if (!orbitCam) {
      orbitCam = new B.ArcRotateCamera('studioOrbitCam', -Math.PI / 2, 1.05, 22,
        new B.Vector3(72.5, 0, -79.5), scene);
      orbitCam.wheelPrecision = 30; orbitCam.lowerRadiusLimit = 3; orbitCam.upperRadiusLimit = 90;
    }
    try { camera.detachControl(); } catch (e) {}
    orbitCam.attachControl(canvas, true);
    scene.activeCamera = orbitCam;
  } else {
    if (orbitCam) { try { orbitCam.detachControl(); } catch (e) {} }
    if (canvas) camera.attachControl(canvas, true);
    scene.activeCamera = camera;
  }
  return true;
}
export function resize(w, h) { if (engine) engine.resize(); }
export function render(dt) {
  if (!scene) return;
  const c = ctxRef.merged || {};
  if (c.getFov && Math.abs(camera.fov - c.getFov()) > .0005)
    camera.fov += (c.getFov() - camera.fov) * .12;
  const p = c.player;
  if (p) {
    camera.position.copyFrom(worldToBabylon(p.x, p.y, (p.h || 0) + 1.55));
    camera.rotation.set(-(p.pitch || 0), (p.dir || 0) + Math.PI / 2, 0);
  }
  const r = c.getAimRay ? c.getAimRay() : null;
  if (r && laser) {
    const end = new B.Vector3(r.origin[0] + r.dir[0] * 30,
      r.origin[2] + r.dir[2] * 30, -(r.origin[1] + r.dir[1] * 30));
    B.MeshBuilder.CreateLines('laserTmp', { points: [B.Vector3.Zero(), end], instance: laser });
  }
  updateEntities(c);
  if (weaponSkinRoot && weaponSkinBind) {
    const ads = c.getFov && camera.fov < (c.fov || 1.05) * .78;
    const target = (ads && weaponSkinBind.adsPos) ? weaponSkinBind.adsPos : weaponSkinBind.pos;
    if (Array.isArray(target) && target.length === 3) {
      weaponSkinRoot.position.x += (target[0] - weaponSkinRoot.position.x) * .18;
      weaponSkinRoot.position.y += (target[1] - weaponSkinRoot.position.y) * .18;
      weaponSkinRoot.position.z += (-target[2] - weaponSkinRoot.position.z) * .18;
    }
  }
  if (scene.fogDensity !== undefined) scene.fogDensity += (fogTarget - scene.fogDensity) * .02;
  const hemi = scene.getLightByName('hemi'), sun = scene.getLightByName('sun');
  if (hemi) hemi.intensity += (hemiTarget - hemi.intensity) * .02;
  if (sun) sun.intensity += (sunTarget - sun.intensity) * .02;
  scene.render();
}
export function pickAt(x, y) {
  return scene ? scene.pick(x, y) : null;
}
export function setGizmoMode(mode) {
  if (!scene) return;
  if (!gizmo) gizmo = new B.GizmoManager(scene);
  gizmo.positionGizmoEnabled = mode === 'translate';
  gizmo.rotationGizmoEnabled = mode === 'rotate';
  gizmo.scaleGizmoEnabled = mode === 'scale';
  gizmo.boundingBoxGizmoEnabled = mode === 'bounds';
}
export function attachGizmo(mesh) {
  if (!gizmo) setGizmoMode('translate');
  if (gizmo) gizmo.attachToMesh(mesh || null);
}
let boundsMesh = null;
export function showBounds(o) {
  if (!scene || !o) return null;
  if (boundsMesh) { boundsMesh.dispose(); boundsMesh = null; }
  const sc = o.scale || 1, hgt = (o.hitboxHeight || 1.8) * sc;
  boundsMesh = B.MeshBuilder.CreateBox('studioBounds', { width: sc, height: hgt, depth: sc }, scene);
  boundsMesh.position.copyFrom(worldToBabylon(o.x, o.y, (o.z || 0) + hgt / 2));
  boundsMesh.rotation.set(o.rotX || 0, -(o.yaw || 0), o.rotZ || 0);
  const m = new B.StandardMaterial('studioBoundsMat', scene);
  m.wireframe = true; m.emissiveColor = new B.Color3(.22, .74, .98); m.alpha = .85;
  boundsMesh.material = m;
  return boundsMesh;
}
let fogTarget = .012, hemiTarget = .9, sunTarget = 1.1, hotspotMesh = null;
export function setWorldEvent(ev) {
  if (!scene) return;
  fogTarget = ev && ev.fog ? ev.fog : .012;
  hemiTarget = ev && ev.kind === 'ash_storm' ? .55 : .9;
  sunTarget = ev && ev.kind === 'ash_storm' ? .7 : 1.1;
  if (hotspotMesh) { hotspotMesh.dispose(); hotspotMesh = null; }
  if (ev && ev.hotspot) {
    hotspotMesh = B.MeshBuilder.CreateTorus('eventHotspot', { diameter: 7, thickness: .3, tessellation: 64 }, scene);
    hotspotMesh.position.copyFrom(worldToBabylon(ev.hotspot.x, ev.hotspot.y, 1.2));
    const hm = new B.StandardMaterial('eventHotspotMat', scene);
    hm.emissiveColor = new B.Color3(1, .74, .2); hm.alpha = .8;
    hotspotMesh.material = hm;
  }
}
export function spawnProjectile(kind, x, mapY, h, fuse) {
  if (!scene) return null;
  const m = B.MeshBuilder.CreateSphere('tacticalProjectile', { diameter: kind === 'smoke' ? .34 : .26, segments: 8 }, scene);
  const mat = new B.StandardMaterial('tacticalProjMat', scene);
  mat.emissiveColor = kind === 'smoke' ? new B.Color3(.6, .7, .75) : new B.Color3(1, .45, .12);
  m.material = mat;
  const end = worldToBabylon(x, mapY, h), start = end.add(new B.Vector3(0, 3.4, 0));
  const t0 = performance.now(), dur = Math.max(250, (fuse || .6) * 1000);
  const obs = scene.onBeforeRenderObservable.add(() => {
    const t = Math.min(1, (performance.now() - t0) / dur);
    B.Vector3.LerpToRef(start, end, t, m.position);
    m.position.y += Math.sin(t * Math.PI) * 4.2;
    if (t >= 1) { scene.onBeforeRenderObservable.remove(obs); m.dispose(); }
  });
  return m;
}
export function spawnExplosion(x, mapY, h, kind, radius) {
  if (!scene) return null;
  const m = B.MeshBuilder.CreateSphere('tacticalBlast', { diameter: 1, segments: 12 }, scene);
  m.position.copyFrom(worldToBabylon(x, mapY, (h || 0) + .8));
  const mat = new B.StandardMaterial('tacticalBlastMat', scene);
  mat.wireframe = true; mat.alpha = .8;
  mat.emissiveColor = kind === 'smoke' ? new B.Color3(.62, .72, .78) : new B.Color3(1, .5, .16);
  m.material = mat;
  const t0 = performance.now(), dur = 520, max = (radius || 6) * 2;
  const obs = scene.onBeforeRenderObservable.add(() => {
    const t = Math.min(1, (performance.now() - t0) / dur);
    m.scaling.setAll(.2 + t * max); mat.alpha = .8 * (1 - t);
    if (t >= 1) { scene.onBeforeRenderObservable.remove(obs); m.dispose(); }
  });
  return m;
}
export function setSnap(on) {
  if (!gizmo) return;
  const d = on ? .5 : null, r = on ? Math.PI / 12 : null;
  if (gizmo.positionGizmo) {
    gizmo.positionGizmo.xGizmo.snapDistance = d;
    gizmo.positionGizmo.yGizmo.snapDistance = d;
    gizmo.positionGizmo.zGizmo.snapDistance = d;
  }
  if (gizmo.rotationGizmo) {
    gizmo.rotationGizmo.xGizmo.snapDistance = r;
    gizmo.rotationGizmo.yGizmo.snapDistance = r;
    gizmo.rotationGizmo.zGizmo.snapDistance = r;
  }
}
export async function toggleInspector() {
  if (!scene) return false;
  if (!inspectorReady) {
    await new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = INSPECTOR_URL;
      s.onload = resolve; s.onerror = resolve; document.head.appendChild(s);
    });
    inspectorReady = true;
  }
  if (scene.debugLayer.isVisible()) scene.debugLayer.hide();
  else scene.debugLayer.show({ embedMode: true });
  return scene.debugLayer.isVisible();
}
const previews = new Map();
export async function showPreview(canvas, url, animState) {
  if (!B || !canvas || !url) return null;
  const ctrlRef = { currentAnim: animState || 'idle', group: null };
  const old = previews.get(canvas);
  if (old) { old.engine.stopRenderLoop(); old.engine.dispose(); previews.delete(canvas); }
  const eng = new B.Engine(canvas, true, { preserveDrawingBuffer: true, stencil: true });
  canvas.style.background = '#0f172a';
  const sc = new B.Scene(eng);
  sc.clearColor = new B.Color4(.035, .05, .08, 1);
  const env = envTexture(sc); if (env) sc.environmentTexture = env;
  const cam = new B.ArcRotateCamera('previewCam', -Math.PI / 2, 1.15, 4.4, new B.Vector3(0, 1.0, 0), sc);
  cam.attachControl(canvas, true); cam.wheelPrecision = 45;
  // Iluminação de estúdio em 3 pontos: key / fill / rim.
  const key = new B.DirectionalLight('keyLight', new B.Vector3(-.6, -1, .45), sc); key.intensity = .95;
  const fill = new B.HemisphericLight('fillLight', new B.Vector3(.4, 1, -.3), sc); fill.intensity = .38;
  const rim = new B.DirectionalLight('rimLight', new B.Vector3(.75, -.35, -.8), sc); rim.intensity = .55;
  const isStage = canvas.id === 'lobbyPreview' || canvas.id === 'previewCanvas' || canvas.id === 'assetPreviewCanvas';
  if (isStage) {
    try {
      const pts = [];
      for (let i = -4; i <= 4; i++) {
        pts.push([new B.Vector3(i, 0, -4), new B.Vector3(i, 0, 4)]);
        pts.push([new B.Vector3(-4, 0, i), new B.Vector3(4, 0, i)]);
      }
      const grid = B.MeshBuilder.CreateLineSystem('stageGrid', { lines: pts }, sc);
      grid.color = new B.Color3(.12, .28, .38);
      const ref = B.MeshBuilder.CreateBox('silhouette175', { width: .42, height: 1.75, depth: .22 }, sc);
      ref.position.set(-.95, .875, 0);
      const rm = new B.StandardMaterial('silhouetteMat', sc);
      rm.wireframe = true; rm.alpha = .35; rm.emissiveColor = new B.Color3(.18, .52, .68);
      ref.material = rm;
    } catch (e) {}
  }
  try {
    const ext = /^blob:/i.test(url) ? '.glb' : null;
    const res = await B.SceneLoader.ImportMeshAsync('', url, '', sc, null, ext);
    const root = res.meshes[0];
    root.getChildMeshes().forEach(m => { if (m.material) m.material.backFaceCulling = false; });
    const v = root.getHierarchyBoundingVectors ? root.getHierarchyBoundingVectors() : null;
    const mn = v ? v.min : root.getBoundingInfo().boundingBox.minimumWorld;
    const mx = v ? v.max : root.getBoundingInfo().boundingBox.maximumWorld;
    const size = mx.subtract(mn), h = Math.max(.001, size.y);
    const k = 1.75 / h;
    root.scaling.setAll(k);
    root.position.y = -mn.y * k;
    cam.setTarget(new B.Vector3(0, .875, 0));
    cam.radius = 4.2; cam.minZ = .01; cam.maxZ = Math.max(200, h * 20);
    const sk = res.skeletons && res.skeletons[0];
    if (sk && ANIM_GROUPS.size && ctrlRef.currentAnim) {
      const src = ANIM_GROUPS.get(ctrlRef.currentAnim);
      if (src && src.retargetAnimationGroup) {
        try {
          const g = src.retargetAnimationGroup(sk);
          if (g) { g.play(true); ctrlRef.group = g; }
        } catch (e) {}
      }
    }
  } catch (e) { console.warn('[Babylon] preview falhou', e.message); }
  eng.runRenderLoop(() => sc.render());
  const ctrl = { engine: eng, scene: sc, camera: cam,
    setAnim(state) {
      ctrlRef.currentAnim = state;
      if (ctrlRef.group) { ctrlRef.group.stop(); ctrlRef.group = null; }
      const sk = sc.skeletons && sc.skeletons[0];
      const src = ANIM_GROUPS.get(state);
      if (!sk || !src || !src.retargetAnimationGroup) return;
      try { const g = src.retargetAnimationGroup(sk); if (g) { g.play(true); ctrlRef.group = g; } } catch (e) {}
    },
    resize() { eng.resize(); },
    dispose() { eng.stopRenderLoop(); eng.dispose(); previews.delete(canvas); } };
  previews.set(canvas, ctrl);
  return ctrl;
}
export function applyPbrToPreview(canvas, p) {
  const pv = previews.get(canvas); if (!pv || !p) return;
  pv.scene.meshes.forEach(m => {
    if (!m.material) return;
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    for (const mat of mats) {
      if (p.primary && mat.albedoColor) mat.albedoColor = B.Color3.FromHexString(p.primary);
      if (p.metallic !== undefined && mat.metallic !== undefined) mat.metallic = p.metallic;
      if (p.roughness !== undefined && mat.roughness !== undefined) mat.roughness = p.roughness;
    }
  });
}
export function capturePreviewThumb(canvas) {
  const pv = previews.get(canvas);
  if (!pv) return Promise.resolve(null);
  return new Promise(resolve => {
    try {
      B.Tools.CreateScreenshot(pv.engine, pv.camera, { width: 128, height: 128 },
        data => resolve(data), 'image/webp');
    } catch (e) { resolve(null); }
  });
}
export function skinDump() {
  return { weaponSkin: !!weaponSkinRoot, defaultWeapon: weaponMesh ? weaponMesh.isEnabled() : null,
    entitySkins: [...skinRoots].map(([id, r]) => ({ id, skinId: r.metadata && r.metadata.skinId })) };
}
export function previewKeys() { return [...previews.keys()].map(c => c && c.id); }
export function previewMeshDump(canvas) {
  const pv = previews.get(canvas); if (!pv) return null;
  return { meshes: pv.scene.meshes.length, clearColor: pv.scene.clearColor.asArray().map(n => +n.toFixed(3)) };
}
export function resizePreviews() { for (const p of previews.values()) p.resize(); }
export const meshDump = (limit = 12) => scene ? scene.meshes.slice(0, limit).map(m => ({
  name: m.name, pos: [+m.position.x.toFixed(1), +m.position.y.toFixed(1), +m.position.z.toFixed(1)],
  scale: [+m.scaling.x.toFixed(1), +m.scaling.y.toFixed(1), +m.scaling.z.toFixed(1)], enabled: m.isEnabled()
})) : [];
export const debug = () => ({ ready: !!scene, meshes: scene ? scene.meshes.length : 0,
  materials: scene ? scene.materials.length : 0, skeletons: scene ? scene.skeletons.length : 0,
  fps: engine ? Math.round(engine.getFps()) : 0, pipeline: !!pipeline, gizmo: !!gizmo,
  animGroups: ANIM_GROUPS.size, convertedSkins: skinRoots.size,
  engineVersion, expectedEngine: EXPECTED_BABYLON, engineMatch: engineVersion === EXPECTED_BABYLON,
  weapon: weaponMeasure() });
