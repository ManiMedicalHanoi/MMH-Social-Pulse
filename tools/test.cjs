/* Test + ảnh chụp: python3 -m http.server 8791 (gốc kho) rồi NODE_PATH=$(npm root -g) node tools/test.cjs [thư mục ảnh] */
const { chromium, devices } = require('playwright');
const mock = require('./mock.cjs');
const OUT = process.argv[2] || '/tmp/sp-shots';
require('fs').mkdirSync(OUT, { recursive: true });
let fail = 0; const ok = (n, c, i) => { console.log((c ? '✅ ' : '❌ ') + n + (c ? '' : ' — ' + (i || ''))); if (!c) fail++; };
async function page(b, opt, logged) {
  const ctx = await b.newContext(opt); const pg = await ctx.newPage(); const errs = [];
  pg.on('pageerror', (e) => errs.push(e.message));
  await pg.route(/script\.google\.com/, (r) => { const u = new URL(r.request().url()); const a = u.searchParams.get('action'); const cb = u.searchParams.get('callback');
    let j = a === 'spBoot' ? mock.boot() : { ok: false, error: 'x' }; const body = cb ? cb + '(' + JSON.stringify(j) + ')' : JSON.stringify(j);
    r.fulfill({ status: 200, contentType: cb ? 'application/javascript' : 'application/json', headers: { 'access-control-allow-origin': '*' }, body }); });
  await pg.route(/facebook\.com/, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<body style="margin:0;background:#000;color:#fff;display:grid;place-items:center;height:100vh;font:16px sans-serif">Trình phát video Facebook</body>' }));
  if (logged) await pg.addInitScript(() => localStorage.setItem('mmh_tk', JSON.stringify({ tk: 'x', exp: Date.now() + 9e8, user: { pic: 'Giang' } })));
  await pg.goto('http://127.0.0.1:8791/'); return { pg, errs, ctx };
}
(async () => {
  const b = await chromium.launch();
  let { pg, errs } = await page(b, { viewport: { width: 1440, height: 1000 } }, false);
  ok('U-01 chưa đăng nhập ⇒ màn đăng nhập', await pg.isVisible('#lg-email'));
  await pg.screenshot({ path: OUT + '/0-login.png' });
  ({ pg, errs } = await page(b, { viewport: { width: 1440, height: 1000 } }, true));
  await pg.waitForSelector('.post'); await pg.waitForTimeout(400);
  ok('U-02 có phiên ⇒ vào thẳng bảng tin', await pg.isVisible('.post'));
  await pg.screenshot({ path: OUT + '/1-feed.png' });
  await pg.click('.chip[data-val="ev"]'); const nEv = await pg.$$eval('.post', (a) => a.length);
  ok('lọc Sự kiện & đào tạo', nEv === 4, nEv);
  await pg.click('.chip[data-val="all"][data-k="g"]'); await pg.click('.chip[data-val="yes"]');
  ok('lọc bài có quảng cáo', (await pg.$$eval('.post', (a) => a.length)) === 3);
  await pg.click('.chip[data-val="all"][data-k="ad"]');
  await pg.click('.post .media >> nth=0'); await pg.waitForSelector('.viewer');
  ok('mở video trong khung xem', await pg.isVisible('.vmedia iframe')); await pg.screenshot({ path: OUT + '/2-video.png' });
  await pg.keyboard.press('Escape'); await pg.click('.post:nth-child(3) .media'); await pg.waitForSelector('.vnav.r');
  await pg.click('.vnav.r'); ok('album lật ảnh', (await pg.textContent('.vcount')) === '2 / 5'); await pg.screenshot({ path: OUT + '/3-album.png' });
  await pg.keyboard.press('Escape');
  await pg.click('.tabs [data-v="perf"]'); await pg.waitForSelector('.groups'); await pg.screenshot({ path: OUT + '/4-perf.png', fullPage: true });
  ok('màn Hiệu quả có 3 nhóm', (await pg.$$eval('.grp', (a) => a.length)) === 3);
  await pg.click('.tabs [data-v="ads"]'); await pg.waitForSelector('.tb'); await pg.screenshot({ path: OUT + '/5-ads.png', fullPage: true });
  ok('màn Quảng cáo có bảng chiến dịch + cảnh báo tần suất', (await pg.$$eval('.tb tr', (a) => a.length)) >= 3 && (await pg.isVisible('.warn')));
  ok('không lỗi JS (máy tính)', !errs.length, errs.join(' | '));
  // điện thoại
  const m = await page(b, { ...devices['iPhone 13'] }, true);
  await m.pg.waitForSelector('.post'); await m.pg.waitForTimeout(400); await m.pg.screenshot({ path: OUT + '/6-mobile-feed.png' });
  const over = await m.pg.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  ok('điện thoại: không tràn ngang', !over);
  await m.pg.click('.bnav [data-v="perf"]'); await m.pg.waitForTimeout(300); await m.pg.screenshot({ path: OUT + '/7-mobile-perf.png' });
  await m.pg.click('.bnav [data-v="feed"]'); await m.pg.click('.post .media >> nth=0'); await m.pg.waitForTimeout(300); await m.pg.screenshot({ path: OUT + '/8-mobile-video.png' });
  ok('không lỗi JS (điện thoại)', !m.errs.length, m.errs.join(' | '));
  await b.close(); console.log(fail ? fail + ' chưa đạt' : 'Tất cả đạt'); process.exitCode = fail ? 1 : 0;
})();
