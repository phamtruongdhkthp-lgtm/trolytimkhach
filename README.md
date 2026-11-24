# Trợ Lý Tìm Khách — mã nguồn

Bản hiện tại: **5.90 fix158**

- `src/` — mã nguồn ứng dụng (C# .NET Framework + `app.html` giao diện).
- `tools/` — script vá theo từng bản (`patchN.js`), kiểm tra (`check76ids.js`, `chkpagejs.js`) và build (`build.ps1`).

## Build

```powershell
node tools/check76ids.js src/app.html
node tools/chkpagejs.js src/app.html
powershell -File tools/build.ps1 -src src -out out/TroLyTimKhach.exe
```

Không có `data.json`, log hay hồ sơ Chrome trong repo này (dữ liệu nằm ở `%APPDATA%\TroLyTimKhach`).
