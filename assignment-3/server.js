const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || 'localhost';
const ABOUT_FILE = path.join(__dirname, 'public', 'about.html');

function applyCommonHeaders(res, responseType) {
  res.setHeader('X-Powered-By', 'Node.js-HTTP');
  res.setHeader('X-Server-Name', 'StaticHeaderServer/1.0');
  res.setHeader('X-Response-Type', responseType);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Request-Id', crypto.randomUUID());
}

function logRequest(req, pathname, statusCode) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${pathname} -> ${statusCode}`);
}

const server = http.createServer((req, res) => {
  const baseUrl = `http://${req.headers.host || `${HOST}:${PORT}`}`;
  let parsedUrl;
  try {
    parsedUrl = new URL(req.url || '/', baseUrl);
  } catch {
    applyCommonHeaders(res, 'JSON');
    res.writeHead(400, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    res.end(JSON.stringify({ error: 'Bad Request', message: 'Malformed request URL.' }, null, 2));
    return;
  }

  const { pathname, searchParams } = parsedUrl;
  const method = req.method || 'GET';

  // Route 1: GET / -> Plain text greeting with 200 status code
  if (method === 'GET' && pathname === '/') {
    const body = [
      'Welcome to the Node.js Static File & Custom Header Server!',
      '',
      'Available routes:',
      '  GET  /       -> Plain text greeting (200 OK)',
      '  GET  /about  -> Static HTML page with custom headers (200 OK)',
      '  GET  /info   -> Server & request metadata in JSON (200 OK)',
      '  ANY  /*      -> 404 Not Found error message',
    ].join('\n');

    applyCommonHeaders(res, 'PlainText');
    res.writeHead(200, {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=60',
      'X-Custom-Header': 'Assignment-03-Greeting',
    });
    res.end(body);
    logRequest(req, pathname, 200);
    return;
  }

  // Route 2: GET /about -> Static HTML page with custom headers
  if (method === 'GET' && pathname === '/about') {
    fs.readFile(ABOUT_FILE, 'utf8', (err, htmlContent) => {
      if (err) {
        applyCommonHeaders(res, 'JSON');
        res.writeHead(500, {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store',
        });
        res.end(
          JSON.stringify(
            {
              status: 500,
              error: 'Internal Server Error',
              message: 'Failed to load static about.html file.',
            },
            null,
            2
          )
        );
        logRequest(req, pathname, 500);
        return;
      }

      applyCommonHeaders(res, 'HTML');
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=300',
        'X-Custom-Header': 'Assignment-03-About-Page',
      });
      res.end(htmlContent);
      logRequest(req, pathname, 200);
    });
    return;
  }

  // Route 3: GET /info -> Server & request metadata in JSON
  if (method === 'GET' && pathname === '/info') {
    const query = Object.fromEntries(searchParams.entries());
    const memory = process.memoryUsage();
    const metadata = {
      status: 200,
      message: 'Server and request metadata',
      timestamp: new Date().toISOString(),
      server: {
        name: 'StaticHeaderServer',
        version: '1.0.0',
        port: PORT,
        nodeVersion: process.version,
        platform: process.platform,
        architecture: process.arch,
        hostname: os.hostname(),
        uptimeSeconds: Math.round(process.uptime() * 100) / 100,
        memoryMB: {
          rss: Math.round((memory.rss / 1024 / 1024) * 100) / 100,
          heapUsed: Math.round((memory.heapUsed / 1024 / 1024) * 100) / 100,
          heapTotal: Math.round((memory.heapTotal / 1024 / 1024) * 100) / 100,
        },
      },
      request: {
        method,
        url: req.url,
        pathname,
        query,
        httpVersion: req.httpVersion,
        headers: req.headers,
      },
    };

    applyCommonHeaders(res, 'JSON');
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Custom-Header': 'Assignment-03-Metadata',
    });
    res.end(JSON.stringify(metadata, null, 2));
    logRequest(req, pathname, 200);
    return;
  }

  // Route 4: ANY /* -> 404 Not Found with error message
  const errorPayload = {
    status: 404,
    error: 'Not Found',
    message: `Cannot ${method} ${pathname} — the requested route does not exist.`,
    availableRoutes: ['GET /', 'GET /about', 'GET /info'],
    timestamp: new Date().toISOString(),
  };

  applyCommonHeaders(res, 'JSON');
  res.writeHead(404, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Error-Reason': 'Route Not Found',
  });
  res.end(JSON.stringify(errorPayload, null, 2));
  logRequest(req, pathname, 404);
});

server.listen(PORT, () => {
  console.log(`Static File & Custom Header Server running at http://${HOST}:${PORT} (port ${PORT})`);
});
