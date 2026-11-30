const http = require('http');
const fs = require('fs');
const path = require('path');

const dir = __dirname;
const port = 3000;

function loadEnv() {
  const file = path.join(dir, '.env');
  const env = {};
  if (!fs.existsSync(file)) return env;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
    if (match) env[match[1]] = match[2];
  }
  return env;
}

const env = loadEnv();
const tursoUrl = env.TURSO_URL;
const tursoToken = env.TURSO_TOKEN;

if (!tursoUrl || !tursoToken) {
  console.error('Falta TURSO_URL o TURSO_TOKEN en el archivo .env');
  process.exit(1);
}

function arg(value) {
  if (value === null || value === undefined) return { type: 'null' };
  return { type: 'text', value: String(value) };
}

async function pipeline(requests) {
  const res = await fetch(`${tursoUrl}/v2/pipeline`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${tursoToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ requests: [...requests, { type: 'close' }] })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(JSON.stringify(data));
  const failed = data.results.find(r => r.type === 'error');
  if (failed) throw new Error(failed.error.message);
  return data.results;
}

function exec(sql, args) {
  const stmt = { sql };
  if (args) stmt.args = args;
  return { type: 'execute', stmt };
}

async function getWords() {
  const results = await pipeline([
    exec('SELECT word, pron, respelling, custom FROM words ORDER BY position')
  ]);
  return results[0].response.result.rows.map(row => ({
    word: row[0].value,
    pron: row[1].value ?? '',
    respelling: row[2].value ?? '',
    custom: row[3].value ?? ''
  }));
}

async function saveWords(words) {
  const requests = [exec('BEGIN'), exec('DELETE FROM words')];
  words.forEach((w, i) => {
    requests.push(exec(
      'INSERT INTO words (position, word, pron, respelling, custom) VALUES (?, ?, ?, ?, ?)',
      [{ type: 'integer', value: String(i + 1) }, arg(w.word), arg(w.pron), arg(w.respelling), arg(w.custom)]
    ));
  });
  requests.push(exec('COMMIT'));
  await pipeline(requests);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => (body += chunk));
    req.on('end', () => resolve(body));
    req.on('error', reject);
  });
}

http.createServer(async (req, res) => {
  try {
    if (req.url === '/api/words' && req.method === 'GET') {
      const words = await getWords();
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      return res.end(JSON.stringify(words));
    }

    if (req.url === '/api/words' && req.method === 'PUT') {
      const words = JSON.parse(await readBody(req));
      if (!Array.isArray(words)) throw new Error('Se esperaba un arreglo');
      await saveWords(words);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end('{"ok":true}');
    }

    if (req.url === '/' || req.url === '/index.html') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(fs.readFileSync(path.join(dir, 'index.html'), 'utf8'));
    }

    res.writeHead(404);
    res.end('No encontrado');
  } catch (e) {
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: false, error: e.message }));
  }
}).listen(port, () => {
  console.log(`Abre http://localhost:${port} en el navegador`);
});
