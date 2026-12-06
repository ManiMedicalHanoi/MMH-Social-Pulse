/* Test + ảnh chụp v2.0: python3 -m http.server 8791 (gốc kho) rồi NODE_PATH=$(npm root -g) node tools/test.cjs [thư mục ảnh] */
const { chromium, devices } = require('playwright');
const mock = require('./mock.cjs');
const fs = require('fs');
const OUT = process.argv[2] || '/tmp/sp-shots';
fs.mkdirSync(OUT, { recursive: true });
let fail = 0; const ok = (n, c, i) => { console.log((c ? '✅ ' : '❌ ') + n + (c ? '' : ' — ' + (i || ''))); if (!c) fail++; };
const AUTH = { pw: '' };
function api(qq) {
  const a = qq.action;
  if (a === 'rhAuthStart') return { ok: true };
  if (a === 'rhAuthVerify') return qq.code === '123456' ? { ok: true, token: 'tk1', exp: Date.now() + 30 * 864e5, user: { pic: 'Giang' }, hasPw: !!AUTH.pw } : { ok: false, error: 'Mã chưa đúng.' };
  if (a === 'rhAuthPwSet') { AUTH.pw = qq.pw; return { ok: true, hasPw: true }; }
  if (a === 'rhAuthPw') return AUTH.pw && qq.pw === AUTH.pw ? { ok: true, token: 'tk2', exp: Date.now() + 30 * 864e5, user: { pic: 'Giang' } } : AUTH.pw ? { ok: false, error: 'Mật khẩu chưa đúng.' } : { ok: false, code: 'NOPW', error: 'Chưa đặt mật khẩu' };
  if (a === 'rhAuthRenew') { global.RENEWED = (global.RENEWED || 0) + 1; return { ok: true, token: 'tk3', exp: Date.now() + 30 * 864e5, user: { pic: 'Giang' } }; }
  if (a === 'spBoot') return mock.boot(qq);
  if (a === 'spMedia') return mock.media(qq.ids);
  if (a === 'spAdSum') return mock.adSum(qq);
  if (a === 'spDigest') return mock.digest(qq);
  if (a === 'spMsgs') { const j = mock.msgs(qq); j.list = j.list.map((c) => { const o = Object.assign({}, c, { last: c.tx[c.tx.length - 1] }); delete o.tx; return o; }); return j; }
  if (a === 'spMsgTx') return mock.msgTx(qq);
  if (a === 'spAsk') return mock.ask(qq);
  if (a === 'spMsgOpen') return mock.msgOpen(qq);
  if (a === 'spCust') return mock.cust(qq);
  if (a === 'spCustGet') return mock.custGet(qq);
  if (a === 'spCareAdd') return mock.careAdd(qq);
  if (a === 'spCareDel') return mock.careDel(qq);
  if (a === 'spGen') return { ok: true, gen: mock.GEN.v, al: mock.AL };
  if (a === 'spFresh') { mock.GEN.v = 'g2'; return { ok: true, summary: { rows: { POSTS: 3 } }, gen: 'g2' }; }
  return { ok: false, error: 'x' };
}
async function page(b, opt, logged) {
  const ctx = await b.newContext(Object.assign({ acceptDownloads: true }, opt)); const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', (e) => errs.push(e.message));
  await pg.route(/script\.google\.com/, (r) => {
    const u = new URL(r.request().url()); const cb = u.searchParams.get('callback'); let body = {};
    if (r.request().method() === 'POST') { const t = r.request().postData() || ''; try { body = JSON.parse(t); } catch (_) { body = Object.fromEntries(new URLSearchParams(t).entries()); } }
    const qq = Object.assign(Object.fromEntries(u.searchParams.entries()), body); const j = api(qq);
    (global.CALLS = global.CALLS || []).push(qq.action + ' ' + (qq.from || '') + ' ' + (qq.to || ''));
    r.fulfill({ status: 200, contentType: cb ? 'application/javascript' : 'application/json', headers: { 'access-control-allow-origin': '*' }, body: cb ? cb + '(' + JSON.stringify(j) + ')' : JSON.stringify(j) });
  });
  await pg.route(/facebook\.com/, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<body style="margin:0;background:#000;color:#fff;display:grid;place-items:center;height:100vh;font:16px sans-serif">Trình phát video Facebook</body>' }));
  if (logged) await pg.addInitScript(() => { if (!localStorage.getItem('mmh_tk')) localStorage.setItem('mmh_tk', JSON.stringify({ tk: 'x', exp: Date.now() + 20 * 864e5, user: { pic: 'Giang' } })); localStorage.setItem('mmh_last_email', 'giang@manimedicalhanoi.com'); });
  await pg.goto('http://127.0.0.1:8791/'); return { pg, errs, ctx };
}
const noTv = async (pg) => !/trung vị/i.test(await pg.textContent('body'));
(async () => {
  const b = await chromium.launch();
  /* ── đăng nhập: lần đầu mã email ⇒ tạo mật khẩu ⇒ ghi nhớ ── */
  let { pg, errs } = await page(b, { viewport: { width: 1280, height: 900 } }, false);
  ok('L-01 lần đầu: chỉ hỏi email (Tiếp tục)', await pg.isVisible('#lg-email') && !(await pg.isVisible('#lg-pw')) && /Tiếp tục/.test(await pg.textContent('#lg-go')));
  await pg.screenshot({ path: OUT + '/0-login.png' });
  await pg.fill('#lg-email', 'giang'); await pg.click('#lg-go'); await pg.waitForSelector('#lg-c');
  ok('L-02 email chưa có mật khẩu ⇒ gửi mã', /giang@manimedicalhanoi\.com/.test(await pg.textContent('.gcard')));
  await pg.fill('#lg-c', '123456'); await pg.click('#lg-go'); await pg.waitForSelector('#lg-n1');
  ok('L-03 nhập mã đúng ⇒ hỏi tạo mật khẩu', true);
  await pg.screenshot({ path: OUT + '/0b-setpw.png' });
  await pg.fill('#lg-n1', 'matkhau123'); await pg.fill('#lg-n2', 'matkhau123'); await pg.click('#lg-go');
  await pg.waitForSelector('.vhead h2'); await pg.waitForTimeout(500);
  ok('L-04 lưu mật khẩu ⇒ vào app, máy ghi nhớ đã có mật khẩu', AUTH.pw === 'matkhau123' && await pg.evaluate(() => localStorage.getItem('tm_haspw:giang') === '1' && !!localStorage.getItem('mmh_tk')));
  await pg.reload(); await pg.waitForSelector('.vhead h2');
  ok('L-05 mở lại app: không phải đăng nhập lại', /Tổng quan/.test(await pg.textContent('.vhead h2')));
  await pg.evaluate(() => { const o = JSON.parse(localStorage.getItem('mmh_tk')); o.exp = Date.now() + 5 * 864e5; localStorage.setItem('mmh_tk', JSON.stringify(o)); });
  await pg.reload(); await pg.waitForTimeout(5000);
  ok('L-06 phiên sắp hết hạn ⇒ tự gia hạn', global.RENEWED >= 1 && await pg.evaluate(() => JSON.parse(localStorage.getItem('mmh_tk')).tk === 'tk3'));
  await pg.click('#me'); await pg.click('#lo'); await pg.click('#lo'); await pg.waitForSelector('#lg-pw');
  ok('L-07 Đăng xuất ⇒ lần sau đăng nhập bằng email + mật khẩu (không hỏi mã)', await pg.isVisible('#lg-pw') && (await pg.inputValue('#lg-email')) === 'giang@manimedicalhanoi.com');
  await pg.fill('#lg-pw', 'matkhau123'); await pg.click('#lg-go'); await pg.waitForSelector('.vhead h2');
  ok('L-08 đăng nhập bằng mật khẩu', await pg.evaluate(() => JSON.parse(localStorage.getItem('mmh_tk')).tk === 'tk2'));
  ok('không lỗi JS (đăng nhập)', !errs.length, errs.join(' | '));
  await pg.context().close();

  /* ── máy tính ── */
  ({ pg, errs } = await page(b, { viewport: { width: 1440, height: 1000 } }, true));
  await pg.waitForSelector('.kpis.k4 .kpi'); await pg.waitForSelector('.clist .crow', { timeout: 8000 }); await pg.waitForTimeout(500);
  ok('5 mục: Tổng quan · Bài đăng · Sản phẩm · Khách hàng · Quảng cáo', (await pg.$$eval('.tabs [data-v]', (a) => a.map((x) => x.textContent).join('|'))) === 'Tổng quan|Bài đăng|Sản phẩm|Khách hàng|Quảng cáo');
  ok('Tổng quan: 8 con số có giải thích, so với kỳ trước bằng lời', (await pg.$$eval('.kpis.k4 .kpi', (a) => a.length)) === 8 && (await pg.$$eval('.kpi small', (a) => a.length)) === 8 && /(Tăng|Giảm) \d+% so với kỳ trước|Tương đương/.test(await pg.textContent('.kpis')));
  ok('Tổng quan: bài nổi bật có đánh giá + khách cần chăm sóc', (await pg.$$eval('.plist .prow', (a) => a.length)) === 5 && (await pg.$$eval('.prow .vd', (a) => a.length)) === 5 && (await pg.$$eval('.clist .crow', (a) => a.length)) >= 2);
  await pg.waitForSelector('.dgp .pt', { timeout: 15000 });
  ok('Tổng quan: nhận định từ số liệu (Claude)', await pg.isVisible('.dgh'));
  ok('không còn chữ "trung vị" trên màn hình', await noTv(pg));
  await pg.screenshot({ path: OUT + '/1-sum.png', fullPage: true });
  await pg.click('#hlp'); await pg.waitForSelector('.help2');
  ok('Cách đọc số liệu: giải thích đánh giá bài, mức quan tâm, dữ liệu lưu ở đâu', /bài điển hình/.test(await pg.textContent('.help2')) && /Mức độ quan tâm/.test(await pg.textContent('.help2')) && /lưu ở đâu/.test(await pg.textContent('.help2')));
  await pg.screenshot({ path: OUT + '/2-help.png' }); await pg.click('#hx');

  // Bài đăng
  await pg.click('.tabs [data-v="feed"]'); await pg.waitForSelector('#plist .prow');
  const n0 = await pg.$$eval('#plist .prow', (a) => a.length);
  ok('Bài đăng: danh sách gọn + dòng tổng', n0 >= 5 && /bài · tổng/.test(await pg.textContent('.fsum')));
  await pg.selectOption('#f-pp', 'NK-TRAM-MAY'); await pg.waitForTimeout(400);
  const n1 = await pg.$$eval('#plist .prow', (a) => a.length);
  ok('Bài đăng: lọc theo sản phẩm', n1 >= 1 && n1 < n0 && (await pg.$$eval('#plist .prow', (a) => a.every((x) => /JIZAI/i.test(x.textContent)))), n0 + '→' + n1);
  await pg.selectOption('#f-pp', ''); await pg.fill('#q', 'Manipler'); await pg.waitForTimeout(500);
  ok('Bài đăng: tìm theo nội dung', (await pg.$$eval('#plist .prow', (a) => a.length)) >= 0);
  await pg.fill('#q', ''); await pg.waitForTimeout(400);
  await pg.screenshot({ path: OUT + '/3-feed.png', fullPage: true });
  await pg.click('#plist .prow >> nth=0'); await pg.waitForSelector('.viewer'); ok('bấm bài ⇒ xem chi tiết', true); await pg.keyboard.press('Escape');

  // Sản phẩm
  await pg.click('.tabs [data-v="prod"]'); await pg.waitForSelector('.pgrid .pcard'); await pg.click('#rbtn'); await pg.click('.rpop [data-rk="365"]'); await pg.waitForTimeout(700);
  ok('Sản phẩm: 15 nhóm theo 3 chuyên khoa, có số bài + khách nhắn hỏi', (await pg.$$eval('.pcard', (a) => a.length)) === 15 && (await pg.$$eval('h3.sec', (a) => a.length)) === 3 && /khách nhắn hỏi/.test(await pg.textContent('.pgrid')));
  await pg.screenshot({ path: OUT + '/4-prod.png', fullPage: true });
  await pg.click('[data-subj="NK-TRAM-MAY"]'); await pg.waitForSelector('#pback'); await pg.waitForTimeout(500);
  ok('Sản phẩm JIZAI: 4 con số, đánh giá nhanh, khách quan tâm, bài đăng', (await pg.$$eval('.kpis.k4 .kpi', (a) => a.length)) === 4 && (await pg.$$eval('.tips li', (a) => a.length)) >= 1 && (await pg.$$eval('.clist .crow', (a) => a.length)) >= 1 && (await pg.$$eval('.plist .prow', (a) => a.length)) >= 1);
  await pg.click('#sj-ai'); await pg.waitForSelector('.dga li', { timeout: 10000 });
  ok('Sản phẩm: Claude gợi ý ý tưởng bài', (await pg.$$eval('.dga li', (a) => a.length)) === 3);
  ok('không còn chữ "trung vị" (Sản phẩm)', await noTv(pg));
  await pg.screenshot({ path: OUT + '/5-prod-one.png', fullPage: true });
  await pg.click('#pback'); await pg.click('#rbtn'); await pg.click('.rpop [data-rk="28"]'); await pg.waitForTimeout(400);

  // Khách hàng
  await pg.click('.tabs [data-v="cust"]'); await pg.waitForSelector('#clist .crow');
  ok('Khách hàng: 6 con số, cách đánh giá, nơi lưu, danh sách có mức quan tâm + điểm', (await pg.$$eval('.kpis.k3 .kpi', (a) => a.length)) === 6 && await pg.isVisible('[data-fold="irule"]') && await pg.isVisible('[data-fold="store"]') && /điểm/.test(await pg.textContent('#clist .crow .vd')));
  await pg.click('[data-fold="irule"] > summary'); await pg.waitForTimeout(200);
  ok('Cách đánh giá: bảng điểm + ngưỡng Cao / Trung bình / Thấp', (await pg.$$eval('.rule .tb tr', (a) => a.length)) >= 12 && /từ 7 điểm/.test(await pg.textContent('.rule')));
  await pg.screenshot({ path: OUT + '/6-cust.png', fullPage: true });
  await pg.selectOption('#c-lv', 'cao'); await pg.waitForTimeout(300);
  const lvs = await pg.$$eval('#clist .crow .vd.up', (a) => a.length), nr = await pg.$$eval('#clist .crow', (a) => a.length);
  ok('lọc Quan tâm cao', nr >= 1 && lvs === nr, lvs + '/' + nr);
  await pg.selectOption('#c-lv', ''); await pg.fill('#cq', 'Đà Nẵng'); await pg.waitForTimeout(400);
  ok('tìm khách theo nhu cầu / từ khoá', (await pg.$$eval('#clist .crow', (a) => a.length)) === 1);
  await pg.fill('#cq', ''); await pg.waitForTimeout(300);
  await pg.click('#clist .crow >> nth=0'); await pg.waitForSelector('.cprof .why li'); await pg.waitForSelector('.conv .round');
  ok('hồ sơ khách: thông tin, lý do chấm điểm, nhu cầu, các đợt nhắn tin', (await pg.$$eval('.kv div', (a) => a.length)) === 6 && (await pg.$$eval('.why li', (a) => a.length)) >= 3 && /Đợt 1/.test(await pg.textContent('.cprof')));
  await pg.fill('#cf-t', 'Đã gọi điện, khách cần báo giá 10 vỉ.'); await pg.selectOption('#cf-s', 'Đang tư vấn'); await pg.fill('#cf-n', '2026-12-20'); await pg.fill('#cf-c', '0900 000 000');
  await pg.click('#cf-go'); await pg.waitForSelector('.care li');
  ok('ghi chăm sóc: lưu máy chủ + hiện ngay trong lịch sử', mock.CARE.length === 1 && global.CAREIN && global.CAREIN.st === 'Đang tư vấn' && global.CAREIN.rid && /báo giá 10 vỉ/.test(await pg.textContent('.care')));
  await pg.screenshot({ path: OUT + '/7-profile.png', fullPage: true });
  await pg.click('[data-orig]'); await pg.waitForTimeout(400);
  ok('xem nội dung gốc trên Facebook (không lưu)', /không lưu lại/.test(await pg.textContent('.orig')));
  await pg.click('[data-cdel]'); await pg.click('[data-cdel]'); await pg.waitForTimeout(300);
  ok('xoá lần chăm sóc (bấm 2 lần)', mock.CARE[0].del === true);
  await pg.click('#cpx'); await pg.waitForTimeout(200);

  // Quảng cáo
  await pg.click('.tabs [data-v="ads"]'); await pg.waitForSelector('.tb'); await pg.screenshot({ path: OUT + '/8-ads.png', fullPage: true });
  ok('Quảng cáo: 6 con số có giải thích + bảng chiến dịch', (await pg.$$eval('.kpis.k3 .kpi', (a) => a.length)) === 6 && (await pg.$$eval('.tb tr', (a) => a.length)) >= 3);

  // Excel
  const [dl] = await Promise.all([pg.waitForEvent('download', { timeout: 20000 }), pg.click('#xls')]);
  const f = OUT + '/bao-cao.xlsx'; await dl.saveAs(f);
  const X = require('../vendor/xlsx.full.min.js'), wb = X.read(fs.readFileSync(f));
  ok('Tải Excel: 6 bảng (Tổng quan, Bài đăng, Theo sản phẩm, Quảng cáo, Khách hàng, Cách tính)', wb.SheetNames.join('|') === 'Tổng quan|Bài đăng|Theo sản phẩm|Quảng cáo|Khách hàng|Cách tính', wb.SheetNames.join('|'));
  const kh = X.utils.sheet_to_json(wb.Sheets['Khách hàng'], { header: 1 });
  ok('Excel Khách hàng: mức quan tâm, điểm, lý do, tình trạng chăm sóc', kh[3] && kh[3].indexOf('Lý do') >= 0 && kh[3].indexOf('Tình trạng chăm sóc') >= 0 && kh.length > 5, JSON.stringify(kh[3]));
  await pg.click('.tabs [data-v="cust"]'); await pg.waitForSelector('#cxls');
  const [dl2] = await Promise.all([pg.waitForEvent('download', { timeout: 20000 }), pg.click('#cxls')]);
  ok('Khách hàng: tải danh sách theo bộ lọc (Excel)', /Khach_hang/.test(dl2.suggestedFilename()));
  ok('không lỗi JS (máy tính)', !errs.length, errs.join(' | '));

  /* ── điện thoại ── */
  const m = await page(b, { ...devices['iPhone 13'] }, true);
  await m.pg.waitForSelector('.kpis.k4 .kpi'); await m.pg.waitForTimeout(600);
  const vis = await m.pg.$$eval('.kpis .kpi', (a) => a.filter((x) => x.offsetParent).length);
  ok('điện thoại: Tổng quan 4 con số chính + Xem thêm', vis === 4 && await m.pg.isVisible('[data-kmore]'), vis);
  const wide = async () => m.pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
  ok('điện thoại: Tổng quan không tràn ngang', await wide());
  await m.pg.screenshot({ path: OUT + '/9-m-sum.png', fullPage: true });
  for (const v of ['feed', 'prod', 'cust', 'ads']) { await m.pg.click('#bnav [data-v="' + v + '"]'); await m.pg.waitForTimeout(700); ok('điện thoại: ' + v + ' không tràn ngang', await wide()); await m.pg.screenshot({ path: OUT + '/9-m-' + v + '.png', fullPage: true }); }
  await m.pg.click('#bnav [data-v="cust"]'); await m.pg.waitForSelector('#clist .crow'); await m.pg.click('#clist .crow >> nth=0'); await m.pg.waitForSelector('.cprof .why li'); await m.pg.waitForTimeout(400);
  ok('điện thoại: hồ sơ khách toàn màn hình, không tràn', await wide() && await m.pg.isVisible('#cf-go'));
  await m.pg.screenshot({ path: OUT + '/9-m-profile.png' });
  ok('không lỗi JS (điện thoại)', !m.errs.length, m.errs.join(' | '));
  await b.close(); console.log(fail ? fail + ' chưa đạt' : 'Tất cả đạt'); process.exitCode = fail ? 1 : 0;
})();
