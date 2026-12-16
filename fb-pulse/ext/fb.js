/* MMH FB Pulse — đọc bài trên 1 trang Facebook đang mở (chạy trong trang, Facebook đã đăng nhập của người dùng).
   v0.2: KHÔNG dùng hẹn giờ trong trang (trang ở nền / bị che ⇒ Chrome làm chậm hẹn giờ tới 1 phút ⇒ tiện ích "đứng hình").
   Nhịp chậm do phần chạy nền điều khiển, mỗi lần gọi 1 bước ngắn:
     __fpInit({days}) ⇒ {blocked | gone | ok, pn, fol, hidden}   ·   __fpStep() ⇒ {fresh, old, n, end, stop, hidden}   ·   __fpResult() ⇒ {posts, pn, fol, stop, n}
   (bước k: rê chuột / bấm "Xem thêm" ở bài mới hiện; bước k+1: đọc các bài đó rồi cuộn tiếp)
   Chỉ đọc chữ đang hiện trên màn hình (như người xem): nội dung bài của trang + số cảm xúc / bình luận / chia sẻ / lượt xem.
   KHÔNG đọc tên hay nội dung bình luận của người khác. Cuộn chậm (1,5–3,5 giây / lần), dừng khi gặp bài cũ hơn mốc ngày. */
