import { createServer } from 'node:http';
import { readFileSync, readdirSync } from 'node:fs';
import { extname } from 'node:path';

import { roomApi } from './api.ts';

const mime: Record<string, string> = {
    '.html': 'text/html; charset=utf-8', '.js': 'text/javascript',
    '.css': 'text/css', '.svg': 'image/svg+xml',
};

// Serve only build artifacts. Never translate request paths into filesystem paths.
const files = new Map<string, Buffer>();
for (const path of readdirSync('dist', { recursive: true, withFileTypes: true })) {
    if (!path.isFile()) continue;
    const file = path.parentPath + '/' + path.name;
    files.set(file.slice('dist'.length), readFileSync(file));
}

const rooms = roomApi();
const port = Number(process.env.PORT ?? 8080);
createServer((request, response) => {
    void rooms(request, response, () => {
        const path = request.url?.split('?')[0] || '/';
        const asset = files.has(path) ? path : '/index.html';
        response.setHeader('Content-Type', mime[extname(asset)] ?? 'application/octet-stream');
        response.setHeader('Cache-Control', 'no-cache');
        response.end(files.get(asset));
    });
}).listen(port, () => console.log('Benias listening on port', port));
