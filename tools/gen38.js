// Lấy các đoạn JS kiểm tra bình luận từ app.html (src37 / src38) -> tạo tệp t38-<tên>.js để chạy trên mẫu trang thật trong trình duyệt
'use strict';
const fs = require('fs'), path = require('path');
const [src, outDir, tag] = process.argv.slice(2);
const html = fs.readFileSync(path.join(src, 'app.html'), 'utf8'), lines = html.split('\n');
const grab = name => { const i = lines.findIndex(l => l.startsWith('const ' + name + ' =')); let j = i + 1; while (j < lines.length && !/^(const|let|function|async function|\/\/)\s/.test(lines[j])) j++; return lines.slice(i, j).join('\n'); };
const code = ['PAGE_NORM', 'PICK_ROOT', 'VERIFY_JS', 'OWN_CMT_JS563'].map(grab).join('\n');
const fn = new Function(code + '\nreturn { VERIFY_JS, OWN_CMT_JS563 };')();
// câu ưu đãi đã gửi trên bài của Mỹ Hạnh (12:23) + SĐT hồ sơ
const reply = '🎁 MIỄN PHÍ 1 NĂM toàn bộ Hosting, VPS, Domain, Cloud Server, máy chủ vật lý và lưu trữ S3 để bạn trải nghiệm dịch vụ. Bạn cần thì liên hệ với mình nhé: 0935 480 817';
const out = `window.T38 = {
  verify: (() => { try { return ${fn.VERIFY_JS(reply)}; } catch (e) { return 'LỖI: ' + e.message; } })(),
  own: (() => { try { return ${fn.OWN_CMT_JS563('0935480817', reply.slice(0, 60), 'cần vps singapore')}; } catch (e) { return 'LỖI: ' + e.message; } })(),
  ownOther: (() => { try { return ${fn.OWN_CMT_JS563('0912345678', 'một câu hoàn toàn khác không có trên bài này đâu nhé anh chị ơi', '')}; } catch (e) { return 'LỖI: ' + e.message; } })()
};`;
fs.writeFileSync(path.join(outDir, 't38-' + tag + '.js'), out);
console.log('ok ' + tag);
