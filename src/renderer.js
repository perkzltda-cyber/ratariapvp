// v4.0.0 — módulo de render avançado: ACESFilmic, IBL (PMREM/RoomEnvironment)
// e pós-processamento com Bloom seletivo via EffectComposer.
import * as THREE from 'three';

// Animação orgânica para GLBs sem clipes internos (malha única de IA).
export function animateStaticGLB(group, state, dt, THREElib) {
  const T = THREElib || THREE;
  if (!group || !group.userData) return;
  const s = state || {};
  const t = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
  const amp = Math.max(0, Math.min(2, Number(s.animAmp === undefined ? 1 : s.animAmp)));
  const speed = Math.max(0, Math.min(1, (Number(s.speed) || 0) / 7));
  const moving = !!(s.moving || s.animState === 'walk' || s.animState === 'run');
  const attack = (Number(s.atkAnim) || 0) > 0;
  const crouch = !!s.crouch;
  const baseScale = group.userData.baseScale || 1;
  const baseY = group.userData.baseY || 0;
  const rotX = group.userData.rotX || 0;
  const rotY = group.userData.rotY || 0;
  let bobY = 0, roll = 0, pitch = 0, scaleY = 1, kick = 0;
  if (moving) {
    bobY = Math.abs(Math.sin(t * 10)) * 0.12 * amp * Math.max(.35, speed);
    roll = Math.sin(t * 5) * 0.08 * amp * Math.max(.35, speed);
    pitch = 0.14 * amp * Math.max(.35, speed);
  } else {
    bobY = Math.sin(t * 2.5) * 0.015 * amp;
  }
  if (attack) { kick = -0.15 * amp; pitch = -0.12 * amp; }
  scaleY *= crouch ? 0.72 : 1;
  scaleY *= 1 + Math.sin(t * 2.5) * 0.015 * amp;
  group.position.y = baseY + bobY + kick;
  group.rotation.set(rotX + pitch, rotY, roll);
  group.scale.set(baseScale, baseScale * scaleY, baseScale);
}

// ---------------------------------------------------------------------------
// v5.1.0 — Auto-rig procedural de personagens estáticos (0 ossos / 0 animações).
// Preserva materiais PBR e gera um esqueleto humanoide + animador compatível
// com o SkeletonAnimator usado pelo jogo.
// ---------------------------------------------------------------------------
const AUTO_BONES = [
  ['Hips', null, [0, .82, 0]], ['Spine', 'Hips', [0, .24, 0]], ['Chest', 'Spine', [0, .27, 0]],
  ['Neck', 'Chest', [0, .24, 0]], ['Head', 'Neck', [0, .12, 0]],
  ['Shoulder_L', 'Chest', [.22, .18, 0]], ['UpperArm_L', 'Shoulder_L', [.1, 0, 0]],
  ['LowerArm_L', 'UpperArm_L', [0, -.28, 0]], ['Hand_L', 'LowerArm_L', [0, -.25, 0]],
  ['Shoulder_R', 'Chest', [-.22, .18, 0]], ['UpperArm_R', 'Shoulder_R', [-.1, 0, 0]],
  ['LowerArm_R', 'UpperArm_R', [0, -.28, 0]], ['Hand_R', 'LowerArm_R', [0, -.25, 0]],
  ['Thigh_L', 'Hips', [.13, -.06, 0]], ['Shin_L', 'Thigh_L', [0, -.4, 0]], ['Foot_L', 'Shin_L', [0, -.36, 0]],
  ['Thigh_R', 'Hips', [-.13, -.06, 0]], ['Shin_R', 'Thigh_R', [0, -.4, 0]], ['Foot_R', 'Shin_R', [0, -.36, 0]]
];
const AUTO_INDEX = Object.fromEntries(AUTO_BONES.map((b, i) => [b[0], i]));
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
function smooth(a, b, x) { const t = clamp01((x - a) / (b - a || 1)); return t * t * (3 - 2 * t); }
function mixWeights(map, bone, w) { if (w > 0) map[bone] = (map[bone] || 0) + w; }

