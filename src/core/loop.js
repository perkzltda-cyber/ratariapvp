// v7.0.0 — loop com acumulador de passo fixo.
export function fixedStep(acc, dt, step, fn, maxSteps = 5) {
  let a = acc + Math.min(dt, .25), n = 0;
  while (a >= step && n < maxSteps) { fn(step); a -= step; n++; }
  return a;
}
