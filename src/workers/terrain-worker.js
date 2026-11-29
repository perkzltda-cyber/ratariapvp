// v7.0.0 — pré-cálculo do relevo fBm fora da thread principal.
self.onmessage = function (e) {
  const step = e.data && e.data.step ? e.data.step : 2;
  const size = 144;
  try {
    importScripts('/fps/shared.js');
    const heights = new Float32Array((size / step + 1) * (size / step + 1));
    let i = 0;
    for (let z = 0; z <= size; z += step)
      for (let x = 0; x <= size; x += step)
        heights[i++] = self.Shared ? self.Shared.terrainHeight(x, z) : 0;
    self.postMessage({ heights, step, size });
  } catch (err) {
    self.postMessage({ heights: null, error: String(err && err.message || err) });
  }
};