(() => {
  if (window.__fpStep) return;
  const txt = el => (el && (el.innerText || el.textContent) || '').replace(/ /g, ' ').trim();
  const pad = n => String(n).padStart(2, '0');
  const fmt = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;

  /* số kiểu Facebook: "1,2K" · "1.234" · "3,4 N" · "2 Tr" · "1.5M" */
  function num(s) {
    s = String(s || '').trim(); const m = s.match(/([\d]+(?:[.,]\d+)*)\s*(K|N|nghìn|M|Tr|triệu|B)?/i); if (!m) return 0;
    let a = m[1], u = (m[2] || '').toLowerCase();
    if (u) a = a.replace(',', '.'); else a = a.replace(/[.,](?=\d{3}\b)/g, '');
    const x = parseFloat(a.replace(',', '.')) || 0;
    return Math.round(x * ({ k: 1e3, n: 1e3, 'nghìn': 1e3, m: 1e6, tr: 1e6, 'triệu': 1e6, b: 1e9 }[u] || 1));
  }

  /* thời gian bài: "3 giờ" · "2 ngày" · "Hôm qua lúc 09:12" · "12 tháng 11 lúc 08:00" · "12 Tháng 11, 2025" · "5h" · "November 12 at 8:00 AM" */
  const MON = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
  function when(s) {
    s = String(s || '').toLowerCase().replace(/\s+/g, ' ').trim(); if (!s || s.length > 60) return null;
    const now = new Date(); let m;
    if (/^(vừa xong|just now)/.test(s)) return now;
    if ((m = s.match(/^(\d+)\s*(phút|ph|m|min|mins|minutes?)(?![a-zà-ỹ])/))) return new Date(now - m[1] * 6e4);
    if ((m = s.match(/^(\d+)\s*(giờ|g|h|hr|hrs|hours?)(?![a-zà-ỹ])/))) return new Date(now - m[1] * 36e5);
    if ((m = s.match(/^(\d+)\s*(ngày|d|days?)(?![a-zà-ỹ])/))) return new Date(now - m[1] * 864e5);
    if ((m = s.match(/^(\d+)\s*(tuần|w|weeks?)(?![a-zà-ỹ])/))) return new Date(now - m[1] * 7 * 864e5);
    const hm = (s.match(/(\d{1,2}):(\d{2})\s*(am|pm|sa|ch)?/) || []);
    const setT = d => { if (hm[1]) { let h = +hm[1]; if (/pm|ch/.test(hm[3] || '') && h < 12) h += 12; if (/am|sa/.test(hm[3] || '') && h === 12) h = 0; d.setHours(h, +hm[2], 0, 0); } return d; };
    if (/^(hôm qua|yesterday)/.test(s)) { const d = new Date(now - 864e5); return setT(d); }
    if ((m = s.match(/(\d{1,2}) tháng (\d{1,2})(?:,? (\d{4}))?/))) { const d = new Date(m[3] ? +m[3] : now.getFullYear(), +m[2] - 1, +m[1], 12); if (!m[3] && d > now) d.setFullYear(d.getFullYear() - 1); return setT(d); }
    if ((m = s.match(/(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?/))) { const d = new Date(m[3] ? +m[3] : now.getFullYear(), +m[2] - 1, +m[1], 12); if (!m[3] && d > now) d.setFullYear(d.getFullYear() - 1); return setT(d); }
    if ((m = s.match(/(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]* (\d{1,2})(?:,? (\d{4}))?/))) { const d = new Date(m[3] ? +m[3] : now.getFullYear(), MON[m[1]] - 1, +m[2], 12); if (!m[3] && d > now) d.setFullYear(d.getFullYear() - 1); return setT(d); }
    if ((m = s.match(/(\d{1,2}) (jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*(?:,? (\d{4}))?/))) { const d = new Date(m[3] ? +m[3] : now.getFullYear(), MON[m[2]] - 1, +m[1], 12); if (!m[3] && d > now) d.setFullYear(d.getFullYear() - 1); return setT(d); }
    return null;
  }

  const POST_RE = /\/(posts|videos|reel|photos?|permalink\.php|story\.php|watch)\b|pfbid|[?&](story_fbid|fbid|v)=/;
  const clean = h => { try { const u = new URL(h, location.href); ['__cft__[0]', '__tn__', 'comment_id', 'ref', 'notif_id', 'mibextid', 'rdid', 'share_url'].forEach(k => u.searchParams.delete(k));
    [...u.searchParams.keys()].forEach(k => { if (k.startsWith('__')) u.searchParams.delete(k); });
    u.hostname = 'www.facebook.com'; return u.toString().replace(/\?$/, ''); } catch (e) { return ''; } };

  /* bài cấp cao nhất (không phải bình luận lồng trong bài) */
  const articles = () => [...document.querySelectorAll('div[role="article"], div[aria-posinset]')]
    .filter(a => !a.parentElement.closest('div[role="article"]') && !a.closest('[role="dialog"]'));

  /* chuẩn bị 1 bài (bước trước): rê chuột để Facebook điền link thật, bấm "Xem thêm" */
  function prep(a) {
    for (const x of [...a.querySelectorAll('a[href]')].slice(0, 10)) { try { x.dispatchEvent(new MouseEvent('mouseover', { bubbles: true })); x.dispatchEvent(new FocusEvent('focus')); } catch (e) {} }
    const more = [...a.querySelectorAll('div[role="button"]')].find(b => /^(xem thêm|see more)$/i.test(txt(b)));
    if (more) { try { more.click(); } catch (e) {} }
  }
  function readOne(a) {
    // 1. link bài + thời gian
    let link = '', tt = '';
    for (const x of a.querySelectorAll('a[href]')) {
      const h = x.getAttribute('href') || '';
      if (POST_RE.test(h) && !/comment_id|\/groups\/[^/]+\/user\//.test(h)) { const lab = (x.getAttribute('aria-label') || txt(x)).trim(); if (!link) link = clean(x.href); if (!tt && when(lab)) tt = lab; if (link && tt) break; }
    }
    if (!tt) for (const x of a.querySelectorAll('a[href] span, a[role="link"]')) { const lab = (x.getAttribute && x.getAttribute('aria-label')) || txt(x); if (when(lab)) { tt = lab; break; } }
    const d = when(tt);
    // 2. nội dung
    let msg = a.querySelector('[data-ad-preview="message"], [data-ad-comet-preview="message"]');
    let x = msg ? txt(msg) : '';
    x = x.replace(/\s*(…\s*)?(Xem thêm|See more)\s*$/i, '');
    if (!x) { const c = [...a.querySelectorAll('div[dir="auto"], span[dir="auto"]')].map(txt).filter(s => s.length > 20); x = c.sort((p, q) => q.length - p.length)[0] || ''; }
    // 3. số đếm — chỉ đọc nhãn / chữ của thanh số liệu (không đọc bình luận)
    const cl = a.cloneNode(true); cl.querySelectorAll('div[role="article"]').forEach(n => n.remove());
    const all = (cl.textContent || '').replace(/\u00a0/g, ' ');
    let r = 0, c = 0, s = 0, v = '';
    for (const el of a.querySelectorAll('[aria-label]')) {
      const l = el.getAttribute('aria-label') || ''; let m;
      if (!r && (m = l.match(/(?:tất cả cảm xúc|all reactions)\s*:?\s*([\d.,]+\s*[KkNnMm]?)/i))) r = num(m[1]);
    }
    if (!r) { const el = a.querySelector('span[aria-hidden="true"] > span > span, [aria-label*="cảm xúc"] + div, span.x1e558r4'); if (el && /^[\d.,]+\s*[KkNnMm]?$/.test(txt(el))) r = num(txt(el)); }
    let m;
    if ((m = all.match(/([\d.,]+\s*(?:K|N|M|Tr)?)\s*(?:bình luận|comments?)(?![a-zà-ỹ])/i))) c = num(m[1]);
    if ((m = all.match(/([\d.,]+\s*(?:K|N|M|Tr)?)\s*(?:lượt chia sẻ|chia sẻ|shares?)(?![a-zà-ỹ])/i))) s = num(m[1]);
    if ((m = all.match(/([\d.,]+\s*(?:K|N|M|Tr)?)\s*(?:lượt xem|views?|lượt phát|plays?)(?![a-zà-ỹ])/i))) v = num(m[1]);
    const ty = /\/reel\//.test(link) ? 'reel' : (a.querySelector('video') || /\/videos\/|watch/.test(link)) ? 'video' : a.querySelectorAll('img[src*="scontent"]').length > 2 ? 'album' : a.querySelector('img[src*="scontent"]') ? 'ảnh' : 'chữ';
    return { u: link, t: d ? fmt(d) : '', d, x: x.slice(0, 3000), ty, r, c, s, v };
  }

  /* tên trang: h1 trong vùng nội dung chính (h1 đầu tiên của tài liệu có thể là khung "Đoạn chat") */
  const BAD = /^(\(\d+\)\s*)?(facebook|đoạn chat|chats?|messenger|thông báo|notifications?|bảng feed|feed|trang chủ|home|bạn bè|friends|watch|marketplace|nhóm|groups?|đăng nhập|log ?in|)$/i;
  function pageName() {
    const cand = [...document.querySelectorAll('[role="main"] h1, h1')].map(txt).concat([
      (document.querySelector('meta[property="og:title"]') || {}).content || '',
      document.title.replace(/^\(\d+\)\s*/, '').replace(/\s*[|·]\s*Facebook.*$/i, '')]);
    for (const n of cand) { const t = String(n || '').trim(); if (t && t.length < 120 && !BAD.test(t)) return t; }
    return '';
  }
  const GONE = /Bạn hiện không xem được nội dung này|Nội dung này hiện không (khả dụng|có sẵn)|Trang này không (khả dụng|tồn tại)|This content isn.t available|This page isn.t available|Liên kết bạn theo dõi có thể bị hỏng|The link you followed may be broken/i;

  let S = null;
  window.__fpInit = function (o) {
    o = o || {};
    const href = location.href, head = (document.body ? document.body.innerText : '').slice(0, 5000);
    if (/checkpoint|\/login|login\.php|two_step/.test(href) || document.querySelector('form[action*="login"]')) return { ok: false, blocked: 'login', page: href };
    if (/Bạn tạm thời bị chặn|You're Temporarily Blocked|temporarily blocked/i.test(head)) return { ok: false, blocked: 'chặn', page: href };
    if (GONE.test(head) && !articles().length) return { ok: false, gone: true, page: href };
    const fm = head.match(/([\d.,]+\s*(?:K|N|M|Tr|triệu|nghìn)?)\s*(?:người theo dõi|followers)/i);
    S = { cutoff: Date.now() - (o.days || 30) * 864e5, days: o.days || 30, seen: new Map(), pend: [], idle: 0, old: 0, stop: 'hết số lần cuộn', pn: pageName(), fol: fm ? fm[1] : '', page: href };
    return { ok: true, pn: S.pn, fol: S.fol, hidden: document.visibilityState === 'hidden', n: articles().length };
  };
  window.__fpStep = function () {
    if (!S) return { end: true, stop: 'chưa khởi tạo' };
    let fresh = 0;
    for (const a of S.pend) {          // bài đã chuẩn bị ở bước trước ⇒ đọc
      if (!a.isConnected) continue;
      const p = readOne(a);
      if (!p.u && !p.x) continue;
      const k = p.u || p.x.slice(0, 80);
      if (S.seen.has(k)) continue; S.seen.set(k, p); fresh++;
      if (p.d && p.d.getTime() < S.cutoff) S.old++;
    }
    S.pend = [];
    for (const a of articles()) { if (a.__fp) continue; a.__fp = 1; prep(a); S.pend.push(a); }
    if (!S.pn) S.pn = pageName();
    let end = false;
    if (S.old >= 3) { S.stop = 'gặp bài cũ hơn ' + S.days + ' ngày'; end = true; }
    else { S.idle = (fresh || S.pend.length) ? 0 : S.idle + 1; if (S.idle >= 4) { S.stop = 'không còn bài mới'; end = true; } }
    if (!end && !S.pend.length) window.scrollBy(0, 900 + Math.random() * 700);
    return { fresh, old: S.old, n: S.seen.size, pend: S.pend.length, end, stop: S.stop, hidden: document.visibilityState === 'hidden' };
  };
  window.__fpResult = function () {
    if (!S) return null;
    const posts = [...S.seen.values()].filter(p => p.u && (!p.d || p.d.getTime() >= S.cutoff)).map(({ d, ...p }) => p);
    return { ok: true, page: S.page, pn: S.pn, fol: S.fol, posts, stop: S.stop, n: S.seen.size };
  };
})();
