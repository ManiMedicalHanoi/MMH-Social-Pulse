/* MMH FB Pulse — phần chạy nền.
   Lượt đọc (mỗi 2 giờ, 8:00–21:00, hoặc bấm "Đọc ngay"): hỏi máy chủ danh sách trang (fpPages, phiên email công ty lấy từ app MMH)
   ⇒ mở LẦN LƯỢT từng trang trong 1 tab nền của cửa sổ thu nhỏ ⇒ fb.js đọc bài 30 ngày gần nhất ⇒ fpPut ghi Google Sheet ⇒ đóng tab ⇒ nghỉ 25–60 giây.
   Giới hạn an toàn: ≤ 8 trang / lượt, ≤ 40 trang / ngày. Gặp trang đăng nhập / checkpoint / bị chặn tạm ⇒ DỪNG HẲN, báo người dùng (không thử vượt).
   v0.2 (09/12/2026) — sửa "đứng hình":
   · Chrome tắt phần chạy nền (service worker) khi rảnh 30 giây / 1 lệnh chạy quá 5 phút ⇒ lượt đọc chết giữa chừng, popup giữ "Đang đọc 1/8".
     Nay: giữ phần chạy nền sống (`alive`) suốt lượt, mỗi lệnh vào trang chỉ 1 bước ngắn (fb.js __fpStep), mỗi trang tối đa 5 phút,
     mở lại tiện ích mà lượt trước bị ngắt ⇒ tự dọn cửa sổ đọc + báo (`heal`).
   · Cửa sổ đọc thu nhỏ ⇒ Facebook không vẽ trang, không tải thêm bài. Mặc định hiện cửa sổ nhỏ (không chiếm bàn phím / chuột).
   · Facebook báo "Bạn hiện không xem được nội dung này" ⇒ báo máy chủ (gone): trang đó thôi đọc, ghi chú trong Sheet để sửa link. */
const VER = chrome.runtime.getManifest().version;
const API_DEF = 'https://script.google.com/macros/s/AKfycbw20il5jfJ6KT1IWPI65kyP21CcvQI46sqS4Ne_x_z_i10P5pLNYIQKunZedA8CiOcE9A/exec';   // backend social (mmh-backend)
const PER_RUN = 8, PER_DAY = 40, H_FROM = 8, H_TO = 21, EVERY_MIN = 120, MAX_STEPS = 70, PAGE_MS = 5 * 60e3;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rnd = (a, b) => a + Math.random() * (b - a);
const today = () => new Date().toLocaleDateString('sv-SE');

let ST = { v: VER, busy: false, msg: 'Chưa chạy', err: '', me: '', day: today(), done: 0, last: null, log: [], sheet: '' };
let STOP = false;
const BOOT = Math.random().toString(36).slice(2);   // mỗi lần phần chạy nền khởi động 1 mã riêng
function say(m) { ST.log.unshift(new Date().toLocaleTimeString('vi-VN', { hour12: false }) + ' ' + m); ST.log = ST.log.slice(0, 50); save(); }
function set(o) { Object.assign(ST, o); save(); }
function save() { chrome.storage.local.set({ st: ST }).catch(() => {}); chrome.action.setBadgeText({ text: ST.busy ? '…' : ST.err ? '!' : '' }).catch(() => {}); chrome.action.setBadgeBackgroundColor({ color: ST.err ? '#B3261E' : '#2C4A5E' }).catch(() => {}); }
const cfg = () => chrome.storage.local.get(['tk', 'pic', 'api', 'off', 'show', 'st']);

async function api(action, body) {
  const c = await cfg();
  if (!c.tk) throw new Error('NOTK');
  const payload = JSON.stringify(Object.assign({ action, tk: c.tk, v: VER }, body || {}));
  let last;
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(c.api || API_DEF, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: payload, redirect: 'follow', credentials: 'omit' });
      const t = await r.text(); try { return JSON.parse(t); } catch (e) { throw new Error('máy chủ trả về: ' + t.slice(0, 100)); }
    } catch (e) { last = e; await sleep(3000 * (i + 1)); }
  }
  return { ok: false, error: 'Không gọi được máy chủ (' + (last && last.message) + ')' };
}

/* giữ phần chạy nền sống trong lúc đọc (gọi 1 lệnh tiện ích mỗi 20 giây) + nhịp tim để biết lượt bị ngắt */
let KA = null;
function alive(on) {
  if (KA) { clearInterval(KA); KA = null; }
  if (on) KA = setInterval(() => { chrome.runtime.getPlatformInfo(() => {}); chrome.storage.local.set({ hb: Date.now() }).catch(() => {}); }, 20000);
}
const exec = async (tabId, func, args) => { const [r] = await chrome.scripting.executeScript({ target: { tabId }, func, args: args || [] }); return r && r.result; };

