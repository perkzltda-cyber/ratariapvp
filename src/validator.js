// v4.5.1 — orçamentos por categoria (triângulos).
export const TRI_BUDGET = { weapon_consumable: 150000, vehicle: 150000, map_object: 150000,
  interactive: 150000, character: 800000 };
export const TRI_RECOMMENDED = 80000;
export function budgetFor(category) { return TRI_BUDGET[category] || 150000; }
export function budgetLabel(category) {
  const b = budgetFor(category);
  return category === 'character' ? '800.000 tris' : '150.000 tris';
}

// v4.4.0 — inspeção de ativos antes do upload.
export function inspectAsset(buffer, name) {
  const dv = new DataView(buffer);
  const magic = dv.getUint32(0, true);
  if (magic !== 0x46546c67) {
    return { ok: false, format: (name || '').split('.').pop().toUpperCase(),
      warning: 'Use .glb com recursos embutidos (Pack Resources) para manter texturas, ossos e animações.' };
  }
  try {
    const jsonLen = dv.getUint32(12, true);
    const json = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 20, jsonLen)));
    let tris = 0;
    const mins = [Infinity, Infinity, Infinity], maxs = [-Infinity, -Infinity, -Infinity];
    for (const mesh of json.meshes || []) for (const prim of mesh.primitives || []) {
      const idx = json.accessors && json.accessors[prim.indices];
      const pos = json.accessors && json.accessors[prim.attributes && prim.attributes.POSITION];
      if (idx) tris += idx.count / 3;
      else if (pos) tris += pos.count / 3;
      if (pos && pos.min && pos.max) for (let i = 0; i < 3; i++) {
        mins[i] = Math.min(mins[i], pos.min[i]); maxs[i] = Math.max(maxs[i], pos.max[i]);
      }
    }
    const dim = mins.every(Number.isFinite) ? maxs.map((v, i) => +(v - mins[i]).toFixed(3)) : [0, 0, 0];
    const materials = json.materials || [], textures = json.textures || [], images = json.images || [];
    const pbr = materials.filter(m => m.pbrMetallicRoughness || m.normalTexture || m.pbrMetallicRoughness?.baseColorTexture).length;
    const bones = (json.skins || []).reduce((a, s) => a + ((s.joints || []).length), 0);
    const animations = (json.animations || []).map((a, i) => a.name || ('clip_' + i));
    const hasTexKind = k => images.some(im => String(im.mimeType || '').includes(k) || String(im.name || '').toLowerCase().includes(k));
    return { ok: true, format: 'GLB', tris: Math.round(tris), dimensions: dim,
      materials: materials.length, textures: textures.length, images: images.length, pbr,
      hasBaseColor: pbr > 0 || hasTexKind('color'), hasNormal: materials.some(m => m.normalTexture) || hasTexKind('normal'),
      hasRoughness: materials.some(m => m.pbrMetallicRoughness?.metallicRoughnessTexture) || hasTexKind('rough'),
      bones, animations, nodes: (json.nodes || []).length,
      warning: bones === 0 ? 'Malha estática — usará animação procedural automática.' : '' };
  } catch (e) {
    return { ok: false, format: 'GLB', error: e.message };
  }
}

export function scaleCorrection(dim) {
  const h = Math.max(dim[1] || 0, 0.001);
  const target = 1.75;
  return +(target / h).toFixed(4);
}
