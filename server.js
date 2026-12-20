import http from 'node:http';
const ALLOWED = new Set(['cdn.santiauth.com', 'api.santiauth.com', 'raw.githubusercontent.com']);

http.createServer(async (req, res) => {
  try {
    const raw = req.url.slice(1).replace(/^(https?):\/+/, '$1://');
    const target = new URL(raw);
    if (!ALLOWED.has(target.hostname)) return res.writeHead(403).end();
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const hasBody = !['GET', 'HEAD'].includes(req.method);
    const r = await fetch(target, {
      method: req.method,
      headers: { 'content-type': req.headers['content-type'] || 'application/json' },
      body: hasBody ? Buffer.concat(chunks) : undefined,
    });
    res.writeHead(r.status, { 'content-type': r.headers.get('content-type') || 'text/plain' });
    res.end(Buffer.from(await r.arrayBuffer()));
  } catch (e) {
    res.writeHead(502).end(String(e));
  }
}).listen(process.env.PORT || 8080);