function anatomicalWeights(nx, ny, nz, sep, separateArms) {
  if (!separateArms) {
    // Braços colados/casaco: tudo que não é perna/cabeça acompanha o Chest.
    const w = {};
    let head = smooth(.82, .87, ny);
    let legs = 1 - smooth(.44, .49, ny);
    const torso = Math.max(0, 1 - head - legs);
    const chestW = smooth(.56, .64, ny);
    mixWeights(w, 'Chest', torso * chestW);
    const spineW = torso * (1 - chestW) * smooth(.46, .54, ny);
    mixWeights(w, 'Spine', spineW);
    mixWeights(w, 'Hips', Math.max(0, torso * (1 - chestW) - spineW));
    mixWeights(w, 'Head', head);
    const side = nx < 0 ? 'L' : 'R';
    if (legs > 0) {
      const knee = 1 - smooth(.20, .27, ny);
      const foot = (1 - smooth(.03, .09, ny)) * .65;
      mixWeights(w, 'Thigh_' + side, legs * (1 - knee));
      mixWeights(w, 'Shin_' + side, legs * knee * (1 - foot));
      mixWeights(w, 'Foot_' + side, legs * knee * foot);
    }
    const entries = Object.entries(w).sort((a, b) => b[1] - a[1]).slice(0, 4);
    const total = entries.reduce((s, e) => s + e[1], 0) || 1;
    return entries.map(e => [e[0], e[1] / total]);
  }
  const w = {};
  let head = smooth(.82, .87, ny);
  let legs = 1 - smooth(.44, .49, ny);
  // Só braços realmente afastados do tronco e acima da cintura — nunca capa/casaco.
  const ax = Math.abs(nx), cut = Math.max(.42, sep + .16);
  const lateral = ax > Math.abs(nz) * 1.2;
  const armZone = ny >= .56 && ny <= .86 && lateral
    ? smooth(.56, .62, ny) * (1 - smooth(.80, .86, ny)) * smooth(cut - .05, cut + .05, ax)
    : 0;
  let torso = Math.max(0, 1 - head - legs);
  torso *= (1 - armZone); head *= (1 - armZone); legs *= (1 - armZone);
  const chestW = smooth(.58, .66, ny);
  mixWeights(w, 'Chest', torso * chestW);
  const spineW = torso * (1 - chestW) * smooth(.46, .54, ny);
  mixWeights(w, 'Spine', spineW);
  mixWeights(w, 'Hips', Math.max(0, torso * (1 - chestW) - spineW));
  mixWeights(w, 'Head', head);
  const side = nx < 0 ? 'L' : 'R';
  if (legs > 0) {
    const knee = 1 - smooth(.20, .27, ny);
    const foot = (1 - smooth(.03, .09, ny)) * .65;
    mixWeights(w, 'Thigh_' + side, legs * (1 - knee));
    mixWeights(w, 'Shin_' + side, legs * knee * (1 - foot));
    mixWeights(w, 'Foot_' + side, legs * knee * foot);
  }
  if (armZone > 0) {
    const upper = smooth(.68, .78, ny);
    const hand = 1 - smooth(.56, .64, ny);
    const lower = Math.max(0, 1 - upper - hand);
    mixWeights(w, 'UpperArm_' + side, armZone * upper);
    mixWeights(w, 'LowerArm_' + side, armZone * lower);
    mixWeights(w, 'Hand_' + side, armZone * hand);
  }
  const entries = Object.entries(w).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const total = entries.reduce((s, e) => s + e[1], 0) || 1;
  return entries.map(e => [e[0], e[1] / total]);
}

