// v4.0.0 — fachada do estúdio: gizmo oficial + perfis de mecânica.
export { setupEditorTools } from './editor-tools.js';

export function rampMechanic(minY = 0, maxY = 2) {
  return { kind: 'ramp', type: 'ramp', solid: false, blocksBullets: true,
    surface: 'metal', minY, maxY };
}

export function stepMechanic(height = 0.55) {
  return { kind: 'step', type: 'step', solid: true, blocksBullets: true,
    surface: 'stone', stepHeight: height };
}
