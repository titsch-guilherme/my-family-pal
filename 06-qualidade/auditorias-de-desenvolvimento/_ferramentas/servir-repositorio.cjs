// Servidor de arquivos do repositório, para abrir os protótipos por http. Por `file://` o protótipo não consegue reler a
// própria página, e uma lista dentro de tabela (`<sc-for>` em `<tbody>`) sai com uma linha vazia.
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const raiz = path.resolve(__dirname, '../../..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.cjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };

/** Resolve com o servidor já no ar, numa porta livre. */
module.exports = function servir() {
  return new Promise((ok) => {
    const srv = http.createServer((req, res) => {
      const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      const arq = path.join(raiz, rel);
      if (!arq.startsWith(raiz) || !fs.existsSync(arq) || fs.statSync(arq).isDirectory()) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'content-type': MIME[path.extname(arq)] || 'application/octet-stream' });
      fs.createReadStream(arq).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => ok(srv));
  });
};