const rigGeometryCache = new Map();
function bakedGeometryTemplates(root, cacheKey, sep, mode, frontYaw) {
  const yaw = Number(frontYaw) || 0;
  const key = cacheKey ? cacheKey + ':' + mode + ':' + yaw.toFixed(3) : null;
  const cached = rigGeometryCache.get(key);
  if (cached) return cached;
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  if (box.isEmpty()) return null;
  const size = box.getSize(new THREE.Vector3()), center = box.getCenter(new THREE.Vector3());
  const H = Math.max(.01, size.y), W = Math.max(.01, size.x), D = Math.max(.01, size.z);
  // Bake em coordenadas de MUNDO: modelos com Armature scale 0.01 / rotação -90°
  // precisam ser normalizados antes de calcular pesos e caixa de colisão.
  const pending = [], templates = [];
  let maxShoulderNx = 0, maxHipNx = 0;
  root.traverse(mesh => {
    if (!mesh.isMesh || !mesh.geometry || !mesh.geometry.attributes.position) return;
    const g = mesh.geometry.clone();
    g.applyMatrix4(mesh.matrixWorld);
    if (yaw) g.rotateY(yaw);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const ny = (p.getY(i) - box.min.y) / H;
      const ax = Math.abs((p.getX(i) - center.x) / (W * .5 || 1));
      if (ny >= .62 && ny <= .82) maxShoulderNx = Math.max(maxShoulderNx, ax);
      if (ny >= .30 && ny <= .48) maxHipNx = Math.max(maxHipNx, ax);
    }
    pending.push({ g, material: mesh.material, castShadow: mesh.castShadow, receiveShadow: mesh.receiveShadow });
  });
  // T-Pose real: braços muito mais largos que o quadril. Casaco/capa largo
  // tem ombros e quadris de largura parecida — não deve virar braço.
  const tPose = maxShoulderNx >= .78 && maxShoulderNx >= maxHipNx * 1.7;
  const separateArms = mode === 'full' || (mode === 'auto' && tPose);
  for (const item of pending) {
    const { g } = item, p = g.attributes.position;
    const idx = new Uint16Array(p.count * 4), wt = new Float32Array(p.count * 4);
    for (let i = 0; i < p.count; i++) {
      const nx = (p.getX(i) - center.x) / (W * .5 || 1);
      const ny = (p.getY(i) - box.min.y) / H;
      const nz = (p.getZ(i) - center.z) / (D * .5 || 1);
      const weights = mode === 'smooth' ? [['Hips', 1]] : anatomicalWeights(nx, ny, nz, sep, separateArms);
      for (let k = 0; k < 4; k++) {
        const e = weights[k];
        idx[i * 4 + k] = e ? (AUTO_INDEX[e[0]] || 0) : 0;
        wt[i * 4 + k] = e ? e[1] : 0;
      }
      p.setXYZ(i, p.getX(i) - center.x, p.getY(i) - box.min.y, p.getZ(i) - center.z);
    }
    if (!g.attributes.normal) g.computeVertexNormals();
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(idx, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(wt, 4));
    templates.push({ geometry: g, material: item.material, castShadow: item.castShadow, receiveShadow: item.receiveShadow });
  }
  const result = { templates, height: H, width: W, depth: size.z, tPose, maxShoulderNx, maxHipNx,
    separateArms: mode === 'full' || (mode === 'auto' && tPose), mode };
  if (key) rigGeometryCache.set(key, result);
  return result;
}

function captureBindPose(bones) {
  const out = {};
  for (const [name, bone] of Object.entries(bones)) {
    if (!bone) continue;
    out[name] = { q: bone.quaternion.clone(), p: bone.position.clone() };
  }
  return out;
}
function createAutoSkeleton(T) {
  const bones = {}, list = [];
  for (const [name, , pos] of AUTO_BONES) {
    const b = new T.Bone(); b.name = name; b.position.fromArray(pos); bones[name] = b; list.push(b);
  }
  for (const [name, parent] of AUTO_BONES) if (parent && bones[parent]) bones[parent].add(bones[name]);
  return { bones, list };
}

