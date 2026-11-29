// Compatibilidade: fps.rataria.world (porta 8765) redireciona para o jogo real.
const http = require('http');

http.createServer((req, res) => {
  const raw = req.url || '/';
  const q = raw.includes('?') ? '?' + raw.slice(raw.indexOf('?') + 1) : '';
  let p = raw.split('?')[0];
  if (p === '/' || p === '/fps') p = '/fps/';
  else if (!p.startsWith('/fps/')) p = '/fps' + p;
  res.writeHead(302, {
    Location: 'https://rataria.world' + p + q,
    'Cache-Control': 'no-store'
  });
  res.end('Redirecionando para https://rataria.world/fps/');
}).listen(8765, '0.0.0.0', () => console.log('fps redirect 8765 -> rataria.world/fps'));
