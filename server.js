const http = require('http');
const fs = require('fs');
const path = require('path');

const dir = __dirname;
const wordsFile = path.join(dir, 'words.json');
const port = 3000;

http.createServer((req, res) => {
  if (req.url === '/api/words' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    return res.end(fs.readFileSync(wordsFile, 'utf8'));
  }

  if (req.url === '/api/words' && req.method === 'PUT') {
    let body = '';
    req.on('data', chunk => (body += chunk));
    req.on('end', () => {
      try {
        const words = JSON.parse(body);
        if (!Array.isArray(words)) throw new Error('Se esperaba un arreglo');
        fs.writeFileSync(wordsFile, JSON.stringify(words, null, 2) + '\n', 'utf8');
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end('{"ok":true}');
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, error: e.message }));
      }
    });
    return;
  }

  if (req.url === '/' || req.url === '/index.html') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(fs.readFileSync(path.join(dir, 'index.html'), 'utf8'));
  }

  res.writeHead(404);
  res.end('No encontrado');
}).listen(port, () => {
  console.log(`Abre http://localhost:${port} en el navegador`);
});