class AutoRigAnimator {
  constructor(bones) {
    this.b = bones; this.t = Math.random() * 8; this.recoil = 0; this.weapon = null;
    // Pose original: importante para esqueletos reais vindos do GLB (Free Rigged).
    this.base = {};
    for (const k of Object.keys(bones)) {
      const r = bones[k].rotation;
      this.base[k] = { x: r.x, y: r.y, z: r.z };
    }
    this.baseHipsY = bones.Hips ? bones.Hips.position.y : .82;
  }
  set(name, x, y, z) {
    const b = this.b[name]; if (!b) return;
    const base = this.base[name] || { x: 0, y: 0, z: 0 };
    b.rotation.set(base.x + (x || 0), base.y + (y || 0), base.z + (z || 0));
  }
  sample(dt, s) {
    if (this.animPack) {
      this.animPack.mixer.update(Math.max(0, Math.min(.05, dt)));
      const head = this.b.Head;
      if (head) head.rotation.x = Math.max(-.35, Math.min(.35, head.rotation.x));
      return;
    }
    const b = this.b, st = s || {};
    const moving = st.moving || st.animState === 'walk' || st.animState === 'run' ? 1 : 0;
    const speed = clamp01((Number(st.speed) || (moving ? 4 : 0)) / 5);
    const pitch = Math.max(-1.2, Math.min(1.2, Number(st.pitch) || 0));
    const crouch = st.crouch ? 1 : 0, air = st.air ? 1 : 0;
    this.t += Math.max(0, Math.min(.05, dt)) * (5 + moving * speed * 7);
    const sw = Math.sin(this.t), cw = Math.cos(this.t);
    const amt = moving * (.35 + speed * .65);
    for (const n of ['Spine', 'Chest', 'Neck', 'Head', 'Shoulder_L', 'Shoulder_R',
      'UpperArm_L', 'UpperArm_R', 'LowerArm_L', 'LowerArm_R', 'Thigh_L', 'Thigh_R',
      'Shin_L', 'Shin_R', 'Foot_L', 'Foot_R']) this.set(n, 0, 0, 0);
    if (b.Hips) b.Hips.position.y = this.baseHipsY - crouch * .42 + Math.abs(sw) * .025 * amt - air * .04;
    this.set('Spine', pitch * .35 + Math.sin(this.t * .6) * .012 + amt * .06);
    this.set('Chest', pitch * .45 + Math.sin(this.t * .6 + .7) * .018 - this.recoil * .35);
    this.set('Neck', pitch * .12);
    this.set('Head', Math.max(-.35, Math.min(.35, pitch * .25))); // evita sumir rosto/capuz
    this.set('Thigh_L', sw * .55 * amt + crouch * .55 + air * .25);
    this.set('Thigh_R', -sw * .55 * amt + crouch * .55 + air * .25);
    this.set('Shin_L', Math.max(0, -sw) * .7 * amt + crouch * .75 + air * .3);
    this.set('Shin_R', Math.max(0, sw) * .7 * amt + crouch * .75 + air * .3);
    this.set('Foot_L', -((b.Shin_L && b.Shin_L.rotation.x || 0) - (this.base.Shin_L && this.base.Shin_L.x || 0)) * .45);
    this.set('Foot_R', -((b.Shin_R && b.Shin_R.rotation.x || 0) - (this.base.Shin_R && this.base.Shin_R.x || 0)) * .45);
    this.set('Shoulder_L', -sw * .22 * amt);
    this.set('Shoulder_R', sw * .22 * amt + this.recoil * .55);
    this.set('UpperArm_L', .25 + Math.abs(sw) * .18 * amt);
    this.set('UpperArm_R', .25 + Math.abs(sw) * .18 * amt - this.recoil * .3);
    this.set('LowerArm_L', .5 + Math.abs(sw) * .2 * amt);
    this.set('LowerArm_R', .5 + Math.abs(sw) * .2 * amt);
    if (st.attack || st.animState === 'attack') this.recoil = 1;
    this.recoil = Math.max(0, this.recoil - Math.max(0, Math.min(.05, dt)) * 6);
    this.set('Hips', 0, cw * .03 * amt, 0);
    if (this.weapon) this.weapon.rotation.x = -this.recoil * .18;
    if (b.Hips) b.Hips.updateMatrixWorld(true);
  }
}

export function hasHumanSkeleton(root) {
  let skinned = false, bones = 0, clips = 0;
  if (root) root.traverse(o => { if (o.isSkinnedMesh) skinned = true; if (o.isBone) bones++; });
  return { skinned, bones, clips };
}

