// v7.1.0 — leitura tipada de campos do Estúdio.
export function readField(input, type) {
  if (!input) return undefined;
  if (type === 'bool') return !!input.checked;
  if (type === 'degrees') return (Number(input.value) || 0) * Math.PI / 180;
  if (type === 'number') return Number(input.value) || 0;
  return input.value;
}