/* đọc 1 tab đang mở: từng bước ngắn, nhịp do phần chạy nền giữ (trang ở nền / bị che vẫn chạy đều) */
async function scanTab(tabId, days, label) {
  await chrome.scripting.executeScript({ target: { tabId }, files: ['fb.js'] });
  const t0 = Date.now();
  let st = await exec(tabId, o => window.__fpInit(o), [{ days }]);
  if (!st) return null;
  if (st.blocked || st.gone) return st;
  let hid = 0, k = 0;
  for (; k < MAX_STEPS; k++) {
    if (STOP) break;
    if (Date.now() - t0 > PAGE_MS) { say('! Quá 5 phút, đọc tạm phần đã có: ' + (label || '')); break; }
    await sleep(rnd(1500, 3500));
    const r = await exec(tabId, () => window.__fpStep());
    if (!r) break;
    if (r.hidden) hid++;
    if (k % 3 === 0) set({ msg: `Đang đọc ${label || ''} · ${r.n} bài` });
    if (r.end) break;
  }
  const res = await exec(tabId, () => window.__fpResult());
  if (res && hid > k / 2 && res.posts.length < 3) res.stop += ' (cửa sổ đọc bị thu nhỏ / che khuất — Facebook không tải thêm bài)';
  return res;
}
function waitLoad(tabId, ms) {
  return new Promise(res => { let done = false; const t = setTimeout(() => { if (!done) { done = true; chrome.tabs.onUpdated.removeListener(f); res(false); } }, ms);
    const f = (id, ch) => { if (id === tabId && ch.status === 'complete' && !done) { done = true; clearTimeout(t); chrome.tabs.onUpdated.removeListener(f); res(true); } };
    chrome.tabs.onUpdated.addListener(f); });
}

async function putResult(page, r) {
  const out = await api('fpPut', { page, pn: r.pn, fol: r.fol, posts: r.posts });
  if (!out.ok) throw new Error(out.error || 'fpPut lỗi');
  return out;
}

async function run(why) {
  if (ST.busy) return;
  const c = await cfg();
  if (ST.day !== today()) set({ day: today(), done: 0 });
  if (!c.tk) { set({ msg: 'Chưa có phiên đăng nhập — mở 1 app MMH (Report Hub / CRM / Social Pulse) bằng email công ty.', err: 'NOTK' }); return; }
  if (c.off && why !== 'tay') { set({ msg: 'Đang tạm dừng.' }); return; }
  const h = new Date().getHours();
  if (why !== 'tay' && (h < H_FROM || h >= H_TO)) return;
  if (ST.done >= PER_DAY && why !== 'tay') { set({ msg: `Đã đọc ${ST.done} trang hôm nay (giới hạn ${PER_DAY}).` }); return; }
  STOP = false; set({ busy: true, boot: BOOT, err: '', msg: 'Đang lấy danh sách trang…' }); alive(true);
  let win = null;
  try {
    const L = await api('fpPages', {});
    if (!L.ok) throw new Error(L.error || 'fpPages lỗi');
    set({ sheet: L.url || ST.sheet });
    const todo = L.pages.slice(0, Math.min(PER_RUN, PER_DAY - ST.done + (why === 'tay' ? PER_RUN : 0)));
    if (!todo.length) { set({ msg: 'Không có trang nào cần đọc.' }); return; }
    win = await chrome.windows.create(c.show === false ? { url: 'about:blank', focused: false, state: 'minimized' }
      : { url: 'about:blank', focused: false, type: 'normal', width: 520, height: 820, left: 0, top: 0 });
    await chrome.storage.local.set({ win: win.id });
    const tabId = win.tabs[0].id;
    for (const [i, pg] of todo.entries()) {
      if (STOP) { say('Đã dừng theo yêu cầu.'); break; }
      const lab = `${i + 1}/${todo.length}: ${pg.n || pg.u}`;
      set({ msg: 'Đang mở ' + lab });
      await chrome.tabs.update(tabId, { url: pg.u }); await waitLoad(tabId, 45000); await sleep(rnd(3000, 5000));
      let r = null;
      try { r = await scanTab(tabId, L.days || 30, lab); } catch (e) { say('! ' + (pg.n || pg.u) + ': ' + String(e.message || e).slice(0, 120)); }
      if (!r) { say('! Không đọc được ' + (pg.n || pg.u)); continue; }
      if (r.gone) { await api('fpPut', { page: pg.u, gone: 1 }).catch(() => {}); ST.done++; say(`✗ ${pg.n || pg.u}: Facebook báo không xem được trang (link sai / trang hạn chế) — đã đánh dấu trong Sheet, thôi đọc`); if (i < todo.length - 1) await sleep(rnd(8000, 15000)); continue; }
      if (r.blocked) { set({ err: 'FB', msg: r.blocked === 'login' ? 'Facebook đang hỏi đăng nhập / xác minh. Đã DỪNG — mở Facebook, đăng nhập rồi bấm Đọc ngay.' : 'Facebook báo tạm chặn thao tác. Đã DỪNG 24 giờ để an toàn.' });
        if (r.blocked !== 'login') await chrome.storage.local.set({ pauseUntil: Date.now() + 864e5 }); say('! Dừng: ' + r.blocked); break; }
      if (!r.pn) r.pn = pg.n || '';
      const out = await putResult(pg.u, r);
      ST.done++; say(`✓ ${pg.n || r.pn}: ${r.posts.length} bài (mới ${out.add}) · ${r.stop}`);
      if (i < todo.length - 1) await sleep(rnd(25000, 60000));
    }
    set({ last: new Date().toISOString(), msg: `Xong lượt: hôm nay đã đọc ${ST.done} trang.` });
  } catch (e) {
    set({ err: String(e.message || e).slice(0, 120), msg: 'Lỗi: ' + String(e.message || e).slice(0, 160) }); say('! ' + (e.message || e));
  } finally {
    if (win) chrome.windows.remove(win.id).catch(() => {});
    await chrome.storage.local.remove('win'); alive(false);
    set({ busy: false });
  }
}