export function autoRigStaticCharacter(rootGroup, opts = {}) {
  const T = opts.THREE || THREE;
  if (!rootGroup || !T) return null;
  const info = hasHumanSkeleton(rootGroup);
  if (info.skinned || info.bones || (opts.animations && opts.animations.length)) return null;
  const sep = Math.max(.15, Math.min(.45, Number(opts.separation) || .26));
  const mode = ['auto', 'full', 'torso', 'smooth'].includes(opts.rigMode) ? opts.rigMode : 'auto';
  const key = opts.id ? 'autorig:' + opts.id + ':' + sep.toFixed(2) : null;
  const frontYaw = Number(opts.frontYaw) || 0;
  const tpl = bakedGeometryTemplates(rootGroup, key, sep, mode, frontYaw);
  if (!tpl || !tpl.templates.length) return null;
  const group = new T.Group();
  const { bones, list } = createAutoSkeleton(T);
  let first = null;
  for (const t of tpl.templates) {
    const mesh = new T.SkinnedMesh(t.geometry.clone(), t.material);
    mesh.castShadow = !!t.castShadow; mesh.receiveShadow = !!t.receiveShadow;
    mesh.frustumCulled = false;
    if (!first) { mesh.add(bones.Hips); first = mesh; }
    group.add(mesh);
  }
  if (!first) return null;
  // A matriz dos ossos precisa estar atualizada ANTES de calcular os inverses
  // do Skeleton — caso contrário a bind pose fica na origem e a malha entorta.
  group.updateMatrixWorld(true);
  const skeleton = new T.Skeleton(list);
  for (const mesh of group.children) if (mesh.isSkinnedMesh) mesh.bind(skeleton);
  const weapon = new T.Group();
  const barrel = new T.Mesh(new T.BoxGeometry(.08, .08, .38),
    new T.MeshStandardMaterial({ color: 0x39434a, roughness: .5, metalness: .6 }));
  weapon.add(barrel);
  const anchor = tpl.separateArms ? bones.Hand_R : bones.Chest;
  // Peito: altura mundal alvo ≈ 1,15 m (Chest bind ≈ 1,33 m) e à frente do tronco.
  const chestY = bones.Chest ? bones.Chest.position.y : .27;
  const hipsY = bones.Hips ? bones.Hips.position.y : .82;
  const torsoY = hipsY + bones.Spine.position.y + chestY;
  weapon.position.set(tpl.separateArms ? 0 : .16,
    tpl.separateArms ? -.06 : (1.15 - torsoY),
    tpl.separateArms ? -.14 : -.35);
  weapon.rotation.y = 0; // cano alinhado ao eixo frontal do personagem (-Z)
  anchor.add(weapon);
  const helper = new T.SkeletonHelper(bones.Hips);
  helper.visible = false;
  (bones.Hips.parent || group).add(helper);
  group.updateMatrixWorld(true); helper.updateMatrixWorld(true);
  const animator = new AutoRigAnimator(bones); animator.weapon = weapon;
  const rig = { group, bones, skeleton, bindPose: captureBindPose(bones), meshes: group.children.filter(c => c.isSkinnedMesh),
    weapon, helper, animator, height: tpl.height, width: tpl.width,
    separation: sep, rigMode: mode, tPose: tpl.tPose, maxShoulderNx: tpl.maxShoulderNx, maxHipNx: tpl.maxHipNx,
    separateArms: tpl.separateArms, isAutoRig: true,
    setBonesVisible: v => { helper.visible = !!v; },
    attachWeapon: obj => { if (obj) anchor.add(obj); } };
  group.userData.autoRig = rig;
  return rig;
}

// Usa os ossos reais de um GLB já rigado (Free Rigged / Mixamo) — sem re-skin.
const REAL_BONE_PATTERNS = {
  Hips: /hips|pelvis/i, Spine: /spine(?!2)|spine0|spine1/i, Chest: /chest|spine2|upperchest/i,
  Neck: /neck/i, Head: /head/i,
  Shoulder_L: /shoulder.?l|leftshoulder|clavicle.?l/i, UpperArm_L: /upperarm.?l|leftarm|arm.?l/i,
  LowerArm_L: /lowerarm.?l|forearm.?l|elbow.?l/i, Hand_L: /hand.?l|lefthand/i,
  Shoulder_R: /shoulder.?r|rightshoulder|clavicle.?r/i, UpperArm_R: /upperarm.?r|rightarm|arm.?r/i,
  LowerArm_R: /lowerarm.?r|forearm.?r|elbow.?r/i, Hand_R: /hand.?r|righthand/i,
  Thigh_L: /thigh.?l|upleg.?l|leftupleg/i, Shin_L: /shin.?l|calf.?l|lowerleg.?l/i, Foot_L: /foot.?l|leftfoot/i,
  Thigh_R: /thigh.?r|upleg.?r|rightupleg/i, Shin_R: /shin.?r|calf.?r|lowerleg.?r/i, Foot_R: /foot.?r|rightfoot/i
};
export function createRealRigAnimator(root, opts = {}) {
  const T = opts.THREE || THREE;
  if (!root || !T) return null;
  const found = [];
  root.traverse(o => { if (o.isBone) found.push(o); });
  if (!found.length) return null;
  const bones = {};
  for (const [canonical, pattern] of Object.entries(REAL_BONE_PATTERNS)) {
    const real = found.find(b => pattern.test(b.name || ''));
    bones[canonical] = real || new T.Bone();
    if (!real && canonical !== 'Hips') bones[canonical].name = canonical + '_ghost';
  }
  const realHips = found.find(b => /hips|pelvis/i.test(b.name || '')) || found[0];
  const weapon = new T.Group();
  const barrel = new T.Mesh(new T.BoxGeometry(.08, .08, .38),
    new T.MeshStandardMaterial({ color: 0x39434a, roughness: .5, metalness: .6 }));
  weapon.add(barrel);
  const handR = found.find(b => /hand.?r|righthand/i.test(b.name || ''));
  const anchor = handR || bones.Chest;
  const torsoY = bones.Hips.position.y + (bones.Spine.position.y || 0) + (bones.Chest.position.y || 0);
  weapon.position.set(handR ? 0 : .16, handR ? -.06 : (1.15 - torsoY), handR ? -.14 : -.35);
  weapon.rotation.y = 0;
  anchor.add(weapon);
  const helper = new T.SkeletonHelper(realHips);
  helper.visible = false;
  (realHips.parent || root).add(helper);
  root.updateMatrixWorld(true); helper.updateMatrixWorld(true);
  const animator = new AutoRigAnimator(bones); animator.weapon = weapon;
  const rig = { group: root, bones, bindPose: captureBindPose(bones), animator, weapon, helper, isRealRig: true,
    realBones: found.length, separateArms: !!handR, rigMode: 'real',
    setBonesVisible: v => { helper.visible = !!v; },
    attachWeapon: obj => { if (obj) anchor.add(obj); } };
  root.userData.autoRig = rig;
  return rig;
}

