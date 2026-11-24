// fix65: máy chủ trang thử — khung chat nổi có sẵn, khung chat bật đột xuất, trang tin nhắn, trang nhắn tin cho khách
'use strict';
const http = require('http');
const chat = (id, name) => `<div id="${id}" style="position:fixed;right:${id === 'c2' ? 360 : 10}px;bottom:0;width:328px;height:455px;background:#334;color:#fff;z-index:40">
  <div><span role="button" aria-label="Cài đặt đoạn chat">⚙</span> <span role="button" aria-label="Thu nhỏ đoạn chat">_</span> <span role="button" aria-label="Đóng đoạn chat" onclick="this.closest('[id]').remove()">x</span></div><div>${name}: 2 con</div></div>`;
const page = (title, body) => `<!doctype html><meta charset="utf-8"><title>${title}</title><body style="margin:0;font:15px Arial">
<div id="bar" style="position:fixed;left:0;top:0;width:100%;height:50px;background:#eef;z-index:30"><span aria-label="Thu nhỏ đoạn chat">thanh trên cùng rộng (không được ẩn)</span></div>
<div style="padding:80px 300px;height:2000px">${title}</div>${body}</body>`;
http.createServer((q, s) => {
  s.setHeader('Content-Type', 'text/html; charset=utf-8');
  if (q.url.startsWith('/post')) return s.end(page('post', chat('c1', 'Vũ Quang Cường') + `<script>setTimeout(() => document.body.insertAdjacentHTML('beforeend', ${JSON.stringify(chat('c2', 'Người nhắn mới'))}), 2500)</script>`));
  if (q.url.startsWith('/messages/')) return s.end(page('messages', chat('c1', 'Khách')));
  if (q.url.startsWith('/profile')) return s.end(page('profile', chat('c1', 'Chat cũ')));
  s.end('ok');
}).listen(+process.argv[2], '127.0.0.1');