/* đọc trang Facebook người dùng đang mở (thử / bổ sung tay) */
async function runCurrent() {
  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  if (!tab || !/^https:\/\/([a-z0-9-]+\.)?facebook\.com\//.test(tab.url || '')) { set({ msg: 'Hãy mở 1 trang Facebook (trang bệnh viện / hội) rồi bấm lại.' }); return; }
  if (ST.busy) { set({ msg: 'Đang có lượt đọc khác — chờ xong hoặc bấm Dừng.' }); return; }
  STOP = false; set({ busy: true, boot: BOOT, err: '', msg: 'Đang đọc trang đang mở…' }); alive(true);
  try {
    const r = await scanTab(tab.id, 30, 'trang đang mở');
    if (r && r.gone) throw new Error('Facebook báo không xem được trang này');
    if (!r || r.blocked) throw new Error(r ? 'Facebook hỏi đăng nhập / chặn' : 'không đọc được');
    const u = new URL(tab.url); const page = 'https://www.facebook.com' + (u.pathname.match(/^\/(groups\/[^/]+|profile\.php|p\/[^/]+|[^/]+)/) || [''])[0] + (u.pathname === '/profile.php' ? '?id=' + u.searchParams.get('id') : '');
    const out = await putResult(page, r);
    say(`✓ (tay) ${r.pn}: ${r.posts.length} bài (mới ${out.add})`); set({ msg: `Đã ghi ${r.posts.length} bài của ${r.pn} vào Sheet.` });
  } catch (e) { set({ err: String(e.message || e), msg: 'Lỗi: ' + (e.message || e) }); }
  finally { alive(false); set({ busy: false }); }
}

/* phần chạy nền vừa khởi động lại mà lượt trước còn "đang đọc" ⇒ lượt đó đã bị Chrome ngắt: dọn cửa sổ đọc, báo */
async function heal() {
  const o = await chrome.storage.local.get(['st', 'win', 'hb']);
  if (o.st) ST = Object.assign(ST, o.st, { v: VER });
  if (ST.busy && ST.boot !== BOOT) {
    if (o.win) await chrome.windows.remove(o.win).catch(() => {});
    say('! Lượt đọc trước bị ngắt giữa chừng (Chrome tắt phần chạy nền) — đã dọn, lượt sau đọc tiếp.');
    Object.assign(ST, { busy: false, msg: 'Lượt trước bị ngắt — bấm Đọc ngay để chạy lại.' });
  }
  await chrome.storage.local.remove('win');
  save();
}
const READY = heal().catch(() => {});

chrome.runtime.onInstalled.addListener(() => chrome.alarms.create('fp', { periodInMinutes: EVERY_MIN, delayInMinutes: 3 }));
chrome.runtime.onStartup.addListener(() => chrome.alarms.create('fp', { periodInMinutes: EVERY_MIN, delayInMinutes: 5 }));
chrome.alarms.onAlarm.addListener(async a => { if (a.name !== 'fp') return; const { pauseUntil } = await chrome.storage.local.get('pauseUntil'); if (pauseUntil && Date.now() < pauseUntil) return; await READY; run('lich'); });
chrome.runtime.onMessage.addListener((m, s, reply) => {
  (async () => {
    await READY;
    if (m.t === 'tk') { await chrome.storage.local.set({ tk: m.tk, pic: m.pic || '' }); set({ me: m.pic || '', err: ST.err === 'NOTK' ? '' : ST.err }); }
    else if (m.t === 'run') { await chrome.storage.local.remove('pauseUntil'); run('tay'); }
    else if (m.t === 'cur') runCurrent();
    else if (m.t === 'stop') STOP = true;
    else if (m.t === 'set') await chrome.storage.local.set(m.v || {});
    reply(ST);
  })();
  return true;
});