// ---------------------------------------------------------------------------
// v5.2.0 — AnimPack Library: carrega clipes reais de AnimPack/ e faz retarget
// para os esqueletos do jogo, com crossfade entre estados.
// ---------------------------------------------------------------------------
export const ANIM_PACK_CLIPS = new Map();
export const ANIM_PACK_FILES = [];
export const ANIM_PACK_SOURCES = new Map();
const ANIM_RIGS = new Set();
const CLIP_DURATION = { idle: 2.4, crouch: 2.4, walk: 1.6, run: 1.4, jump: 1.2, attack: 1.3, death: 1.8 };
function stateFromFile(file) {
  const low = String(file).toLowerCase();
  if (/death|die/.test(low)) return 'death';
  if (/crouch/.test(low)) return 'crouch';
  if (/jump|falling|landing/.test(low)) return 'jump';
  if (/punch|heavy|attack|shoot|fire/.test(low)) return 'attack';
  if (/sprint/.test(low)) return 'run';
  if (/\brun\b/.test(low) && !/back|left|right/.test(low)) return 'run';
  if (/walk/.test(low) && !/back|left|right/.test(low)) return 'walk';
  if (/idle/.test(low) && !/alternative|dance|combat/.test(low)) return 'idle';
  return null;
}
export async function loadAnimPack(base = '/AnimPack/', onProgress) {
  try {
    const api = await fetch('/fps/api/animpack', { cache: 'no-store' }).then(r => r.json());
    const files = (api.files || []).slice().sort((a, b) => {
      const weight = f => /idle\.fbx|run\.fbx|walk\.fbx|jump\.fbx|punch|crouch/i.test(f) ? 0 : 1;
      return weight(a) - weight(b);
    });
    ANIM_PACK_FILES.length = 0;
    ANIM_PACK_FILES.push(...files);
    const fbxMod = await import('three/addons/loaders/FBXLoader.js').catch(() => null);
    const gltfMod = await import('three/addons/loaders/GLTFLoader.js').catch(() => null);
    let loaded = 0;
    for (const file of files) {
      const ext = (file.split('.').pop() || '').toLowerCase();
      let clips = [];
      try {
        if (ext === 'fbx' && fbxMod) {
          const obj = await new fbxMod.FBXLoader().loadAsync(base + encodeURI(file));
          clips = obj.animations || [];
        } else if ((ext === 'glb' || ext === 'gltf') && gltfMod) {
          const gltf = await new gltfMod.GLTFLoader().loadAsync(base + encodeURI(file));
          clips = gltf.animations || [];
        }
      } catch (e) { /* arquivo individual inválido não impede o resto */ }
      const state = stateFromFile(file);
      if (state && clips.length && !ANIM_PACK_CLIPS.has(state)) {
        const clip = clips[0];
        if (CLIP_DURATION[state]) clip.duration = Math.min(clip.duration || 99, CLIP_DURATION[state]);
        ANIM_PACK_CLIPS.set(state, clip);
        ANIM_PACK_SOURCES.set(state, file);
        syncAnimRigs();
        loaded++;
        if (onProgress) onProgress(state, file, loaded, files.length);
      }
    }
    console.log('[AnimPack] ' + loaded + ' clipe(s) real(is) carregado(s) de ' + files.length + ' arquivo(s).');
    return ANIM_PACK_CLIPS;
  } catch (e) {
    console.warn('[AnimPack] falha ao carregar:', e);
    return ANIM_PACK_CLIPS;
  }
}
function canonicalBone(name) {
  for (const [canonical, pattern] of Object.entries(REAL_BONE_PATTERNS)) if (pattern.test(name)) return canonical;
  return null;
}
export function retargetClipToSkeleton(clip, rig) {
  if (!clip || !rig || !rig.bones) return null;
  const bind = rig.bindPose || captureBindPose(rig.bones);
  rig.bindPose = bind;
  let clipT0 = Infinity;
  for (const tr of clip.tracks) if (tr.times && tr.times.length) clipT0 = Math.min(clipT0, tr.times[0]);
  if (!Number.isFinite(clipT0)) clipT0 = 0;
  const tracks = [];
  for (const track of clip.tracks) {
    const dot = track.name.lastIndexOf('.');
    if (dot < 1) continue;
    const boneName = track.name.slice(0, dot), prop = track.name.slice(dot + 1);
    if (prop !== 'quaternion' && prop !== 'position') continue; // ignora Euler/scale (eixos differentes)
    if (prop === 'position' && !/hips|pelvis/i.test(boneName)) continue; // nunca esticar o corpo
    const canon = canonicalBone(boneName);
    const base = bind[canon];
    if (!canon || !base || !rig.bones[canon]) continue;
    const t = track.clone();
    t.name = rig.bones[canon].name + '.' + prop;
    // FBX de mocap costuma ter "pre-roll" de 2+ s antes do primeiro key.
    // Sem isso o clipe parece parado quando a duração é normalizada.
    if (clipT0 > 0 && t.times) t.times = Float32Array.from(t.times, v => Math.max(0, v - clipT0));
    const values = t.values;
    if (prop === 'quaternion') {
      const srcBind = new THREE.Quaternion(values[0], values[1], values[2], values[3]).normalize();
      const inv = srcBind.clone().invert();
      const q = new THREE.Quaternion(), out = new THREE.Quaternion(), dq = new THREE.Quaternion();
      const eul = new THREE.Euler(0, 0, 0, 'YXZ');
      const AMP = 2.4; // movimentos de mocap FBX costumam ser sutis no viewport
      const isHips = canon === 'Hips';
      for (let i = 0; i < values.length; i += 4) {
        q.set(values[i], values[i + 1], values[i + 2], values[i + 3]).normalize();
        dq.copy(inv).multiply(q);
        out.copy(base.q).multiply(new THREE.Quaternion().slerp(dq, AMP)).normalize();
        if (isHips) {
          // Tronco ereto: limita pitch/roll do osso raiz (sem tombar 45°).
          eul.setFromQuaternion(out, 'YXZ');
          eul.x = Math.max(-.22, Math.min(.22, eul.x));
          eul.z = Math.max(-.22, Math.min(.22, eul.z));
          out.setFromEuler(eul);
        }
        values[i] = out.x; values[i + 1] = out.y; values[i + 2] = out.z; values[i + 3] = out.w;
      }
    } else {
      const sx = values[0], sy = values[1], sz = values[2];
      const srcLen = Math.hypot(sx, sy, sz) || 1;
      const scale = Math.max(.05, Math.min(20, base.p.length() / srcLen));
      const isHips = canon === 'Hips';
      for (let i = 0; i < values.length; i += 3) {
        values[i] = base.p.x + (values[i] - sx) * scale;
        values[i + 1] = base.p.y + (values[i + 1] - sy) * scale;
        // Raiz nunca sai do centro do grid no eixo Z.
        values[i + 2] = isHips ? base.p.z : base.p.z + (values[i + 2] - sz) * scale;
        if (isHips) {
          values[i] = Math.max(base.p.x - .06, Math.min(base.p.x + .06, values[i]));
          values[i + 1] = Math.max(base.p.y - .06, Math.min(base.p.y + .06, values[i + 1]));
        }
      }
    }
    t.values = values;
    tracks.push(t);
  }
  if (!tracks.length) return null;
  let end = 0;
  for (const tr of tracks) if (tr.times && tr.times.length) end = Math.max(end, tr.times[tr.times.length - 1]);
  return new THREE.AnimationClip(clip.name, Math.max(.12, Math.min(2.4, end)), tracks);
}
function syncAnimRigs() {
  for (const rig of ANIM_RIGS) {
    if (!rig.animPack) continue;
    for (const [state, clip] of ANIM_PACK_CLIPS) {
      if (rig.animPack.actions.has(state)) continue;
      const rt = retargetClipToSkeleton(clip, rig);
      if (rt) rig.animPack.actions.set(state, rig.animPack.mixer.clipAction(rt));
    }
  }
}
export function attachAnimPack(rig, root) {
  if (!rig || !ANIM_PACK_CLIPS.size) return rig && rig.animPack;
  if (rig.animPack) { syncAnimRigs(); return rig.animPack; }
  const mixer = new THREE.AnimationMixer(root || rig.group);
  const actions = new Map();
  for (const [state, clip] of ANIM_PACK_CLIPS) {
    const rt = retargetClipToSkeleton(clip, rig);
    if (rt) actions.set(state, mixer.clipAction(rt));
  }
  let current = null;
  const api = {
    mixer, actions,
    crossFade(state) {
      if (!state || !actions.size) return;
      const next = actions.get(state) || actions.get('idle');
      if (!next || next === current) return;
      if (current) current.fadeOut(.18);
      next.reset().fadeIn(.18).play();
      current = next;
    },
    get current() { return current; }
  };
  rig.animPack = api;
  if (rig.animator) rig.animator.animPack = api;
  ANIM_RIGS.add(rig);
  return api;
}

