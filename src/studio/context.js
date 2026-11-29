// v7.1.0 — contexto injetado pelo orquestrador (evita globais e acoplamento).
let ctx = null;
export function setStudioContext(value) { ctx = value; }
export function getStudioContext() { return ctx; }
