// v6.3.0 — validador assíncrono do catálogo (GLB/GLTF) antes de exibir na UI.
const cache = new Map();

function parseGLB(buf) {
  const dv = new DataView(buf);
  if (buf.byteLength < 20 || dv.getUint32(0, true) !== 0x46546c67) throw new Error('GLB inválido');
  const total = dv.getUint32(8, true);
  if (total > buf.byteLength) throw new Error('GLB truncado');
  const jsonLen = dv.getUint32(12, true);
  const json = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, jsonLen)));
  const meshes = (json.meshes || []).filter(m => (m.primitives || []).length).length;
  let tris = 0;
  for (const m of json.meshes || []) for (const p of m.primitives || []) {
    const acc = p.indices !== undefined ? json.accessors[p.indices] : (p.attributes && json.accessors[p.attributes.POSITION]);
    if (acc && Number.isFinite(acc.count)) tris += Math.floor(acc.count / 3);
  }
  const skins = (json.skins || []).length;
  const bones = skins ? (json.skins[0].joints || []).length : 0;
  const animations = (json.animations || []).length;
  const materials = (json.materials || []).length;
  if (!meshes) throw new Error('sem malha válida');
  return { ok: true, format: 'GLB', meshes, skins, bones, animations, materials, tris, bytes: buf.byteLength,
    handR: /hand.?r|righthand/i.test((json.nodes || []).map(n => n.name || '').join(' ')) || bones > 0 };
}

export async function validateAsset(url) {
  if (!url) return { ok: true, format: 'native' };
  if (cache.has(url)) return cache.get(url);
  const p = (async () => {
    try {
      const r = await fetch(url, { cache: 'force-cache' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return parseGLB(await r.arrayBuffer());
    } catch (e) {
      return { ok: false, format: 'unknown', reason: e.message || String(e) };
    }
  })();
  cache.set(url, p);
  return p;
}

export async function filterCatalog(items, resolveUrl) {
  const out = [];
  const queue = [...items];
  const workers = Array.from({ length: 4 }, async () => {
    while (queue.length) {
      const item = queue.shift();
      const url = resolveUrl ? resolveUrl(item) : (item.url || item.glbUrl || null);
      const res = await validateAsset(url);
      if (res.ok) out.push({ ...item, __validation: res });
    }
  });
  await Promise.all(workers);
  return out;
}