export async function createVisual(renderer, scene, camera, quality) {
  const state = { renderer, scene, camera, composer: null, bloom: null, pmrem: null, quality, ready: false };

  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  try {
    const [roomMod, composerMod, renderMod, bloomMod, outputMod] = await Promise.all([
      import('three/addons/environments/RoomEnvironment.js'),
      import('three/addons/postprocessing/EffectComposer.js'),
      import('three/addons/postprocessing/RenderPass.js'),
      import('three/addons/postprocessing/UnrealBloomPass.js'),
      import('three/addons/postprocessing/OutputPass.js')
    ]);

    const pmrem = new THREE.PMREMGenerator(renderer);
    if (pmrem.compileEquirectangularShader) pmrem.compileEquirectangularShader();
    const envRT = pmrem.fromScene(new roomMod.RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    state.pmrem = pmrem;

    const composer = new composerMod.EffectComposer(renderer);
    composer.addPass(new renderMod.RenderPass(scene, camera));
    const bloom = new bloomMod.UnrealBloomPass(
      new THREE.Vector2(renderer.domElement.width || 1280, renderer.domElement.height || 720),
      0.35, 0.4, 0.88
    );
    composer.addPass(bloom);
    composer.addPass(new outputMod.OutputPass());
    composer.setSize(renderer.domElement.width || 1280, renderer.domElement.height || 720);
    state.composer = composer;
    state.bloom = bloom;
    state.ready = true;
  } catch (e) {
    console.warn('visual: pós-processamento indisponível, usando render direto', e);
  }

  state.setQuality = q => {
    state.quality = q;
    if (state.bloom) state.bloom.strength = q === 'alto' ? 0.35 : 0.22;
    renderer.shadowMap.enabled = q !== 'baixo';
  };
  state.setSize = (w, h) => {
    const scale = state.quality === 'medio' ? 0.8 : state.quality === 'baixo' ? 0.65 : 1;
    try { state.composer && state.composer.setSize(Math.max(320, Math.round(w * scale)), Math.max(200, Math.round(h * scale))); } catch (e) {}
  };
  state.render = () => {
    if (state.composer && state.quality !== 'baixo') state.composer.render();
    else renderer.render(scene, camera);
  };
  // Realça materiais marcados como emissivos (lasers, balizas, núcleos, olhos).
  state.boostGlow = root => {
    if (!root || !root.traverse) return;
    root.traverse(o => {
      if (!o.userData || !o.userData.glow || !o.material) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of mats) {
        if (!m.color) continue;
        m.color.multiplyScalar(2.4);
        m.toneMapped = false;
        m.needsUpdate = true;
      }
      o.userData.glow = false; // evita multiplicar novamente em chamadas repetidas
    });
  };
  state.dispose = () => {
    try { state.pmrem && state.pmrem.dispose(); } catch (e) {}
    try { state.composer && state.composer.dispose && state.composer.dispose(); } catch (e) {}
  };
  return state;
}
