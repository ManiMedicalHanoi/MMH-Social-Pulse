/* Test + ảnh chụp v2.1: python3 -m http.server 8791 (gốc kho) rồi NODE_PATH=$(npm root -g) node tools/test.cjs [thư mục ảnh] */
const { chromium, devices } = require('playwright');
const mock = require('./mock.cjs');
const fs = require('fs');
const OUT = process.argv[2] || '/tmp/sp-shots';
fs.mkdirSync(OUT, { recursive: true });
let fail = 0; const ok = (n, c, i) => { console.log((c ? '✅ ' : '❌ ') + n + (c ? '' : ' — ' + (i || ''))); if (!c) fail++; };
const AUTH = { pw: '' }, AI = { on: false, can: true, use: { usd: 0.4, m: '2026-12' }, cap: 5 };
function api(qq) {
  const a = qq.action;
  if (a === 'rhAuthStart') return { ok: true };
  if (a === 'rhAuthVerify') return qq.code === '123456' ? { ok: true, token: 'tk1', exp: Date.now() + 30 * 864e5, user: { pic: 'Giang' }, hasPw: !!AUTH.pw } : { ok: false, error: 'Mã chưa đúng.' };
  if (a === 'rhAuthPwSet') { AUTH.pw = qq.pw; return { ok: true, hasPw: true }; }
  if (a === 'rhAuthPw') return AUTH.pw && qq.pw === AUTH.pw ? { ok: true, token: 'tk2', exp: Date.now() + 30 * 864e5, user: { pic: 'Giang' } } : AUTH.pw ? { ok: false, error: 'Mật khẩu chưa đúng.' } : { ok: false, code: 'NOPW', error: 'Chưa đặt mật khẩu' };
  if (a === 'rhAuthRenew') { global.RENEWED = (global.RENEWED || 0) + 1; return { ok: true, token: 'tk3', exp: Date.now() + 30 * 864e5, user: { pic: 'Giang' } }; }
  if (a === 'spBoot') return Object.assign(mock.boot(qq), { ai: AI });
  if (a === 'spAiSet') { AI.on = qq.on === '1'; AI.by = 'Giang'; AI.at = '2026-12-08 10:00'; return { ok: true, ai: AI }; }
  if (a === 'spBotKey') return { ok: true, key: 'k'.repeat(44), bot: { on: true, seen: '2026-12-16 08:04', done: '2026-12-16 08:05', wait: 1, n: 3 } };
  if (global.BOTQ && (a === 'spDigest' || a === 'spAsk')) return { ok: false, code: 'QUEUED', id: 'Q1', error: 'Claude đang viết (bot chạy bằng gói đăng ký Claude, không tốn phí API).' };
  if (a === 'spAskGet') { global.ASKGET = (global.ASKGET || 0) + 1; return global.ASKGET > 1 ? { ok: true, answer: 'Bài ca lâm sàng hút nhất.', points: [], next: [] } : { ok: false, code: 'QUEUED' }; }
  if (a === 'spDigest' && !AI.on) { global.DG_OFF = (global.DG_OFF || 0) + 1; return { ok: false, code: 'AI_OFF', error: 'tắt' }; }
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
  if (a === 'spGen') return { ok: true, gen: mock.GEN.v, al: mock.AL, ai: AI };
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
  await pg.waitForSelector('#main .kpi'); await pg.waitForTimeout(500);
  ok('L-04 lưu mật khẩu ⇒ vào app, máy ghi nhớ đã có mật khẩu', AUTH.pw === 'matkhau123' && await pg.evaluate(() => localStorage.getItem('tm_haspw:giang') === '1' && !!localStorage.getItem('mmh_tk')));
  await pg.reload(); await pg.waitForSelector('#main .kpi');
  ok('L-05 mở lại app: không phải đăng nhập lại', /Tổng quan/.test(await pg.textContent('.tabs .on')));
  await pg.evaluate(() => { const o = JSON.parse(localStorage.getItem('mmh_tk')); o.exp = Date.now() + 5 * 864e5; localStorage.setItem('mmh_tk', JSON.stringify(o)); });
  await pg.reload(); await pg.waitForTimeout(5000);
  ok('L-06 phiên sắp hết hạn ⇒ tự gia hạn', global.RENEWED >= 1 && await pg.evaluate(() => JSON.parse(localStorage.getItem('mmh_tk')).tk === 'tk3'));
  await pg.click('#me'); await pg.click('#lo'); await pg.click('#lo'); await pg.waitForSelector('#lg-pw');
  ok('L-07 Đăng xuất ⇒ lần sau đăng nhập bằng email + mật khẩu (không hỏi mã)', await pg.isVisible('#lg-pw') && (await pg.inputValue('#lg-email')) === 'giang@manimedicalhanoi.com');
  await pg.fill('#lg-pw', 'matkhau123'); await pg.click('#lg-go'); await pg.waitForSelector('#main .kpi');
  ok('L-08 đăng nhập bằng mật khẩu', await pg.evaluate(() => JSON.parse(localStorage.getItem('mmh_tk')).tk === 'tk2'));
  ok('không lỗi JS (đăng nhập)', !errs.length, errs.join(' | '));
  await pg.context().close();

  /* ── máy tính ── */
  ({ pg, errs } = await page(b, { viewport: { width: 1440, height: 1000 } }, true));
  await pg.waitForSelector('.kpis.k8 .kpi'); await pg.waitForTimeout(800);
  ok('5 mục: Tổng quan · Bảng tin · Phân tích · Quảng cáo · Khách hàng (Sản phẩm nằm trong Phân tích)', (await pg.$$eval('.tabs [data-v]', (a) => a.map((x) => x.textContent).join('|'))) === 'Tổng quan|Bảng tin|Phân tích|Quảng cáo|Khách hàng');
  ok('v2.3: thẻ số liệu có mũi tên tăng / giảm + biểu đồ nhỏ', (await pg.$$eval('.kpis.k8 .kpi .dp', (a) => a.length)) >= 5 && (await pg.$$eval('.kpis.k8 .kpi .spk', (a) => a.length)) >= 5);
  ok('Tổng quan (bản đầy đủ): 11 con số (thêm lượt xem tự nhiên), Hiệu quả cao nhất, chi tiết, bản đồ bài, xếp hạng', (await pg.$$eval('.kpis.k8 .kpi', (a) => a.length)) === 11 && (await pg.$$eval('.bests .best', (a) => a.length)) >= 3 && await pg.isVisible('[data-fold="sum-detail"]') && (await pg.$$eval('svg.sc .dt', (a) => a.length)) >= 5 && (await pg.$$eval('table.rk tr', (a) => a.length)) >= 5);
  await pg.waitForSelector('.culist .crow', { timeout: 8000 });
  ok('Tổng quan: khách hàng cần chăm sóc, chấm sao', (await pg.$$eval('.culist .crow', (a) => a.length)) >= 1 && (await pg.$$eval('.culist .crow .stars', (a) => a.length)) >= 1);
  ok('AI TẮT (mặc định): không tự gọi Claude, có nhận định nhanh theo quy tắc, không có ô Hỏi Claude', !global.CALLS.some((x) => /^spDigest|^spAsk/.test(x)) && /Nhận định nhanh/.test(await pg.textContent('.dg')) && !(await pg.$('#ask')) && /AI tắt/.test(await pg.textContent('#aib')));
  ok('số liệu: người xem trang = trung bình / ngày (không cộng các ngày)', /Người xem trang \/ ngày/.test(await pg.textContent('.kpis.k8')));
  await pg.screenshot({ path: OUT + '/1a-sum-ai-off.png' });
  await pg.click('#aib'); await pg.waitForSelector('#ai-t'); await pg.screenshot({ path: OUT + '/1b-ai-sheet.png' }); await pg.click('#ai-t'); await pg.waitForTimeout(400); await pg.click('#cx2'); await pg.waitForTimeout(400);
  ok('bật AI ⇒ nút "Claude viết bản tin" (chỉ chạy khi bấm), có ô Hỏi Claude', AI.on && await pg.isVisible('#dg-go') && !global.CALLS.some((x) => /^spDigest/.test(x)) && !!(await pg.$('#ask')));
  await pg.click('#dg-go'); await pg.waitForSelector('.dgp .pt', { timeout: 15000 });
  ok('Tổng quan: bấm ⇒ bản tin phân tích (Claude)', await pg.isVisible('.dgh'));
  await pg.click('#aib'); await pg.click('#ai-t'); await pg.waitForTimeout(300); await pg.click('#cx2'); await pg.waitForTimeout(300);
  // v3.2: bot gói đăng ký (máy chủ social v1.6): QUEUED ⇒ hiện chờ, Hỏi Claude hỏi lại spAskGet; Admin xem khoá bot trong bảng AI
  global.BOTQ = 1; await pg.evaluate(() => SP.setAI({ on: true, api: false, can: true, bot: { on: true, wait: 0 }, use: { usd: 0 }, cap: 5 }));
  await pg.click('#aib'); await pg.waitForSelector('#a-bot');
  const bot1 = /gói đăng ký/.test(await pg.textContent('.aish')) && !(await pg.$('#ai-t'));
  await pg.click('#a-bot'); await pg.waitForSelector('#bk');
  ok('bot gói đăng ký: bảng AI báo không tính phí API, Admin xem khoá bot + trạng thái', bot1 && (await pg.textContent('#bk')).length === 44 && /đang chờ 1 việc/.test(await pg.textContent('#botk')));
  await pg.screenshot({ path: OUT + '/1c-ai-bot.png' }); await pg.click('#cx2'); await pg.waitForTimeout(300);
  await pg.click('#dg-re'); await pg.waitForTimeout(800);
  ok('bot: bản tin vào hàng chờ ⇒ báo đang viết (không báo lỗi)', /gói đăng ký/.test(await pg.textContent('.dg')) && !(await pg.$('.dg #dg-go')));
  await pg.fill('#askq', 'Bài nào hút nhất?'); await pg.click('#askf button'); await pg.waitForTimeout(600);
  const pend = /15 đến 30 phút/.test(await pg.textContent('#ask'));
  await pg.evaluate(() => SP.askPoll()); await pg.waitForTimeout(500); await pg.evaluate(() => SP.askPoll()); await pg.waitForTimeout(600);
  ok('bot: Hỏi Claude chờ ⇒ tự hỏi lại ⇒ hiện câu trả lời, lưu trên máy', pend && /ca lâm sàng hút nhất/.test(await pg.textContent('#ask')) && await pg.evaluate(() => (JSON.parse(localStorage.getItem('sp_ask_v1')) || []).some((x) => x.a)));
  global.BOTQ = 0; await pg.evaluate(() => { SP.askReset(); SP.setAI({ on: false, can: true, use: { usd: 0.4, m: '2026-12' }, cap: 5 }); });
  await pg.waitForTimeout(300);
  { // v3.3: số người tiếp cận từng bài tách khỏi lượt xem
    await pg.click('.tb.rk th[data-ss="ppl"]'); await pg.waitForTimeout(400);
    const r33 = await pg.$$eval('.tb.rk tr[data-open]', (a) => a.map((x) => x.children[3].textContent)), P33 = mock.boot({}).posts;
    ok('v3.3 xếp hạng có cột Người tiếp cận, bấm để xếp; bài chưa có số xếp cuối', /Người tiếp cận/.test(await pg.textContent('.tb.rk th.on')) && /\d/.test(r33[0]) && r33[r33.length - 1] === '·', r33.slice(0, 3) + ' … ' + r33.slice(-2));
    await pg.click('.tb.rk th[data-ss="reach"]'); await pg.waitForTimeout(300);
    const id = await pg.getAttribute('.tb.rk tr[data-open]', 'data-open'), p0 = P33.find((p) => p.id === id);
    await pg.click('.tb.rk tr[data-open] >> nth=0'); await pg.waitForSelector('.viewer .vgrid');
    const g = (await pg.textContent('.viewer .vgrid')).replace(/\./g, '');
    ok('v3.3 khung xem bài: Lượt xem và Người tiếp cận là 2 số riêng, không lặp Lượt xem', p0 && g.includes(String(p0.v)) && (!p0.rc || g.includes(String(p0.rc))) && (g.match(/Lượt xem(?! video)/g) || []).length === 1, g.slice(0, 160));
    await pg.screenshot({ path: OUT + '/1d-view.png' }); await pg.click('#vx'); await pg.waitForTimeout(300);
  }
  { // bài trước 05/2025: Meta đếm thiếu người tiếp cận ⇒ không hiện
    const src = require('fs').readFileSync(require('path').join(__dirname, '../app.js'), 'utf8').match(/function ppl\(p\) \{.*\}/)[0], f = new Function('num', src + '; return ppl;')(Number);
    ok('v3.3 bài đăng trước 05/2025 không hiện Người tiếp cận', f({ d: '2025-02-19 10:00', rc: 110 }) === 0 && f({ d: '2025-05-02 10:00', rc: 1096 }) === 1096);
  }
  ok('không còn chữ "trung vị" trên màn hình', await noTv(pg));
  await pg.screenshot({ path: OUT + '/1-sum.png', fullPage: true });
  await pg.click('#hlp'); await pg.waitForSelector('.help2');
  ok('Cách đọc số liệu: có mục Số sao của khách, ngắn gọn', /bài điển hình/.test(await pg.textContent('.help2')) && /Số sao của khách/.test(await pg.textContent('.help2')));
  await pg.click('#hx');

  // Bảng tin
  await pg.click('.tabs [data-v="feed"]'); await pg.waitForSelector('#feedList .post');
  const n0 = await pg.$$eval('#feedList .post', (a) => a.length);
  ok('Bảng tin (bản đầy đủ): đầu Bảng tin + thẻ bài + cột tổng hợp (nhiều người xem nhất) + đánh giá bài', n0 >= 5 && await pg.isVisible('.fhead') && (await pg.$$eval('#rail .mini .mrk', (a) => a.length)) >= 3 && (await pg.$$eval('.post .tags .vd', (a) => a.length)) >= 3);
  const ord = await pg.$$eval('#feedList .post .who span', (a) => a.slice(0, 3).map((x) => x.textContent));
  ok('Bảng tin: bài mới nhất lên đầu, có nhãn Mới', /Mới/.test(ord[0]) && /Hôm nay/.test(ord[0]), JSON.stringify(ord));
  const vtx = await pg.$$eval('.post .tags .vd', (a) => a.map((x) => x.textContent).join('|'));
  ok('Đánh giá bài: chữ rõ nghĩa (thu hút / tương tác), không còn Cao / Thấp / Khá', /thu hút|Thu hút/.test(vtx) && /ương tác/.test(vtx) && !/(^|\|)(Cao|Thấp|Khá|Rất tốt|Trung bình)(\||$)/.test(vtx), vtx.slice(0, 200));
  await pg.click('.tags [data-fsort], [data-fsort="reach"]').catch(() => {});
  await pg.click('[data-fsort="reach"]'); await pg.waitForTimeout(150);
  ok('Bảng tin: đổi thứ tự ⇒ có dòng nhắc bài mới có thể nằm dưới', await pg.isVisible('.fnote'));
  await pg.click('.fnote [data-fsort="new"]'); await pg.waitForTimeout(150);
  ok('thanh lọc nổi: thời gian · trang · lọc; thanh lọc cũ phía trên đã ẩn', await pg.isVisible('#dock [data-fo="t"]') && await pg.isVisible('#dock [data-fo="f"]') && !(await pg.isVisible('#main .fbar .seg')));
  await pg.click('#dock [data-fo="f"]'); await pg.waitForSelector('.fsh'); await pg.click('.fsh [data-fk="pp"][data-fv="NK-TRAM-MAY"]'); await pg.waitForTimeout(500);
  await pg.screenshot({ path: OUT + '/3a-filter.png' }); await pg.click('#fok'); await pg.waitForTimeout(300);
  const n1 = await pg.$$eval('#feedList .post', (a) => a.length);
  ok('Bảng tin: lọc theo sản phẩm (bảng lọc), nút Lọc báo số bộ lọc', n1 >= 1 && n1 < n0 && /1/.test(await pg.textContent('#dock [data-fo="f"]')), n0 + '→' + n1);
  await pg.click('#dock [data-fo="f"]'); await pg.click('#frs'); await pg.click('#fok'); await pg.waitForTimeout(400);
  await pg.screenshot({ path: OUT + '/3-feed.png', fullPage: true });

  // Sản phẩm
  await pg.click('.tabs [data-v="perf"]'); await pg.click('[data-ps="prod"]'); await pg.waitForSelector('.pgrid .pcard'); ok('Phân tích ▸ Nội dung & sản phẩm: nút Phân tích vẫn sáng', /Phân tích/.test(await pg.textContent('.tabs .on'))); 
  ok('Sản phẩm (bản đầy đủ): chủ đề, góc nội dung, 15 nhóm sản phẩm, thanh so với mức chung', (await pg.$$eval('[data-sj]', (a) => a.length)) >= 6 && (await pg.$$eval('[data-pc]', (a) => a.length)) >= 3 && (await pg.$$eval('.pcard.sc .mtr u', (a) => a.length)) >= 6);
  await pg.click('#dock [data-fo="t"]'); await pg.click('.fsh [data-fk="rk"][data-fv="365"]'); await pg.click('#fok'); await pg.waitForTimeout(700);
  await pg.screenshot({ path: OUT + '/4-prod.png', fullPage: true });
  await pg.click('[data-pc="NK-TRAM-MAY"]'); await pg.waitForSelector('#sj-back'); await pg.waitForTimeout(800);
  ok('Sản phẩm JIZAI: 6 con số, đánh giá, bảng so sánh, khách quan tâm (sao)', (await pg.$$eval('.kpis.k6 .kpi', (a) => a.length)) === 6 && (await pg.$$eval('.sjtip li', (a) => a.length)) >= 1 && (await pg.$$eval('.sjg .card', (a) => a.length)) >= 4 && (await pg.$$eval('.culist .crow .stars', (a) => a.length)) >= 1);
  ok('không còn chữ "trung vị" (Sản phẩm)', await noTv(pg));
  await pg.screenshot({ path: OUT + '/5-prod-one.png', fullPage: true });
  await pg.click('#sj-back'); await pg.waitForTimeout(300);

  // Hiệu quả
  await pg.click('.tabs [data-v="perf"]'); await pg.waitForSelector('.rec .recl li');
  ok('Phân tích: 6 con số, định hướng bài tiếp theo, nhóm SP hút nhất, góc nội dung, SP × góc, thời điểm, đối tượng QC', (await pg.$$eval('.kpis .kpi', (a) => a.length)) === 6 && (await pg.$$eval('.recl li', (a) => a.length)) >= 3 && (await pg.$$eval('[data-pc]', (a) => a.length)) >= 3 && (await pg.$$eval('[data-an]', (a) => a.length)) >= 3 && (await pg.$$eval('.hm2 td', (a) => a.length)) >= 10 && (await pg.$$eval('.tb.aud tr', (a) => a.length)) >= 3);
  await pg.click('.dmode [data-val="all"]'); await pg.waitForTimeout(300);
  ok('Phân tích: đổi cách tính lượt xem (tự nhiên / gồm quảng cáo)', /Lượt xem TB \/ bài/.test(await pg.textContent('.kpis')));
  await pg.click('.dmode [data-val="org"]'); await pg.waitForTimeout(300);
  await pg.click('#main .rk2 [data-pc] >> nth=0'); await pg.waitForSelector('#sj-back');
  ok('Phân tích: bấm nhóm sản phẩm ⇒ mở phân tích sâu nhóm đó', true);
  await pg.click('#sj-back'); await pg.click('[data-ps="perf"]'); await pg.waitForSelector('.rec');
  await pg.screenshot({ path: OUT + '/2-perf.png', fullPage: true });

  // Khách hàng ▸ Phân tích tin nhắn
  await pg.click('.tabs [data-v="msg"]'); await pg.waitForSelector('.mseg'); await pg.waitForSelector('[data-cv]');
  ok('Khách hàng ▸ Phân tích tin nhắn: con số, khách quan tâm gì, đến từ đâu, cuộc trò chuyện có sao', (await pg.$$eval('.kpis.k8 .kpi', (a) => a.length)) === 8 && await pg.isVisible('[data-fold="msg-int"]') && (await pg.$$eval('[data-cv] .stars', (a) => a.length)) >= 1);
  ok('không còn "Nhu cầu cao" / "trung vị"', !/Nhu cầu cao|trung vị/i.test(await pg.textContent('#main')));
  await pg.screenshot({ path: OUT + '/6-msg.png', fullPage: true });
  await pg.click('[data-cv] >> nth=0'); await pg.waitForSelector('.cprof');
  ok('bấm cuộc trò chuyện ⇒ mở hồ sơ khách', await pg.isVisible('.cphd .stars.big'));
  await pg.click('#cpx'); await pg.waitForTimeout(200);

  // Khách hàng ▸ Danh sách
  await pg.click('[data-ms="cu"]'); await pg.waitForSelector('#clist .crow');
  ok('Danh sách khách hàng: 6 con số, ghi chú sao 1 dòng, mỗi khách có sao', (await pg.$$eval('.kpis.k3 .kpi', (a) => a.length)) === 6 && await pg.isVisible('.starnote') && !(await pg.$('[data-fold="irule"]')) && (await pg.$$eval('#clist .crow .stars', (a) => a.length)) === (await pg.$$eval('#clist .crow', (a) => a.length)));
  await pg.screenshot({ path: OUT + '/7-cust.png', fullPage: true });
  await pg.selectOption('#c-lv', '4'); await pg.waitForTimeout(300);
  const st = await pg.$$eval('#clist .crow .stars', (a) => a.map((x) => x.querySelectorAll('i.on').length));
  ok('lọc từ 4 sao', st.length >= 1 && st.every((n) => n >= 4), JSON.stringify(st));
  await pg.selectOption('#c-lv', ''); await pg.fill('#cq', 'Đà Nẵng'); await pg.waitForTimeout(400);
  ok('tìm khách theo nhu cầu / từ khoá', (await pg.$$eval('#clist .crow', (a) => a.length)) === 1);
  await pg.fill('#cq', ''); await pg.waitForTimeout(300);
  await pg.click('#clist .crow >> nth=0'); await pg.waitForSelector('.cprof .whyt span'); await pg.waitForSelector('.cvbox .round');
  ok('hồ sơ khách: sao + nhãn, lý do ngắn (không điểm), nhu cầu, các đợt nhắn tin', (await pg.$$eval('.kv div', (a) => a.length)) === 6 && await pg.isVisible('.cphd .stl') && !/điểm/.test(await pg.textContent('.whyt')) && /Đợt 1/.test(await pg.textContent('.cprof')));
  await pg.fill('#cf-t', 'Đã gọi điện, khách cần báo giá 10 vỉ.'); await pg.selectOption('#cf-s', 'Đang tư vấn'); await pg.fill('#cf-n', '2026-12-20'); await pg.fill('#cf-c', '0900 000 000');
  await pg.click('#cf-go'); await pg.waitForSelector('.care li');
  ok('ghi chăm sóc: lưu máy chủ + hiện ngay trong lịch sử', mock.CARE.length === 1 && global.CAREIN && global.CAREIN.st === 'Đang tư vấn' && global.CAREIN.rid && /báo giá 10 vỉ/.test(await pg.textContent('.care')));
  await pg.screenshot({ path: OUT + '/8-profile.png', fullPage: true });
  await pg.click('[data-orig]'); await pg.waitForTimeout(400);
  ok('xem nội dung gốc trên Facebook (không lưu)', /không lưu lại/.test(await pg.textContent('.orig')));
  await pg.click('[data-cdel]'); await pg.click('[data-cdel]'); await pg.waitForTimeout(300);
  ok('xoá lần chăm sóc (bấm 2 lần)', mock.CARE[0].del === true);
  await pg.click('#cpx'); await pg.waitForTimeout(200);

  // Quảng cáo
  await pg.click('.tabs [data-v="ads"]'); await pg.waitForSelector('.tb'); await pg.screenshot({ path: OUT + '/9-ads.png', fullPage: true });
  ok('Quảng cáo: 6 con số + bảng chiến dịch', (await pg.$$eval('.kpis.k3 .kpi', (a) => a.length)) === 6 && (await pg.$$eval('.tb tr', (a) => a.length)) >= 3);

  // Lịch bài đăng
  await pg.click('#calb'); await pg.waitForSelector('#calv .cday.has .ctile');
  const nt = await pg.$$eval('#calv .cday .ctile img', (a) => a.length);
  ok('Lịch: lưới tháng có ảnh bài, tóm tắt, chú thích, bảng ngày', (await pg.$$eval('#calv .cday', (a) => a.length)) >= 28 && nt >= 5 && (await pg.$$eval('.csum .cs', (a) => a.length)) === 5 && await pg.isVisible('.cleg') && (await pg.$$eval('#cside .ccard', (a) => a.length)) >= 1, nt);
  ok('Lịch: đánh dấu top 1-3 + bài hút + ghi chú nổi bật', (await pg.$$eval('#calv .cgrid .crk', (a) => a.length)) >= 3 && (await pg.$$eval('#calv .cgrid .chot', (a) => a.length)) >= 1);
  await pg.screenshot({ path: OUT + '/c1-cal.png' });
  await pg.click('#calv .cday.has .cdn >> nth=0'); await pg.waitForTimeout(300);
  ok('Lịch: bấm ngày ⇒ bảng chi tiết ngày đó', /bài/.test(await pg.textContent('#cside .csh')) && (await pg.$$eval('#cside .ccard .cnote li, #cside .ccard .ccs', (a) => a.length)) >= 1);
  await pg.click('#cside [data-cp] >> nth=0'); await pg.waitForSelector('.viewer');
  ok('Lịch: bấm ảnh ⇒ xem chi tiết bài', true);
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(300);
  ok('Lịch: đóng bài ⇒ vẫn ở lịch', await pg.isVisible('#calv .cgrid'));
  for (let i = 0; i < 25; i++) await pg.click('#cal-p'); await pg.waitForSelector('#calv .cday', { timeout: 10000 }); await pg.waitForTimeout(600);
  ok('Lịch: lùi về tháng chưa tải ⇒ tự tải bài của tháng đó', global.CALLS.some((x) => /^spBoot \d{4}-\d\d-01 /.test(x)), global.CALLS.filter((x) => /spBoot/.test(x)).join(','));
  await pg.click('#cal-t'); await pg.click('[data-cv2="w"]'); await pg.waitForSelector('.cweek .cwk');
  ok('Lịch: dạng tuần, 7 cột, thẻ bài có ảnh', (await pg.$$eval('.cweek .cwk', (a) => a.length)) === 7);
  await pg.screenshot({ path: OUT + '/c2-week.png' });
  await pg.click('[data-cv2="m"]'); await pg.click('#cal-x'); await pg.waitForTimeout(300);
  ok('Lịch: đóng ⇒ về màn trước', !(await pg.isVisible('#calv')));

  // Excel
  const [dl] = await Promise.all([pg.waitForEvent('download', { timeout: 20000 }), pg.click('#xls')]);
  const f = OUT + '/bao-cao.xlsx'; await dl.saveAs(f);
  const X = require('../vendor/xlsx.full.min.js'), wb = X.read(fs.readFileSync(f));
  ok('Tải Excel: 6 bảng', wb.SheetNames.join('|') === 'Tổng quan|Bài đăng|Theo sản phẩm|Quảng cáo|Khách hàng|Cách tính', wb.SheetNames.join('|'));
  const kh = X.utils.sheet_to_json(wb.Sheets['Khách hàng'], { header: 1 });
  ok('Excel Khách hàng: mức quan tâm (sao), lý do, tình trạng chăm sóc', kh[3] && kh[3].indexOf('Mức quan tâm (sao)') >= 0 && kh[3].indexOf('Tình trạng chăm sóc') >= 0 && kh.length > 5 && / sao$/.test(String(kh[4][2])), JSON.stringify(kh[3]) + JSON.stringify(kh[4]));
  await pg.click('.tabs [data-v="msg"]'); await pg.click('[data-ms="cu"]'); await pg.waitForSelector('#cxls');
  const [dl2] = await Promise.all([pg.waitForEvent('download', { timeout: 20000 }), pg.click('#cxls')]);
  ok('Khách hàng: tải danh sách theo bộ lọc (Excel)', /Khach_hang/.test(dl2.suggestedFilename()));
  ok('không lỗi JS (máy tính)', !errs.length, errs.join(' | '));

  /* ── điện thoại ── */
  const m = await page(b, { ...devices['iPhone 13'] }, true);
  await m.pg.waitForSelector('.kpis.k8 .kpi.km'); await m.pg.waitForTimeout(600);
  const wide = async () => m.pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
  ok('điện thoại: Tổng quan không tràn ngang', await wide());
  await m.pg.screenshot({ path: OUT + '/m-sum.png', fullPage: true });
  ok('điện thoại: thanh lọc nổi nằm trên thanh dưới', await m.pg.evaluate(() => { const d = document.getElementById('dock').getBoundingClientRect(), n = document.getElementById('bnav').getBoundingClientRect(); return d.bottom <= n.top + 1 && d.height > 30; }));
  await m.pg.click('#dock [data-fo="t"]'); await m.pg.waitForSelector('.fsh'); await m.pg.waitForTimeout(300); await m.pg.screenshot({ path: OUT + '/m-filter.png' });
  await m.pg.click('#fok'); await m.pg.waitForTimeout(300);
  for (const v of ['feed', 'perf', 'ads', 'msg']) { await m.pg.click('#bnav [data-v="' + v + '"]'); await m.pg.waitForTimeout(800); ok('điện thoại: ' + v + ' không tràn ngang', await wide()); await m.pg.screenshot({ path: OUT + '/m-' + v + '.png', fullPage: true }); }
  await m.pg.click('[data-ms="cu"]'); await m.pg.waitForSelector('#clist .crow'); await m.pg.waitForTimeout(300);
  ok('điện thoại: danh sách khách không tràn', await wide());
  await m.pg.screenshot({ path: OUT + '/m-cust.png', fullPage: true });
  await m.pg.click('#calb'); await m.pg.waitForSelector('#calv .cday.has .ctile'); await m.pg.waitForTimeout(500);
  ok('điện thoại: lịch bài đăng gọn, không tràn', await m.pg.evaluate(() => { const c = document.getElementById('calv'); return c.scrollWidth <= innerWidth + 1; }));
  await m.pg.screenshot({ path: OUT + '/m-cal.png' });
  await m.pg.click('#calv .cday.has >> nth=1'); await m.pg.waitForTimeout(600); await m.pg.screenshot({ path: OUT + '/m-cal-day.png' });
  await m.pg.click('#cal-x'); await m.pg.waitForTimeout(300);
  await m.pg.click('#clist .crow >> nth=0'); await m.pg.waitForSelector('.cprof .whyt span'); await m.pg.waitForTimeout(400);
  ok('điện thoại: hồ sơ khách toàn màn hình, không tràn', await wide() && await m.pg.isVisible('#cf-go'));
  await m.pg.screenshot({ path: OUT + '/m-profile.png' });
  ok('không lỗi JS (điện thoại)', !m.errs.length, m.errs.join(' | '));
  await b.close(); console.log(fail ? fail + ' chưa đạt' : 'Tất cả đạt'); process.exitCode = fail ? 1 : 0;
})();
