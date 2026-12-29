// Servidor local SÓ para desenvolvimento: `npm run dev` → http://localhost:3000
// Na Vercel o site é publicado como estático (pasta public/), este arquivo não é usado lá.
// Não usa nenhuma dependência — só o Node.

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const ROOT = path.join(__dirname, 'public');

const TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.woff2': 'font/woff2',
    '.gif': 'image/gif',
    '.mp4': 'video/mp4',
    '.ico': 'image/x-icon'
};

http.createServer((req, res) => {
    let urlPath;
    try {
        urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    } catch {
        res.writeHead(400).end('Bad request');
        return;
    }
    if (urlPath.endsWith('/')) urlPath += 'index.html';

    const filePath = path.join(ROOT, urlPath);
    if (!filePath.startsWith(ROOT)) {
        res.writeHead(403).end('Forbidden');
        return;
    }

    fs.stat(filePath, (err, stat) => {
        if (err || !stat.isFile()) {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('404 - não encontrado');
            return;
        }

        const type = TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
        const range = req.headers.range;

        // Suporte a Range: necessário para o vídeo poder avançar/voltar
        if (range) {
            const [startStr, endStr] = range.replace(/bytes=/, '').split('-');
            const start = parseInt(startStr, 10) || 0;
            const end = endStr ? Math.min(parseInt(endStr, 10), stat.size - 1) : stat.size - 1;
            if (start >= stat.size || start > end) {
                res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` }).end();
                return;
            }
            res.writeHead(206, {
                'Content-Type': type,
                'Content-Range': `bytes ${start}-${end}/${stat.size}`,
                'Accept-Ranges': 'bytes',
                'Content-Length': end - start + 1
            });
            fs.createReadStream(filePath, { start, end }).pipe(res);
        } else {
            res.writeHead(200, { 'Content-Type': type, 'Content-Length': stat.size, 'Accept-Ranges': 'bytes' });
            fs.createReadStream(filePath).pipe(res);
        }
    });
}).listen(PORT, () => {
    console.log(`Portfolio rodando em http://localhost:${PORT}`);
});
