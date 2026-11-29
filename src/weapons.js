// v4.3.0 — alinhamento inteligente de armas importadas (GLB eixo X/Z -> -Z da câmera).
export function autoAlignWeapon(object, THREElib) {
  const T = THREElib;
  if (!object || !T) return null;
  const box = new T.Box3().setFromObject(object);
  const size = box.getSize(new T.Vector3());
  const center = box.getCenter(new T.Vector3());
  const axis = size.x >= size.y && size.x >= size.z ? 'x' : (size.y >= size.z ? 'y' : 'z');
  const length = Math.max(size.x, size.y, size.z) || 1;
  const scale = 0.55 / length;
  object.scale.setScalar(scale);
  object.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
  const rotY = axis === 'x' ? Math.PI / 2 : (axis === 'z' ? 0 : Math.PI / 2);
  object.rotation.set(0, rotY, 0);
  box.setFromObject(object);
  return { pos: [0.22, -0.20, -0.42], rot: [0, rotY, 0], scale,
    adsPos: [0, -0.14, -0.32], muzzle: [0, 0, +box.min.z.toFixed(3)] };
}

// v4.0.0 — balística visual: refina o ponto do traçante com raycast BVH.
export function bvhDistance(gizmo, THREE, origin, dir, targets, maxDist) {
  if (!gizmo || !gizmo.raycast || !THREE) return maxDist;
  try {
    const o = new THREE.Vector3(origin[0], origin[1], origin[2]);
    const d = new THREE.Vector3(dir[0], dir[1], dir[2]);
    const hit = gizmo.raycast(o, d, targets, maxDist);
    return hit ? Math.min(maxDist, hit.distance) : maxDist;
  } catch (e) {
    return maxDist;
  }
}
