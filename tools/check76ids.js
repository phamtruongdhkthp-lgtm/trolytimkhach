const s = require('fs').readFileSync(process.argv[2], 'utf8');
let n = 0, bad = 0;
s.replace(/<script>([\s\S]*?)<\/script>/g, (m, c) => { n++; try { new Function(c); } catch (e) { bad++; console.log(e.message); } });
console.log('scripts', n, 'bad', bad);
for (const id of ['btnCdpStart', 'btnShot', 'btnScanAll', 'btnScanStop', 'autoComment', 'autoDM', 'autoDaily', 'autoInfo', 'cmt39', 'scanDays', 'scanSchedTime', 'scanOnceDay28', 'scanOnceAcc28', 'schedAccLbl59', 'schedAccWrap59', 'schedAccs59', 'scanSchedOn', 'scanSchedInfo', 'scanProfRow', 'wsBar529', 'ws76Accs', 'ws76Log']) {
  const c = s.split('id="' + id + '"').length - 1; if (c !== 1) console.log('ID', id, c);
}
// cân thẻ div trong section tab-nhom
const i = s.indexOf('<section class="tab" id="tab-nhom">'), j = s.indexOf('</section>', i), sec = s.slice(i, j);
console.log('div open', (sec.match(/<div\b/g) || []).length, 'close', (sec.match(/<\/div>/g) || []).length);
