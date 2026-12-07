// FAQ Maker server: serves index.html and talks to the Anthropic API.
// The API key stays here on the server, never in the browser.
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.ANTHROPIC_API_KEY;
const MODEL = process.env.MODEL || 'claude-sonnet-5-5';

if (!API_KEY) {
  console.error('Missing ANTHROPIC_API_KEY. Set it first, then run again.');
  process.exit(1);
}

function send(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(obj));
}

async function makeFaq(topic) {
  const prompt =
    'Write a helpful FAQ about this topic: "' + topic.replace(/"/g, '') + '"\n\n' +
    'Return ONLY a JSON array of exactly 6 objects, each {"q": string, "a": string}, with no markdown and no text outside the JSON. ' +
    'Questions are what a curious beginner would really ask, ordered from most basic to more specific. ' +
    'Each answer is plain text, 2 to 3 sentences, accurate and clear. ' +
    'If the topic is not something an FAQ can cover, return an empty array [].';

  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 1500,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (r.status === 401) throw { status: 500, code: 'bad_key' };
  if (r.status === 429) throw { status: 429, code: 'rate_limited' };
  if (!r.ok) throw { status: 502, code: 'upstream_error' };

  const data = await r.json();
  const text = (data.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
  const start = text.indexOf('[');
  const end = text.lastIndexOf(']');
  if (start === -1 || end === -1) throw { status: 502, code: 'bad_format' };
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    throw { status: 502, code: 'bad_format' };
  }
}

const server = http.createServer((req, res) => {
  if (req.method === 'GET' && (req.url === '/' || req.url === '/index.html')) {
    fs.readFile(path.join(__dirname, 'index.html'), (err, html) => {
      if (err) return send(res, 500, { error: 'missing_index' });
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(html);
    });
    return;
  }

  if (req.method === 'POST' && req.url === '/api/faq') {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 10000) req.destroy();
    });
    req.on('end', async () => {
      try {
        const topic = String(JSON.parse(body).topic || '').trim().slice(0, 120);
        if (!topic) return send(res, 400, { error: 'empty_topic' });
        const items = await makeFaq(topic);
        send(res, 200, { items });
      } catch (e) {
        send(res, e.status || 500, { error: e.code || 'server_error' });
      }
    });
    return;
  }

  send(res, 404, { error: 'not_found' });
});

server.listen(PORT, () => console.log('FAQ Maker running at http://localhost:' + PORT));
