# Trợ Lý Tìm Khách — mã nguồn

Bản hiện tại: **5.90 fix188**

- `src/` — mã nguồn ứng dụng (C# .NET Framework + `app.html` giao diện).
- `tools/` — script vá theo từng bản (`patchN.js`), kiểm tra (`check76ids.js`, `chkpagejs.js`) và build (`build.ps1`).

## Build

```powershell
node tools/check76ids.js src/app.html
node tools/chkpagejs.js src/app.html
powershell -File tools/build.ps1 -src src -out out/TroLyTimKhach.exe
```

Không có `data.json`, log hay hồ sơ Chrome trong repo này (dữ liệu nằm ở `%APPDATA%\TroLyTimKhach`).

## Máy chủ đồng bộ + dashboard (`cloud/`)

Cloudflare Worker `milkyway-sync` ở https://facebookmilkyway.phamtruong.pro.vn — đăng nhập Google, D1 (dữ liệu từng mục), KV (ảnh/video), Durable Object `Hub` (kết nối trực tiếp tool ↔ dashboard).

```powershell
cd cloud
npx wrangler deploy
npx wrangler d1 execute milkyway-sync --remote --file schema.sql
```

## cloud-khach
Máy chủ bản quyền (Worker timkhach-khach, D1 timkhach-khach) ở timkhach.phamtruong.pro.vn: khách đăng nhập Google trong tool, chủ tool duyệt. Deploy: `npx wrangler deploy -c cloud-khach/wrangler.jsonc`; secret OWNER_EMAIL.
