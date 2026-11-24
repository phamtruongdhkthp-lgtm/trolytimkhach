const f = process.argv[2];
require('http').createServer((q, r) => { r.setHeader('content-type', 'text/html; charset=utf-8'); r.end(require('fs').readFileSync(f)); }).listen(47953, '127.0.0.1');
setTimeout(() => process.exit(), 600000);
