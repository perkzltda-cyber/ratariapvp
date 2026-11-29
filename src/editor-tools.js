// v4.0.0 — ferramentas de estúdio: TransformControls oficial + raycast BVH.
export async function setupEditorTools(THREE, renderer, scene, camera, domElement, hooks = {}) {
  const api = { bvh: null, controls: null, proxy: null, mode: 'translate', snap: false, hooks };

  // three-mesh-bvh: acelera raycast em malhas densas (GLB/OBJ e mapa).
  try {
    const bvh = await import('three-mesh-bvh');
    THREE.BufferGeometry.prototype.computeBoundsTree = bvh.computeBoundsTree;
    THREE.BufferGeometry.prototype.disposeBoundsTree = bvh.disposeBoundsTree;
    THREE.Mesh.prototype.raycast = bvh.acceleratedRaycast;
    api.bvh = bvh;
  } catch (e) {
    console.warn('three-mesh-bvh indisponível; raycast padrão ativo', e);
  }

  // Gizmo oficial do Three.js. Um proxy simples representa o objeto instanciado.
  try {
    const { TransformControls } = await import('three/addons/controls/TransformControls.js');
    const controls = new TransformControls(camera, domElement);
    controls.setMode('translate');
    controls.enabled = false;
    scene.add(controls);
    api.controls = controls;

    const geo = new THREE.BoxGeometry(1, 1, 1);
    geo.translate(0, .5, 0);
    const proxy = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
      color: 0x79dcff, wireframe: true, transparent: true, opacity: .45, depthTest: false
    }));
    proxy.visible = false;
    proxy.renderOrder = 999;
    scene.add(proxy);
    api.proxy = proxy;

    controls.addEventListener('dragging-changed', ev => {
      if (hooks.onDrag) hooks.onDrag(!!ev.value);
      if (!ev.value) {
        try { if (hooks.onDragEnd) hooks.onDragEnd(api.read()); } catch (e) {}
      }
    });
  } catch (e) {
    console.warn('TransformControls indisponível', e);
  }

  api.computeBVH = root => {
    if (!api.bvh || !root || !root.traverse) return 0;
    let n = 0;
    root.traverse(o => {
      const g = o.geometry;
      if (!g || !g.attributes || !g.attributes.position || g.boundsTree) return;
      const count = g.index ? g.index.count : g.attributes.position.count;
      if (count < 900) return;
      try { g.computeBoundsTree(); n++; } catch (e) {}
    });
    return n;
  };
  api.attach = obj => {
    if (!api.controls || !api.proxy || !obj) return false;
    const p = api.proxy;
    p.position.set(obj.x || 0, obj.z || 0, obj.y || 0);
    p.rotation.set(obj.rotX || 0, -(obj.yaw || 0), obj.rotZ || 0);
    const s = obj.scale || 1;
    p.scale.set(s, s, s);
    p.visible = true;
    api.controls.attach(p);
    api.controls.enabled = true;
    return true;
  };
  api.detach = () => {
    if (!api.controls) return;
    try { api.controls.detach(); } catch (e) {}
    api.controls.enabled = false;
    if (api.proxy) api.proxy.visible = false;
  };
  api.setMode = m => {
    api.mode = ['translate', 'rotate', 'scale'].includes(m) ? m : 'translate';
    if (api.controls) api.controls.setMode(api.mode);
    return api.mode;
  };
  api.setSnap = on => {
    on = !!on;
    if (api.snap === on) return;
    api.snap = on;
    if (!api.controls) return;
    api.controls.translationSnap = on ? .5 : null;
    api.controls.rotationSnap = on ? Math.PI / 12 : null; // 15°
    api.controls.scaleSnap = on ? .1 : null;
  };
  api.read = () => {
    const p = api.proxy;
    if (!p) return null;
    const s = (p.scale.x + p.scale.y + p.scale.z) / 3;
    return {
      x: +p.position.x.toFixed(2), y: +p.position.z.toFixed(2), z: +p.position.y.toFixed(2),
      yaw: +(-p.rotation.y).toFixed(4), rotX: +p.rotation.x.toFixed(4), rotZ: +p.rotation.z.toFixed(4),
      scale: +Math.max(.2, Math.min(5, s)).toFixed(3)
    };
  };
  api.raycast = (origin, dir, targets, maxDist = 100) => {
    const ray = new THREE.Raycaster(origin, dir, 0, maxDist);
    ray.firstHitOnly = true;
    const hits = ray.intersectObjects(targets || [scene], true);
    return hits.length ? hits[0] : null;
  };
  // No r160 o TransformControls é um Object3D: o gizmo é atualizado pelo próprio
  // grafo da cena durante o render. Chamadas a update() não existem nesta versão.
  api.update = () => {};
  api.dispose = () => {
    if (api.controls) { try { api.controls.dispose(); } catch (e) {} }
  };
  return api;
}
