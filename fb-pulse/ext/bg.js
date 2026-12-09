/* MMH FB Pulse — phần chạy nền.
   Lượt đọc (mỗi 2 giờ, 8:00–21:00, hoặc bấm "Đọc ngay"): hỏi máy chủ danh sách trang (fpPages, phiên email công ty lấy từ app MMH)
   ⇒ mở LẦN LƯỢT từng trang trong 1 tab nền của cửa sổ thu nhỏ ⇒ fb.js đọc bài 30 ngày gần nhất ⇒ fpPut ghi Google Sheet ⇒ đóng tab ⇒ nghỉ 25–60 giây.
   Giới hạn an toàn: ≤ 8 trang / lượt, ≤ 40 trang / ngày. Gặp trang đăng nhập / checkpoint / bị chặn tạm ⇒ DỪNG HẲN, báo người dùng (không thử vượt). */
const VER = chrome.runtime.getManifest().version;
const API_DEF = 'https://script.google.com/macros/s/AKfycbw20il5jfJ6KT1IWPI65kyP21CcvQI46sqS4Ne_x_z_i10P5pLNYIQKunZedA8CiOcE9A/exec';   // backend social (mmh-backend)
const PER_RUN = 8, PER_DAY = 40, H_FROM = 8, H_TO = 21, EVERY_MIN = 120;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rnd = (a, b) => a + Math.random() * (b - a);
const today = () => new Date().toLocaleDateString('sv-SE');

let ST = { v: VER, busy: false, msg: 'Chưa chạy', err: '', me: '', day: today(), done: 0, last: null, log: [], sheet: '' };
let STOP = false;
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

/* đọc 1 tab đang mở */
async function scanTab(tabId, days) {
  await chrome.scripting.executeScript({ target: { tabId }, files: ['fb.js'] });
  const [res] = await chrome.scripting.executeScript({ target: { tabId }, func: o => window.__fpScan(o), args: [{ days, maxScroll: 30 }] });
  return res && res.result;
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
  STOP = false; set({ busy: true, err: '', msg: 'Đang lấy danh sách trang…' });
  let win = null;
  try {
    const L = await api('fpPages', {});
    if (!L.ok) throw new Error(L.error || 'fpPages lỗi');
    set({ sheet: L.url || ST.sheet });
    const todo = L.pages.slice(0, Math.min(PER_RUN, PER_DAY - ST.done + (why === 'tay' ? PER_RUN : 0)));
    if (!todo.length) { set({ msg: 'Không có trang nào cần đọc.' }); return; }
    win = await chrome.windows.create({ url: 'about:blank', focused: false, state: c.show ? 'normal' : 'minimized' });
    const tabId = win.tabs[0].id;
    for (const [i, pg] of todo.entries()) {
      if (STOP) { say('Đã dừng theo yêu cầu.'); break; }
      set({ msg: `Đang đọc ${i + 1}/${todo.length}: ${pg.n || pg.u}` });
      await chrome.tabs.update(tabId, { url: pg.u }); await waitLoad(tabId, 45000); await sleep(rnd(2500, 5000));
      const r = await scanTab(tabId, L.days || 30);
      if (!r) { say('! Không đọc được ' + (pg.n || pg.u)); continue; }
      if (r.blocked) { set({ err: 'FB', msg: r.blocked === 'login' ? 'Facebook đang hỏi đăng nhập / xác minh. Đã DỪNG — mở Facebook, đăng nhập rồi bấm Đọc ngay.' : 'Facebook báo tạm chặn thao tác. Đã DỪNG 24 giờ để an toàn.' });
        if (r.blocked !== 'login') await chrome.storage.local.set({ pauseUntil: Date.now() + 864e5 }); say('! Dừng: ' + r.blocked); break; }
      const out = await putResult(pg.u, r);
      ST.done++; say(`✓ ${r.pn || pg.n}: ${r.posts.length} bài (mới ${out.add}) · ${r.stop}`);
      if (i < todo.length - 1) await sleep(rnd(25000, 60000));
    }
    set({ last: new Date().toISOString(), msg: `Xong lượt: hôm nay đã đọc ${ST.done} trang.` });
  } catch (e) {
    set({ err: String(e.message || e).slice(0, 120), msg: 'Lỗi: ' + String(e.message || e).slice(0, 160) }); say('! ' + (e.message || e));
  } finally {
    if (win) chrome.windows.remove(win.id).catch(() => {});
    set({ busy: false });
  }
}

/* đọc trang Facebook người dùng đang mở (thử / bổ sung tay) */
async function runCurrent() {
  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  if (!tab || !/^https:\/\/([a-z0-9-]+\.)?facebook\.com\//.test(tab.url || '')) { set({ msg: 'Hãy mở 1 trang Facebook (trang bệnh viện / hội) rồi bấm lại.' }); return; }
  set({ busy: true, err: '', msg: 'Đang đọc trang đang mở…' });
  try {
    const r = await scanTab(tab.id, 30);
    if (!r || r.blocked) throw new Error(r ? 'Facebook hỏi đăng nhập / chặn' : 'không đọc được');
    const u = new URL(tab.url); const page = 'https://www.facebook.com' + (u.pathname.match(/^\/(groups\/[^/]+|profile\.php|p\/[^/]+|[^/]+)/) || [''])[0] + (u.pathname === '/profile.php' ? '?id=' + u.searchParams.get('id') : '');
    const out = await putResult(page, r);
    say(`✓ (tay) ${r.pn}: ${r.posts.length} bài (mới ${out.add})`); set({ msg: `Đã ghi ${r.posts.length} bài của ${r.pn} vào Sheet.` });
  } catch (e) { set({ err: String(e.message || e), msg: 'Lỗi: ' + (e.message || e) }); }
  finally { set({ busy: false }); }
}

chrome.runtime.onInstalled.addListener(() => chrome.alarms.create('fp', { periodInMinutes: EVERY_MIN, delayInMinutes: 3 }));
chrome.runtime.onStartup.addListener(() => chrome.alarms.create('fp', { periodInMinutes: EVERY_MIN, delayInMinutes: 5 }));
chrome.alarms.onAlarm.addListener(async a => { if (a.name !== 'fp') return; const { pauseUntil } = await chrome.storage.local.get('pauseUntil'); if (pauseUntil && Date.now() < pauseUntil) return; run('lich'); });
chrome.runtime.onMessage.addListener((m, s, reply) => {
  (async () => {
    if (m.t === 'tk') { await chrome.storage.local.set({ tk: m.tk, pic: m.pic || '' }); set({ me: m.pic || '', err: ST.err === 'NOTK' ? '' : ST.err }); }
    else if (m.t === 'run') { await chrome.storage.local.remove('pauseUntil'); run('tay'); }
    else if (m.t === 'cur') runCurrent();
    else if (m.t === 'stop') STOP = true;
    else if (m.t === 'set') await chrome.storage.local.set(m.v || {});
    reply(ST);
  })();
  return true;
});
chrome.storage.local.get('st').then(o => { if (o.st) ST = Object.assign(ST, o.st, { busy: false, v: VER }); save(); });
