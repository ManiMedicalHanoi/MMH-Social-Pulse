/* MMH Social Pulse · v3.0 · 08/12/2026 (v1.0 05/12/2026)
   v3.3 (22/12/2026, máy chủ social v1.7): NGƯỜI tiếp cận từng bài (ppl = p.rc, 1 người chỉ tính 1 lần) ở thẻ bài, khung xem bài, bảng xếp hạng, Excel;
         LƯỢT xem (reach) giữ nguyên cho mọi so sánh, tỷ lệ tương tác, lượt xem tự nhiên. Không cộng người tiếp cận các bài thành "tổng số người".
   v3.2: Claude qua bot GitHub gói đăng ký (QUEUED, khoá bot cho Admin).
   v3.0 (người dùng rà soát): ① nút AI bật / tắt (máy chủ social v1.4 ▸ spAiSet), mặc định TẮT ⇒ không tự gọi Claude; nhận định nhanh theo quy tắc;
         ② sửa số liệu: người xem trang = trung bình / ngày (trước cộng các ngày ⇒ tháng 11 ra ~700.000), bài = LƯỢT xem, lượt xem tự nhiên = lượt xem − hiển thị QC của bài;
         ③ thanh lọc nổi #dock + bảng lọc openFilters (thay thanh lọc phía trên); ④ màn Phân tích (renderPerf) = dashboard định hướng bài tiếp theo;
         ⑤ tin nhắn chưa có Claude ⇒ phân loại theo từ khoá (rl ⇒ ruleAi), lịch sử tin nhắn tải lại từ 09/2024 ở máy chủ.
   v2.4: khung xem bài — tóm tắt + sản phẩm xếp dọc (trước bị ép thành cột 1 chữ / dòng trên điện thoại); đánh giá bài đổi chữ rõ nghĩa
   (Rất thu hút · Thu hút · Thu hút vừa · Ít thu hút + Tương tác rất tốt … Ít tương tác, VS); sao khách chặt hơn (4 đến 5 sao cần tín hiệu mua thật);
   Bảng tin: bỏ dải "Nổi bật" ở đầu (sang cột phải), đầu Bảng tin ghi thứ tự đang xếp + nút đổi, nhãn Mới (24 giờ), khoảng không gồm hôm nay ⇒ báo; app mở qua đêm tự tải lại.
   v2.3: bỏ mục Sản phẩm riêng ⇒ Hiệu quả ▸ "Nội dung & sản phẩm" (người dùng: nút Sản phẩm lạc với các nút khác); thẻ số liệu kiểu báo cáo marketing:
         con số lớn, mũi tên tăng / giảm (dpill), biểu đồ nhỏ theo ngày (spark), thẻ chủ đề / sản phẩm có thanh so với mức chung của trang (meter); điện thoại gọn hơn.
   v2.0: bố cục lại toàn bộ theo yêu cầu người dùng (dễ hiểu cho người không rành công nghệ, ngôn ngữ trang trọng): 5 mục Tổng quan · Bài đăng · Sản phẩm · Khách hàng · Quảng cáo;
         Khách hàng = hồ sơ từng khách (các đợt nhắn tin, lịch sử chăm sóc, mức độ quan tâm có điểm và lý do — interest()); Tải Excel; Cách đọc số liệu; đăng nhập: mã email lần đầu ⇒ tạo mật khẩu ⇒ ghi nhớ, tự gia hạn.
   v1.9: tải lại ngầm (giữ chỗ đang xem), nhãn bài do Claude gắn (D.lab), Hỏi Claude, dải cảnh báo, điện thoại gọn (khối thu gọn, bảng thành thẻ).
   Theo dõi bài đăng + quảng cáo 2 trang MANI Dental / MANI Ophthalmic. Dữ liệu: backend `social` (mmh-backend) ▸ spBoot.
   Đăng nhập: phiên Training Hub `mmh_tk` (dùng chung Report Hub / CRM / Tender Map, cùng origin github.io).
   Nhóm bài hiện là nhóm tạm theo từ khoá (máy chủ spGroup_); Claude gắn nhãn ở bản sau. */
(function () {
"use strict";
var API = window.SP_API || "";
var TRAINING_HUB = "https://script.google.com/macros/s/AKfycbwsX4cQEoH4LNlmcNfe8qWIM9K6EiDEXy7PjhP9bHY2citL6xHn5L1unsAlQJHyL9EP/exec";
var LS_TK = "mmh_tk", LS_MAIL = "mmh_last_email", LS_BOOT = "sp_boot_v1", LS_UI = "sp_ui_v1";
var DENT = "713970812079942";
var GN = { sp: "Sản phẩm", ev: "Sự kiện & đào tạo", kh: "Khác" };
var GC = { sp: "#2F6DA8", ev: "#B8651A", kh: "#14937A" };   // đã kiểm bảng màu (độ sáng, độ đậm, mù màu, tương phản)
var FM = { photo: "Ảnh", video: "Video", album: "Album ảnh", link: "Liên kết", text: "Chữ", event: "Sự kiện" };

/* ═════════ tiện ích ═════════ */
function $(id) { return document.getElementById(id); }
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
function num(x) { var n = +x; return isFinite(n) ? n : 0; }
function n0(x) { return String(Math.round(num(x))).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
function nk(x) { x = num(x); if (x >= 1e9) return (x / 1e9).toFixed(1).replace(".", ",") + " tỷ"; if (x >= 1e6) return (x / 1e6).toFixed(x >= 1e7 ? 0 : 1).replace(".", ",") + " tr"; if (x >= 1e4) return (x / 1e3).toFixed(0) + "k"; return n0(x); }
function money(x) { x = num(x); if (x >= 1e6) return (x / 1e6).toFixed(x >= 1e8 ? 0 : 1).replace(".", ",") + " tr đ"; return n0(x) + " đ"; }
function pct(a, b) { if (!b) return "·"; var p = a * 100 / b; return (p >= 10 ? Math.round(p) : Math.round(p * 10) / 10).toString().replace(".", ",") + "%"; }
function p2(n) { return String(n).padStart(2, "0"); }
function pd(s) { var m = /^(\d{4})-(\d\d)-(\d\d)(?:[ T](\d\d):(\d\d))?/.exec(String(s || "")); return m ? new Date(+m[1], m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)) : new Date(s); }
var WD = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
function when(s) { var d = pd(s); if (isNaN(d)) return ""; var days = Math.floor((Date.now() - d) / 864e5);
  var t = p2(d.getHours()) + ":" + p2(d.getMinutes());
  if (days < 1 && new Date().getDate() === d.getDate()) return "Hôm nay lúc " + t;
  if (days < 2) return "Hôm qua lúc " + t;
  return WD[d.getDay()] + ", " + p2(d.getDate()) + "/" + p2(d.getMonth() + 1) + " lúc " + t; }
function ddmm(s) { var d = pd(s); return p2(d.getDate()) + "/" + p2(d.getMonth() + 1); }
function dayStr(d) { return d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate()); }
function nkey(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d"); }
function qs(o) { return Object.keys(o).map(function (k) { return encodeURIComponent(k) + "=" + encodeURIComponent(o[k] == null ? "" : o[k]); }).join("&"); }
function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || "null"); localStorage.setItem(k, JSON.stringify(v)); } catch (_) { return null; } }
function toast(t, ms) { var e = $("toast"); e.textContent = t; e.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(function () { e.hidden = true; }, ms || 3200); }
function initials(n) { return String(n || "?").replace(/^MANI\s+/i, "").slice(0, 2).toUpperCase(); }

var IC = {
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  heart: '<path d="M12 20s-7-4.4-9.2-8.7C1.2 8 3 4.5 6.6 4.5c2 0 3.3 1.1 5.4 3.4 2.1-2.3 3.4-3.4 5.4-3.4 3.6 0 5.4 3.5 3.8 6.8C19 15.6 12 20 12 20z"/>',
  cmt: '<path d="M4 5h16v11H9l-5 4z"/>',
  share: '<path d="M14 5l6 6-6 6M20 11H9a5 5 0 0 0-5 5v2"/>',
  click: '<path d="M9 3v3M3 9h3M5 5l2 2M12 12l8 3-3.5 1.5L15 20z"/>',
  play: '<path d="M8 5v14l11-7z" fill="currentColor"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  left: '<path d="M15 6l-6 6 6 6"/>', right: '<path d="M9 6l6 6-6 6"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
  ref: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',
  feed: '<rect x="4" y="4" width="16" height="7" rx="2"/><rect x="4" y="14" width="16" height="6" rx="2"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
  dl: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  box: '<path d="M3 7l9-4 9 4-9 4-9-4z"/><path d="M3 7v10l9 4 9-4V7"/>',
  home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  chat: '<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 9.5h8M8 12.5h5"/>',
  mega: '<path d="M3 10v4l11 5V5zM14 8a5 5 0 0 1 0 8M7 14l1 6h3l-1-5"/>',
  open: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
  spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
  xls: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16M4 15h16M10 3v18"/>'
};
function ic(k, s) { return '<svg viewBox="0 0 24 24" width="' + (s || 16) + '" height="' + (s || 16) + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[k] + "</svg>"; }

/* ═════════ mạng ═════════ */
function jsonp(url, ms) {
  return new Promise(function (res, rej) {
    var cb = "__sp" + Math.random().toString(36).slice(2), s = document.createElement("script"), done = false;
    var to = setTimeout(function () { fin(); rej(new Error("hết giờ")); }, ms || 60000);
    function fin() { done = true; clearTimeout(to); try { delete window[cb]; } catch (_) { window[cb] = undefined; } s.remove(); }
    window[cb] = function (d) { if (done) return; fin(); res(d); };
    s.onerror = function () { if (done) return; fin(); rej(new Error("không tải được")); };
    s.src = url + (url.indexOf("?") < 0 ? "?" : "&") + "callback=" + cb; document.head.appendChild(s);
  });
}
/* fetch KHÔNG kèm cookie Google trước (máy đăng nhập nhiều tài khoản Google), lỗi ⇒ JSONP */
function getJSON(url, ms) {
  var ctl = window.AbortController ? new AbortController() : null, to = setTimeout(function () { if (ctl) ctl.abort(); }, ms || 60000);
  return fetch(url, { redirect: "follow", credentials: "omit", signal: ctl ? ctl.signal : undefined })
    .then(function (r) { clearTimeout(to); if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .catch(function () { clearTimeout(to); return jsonp(url, ms); });
}
function api(action, p) {
  return getJSON(API + "?" + qs(Object.assign({ action: action, tk: tk() }, p || {})), 90000).then(function (d) {
    if (d && d.code === "AUTH") { authFail(d.error); throw new Error(d.error || "Cần đăng nhập"); }
    return d;
  });
}
function hub(action, p) { return getJSON(TRAINING_HUB + "?" + qs(Object.assign({ action: action }, p || {})), 30000); }
function hubPost(action, p) {
  return fetch(TRAINING_HUB, { method: "POST", body: new URLSearchParams(Object.assign({ action: action }, p || {})), redirect: "follow", credentials: "omit" })
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); });
}

/* ═════════ ĐĂNG NHẬP (v2.0) — lần đầu: email ⇒ mã 6 số ⇒ tạo mật khẩu; các lần sau: email + mật khẩu (trình duyệt tự điền).
   Phiên lưu trên máy, tự gia hạn (rhAuthRenew khi còn < 25 ngày) ⇒ không bị đăng xuất trừ khi bấm Đăng xuất.
   Cờ "đã có mật khẩu" dùng chung Report Hub / CRM / Tender Map (localStorage tm_haspw:<phần trước @>, cùng trang github.io). ═════════ */
var lg = { step: "email", email: "", busy: false, err: "", d: null };
function auth() { var o = ls(LS_TK); if (!o || !o.tk || !o.user || !o.user.pic) return null; if (o.exp && Date.now() > o.exp) return null; return o; }
function tk() { var a = auth(); return a ? a.tk : ""; }
function cleanEmail(v) { var e = String(v || "").trim().toLowerCase().replace(/\s+/g, ""); if (e && e.indexOf("@") < 0) e += "@manimedicalhanoi.com"; return e; }
function okEmail(e) { return /^[a-z0-9._%+\-]+@(mani\.inc|manimedicalhanoi\.com)$/.test(e); }
function pwKey(e) { return "tm_haspw:" + String(e || "").split("@")[0]; }
function hasPw(e) { try { return localStorage.getItem(pwKey(e)) === "1"; } catch (_) { return false; } }
function setHasPw(e, v) { try { if (v) localStorage.setItem(pwKey(e), "1"); else localStorage.removeItem(pwKey(e)); } catch (_) {} }
function credOk() { return !!(window.PasswordCredential && navigator.credentials && navigator.credentials.store); }
function credStore(email, pw, u) { try { if (credOk()) navigator.credentials.store(new PasswordCredential({ id: email, password: pw, name: (u && u.pic) || email })).catch(function () {}); } catch (_) {} }
function authFail(msg) {
  if (/hết hạn|không hợp lệ|đăng xuất|bị khoá|RH_Users|danh sách người dùng/i.test(String(msg || ""))) { try { localStorage.removeItem(LS_TK); } catch (_) {} }
  lg.err = msg || ""; if (!auth()) { lg.step = hasPw(lastMail()) ? "pw" : "email"; gate(); }
}
function lastMail() { try { return localStorage.getItem(LS_MAIL) || ""; } catch (_) { return ""; } }
function chrome(on) { ["bnav", "me", "reload", "calb", "xls", "hlp"].forEach(function (id) { if ($(id)) $(id).hidden = !on; }); $("tabs").style.visibility = on ? "" : "hidden"; }
function gate() {
  chrome(false);
  var em = lg.email || lastMail(), h = '<div class="gate"><div class="gcard"><img src="icons/icon-192.png" alt=""><h1>Social Pulse</h1>';
  if (lg.step === "email") {
    h += '<p>Theo dõi bài đăng, quảng cáo và tin nhắn khách hàng của MANI Dental, MANI Ophthalmic. Vui lòng đăng nhập bằng email công ty.</p>' +
      '<form id="lg-f" autocomplete="on" onsubmit="return false"><label for="lg-email">Email công ty</label><input class="inp" id="lg-email" name="username" type="email" autocomplete="username" placeholder="ten@manimedicalhanoi.com" value="' + esc(em) + '">' +
      '<div class="act"><button class="btn pri" id="lg-go" type="submit"' + (lg.busy ? " disabled" : "") + ">" + (lg.busy ? "Đang gửi mã…" : "Tiếp tục") + "</button></div></form>" +
      '<p class="sm">Lần đầu đăng nhập trên máy này, hệ thống gửi mã 6 số tới email công ty. Sau đó quý vị tạo mật khẩu; từ lần sau chỉ cần email và mật khẩu, máy sẽ ghi nhớ đăng nhập.</p>';
  } else if (lg.step === "pw") {
    h += '<p>Đăng nhập bằng email và mật khẩu đã tạo.</p><form id="lg-f" autocomplete="on" onsubmit="return false">' +
      '<label for="lg-email">Email công ty</label><input class="inp" id="lg-email" name="username" type="email" autocomplete="username" value="' + esc(em) + '">' +
      '<label for="lg-pw">Mật khẩu</label><input class="inp" id="lg-pw" name="password" type="password" autocomplete="current-password" placeholder="Mật khẩu">' +
      '<div class="act"><button class="btn pri" id="lg-go" type="submit"' + (lg.busy ? " disabled" : "") + ">" + (lg.busy ? "Đang đăng nhập…" : "Đăng nhập") + '</button><button class="btn" id="lg-code" type="button">Quên mật khẩu: nhận mã qua email</button></div></form>';
  } else if (lg.step === "code") {
    h += '<p>Mã 6 số đã được gửi tới <b>' + esc(lg.email) + "</b>. Vui lòng kiểm tra hộp thư (kể cả thư rác).</p>" +
      '<label for="lg-c">Mã đăng nhập</label><input class="inp" id="lg-c" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="6 số">' +
      '<div class="act"><button class="btn pri" id="lg-go" type="button"' + (lg.busy ? " disabled" : "") + ">" + (lg.busy ? "Đang kiểm tra…" : "Xác nhận") + '</button><button class="btn" id="lg-back" type="button">Quay lại</button></div>';
  } else {
    h += '<p>Đăng nhập thành công. Vui lòng tạo mật khẩu (ít nhất 8 ký tự) để từ lần sau không cần nhập mã; trình duyệt sẽ đề nghị lưu mật khẩu.</p>' +
      '<form id="lg-f" autocomplete="on" onsubmit="return false"><input type="email" name="username" autocomplete="username" value="' + esc(lg.email) + '" hidden>' +
      '<label for="lg-n1">Mật khẩu mới</label><input class="inp" id="lg-n1" type="password" autocomplete="new-password" placeholder="Ít nhất 8 ký tự">' +
      '<label for="lg-n2">Nhập lại mật khẩu</label><input class="inp" id="lg-n2" type="password" autocomplete="new-password">' +
      '<div class="act"><button class="btn pri" id="lg-go" type="submit"' + (lg.busy ? " disabled" : "") + ">" + (lg.busy ? "Đang lưu…" : "Lưu mật khẩu") + '</button><button class="btn" id="lg-skip" type="button">Để sau</button></div></form>';
  }
  h += '<div class="lgerr">' + esc(lg.err) + "</div></div></div>";
  $("main").innerHTML = h;
  var go = $("lg-go");
  if (lg.step === "email") { go.onclick = lgNext; setTimeout(function () { try { $("lg-email").focus(); } catch (_) {} }, 30); }
  else if (lg.step === "pw") { go.onclick = lgPw; $("lg-code").onclick = function () { lg.email = cleanEmail($("lg-email").value); lgSend(); }; setTimeout(function () { try { ($("lg-email").value ? $("lg-pw") : $("lg-email")).focus(); } catch (_) {} }, 30); }
  else if (lg.step === "code") { go.onclick = lgVerify; $("lg-back").onclick = function () { lg.step = "email"; lg.err = ""; gate(); }; $("lg-c").onkeydown = function (e) { if (e.key === "Enter") lgVerify(); }; setTimeout(function () { try { $("lg-c").focus(); } catch (_) {} }, 30); }
  else { go.onclick = lgSet; $("lg-skip").onclick = function () { finishLogin(); }; setTimeout(function () { try { $("lg-n1").focus(); } catch (_) {} }, 30); }
}
function saveSession(d) { ls(LS_TK, { tk: d.token, exp: d.exp, user: d.user, at: Date.now() }); try { localStorage.setItem(LS_MAIL, lg.email); } catch (_) {} }
function finishLogin() { lg = { step: "email", email: lg.email, busy: false, err: "", d: null }; start(); }
function lgNext() {
  if (lg.busy) return;
  lg.email = cleanEmail($("lg-email").value);
  if (!okEmail(lg.email)) { lg.err = "Vui lòng nhập email công ty: …@manimedicalhanoi.com hoặc …@mani.inc"; gate(); return; }
  lg.err = "";
  if (hasPw(lg.email)) { lg.step = "pw"; gate(); return; }
  lgSend();
}
function lgPw() {
  if (lg.busy) return;
  lg.email = cleanEmail($("lg-email").value); var pw = String($("lg-pw").value || "");
  if (!okEmail(lg.email)) { lg.err = "Vui lòng nhập email công ty."; gate(); return; }
  if (!pw) { lg.err = "Vui lòng nhập mật khẩu, hoặc chọn nhận mã qua email."; gate(); return; }
  lg.busy = true; lg.err = ""; gate();
  hubPost("rhAuthPw", { email: lg.email, pw: pw }).then(function (d) {
    lg.busy = false;
    if (d && d.ok && d.token && d.user) { saveSession(d); setHasPw(lg.email, true); credStore(lg.email, pw, d.user); finishLogin(); return; }
    if (d && d.code === "NOPW") { setHasPw(lg.email, false); lgSend(); return; }
    lg.err = (d && d.error) || "Chưa đăng nhập được."; gate();
  }, function (e) { lg.busy = false; lg.err = "Không kết nối được máy chủ đăng nhập (" + e.message + ")."; gate(); });
}
function lgSend() {
  if (!okEmail(lg.email)) { lg.err = "Vui lòng nhập email công ty."; lg.step = "email"; gate(); return; }
  lg.busy = true; lg.err = ""; gate();
  hub("rhAuthStart", { email: lg.email }).then(function (d) { lg.busy = false; if (d && (d.ok || d.code === "WAIT")) { lg.step = "code"; lg.err = d.ok ? "" : (d.error || ""); } else lg.err = (d && d.error) || "Chưa gửi được mã."; gate(); },
    function (e) { lg.busy = false; lg.err = "Không kết nối được máy chủ đăng nhập (" + e.message + ")."; gate(); });
}
function lgVerify() {
  if (lg.busy) return;
  var code = String(($("lg-c") || {}).value || "").replace(/\D/g, "");
  if (code.length !== 6) { lg.err = "Vui lòng nhập đủ 6 số trong email."; gate(); return; }
  lg.busy = true; lg.err = ""; gate();
  hub("rhAuthVerify", { email: lg.email, code: code }).then(function (d) {
    lg.busy = false;
    if (d && d.ok && d.token && d.user) { saveSession(d); if (d.hasPw) { setHasPw(lg.email, true); finishLogin(); return; } lg.d = d; lg.step = "set"; gate(); return; }
    lg.err = (d && d.error) || "Mã chưa đúng."; gate();
  }, function (e) { lg.busy = false; lg.err = e.message; gate(); });
}
function lgSet() {
  if (lg.busy) return;
  var a = String($("lg-n1").value || ""), b = String($("lg-n2").value || "");
  if (a.length < 8) { lg.err = "Mật khẩu cần ít nhất 8 ký tự."; gate(); return; }
  if (a !== b) { lg.err = "Hai lần nhập mật khẩu chưa giống nhau."; gate(); return; }
  lg.busy = true; lg.err = ""; gate();
  hubPost("rhAuthPwSet", { tk: tk(), pw: a }).then(function (d) {
    lg.busy = false;
    if (d && d.ok) { setHasPw(lg.email, true); credStore(lg.email, a, auth() && auth().user); toast("Đã lưu mật khẩu. Từ lần sau chỉ cần email và mật khẩu."); finishLogin(); return; }
    lg.err = (d && d.error) || "Chưa lưu được mật khẩu."; gate();
  }, function (e) { lg.busy = false; lg.err = e.message; gate(); });
}
/* tự đăng nhập lại im lặng (Chrome / Edge / Android đã lưu mật khẩu) khi phiên trên máy hết hạn */
function silentLogin() {
  if (!(window.PasswordCredential && navigator.credentials && navigator.credentials.get)) return Promise.resolve(false);
  return navigator.credentials.get({ password: true, mediation: "silent" }).then(function (c) {
    if (!c || !c.password || !okEmail(cleanEmail(c.id))) return false;
    lg.email = cleanEmail(c.id);
    return hubPost("rhAuthPw", { email: lg.email, pw: c.password }).then(function (d) { if (d && d.ok && d.token) { saveSession(d); setHasPw(lg.email, true); return true; } return false; }, function () { return false; });
  }, function () { return false; });
}
/* gia hạn phiên: còn < 25 ngày ⇒ phiên mới 30 ngày (mở app ít nhất 1 lần / tháng là không phải đăng nhập lại) */
var RENEW = false;
function renew() {
  var a = auth(); if (!a || RENEW || (a.exp || 0) - Date.now() > 25 * 864e5) return;
  RENEW = true;
  hubPost("rhAuthRenew", { tk: a.tk }).then(function (d) { RENEW = false; var b = auth();
    if (d && d.ok && d.token && b && b.tk === a.tk) ls(LS_TK, { tk: d.token, exp: d.exp, user: Object.assign({}, a.user, d.user), at: a.at || Date.now() }); }, function () { RENEW = false; });
}
setInterval(renew, 6 * 3600000);
function logout() {
  try { localStorage.removeItem(LS_TK); localStorage.removeItem(LS_BOOT); } catch (_) {}
  try { if (navigator.credentials && navigator.credentials.preventSilentAccess) navigator.credentials.preventSilentAccess().catch(function () {}); } catch (_) {}
  closeViewer(true); D = null; CU.d = null; lg = { step: hasPw(lastMail()) ? "pw" : "email", email: lastMail(), busy: false, err: "", d: null }; gate();
}

/* ═════════ dữ liệu + bộ lọc ═════════ */
var D = null, LOADING = false;
var U = Object.assign({ view: "feed", page: "all", g: "all", ad: "all", rk: "", from: "", to: "", sort: "new", q: "" }, ls(LS_UI) || {});
if (!U.rk) U.rk = U.days ? String(U.days) : "28";
if (!U.v20) { U.view = "sum"; U.v20 = 1; U.g = "all"; U.ad = "all"; U.sort = "new"; }
if (U.view === "cust") { U.view = "msg"; U.mseg = "cu"; }
U.pp = U.pp || ""; U.fm = U.fm || ""; U.dm = U.dm || "org"; U.subj = U.subj || ""; U.pq = "";
U.q = "";
function saveUI() { ls(LS_UI, { v13: 1, v20: 1, view: U.view, page: U.page, g: U.g, ad: U.ad, rk: U.rk, from: U.from, to: U.to, sort: U.sort, dm: U.dm, pp: U.pp, fm: U.fm, subj: U.subj, mseg: U.mseg }); }
function pageName(id) { return (D && D.pages && D.pages[id]) || (id === DENT ? "MANI Dental" : "MANI Ophthalmic"); }
function pageCls(id) { return id === DENT ? "dent" : "oph"; }
/* ═════════ khoảng thời gian (v1.2) ═════════ */
function addD(s, n) { var d = pd(s); d.setDate(d.getDate() + n); return dayStr(d); }
function dmy(s) { var d = pd(s); return p2(d.getDate()) + "/" + p2(d.getMonth() + 1) + "/" + d.getFullYear(); }
function fyOf(s) { var d = pd(s); return d.getMonth() >= 8 ? d.getFullYear() : d.getFullYear() - 1; }   // FY bắt đầu tháng 9; FY68 = 09/2026 - 08/2027
function fyName(y) { return "FY" + (y - 1958); }
var QK = [["7", "7 ngày qua"], ["28", "28 ngày qua"], ["90", "90 ngày qua"], ["m0", "Tháng này"], ["m1", "Tháng trước"], ["q0", "Quý này"], ["fy0", "FY này"], ["fy1", "FY trước"], ["365", "12 tháng qua"], ["all", "Toàn bộ dữ liệu"]];
function rangeOf(rk) {
  var t = dayStr(new Date()), d = new Date(), y = d.getFullYear(), m = d.getMonth(), f, to = t, lb, x;
  if (/^\d+$/.test(rk)) { f = addD(t, -(+rk) + 1); lb = rk === "365" ? "12 tháng qua" : rk + " ngày qua"; }
  else if (rk === "m0") { f = y + "-" + p2(m + 1) + "-01"; lb = "Tháng " + (m + 1) + "/" + y; }
  else if (rk === "m1") { x = new Date(y, m - 1, 1); f = dayStr(x); to = addD(y + "-" + p2(m + 1) + "-01", -1); lb = "Tháng " + (x.getMonth() + 1) + "/" + x.getFullYear(); }
  else if (/^ym:/.test(rk)) { x = rk.slice(3); f = x + "-01"; to = addD(dayStr(new Date(+x.slice(0, 4), +x.slice(5, 7), 1)), -1); if (to > t) to = t; lb = "Tháng " + (+x.slice(5, 7)) + "/" + x.slice(0, 4); }
  else if (rk === "q0") { var qm = Math.floor(m / 3) * 3; f = y + "-" + p2(qm + 1) + "-01"; lb = "Quý " + (qm / 3 + 1) + "/" + y; }
  else if (/^fy/.test(rk)) { var fy = /^fy:/.test(rk) ? +rk.slice(3) : fyOf(t) - (+rk.slice(2) || 0); f = fy + "-09-01"; to = addD((fy + 1) + "-09-01", -1); if (to > t) to = t; lb = fyName(fy) + " (09/" + fy + " - 08/" + (fy + 1) + ")"; }
  else if (rk === "all") { f = (D && D.min) || addD(t, -89); lb = "Toàn bộ từ " + dmy(f); }
  else if (rk === "c" && U.from && U.to) { f = U.from; to = U.to; lb = dmy(f) + " - " + dmy(to); }
  else return rangeOf("28");
  var n = Math.round((pd(to) - pd(f)) / 864e5) + 1;
  return { from: f, to: to, label: lb, n: n, pf: addD(f, -n), pt: addD(f, -1), yf: addD(f, -364), yt: addD(to, -364) };
}
function RG() { return rangeOf(U.rk); }
function since() { return RG().from; }
function inR(day, r) { r = r || RG(); return day >= r.from && day <= r.to; }
function reach(p) { return num(p.v) || num(p.im); }
/* v3.3: số NGƯỜI thấy bài (không trùng, tính từ lúc đăng, gồm cả qua quảng cáo). 0 = Meta chưa có số. */
/* Meta chỉ đếm người tiếp cận từ khoảng giữa 04/2025 ⇒ bài đăng trước 05/2025 thiếu số, không hiện */
function ppl(p) { return String(p.d || "") < "2025-05-01" ? 0 : num(p.rc); }
function eng(p) { return num(p.re) + num(p.co) + num(p.sh); }
function postsIn(opt) {
  opt = opt || {}; var r = opt.r || RG();
  return (D && D.posts || []).filter(function (p) {
    if (!inR(String(p.d).slice(0, 10), r)) return false;
    if (U.page !== "all" && p.pg !== U.page) return false;
    if (!opt.allG && U.g !== "all" && p.g !== U.g) return false;
    if (!opt.allAd && U.ad !== "all" && (U.ad === "yes") !== !!p.ad) return false;
    if (!opt.noQ && U.q) { var k = nkey(U.q); if (nkey(p.m).indexOf(k) < 0) return false; }
    return true;
  });
}
function avgBy(list, f) { return list.length ? list.reduce(function (s, p) { return s + f(p); }, 0) / list.length : 0; }
function groupAvg() { var all = postsIn({ allG: true, allAd: true, noQ: true }), o = {};
  ["sp", "ev", "kh"].forEach(function (g) { var a = all.filter(function (p) { return p.g === g; }); o[g] = { n: a.length, reach: avgBy(a, reach), eng: avgBy(a, eng) }; });
  return o; }

function covered() { var r = RG(); return D && D.from && D.to && r.pf >= D.from && r.to <= D.to; }
var PENDING = false;
function paintKeep() { if (!$("shade").hidden) { PENDING = true; return; } var y = window.scrollY; render(); window.scrollTo(0, y); }
function load(fresh, quiet) {
  if (LOADING) return; LOADING = true; spin(true);
  var r = RG(), t = dayStr(new Date()), d90 = addD(t, -89);
  var p = r.to < d90 ? { from: r.pf, to: r.to } : { from: r.pf < d90 ? r.pf : d90, to: t };   // gồm cả kỳ trước để so sánh   // luôn lấy đủ 90 ngày gần nhất khi khoảng chạm hiện tại
  if (fresh) p.fresh = 1;
  api("spBoot", p).then(function (d) {
    LOADING = false; spin(false);
    if (!d || !d.ok) { toast((d && d.error) || "Chưa đọc được dữ liệu."); if (!D) $("main").innerHTML = '<div class="empty">' + esc((d && d.error) || "Chưa đọc được dữ liệu.") + "</div>"; return; }
    var had = !!D; D = d; if (d.ai) setAI(d.ai); if (d.from >= addD(dayStr(new Date()), -89)) ls(LS_BOOT, { at: Date.now(), d: d }); norm();
    if (had) paintKeep(); else render();                                   // v1.9: tải lại ngầm, giữ nguyên chỗ đang xem
    if (quiet) flash("Vừa có số liệu mới từ Facebook");
  }, function (e) { LOADING = false; spin(false); if (auth()) { toast("Không tải được dữ liệu: " + e.message); if (!D) $("main").innerHTML = '<div class="empty">Không tải được dữ liệu (' + esc(e.message) + ').<br><br><button class="btn" id="retry">Thử lại</button></div>'; var r = $("retry"); if (r) r.onclick = function () { load(true); }; } });
}
function spin(on) { var s = $("sync"); s.hidden = false; s.textContent = on ? "Đang cập nhật…" : syncLabel(); s.classList.toggle("busy", !!on);
  s.title = D && D.sync ? "Lấy số liệu Facebook gần nhất: " + (D.sync.quick || D.sync.at) + ". Máy chủ lấy bài mới 15 phút / lần (6h - 22h), số liệu trang mỗi giờ. Meta cập nhật số lượt xem chậm 15 phút đến vài giờ." : ""; }
function norm() { if (D && D.posts) D.posts.forEach(function (p) { p._pd = null; p.g = grp(p); }); }

/* ═════════ khung ═════════ */
function warnBox() {
  var w = (D.warn || []).filter(function (x) { return /quyền trang/i.test(x); });
  if (!w.length) return "";
  var names = Object.keys(D.pages || {}).filter(function (id) { return w.join(" ").indexOf(id) >= 0; }).map(pageName);
  return '<div class="note">Chưa đọc được dữ liệu của <b>' + esc(names.join(", ") || "một trang") + "</b>: khoá Meta chưa được cấp quyền trang này. Admin lấy lại khoá và tích đủ 2 trang.</div>";
}
/* ═════════ BẢNG TIN ═════════ */
function mediaHTML(p) {
  var md = p.md || {}, im = md.im || [], t = md.t;
  if (t === "video" && md.p) return '<button class="media" data-open="' + esc(p.id) + '" aria-label="Xem video"><img loading="lazy" src="' + esc(md.p) + '" alt=""><span class="play">' + ic("play", 30) + '</span><span class="vbadge">Video' + (num(p.vv) ? " · " + nk(p.vv) + " lượt xem" : "") + "</span></button>";
  if (im.length > 1) {
    var show = im.slice(0, 4);
    return '<button class="media grid2" data-open="' + esc(p.id) + '" aria-label="Xem album">' + show.map(function (s, i) {
      return '<div class="' + (i === 3 && im.length > 4 ? "plus" : "") + '"><img loading="lazy" src="' + esc(s) + '" alt="">' + (i === 3 && im.length > 4 ? "<span>+" + (im.length - 4) + "</span>" : "") + "</div>";
    }).join("") + "</button>";
  }
  if (md.p) return '<button class="media" data-open="' + esc(p.id) + '" aria-label="Xem ảnh"><img loading="lazy" src="' + esc(md.p) + '" alt=""></button>';
  return "";
}
function adHTML(p, full) {
  var a = p.ad; if (!a) return "";
  return '<div class="adbox"><div><span>Chi phí QC</span><b>' + money(a.sp) + '</b></div><div><span>Tiếp cận trả phí</span><b>' + nk(a.re) + "</b></div>" +
    '<div><span>Nhấp từ QC</span><b>' + nk(a.cl) + '</b></div><div><span>Chi phí / người</span><b>' + (num(a.re) ? money(num(a.sp) / num(a.re)) : "·") + "</b></div>" +
    (a.c ? '<div class="cp">Chiến dịch: ' + esc(a.c) + "</div>" : "") + "</div>";
}
function rw(a, b) { return '<div class="rw"><span>' + esc(a) + "</span><b>" + b + "</b></div>"; }
function wirePosts() {
  document.querySelectorAll("#main [data-open]").forEach(function (b) { b.onclick = function () { openPost(b.getAttribute("data-open")); }; });
  document.querySelectorAll("#main [data-more]").forEach(function (b) { b.onclick = function () { var m = b.previousElementSibling; m.classList.remove("cl"); b.remove(); }; });
}

/* ═════════ xem bài: ảnh / album / video + mọi số liệu ═════════ */
var VW = { p: null, i: 0 };
function openPost(id) {
  var p = (D.posts || []).filter(function (x) { return x.id === id; })[0] || calFind(id); if (!p) return;
  VW = { p: p, i: 0 }; drawViewer();
  document.body.style.overflow = "hidden";
  history.pushState({ sp: "post" }, "", "#bai=" + encodeURIComponent(id));
}
function closeViewer(fromPop) { $("shade").hidden = true; $("shade").innerHTML = ""; $("shade").classList.remove("cps"); document.body.style.overflow = ""; if (!fromPop && history.state && history.state.sp === "post") history.back();
  if (PENDING) { PENDING = false; setTimeout(paintKeep, 30); } }
window.addEventListener("popstate", function () { if (!$("shade").hidden) closeViewer(true); });
document.addEventListener("keydown", function (e) {
  if ($("shade").hidden) return;
  if (e.key === "Escape") closeViewer();
  if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1);
});
function imgs(p) { var md = p.md || {}; var a = (md.im || []).slice(); if (!a.length && md.p) a = [md.p]; return a; }
function step(d) { var a = imgs(VW.p); if (a.length < 2 || (VW.p.md || {}).t === "video") return; VW.i = (VW.i + d + a.length) % a.length; drawViewer(); }
function drawViewer() {
  var p = VW.p, md = p.md || {}, a = imgs(p), GA = groupAvg(), media;
  if (md.t === "video" && p.u) {
    media = '<iframe src="https://www.facebook.com/plugins/video.php?href=' + encodeURIComponent(p.u) + '&show_text=false&autoplay=true" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share" allowfullscreen title="Video"></iframe>';
  } else if (a.length) {
    media = '<img src="' + esc(a[VW.i]) + '" alt="">' + (a.length > 1 ? '<button class="vnav l" id="vl" aria-label="Ảnh trước">' + ic("left", 20) + '</button><button class="vnav r" id="vr" aria-label="Ảnh sau">' + ic("right", 20) + '</button><span class="vcount">' + (VW.i + 1) + " / " + a.length + "</span>" : "");
  } else media = '<div class="noimg" style="background:none;color:#C9D3DC">Bài chỉ có chữ</div>';
  var r = reach(p), x = GA[p.g] && GA[p.g].reach ? r / GA[p.g].reach : 0;
  var h = '<div class="viewer" role="dialog" aria-modal="true"><div class="vmedia">' + media + "</div>" +
    '<div class="vside"><div class="ph"><div class="av ' + pageCls(p.pg) + '">' + esc(initials(pageName(p.pg))) + '</div><div class="who"><b>' + esc(pageName(p.pg)) + "</b><span>" + esc(when(p.d)) + "</span></div></div>" +
    '<div class="ph" style="padding-top:0"><div class="tags" style="margin-left:0;justify-content:flex-start"><span class="tg ' + p.g + '">' + GN[p.g] + "</span>" + (p.ad ? '<span class="tg ad">Quảng cáo</span>' : '<span class="tg fm">Tự nhiên</span>') + '<span class="tg fm">' + esc(FM[md.t] || md.t || "Chữ") + "</span></div></div>" +
    (function () { var c = vchips(p); return c ? '<div class="vrate">' + c + "</div>" : ""; })() +
    (function () { var L = labOf(p), pr = prods(p); if (!(L && L[3]) && !pr.length) return "";
      return '<div class="labs">' + (L && L[3] ? '<div class="lb1">' + ic("info", 13) + "<span>Tóm tắt nội dung</span></div><p>" + esc(L[3]) + "</p>" : "") +
        (pr.length ? '<div class="lbp"><span>Sản phẩm</span>' + pr.map(function (c) { return "<i>" + esc(PNAME[c] || c) + "</i>"; }).join("") + "</div>" : "") + "</div>"; })() +
    (p.m ? '<div class="msg">' + esc(p.m) + "</div>" : "") +
    '<div class="vgrid">' + vg(n0(r), "Lượt xem") + (ppl(p) ? vg(n0(ppl(p)), "Người tiếp cận") : "") + vg(n0(p.re), "Cảm xúc") + vg(n0(p.co), "Bình luận") + vg(n0(p.sh), "Chia sẻ") + vg(n0(p.cl), "Nhấp") +
    (num(p.vv) ? vg(n0(p.vv), "Lượt xem video") : "") + vg(pct(eng(p), r), "Tỷ lệ tương tác") +
    (x ? vg((x >= 1 ? "×" + x.toFixed(1).replace(".", ",") : Math.round(x * 100) + "%"), "So với TB nhóm " + GN[p.g]) : "") +
    (p.cs ? vg(n0(p.cs[1]), "Bình luận chưa trả lời") : "") + "</div>" + adHTML(p, 1) +
    '<div class="pf">' + (p.u ? '<a href="' + esc(p.u) + '" target="_blank" rel="noopener">' + ic("ext", 14) + "Mở trên Facebook</a>" : "") + "</div></div>" +
    '<button class="vclose" id="vx" aria-label="Đóng">' + ic("close", 18) + "</button></div>";
  var s = $("shade"); s.innerHTML = h; s.hidden = false;
  s.onclick = function (e) { if (e.target === s) closeViewer(); };
  $("vx").onclick = function () { closeViewer(); };
  if ($("vl")) { $("vl").onclick = function () { step(-1); }; $("vr").onclick = function () { step(1); }; }
}
function vg(v, t) { return "<div><b>" + v + "</b><span>" + esc(t) + "</span></div>"; }

/* ═════════ HIỆU QUẢ ═════════ */
function rowsBetween(f, t) { return (D.page || []).filter(function (r) { return r[0] >= f && r[0] <= t && (U.page === "all" || r[1] === U.page); }); }
function pageRows() { var r = RG(); return rowsBetween(r.from, r.to); }
function prevPageRows() { var r = RG(); return rowsBetween(r.pf, r.pt); }
function yearPageRows() { var r = RG(); return rowsBetween(r.yf, r.yt); }
function covers(rows, f, t) { var n = Math.round((pd(t) - pd(f)) / 864e5) + 1, s = {}; rows.forEach(function (x) { s[x[0]] = 1; }); return Object.keys(s).length >= n * 0.8; }
function sumCol(rows, i) { return rows.reduce(function (s, r) { return s + num(r[i]); }, 0); }
function delta(a, b, lb) { if (!b) return ""; return dpill(a, b, false, lb || "so kỳ trước"); }
/* v2.3: mũi tên tăng / giảm + % (màu theo tốt / chưa tốt, có chữ ⇒ không chỉ dựa vào màu) */
var ARW = { up: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 2.2 10.2 8H1.8z"/></svg>', down: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 9.8 1.8 4h8.4z"/></svg>' };
function dpill(cur, prev, inverse, lbl) {
  if (prev == null || prev === "") return "";
  if (!prev) return cur ? '<span class="dl"><em class="dp mut">Mới</em><small>' + esc(lbl || "kỳ trước chưa có số liệu") + "</small></span>" : "";
  var x = (cur - prev) * 100 / prev, r = Math.abs(x), good = inverse ? x <= 0 : x >= 0;
  var t = r >= 1000 ? "×" + (cur / prev).toFixed(0) : (r >= 10 ? Math.round(r) : Math.round(r * 10) / 10).toString().replace(".", ",") + "%";
  if (r < 2) return '<span class="dl"><em class="dp mut">≈ 0%</em><small>' + esc(lbl || "so với kỳ trước") + "</small></span>";
  return '<span class="dl" title="' + (x >= 0 ? "Tăng " : "Giảm ") + esc(t) + " " + esc(lbl || "so với kỳ trước") + '"><em class="dp ' + (good ? "up" : "down") + '">' + ARW[x >= 0 ? "up" : "down"] + t + "</em><small>" + esc(lbl || "so với kỳ trước") + "</small></span>";
}
/* v2.3: biểu đồ nhỏ (1 màu) theo ngày / tuần / tháng của khoảng đang xem; m = {ngày: giá trị} */
function serOf(m, rg) {
  rg = rg || RG(); var n = Math.round((pd(rg.to) - pd(rg.from)) / 864e5) + 1, unit = n > 400 ? "m" : n > 120 ? "w" : "d", o = {}, keys = [];
  if (n > 1500) return [];
  for (var d = rg.from, g = 0; d <= rg.to && g < 1600; d = addD(d, 1), g++) { var k = unit === "m" ? d.slice(0, 7) : unit === "w" ? monOf(d) : d; if (!(k in o)) { o[k] = 0; keys.push(k); } o[k] += num(m[d]); }
  return keys.map(function (k) { return o[k]; });
}
function spark(vals) {
  if (!vals || vals.length < 3 || !vals.some(function (v) { return v > 0; })) return "";
  var mx = Math.max.apply(null, vals) || 1, n = vals.length, pts = vals.map(function (v, i) { return (i * 100 / (n - 1)).toFixed(1) + "," + (27 - v / mx * 24).toFixed(1); });
  return '<svg class="spk" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><path d="M0,30 L' + pts.join(" L") + ' L100,30Z" class="a"/><path d="M' + pts.join(" L") + '" class="l" vector-effect="non-scaling-stroke"/></svg>';
}
function dayMap(list, dayF, valF) { var m = {}; list.forEach(function (x) { var d = dayF(x); m[d] = (m[d] || 0) + valF(x); }); return m; }
/* v3.0: người xem trang = số người KHÁC NHAU mỗi ngày ⇒ không được cộng các ngày (tháng 11/2026 cộng ra 693.530 — 1 người bị đếm lại mỗi ngày). Dùng trung bình / ngày. */
function nDays(rows) { var o = {}; rows.forEach(function (r) { o[r[0]] = 1; }); return Object.keys(o).length; }
function pvAvg(rows) { var n = nDays(rows); return n ? sumCol(rows, 6) / n : 0; }
/* lượt xem tự nhiên của bài = lượt xem − lượt hiển thị do quảng cáo của chính bài (Meta tính lượt xem gồm cả quảng cáo) */
function orgV(p) { return Math.max(0, reach(p) - (p.ad ? num(p.ad.im) : 0)); }
function paidV(p) { return Math.min(reach(p), p.ad ? num(p.ad.im) : 0); }
function miniImg(p) { var s = p.md && (p.md.p || (p.md.im || [])[0]); return s ? '<img loading="lazy" src="' + esc(s) + '" alt="">' : '<div class="ph0"></div>'; }
/* gom số liệu ngày ⇒ tuần / tháng khi khoảng dài (dễ nhìn) */
function bucket(days, rg, avgI) {
  var unit = rg.n > 400 ? "tháng" : rg.n > 120 ? "tuần" : "ngày", v = {}, cnt = {};
  Object.keys(days).forEach(function (d) {
    var k = d; if (unit === "tháng") k = d.slice(0, 7); else if (unit === "tuần") { var x = pd(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); k = dayStr(x); }
    var o = v[k] || (v[k] = days[d].map(function () { return 0; })); days[d].forEach(function (n, i) { o[i] += n; }); cnt[k] = (cnt[k] || 0) + 1;
  });
  if (avgI) Object.keys(v).forEach(function (k) { avgI.forEach(function (i) { v[k][i] = v[k][i] / cnt[k]; }); });   // v3.0: lượt xem / ngày ⇒ trung bình trong tuần / tháng
  return { unit: unit, v: v, keys: Object.keys(v).sort(), fmt: unit === "tháng" ? function (k) { return k.slice(5, 7) + "/" + k.slice(2, 4); } : unit === "tuần" ? function (k) { return "Tuần " + ddmm(k); } : ddmm };
}
function lineChart(keys, series, colors, fmt) {
  fmt = fmt || ddmm;
  if (!keys.length) return '<div class="empty">Chưa có số liệu theo ngày.</div>';
  var W = 760, H = 200, pl = 44, pr = 10, pt = 10, pb = 24, n = keys.length;
  var max = Math.max.apply(null, series[0].concat([1])), max2 = Math.max.apply(null, series[1].concat([1]));
  var x = function (i) { return pl + (n === 1 ? (W - pl - pr) / 2 : i * (W - pl - pr) / (n - 1)); };
  var y = function (v, m) { return pt + (H - pt - pb) * (1 - v / m); };
  var bw = Math.max(2, (W - pl - pr) / n * 0.62);
  var bars = series[0].map(function (v, i) { return '<rect x="' + (x(i) - bw / 2) + '" y="' + y(v, max) + '" width="' + bw + '" height="' + (H - pb - y(v, max)) + '" rx="2" fill="' + colors[0] + '" opacity=".55"><title>' + fmt(keys[i]) + ": " + n0(v) + "</title></rect>"; }).join("");
  var line = series[1].map(function (v, i) { return (i ? "L" : "M") + x(i).toFixed(1) + " " + y(v, max2).toFixed(1); }).join(" ");
  var grid = [0, .5, 1].map(function (f) { var yy = pt + (H - pt - pb) * (1 - f); return '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + yy + '" y2="' + yy + '" stroke="#EEF1F5"/><text x="' + (pl - 6) + '" y="' + (yy + 4) + '" text-anchor="end" font-size="10" fill="#97A4AF">' + nk(max * f) + "</text>"; }).join("");
  var lab = keys.map(function (k, i) { return i % Math.ceil(n / 8) ? "" : '<text x="' + x(i) + '" y="' + (H - 6) + '" text-anchor="middle" font-size="10" fill="#97A4AF">' + fmt(k) + "</text>"; }).join("");
  return '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Biểu đồ theo ngày">' + grid + bars + '<path d="' + line + '" fill="none" stroke="' + colors[1] + '" stroke-width="2"/>' + lab + "</svg>";
}

/* ═════════ QUẢNG CÁO ═════════ */
function renderAds() {
  var rg = RG();
  var rows = (D.ads || []).filter(function (r) { return inR(r[0], rg); });
  var sp = sumCol(rows, 4), reachS = sumCol(rows, 6), im = sumCol(rows, 7), cl = sumCol(rows, 9), res = sumCol(rows, 10);
  var camp = {}; rows.forEach(function (r) { var c = camp[r[2]] || (camp[r[2]] = { name: r[3], sp: 0, re: 0, im: 0, cl: 0, n: 0, type: r[11], warn: "", last: "" });
    c.sp += num(r[4]); c.re += num(r[6]); c.im += num(r[7]); c.cl += num(r[9]); c.n += num(r[10]); if (r[12]) c.warn = r[12]; if (r[0] > c.last) c.last = r[0]; if (r[11]) c.type = r[11]; });
  var cs = Object.keys(camp).map(function (k) { return camp[k]; }).sort(function (a, b) { return b.sp - a.sp; });
  var prv = (D.ads || []).filter(function (r) { return r[0] >= rg.pf && r[0] <= rg.pt; });
  var SA = adSum(rg, function () { if (U.view === "ads") paintKeep(); }), reR = 0, fqR = 0;   // v3.0: tiếp cận thật cả khoảng (Meta không đếm trùng)
  if (SA) { (SA.acct.length ? SA.acct : SA.camps).forEach(function (x) { reR += num(x.re); }); fqR = reR ? im / reR : 0; }
  var h = '<div class="vhead"><div><h2>Quảng cáo</h2><p class="lead">Chi phí và kết quả các chiến dịch quảng cáo trên Facebook trong khoảng thời gian đã chọn. <button class="lk" data-help="ads">Cách đọc chỉ số quảng cáo</button></p></div></div><div class="fbar">' + rangeBtn() + '</div>' +
    '<div class="kpis k3">' + tile("Chi phí", money(sp), chg(sp, sumCol(prv, 4), true), "Tổng tiền đã chi cho quảng cáo") + tile("Kết quả", nk(res), chg(res, sumCol(prv, 10)), "Tin nhắn, lượt nhấp hoặc khách để lại thông tin, theo mục tiêu chiến dịch") +
    tile("Chi phí cho 1 kết quả", res ? money(sp / res) : "·", "", "Càng thấp càng tốt") + tile("Người tiếp cận", SA ? nk(reR) : "…", "", SA ? "Số người khác nhau đã thấy quảng cáo trong cả khoảng (Meta tính, không đếm trùng). Mỗi người thấy TB " + String(fqR.toFixed(1)).replace(".", ",") + " lần." : "Đang lấy số từ Meta") +
    tile("Lượt hiển thị", nk(im), "", "Số lần quảng cáo xuất hiện") + tile("Lượt nhấp", nk(cl), "", "Số lần người xem bấm vào quảng cáo") + "</div>";
  var dy = {}; rows.forEach(function (r) { var o = dy[r[0]] || (dy[r[0]] = [0, 0]); o[0] += num(r[4]); o[1] += num(r[9]); });
  var B = bucket(dy, rg), keys = B.keys;
  h += '<div class="two">' + chartCard("Chi phí quảng cáo theo " + B.unit, B, 0, "đ", 1) + chartCard("Nhấp theo " + B.unit, B, 1, "nhấp") + "</div>";
  h += '<div class="card pad" style="margin-bottom:16px"><h3>Chiến dịch</h3><div class="tscroll"><table class="tb"><tr><th>Chiến dịch</th><th class="n">Chi phí</th><th class="n">Hiển thị</th><th class="n">Tần suất TB</th><th class="n">Nhấp</th><th class="n">CTR</th><th class="n">Kết quả</th><th class="n">Chi phí / KQ</th><th>Ngày gần nhất</th></tr>' +
    (cs.length ? cs.map(function (c) { return "<tr><td>" + esc(c.name) + (c.warn ? ' <span class="warn">' + esc(c.warn) + "</span>" : "") + '</td><td class="n">' + money(c.sp) + '</td><td class="n">' + nk(c.im) + '</td><td class="n">' + (c.re ? (c.im / c.re).toFixed(1).replace(".", ",") : "·") + '</td><td class="n">' + nk(c.cl) + '</td><td class="n">' + pct(c.cl, c.im) + '</td><td class="n">' + (c.n ? nk(c.n) : "·") + '</td><td class="n">' + (c.n ? money(c.sp / c.n) : "·") + "</td><td>" + ddmm(c.last) + "</td></tr>"; }).join("")
      : '<tr><td colspan="9" class="empty">Không có quảng cáo trong khoảng này.</td></tr>') + "</table></div></div>";
  var fm = rg.from.slice(0, 7), tm = rg.to.slice(0, 7), bk = {};
  (D.br || []).forEach(function (b) { if (b.length === 7) b = [""].concat(b); if (b[0] && (b[0] < fm || b[0] > tm)) return; var k = b[1] + "|" + b[2], o = bk[k] || (bk[k] = [b[1], b[2], 0, 0, 0, 0, 0]); for (var i = 3; i < 8; i++) o[i - 1] += num(b[i]); });
  var br = Object.keys(bk).map(function (k) { return bk[k]; }), ag = br.filter(function (b) { return b[0] !== "Tỉnh"; }).sort(function (a, b) { return b[4] - a[4]; }).slice(0, 10), pv = br.filter(function (b) { return b[0] === "Tỉnh"; }).sort(function (a, b) { return b[4] - a[4]; }).slice(0, 10);
  function brBars(list) { var m = Math.max.apply(null, list.map(function (b) { return num(b[4]); }).concat([1]));
    return list.length ? list.map(function (b) { return '<div class="mbar"><span title="' + esc(b[1]) + '">' + esc(b[1].replace(" · female", " · nữ").replace(" · male", " · nam").replace(" · unknown", " · không rõ")) + '</span><div class="bar"><i style="width:' + (num(b[4]) / m * 100) + '%"></i></div><b>' + nk(b[4]) + "</b></div>"; }).join("") : '<p class="sm">Chưa có số liệu.</p>'; }
  h += '<div class="two"><div class="card pad"><h3>Hiển thị theo tuổi · giới <small>(theo tháng ' + (fm === tm ? fm.slice(5) + "/" + fm.slice(0, 4) : fm.slice(5) + "/" + fm.slice(2, 4) + " - " + tm.slice(5) + "/" + tm.slice(2, 4)) + ')</small></h3>' + brBars(ag) + '</div><div class="card pad"><h3>Hiển thị theo tỉnh</h3>' + brBars(pv) + "</div></div>";
  var ap = postsIn({ allG: true, allAd: true, noQ: true }).filter(function (p) { return p.ad; }).sort(function (a, b) { return num(b.ad.sp) - num(a.ad.sp); });
  h += '<div class="card pad"><h3>Bài được chạy quảng cáo</h3>' + (ap.length ? ap.map(function (p) {
    return '<div class="mini" data-open="' + esc(p.id) + '">' + miniImg(p) + '<div style="flex:1;min-width:0"><div class="t">' + esc(String(p.m || "").slice(0, 140)) + '</div><div class="m">' + ddmm(p.d) + ' · <span style="color:' + GC[p.g] + '">' + GN[p.g] + "</span> · " + esc(p.ad.c || "") + '</div></div><div style="text-align:right"><b>' + money(p.ad.sp) + '</b><div class="m">' + nk(p.ad.re) + " tiếp cận</div></div></div>";
  }).join("") : '<p class="sm">Không có bài nào được chạy quảng cáo trong khoảng này.</p>') + "</div>";
  $("main").innerHTML = h; wireFilters(); wirePosts(); wireHelpLinks();
}

/* ═════════ v1.4 · NHÓM SẢN PHẨM MMH (theo bảng nhóm dùng chung của hệ thống thầu: mmh-backend ▸ MMH_WatchSuspect.gs ▸ WTQ_GROUPS) ═════════ */
var PRODS = [
  ["NK-TRAM-TAY", "nk", "Trâm nội nha cầm tay", /\b[kh][\s-]?files?\b|trâm tay|trâm gai|\breamers?\b|d[\s-]?finders?|glide finder|flare file|flexile|rt files?|o[\s-]?files?|micro files?|broach/i],
  ["NK-TRAM-MAY", "nk", "Trâm máy JIZAI và dụng cụ máy nội nha", /jizai|trâm máy|endo ?compath|engine reamer|gates|peeso|super files?|u[\s-]?files?|niti/i],
  ["NK-TRAM-BIT", "nk", "Dụng cụ trám bít ống tủy", /lentulo|paste carrier|spreader|plugger|trám bít/i],
  ["NK-MUI-KHOAN", "nk", "Mũi khoan nha khoa (DIA-BURS, Carbide, IPR)", /dia[\s-]?burs?|mũi khoan|carbide|1559|ipr[\s-]?01|mài kẽ|surgical burs?|mi burs?|stainless burs?/i],
  ["NK-CHI", "nk", "Chỉ khâu nha khoa", null],
  ["NK-COMPOSITE", "nk", "Composite ManiFill (MMG)", /composite|manifill|flow v\b|hybrid ease|micro hybrid|bulk fill|smart shade/i],
  ["NK-KEO-DAN", "nk", "Keo dán ManiBond (MMG)", /mani ?bond|keo dán|bonding|bond 7/i],
  ["NK-TAY-TRANG", "nk", "Tẩy trắng răng ManiShine (MMG)", /tẩy trắng|manishine|whitening|bleach|active white|remin care|gingiva guard/i],
  ["MK-DAO", "mk", "Dao phẫu thuật nhãn khoa", /dao (phẫu thuật |mổ )?nhãn khoa|dao rạch|keratome|\bmvr\b|\bmst\b|\bmsl\b|\bmss\b|\bmsp\b|\bmcu\b|\bmrs\b|\bmgl\b|\bmdp\b|dao 15|lưỡi liềm|crescent|slit knife|dao golf|dao tạo rãnh|dao mổ mắt/i],
  ["MK-CHI", "mk", "Chỉ khâu nhãn khoa", null],
  ["MK-TROCAR", "mk", "Trocar cắt dịch kính", /trocar/i],
  ["MK-KEP", "mk", "Kìm vi phẫu nhãn khoa", /kìm vi phẫu|micro ?forceps?|bóc màng/i],
  ["MK-MOC-BE", "mk", "Móc mở vùng bè", /móc mở vùng bè|trabeculotomy|vùng bè/i],
  ["NG-MANIPLER", "ng", "Kìm đính da Manipler", /manipler|kìm đính da|ghim (khâu )?da|dập ghim/i],
  ["NG-KIM", "ng", "Kim khâu Eyeless và kim thép", /eyeless|kim phẫu thuật|kim khâu|cosmo wire/i]
];
var SPEC = { nk: "Nha khoa", mk: "Nhãn khoa", ng: "Ngoại khoa" };
var CHI_RE = /chỉ (khâu|phẫu thuật|liền kim)|\bsutures?\b|\b(8|9|10)-0\b|nylon|virgin silk|polyester|polypropylene|\bpga\b/i;
var PNAME = {}; PRODS.forEach(function (x) { PNAME[x[0]] = x[2]; });
function prodOf(m, pg) {
  if (m == null) return [];
  var out = [];
  PRODS.forEach(function (x) { if (x[3] && x[3].test(m)) out.push(x[0]); });
  if (CHI_RE.test(m)) out.push(pg === DENT && !/nhãn khoa|giác mạc|\bmắt\b/i.test(m) ? "NK-CHI" : "MK-CHI");
  return out;
}
/* v1.9: nhãn do Claude gắn (máy chủ SP_Label.gs ▸ D.lab[id] = [chủ đề, góc, sản phẩm, tóm tắt]); chưa có nhãn ⇒ đoán theo từ khoá như cũ */
function labOf(p) { return D && D.lab && p && D.lab[p.id] || null; }
function prods(p) { if (!p._pd) { var L = labOf(p); p._pd = L ? (L[2] ? L[2].split(",").filter(function (c) { return PNAME[c]; }) : []) : prodOf(p.m, p.pg); } return p._pd; }
function grp(p) { var L = labOf(p); if (L && GN[L[0]]) return L[0]; return p.g === "kh" && prods(p).length ? "sp" : p.g; }       // bài có tên sản phẩm MMH ⇒ nhóm Sản phẩm
function fmt(p) { return (p.md && p.md.t) || p.t || "text"; }

/* ═════════ v1.4 · MỨC THƯỜNG CỦA CHÍNH TRANG (dữ liệu 365 ngày) ⇒ 4 mức (VS) ═════════ */
function baseRows() {
  if (D._base) return D._base;
  var B = (D.base || []).map(function (r) { var L = D.lab && D.lab[r[0]]; return { id: r[0], pg: r[1], d: r[2], t: r[3], v: num(r[4]), re: num(r[5]), co: num(r[6]), sh: num(r[7]), cl: num(r[8]), g: L && GN[L[0]] ? L[0] : r[10], sp: num(r[11]), are: num(r[12]), an: num(r[13]), m: r[14], ai: num(r[15]) }; });
  if (!B.length) B = (D.posts || []).map(function (p) { return { id: p.id, pg: p.pg, d: p.d, t: fmt(p), v: reach(p), re: num(p.re), co: num(p.co), sh: num(p.sh), cl: num(p.cl), g: p.g, sp: p.ad ? num(p.ad.sp) : 0, are: p.ad ? num(p.ad.re) : 0, an: p.ad ? num(p.ad.n) : 0, m: p.m, ai: p.ad ? num(p.ad.im) : 0 }; });
  return (D._base = B);
}
function pctl(a, q) { if (!a.length) return 0; var b = a.slice().sort(function (x, y) { return x - y; }), i = (b.length - 1) * q, lo = Math.floor(i); return b[lo] + (b[Math.min(lo + 1, b.length - 1)] - b[lo]) * (i - lo); }
function band(arr) { return arr.length >= 6 ? { p25: pctl(arr, .25), p50: pctl(arr, .5), p75: pctl(arr, .75), n: arr.length } : null; }
/* inv = số càng thấp càng tốt (chi phí) */
/* v2.4: chữ đánh giá nói rõ nghĩa (người dùng: "Cao / Thấp" khó hiểu) — 4 mức: 1/4 tốt nhất · trên mức thường · dưới mức thường · 1/4 kém nhất */
var VS = {
  reach: ["Rất thu hút", "Thu hút", "Thu hút vừa", "Ít thu hút"],
  eng: ["Tương tác rất tốt", "Tương tác tốt", "Tương tác vừa", "Ít tương tác"],
  click: ["Nhấp rất nhiều", "Nhấp tốt", "Nhấp vừa", "Ít người nhấp"],
  res: ["Ra kết quả rất tốt", "Ra kết quả tốt", "Ra kết quả vừa", "Ít kết quả"],
  gen: ["Vượt trội", "Trên mức thường", "Dưới mức thường", "Thấp hơn nhiều"],
  cost: ["Rẻ hơn nhiều", "Rẻ hơn mức thường", "Đắt hơn mức thường", "Đắt hơn nhiều"]
};
function verdict(v, bd, inv, set) {
  if (!bd || v == null || !isFinite(v)) return { k: "na", t: "Chưa đủ dữ liệu so" };
  var w = VS[set] || (inv ? VS.cost : VS.gen);
  var hi = inv ? v <= bd.p25 : v >= bd.p75, mid = inv ? v <= bd.p50 : v >= bd.p50, lo = inv ? v > bd.p75 : v < bd.p25;
  return hi ? { k: "up", t: w[0] } : mid ? { k: "ok", t: w[1] } : lo ? { k: "lo", t: w[3] } : { k: "mid", t: w[2] };
}
function vchip(vd) { return '<span class="vd ' + vd.k + '">' + esc(vd.t) + "</span>"; }
function baseFor(f) { var pg = U.page; return baseRows().filter(function (b) { return (pg === "all" || b.pg === pg) && (!f || f(b)); }); }
function bER(b) { return b.v ? (b.re + b.co + b.sh) / b.v : 0; }
function pctS(x) { return (x * 100 >= 10 ? Math.round(x * 100) : Math.round(x * 1000) / 10).toString().replace(".", ",") + "%"; }

/* ═════════ quảng cáo cả khoảng (máy chủ gọi thẳng Meta: tiếp cận không đếm trùng ⇒ MIR đúng) ═════════ */
var ADS = { key: "", d: null, busy: false };
function adSum(rg, cb) {
  var k = rg.from + "|" + rg.to + "|" + (D && D.gen || "");
  if (ADS.key === k && ADS.d) return ADS.d;
  if (!ADS.busy && auth()) { ADS.busy = true; api("spAdSum", { from: rg.from, to: rg.to }).then(function (r) { ADS.busy = false; if (r && r.ok) { ADS.key = k; ADS.d = r; if (cb) cb(); } }, function () { ADS.busy = false; }); }
  return null;
}
/* MIR theo cách MMH: Event / Product theo tên chiến dịch (d.m.yyyy - Event|Product - …) */
function campKind(n) { return /\bevent\b|sự kiện|workshop|hội thảo|webinar/i.test(n) ? "Event" : /\bproduct\b|sản phẩm/i.test(n) ? "Product" : "Khác"; }

/* ═════════ đọc nhanh chỉ số ═════════ */
/* ═════════ nhận định tự động (quy tắc, có số bài làm căn cứ) ═════════ */
function insights(P, PP, rg) {
  var L = [], sum = function (a, f) { return a.reduce(function (s, x) { return s + f(x); }, 0); };
  if (!P.length) return L;
  var rc = sum(P, reach), rcP = sum(PP, reach);
  if (PP.length) { var d = rcP ? (rc - rcP) / rcP : 0; L.push((d >= 0 ? "Tổng lượt xem bài tăng " : "Tổng lượt xem bài giảm ") + Math.abs(Math.round(d * 100)) + "% so với kỳ trước (" + P.length + " bài, kỳ trước " + PP.length + " bài)."); }
  // nhóm
  var G = {}; P.forEach(function (p) { var g = grp(p), o = G[g] || (G[g] = { n: 0, r: 0, e: 0 }); o.n++; o.r += reach(p); o.e += eng(p); });
  var gs = Object.keys(G).filter(function (g) { return G[g].n >= 2; });
  if (gs.length >= 2) { gs.sort(function (a, b) { return G[b].r / G[b].n - G[a].r / G[a].n; }); var a = G[gs[0]], b = G[gs[gs.length - 1]];
    L.push("Bài " + GN[gs[0]] + " có lượt xem TB " + nk(a.r / a.n) + " / bài, gấp " + (a.r / a.n / Math.max(1, b.r / b.n)).toFixed(1).replace(".", ",") + " lần nhóm " + GN[gs[gs.length - 1]] + " (" + a.n + " và " + b.n + " bài)."); }
  // định dạng
  var F = {}; P.forEach(function (p) { var t = fmt(p), o = F[t] || (F[t] = { n: 0, r: 0, e: 0 }); o.n++; o.r += reach(p); o.e += eng(p); });
  var fs = Object.keys(F).filter(function (t) { return F[t].n >= 2; }).sort(function (a, b) { return F[b].r / F[b].n - F[a].r / F[a].n; });
  if (fs.length >= 2) L.push("Định dạng " + (FM[fs[0]] || fs[0]) + " lan toả tốt nhất: " + nk(F[fs[0]].r / F[fs[0]].n) + " lượt xem / bài, " + (FM[fs[fs.length - 1]] || fs[fs.length - 1]) + " thấp nhất: " + nk(F[fs[fs.length - 1]].r / F[fs[fs.length - 1]].n) + ".");
  // bài nổi bật so với mức thường
  var bd = band(baseFor(function (b) { return b.v > 0; }).map(function (b) { return b.v; }));
  if (bd) { var hi = P.filter(function (p) { return reach(p) >= bd.p75; }).length; L.push(hi + " / " + P.length + " bài thuộc nhóm 25% nhiều lượt xem nhất của trang trong 12 tháng (từ " + nk(bd.p75) + " lượt xem trở lên)."); }
  // sản phẩm
  var PRC = {}; P.forEach(function (p) { prods(p).forEach(function (c) { var o = PRC[c] || (PRC[c] = { n: 0, r: 0 }); o.n++; o.r += reach(p); }); });
  var pk = Object.keys(PRC).sort(function (a, b) { return PRC[b].n - PRC[a].n; });
  if (pk.length) L.push("Sản phẩm được nhắc nhiều nhất: " + pk.slice(0, 3).map(function (c) { return PNAME[c] + " (" + PRC[c].n + " bài)"; }).join(", ") + ".");
  // ngày đăng
  var W = {}; P.forEach(function (p) { var d = pd(p.d).getDay(), o = W[d] || (W[d] = { n: 0, r: 0 }); o.n++; o.r += reach(p); });
  var ws = Object.keys(W).filter(function (d) { return W[d].n >= 2; }).sort(function (a, b) { return W[b].r / W[b].n - W[a].r / W[a].n; });
  if (ws.length >= 2) L.push("Bài đăng " + WD[ws[0]] + " có lượt xem TB cao nhất (" + nk(W[ws[0]].r / W[ws[0]].n) + ", " + W[ws[0]].n + " bài).");
  var unk = P.filter(function (p) { return grp(p) === "sp" && !prods(p).length; }).length;
  if (unk) L.push(unk + " bài sản phẩm chưa nhận ra đúng nhóm sản phẩm MMH (nội dung không ghi tên sản phẩm).");
  return L;
}

/* ═════════ top bài theo chủ đề ═════════ */
/* ═════════ so sánh định dạng ═════════ */
/* ═════════ màn SẢN PHẨM ═════════ */
/* ═════════ v1.8 · PHÂN TÍCH SÂU THEO CHỦ ĐỀ / NHÓM SẢN PHẨM / GÓC NỘI DUNG ═════════
   SUBJ = mã nhóm SP (NK-…) · "g:sp|ev|kh" (chủ đề) · "a:<góc>" (góc nội dung). So với mọi bài của trang trong cùng khoảng. */
var ANG = [
  ["km", "Khuyến mãi, ưu đãi", /khuyến mãi|ưu đãi|giảm giá|quà tặng|tặng kèm|flash ?sale|\bcombo\b|voucher|chiết khấu/i],
  ["ev", "Sự kiện, hội thảo, đào tạo", /hội thảo|workshop|webinar|sự kiện|khoá học|khóa học|hội nghị|seminar|triển lãm|đào tạo|lớp học|live ?stream|hands-on/i],
  ["dk", "Kêu gọi đăng ký, liên hệ", /đăng ký|đăng kí|giữ chỗ|inbox|nhắn tin (cho|ngay)|liên hệ (ngay|hotline)|hotline|số lượng có hạn/i],
  ["ca", "Ca lâm sàng", /ca lâm sàng|\bcase\b|ca điều trị|trước (và|&) sau|before|ca bệnh|bệnh nhân/i],
  ["hd", "Hướng dẫn, cách dùng", /hướng dẫn|cách (sử dụng|dùng)|quy trình|thao tác|\btips?\b|mẹo|bước \d|lưu ý khi/i],
  ["cn", "Tính năng, công nghệ", /công nghệ|tính năng|ưu điểm|thiết kế|độ bền|chất liệu|đặc tính|vượt trội|độ sắc|xử lý nhiệt|\bniti\b|thông số/i],
  ["kh", "Cảm nhận, đánh giá của bác sĩ", /cảm nhận|feedback|đánh giá|review|khảo sát|nhận xét của|chia sẻ của (bác sĩ|bs)/i],
  ["th", "Thương hiệu, chúc mừng", /chúc mừng|happy|ngày thầy thuốc|ngày nhà giáo|giáng sinh|noel|năm mới|\btết\b|kỷ niệm|tuyển dụng|cảm ơn|thank/i]
];
var ANAME = { khac: "Góc khác" }; ANG.forEach(function (x) { ANAME[x[0]] = x[1]; });
function angOf(p) { if (p._ag) return p._ag; var L = labOf(p), a;
  if (L) a = String(L[1] || "").split(",").filter(function (k) { return ANAME[k]; });
  else { var m = String(p.m || ""); a = ANG.filter(function (x) { return x[2].test(m); }).map(function (x) { return x[0]; }); }
  return (p._ag = a.length ? a : ["khac"]); }
var SUBJ = "", SDG = {};
function subjName(s) { return s.indexOf("g:") === 0 ? "Chủ đề " + GN[s.slice(2)] : s.indexOf("a:") === 0 ? "Góc nội dung: " + ANAME[s.slice(2)] : "Sản phẩm: " + (PNAME[s] || s); }
function inSubj(p, s) { return s.indexOf("g:") === 0 ? grp(p) === s.slice(2) : s.indexOf("a:") === 0 ? angOf(p).indexOf(s.slice(2)) >= 0 : prods(p).indexOf(s) >= 0; }
function slotOf(p) { var h = pd(p.d).getHours(); return h < 6 ? "Đêm (0–6h)" : h < 11 ? "Sáng (6–11h)" : h < 14 ? "Trưa (11–14h)" : h < 18 ? "Chiều (14–18h)" : h < 22 ? "Tối (18–22h)" : "Đêm (22–24h)"; }
function lenOf(p) { var n = String(p.m || "").length; return n < 300 ? "Ngắn (< 300 ký tự)" : n <= 800 ? "Vừa (300–800 ký tự)" : "Dài (> 800 ký tự)"; }
function statOf(L) { var r = L.map(reach), t = r.reduce(function (a, b) { return a + b; }, 0), e = L.reduce(function (s, p) { return s + eng(p); }, 0);
  return { n: L.length, med: median(r), avg: L.length ? t / L.length : 0, er: t ? e / t : 0, eng: e, reach: t }; }
function dimRows(L, kf, order) {
  var g = {}; L.forEach(function (p) { [].concat(kf(p)).forEach(function (k) { (g[k] = g[k] || []).push(p); }); });
  var rows = Object.keys(g).map(function (k) { var s = statOf(g[k]); s.k = k; return s; });
  return order ? rows.sort(function (a, b) { return order.indexOf(a.k) - order.indexOf(b.k); }) : rows.sort(function (a, b) { return b.med - a.med; });
}
function bestRow(rows, min) { var ok = rows.filter(function (r) { return r.n >= (min || 2); }); return ok.length >= 2 ? ok.slice().sort(function (a, b) { return b.med - a.med; })[0] : null; }
function xTimes(a, b) { return b ? (a / b).toFixed(a / b >= 10 ? 0 : 1).replace(".", ",") : "·"; }
function dimTable(title, rows, nameF, note) {
  if (!rows.length) return "";
  var best = bestRow(rows), mx = Math.max.apply(null, rows.map(function (r) { return r.med; }).concat([1])), mxe = Math.max.apply(null, rows.map(function (r) { return r.er; }).concat([0.0001]));
  return '<div class="card pad sjt"><div class="chd"><h3>' + esc(title) + "</h3>" + (note ? '<span class="sm">' + esc(note) + "</span>" : "") + '</div><table class="tb sj"><tr><th>Nhóm</th><th class="n">Bài</th><th class="w">Lượt xem bài điển hình</th><th class="w">Tỷ lệ tương tác</th></tr>' +
    rows.map(function (r) { return '<tr class="' + (best && r.k === best.k ? "win" : "") + (r.n < 2 ? " few" : "") + '"><td><b>' + esc(nameF(r.k)) + "</b>" + (best && r.k === best.k ? ' <span class="vd up">Tốt nhất</span>' : "") + '</td><td class="n">' + r.n +
      '</td><td class="w"><div class="cbar"><i style="width:' + (r.med / mx * 100) + '%"></i></div><b>' + nk(r.med) + '</b></td><td class="w"><div class="cbar"><i style="width:' + (r.er / mxe * 100) + '%;background:#B8651A"></i></div><b>' + pctS(r.er) + "</b></td></tr>"; }).join("") +
    "</table>" + (rows.some(function (r) { return r.n < 2; }) ? '<p class="sm">Dòng mờ: chỉ 1 bài, chưa đủ để kết luận.</p>' : "") + "</div>";
}
var ASP_IDEA = { gia: "bài nêu rõ quy cách và cách đặt hàng qua nhà phân phối (khách nhắn hỏi giá nhiều)", congdung: "bài chỉ định và ca lâm sàng (khách hỏi dùng trong trường hợp nào)",
  tinhnang: "bài giải thích công nghệ và thông số theo tài liệu MANI", cachdung: "video ngắn hướng dẫn thao tác từng bước", quycach: "bài bảng mã, cỡ, màu, quy cách đóng gói",
  muahang: "bài danh sách nhà phân phối theo khu vực và cách đặt hàng", daotao: "thông báo lớp đào tạo, workshop có link đăng ký", sosanh: "bài trình bày điểm khác biệt bằng số liệu công bố của MANI (không nêu tên hãng khác)",
  khieunai: "bài hướng dẫn bảo quản, xử lý sự cố thường gặp" };
function subjMsgs(s, rg) {
  if (!(s.indexOf("g:") < 0 && s.indexOf("a:") < 0) && s !== "g:sp") return null;
  var M = msgLoad(rg); if (!M) return MSG.err ? { err: MSG.err } : { wait: true };
  var L = (M.list || []).filter(function (c) { return (U.page === "all" || c.pg === U.page) && c.ai && (s === "g:sp" ? c.ai.p.length : c.ai.p.indexOf(s) >= 0); });
  return { L: L, asp: top(cnt(L, function (c) { return c.ai.asp; }), 6), kw: top(cnt(L, function (c) { return c.ai.kw; }), 12), dt: L.filter(function (c) { return c.ai.dt; }).slice(0, 5).map(function (c) { return c.ai.dt; }),
    hi: L.filter(function (c) { return c.ai.need === "cao"; }).length, ad: L.filter(function (c) { var k = srcK(c); return k === "ad" || k === "ad2"; }).length };
}
function subjTips(S, A, s, Q, rg) {
  var T = [], a = statOf(A), x = statOf(S);
  if (S.length < 3) T.push(["mid", "Mới có " + S.length + " bài trong khoảng này, số liệu chỉ để tham khảo. Chọn khoảng dài hơn (Toàn bộ dữ liệu) để kết luận chắc hơn."]);
  var F = dimRows(S, fmt), bf = bestRow(F);
  if (bf) { var wf = F.filter(function (r) { return r.n >= 2 && r.k !== bf.k; }).sort(function (p, q) { return p.med - q.med; })[0];
    T.push(["up", "Nên đăng dạng " + (FM[bf.k] || bf.k).toLowerCase() + ": bài điển hình có " + nk(bf.med) + " lượt xem / bài" + (wf ? ", gấp " + xTimes(bf.med, wf.med) + " lần " + (FM[wf.k] || wf.k).toLowerCase() : "") + "."]); }
  else { var FA = dimRows(A, fmt), ba = bestRow(FA, 3); if (ba && !F.some(function (r) { return r.k === ba.k; })) T.push(["mid", "Nhóm này chưa có bài dạng " + (FM[ba.k] || ba.k).toLowerCase() + ", trong khi đây là định dạng lan toả tốt nhất của trang (mức điển hình " + nk(ba.med) + " lượt xem)."]); }
  if (s.indexOf("a:") < 0) {
    var G = dimRows(S, angOf), bg = bestRow(G); if (bg && bg.k !== "khac") T.push(["up", "Góc nội dung hiệu quả nhất: " + ANAME[bg.k].toLowerCase() + " (mức điển hình " + nk(bg.med) + " lượt xem, " + pctS(bg.er) + " tương tác)."]);
    var GA = dimRows(A, angOf), have = {}; G.forEach(function (r) { have[r.k] = r.n; });
    GA.filter(function (r) { return r.k !== "khac" && r.n >= 3 && r.med >= a.med * 1.15 && (have[r.k] || 0) <= 1; }).slice(0, 2).forEach(function (r) {
      T.push(["mid", "Thử góc " + ANAME[r.k].toLowerCase() + ": trên toàn trang mức điển hình " + nk(r.med) + " lượt xem (gấp " + xTimes(r.med, a.med) + " lần mức chung), nhóm này mới có " + (have[r.k] || 0) + " bài."]); });
  }
  var W = dimRows(S, function (p) { return WD[pd(p.d).getDay()]; }), bw = bestRow(W);
  var H = dimRows(S, slotOf), bh = bestRow(H);
  if (bw || bh) T.push(["up", "Thời điểm đăng tốt nhất của nhóm này: " + [bw ? bw.k.toLowerCase() + " (mức điển hình " + nk(bw.med) + ")" : "", bh ? "khung " + bh.k.toLowerCase() + " (mức điển hình " + nk(bh.med) + ")" : ""].filter(Boolean).join(", ") + "."]);
  var Ln = dimRows(S, lenOf), bl = bestRow(Ln); if (bl) T.push(["up", "Độ dài nội dung hợp nhất: " + bl.k.toLowerCase() + ", tỷ lệ tương tác " + pctS(bl.er) + "."]);
  var ad = S.filter(function (p) { return p.ad && num(p.ad.re); });
  if (ad.length) { var sp = ad.reduce(function (t, p) { return t + num(p.ad.sp); }, 0), re = ad.reduce(function (t, p) { return t + num(p.ad.re); }, 0), n = ad.reduce(function (t, p) { return t + num(p.ad.n); }, 0);
    T.push(["ok", "Đã chạy quảng cáo " + ad.length + " bài: " + money(sp) + ", " + money(re ? sp / re : 0) + " / người tiếp cận" + (re ? ", MIR " + pctS(n / re) : "") + "."]); }
  else if (S.length && x.med < a.med) { var bb = S.slice().sort(function (p, q) { return rate(q) - rate(p); })[0];
    T.push(["mid", "Nhóm này chưa chạy quảng cáo và lượt xem thấp hơn mức chung của trang (" + nk(x.med) + " so với " + nk(a.med) + "). Có thể chạy quảng cáo cho bài có tỷ lệ tương tác cao nhất (" + ddmm(bb.d) + ", " + pctS(rate(bb)) + ")."]); }
  if (Q && Q.L && Q.L.length) Q.asp.slice(0, 2).forEach(function (y) { if (ASP_IDEA[y[0]]) T.push(["up", "Khách nhắn hỏi về " + aspName(y[0]).toLowerCase() + " (" + y[1] + " cuộc trò chuyện): nên có " + ASP_IDEA[y[0]] + "."]); });
  var days = Math.round((pd(rg.to) - pd(rg.from)) / 864e5) + 1, last = S.length ? S.slice().sort(function (p, q) { return p.d < q.d ? 1 : -1; })[0].d : "";
  if (S.length && days >= 45) T.push(["ok", "Tần suất: " + String(Math.round(S.length * 300 / days) / 10).replace(".", ",") + " bài / tháng. Bài gần nhất " + ddmm(last) + "."]);
  if (last && (Date.now() - pd(last)) / 864e5 > 30) T.push(["lo", "Đã " + Math.round((Date.now() - pd(last)) / 864e5) + " ngày chưa có bài mới về nhóm này."]);
  return T;
}
function subjData(S, A, s, Q, rg) {
  var nm = function (o, f) { return o.map(function (r) { return { nhom: f(r.k), bai: r.n, luot_xem_bai_dien_hinh: Math.round(r.med), ty_le_tuong_tac_pct: r1(r.er * 100) }; }); };
  var lite = function (p) { return { ngay: ddmm(p.d), thu: WD[pd(p.d).getDay()], gio: pd(p.d).getHours(), dinh_dang: FM[fmt(p)] || fmt(p), goc: angOf(p).map(function (k) { return ANAME[k]; }), san_pham: prods(p).map(function (c) { return PNAME[c]; }),
    noi_dung: String(p.m || "").replace(/\s+/g, " ").slice(0, 160), luot_xem: reach(p), luot_xem_tu_nhien: orgV(p), ty_le_tuong_tac_pct: reach(p) ? r1(eng(p) * 100 / reach(p)) : 0, quang_cao_chi_phi: p.ad ? num(p.ad.sp) : 0 }; };
  var x = statOf(S), a = statOf(A), byR = S.slice().sort(function (p, q) { return reach(q) - reach(p); });
  var o = { nhom_phan_tich: subjName(s), so_bai: S.length, luot_xem_bai_dien_hinh: Math.round(x.med), ty_le_tuong_tac_pct: r1(x.er * 100),
    toan_trang: { so_bai: A.length, luot_xem_bai_dien_hinh: Math.round(a.med), ty_le_tuong_tac_pct: r1(a.er * 100) },
    theo_dinh_dang: nm(dimRows(S, fmt), function (k) { return FM[k] || k; }), theo_goc_noi_dung: nm(dimRows(S, angOf), function (k) { return ANAME[k]; }),
    goc_noi_dung_toan_trang: nm(dimRows(A, angOf), function (k) { return ANAME[k]; }), dinh_dang_toan_trang: nm(dimRows(A, fmt), function (k) { return FM[k] || k; }),
    theo_thu: nm(dimRows(S, function (p) { return WD[pd(p.d).getDay()]; }), String), theo_khung_gio: nm(dimRows(S, slotOf), String), theo_do_dai: nm(dimRows(S, lenOf), String),
    bai_tot_nhat: byR.slice(0, 5).map(lite), bai_yeu_nhat: byR.length > 6 ? byR.slice(-3).map(lite) : [] };
  if (s.indexOf("g:") === 0 || s.indexOf("a:") === 0) o.theo_san_pham = nm(dimRows(S.filter(function (p) { return prods(p).length; }), function (p) { return prods(p); }), function (k) { return PNAME[k] || k; });
  if (Q && Q.L) o.khach_nhan_hoi = { cuoc_tro_chuyen: Q.L.length, nhu_cau_cao: Q.hi, tu_quang_cao: Q.ad, khia_canh: Q.asp.map(function (y) { return [aspName(y[0]), y[1]]; }), tu_khoa: Q.kw, chi_tiet_mau: Q.dt };
  return o;
}
function subjAI(s, rg, S, A, Q, force) {
  var k = s + "|" + rg.from + "|" + rg.to + "|" + U.page, st = SDG[k] || (SDG[k] = { d: null, busy: false, err: "" });
  if (st.busy) return; st.busy = true; st.err = ""; if (force) st.d = null;
  apiPost("spDigest", { from: rg.from, to: rg.to, page: U.page, label: rg.label, subj: subjName(s), data: JSON.stringify(subjData(S, A, s, Q, rg)), force: force ? 1 : "" }).then(function (r) {
    st.busy = false; st.q = null; clearTimeout(st.rt);
    if (r && r.ok) { st.d = r; if (r.note) toast(r.note); }
    else if (r && r.code === "QUEUED") { st.q = r; st.rt = setTimeout(function () { if (!st.d && U.view === "prod" && SUBJ === s) subjAI(s, rg, S, A, Q, false); }, QWAIT); }   // v3.2: bot Claude ⇒ hỏi lại sau 2 phút
    else st.err = (r && r.error) || "Chưa viết được gợi ý.";
    if (U.view === "prod" && SUBJ === s) { var y = window.scrollY; renderProd(); window.scrollTo(0, y); }
  }, function (e) { st.busy = false; st.err = e.message; if (U.view === "prod" && SUBJ === s) renderProd(); });
}
function subjAICard(s, rg) {
  if (!aiOn()) return "";   // v3.0
  var st = SDG[s + "|" + rg.from + "|" + rg.to + "|" + U.page];
  var head = '<div class="chd"><h3>Claude gợi ý ý tưởng bài</h3>' + (st && st.d ? '<button class="lk" id="sj-re">' + ic("ref", 13) + " Viết lại</button>" : "") + "</div>";
  if (!st || (!st.d && !st.busy && !st.err)) return '<div class="card pad ins dg">' + head + '<p class="sm">Claude đọc bảng số của nhóm này (định dạng, góc nội dung, thời điểm, khách hỏi gì), đánh giá và đề xuất 3 đến 4 ý tưởng bài cụ thể.</p><button class="btn" id="sj-ai">Viết gợi ý</button></div>';
  if (!st.d) return '<div class="card pad ins dg">' + head + (st.err ? '<p class="sm">' + esc(st.err) + '</p><button class="btn" id="sj-ai">Thử lại</button>' : st.q && !st.busy ? '<p class="dgw"><i class="ld"></i>' + esc(st.q.error || "Claude đang viết gợi ý, có sau khoảng 15 đến 30 phút.") + "</p>" : '<p class="dgw"><i class="ld"></i>Claude đang đọc số liệu nhóm này…</p>') + "</div>";
  var d = st.d;
  return '<div class="card pad ins dg">' + head + '<p class="dgh">' + esc(nv(d.headline)) + '</p><div class="dgp">' + d.points.map(function (p) { var kk = KIND[p.kind] || KIND.chu_y; return '<div class="pt v-' + kk[0] + '"><div class="pt1">' + vchip({ k: kk[0], t: kk[1] }) + "<b>" + esc(nv(p.title)) + "</b></div><p>" + esc(nv(p.text)) + "</p></div>"; }).join("") + "</div>" +
    (d.actions.length ? '<div class="dga"><b>Ý tưởng bài</b><ol>' + d.actions.map(function (a) { return "<li>" + esc(nv(a)) + "</li>"; }).join("") + "</ol></div>" : "") +
    '<p class="sm">Claude viết lúc ' + esc(d.at.slice(11, 16) + " " + ddmm(d.at)) + ", chỉ dựa trên số liệu trong app. Thông số sản phẩm trong bài phải lấy từ tài liệu MANI.</p></div>";
}
/* ═════════ cài app ra màn hình chính ═════════ */
var INST = { ev: null };
window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); INST.ev = e; instBtn(); });
window.addEventListener("appinstalled", function () { INST.ev = null; instBtn(); toast("Đã cài MMH Social Pulse ra màn hình."); });
function standalone() { return (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true; }
function instBtn() { var b = $("inst"); if (b) b.hidden = standalone() || !auth(); }
function install() {
  if (INST.ev) { INST.ev.prompt(); INST.ev.userChoice.then(function () { INST.ev = null; instBtn(); }); return; }
  var ua = navigator.userAgent, ios = /iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && "ontouchend" in document), safari = /safari/i.test(ua) && !/chrome|crios|fxios|edg/i.test(ua);
  var steps = ios ? ["Mở trang này bằng Safari.", "Bấm nút Chia sẻ (hình vuông có mũi tên lên) ở thanh dưới.", "Chọn Thêm vào MH chính, rồi bấm Thêm.", "Biểu tượng Social Pulse hiện trên màn hình, mở như một app."]
    : safari ? ["Trên thanh menu Safari, chọn Tệp ▸ Thêm vào Dock.", "Bấm Thêm. App mở ở cửa sổ riêng như ứng dụng."]
    : /android/i.test(ua) ? ["Bấm nút ⋮ ở góc phải trên của Chrome.", "Chọn Cài đặt ứng dụng (hoặc Thêm vào màn hình chính).", "Bấm Cài đặt."]
    : ["Trên thanh địa chỉ Chrome / Edge, bấm biểu tượng Cài đặt (màn hình có mũi tên) ở bên phải.", "Hoặc bấm ⋮ ▸ Truyền, lưu và chia sẻ ▸ Cài đặt trang dưới dạng ứng dụng.", "Bấm Cài đặt. App mở ở cửa sổ riêng, có biểu tượng trên màn hình."];
  var s = $("shade");
  s.innerHTML = '<div class="sheet" role="dialog" aria-modal="true"><h3>Cài Social Pulse ra màn hình</h3><ol class="steps">' + steps.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ol><p class="sm">Cài xong, app mở thẳng không qua trình duyệt và tự cập nhật số liệu mới.</p><div class="act"><button class="btn pri" id="cx">Đã hiểu</button></div></div>';
  s.hidden = false; s.onclick = function (e) { if (e.target === s) closeViewer(true); }; $("cx").onclick = function () { closeViewer(true); };
}

/* ═════════ v3.0 · CÔNG TẮC PHÂN TÍCH BẰNG CLAUDE (người dùng 08/12/2026: tắt tự động để không tốn token, bật khi cần) ═════════
   Máy chủ social v1.4: SP_AI_ON. Tắt ⇒ không gắn nhãn bài / phân tích tin nhắn / bản tin / hỏi đáp; app dùng nhận định theo quy tắc. */
var AIS = null;
function aiOn() { return !!(AIS && AIS.on); }
function setAI(a) { var was = aiOn(); AIS = a; paintAIB(); if (was !== aiOn() && D) paintKeep(); }
function paintAIB() { var b = $("aib"); if (!b || !AIS) return; b.hidden = false; b.classList.toggle("on", aiOn());
  b.innerHTML = ic("spark", 16) + "<span>" + (aiOn() ? "AI bật" : "AI tắt") + "</span>"; b.title = botOn() ? "Claude chạy qua gói đăng ký (bot GitHub), không tính phí API" : aiOn() ? "Phân tích bằng Claude đang bật" : "Phân tích bằng Claude đang tắt: không tốn chi phí AI"; }
/* v3.2: máy chủ social v1.6 ▸ bot GitHub dùng gói đăng ký Claude (Sonnet), không tính phí API; việc Claude vào hàng chờ ⇒ trả code "QUEUED", 15 đến 30 phút sau có kết quả */
function botOn() { return !!(AIS && AIS.bot && AIS.bot.on && !AIS.api); }
var QWAIT = 120000;
function openAI() {
  var s = $("shade"), a = AIS || {};
  function draw() {
    s.innerHTML = '<div class="sheet aish" role="dialog" aria-modal="true"><div class="chd"><h3>' + ic("spark", 18) + " Phân tích bằng Claude (AI)</h3>" + '<button class="ibtn" id="cx" aria-label="Đóng">' + ic("close", 18) + "</button></div>" +
      '<div class="aist ' + (aiOn() ? "on" : "") + '"><b>' + (aiOn() ? "Đang BẬT" : "Đang TẮT") + "</b><span>" + (a.by ? esc(a.by) + " " + (aiOn() ? "bật" : "tắt") + " lúc " + esc(String(a.at).slice(11, 16) + " " + ddmm(a.at)) : "Mặc định tắt") + "</span></div>" +
      "<p><b>Khi tắt</b> (không tốn chi phí): số liệu, xếp hạng, dashboard, nhận định nhanh đều tính theo quy tắc từ số liệu Facebook. Tin nhắn mới được phân loại theo từ khoá (hỏi giá, muốn mua, nơi mua, sản phẩm nào…).</p>" +
      "<p><b>Khi bật</b>: máy chủ dùng Claude đọc tin nhắn mới (tóm tắt, khách cần gì, nên gọi lại) và gắn nhãn bài mới mỗi giờ; có thêm nút «Claude viết bản tin», «Hỏi Claude», gợi ý ý tưởng bài (chỉ chạy khi bấm).</p>" +
      (botOn() ? '<p class="aibot"><b>Đang chạy bằng gói đăng ký Claude</b> (Sonnet, qua bot GitHub): không tính phí API. Bản tin, câu trả lời, ý tưởng bài có sau khoảng 15 đến 30 phút (7h đến 23h), app tự hiện khi xong.</p>'
        : '<p class="sm">Chi phí Claude tháng ' + esc(String((a.use && a.use.m) || "").slice(5)) + ": " + String((a.use && a.use.usd) || 0).replace(".", ",") + " / " + (a.cap || 5) + " USD (trần, quá trần tự dừng). Kết quả đã phân tích trước đây vẫn giữ.</p>") +
      (D && D.admin ? '<div class="botk"><h4>Claude qua gói đăng ký (không tốn phí API)</h4><p class="sm">Tạo khoá ⇒ bật chế độ bot. Dán khoá vào secret SP_BOT_KEY của kho mmh-backend (cùng secret CLAUDE_CODE_OAUTH_TOKEN).</p><div id="botk"><button class="btn" id="a-bot">Xem khoá bot Claude</button></div></div>' : "") +
      '<div class="act">' + (botOn() ? "" : a.can ? '<button class="btn ' + (aiOn() ? "" : "pri") + '" id="ai-t">' + (aiOn() ? "Tắt phân tích bằng Claude" : "Bật phân tích bằng Claude") + "</button>" : '<span class="sm">Chỉ Admin, Giám đốc, HOD bật / tắt được.</span>') + '<button class="btn" id="cx2">Đóng</button></div></div>';
    s.hidden = false; document.body.style.overflow = "hidden";
    s.onclick = function (e) { if (e.target === s) closeViewer(true); };
    $("cx").onclick = $("cx2").onclick = function () { closeViewer(true); };
    if ($("a-bot")) $("a-bot").onclick = function () { botKey(false); };
    var t = $("ai-t"); if (t) t.onclick = function () { t.disabled = true; t.textContent = "Đang lưu…";
      api("spAiSet", { on: aiOn() ? 0 : 1 }).then(function (r) { if (r && r.ok) { a = r.ai; setAI(r.ai); toast(aiOn() ? "Đã bật phân tích bằng Claude." : "Đã tắt phân tích bằng Claude."); draw(); } else { toast((r && r.error) || "Chưa lưu được."); draw(); } }, function (e) { toast(e.message); draw(); }); };
  }
  draw();
}
document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-aiopen]"); if (b) openAI(); });
/* v3.2: khoá bot Claude (chỉ Admin; máy chủ spBotKey). renew = đổi khoá (phải cập nhật lại secret) */
function botKey(renew) {
  var w = $("botk"); if (!w) return; w.innerHTML = '<p class="dgw"><i class="ld"></i>Đang lấy khoá…</p>';
  api("spBotKey", renew ? { renew: 1 } : {}).then(function (r) {
    if (!$("botk")) return;
    if (!r || !r.ok) { w.innerHTML = '<p class="sm">' + esc((r && r.error) || "Chưa lấy được khoá.") + "</p>"; return; }
    var b = r.bot || {}; if (AIS) { AIS.bot = b; paintAIB(); }
    w.innerHTML = '<div class="kbox"><code id="bk">' + esc(r.key) + '</code><button class="btn" id="bkc">Chép</button></div>' +
      '<p class="sm">' + (b.seen ? "Bot hỏi việc lần cuối " + esc(String(b.seen).slice(11, 16) + " " + ddmm(b.seen)) + (b.done ? " · làm xong việc cuối " + esc(String(b.done).slice(11, 16) + " " + ddmm(b.done)) : "") + " · đang chờ " + (b.wait || 0) + " việc." : "Bot chưa chạy lần nào. Thêm secret SP_BOT_KEY và CLAUDE_CODE_OAUTH_TOKEN vào kho mmh-backend.") + "</p>" +
      '<button class="lk" id="bkr">Đổi khoá</button>';
    $("bkc").onclick = function () { (navigator.clipboard ? navigator.clipboard.writeText(r.key) : Promise.reject()).then(function () { toast("Đã chép khoá."); }, function () { toast("Hãy chọn và chép khoá bằng tay."); }); };
    $("bkr").onclick = function () { if ($("bkr").getAttribute("data-ok") !== "1") { $("bkr").setAttribute("data-ok", "1"); $("bkr").textContent = "Bấm lần nữa: khoá cũ hết hiệu lực, phải cập nhật secret"; return; } botKey(true); };
  }, function (e) { if ($("botk")) w.innerHTML = '<p class="sm">' + esc(e.message) + "</p>"; });
}

/* ═════════ gần thời gian thực: hỏi thế hệ dữ liệu mỗi phút, có bài mới ⇒ tải lại; nút "Lấy bài mới ngay" ═════════ */
var LIVE = { t: 0 };
function liveCheck() {
  if (!D || !auth() || document.hidden) return;
  api("spGen", {}).then(function (g) {
    if (!g || !g.ok) return;
    if (g.al) { AL.list = g.al; paintAlerts(); }
    if (g.ai) setAI(g.ai);
    var stale = D && D.to && D.to < dayStr(new Date()) && RG().to >= dayStr(new Date());   // v2.4: app mở qua đêm ⇒ dữ liệu dừng ở hôm qua
    if (((g.gen && D && g.gen !== D.gen) || stale) && !LOADING) { ADS.key = ""; MSG.key = ""; load(false, true); }   // v1.9: máy chủ chỉ đổi gen khi số liệu thật sự đổi
  }, function () {});
}
setInterval(liveCheck, 60000);
document.addEventListener("visibilitychange", function () { if (!document.hidden && Date.now() - LIVE.t > 20000) { LIVE.t = Date.now(); liveCheck(); } });
function freshNow() {
  var s = $("sync"); s.hidden = false; s.textContent = "Đang lấy bài mới từ Facebook…";
  $("reload").classList.add("spin");
  api("spFresh", {}).then(function (r) {
    $("reload").classList.remove("spin");
    if (r && r.busy) toast(r.note || "Máy chủ đang bận, thử lại sau ít phút.");
    ADS.key = ""; MSG.key = ""; load(false);
    if (r && r.summary) { var n = r.summary.rows && r.summary.rows.POSTS; toast(n ? "Đã cập nhật " + n + " bài trong 3 ngày gần nhất." : "Đã kiểm tra, chưa có bài mới."); }
  }, function (e) { $("reload").classList.remove("spin"); toast("Chưa lấy được: " + e.message); load(false); });
}
function syncLabel() { if (!D) return ""; var t = (D.sync && (D.sync.quick > D.sync.at ? D.sync.quick : D.sync.at)) || D.at || ""; return "Facebook " + (t.slice(0, 10) === dayStr(new Date()) ? t.slice(11, 16) : ddmm(t) + " " + t.slice(11, 16)); }


/* ═════════ BIỂU ĐỒ (1 trục, rê chuột xem số) ═════════ */
function chartCard(title, B, i, unit, isMoney, avg) {
  var vals = B.keys.map(function (k) { return B.v[k][i]; }), tot = vals.reduce(function (a, b) { return a + b; }, 0);
  if (avg) tot = vals.length ? tot / vals.length : 0;   // v3.0: chuỗi trung bình / ngày ⇒ đầu thẻ là trung bình, không cộng
  return '<div class="card pad"><div class="chd"><h3>' + esc(title) + '</h3><b>' + (avg ? "TB " : "") + (isMoney ? money(tot) : nk(tot)) + "</b></div>" + barChart(B.keys, vals, B.fmt, unit, isMoney) + "</div>";
}
function barChart(keys, vals, fmt, unit, isMoney, color) {
  if (!keys.length) return '<div class="empty">Chưa có số liệu.</div>';
  var W = 560, H = 170, pl = 40, pr = 6, pt = 8, pb = 22, n = keys.length, max = Math.max.apply(null, vals.concat([1]));
  if (max < 4 && vals.every(function (v) { return v === Math.round(v); })) max = 4;   // số đếm nhỏ ⇒ trục 0 · 2 · 4
  var step = (W - pl - pr) / n, bw = Math.max(1.5, Math.min(26, step - 2)), fv = function (v) { return isMoney ? money(v) : n0(v) + " " + unit; };
  var y = function (v) { return pt + (H - pt - pb) * (1 - v / max); };
  var grid = [0, .5, 1].map(function (f) { var yy = y(max * f); return '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + yy + '" y2="' + yy + '" stroke="#EEF1F5"/><text x="' + (pl - 6) + '" y="' + (yy + 3.5) + '" text-anchor="end" class="ax">' + (isMoney ? money(max * f).replace(" đ", "") : nk(max * f)) + "</text>"; }).join("");
  var bars = vals.map(function (v, i) { var x = pl + i * step + (step - bw) / 2, yy = y(v), hh = Math.max(0, H - pb - yy);
    return '<g class="hb" data-tip="' + esc(fmt(keys[i]) + " · " + fv(v)) + '"><rect x="' + (pl + i * step) + '" y="' + pt + '" width="' + step + '" height="' + (H - pt - pb) + '" fill="transparent"/>' +
      (hh > 0 ? '<path d="M' + x + " " + (H - pb) + "V" + (yy + Math.min(3, hh)) + "q0 -" + Math.min(3, hh) + " " + Math.min(3, bw / 2) + " -" + Math.min(3, hh) + "H" + (x + bw - Math.min(3, bw / 2)) + "q" + Math.min(3, bw / 2) + " 0 " + Math.min(3, bw / 2) + " " + Math.min(3, hh) + "V" + (H - pb) + 'Z" fill="' + (color || "#D9A21B") + '"/>' : "") + "</g>"; }).join("");
  var every = Math.ceil(n / 7), lab = keys.map(function (k, i) { return i % every ? "" : '<text x="' + (pl + i * step + step / 2) + '" y="' + (H - 6) + '" text-anchor="middle" class="ax">' + fmt(k) + "</text>"; }).join("");
  return '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Biểu đồ cột">' + grid + bars + '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + (H - pb) + '" y2="' + (H - pb) + '" stroke="#C9D3DC"/>' + lab + "</svg>";
}
/* chú thích khi rê chuột / chạm (mọi phần tử data-tip) */
(function () {
  var tip = document.createElement("div"); tip.className = "tip"; tip.hidden = true; document.body.appendChild(tip);
  function show(e) { var t = e.target.closest && e.target.closest("[data-tip]"); if (!t) { tip.hidden = true; return; }
    tip.textContent = t.getAttribute("data-tip"); tip.hidden = false;
    var x = (e.touches ? e.touches[0].clientX : e.clientX), yv = (e.touches ? e.touches[0].clientY : e.clientY), w = tip.offsetWidth;
    tip.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, x - w / 2)) + "px"; tip.style.top = (yv - tip.offsetHeight - 14) + "px"; }
  document.addEventListener("mousemove", show); document.addEventListener("touchstart", show, { passive: true });
  document.addEventListener("scroll", function () { tip.hidden = true; }, true);
})();

/* ═════════ TỔNG QUAN (v1.3) — nhìn ngay hiệu quả trong khoảng đã chọn ═════════ */
function median(a) { if (!a.length) return 0; var b = a.slice().sort(function (x, y) { return x - y; }), m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; }
function rate(p) { var r = reach(p); return r ? eng(p) / r : 0; }
function adsIn(rg) { return (D.ads || []).filter(function (r) { return r[0] >= rg.from && r[0] <= rg.to; }); }
function campAgg(rows) {
  var c = {}; rows.forEach(function (r) { var o = c[r[2]] || (c[r[2]] = { id: r[2], name: r[3], sp: 0, re: 0, im: 0, cl: 0, n: 0, type: r[11], warn: "", first: r[0], last: r[0] });
    o.sp += num(r[4]); o.re += num(r[6]); o.im += num(r[7]); o.cl += num(r[9]); o.n += num(r[10]); if (r[12]) o.warn = r[12]; if (r[11]) o.type = r[11]; if (r[0] < o.first) o.first = r[0]; if (r[0] > o.last) o.last = r[0]; });
  return Object.keys(c).map(function (k) { return c[k]; });
}
var RES_NAME = { link_click: "nhấp liên kết", landing_page_view: "xem trang đích", video_view: "xem video", post_engagement: "tương tác", page_engagement: "tương tác trang", lead: "khách để lại thông tin", "onsite_conversion.messaging_conversation_started_7d": "cuộc trò chuyện tin nhắn", "onsite_conversion.lead_grouped": "khách để lại thông tin", "offsite_conversion.fb_pixel_lead": "khách để lại thông tin" };
function kpiTile(lb, val, cur, prev, help, inverse, ser) {
  return '<div class="kpi" data-tip="' + esc(help) + '"><span>' + esc(lb) + "</span><b>" + val + "</b>" + dpill(cur, prev, inverse, "so kỳ trước") + spark(ser) + "</div>";
}
function resName(t) { return RES_NAME[t] || (t ? t.replace(/_/g, " ") : "kết quả"); }
function bestPerType(cs) {
  var by = {}; cs.forEach(function (c) { if (c.n > 0) (by[c.type || "?"] = by[c.type || "?"] || []).push(c); });
  return Object.keys(by).map(function (t) { var L = by[t], sp = 0, n = 0; L.forEach(function (c) { sp += c.sp; n += c.n; });
    var ok = L.filter(function (c) { return c.n >= 5 && c.sp >= sp * 0.05; }); if (!ok.length) ok = L;
    var b = ok.slice().sort(function (a, c) { return a.sp / a.n - c.sp / c.n; })[0];
    return { t: t, c: b, avg: sp / n, n: L.length, sp: sp }; }).sort(function (a, b) { return b.sp - a.sp; });
}
function campTable(cs, bestBy) {
  if (!cs.length) return '<div class="empty">Không có quảng cáo trong khoảng này.</div>';
  var win = {}; (bestBy || []).forEach(function (o) { if (o.n > 1) win[o.c.id] = 1; });
  var tsp = {}; cs.forEach(function (c) { tsp[c.type] = (tsp[c.type] || 0) + c.sp; });
  var L = cs.slice().sort(function (a, b) { if (a.type !== b.type) return (tsp[b.type] || 0) - (tsp[a.type] || 0); var x = a.n ? a.sp / a.n : 1e15, y = b.n ? b.sp / b.n : 1e15; return x - y || b.sp - a.sp; });
  var spMax = Math.max.apply(null, cs.map(function (c) { return c.sp; }).concat([1])), lastT = null;
  var mb = band(cs.filter(function (c) { return c.re && c.n; }).map(function (c) { return c.n / c.re; }));
  return '<div class="tscroll"><table class="tb rk"><tr><th>Chiến dịch</th><th class="n w">Chi phí</th><th class="n">Kết quả</th><th class="n">Chi phí / KQ</th><th class="n">MIR</th><th class="n">Nhấp</th><th class="n">Chi phí / nhấp</th><th class="n">CTR</th><th>Thời gian</th></tr>' +
    L.map(function (c) { var grp = c.type !== lastT ? '<tr class="grp"><td colspan="9">Mục tiêu: ' + esc(resName(c.type)) + "</td></tr>" : ""; lastT = c.type;
      return grp + "<tr" + (win[c.id] ? ' class="win"' : "") + "><td>" + (win[c.id] ? '<span class="tg win">' + ic("trophy", 11) + "Hiệu quả nhất</span> " : "") + esc(c.name) + (c.warn ? ' <span class="warn" data-tip="Một người thấy quảng cáo quá 3 lần: nên đổi nội dung hoặc mở rộng tệp.">' + esc(c.warn) + "</span>" : "") + "</td>" +
      '<td class="n w"><div class="cbar"><i style="width:' + (c.sp / spMax * 100) + '%"></i></div><b>' + money(c.sp) + '</b></td><td class="n">' + (c.n ? n0(c.n) : "·") + '</td><td class="n"><b>' + (c.n ? money(c.sp / c.n) : "·") + '</b></td><td class="n">' + (c.re && c.n ? pctS(c.n / c.re) + (mb ? " " + vchip(verdict(c.n / c.re, mb, 0, "res")) : "") : "·") + '</td><td class="n">' + nk(c.cl) + '</td><td class="n">' + (c.cl ? money(c.sp / c.cl) : "·") + '</td><td class="n">' + pct(c.cl, c.im) + "</td><td>" + ddmm(c.first) + " - " + ddmm(c.last) + "</td></tr>"; }).join("") + "</table></div>";
}

/* ═════════ ô chọn khoảng thời gian ═════════ */
function rangeBtn() { return '<button class="rbtn" id="rbtn" aria-haspopup="dialog">' + ic("cal", 15) + "<span>" + esc(RG().label) + "</span>" + (covered() ? "" : '<i class="ld"></i>') + ic("down", 14) + "</button>"; }
function openRange() {
  var t = dayStr(new Date()), min = (D && D.min) || addD(t, -89), r = RG();
  var months = [], x = pd(t); x.setDate(1);
  for (var i = 0; i < 36; i++) { var ym = x.getFullYear() + "-" + p2(x.getMonth() + 1); if (ym < min.slice(0, 7)) break; months.push(ym); x.setMonth(x.getMonth() - 1); }
  var fys = []; for (var y = fyOf(t); y >= fyOf(min); y--) fys.push(y);
  var opt = function (v, lb) { return '<button class="ro' + (U.rk === v ? " on" : "") + '" data-rk="' + v + '">' + esc(lb) + "</button>"; };
  var h = '<div class="rpop" role="dialog" aria-modal="true" aria-label="Chọn khoảng thời gian"><div class="rhd"><b>Khoảng thời gian</b><button class="ibtn" id="rx" aria-label="Đóng">' + ic("close", 16) + "</button></div>" +
    '<div class="rsec"><span>Nhanh</span><div class="rgrid">' + QK.map(function (q) { return opt(q[0], q[1]); }).join("") + "</div></div>" +
    '<div class="rsec"><span>Theo năm tài chính</span><div class="rgrid">' + fys.map(function (y) { return opt("fy:" + y, fyName(y) + " · 09/" + String(y).slice(2) + " - 08/" + String(y + 1).slice(2)); }).join("") + "</div></div>" +
    '<div class="rsec"><span>Theo tháng</span><div class="rgrid m">' + months.map(function (ym) { return opt("ym:" + ym, "T" + (+ym.slice(5)) + "/" + ym.slice(2, 4)); }).join("") + "</div></div>" +
    '<div class="rsec"><span>Tự chọn</span><div class="rcus"><label>Từ ngày<input type="date" id="rf" min="' + min + '" max="' + t + '" value="' + r.from + '"></label><label>Đến ngày<input type="date" id="rt" min="' + min + '" max="' + t + '" value="' + r.to + '"></label><button class="btn pri" id="rok">Xem</button></div></div>' +
    '<p class="sm rnote">Dữ liệu có từ ' + dmy(min) + ". Số liệu so với kỳ trước cùng độ dài và cùng kỳ năm trước.</p></div>";
  var s = $("shade"); s.innerHTML = h; s.hidden = false; s.classList.add("rs"); document.body.style.overflow = "hidden";
  function close() { s.hidden = true; s.innerHTML = ""; s.classList.remove("rs"); document.body.style.overflow = ""; }
  s.onclick = function (e) { if (e.target === s) close(); };
  $("rx").onclick = close;
  s.querySelectorAll("[data-rk]").forEach(function (b) { b.onclick = function () { U.rk = b.getAttribute("data-rk"); saveUI(); close(); render(); }; });
  $("rok").onclick = function () { var f = $("rf").value, to = $("rt").value; if (!f || !to) return toast("Chọn đủ 2 ngày."); if (f > to) { var z = f; f = to; to = z; }
    U.rk = "c"; U.from = f; U.to = to; saveUI(); close(); render(); };
}
/* ảnh bài cũ: link ảnh Meta hết hạn sau vài ngày ⇒ hỏi ảnh mới (máy chủ đệm 6 giờ) */
var MDF = {};
function freshMedia() {
  if (!D || !auth()) return;
  var old = addD(dayStr(new Date()), -75);
  var ids = postsIn({ allG: true, allAd: true, noQ: true }).filter(function (p) { return String(p.d).slice(0, 10) < old && !MDF[p.id] && p.md && (p.md.p || (p.md.im || []).length); }).map(function (p) { return p.id; }).slice(0, 50);
  if (!ids.length) return;
  ids.forEach(function (id) { MDF[id] = 1; });
  api("spMedia", { ids: ids.join(",") }).then(function (r) {
    if (!r || !r.ok || !r.md) return; var ch = 0;
    (D.posts || []).forEach(function (p) { var m = r.md[p.id]; if (m) { p.md = { p: m.p || "", t: m.t || (p.md && p.md.t) || "", v: m.v || "", im: m.im || [] }; ch++; } });
    if (ch && $("shade").hidden) { var y = window.scrollY; render(); window.scrollTo(0, y); }
    if (ids.length === 50) freshMedia();
  }, function () {});
}
document.addEventListener("error", function (e) { var t = e.target; if (t && t.tagName === "IMG" && !t.dataset.err) { t.dataset.err = 1; t.classList.add("broken"); } }, true);

/* ═════════ TIN NHẮN MESSENGER (v1.5) — máy chủ đọc 15 phút / lần, Claude phân tích; tên + SĐT khách đã ẩn ═════════ */
var MSG = { key: "", d: null, busy: false, err: "", f: "all", open: "" };
var TOPC = { gia: "#2F6DA8", mua: "#14937A", sp: "#5A84A6", ev: "#B8651A", npp: "#7A5AA6", kn: "#A8433F", hop: "#8A8F98", spam: "#B9BFC7", khac: "#B9BFC7" };
var NEED = { cao: ["up", "Nhu cầu cao"], vua: ["ok", "Đang tìm hiểu"], thap: ["na", "Không có ý mua"] };
function msgLoad(rg) {
  var k = rg.from + "|" + rg.to + "|" + (D && D.gen || "");
  if (MSG.key === k && MSG.d) return MSG.d;
  if (!MSG.busy && auth()) { MSG.busy = true; MSG.err = "";
    api("spMsgs", { from: rg.from, to: rg.to }).then(function (r) { MSG.busy = false; if (r && r.ok) { MSG.key = k; MSG.d = r; ruleAi(r.list); } else MSG.err = (r && r.error) || "Chưa đọc được tin nhắn."; if (U.view === "msg" || U.view === "sum") paintKeep(); else if (U.view === "prod" && SUBJ) { var y = window.scrollY; renderProd(); window.scrollTo(0, y); } },
      function (e) { MSG.busy = false; MSG.err = e.message; if (U.view === "msg") paintKeep(); }); }
  return MSG.d && MSG.d.from === rg.from && MSG.d.to === rg.to ? MSG.d : null;
}
/* v3.0: cuộc trò chuyện chưa được Claude phân tích ⇒ phân loại theo quy tắc từ khoá của máy chủ (rl: chủ đề, sản phẩm, khía cạnh, mức quan tâm) */
function ruleAi(L) { (L || []).forEach(function (c) { if (!c.ai && c.rl) c.ai = { t: c.rl.t, p: c.rl.p || [], need: c.rl.need, s: "", call: c.rl.need === "cao", asp: c.rl.asp || [], dt: "", kw: [], kh: "khac", v2: true, rule: 1 }; }); }
function mins(m) { m = num(m); return m < 60 ? Math.round(m) + " phút" : m < 1440 ? (Math.round(m / 6) / 10).toString().replace(".", ",") + " giờ" : (Math.round(m / 144) / 10).toString().replace(".", ",") + " ngày"; }
function topicName(t) { return (MSG.d && MSG.d.topics && MSG.d.topics[t]) || t; }
function hbars(rows, color, key) {
  var m = Math.max.apply(null, rows.map(function (r) { return r[1]; }).concat([1]));
  return rows.length ? rows.map(function (r) { return '<button class="mbar mb2" data-' + key + '="' + esc(r[0]) + '"><span>' + esc(r[2] || r[0]) + '</span><div class="bar"><i style="width:' + (r[1] / m * 100) + "%;background:" + (r[3] || color) + '"></i></div><b>' + n0(r[1]) + "</b></button>"; }).join("") : '<p class="sm">Chưa có số liệu.</p>';
}
/* v1.7: tên khách, khía cạnh quan tâm, nguồn (quảng cáo / bài / bình luận) */
var ASPC = { gia: "#2F6DA8", congdung: "#14937A", tinhnang: "#5A84A6", cachdung: "#7A5AA6", quycach: "#B8651A", muahang: "#1E6B3A", daotao: "#8A6A1E", sosanh: "#A8433F", khieunai: "#C2410C" };
var SRCC = { ad: "#2F6DA8", ad2: "#7FA6CC", cmt: "#7A5AA6", trang: "#14937A", tu: "#5A84A6", "": "#B9BFC7" };
function aspName(k) { return (MSG.d && MSG.d.aspects && MSG.d.aspects[k]) || k; }
function srcName(k) { return (MSG.d && MSG.d.srcs && MSG.d.srcs[k || ""]) || "Chưa rõ"; }
function khName(k) { return (MSG.d && MSG.d.kh && MSG.d.kh[k]) || "Chưa rõ"; }
function custName(c) { return c.nm || "Khách · " + c.cu; }
/* người trả lời = "nhân viên" (người dùng yêu cầu 06/12/2026); sửa cả tóm tắt cũ Claude viết trước v0.7.1 */
function nv(t) { return String(t || "").replace(/(bài |mức |số )?trung vị/gi, "mức điển hình").replace(/(^|[\s;,.(])(T|t)rang( đã| chưa| vẫn| cũng| có| không)?( trả lời| phản hồi| hướng dẫn| gửi| xác nhận| giải thích| chỉ| báo| tư vấn| hỏi| cung cấp| mời| đề nghị| hẹn| nhắc| chuyển| ghi nhận| hứa)/g,
  function (_, a, T, b, v) { return a + (T === "T" ? "Nhân viên" : "nhân viên") + (b || "") + v; }); }
function withName(t, c) { t = nv(t); return c.nm ? t.replace(/\[khách\]/g, c.nm.split(" ").slice(-1)[0]) : t; }
function srcK(c) { return (c.src && c.src.k) || ""; }
function cnt(L, f) { var o = {}; L.forEach(function (c) { [].concat(f(c) || []).forEach(function (k) { if (k == null) return; o[k] = (o[k] || 0) + 1; }); }); return o; }
function top(o, n) { return Object.keys(o).map(function (k) { return [k, o[k]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, n || 99); }
function kwKey(w) { return nkey(w).replace(/\s+/g, " ").trim(); }
/** Khách quan tâm gì: tóm tắt theo sản phẩm + bảng sản phẩm × khía cạnh + từ khoá + loại khách */
/** Khách đến từ đâu: quảng cáo (chiến dịch ⇒ bài) · bình luận · nút trang · tự nhắn */
/* ═════════ BẢN TIN PHÂN TÍCH (v1.6) — Claude đọc bảng số đang hiện trên màn hình, viết insight ngắn ═════════ */
var DG = { key: "", d: null, busy: false, err: "", t0: 0 };
function apiPost(action, p) {
  return fetch(API, { method: "POST", body: JSON.stringify(Object.assign({ action: action, tk: tk() }, p || {})), redirect: "follow", credentials: "omit" })
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then(function (d) { if (d && d.code === "AUTH") { authFail(d.error); throw new Error(d.error || "Cần đăng nhập"); } return d; });
}
function r1(x) { return Math.round(x * 10) / 10; }
function digestData(rg) {
  var P = postsIn({ allG: true, allAd: true, noQ: true }), PP = postsIn({ allG: true, allAd: true, noQ: true, r: { from: rg.pf, to: rg.pt } });
  var sum = function (a, f) { return a.reduce(function (s, x) { return s + f(x); }, 0); };
  var A = adsIn(rg), AP = adsIn({ from: rg.pf, to: rg.pt }), R = pageRows(), RP = prevPageRows();
  var bv = baseFor(function (b) { return b.v > 0; });
  var agg = function (L, kf) { var o = {}; L.forEach(function (p) { [].concat(kf(p)).forEach(function (k) { var x = o[k] || (o[k] = { bai: 0, luot_xem: 0, tuong_tac: 0 }); x.bai++; x.luot_xem += reach(p); x.tuong_tac += eng(p); }); });
    Object.keys(o).forEach(function (k) { var x = o[k]; x.luot_xem_tb = Math.round(x.luot_xem / x.bai); x.ty_le_tuong_tac_pct = x.luot_xem ? r1(x.tuong_tac * 100 / x.luot_xem) : null; }); return o; };
  var postLite = function (p) { return { ngay: ddmm(p.d), trang: pageName(p.pg).replace("MANI ", ""), dinh_dang: FM[fmt(p)] || fmt(p), nhom: GN[grp(p)], san_pham: prods(p).map(function (c) { return PNAME[c]; }),
    noi_dung: String(p.m || "").replace(/\s+/g, " ").slice(0, 110), luot_xem: reach(p), luot_xem_tu_nhien: orgV(p), tuong_tac: eng(p), ty_le_tuong_tac_pct: reach(p) ? r1(eng(p) * 100 / reach(p)) : 0,
    binh_luan: num(p.co), chia_se: num(p.sh), quang_cao_chi_phi: p.ad ? num(p.ad.sp) : 0 }; };
  var byR = P.slice().sort(function (a, b) { return reach(b) - reach(a); });
  var o = {
    so_lieu_chinh: { bai_dang: [P.length, PP.length], luot_xem_bai: [sum(P, reach), sum(PP, reach)], tuong_tac: [sum(P, eng), sum(PP, eng)],
      nguoi_xem_trang_tb_ngay: [Math.round(pvAvg(R)), Math.round(pvAvg(RP))], luot_xem_trang: [sumCol(R, 5), sumCol(RP, 5)], theo_doi_moi: [sumCol(R, 3), sumCol(RP, 3)],
      chi_phi_quang_cao: [sumCol(A, 4), sumCol(AP, 4)], ket_qua_quang_cao: [sumCol(A, 10), sumCol(AP, 10)], nhap_quang_cao: [sumCol(A, 9), sumCol(AP, 9)],
      ghi_chu: "Mỗi ô = [kỳ này, kỳ trước]. Kỳ trước: " + rg.pf + " đến " + rg.pt },
    muc_thuong_12_thang: { luot_xem_bai_dien_hinh: Math.round(median(bv.map(function (b) { return b.v; }))), ty_le_tuong_tac_dien_hinh_pct: r1(median(bv.map(bER)) * 100), so_bai_12_thang: bv.length },
    theo_nhom: agg(P, function (p) { return GN[grp(p)]; }), theo_dinh_dang: agg(P, function (p) { return FM[fmt(p)] || fmt(p); }),
    theo_san_pham: agg(P.filter(function (p) { return prods(p).length; }), function (p) { return prods(p).map(function (c) { return PNAME[c]; }); }),
    bai_nhieu_luot_xem_nhat: byR.slice(0, 6).map(postLite), bai_it_luot_xem_nhat: byR.length > 8 ? byR.slice(-3).map(postLite) : []
  };
  var S = ADS.d && ADS.key.indexOf(rg.from + "|" + rg.to + "|") === 0 ? ADS.d : null;
  if (S) o.chien_dich_quang_cao = S.camps.slice().sort(function (a, b) { return b.sp - a.sp; }).slice(0, 10).map(function (c) { return { ten: c.name, loai: campKind(c.name), chi_phi: num(c.sp), tiep_can: num(c.re),
    ket_qua: num(c.n), loai_ket_qua: RES_NAME[c.type] || c.type, chi_phi_moi_ket_qua: c.n ? Math.round(c.sp / c.n) : null, MIR_pct: c.re ? r1(c.n * 100 / c.re) : null, tan_suat: c.fq ? r1(c.fq) : null }; });
  var M = MSG.d && MSG.d.from === rg.from && MSG.d.to === rg.to ? MSG.d : null;
  if (M) {
    var L = M.list.filter(function (c) { return (U.page === "all" || c.pg === U.page) && c.ink > 0; });
    var tp = {}, pr = {}, frs = [];
    L.forEach(function (c) { if (c.fr !== "" && c.fr != null && c.a.slice(0, 10) >= rg.from) frs.push(num(c.fr)); if (!c.ai) return; tp[topicName(c.ai.t)] = (tp[topicName(c.ai.t)] || 0) + 1; c.ai.p.forEach(function (x) { pr[PNAME[x] || x] = (pr[PNAME[x] || x] || 0) + 1; }); });
    o.tin_nhan = { cuoc_tro_chuyen: L.length, tin_cua_khach: L.reduce(function (s, c) { return s + c.ink; }, 0), khach_moi: L.filter(function (c) { return c.a.slice(0, 10) >= rg.from; }).length,
      phan_hoi_dau_thuong_gap_phut: frs.length ? Math.round(median(frs)) : null, tra_loi_trong_15_phut_pct: frs.length ? Math.round(frs.filter(function (x) { return x <= 15; }).length * 100 / frs.length) : null,
      dang_cho_tra_loi: L.filter(function (c) { return c.un; }).length, nhu_cau_mua_cao: L.filter(function (c) { return c.ai && c.ai.need === "cao"; }).length, nen_goi_lai: L.filter(function (c) { return c.ai && c.ai.call; }).length,
      chu_de: tp, san_pham_duoc_hoi: pr,
      khia_canh_quan_tam: (function () { var o = {}; L.forEach(function (c) { ((c.ai && c.ai.asp) || []).forEach(function (a) { o[aspName(a)] = (o[aspName(a)] || 0) + 1; }); }); return o; })(),
      san_pham_x_khia_canh: (function () { var o = {}; L.forEach(function (c) { if (!c.ai) return; c.ai.p.forEach(function (p) { var x = o[PNAME[p] || p] || (o[PNAME[p] || p] = {}); (c.ai.asp || []).forEach(function (a) { x[aspName(a)] = (x[aspName(a)] || 0) + 1; }); }); }); return o; })(),
      tu_khoa_khach_nhac: (function () { var o = {}; L.forEach(function (c) { ((c.ai && c.ai.kw) || []).forEach(function (w) { o[w] = (o[w] || 0) + 1; }); }); return top(o, 20); })(),
      loai_khach: (function () { var o = {}; L.forEach(function (c) { if (c.ai) o[khName(c.ai.kh || "khac")] = (o[khName(c.ai.kh || "khac")] || 0) + 1; }); return o; })(),
      nguon: (function () { var o = {}; L.forEach(function (c) { o[srcName(srcK(c))] = (o[srcName(srcK(c))] || 0) + 1; }); return o; })(),
      chien_dich_mang_khach: (function () { var o = {}; L.forEach(function (c) { if (c.src && c.src.c) o[c.src.c] = (o[c.src.c] || 0) + 1; }); return o; })(),
      chi_tiet_nhu_cau_mau: L.filter(function (c) { return c.ai && c.ai.dt; }).slice(0, 15).map(function (c) { return c.ai.dt; }),
      tom_tat_mau: L.filter(function (c) { return c.ai; }).slice(0, 12).map(function (c) { return c.ai.s; }) };
  }
  return o;
}
function digestGet(rg, force) {
  var k = rg.from + "|" + rg.to + "|" + U.page;
  if (!force && DG.key === k && (DG.d || DG.busy)) return DG.d;
  if (!force && DG.key === k && DG.q) return null;   // v3.2: đang chờ bot, hẹn giờ hỏi lại sẽ gọi
  if (DG.busy) return null;
  if (DG.key !== k) { DG.key = k; DG.d = null; DG.err = ""; DG.q = null; clearTimeout(DG.rt); DG.t0 = Date.now(); }
  var adOk = !!adSum(rg, rerender), msOk = !!msgLoad(rg) || !!MSG.err;
  if (!force && (!adOk || !msOk) && Date.now() - DG.t0 < 9000) { clearTimeout(DG.tm); DG.tm = setTimeout(rerender, 1500); return null; }   // chờ số quảng cáo + tin nhắn (≤ 9 giây)
  DG.busy = true; DG.err = ""; if (force) DG.d = null;
  apiPost("spDigest", { from: rg.from, to: rg.to, page: U.page, label: rg.label, data: JSON.stringify(digestData(rg)), force: force ? 1 : "" }).then(function (r) {
    DG.busy = false; if (DG.key !== k) return;
    DG.q = null; clearTimeout(DG.rt);
    if (r && r.ok) { DG.d = r; if (r.note) toast(r.note); }
    else if (r && r.code === "QUEUED") { DG.q = r; DG.rt = setTimeout(function () { if (DG.key === k && !DG.d) { DG.q = null; digestGet(RG()); } }, QWAIT); }   // v3.2: bot Claude viết trong hàng chờ ⇒ hỏi lại sau 2 phút
    else DG.err = (r && r.error) || "Chưa viết được bản tin.";
    rerender();
  }, function (e) { DG.busy = false; DG.err = e.message; rerender(); });
  return null;
}
function rerender() { if (U.view === "sum" || U.view === "msg") { if (!$("shade").hidden) return; var y = window.scrollY; render(); window.scrollTo(0, y); } }
var KIND = { tot: ["up", "Tốt"], xau: ["lo", "Chưa tốt"], chu_y: ["mid", "Cần lưu ý"] };
var AREA = { bai: "Bài đăng", quang_cao: "Quảng cáo", tin_nhan: "Tin nhắn", trang: "Trang" };
/* v3.0: KHÔNG tự gọi Claude (người dùng: tốn token). Mặc định = nhận định theo quy tắc từ số liệu; AI bật ⇒ có nút "Claude viết bản tin", bấm mới gọi. */
function digestCard(rg, onlyArea, fallback) {
  var k = rg.from + "|" + rg.to + "|" + U.page, want = aiOn() && DG.want === k;
  var d = want ? digestGet(rg) : null;
  var head = '<div class="chd"><h3>' + (d ? (onlyArea ? "Bản tin tin nhắn" : "Bản tin phân tích") : "Nhận định nhanh") + " · " + esc(rg.label) + "</h3>" +
    (d ? '<button class="lk" id="dg-re">' + ic("ref", 13) + " Viết lại</button>" : "") + "</div>";
  if (!d) {
    var list = fallback && fallback.length ? '<ul>' + fallback.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : "";
    var foot = !aiOn() ? '<p class="sm">Tính theo quy tắc từ số liệu của trang, không dùng AI.' + (AIS && AIS.can ? ' <button class="lk" data-aiopen>Bật phân tích bằng Claude</button>' : "") + "</p>"
      : !want ? '<button class="btn aigo" id="dg-go">' + ic("spark", 14) + " Claude viết bản tin</button>"
      : DG.err ? '<p class="sm">' + esc(DG.err) + '</p><button class="btn" id="dg-go">Thử lại</button>' : DG.q && !DG.busy ? '<p class="dgw"><i class="ld"></i>' + esc(DG.q.error || "Claude đang viết bản tin, có sau khoảng 15 đến 30 phút.") + "</p>" : '<p class="dgw"><i class="ld"></i>Claude đang đọc số liệu và viết bản tin…</p>';
    if (!list && !aiOn()) return "";
    return '<div class="card pad ins dg">' + head + list + foot + "</div>";
  }
  var pts = d.points.filter(function (p) { return !onlyArea || p.area === onlyArea; });
  if (onlyArea && !pts.length) return "";
  return '<div class="card pad ins dg">' + head + (onlyArea ? "" : '<p class="dgh">' + esc(nv(d.headline)) + "</p>") +
    '<div class="dgp">' + pts.map(function (p) { var k = KIND[p.kind] || KIND.chu_y; return '<div class="pt v-' + k[0] + '"><div class="pt1">' + vchip({ k: k[0], t: k[1] }) + '<span class="ar">' + esc(AREA[p.area] || "") + "</span><b>" + esc(nv(p.title)) + "</b></div><p>" + esc(nv(p.text)) + "</p></div>"; }).join("") + "</div>" + (pts.length > 3 ? '<button class="lk kmore dgmore" data-dgmore>' + ic("down", 13) + " Xem thêm " + (pts.length - 3) + " nhận định</button>" : "") +
    (!onlyArea && d.actions.length ? '<div class="dga"><b>Nên làm</b><ol>' + d.actions.map(function (a) { return "<li>" + esc(nv(a)) + "</li>"; }).join("") + "</ol></div>" : "") +
    '<p class="sm">Claude viết lúc ' + esc(d.at.slice(11, 16) + " " + ddmm(d.at)) + ", chỉ dựa trên số liệu trong app. Kiểm tra lại số trước khi dùng trong báo cáo.</p></div>";
}
function wireDigest() { var b = $("dg-re"); if (b) b.onclick = function () { b.disabled = true; digestGet(RG(), true); rerender(); };
  var g = $("dg-go"); if (g) g.onclick = function () { var rg = RG(); DG.want = rg.from + "|" + rg.to + "|" + U.page; DG.err = ""; DG.key = ""; digestGet(rg); rerender(); }; }

/* ═════════ v1.9 · KHỐI THU GỌN, CHỈ SỐ CHÍNH TRÊN ĐIỆN THOẠI, CÁCH ĐỌC CHỈ SỐ ═════════ */
function isMob() { return window.matchMedia && window.matchMedia("(max-width:720px)").matches; }
var FOLD = ls("sp_fold_v1") || {};
function foldKey(k) { return k + (isMob() ? ":m" : ""); }
/* closed = mặc định đóng cả trên máy tính */
function fold(k, title, hint, inner, closed) {
  var v = FOLD[foldKey(k)], o = v != null ? v : !closed && !isMob();
  return '<details class="fold" data-fold="' + k + '"' + (o ? " open" : "") + '><summary><span class="ft"><b>' + esc(title) + "</b>" + (hint ? '<span class="sm">' + esc(hint) + "</span>" : "") + "</span>" + ic("down", 16) + '</summary><div class="fbody">' + inner + "</div></details>";
}
document.addEventListener("toggle", function (e) { var t = e.target; if (t && t.getAttribute && t.getAttribute("data-fold")) { FOLD[foldKey(t.getAttribute("data-fold"))] = t.open; ls("sp_fold_v1", FOLD); } }, true);
function km(tile) { return tile.replace('class="kpi"', 'class="kpi km"'); }
function moreKpi(n) { return '<button class="lk kmore" data-kmore>' + ic("down", 13) + " Xem thêm " + n + " chỉ số</button>"; }
document.addEventListener("click", function (e) { var g = e.target.closest && e.target.closest("[data-dgmore]"); if (g) { var p = g.previousElementSibling; if (p) p.classList.add("all"); g.remove(); return; }
  var b = e.target.closest && e.target.closest("[data-kmore]"); if (!b) return; var k = b.previousElementSibling; if (k) k.classList.add("all"); b.remove(); });
function flash(t) { var e = $("sync"); if (!e) return; if (isMob()) { toast(t, 2500); return; } e.classList.add("new"); e.textContent = t; clearTimeout(flash._t); flash._t = setTimeout(function () { e.classList.remove("new"); spin(false); }, 4000); }

/* ═════════ v1.9 · HỎI CLAUDE về số liệu đang xem (máy chủ SP_Ask.gs ▸ spAsk, 30 câu / người / ngày) ═════════ */
var ASK = { list: (ls("sp_ask_v1") || []).filter(function (x) { return x && x.q && (x.a || x.pend) && Date.now() - (x.t || 0) < 3 * 864e5; }), busy: false, q: "" };   // v3.2: lưu câu hỏi (bot trả lời sau 15 đến 30 phút)
function askSave() { ls("sp_ask_v1", ASK.list.slice(0, 6)); }
/* v3.2: câu hỏi đang chờ bot ⇒ hỏi spAskGet mỗi 2 phút */
function askPoll() {
  clearTimeout(askPoll.t); var L = ASK.list.filter(function (x) { return x.pend; }); if (!L.length || !auth()) return;
  Promise.all(L.map(function (x) { return api("spAskGet", { id: x.pend }).then(function (r) { if (r && r.ok && r.answer) { x.a = r; delete x.pend; } else if (r && r.code && r.code !== "QUEUED") { x.err = r.error || "Chưa trả lời được."; delete x.pend; } }, function () {}); }))
    .then(function () { askSave(); paintAsk(); if (ASK.list.some(function (x) { return x.pend; })) askPoll.t = setTimeout(askPoll, QWAIT); });
}
setTimeout(askPoll, 5000);
var ASKQ = ["Bài nào hiệu quả nhất và vì sao?", "Vì sao lượt xem tăng hay giảm so với kỳ trước?", "Chiến dịch quảng cáo nào nên tăng ngân sách?", "Khách nhắn tin hỏi gì nhiều nhất?", "Tuần tới nên đăng bài gì?"];
function askCard(rg) {
  if (!aiOn()) return "";   // v3.0: chỉ khi bật phân tích bằng Claude
  var h = '<div class="card pad ask" id="ask"><div class="chd"><h3>Hỏi Claude về số liệu này</h3><span class="sm">' + esc(rg.label) + " · " + (U.page === "all" ? "cả 2 trang" : esc(pageName(U.page))) + "</span></div>" +
    '<form class="askf" id="askf"><input id="askq" type="text" maxlength="300" autocomplete="off" placeholder="Ví dụ: Bài nào nhiều lượt xem nhất tháng này?" value="' + esc(ASK.q) + '"' + (ASK.busy ? " disabled" : "") + '><button class="btn pri" type="submit"' + (ASK.busy ? " disabled" : "") + ">Hỏi</button></form>";
  if (ASK.busy) h += '<p class="dgw"><i class="ld"></i>Claude đang đọc số liệu và trả lời…</p>';
  if (!ASK.list.length && !ASK.busy) h += '<div class="chips askc">' + ASKQ.map(function (q) { return '<button class="chip" type="button" data-ask="' + esc(q) + '">' + esc(q) + "</button>"; }).join("") + "</div>";
  h += ASK.list.slice(0, 3).map(function (x) {
    return '<div class="aska"><p class="askq">' + esc(x.q) + (x.lb ? ' <span class="sm">· ' + esc(x.lb) + "</span>" : "") + "</p>" +
      (x.pend ? '<p class="dgw"><i class="ld"></i>Claude đang trả lời (bot gói đăng ký), có sau khoảng 15 đến 30 phút. App tự hiện khi xong.</p>' : x.err ? '<p class="sm">' + esc(x.err) + "</p>" : "<p>" + esc(nv(x.a.answer)) + "</p>" + (x.a.points && x.a.points.length ? "<ul>" + x.a.points.map(function (t) { return "<li>" + esc(nv(t)) + "</li>"; }).join("") + "</ul>" : "") +
        (x.a.next && x.a.next.length ? '<div class="chips askc">' + x.a.next.map(function (q) { return '<button class="chip" type="button" data-ask="' + esc(q) + '">' + esc(q) + "</button>"; }).join("") + "</div>" : "")) + "</div>";
  }).join("");
  return h + '<p class="sm">Claude chỉ trả lời dựa trên số liệu đang hiện trong app, không có tên khách hàng. Kiểm tra lại số trước khi dùng trong báo cáo.</p></div>';
}
function paintAsk() { var el = $("ask"); if (!el) return; el.outerHTML = askCard(RG()); wireAsk(); }
function wireAsk() {
  var f = $("askf"); if (!f) return;
  f.onsubmit = function (e) { e.preventDefault(); askGo($("askq").value); };
  document.querySelectorAll("#ask [data-ask]").forEach(function (b) { b.onclick = function () { askGo(b.getAttribute("data-ask")); }; });
}
function askGo(q) {
  q = String(q || "").trim(); if (q.length < 4 || ASK.busy) { if (q.length < 4) toast("Nhập câu hỏi (ít nhất vài chữ)."); return; }
  var rg = RG(); adSum(rg); msgLoad(rg);
  ASK.busy = true; ASK.q = q; paintAsk();
  apiPost("spAsk", { q: q, from: rg.from, to: rg.to, page: U.page, label: rg.label, data: JSON.stringify(digestData(rg)) }).then(function (r) {
    ASK.busy = false; ASK.q = "";
    ASK.list.unshift(r && r.ok ? { q: q, a: r, lb: rg.label, t: Date.now() } : r && r.code === "QUEUED" ? { q: q, pend: r.id, lb: rg.label, t: Date.now() } : { q: q, err: (r && r.error) || "Chưa trả lời được, thử lại sau.", lb: rg.label });
    askSave(); paintAsk(); askPoll.t = setTimeout(askPoll, QWAIT);
  }, function (e) { ASK.busy = false; ASK.list.unshift({ q: q, err: "Chưa trả lời được: " + e.message }); paintAsk(); });
}

/* ═════════ v1.9 · CẢNH BÁO (máy chủ SP_Alert.gs ▸ spGen.al): khách nhu cầu cao chờ trả lời, bài lan toả chưa chạy QC, chiến dịch tần suất cao ═════════ */
var AL = { list: [], seen: ls("sp_al_seen") || {}, more: false };
var ALK = { msg: "Tin nhắn", post: "Bài đăng", ad: "Quảng cáo" };
function alertBar() {
  var L = AL.list.filter(function (a) { return !AL.seen[a.k]; });
  if (!L.length) return '<div id="albar"></div>';
  var show = AL.more ? L : L.slice(0, 2);
  return '<div id="albar" class="albar"><div class="alhd"><b>' + ic("info", 15) + " Cần chú ý · " + L.length + '</b><button class="lk" id="al-hide">Ẩn hết</button></div>' +
    show.map(function (a) { return '<div class="al ' + a.kind + '"><button class="alb" data-al="' + esc(a.k) + '"><span class="alk">' + esc(ALK[a.kind] || "") + (a.pg ? " · " + esc(pageName(a.pg).replace("MANI ", "")) : "") + "</span><b>" + esc(a.title) + "</b><span>" + esc(nv(a.text)) + '</span></button><button class="ibtn alx" data-alx="' + esc(a.k) + '" aria-label="Đã xem">' + ic("close", 14) + "</button></div>"; }).join("") +
    (L.length > show.length ? '<button class="lk" id="al-more">Xem thêm ' + (L.length - show.length) + " cảnh báo</button>" : "") + "</div>";
}
function paintAlerts() { var el = $("albar"); if (el) { el.outerHTML = alertBar(); wireAlerts(); } }
function seenAl(k) { AL.seen[k] = Date.now(); var cut = Date.now() - 14 * 864e5; Object.keys(AL.seen).forEach(function (x) { if (AL.seen[x] < cut) delete AL.seen[x]; }); ls("sp_al_seen", AL.seen); }
function wireAlerts() {
  document.querySelectorAll("[data-alx]").forEach(function (b) { b.onclick = function () { seenAl(b.getAttribute("data-alx")); paintAlerts(); }; });
  document.querySelectorAll("[data-al]").forEach(function (b) { b.onclick = function () { var a = AL.list.filter(function (x) { return x.k === b.getAttribute("data-al"); })[0]; if (!a) return; seenAl(a.k); paintAlerts(); go(a.kind === "msg" ? "m" : a.kind === "post" ? "p" : "v", a.kind === "ad" ? "ads" : a.ref); }; });
  var h = $("al-hide"); if (h) h.onclick = function () { AL.list.forEach(function (a) { seenAl(a.k); }); paintAlerts(); };
  var m = $("al-more"); if (m) m.onclick = function () { AL.more = true; paintAlerts(); };
}
/* mở đúng chỗ: m = cuộc trò chuyện · p = bài · v = màn hình (link từ chuông thông báo Report Hub / CRM và email) */
/* ═════════ v1.9 · sau mỗi lần vẽ: dải cảnh báo đầu trang + bảng thành thẻ trên điện thoại ═════════ */
function cardify(root) {
  root.querySelectorAll("table.tb:not(.cardy)").forEach(function (t) {
    var head = t.querySelector("tr"); if (!head || !head.querySelector("th")) return;
    var lb = Array.prototype.map.call(head.children, function (c) { return c.textContent.replace(/\s*↓\s*$/, "").trim(); });
    Array.prototype.forEach.call(t.querySelectorAll("tr"), function (tr, i) { if (!i) return; Array.prototype.forEach.call(tr.children, function (c, j) { if (c.tagName === "TD" && lb[j] && !c.hasAttribute("colspan")) c.setAttribute("data-l", lb[j]); }); });
    t.classList.add("cardy");
  });
}
(function () {
  var main = $("main"), busy = false;
  var mo = new MutationObserver(function () {
    if (busy) return; busy = true;
    try { if (main.firstElementChild && !$("albar") && D && !main.querySelector(".skel")) { main.insertAdjacentHTML("afterbegin", alertBar()); wireAlerts(); } cardify(main); } catch (_) {}
    busy = false; mo.takeRecords();
  });
  mo.observe(main, { childList: true, subtree: true });
})();

/* ═════════ tiện ích v2.0 dùng chung ═════════ */
function head(title, lead, extra) {
  var pages = Object.keys(D.pages || {});
  return warnBox() + '<div class="vhead"><div><h2>' + esc(title) + '</h2><p class="lead">' + esc(lead) + '</p></div></div>' +
    '<div class="fbar"><div class="seg">' + segBtn("page", "all", "Cả 2 trang") + pages.map(function (id) { return segBtn("page", id, pageName(id).replace("MANI ", "")); }).join("") + "</div>" + rangeBtn() + (extra || "") + "</div>";
}
function segBtn(k, v, t) { return '<button data-k="' + k + '" data-val="' + v + '" class="' + (String(U[k]) === String(v) ? "on" : "") + '">' + esc(t) + "</button>"; }
function sec(title, note, inner, cls) { return '<section class="card pad ' + (cls || "") + '"><div class="chd"><h3>' + esc(title) + "</h3>" + (note ? '<span class="sm">' + note + "</span>" : "") + "</div>" + inner + "</section>"; }
function chg(cur, prev, inverse) { return dpill(cur, prev, inverse, "so kỳ trước"); }
function tile(lb, val, cmp, note, act) { return '<div class="kpi' + (act ? " kgo" : "") + '"' + (act ? ' data-go="' + act + '" role="button" tabindex="0"' : "") + "><span>" + esc(lb) + "</span><b>" + val + "</b>" + (cmp || "") + (note ? '<small>' + esc(note) + "</small>" : "") + "</div>"; }

function postBand() { var k = U.page + "|" + (D.gen || ""); if (postBand.k !== k) { postBand.k = k; postBand.v = band(baseFor(function (b) { return b.v > 0; }).map(function (b) { return b.v; })); } return postBand.v; }
function postVerdict(p) {
  var bd = postBand(), r = reach(p);
  if (!bd || !r) return { k: "na", t: "Chưa đủ dữ liệu" };
  var w = VS.reach;
  return r >= bd.p75 ? { k: "up", t: w[0] } : r >= bd.p50 ? { k: "ok", t: w[1] } : r >= bd.p25 ? { k: "mid", t: w[2] } : { k: "lo", t: w[3] };
}
/* tỷ lệ tương tác của 1 bài so với các bài của chính trang 12 tháng (chỉ bài ≥ 50 lượt xem) */
function engBand() { var k = U.page + "|" + (D.gen || ""); if (engBand.k !== k) { engBand.k = k; engBand.v = band(baseFor(function (b) { return b.v >= 50; }).map(bER)); } return engBand.v; }
function engVerdict(p) { var r = reach(p); if (r < 50) return { k: "na", t: "" }; return verdict(eng(p) / r, engBand(), 0, "eng"); }
function engTip() { var bd = engBand(); return bd ? "Tỷ lệ tương tác (cảm xúc + bình luận + chia sẻ ÷ lượt xem) so với các bài của chính trang trong 12 tháng qua: bài điển hình " + pctS(bd.p50) + "; nhóm 1/4 bài tốt nhất từ " + pctS(bd.p75) + "; nhóm 1/4 thấp nhất dưới " + pctS(bd.p25) + "." : ""; }
function vchips(p, one) {
  var a = postVerdict(p), b = one ? { k: "na" } : engVerdict(p);
  return (a.k === "na" ? "" : '<span class="vd ' + a.k + '" data-tip="' + esc(verdictTip(p)) + '">' + esc(a.t) + "</span>") +
    (b.k === "na" ? "" : '<span class="vd ' + b.k + '" data-tip="' + esc(engTip()) + '">' + esc(b.t) + "</span>");
}
function verdictTip(p) { var bd = postBand(); return bd ? "So với các bài của chính trang trong 12 tháng qua: bài điển hình có " + nk(bd.p50) + " lượt xem; nhóm 1/4 bài tốt nhất từ " + nk(bd.p75) + " lượt xem trở lên; nhóm 1/4 bài thấp nhất dưới " + nk(bd.p25) + "." : ""; }

function wireGo() {
  document.querySelectorAll("#main [data-go]").forEach(function (b) { b.onclick = function () { var g = b.getAttribute("data-go").split(":"); if (g[1]) CF.lv = g[1] === "wait" ? "" : g[1], CF.st = g[1] === "wait" ? "wait" : ""; setView(g[0]); }; });
}


/* ═════════ màn hình v1.9 (khôi phục ở v2.1) ═════════ */
function filterBar(withSort) {
  var pages = Object.keys(D.pages || {});
  var h = '<div class="fbar"><div class="seg">' + segBtn("page", "all", "Cả 2 trang") + pages.map(function (id) { return segBtn("page", id, pageName(id).replace("MANI ", "")); }).join("") + "</div>" +
    rangeBtn();
  if (withSort) h += '<button class="btn calgo" data-calgo>' + ic("cal", 15) + " Xem dạng lịch</button>";
  if (withSort) h += '<div class="search">' + ic("search", 15) + '<input id="q" type="search" placeholder="Tìm trong nội dung bài" value="' + esc(U.q) + '"></div>';
  h += "</div>";
  if (withSort) {
    h += '<div class="fbar"><div class="chips">' + chip("g", "all", "Mọi nhóm") + ["sp", "ev", "kh"].map(function (g) { return chip("g", g, GN[g], GC[g]); }).join("") + "</div>" +
      '<div class="chips">' + chip("ad", "all", "Mọi bài") + chip("ad", "yes", "Có quảng cáo") + chip("ad", "no", "Tự nhiên") + "</div>" +
      '<select class="sel" id="f-pp" aria-label="Sản phẩm"><option value="">Mọi sản phẩm</option>' + PRODS.map(function (x) { return '<option value="' + x[0] + '"' + (U.pp === x[0] ? " selected" : "") + ">" + esc(x[2]) + "</option>"; }).join("") + "</select>" +
      '<select class="sel" id="f-fm" aria-label="Hình thức"><option value="">Mọi hình thức</option>' + ["photo", "album", "video", "link", "text"].map(function (t) { return '<option value="' + t + '"' + (U.fm === t ? " selected" : "") + ">" + FM[t] + "</option>"; }).join("") + "</select>"  + '</div>';
  }
  return h;
}
function chip(k, v, t, col) { return '<button class="chip' + (String(U[k]) === String(v) ? " on" : "") + '" data-k="' + k + '" data-val="' + v + '">' + (col ? '<i class="dot" style="background:' + col + '"></i>' : "") + esc(t) + "</button>"; }
function wireFilters() {
  document.querySelectorAll("#main [data-k]").forEach(function (b) {
    b.onclick = function () { var k = b.getAttribute("data-k"), v = b.getAttribute("data-val"); U[k] = v; saveUI(); render(); };
  });
  var rb = $("rbtn"); if (rb) rb.onclick = openRange;
  document.querySelectorAll("#main [data-calgo]").forEach(function (b) { b.onclick = function () { openCal(); }; });
  var q = $("q"); if (q) q.oninput = function () { U.q = q.value; clearTimeout(q._t); q._t = setTimeout(function () { var y = window.scrollY; renderFeed(true); window.scrollTo(0, y); }, 250); };
  var s = $("sort"); if (s) { s.value = U.sort; s.onchange = function () { U.sort = s.value; saveUI(); render(); }; }
  [["f-pp", "pp"], ["f-fm", "fm"]].forEach(function (x) { var e = $(x[0]); if (e) e.onchange = function () { U[x[1]] = e.value; saveUI(); render(); }; });
}
function renderFeed(keepInput) {
  var list = postsIn().filter(function (p) { return (!U.pp || prods(p).indexOf(U.pp) >= 0) && (!U.fm || fmt(p) === U.fm); });
  if (U.sort === "reach") list.sort(function (a, b) { return reach(b) - reach(a); });
  else if (U.sort === "eng") list.sort(function (a, b) { return eng(b) - eng(a); });
  else list.sort(function (a, b) { return String(b.d).localeCompare(String(a.d)); });
  var GA = groupAvg();
  if (keepInput && $("feedList")) { $("feedList").innerHTML = feedHTML(list, GA); $("rail").innerHTML = railHTML(GA); wirePosts(); return; }
  /* v2.4 (người dùng: "không thấy bài mới nhất, hiện bài hôm trước"): dải "Nổi bật" (xếp theo lượt xem) chuyển sang cột phải,
     đầu Bảng tin = dòng thứ tự + giờ lấy số liệu; khoảng đang xem không gồm hôm nay ⇒ báo + nút xem bài mới nhất */
  var today = dayStr(new Date()), rg = RG();
  var h = warnBox() + filterBar(true) +
    '<div class="cols"><section>' + feedHead(list, rg, today) +
    '<div class="feed" id="feedList">' + feedHTML(list, GA) + '</div></section><aside class="rail" id="rail">' + railHTML(GA) + "</aside></div>";
  $("main").innerHTML = h;
  wireFilters(); wirePosts(); wireFeedHead();
}
var SORTN = { "new": "Mới nhất trước", reach: "Nhiều lượt xem nhất trước", eng: "Nhiều tương tác nhất trước" };
function feedHead(list, rg, today) {
  var h = '<div class="fhead"><div class="fh1"><b>' + esc(SORTN[U.sort] || SORTN["new"]) + "</b><span>" + n0(list.length) + " bài · " + esc(rg.label) + "</span></div>" +
    '<div class="seg fsort">' + ["new", "reach", "eng"].map(function (k) { return '<button data-fsort="' + k + '"' + (U.sort === k ? ' class="on"' : "") + ">" + ["Mới nhất", "Nhiều lượt xem", "Nhiều tương tác"][["new", "reach", "eng"].indexOf(k)] + "</button>"; }).join("") + "</div></div>";
  if (rg.to < today) h += '<div class="fnote">Khoảng đang xem kết thúc ngày ' + esc(ddmm(rg.to)) + ", chưa gồm các bài từ hôm đó tới nay. " + '<button class="lk" data-fnow="1">Xem bài mới nhất</button></div>';
  else if (U.sort !== "new" && list.length) h += '<div class="fnote">Đang xếp theo ' + (U.sort === "reach" ? "số lượt xem" : "tương tác") + ", bài mới đăng có thể nằm dưới. " + '<button class="lk" data-fsort="new">Xếp mới nhất trước</button></div>';
  return h;
}
function wireFeedHead() {
  document.querySelectorAll("#main [data-fsort]").forEach(function (b) { b.onclick = function () { U.sort = b.getAttribute("data-fsort"); saveUI(); render(); }; });
  var n = document.querySelector("#main [data-fnow]"); if (n) n.onclick = function () { U.rk = "28"; U.from = ""; U.to = ""; U.sort = "new"; saveUI(); if (covered()) render(); else load(false); };
}
function feedHTML(list, GA) {
  if (!list.length) return '<div class="card empty">Không có bài nào khớp bộ lọc.</div>';
  return list.slice(0, 80).map(function (p) { return postHTML(p, GA); }).join("") + (list.length > 80 ? '<div class="sm" style="text-align:center">Đang hiện 80 / ' + list.length + " bài. Thu hẹp bộ lọc để xem bài khác.</div>" : "");
}
function cmpHTML(p, GA) {
  var a = GA[p.g] && GA[p.g].reach, r = reach(p);
  if (!a || !r) return "";
  var x = r / a, w = Math.min(100, x / 3 * 100);
  var txt = x >= 1.15 ? '<span class="up">gấp ' + x.toFixed(1).replace(".", ",") + " lần</span> trung bình nhóm" : x <= .85 ? '<span class="down">bằng ' + Math.round(x * 100) + "%</span> trung bình nhóm" : "ngang trung bình nhóm";
  return '<div class="cmp">Lượt xem ' + txt + ' <span class="bar"><i style="width:' + w + "%;background:" + GC[p.g] + '"></i></span></div>';
}
function statsHTML(p) {
  return '<div class="stats' + (ppl(p) ? " six" : "") + '">' +
    st(reach(p), "eye", "Lượt xem") + (ppl(p) ? st(ppl(p), "user", "Tiếp cận") : "") + st(p.re, "heart", "Cảm xúc") + st(p.co, "cmt", "Bình luận") + st(p.sh, "share", "Chia sẻ") + st(p.cl, "click", "Nhấp") + "</div>";
}
function st(v, i, t) { return '<div class="st"><b>' + (v === "" || v == null ? "·" : nk(v)) + "</b><span>" + ic(i, 12) + t + "</span></div>"; }
function postHTML(p, GA) {
  var long = String(p.m || "").length > 260 || (String(p.m).match(/\n/g) || []).length > 4;
  var fm = (p.md && p.md.t) || "text";
  return '<article class="post" id="p-' + esc(p.id) + '"><div class="ph"><div class="av ' + pageCls(p.pg) + '">' + esc(initials(pageName(p.pg))) + "</div>" +
    '<div class="who"><b>' + esc(pageName(p.pg)) + "</b><span>" + (Date.now() - pd(p.d) < 864e5 ? '<i class="nw">Mới</i>' : "") + esc(when(p.d)) + "</span></div>" +
    '<div class="tags"><span class="tg ' + p.g + '">' + GN[p.g] + "</span>" + (p.ad ? '<span class="tg ad">Quảng cáo</span>' : "") + '<span class="tg fm">' + esc(FM[fm] || fm) + "</span>" + vchips(p) + "</div></div>" +
    (p.m ? '<div class="msg' + (long ? " cl" : "") + '">' + esc(p.m) + "</div>" + (long ? '<button class="more" data-more="1">Xem thêm</button>' : "") : "") +
    mediaHTML(p) + statsHTML(p) + cmpHTML(p, GA) + adHTML(p) +
    '<div class="pf"><button data-open="' + esc(p.id) + '">' + ic("open", 14) + "Xem chi tiết</button>" +
    (p.u ? '<a href="' + esc(p.u) + '" target="_blank" rel="noopener">' + ic("ext", 14) + "Mở trên Facebook</a>" : "") +
    '<span class="sp">Tỷ lệ tương tác ' + pct(eng(p), reach(p)) + "</span></div></article>";
}
function railHTML(GA) {
  var all = postsIn({ allG: true, allAd: true, noQ: true });
  var top = all.slice().sort(function (a, b) { return reach(b) - reach(a); }).slice(0, 5);
  var hx = top.length ? '<div class="card pad"><h3>Nhiều lượt xem nhất · ' + esc(RG().label) + "</h3>" + top.map(function (p, i) {
    return '<div class="mini" data-open="' + esc(p.id) + '"><span class="mrk">' + (i + 1) + "</span>" + miniImg(p) + '<div style="flex:1;min-width:0"><div class="t">' + esc(String(p.m || "(không có chữ)").slice(0, 110)) + '</div><div class="m">' + esc(pageName(p.pg).replace("MANI ", "")) + " · " + ddmm(p.d) + " · <b>" + nk(reach(p)) + "</b> lượt xem</div></div></div>"; }).join("") + "</div>" : "";
  var adP = all.filter(function (p) { return p.ad; });
  var h = '<div class="card pad"><h3>' + esc(RG().label) + "</h3>" + '<div class="rows">' +
    rw("Bài đăng", n0(all.length)) + rw("Lượt xem (cộng các bài)", nk(all.reduce(function (s, p) { return s + reach(p); }, 0))) +
    rw("Tương tác", nk(all.reduce(function (s, p) { return s + eng(p); }, 0))) + rw("Bài có quảng cáo", adP.length + " / " + all.length) +
    rw("Chi phí quảng cáo theo bài", money(adP.reduce(function (s, p) { return s + num(p.ad.sp); }, 0))) + "</div></div>";
  h = hx + h;
  h += '<div class="card pad"><h3>Hiệu quả theo nhóm bài</h3>' + ["sp", "ev", "kh"].map(function (g) {
    var maxR = Math.max(GA.sp.reach, GA.ev.reach, GA.kh.reach) || 1;
    return '<div style="margin:6px 0 12px"><div class="rw"><b style="color:' + GC[g] + '">' + GN[g] + "</b><span>" + GA[g].n + " bài</span></div>" +
      '<div class="mbar"><span>Lượt xem TB</span><div class="bar"><i style="width:' + (GA[g].reach / maxR * 100) + "%;background:" + GC[g] + '"></i></div><b>' + nk(GA[g].reach) + "</b></div>" +
      '<div class="mbar"><span>Tương tác TB</span><div class="bar"><i style="width:' + (GA[g].eng / (Math.max(GA.sp.eng, GA.ev.eng, GA.kh.eng) || 1) * 100) + "%;background:" + GC[g] + '"></i></div><b>' + nk(GA[g].eng) + "</b></div></div>";
  }).join("") + '<p class="sm">Nhóm bài đang chia tạm theo từ khoá trong nội dung.</p></div>';
  return h;
}
/* ═════════ v3.0 · PHÂN TÍCH (dashboard) — người dùng 08/12/2026: nhóm SP nào hút nhất, chủ đề nào hot nhất, với từng nhóm SP góc nội dung nào tốt nhất,
   thời điểm đăng, đối tượng quảng cáo có hiệu quả với từng loại bài không ⇒ định hướng bài tiếp theo. Tính theo quy tắc, không dùng AI.
   So sánh công bằng giữa 2 trang (Dental ~10k theo dõi, Ophthalmic ~1k): CHỈ SỐ LAN TOẢ = lượt xem của bài ÷ lượt xem bài điển hình của chính trang đó (12 tháng).
   Mặc định tính lượt xem TỰ NHIÊN (trừ phần quảng cáo của bài) để so nội dung, không so tiền quảng cáo. ═════════ */
var DM = { typ: {}, k: "" };
function dmOrg() { return U.dm !== "all"; }
function pvD(p) { return dmOrg() ? orgV(p) : reach(p); }
function typOf(pg) {
  var k = (D.gen || "") + "|" + U.dm; if (DM.k !== k) { DM.k = k; DM.typ = {}; }
  if (DM.typ[pg] == null) { var a = baseRows().filter(function (b) { return b.pg === pg && b.v > 0; }).map(function (b) { return dmOrg() ? Math.max(0, b.v - (b.ai || 0)) : b.v; }).filter(function (v) { return v > 0; });
    DM.typ[pg] = median(a) || 1; }
  return DM.typ[pg];
}
function ixOf(p) { return pvD(p) / typOf(p.pg); }
function xf(x) { return "×" + (x >= 10 ? Math.round(x) : x.toFixed(1)).toString().replace(".", ","); }
function aggP(L) { var vs = L.map(reach).reduce(function (a, b) { return a + b; }, 0), e = L.reduce(function (s, p) { return s + eng(p); }, 0);
  return { n: L.length, ix: median(L.map(ixOf)), v: median(L.map(pvD)), er: vs ? e / vs : 0, sp: L.reduce(function (s, p) { return s + (p.ad ? num(p.ad.sp) : 0); }, 0), L: L }; }
function groupBy(P, kf) { var o = {}; P.forEach(function (p) { [].concat(kf(p) || []).forEach(function (k) { if (k == null || k === "") return; (o[k] = o[k] || []).push(p); }); });
  return Object.keys(o).map(function (k) { var a = aggP(o[k]); a.k = k; return a; }); }
function rankSort(rows, min) { return rows.slice().sort(function (a, b) { return (b.n >= min) - (a.n >= min) || b.ix - a.ix; }); }
function ixTone(x) { return x >= 1.5 ? "t4" : x >= 1.1 ? "t3" : x >= 0.85 ? "t2" : x >= 0.6 ? "t1" : "t0"; }
function rankList(rows, nameF, min, extra, clickK) {
  if (!rows.length) return '<p class="sm">Chưa có bài trong khoảng này.</p>';
  var mx = Math.max.apply(null, rows.map(function (r) { return r.ix; }).concat([1.2]));
  return '<div class="rk2">' + rows.map(function (r, i) { var few = r.n < min;
    return '<button class="r2' + (few ? " few" : "") + '"' + (clickK ? ' data-' + clickK + '="' + esc(r.k) + '"' : "") + '><span class="rn">' + (few ? "·" : i + 1) + '</span><span class="nm">' + esc(nameF(r.k)) + "<small>" + r.n + " bài · tương tác " + pctS(r.er) + (extra ? extra(r) : "") + (few ? " · ít bài, chưa chắc" : "") + "</small></span>" +
      '<span class="bx"><span class="tr"><i class="' + ixTone(r.ix) + '" style="width:' + Math.max(4, Math.min(100, r.ix / mx * 100)) + '%"></i></span><b>' + xf(r.ix) + "</b></span></button>"; }).join("") + "</div>";
}
function dashAudience(rg) {
  var fm = rg.from.slice(0, 7), tm = rg.to.slice(0, 7), bk = {};
  (D.br || []).forEach(function (b) { if (b.length === 7) b = [""].concat(b); if (b[0] && (b[0] < fm || b[0] > tm)) return;
    var kd = b[8] || "", k = b[1] + "|" + b[2] + "|" + kd, o = bk[k] || (bk[k] = { g: b[1], v: b[2], kd: kd, sp: 0, re: 0, im: 0, cl: 0, n: 0 });
    o.sp += num(b[3]); o.re += num(b[4]); o.im += num(b[5]); o.cl += num(b[6]); o.n += num(b[7]); });
  var all = Object.keys(bk).map(function (k) { return bk[k]; });
  if (!all.length) return '<p class="sm">Chưa có số liệu quảng cáo theo tuổi, giới, tỉnh trong khoảng này.</p>';
  var kinds = ["", "Event", "Product", "Khác"].filter(function (k) { return k === "" || all.some(function (o) { return o.kd === k; }); });
  if (kinds.indexOf(DM.ak) < 0) DM.ak = "";
  var A = all.filter(function (o) { return !DM.ak || o.kd === DM.ak; });
  function merge(g) { var o = {}; A.filter(function (x) { return x.g === g; }).forEach(function (x) { var y = o[x.v] || (o[x.v] = { v: x.v, sp: 0, re: 0, im: 0, cl: 0, n: 0 }); ["sp", "re", "im", "cl", "n"].forEach(function (f) { y[f] += x[f]; }); });
    return Object.keys(o).map(function (k) { return o[k]; }).sort(function (a, b) { return b.sp - a.sp; }); }
  function lbl(v) { return String(v).replace(" · female", " · nữ").replace(" · male", " · nam").replace(" · unknown", " · không rõ").replace(/^Unknown$/i, "Không rõ"); }
  function tbl(rows, title) {
    var T = rows.reduce(function (s, r) { s.sp += r.sp; s.n += r.n; s.cl += r.cl; s.im += r.im; return s; }, { sp: 0, n: 0, cl: 0, im: 0 }), avg = T.n ? T.sp / T.n : 0;
    var top = rows.slice(0, 8);
    return '<div class="card pad"><div class="chd"><h3>' + esc(title) + '</h3><span class="sm">' + money(T.sp) + " · " + n0(T.n) + " kết quả" + (avg ? " · TB " + money(avg) + " / kết quả" : "") + "</span></div>" +
      '<div class="tscroll"><table class="tb aud"><tr><th>Nhóm</th><th class="n">Chi phí</th><th class="n">% ngân sách</th><th class="n">Kết quả</th><th class="n">Chi phí / KQ</th><th class="n">CTR</th><th>Đánh giá</th></tr>' +
      top.map(function (r) { var cpr = r.n ? r.sp / r.n : 0, share = T.sp ? r.sp / T.sp : 0;
        var vd = !r.n ? (share >= 0.05 ? { k: "lo", t: "Tốn tiền, chưa có kết quả" } : { k: "na", t: "Chưa có kết quả" }) : !avg ? { k: "na", t: "·" } : cpr <= avg * 0.8 ? { k: "up", t: "Hiệu quả" } : cpr >= avg * 1.25 ? { k: "lo", t: "Đắt" } : { k: "ok", t: "Trung bình" };
        return "<tr><td><b>" + esc(lbl(r.v)) + '</b></td><td class="n">' + money(r.sp) + '</td><td class="n">' + pctS(share) + '</td><td class="n">' + n0(r.n) + '</td><td class="n">' + (r.n ? money(cpr) : "·") + '</td><td class="n">' + (r.im ? pctS(r.cl / r.im) : "·") + "</td><td>" + vchip(vd) + "</td></tr>"; }).join("") +
      "</table></div></div>";
  }
  var ag = merge("Tuổi · Giới"), pv = merge("Tỉnh"), best = ag.filter(function (r) { return r.n >= 3; }).sort(function (a, b) { return a.sp / a.n - b.sp / b.n; })[0];
  var bestP = pv.filter(function (r) { return r.n >= 3; }).sort(function (a, b) { return a.sp / a.n - b.sp / b.n; })[0];
  var waste = ag.concat(pv).filter(function (r) { return !r.n && r.sp > 0; }).sort(function (a, b) { return b.sp - a.sp; })[0];
  var note = [];
  if (best) note.push("Tuổi · giới ra kết quả rẻ nhất" + (DM.ak ? " cho chiến dịch " + DM.ak : "") + ": " + lbl(best.v) + " (" + money(best.sp / best.n) + " / kết quả).");
  if (bestP) note.push("Tỉnh ra kết quả rẻ nhất: " + lbl(bestP.v) + " (" + money(bestP.sp / bestP.n) + " / kết quả).");
  if (waste) note.push("Nhóm tốn " + money(waste.sp) + " mà chưa có kết quả: " + lbl(waste.v) + ". Cân nhắc loại khỏi tệp.");
  return '<div class="seg segk">' + kinds.map(function (k) { return '<button data-ak="' + k + '" class="' + (DM.ak === k ? "on" : "") + '">' + (k === "" ? "Mọi chiến dịch" : k === "Event" ? "Chiến dịch sự kiện" : k === "Product" ? "Chiến dịch sản phẩm" : "Khác") + "</button>"; }).join("") + "</div>" +
    (note.length ? '<ul class="dnote">' + note.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : "") +
    '<div class="two">' + tbl(ag, "Theo tuổi · giới") + tbl(pv, "Theo tỉnh") + "</div>" +
    '<p class="sm">Kết quả theo mục tiêu từng chiến dịch (tin nhắn, khách để lại thông tin, nhấp…). Loại chiến dịch theo tên đặt (… - Event - … / … - Product - …). Đánh giá so với chi phí / kết quả trung bình của chính bảng: rẻ hơn 20% = Hiệu quả, đắt hơn 25% = Đắt.</p>';
}
function renderPerf() {
  var rg = RG(), R = pageRows(), P0 = prevPageRows(), posts = postsIn({ allG: true, allAd: true, noQ: true }), PP = postsIn({ allG: true, allAd: true, noQ: true, r: { from: rg.pf, to: rg.pt } });
  var Pv = covers(P0, rg.pf, rg.pt) ? P0 : null, M = msgLoad(rg);
  var fol = 0; Object.keys(D.fol || {}).forEach(function (id) { if (U.page === "all" || id === U.page) fol += num(D.fol[id]); });
  var sum = function (a, f) { return a.reduce(function (s, x) { return s + f(x); }, 0); };
  var h = head("Phân tích", "Nhóm sản phẩm, chủ đề, góc nội dung, thời điểm và đối tượng quảng cáo nào hiệu quả, để định hướng bài đăng tiếp theo. Tính theo quy tắc từ số liệu Facebook, không dùng AI.") ;
  var av = posts.length ? sum(posts, pvD) / posts.length : 0, avP = PP.length ? sum(PP, pvD) / PP.length : null;
  h += '<div class="kpis k6">' +
    tile("Bài đăng", n0(posts.length), chg(posts.length, D.from <= rg.pf ? PP.length : null), "Số bài trong khoảng") +
    tile(dmOrg() ? "Lượt xem tự nhiên TB / bài" : "Lượt xem TB / bài", nk(av), chg(av, D.from <= rg.pf ? avP : null), dmOrg() ? "Không tính phần quảng cáo của bài" : "Gồm cả lượt do quảng cáo") +
    tile("Tỷ lệ tương tác", pct(sum(posts, eng), sum(posts, reach)), "", "Cảm xúc + bình luận + chia sẻ ÷ lượt xem") +
    tile("Người xem trang / ngày", nk(pvAvg(R)), Pv ? chg(pvAvg(R), pvAvg(Pv)) : "", "Trung bình mỗi ngày, gồm cả qua quảng cáo") +
    tile("Theo dõi mới", n0(sumCol(R, 3)), Pv ? chg(sumCol(R, 3), sumCol(Pv, 3)) : "", "Người mới theo dõi trang") +
    tile("Người theo dõi", n0(fol), "", "Hiện tại") + "</div>";
  // nhóm sản phẩm · chủ đề · góc · định dạng · thời điểm
  var PR = groupBy(posts, prods), GR = groupBy(posts, grp), AN = groupBy(posts, function (p) { return angOf(p); }), FR = groupBy(posts, fmt);
  var asked = {}; if (M) M.list.forEach(function (c) { if (U.page !== "all" && c.pg !== U.page) return; ((c.ai && c.ai.p) || []).forEach(function (x) { asked[x] = (asked[x] || 0) + 1; }); });
  var PRs = rankSort(PR, 3), ANs = rankSort(AN.filter(function (r) { return r.k !== "khac"; }), 3), GRs = rankSort(GR, 2), FRs = rankSort(FR, 2);
  // định hướng
  var REC = [], goodP = PRs.filter(function (r) { return r.n >= 3; });
  if (goodP.length) REC.push(["Nhóm sản phẩm hút nhất", goodP.slice(0, 3).map(function (r) { return PNAME[r.k] + " " + xf(r.ix); }).join(" · ") + ". Ưu tiên lịch đăng cho các nhóm này."]);
  goodP.slice(0, 3).forEach(function (r) { var a = rankSort(groupBy(r.L, function (p) { return angOf(p); }).filter(function (x) { return x.k !== "khac"; }), 2).filter(function (x) { return x.n >= 2; })[0];
    if (a) REC.push(["Với " + PNAME[r.k], "góc \"" + ANAME[a.k] + "\" tốt nhất (" + xf(a.ix) + ", " + a.n + " bài). Bài tiếp theo của nhóm này nên đi theo góc đó."]); });
  var hidden = PRs.filter(function (r) { return r.n >= 1 && r.n <= 2 && r.ix >= 1.4; });
  if (hidden.length) REC.push(["Đăng ít nhưng hút", hidden.slice(0, 3).map(function (r) { return PNAME[r.k] + " (" + r.n + " bài, " + xf(r.ix) + ")"; }).join(", ") + ". Nên thử thêm bài để xác nhận."]);
  var aTop = ANs.filter(function (r) { return r.n >= 3; });
  if (aTop.length >= 2) { REC.push(["Góc nội dung hot nhất", ANAME[aTop[0].k] + " " + xf(aTop[0].ix) + "; yếu nhất: " + ANAME[aTop[aTop.length - 1].k] + " " + xf(aTop[aTop.length - 1].ix) + "."]); }
  var fTop = FRs.filter(function (r) { return r.n >= 2; }); if (fTop.length >= 2) REC.push(["Hình thức", (FM[fTop[0].k] || fTop[0].k) + " lan toả tốt nhất (" + xf(fTop[0].ix) + "), " + (FM[fTop[fTop.length - 1].k] || fTop[fTop.length - 1].k) + " thấp nhất (" + xf(fTop[fTop.length - 1].ix) + ")."]);
  var WK = rankSort(groupBy(posts, function (p) { return String(pd(p.d).getDay()); }), 2).filter(function (r) { return r.n >= 2; }), SL = rankSort(groupBy(posts, slotOf), 2).filter(function (r) { return r.n >= 2; });
  if (WK.length && SL.length) REC.push(["Thời điểm đăng", WD[+WK[0].k] + " và khung " + SL[0].k.toLowerCase() + " cho lượt xem cao nhất (" + xf(WK[0].ix) + " · " + xf(SL[0].ix) + ")."]);
  var askT = Object.keys(asked).sort(function (a, b) { return asked[b] - asked[a]; }).filter(function (k) { var r = PR.filter(function (x) { return x.k === k; })[0]; return !r || r.n <= 1; });
  if (askT.length) REC.push(["Khách hỏi nhiều mà ít bài", askT.slice(0, 3).map(function (k) { return (PNAME[k] || k) + " (" + asked[k] + " cuộc trò chuyện)"; }).join(", ") + ". Nên có bài giới thiệu, báo giá qua nhà phân phối."]);
  h += '<div class="card pad rec"><div class="chd"><h3>' + ic("trophy", 16) + " Định hướng cho bài tiếp theo</h3><span class=\"sm\">" + esc(rg.label) + " · " + posts.length + " bài</span></div>" +
    (REC.length ? '<ol class="recl">' + REC.map(function (x) { return "<li><b>" + esc(x[0]) + ":</b> " + esc(x[1]) + "</li>"; }).join("") + "</ol>" : '<p class="sm">Chưa đủ bài để rút ra định hướng. Chọn khoảng dài hơn (ví dụ 12 tháng qua) ở thanh lọc phía dưới.</p>') +
    (posts.length < 25 ? '<p class="sm">Khoảng này có ít bài; chọn "12 tháng qua" hoặc "FY này" để kết luận chắc hơn.</p>' : "") + "</div>";
  h += '<div class="dmode"><span class="sm">Tính lan toả theo</span><div class="seg">' + segBtn("dm", "org", "Lượt xem tự nhiên") + segBtn("dm", "all", "Gồm quảng cáo") + '</div><button class="lk" data-help="ix">Chỉ số ×1,5 nghĩa là gì?</button></div>';
  h += '<div class="two">' + sec("Nhóm sản phẩm nào hút nhất", "×n = gấp n lần bài điển hình của trang · bấm để xem chi tiết",
    rankList(PRs, function (k) { return PNAME[k] || k; }, 3, function (r) { return asked[r.k] ? " · " + asked[r.k] + " khách hỏi" : ""; }, "pc")) +
    sec("Chủ đề, góc nội dung nào hot nhất", "1 bài có thể thuộc nhiều góc",
    '<div class="seg segg">' + GRs.map(function (r) { return '<span class="gpill ' + r.k + '"><i style="background:' + GC[r.k] + '"></i>' + GN[r.k] + " <b>" + xf(r.ix) + "</b> · " + r.n + " bài</span>"; }).join("") + "</div>" +
    rankList(ANs, function (k) { return ANAME[k]; }, 3, null, "an")) + "</div>";
  // ma trận sản phẩm × góc
  var rowsP = PRs.filter(function (r) { return r.n >= 2; }).slice(0, 10), colsA = ANs.filter(function (r) { return r.n >= 2; }).map(function (r) { return r.k; }).slice(0, 7);
  if (rowsP.length && colsA.length) {
    var tb = '<div class="hm2"><table><thead><tr><th>Nhóm sản phẩm</th>' + colsA.map(function (a) { return "<th>" + esc(ANAME[a]) + "</th>"; }).join("") + "</tr></thead><tbody>" + rowsP.map(function (r) {
      var cells = colsA.map(function (a) { var L = r.L.filter(function (p) { return angOf(p).indexOf(a) >= 0; }); return L.length ? aggP(L) : null; });
      var best = -1, bv = 0; cells.forEach(function (c, i) { if (c && c.n >= 2 && c.ix > bv) { bv = c.ix; best = i; } });
      return '<tr><th><button class="lk2" data-pc="' + esc(r.k) + '">' + esc(PNAME[r.k]) + "</button><small>" + r.n + " bài · " + xf(r.ix) + "</small></th>" + cells.map(function (c, i) {
        return c ? '<td class="' + ixTone(c.ix) + (i === best ? " best" : "") + (c.n < 2 ? " few" : "") + '" title="' + esc(PNAME[r.k] + " · " + ANAME[colsA[i]] + ": " + c.n + " bài, lượt xem bài điển hình " + nk(c.v)) + '"><b>' + xf(c.ix) + "</b><span>" + c.n + " bài</span></td>" : '<td class="nil">·</td>'; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
    h += sec("Với từng nhóm sản phẩm, góc nội dung nào tốt nhất", "Ô viền đậm = góc tốt nhất của nhóm (từ 2 bài) · màu càng đậm càng hút", tb +
      '<div class="hleg"><span class="t0">dưới ×0,6</span><span class="t1">×0,6–0,85</span><span class="t2">×0,85–1,1</span><span class="t3">×1,1–1,5</span><span class="t4">từ ×1,5</span></div>');
  }
  // định dạng + thời điểm
  var slots = ["Sáng (6–11h)", "Trưa (11–14h)", "Chiều (14–18h)", "Tối (18–22h)", "Đêm (22–24h)"], days = [1, 2, 3, 4, 5, 6, 0];
  var grid = '<div class="hm2 tm"><table><thead><tr><th></th>' + slots.map(function (x) { return "<th>" + esc(x.replace(/ \(.*/, "")) + "</th>"; }).join("") + "</tr></thead><tbody>" + days.map(function (d) {
    return "<tr><th>" + WD[d] + "</th>" + slots.map(function (sl) { var L = posts.filter(function (p) { return pd(p.d).getDay() === d && slotOf(p) === sl; }); if (!L.length) return '<td class="nil">·</td>'; var a = aggP(L);
      return '<td class="' + ixTone(a.ix) + (a.n < 2 ? " few" : "") + '" title="' + a.n + ' bài"><b>' + xf(a.ix) + "</b><span>" + a.n + " bài</span></td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
  h += '<div class="two">' + sec("Hình thức bài", "", rankList(FRs, function (k) { return FM[k] || k; }, 2)) + sec("Thời điểm đăng", "Theo giờ đăng bài · ô có 1 bài chỉ để tham khảo", grid) + "</div>";
  // đối tượng quảng cáo
  h += '<h3 class="sec">Đối tượng quảng cáo: hiệu quả theo loại bài</h3>' + dashAudience(rg);
  // diễn biến trang
  var dd0 = {}; R.forEach(function (r) { var d = dd0[r[0]] || (dd0[r[0]] = [0, 0, 0]); d[0] += num(r[6]); d[1] += num(r[7]); d[2] += num(r[3]); });
  var B = bucket(dd0, rg, [0]);
  h += fold("perf-trend", "Diễn biến trang", "Người xem / ngày · tương tác · theo dõi mới, theo " + B.unit, '<div class="three">' + chartCard("Người xem trang / ngày", B, 0, "người / ngày", 0, 1) + chartCard("Tương tác trên trang", B, 1, "tương tác") + chartCard("Theo dõi mới", B, 2, "người") + "</div>");
  $("main").innerHTML = perfSeg() + h; wireFilters(); wirePosts(); wireHelpLinks(); wirePseg();
  document.querySelectorAll("#main [data-pc]").forEach(function (b) { b.onclick = function () { SUBJ = b.getAttribute("data-pc"); setView("prod"); }; });
  document.querySelectorAll("#main [data-an]").forEach(function (b) { b.onclick = function () { SUBJ = "a:" + b.getAttribute("data-an"); setView("prod"); }; });
  document.querySelectorAll("#main [data-ak]").forEach(function (b) { b.onclick = function () { DM.ak = b.getAttribute("data-ak"); var y = window.scrollY; renderPerf(); window.scrollTo(0, y); }; });
}
var MET = [
  ["er", "Tỷ lệ tương tác", "Tương tác ÷ lượt xem bài. Bài càng chạm đúng người quan tâm thì tỷ lệ càng cao."],
  ["rpp", "Lượt xem trung bình / bài", "Mức lan toả của 1 bài."],
  ["ctrp", "Tỷ lệ nhấp của bài", "Nhấp (xem ảnh, mở link, xem thêm) ÷ lượt xem bài."],
  ["mir", "MIR quảng cáo", "Kết quả (tin nhắn, khách để lại thông tin…) ÷ người tiếp cận. Định nghĩa theo KPI MMH C17-01 / C17-02."],
  ["cpr", "Chi phí / kết quả", "Tiền bỏ ra cho 1 kết quả quảng cáo. Càng thấp càng tốt."],
  ["cpm", "Chi phí / 1.000 lượt hiển thị", "Giá để quảng cáo hiện 1.000 lần. Càng thấp càng tốt."],
  ["ctr", "Tỷ lệ nhấp quảng cáo (CTR)", "Nhấp ÷ lượt hiển thị."],
  ["fq", "Tần suất", "Mỗi người thấy quảng cáo bao nhiêu lần. Trên 3 thường gây nhàm, nên đổi nội dung hoặc mở rộng tệp."]
];
function metricsCard(P, A, rg) {
  var cur = {}, bd = {}, sum = function (a, f) { return a.reduce(function (s, x) { return s + f(x); }, 0); };
  var rc = sum(P, reach), en = sum(P, eng), cl = sum(P, function (p) { return num(p.cl); });
  cur.er = rc ? en / rc : null; cur.rpp = P.length ? rc / P.length : null; cur.ctrp = rc ? cl / rc : null;
  var B = baseFor(function (b) { return b.v > 0; });
  bd.er = band(B.map(bER)); bd.rpp = band(B.map(function (b) { return b.v; })); bd.ctrp = band(B.map(function (b) { return b.cl / b.v; }));
  var S = adSum(rg, function () { if (U.view === "sum") renderSum(); }), sp, re, im, n, clk, live = !!S;
  if (S) { var ac = S.acct.length ? S.acct : S.camps; sp = sum(ac, function (x) { return num(x.sp); }); re = sum(ac, function (x) { return num(x.re); }); im = sum(ac, function (x) { return num(x.im); }); n = sum(S.camps, function (x) { return num(x.n); }); clk = sum(ac, function (x) { return num(x.cl); }); }
  else { sp = sumCol(A, 4); re = sumCol(A, 6); im = sumCol(A, 7); clk = sumCol(A, 9); n = sumCol(A, 10); }
  cur.mir = re ? n / re : null; cur.cpr = n ? sp / n : null; cur.cpm = im ? sp / im * 1000 : null; cur.ctr = im ? clk / im : null; cur.fq = re ? im / re : null;
  // mức thường quảng cáo: từng tháng 12 tháng gần nhất (số ngày cộng lại ⇒ chỉ dùng cho chi phí / CTR; MIR dùng từng bài có quảng cáo)
  var mo = {}; (D.ads || []).forEach(function (r) { var k = r[0].slice(0, 7); var o = mo[k] || (mo[k] = [0, 0, 0, 0]); o[0] += num(r[4]); o[1] += num(r[7]); o[2] += num(r[9]); o[3] += num(r[10]); });
  var M = Object.keys(mo).map(function (k) { return mo[k]; });
  bd.cpm = band(M.filter(function (o) { return o[1]; }).map(function (o) { return o[0] / o[1] * 1000; }));
  bd.ctr = band(M.filter(function (o) { return o[1]; }).map(function (o) { return o[2] / o[1]; }));
  bd.cpr = band(M.filter(function (o) { return o[3]; }).map(function (o) { return o[0] / o[3]; }));
  bd.mir = band(baseFor(function (b) { return b.are > 0 && b.an > 0; }).map(function (b) { return b.an / b.are; }));
  var fmtv = { er: pctS, rpp: nk, ctrp: pctS, mir: pctS, cpr: money, cpm: money, ctr: pctS, fq: function (x) { return x.toFixed(1).replace(".", ","); } };
  var inv = { cpr: 1, cpm: 1 };
  var rows = MET.map(function (m) {
    var k = m[0], v = cur[k], vd;
    if (k === "fq") vd = v == null ? { k: "na", t: "Không có quảng cáo" } : v > 3 ? { k: "lo", t: "Cao, dễ nhàm" } : v >= 1.5 ? { k: "ok", t: "Hợp lý" } : { k: "mid", t: "Thấp" };
    else vd = v == null ? { k: "na", t: "Không có số liệu" } : verdict(v, bd[k], inv[k], { er: "eng", rpp: "reach", ctrp: "click", ctr: "click", mir: "res" }[k]);
    var norm = k === "fq" ? "1,5 đến 3" : bd[k] ? fmtv[k](bd[k].p50) : "·";
    return "<tr><td><b>" + esc(m[1]) + '</b><div class="m">' + esc(m[2]) + '</div></td><td class="n"><b>' + (v == null ? "·" : fmtv[k](v)) + '</b></td><td class="n">' + norm + "</td><td>" + vchip(vd) + "</td></tr>";
  }).join("");
  return '<div class="card pad"><div class="chd"><h3>Đọc nhanh chỉ số</h3><span class="sm">So với mức thường của chính trang trong 12 tháng qua' + (live ? "" : " · quảng cáo đang dùng số theo ngày, chờ số cả khoảng") + "</span></div>" +
    '<div class="tscroll"><table class="tb met"><tr><th>Chỉ số</th><th class="n">Khoảng này</th><th class="n">Mức thường</th><th>Đánh giá</th></tr>' + rows + "</table></div>" +
    '<p class="sm">Mức cao nhất = thuộc 1/4 tốt nhất của trang · mức 2 = trên mức thường · mức 3 = dưới mức thường · mức thấp nhất = thuộc 1/4 kém nhất.</p></div>';
}
var TOPG = "all", TOPM = "reach";
function topBlock(P) {
  var f = { reach: reach, eng: eng, rate: function (p) { return reach(p) >= Math.max(30, median(P.map(reach)) * 0.5) ? rate(p) : -1; }, ad: function (p) { return p.ad && num(p.ad.re) ? -num(p.ad.sp) / num(p.ad.re) : -1e12; } }[TOPM];
  var L = P.filter(function (p) { return TOPG === "all" || grp(p) === TOPG; }).sort(function (a, b) { return f(b) - f(a); }).filter(function (p) { return f(p) > -1e11 && f(p) !== -1; }).slice(0, 5);
  var cnt = function (g) { return P.filter(function (p) { return g === "all" || grp(p) === g; }).length; };
  var tab = function (g, t) { return '<button class="ro' + (TOPG === g ? " on" : "") + '" data-tg="' + g + '">' + esc(t) + " · " + cnt(g) + "</button>"; };
  var mt = function (m, t) { return '<button class="ro' + (TOPM === m ? " on" : "") + '" data-tm="' + m + '">' + esc(t) + "</button>"; };
  return '<div class="card pad" id="topc"><div class="chd"><h3>Top bài theo chủ đề</h3></div><div class="rgrid">' + tab("all", "Tất cả") + tab("sp", "Sản phẩm") + tab("ev", "Sự kiện & đào tạo") + tab("kh", "Khác") +
    '</div><div class="rgrid" style="margin-top:6px"><span class="sm" style="align-self:center">Xếp theo</span>' + mt("reach", "Lượt xem") + mt("eng", "Tương tác") + mt("rate", "Tỷ lệ tương tác") + mt("ad", "Quảng cáo rẻ nhất / người") + "</div>" +
    (L.length ? '<ol class="top5">' + L.map(function (p, i) {
      var val = TOPM === "reach" ? nk(reach(p)) + " lượt xem" : TOPM === "eng" ? nk(eng(p)) + " tương tác" : TOPM === "rate" ? pct(eng(p), reach(p)) + " tương tác" : money(num(p.ad.sp) / num(p.ad.re)) + " / người";
      return '<li data-open="' + esc(p.id) + '"><span class="rkn">' + (i + 1) + "</span>" + miniImg(p) + '<div class="tt"><div class="t">' + esc(String(p.m || "(không có chữ)").slice(0, 110)) + '</div><div class="m">' + esc(pageName(p.pg).replace("MANI ", "")) + " · " + ddmm(p.d) + " · " + esc(FM[fmt(p)] || fmt(p)) +
        (prods(p).length ? " · " + esc(prods(p).map(function (c) { return PNAME[c]; }).join(", ")) : "") + '</div></div><b class="vv">' + val + "</b></li>"; }).join("") + "</ol>" : '<div class="empty">Không có bài trong nhóm này.</div>') + "</div>";
}
function formatBlock(P) {
  var F = {}; P.forEach(function (p) { var t = fmt(p), o = F[t] || (F[t] = { t: t, L: [] }); o.L.push(p); });
  var rows = Object.keys(F).map(function (t) { var L = F[t].L, r = L.map(reach); return { t: t, n: L.length, avg: r.reduce(function (a, b) { return a + b; }, 0) / L.length, med: median(r), er: L.reduce(function (s, p) { return s + eng(p); }, 0) / Math.max(1, r.reduce(function (a, b) { return a + b; }, 0)), best: L.slice().sort(function (a, b) { return reach(b) - reach(a); })[0] }; })
    .sort(function (a, b) { return b.avg - a.avg; });
  if (!rows.length) return "";
  var mx = Math.max.apply(null, rows.map(function (r) { return r.avg; }).concat([1])), mxe = Math.max.apply(null, rows.map(function (r) { return r.er; }).concat([0.0001]));
  var ok = rows.filter(function (r) { return r.n >= 2; });
  var win = ok.length >= 2 ? '<p class="win2">' + esc(FM[ok[0].t] || ok[0].t) + " đang hiệu quả nhất về lan toả: TB " + nk(ok[0].avg) + " lượt xem / bài" + (ok[ok.length - 1] ? ", gấp " + (ok[0].avg / Math.max(1, ok[ok.length - 1].avg)).toFixed(1).replace(".", ",") + " lần " + esc(FM[ok[ok.length - 1].t] || ok[ok.length - 1].t) : "") + ".</p>" : "";
  return '<div class="card pad"><div class="chd"><h3>So sánh định dạng bài</h3><span class="sm">Bài điển hình: bài đứng giữa khi xếp các bài theo lượt xem</span></div>' + win +
    '<div class="tscroll"><table class="tb fmt"><tr><th>Định dạng</th><th class="n">Bài</th><th class="w">Lượt xem TB / bài</th><th class="n">Bài điển hình</th><th class="w">Tỷ lệ tương tác</th><th>Bài tốt nhất</th></tr>' +
    rows.map(function (r) { return "<tr><td><b>" + esc(FM[r.t] || r.t) + '</b></td><td class="n">' + r.n + '</td><td class="w"><div class="cbar"><i style="width:' + (r.avg / mx * 100) + '%"></i></div><b>' + nk(r.avg) + '</b></td><td class="n">' + nk(r.med) +
      '</td><td class="w"><div class="cbar"><i style="width:' + (r.er / mxe * 100) + '%;background:#B8651A"></i></div><b>' + pctS(r.er) + '</b></td><td><div class="mini0" data-open="' + esc(r.best.id) + '" style="cursor:pointer">' + miniImg(r.best) + '<div class="m">' + nk(reach(r.best)) + " lượt xem · " + ddmm(r.best.d) + "</div></div></td></tr>"; }).join("") +
    "</table></div>" + (rows.some(function (r) { return r.n < 2; }) ? '<p class="sm">Định dạng chỉ có 1 bài chưa đủ để kết luận.</p>' : "") + "</div>";
}
var PROD_OPEN = "";
function renderProd() {
  if (SUBJ) return renderSubj();
  var rg = RG(), P = postsIn({ allG: true, allAd: true, noQ: true }).filter(function (p) { return p.m != null; });
  var bd = band(baseFor(function (b) { return b.v > 0; }).map(bER)), bdr = band(baseFor(function (b) { return b.v > 0; }).map(function (b) { return b.v; }));
  var by = {}; P.forEach(function (p) { prods(p).forEach(function (c) { (by[c] = by[c] || []).push(p); }); });
  var unk = P.filter(function (p) { return grp(p) === "sp" && !prods(p).length; });
  var h = warnBox() + '<div class="fbar">' + rangeBtn() + '<div class="seg">' + segBtn("page", "all", "Cả 2 trang") + Object.keys(D.pages || {}).map(function (id) { return segBtn("page", id, pageName(id).replace("MANI ", "")); }).join("") + "</div>" +
    '<span class="sm">' + P.filter(function (p) { return prods(p).length; }).length + " / " + P.length + " bài nhắc tới sản phẩm MMH</span></div>";
  h += subjCards(P) + '<h3 class="sec sj0">Phân tích theo nhóm sản phẩm MMH</h3>';
  ["nk", "mk", "ng"].forEach(function (sp) {
    var G = PRODS.filter(function (x) { return x[1] === sp; });
    var aAll = statOf(P), mxp = scale(G.map(function (x) { return statOf(by[x[0]] || []).med; }), aAll.med);
    var empP = G.filter(function (x) { return !(by[x[0]] || []).length; }).map(function (x) { return x[2]; });
    h += '<h3 class="sec">' + SPEC[sp] + '</h3><div class="pgrid">' + G.filter(function (x) { return (by[x[0]] || []).length; }).map(function (x) {
      var L = by[x[0]] || [], st = statOf(L);
      var ad = L.filter(function (p) { return p.ad; }), asp = ad.reduce(function (s, p) { return s + num(p.ad.sp); }, 0), are = ad.reduce(function (s, p) { return s + num(p.ad.re); }, 0), an = ad.reduce(function (s, p) { return s + num(p.ad.n); }, 0);
      var best = L.slice().sort(function (a, b) { return reach(b) - reach(a); })[0];
      if (!L.length) return '<div class="pcard empty0"><b>' + esc(x[2]) + '</b><span class="sm">Chưa có bài trong khoảng này</span></div>';
      return scard({ attr: 'data-pc="' + x[0] + '"', on: PROD_OPEN === x[0], title: x[2], n: L.length, med: st.med, base: aAll.med, mx: mxp, er: st.er, erv: verdict(st.er, bd, 0, "eng"),
        ad: ad.length ? money(asp) + " · MIR " + (are ? pctS(an / are) : "·") : "Chưa chạy", best: best });
    }).join("") + (empP.length ? '<div class="pempty">Chưa có bài trong khoảng này: ' + esc(empP.join(" · ")) + "</div>" : "") + "</div>";
    if (PRODS.some(function (x) { return x[1] === sp && x[0] === PROD_OPEN; })) h += prodList(by[PROD_OPEN] || [], PNAME[PROD_OPEN]);
  });
  if (unk.length) h += '<h3 class="sec">Bài sản phẩm chưa nhận ra nhóm · ' + unk.length + "</h3>" + '<div class="card pad">' + unk.slice(0, 12).map(function (p) { return '<div class="mini" data-open="' + esc(p.id) + '">' + miniImg(p) + '<div style="flex:1;min-width:0"><div class="t">' + esc(String(p.m || "").slice(0, 140)) + '</div><div class="m">' + ddmm(p.d) + " · " + nk(reach(p)) + " lượt xem</div></div></div>"; }).join("") + '<p class="sm">Bài không ghi tên sản phẩm cụ thể. Ghi rõ tên (JIZAI, DIA-BURS, Manipler…) trong nội dung để app tự xếp đúng nhóm.</p></div>';
  h += '<p class="sm">Nhóm sản phẩm theo bảng 15 nhóm sản phẩm MMH dùng chung với hệ thống theo dõi thầu. App nhận ra nhóm qua tên sản phẩm trong nội dung bài.</p>';
  $("main").innerHTML = perfSeg() + h; wireFilters(); wirePosts(); wirePseg();
  document.querySelectorAll("[data-pc]").forEach(function (b) { b.onclick = function () { SUBJ = b.getAttribute("data-pc"); renderProd(); window.scrollTo(0, 0); }; });
  document.querySelectorAll("[data-sj]").forEach(function (b) { b.onclick = function () { SUBJ = b.getAttribute("data-sj"); renderProd(); window.scrollTo(0, 0); }; });
}
function prodList(L, name) {
  L = L.slice().sort(function (a, b) { return reach(b) - reach(a); });
  return '<div class="card pad plist"><div class="chd"><h3>' + esc(name) + " · " + L.length + ' bài</h3><span class="sm">Xếp theo lượt xem</span></div>' + L.map(function (p) {
    return '<div class="mini" data-open="' + esc(p.id) + '">' + miniImg(p) + '<div style="flex:1;min-width:0"><div class="t">' + esc(String(p.m || "").slice(0, 140)) + '</div><div class="m">' + esc(pageName(p.pg).replace("MANI ", "")) + " · " + ddmm(p.d) + " · " + esc(FM[fmt(p)] || fmt(p)) + (p.ad ? " · QC " + money(p.ad.sp) : "") + '</div></div><div style="text-align:right"><b>' + nk(reach(p)) + '</b><div class="m">' + pct(eng(p), reach(p)) + " tương tác</div></div></div>"; }).join("") + "</div>";
}

/* ═════════ v1.8 · PHÂN TÍCH SÂU THEO CHỦ ĐỀ / NHÓM SẢN PHẨM / GÓC NỘI DUNG ═════════
   SUBJ = mã nhóm SP (NK-…) · "g:sp|ev|kh" (chủ đề) · "a:<góc>" (góc nội dung). So với mọi bài của trang trong cùng khoảng. */
function renderSubj() {
  var s = SUBJ, rg = RG(), A = postsIn({ allG: true, allAd: true, noQ: true }).filter(function (p) { return p.m != null; }), S = A.filter(function (p) { return inSubj(p, s); });
  var x = statOf(S), a = statOf(A), Q = subjMsgs(s, rg);
  var bdr = band(baseFor(function (b) { return b.v > 0; }).map(function (b) { return b.v; })), bd = band(baseFor(function (b) { return b.v > 0; }).map(bER));
  var ad = S.filter(function (p) { return p.ad; }), asp = ad.reduce(function (t, p) { return t + num(p.ad.sp); }, 0), are = ad.reduce(function (t, p) { return t + num(p.ad.re); }, 0), an = ad.reduce(function (t, p) { return t + num(p.ad.n); }, 0);
  var h = warnBox() + '<div class="sjhd"><button class="lk" id="sj-back">‹ Tất cả chủ đề và sản phẩm</button><h2>' + esc(subjName(s)) + '</h2><div class="fbar">' + rangeBtn() + '<div class="seg">' + segBtn("page", "all", "Cả 2 trang") + Object.keys(D.pages || {}).map(function (id) { return segBtn("page", id, pageName(id).replace("MANI ", "")); }).join("") + "</div>" +
    (U.rk !== "all" ? '<button class="btn" id="sj-all">Xem toàn bộ lịch sử</button>' : "") + "</div></div>";
  if (!S.length) { $("main").innerHTML = perfSeg() + h + '<div class="empty">Chưa có bài thuộc nhóm này trong ' + esc(rg.label.toLowerCase()) + ". Chọn khoảng dài hơn.</div>"; wireFilters(); wireSubj(s, rg, S, A, Q); wirePseg(); return; }
  var tm = x.med / Math.max(1, a.med);
  h += '<div class="kpis k6">' +
    '<div class="kpi"><span>Bài đăng</span><b>' + S.length + '</b><em class="mut">' + pct(S.length, A.length) + " số bài của trang</em></div>" +
    '<div class="kpi"><span>Lượt xem bài điển hình</span><b>' + nk(x.med) + "</b>" + vchip(verdict(x.med, bdr, 0, "reach")) + (tm >= 0.95 && tm <= 1.05 ? '<span class="dl"><em class="dp mut">≈ mức chung</em><small>của trang</small></span>' : '<span class="dl"><em class="dp ' + (tm >= 1 ? "up" : "down") + '">' + ARW[tm >= 1 ? "up" : "down"] + (tm >= 1 ? "×" + xTimes(x.med, a.med) : Math.round((1 - tm) * 100) + "%") + "</em><small>" + (tm >= 1 ? "so với" : "thấp hơn") + " mức chung của trang</small></span>") + "</div>" +
    '<div class="kpi"><span>Tỷ lệ tương tác</span><b>' + pctS(x.er) + "</b>" + vchip(verdict(x.er, bd, 0, "eng")) + '<em class="mut">Trang: ' + pctS(a.er) + "</em></div>" +
    '<div class="kpi"><span>Tổng lượt xem · tương tác</span><b>' + nk(x.reach) + '</b><em class="mut">' + nk(x.eng) + " tương tác</em></div>" +
    '<div class="kpi"><span>Quảng cáo theo bài</span><b>' + (ad.length ? money(asp) : "·") + '</b><em class="mut">' + (ad.length ? ad.length + " bài · MIR " + (are ? pctS(an / are) : "·") : "Chưa chạy") + "</em></div>" +
    '<div class="kpi"><span>Khách nhắn hỏi</span><b>' + (Q && Q.L ? Q.L.length : "·") + '</b><em class="mut">' + (Q && Q.L ? Q.hi + " khách 4 đến 5 sao" : Q && Q.wait ? "Đang đọc…" : "Không áp dụng") + "</em></div></div>";
  var T = subjTips(S, A, s, Q, rg);
  h += '<div class="card pad ins sjtip"><div class="chd"><h3>Đánh giá và gợi ý từ số liệu</h3></div><ul>' + T.map(function (t) { return '<li class="v-' + t[0] + '">' + esc(t[1]) + "</li>"; }).join("") + "</ul></div>";
  h += subjAICard(s, rg);
  var mo = {}; S.forEach(function (p) { var m = String(p.d).slice(0, 7); (mo[m] = mo[m] || []).push(p); });
  var mk = Object.keys(mo).sort(); if (mk.length) { var m0 = mk[0], m1 = mk[mk.length - 1]; mk = []; for (var yy = +m0.slice(0, 4), mm = +m0.slice(5, 7); yy * 100 + mm <= +m1.replace("-", ""); mm = mm === 12 ? (yy++, 1) : mm + 1) { var kk = yy + "-" + p2(mm); mk.push(kk); mo[kk] = mo[kk] || []; } }
  var mfmt = function (k) { return k.slice(5, 7) + "/" + k.slice(2, 4); };
  if (mk.length >= 2) h += '<div class="two"><div class="card pad"><div class="chd"><h3>Số bài theo tháng</h3><b>' + S.length + "</b></div>" + barChart(mk, mk.map(function (k) { return mo[k].length; }), mfmt, "bài", false, "#5A84A6") + '</div><div class="card pad"><div class="chd"><h3>Lượt xem bài điển hình theo tháng</h3></div>' + barChart(mk, mk.map(function (k) { return median(mo[k].map(reach)); }), mfmt, "lượt xem", false, "#2F6DA8") + "</div></div>";
  var tabs = [dimTable("Theo định dạng", dimRows(S, fmt), function (k) { return FM[k] || k; })];
  if (s.indexOf("a:") === 0) tabs.push(dimTable("Theo nhóm sản phẩm", dimRows(S.filter(function (p) { return prods(p).length; }), function (p) { return prods(p); }), function (k) { return PNAME[k] || k; }));
  else tabs.push(dimTable("Theo góc nội dung", dimRows(S, angOf), function (k) { return ANAME[k]; }, "1 bài có thể thuộc nhiều góc"));
  if (s.indexOf("g:") === 0 && s !== "g:sp") tabs.push(dimTable("Theo nhóm sản phẩm", dimRows(S.filter(function (p) { return prods(p).length; }), function (p) { return prods(p); }), function (k) { return PNAME[k] || k; }));
  tabs.push(dimTable("Theo ngày trong tuần", dimRows(S, function (p) { return WD[pd(p.d).getDay()]; }, WD.slice(1).concat([WD[0]])), String));
  tabs.push(dimTable("Theo khung giờ đăng", dimRows(S, slotOf, ["Sáng (6–11h)", "Trưa (11–14h)", "Chiều (14–18h)", "Tối (18–22h)", "Đêm (22–24h)", "Đêm (0–6h)"]), String));
  tabs.push(dimTable("Theo độ dài nội dung", dimRows(S, lenOf, ["Ngắn (< 300 ký tự)", "Vừa (300–800 ký tự)", "Dài (> 800 ký tự)"]), String));
  tabs.push(dimTable("Quảng cáo và tự nhiên", dimRows(S, function (p) { return p.ad ? "Có chạy quảng cáo" : "Tự nhiên"; }), String, "Lượt xem gồm cả lượt từ quảng cáo"));
  h += '<div class="sjg">' + tabs.join("") + "</div>";
  var byR = S.slice().sort(function (p, q) { return reach(q) - reach(p); }), li = function (p, i) { return '<li data-open="' + esc(p.id) + '"><span class="rkn">' + (i + 1) + "</span>" + miniImg(p) + '<div class="tt"><div class="t">' + esc(String(p.m || "(không có chữ)").slice(0, 120)) + '</div><div class="m">' + esc(pageName(p.pg).replace("MANI ", "")) + " · " + ddmm(p.d) + " · " + esc(FM[fmt(p)] || fmt(p)) + " · " + esc(angOf(p).map(function (k) { return ANAME[k]; }).join(", ")) + '</div></div><b class="vv">' + nk(reach(p)) + '<span class="m"> lượt xem · ' + pctS(rate(p)) + "</span></b></li>"; };
  h += '<div class="two"><div class="card pad"><h3>Bài hiệu quả nhất</h3><ol class="top5">' + byR.slice(0, 5).map(li).join("") + "</ol></div>" +
    (byR.length > 6 ? '<div class="card pad"><h3>Bài ít lượt xem nhất</h3><ol class="top5">' + byR.slice(-3).reverse().map(li).join("") + "</ol></div>" : "") + "</div>";
  if (Q && Q.L && Q.L.length) h += '<div class="card pad"><div class="chd"><h3>Khách nhắn hỏi gì về nhóm này · ' + Q.L.length + ' cuộc trò chuyện</h3><button class="lk" id="sj-msg">Mở Tin nhắn ›</button></div>' +
    hbars(Q.asp.map(function (y) { return [y[0], y[1], aspName(y[0]), ASPC[y[0]]]; }), "#5A84A6", "sja") +
    (Q.kw.length ? '<div class="kwc">' + Q.kw.map(function (w) { return '<span class="kw">' + esc(w[0]) + " <b>" + w[1] + "</b></span>"; }).join("") + "</div>" : "") +
    (Q.dt.length ? '<ul class="sjdt">' + Q.dt.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" : "") + "</div>";
  if (s.indexOf(":") < 0) { var CC = custLoad() ? custIn(rg, true).filter(function (c) { return c.ai && c.ai.p.indexOf(s) >= 0; }).sort(function (p, q) { return stars(q) - stars(p) || (p.b < q.b ? 1 : -1); }) : null;
    h += '<div class="card pad"><div class="chd"><h3>Khách quan tâm nhóm này</h3><span class="sm">' + (CC ? CC.length + " khách, nhiều sao trước" : "") + "</span></div>" + (!CC ? '<p class="dgw"><i class="ld"></i>Đang tải…</p>' : CC.length ? '<div class="culist">' + CC.slice(0, 12).map(crow).join("") + "</div>" + (CC.length > 12 ? '<button class="lk more2" data-go="cust" data-cpp="' + esc(s) + '">Xem cả ' + CC.length + " khách ›</button>" : "") : '<p class="sm">Chưa có khách nhắn hỏi về nhóm này trong khoảng thời gian đã chọn.</p>') + "</div>"; }
  h += '<details class="card pad sjall"><summary>Tất cả ' + S.length + " bài của nhóm</summary>" + prodList(S, subjName(s)).replace('<div class="card pad plist">', '<div class="plist">') + "</details>";
  $("main").innerHTML = perfSeg() + h; wireFilters(); wirePosts(); wireSubj(s, rg, S, A, Q); wireCustRows(); wirePseg();
  document.querySelectorAll("#main [data-cpp][data-go]").forEach(function (b) { b.onclick = function () { CF.pp = b.getAttribute("data-cpp"); CF.lv = ""; CF.st = ""; setView("cust"); }; });
}
function wireSubj(s, rg, S, A, Q) {
  var b = $("sj-back"); if (b) b.onclick = function () { SUBJ = ""; renderProd(); window.scrollTo(0, 0); };
  b = $("sj-all"); if (b) b.onclick = function () { U.rk = "all"; saveUI(); render(); };
  b = $("sj-ai"); if (b) b.onclick = function () { subjAI(s, rg, S, A, Q, false); renderProd(); };
  b = $("sj-re"); if (b) b.onclick = function () { subjAI(s, rg, S, A, Q, true); renderProd(); };
  b = $("sj-msg"); if (b) b.onclick = function () { MSG.f = s.indexOf(":") < 0 ? "p:" + s : "all"; U.mseg = "an"; setView("msg"); };
}
/* v2.3: thẻ chủ đề / góc / nhóm sản phẩm — con số lớn + thanh so với mức chung của trang (cùng thang trong 1 nhóm thẻ, vạch đứng = mức chung) */
function scale(vals, base) { return Math.max.apply(null, vals.concat([base, 1])) * 1.12; }
function scard(o) {
  // o: {attr, title, n, med, base, mx, er, erv, sub, ad, best, on}
  var ratio = o.base ? o.med / o.base : 1, near = ratio >= 0.95 && ratio <= 1.05;
  var cmp = !o.base ? "" : near ? '<em class="dp mut">≈ mức chung</em>' : '<em class="dp ' + (ratio >= 1 ? "up" : "down") + '">' + ARW[ratio >= 1 ? "up" : "down"] + (ratio >= 1 ? "×" + xTimes(o.med, o.base) : Math.round((1 - ratio) * 100) + "%") + "</em>";
  return '<button class="pcard sc' + (o.on ? " on" : "") + '" ' + o.attr + '><div class="sch"><b>' + esc(o.title) + '</b><span class="scn">' + o.n + " bài</span></div>" +
    '<div class="scv"><b>' + nk(o.med) + '</b><span>lượt xem<br>mỗi bài điển hình</span></div>' +
    '<div class="mtr" title="Thanh: lượt xem của bài điển hình. Vạch đứng: mức chung của trang (' + nk(o.base) + ')."><i style="width:' + Math.min(100, o.med / o.mx * 100).toFixed(1) + '%"></i><u style="left:' + Math.min(100, o.base / o.mx * 100).toFixed(1) + '%"></u></div>' +
    '<div class="scc">' + cmp + "<small>" + (near ? "Mức chung của trang " + nk(o.base) : (ratio >= 1 ? "so với" : "thấp hơn") + " mức chung " + nk(o.base)) + "</small></div>" +
    '<div class="scf"><span>Tương tác <b>' + pctS(o.er) + "</b></span>" + (o.erv ? vchip(o.erv) : "") + "</div>" +
    (o.ad != null ? '<div class="scf"><span>Quảng cáo <b>' + o.ad + "</b></span></div>" : "") +
    (o.best ? '<div class="pbest">' + miniImg(o.best) + '<span class="m">Tốt nhất: ' + nk(reach(o.best)) + " lượt xem · " + ddmm(o.best.d) + "</span></div>" : "") +
    (o.sub ? '<span class="sm">' + esc(o.sub) + "</span>" : "") + "</button>";
}
function subjCards(P) {
  var A = P, a = statOf(A), bd = band(baseFor(function (b) { return b.v > 0; }).map(bER));
  var set = function (list) {   // list: [[s, title, sub]]
    var X = list.map(function (x) { var L = A.filter(function (p) { return inSubj(p, x[0]); }); return { x: x, L: L, st: statOf(L) }; });
    var mx = scale(X.filter(function (o) { return o.L.length; }).map(function (o) { return o.st.med; }), a.med);
    var emp = X.filter(function (o) { return !o.L.length; }).map(function (o) { return o.x[1]; });
    return X.filter(function (o) { return o.L.length; }).map(function (o) {
      return scard({ attr: 'data-sj="' + o.x[0] + '"', title: o.x[1], n: o.L.length, med: o.st.med, base: a.med, mx: mx, er: o.st.er, erv: verdict(o.st.er, bd, 0, "eng"), sub: o.x[2] });
    }).join("") + (emp.length ? '<div class="pempty">Chưa có bài trong khoảng này: ' + esc(emp.join(" · ")) + "</div>" : "");
  };
  return '<h3 class="sec">Theo chủ đề</h3><p class="sm hint">Thanh xanh: lượt xem của bài điển hình trong nhóm. Vạch đứng: mức chung của trang. Bấm 1 thẻ để xem phân tích đầy đủ.</p><div class="pgrid">' + set(["sp", "ev", "kh"].map(function (g) { return ["g:" + g, GN[g]]; })) + "</div>" +
    '<h3 class="sec">Theo góc nội dung</h3><div class="pgrid">' + set(ANG.map(function (x) { return ["a:" + x[0], x[1]]; }).concat([["a:khac", ANAME.khac, "Bài không thuộc góc nào ở trên"]])) + "</div>";
}
var SUMSORT = "reach";
function renderSum() {
  var rg = RG(), pr = { from: rg.pf, to: rg.pt };
  var P = postsIn({ allG: true, allAd: true, noQ: true }), PP = postsIn({ allG: true, allAd: true, noQ: true, r: pr });
  var A = adsIn(rg), AP = adsIn(pr), R = pageRows(), RP = prevPageRows(), okP = covers(RP, rg.pf, rg.pt);
  var sum = function (a, f) { return a.reduce(function (s, x) { return s + f(x); }, 0); };
  var sp = sumCol(A, 4), spP = sumCol(AP, 4), im = sumCol(A, 7), imP = sumCol(AP, 7), cl = sumCol(A, 9), clP = sumCol(AP, 9), res = sumCol(A, 10), resP = sumCol(AP, 10);
  var rc = sum(P, reach), rcP = sum(PP, reach), en = sum(P, eng), enP = sum(PP, eng);
  var pv = pvAvg(R), pvP = okP ? pvAvg(RP) : null, fl = sumCol(R, 3), flP = okP ? sumCol(RP, 3) : null;
  var hasPrevPosts = D.from <= rg.pf;
  var h = warnBox() + '<div class="fbar">' + rangeBtn() + '<div class="seg">' + segBtn("page", "all", "Cả 2 trang") + Object.keys(D.pages || {}).map(function (id) { return segBtn("page", id, pageName(id).replace("MANI ", "")); }).join("") + "</div>" +
    '<button class="btn calgo" data-calgo>' + ic("cal", 15) + " Lịch bài đăng</button>" + '<span class="sm">So với kỳ trước: ' + dmy(rg.pf) + " - " + dmy(rg.pt) + "</span></div>";
  // ① các con số chính
  var pday = function (p) { return String(p.d).slice(0, 10); }, rday = function (r) { return r[0]; };
  h += '<div class="kpis k8">' +
    kpiTile("Bài đăng", n0(P.length), P.length, hasPrevPosts ? PP.length : null, "Số bài đã đăng trong khoảng thời gian chọn.", 0, serOf(dayMap(P, pday, function () { return 1; }))) +
    km(kpiTile("Lượt xem bài", nk(rc), rc, hasPrevPosts ? rcP : null, "Cộng lượt xem của các bài đăng trong khoảng (Meta tính mỗi lần nội dung hiện trên màn hình; 1 lượt xem lại được tính nhiều lần; gồm cả lượt do quảng cáo).", 0, serOf(dayMap(P, pday, reach)))) +
    (function () { var o = sum(P, orgV), oP = sum(PP, orgV); return kpiTile("Lượt xem tự nhiên", nk(o), o, hasPrevPosts ? oP : null, (rc ? pct(o, rc) + " lượt xem bài là tự nhiên, còn lại do quảng cáo. " : "") + "Lượt xem bài trừ lượt hiển thị quảng cáo của chính bài đó.", 0, serOf(dayMap(P, pday, orgV))); })() +
    kpiTile("Tương tác", nk(en), en, hasPrevPosts ? enP : null, "Cảm xúc + bình luận + chia sẻ của các bài.", 0, serOf(dayMap(P, pday, eng))) +
    km(kpiTile("Tỷ lệ tương tác", pct(en, rc), rc ? en / rc : 0, hasPrevPosts && rcP ? enP / rcP : null, "Tương tác ÷ lượt xem bài. Trên 5% là tốt với trang chuyên ngành.")) +
    kpiTile("Người xem trang / ngày", nk(pv), pv, pvP, "Trung bình số người thấy nội dung của trang mỗi ngày (gồm cả người thấy qua quảng cáo). Không cộng các ngày vì 1 người được tính lại mỗi ngày.", 0, serOf(dayMap(R, rday, function (r) { return num(r[6]); }))) +
    km(kpiTile("Theo dõi mới", n0(fl), fl, flP, "Số người mới theo dõi trang.", 0, serOf(dayMap(R, rday, function (r) { return num(r[3]); })))) +
    km(kpiTile("Chi phí quảng cáo", money(sp), sp, AP.length || D.from <= rg.pf ? spP : null, "Tổng chi phí 2 tài khoản quảng cáo trong khoảng.", 0, serOf(dayMap(A, rday, function (r) { return num(r[4]); })))) +
    (function () { var S = adSum(rg, function () { if (U.view === "sum") renderSum(); }), n0x = 0, rex = 0;
      if (S) { S.camps.forEach(function (c) { n0x += num(c.n); }); (S.acct.length ? S.acct : S.camps).forEach(function (c) { rex += num(c.re); }); }
      return kpiTile("MIR quảng cáo", S ? (rex ? pctS(n0x / rex) : "·") : "…", 0, null, "Kết quả ÷ người tiếp cận của quảng cáo trong khoảng (KPI MMH C17-01 / C17-02). Tiếp cận lấy thẳng từ Meta, không đếm trùng."); })() +
    kpiTile("Chi phí / nhấp", cl ? money(sp / cl) : "·", cl ? sp / cl : 0, clP ? spP / clP : null, "Giá trung bình cho 1 lượt nhấp. Càng thấp càng tốt.", 1) +
    kpiTile("Kết quả quảng cáo", n0(res), res, resP || null, "Số kết quả theo mục tiêu từng chiến dịch (tin nhắn, khách để lại thông tin, nhấp…).", 0, serOf(dayMap(A, rday, function (r) { return num(r[10]); }))) + "</div>" + moreKpi(7);
  var IN = insights(P, PP, rg);
  if (P.length) h += digestCard(rg, "", IN);
  h += askCard(rg);
  h += custCareCard(rg);
  // ② nổi bật
  var mR = median(P.map(reach)), mRate = median(P.map(rate));
  var byReach = P.slice().sort(function (a, b) { return reach(b) - reach(a); })[0];
  var cand = P.filter(function (p) { return reach(p) >= mR && reach(p) > 0; });
  var byRate = cand.slice().sort(function (a, b) { return rate(b) - rate(a); })[0];
  var org = P.filter(function (p) { return !p.ad; }).sort(function (a, b) { return reach(b) - reach(a); })[0];
  var ap = P.filter(function (p) { return p.ad && num(p.ad.sp) > 0 && num(p.ad.re) > 0; });
  var spTot = sum(ap, function (p) { return num(p.ad.sp); });
  var bestAd = ap.filter(function (p) { return num(p.ad.sp) >= spTot * 0.05; }).sort(function (a, b) { return num(a.ad.sp) / num(a.ad.re) - num(b.ad.sp) / num(b.ad.re); })[0];
  // chiến dịch: chỉ so CÙNG MỤC TIÊU (1 tin nhắn ≠ 1 lượt nhấp) ⇒ mỗi mục tiêu 1 chiến dịch tốt nhất
  var cs = campAgg(A), SS = adSum(rg);
  if (SS && SS.camps.length) { var fl = {}; cs.forEach(function (c) { fl[c.id] = c; });
    cs = SS.camps.map(function (c) { var o = fl[c.id] || {}; return { id: c.id, name: c.name, sp: num(c.sp), re: num(c.re), im: num(c.im), cl: num(c.cl), n: num(c.n), type: c.type || o.type, warn: num(c.fq) > 3 ? "Tần suất " + String(num(c.fq).toFixed(1)).replace(".", ",") : "", first: o.first || rg.from, last: o.last || rg.to, fq: num(c.fq), live: 1 }; }); }
  var bestBy = bestPerType(cs);
  function xTimes(v, base) { if (!base || !v) return ""; var x = v / base; return x >= 1.05 ? "×" + x.toFixed(1).replace(".", ",") + " so với bài điển hình" : ""; }
  function hiPost(lab, p, big, sub) { if (!p) return "";
    var img = p.md && (p.md.p || (p.md.im || [])[0]);
    return '<button class="best" data-open="' + esc(p.id) + '"><div class="bimg">' + (img ? '<img loading="lazy" src="' + esc(img) + '" alt="">' : '<div class="ph0"></div>') + "</div>" +
      '<div class="bbody"><span class="blab">' + ic("trophy", 13) + esc(lab) + "</span><b>" + big + '</b><span class="bsub">' + esc(sub) + '</span><span class="bmsg">' + esc(String(p.m || "(không có chữ)").slice(0, 90)) + "</span>" +
      '<span class="bmeta">' + esc(pageName(p.pg).replace("MANI ", "")) + " · " + ddmm(p.d) + ' · <i class="dot" style="background:' + GC[p.g] + '"></i>' + GN[p.g] + "</span></div></button>"; }
  var hi = hiPost("Nhiều lượt xem nhất", byReach, byReach ? nk(reach(byReach)) + " lượt xem" : "", byReach ? xTimes(reach(byReach), mR) : "") +
    hiPost("Hấp dẫn nhất", byRate, byRate ? pct(eng(byRate), reach(byRate)) + " tương tác" : "", byRate ? (mRate ? "Bài điển hình: " + pct(mRate * 100, 100) : "") + " · " + nk(reach(byRate)) + " lượt xem" : "") +
    (org && org !== byReach ? hiPost("Lan toả tự nhiên tốt nhất", org, nk(reach(org)) + " lượt xem", "Không chạy quảng cáo") : "") +
    hiPost("Quảng cáo theo bài hiệu quả nhất", bestAd, bestAd ? money(num(bestAd.ad.sp) / num(bestAd.ad.re)) + " / người tiếp cận" : "", bestAd ? money(bestAd.ad.sp) + " · " + nk(bestAd.ad.re) + " người tiếp cận" : "");
  bestBy.slice(0, 2).forEach(function (o) { var c = o.c, cpr = c.sp / c.n;
    hi += '<div class="best camp"><div class="bbody"><span class="blab">' + ic("trophy", 13) + "Chiến dịch hiệu quả nhất · " + esc(resName(c.type)) + "</span><b>" + money(cpr) + " / " + esc(resName(c.type)) + "</b>" +
      '<span class="bsub">' + (o.n > 1 ? "Rẻ hơn " + Math.max(0, Math.round((1 - cpr / o.avg) * 100)) + "% so với trung bình " + o.n + " chiến dịch cùng mục tiêu (" + money(o.avg) + ")" : "Chiến dịch duy nhất có mục tiêu này") + '</span><span class="bmsg">' + esc(c.name) + "</span>" +
      '<span class="bmeta">' + money(c.sp) + " · " + n0(c.n) + " " + esc(resName(c.type)) + " · " + ddmm(c.first) + " - " + ddmm(c.last) + "</span></div></div>"; });
  h += hi ? '<h3 class="sec">Hiệu quả cao nhất · ' + esc(rg.label) + '</h3><div class="bests">' + hi + "</div>" : '<div class="empty">Không có bài đăng hay quảng cáo trong khoảng này.</div>';
  // v1.9: phần chi tiết gom thành khối thu gọn (máy tính mở sẵn, điện thoại đóng sẵn)
  h += fold("sum-detail", "Chi tiết hiệu quả bài", "Đọc nhanh chỉ số · top theo chủ đề · so sánh định dạng", metricsCard(P, A, rg) + topBlock(P) + formatBlock(P));
  // ③ xu hướng: 3 biểu đồ nhỏ, mỗi biểu đồ 1 trục
  var days = {}; R.forEach(function (r) { var o = days[r[0]] || (days[r[0]] = [0, 0, 0]); o[0] += num(r[6]); o[1] += num(r[7]); });
  A.forEach(function (r) { var o = days[r[0]] || (days[r[0]] = [0, 0, 0]); o[2] += num(r[4]); });
  var B = bucket(days, rg, [0]);
  h += fold("sum-trend", "Diễn biến và bản đồ bài", "Theo " + B.unit + " · mỗi chấm là 1 bài",
    '<div class="three">' + chartCard("Người xem trang / ngày", B, 0, "người / ngày", 0, 1) + chartCard("Tương tác trên trang", B, 1, "tương tác") + chartCard("Chi phí quảng cáo", B, 2, "đ", 1) + "</div>" +
    '<div class="card pad mapc"><div class="chd"><h3>Bản đồ bài đăng</h3><span class="sm">Mỗi chấm là 1 bài. Phải = nhiều lượt xem, trên = tương tác tốt. Bấm chấm để xem bài.</span></div>' + scatter(P, mR, mRate) +
    '<div class="legend">' + ["sp", "ev", "kh"].map(function (g) { return '<span><i style="background:' + GC[g] + '"></i>' + GN[g] + "</span>"; }).join("") + '<span><i class="ring"></i>Có quảng cáo</span></div></div>');
  h += fold("sum-rank", "Xếp hạng bài và chiến dịch", "Bấm tiêu đề cột để xếp",
    '<div class="card pad"><div class="chd"><h3>Xếp hạng bài đăng</h3><span class="sm">Bấm tiêu đề cột để xếp</span></div>' + rankTable(P, mR) + "</div>" +
    '<div class="card pad"><div class="chd"><h3>Xếp hạng chiến dịch quảng cáo</h3><span class="sm">Nhóm theo mục tiêu, trong nhóm xếp chi phí / kết quả rẻ nhất trước</span></div>' + campTable(cs, bestBy) + "</div>");
  h += fold("sum-help", "Cách đọc chỉ số", "Mức thường, bài điển hình, MIR, tần suất… nghĩa là gì", helpHtml(), true);
  $("main").innerHTML = h; wireFilters(); wirePosts(); wireDigest(); wireAsk(); wireCustRows(); wireGo();
  document.querySelectorAll("[data-tg]").forEach(function (b) { b.onclick = function () { TOPG = b.getAttribute("data-tg"); var y = window.scrollY; renderSum(); window.scrollTo(0, y); }; });
  document.querySelectorAll("[data-tm]").forEach(function (b) { b.onclick = function () { TOPM = b.getAttribute("data-tm"); var y = window.scrollY; renderSum(); window.scrollTo(0, y); }; });
  document.querySelectorAll("[data-ss]").forEach(function (t) { t.onclick = function () { SUMSORT = t.getAttribute("data-ss"); var y = window.scrollY; renderSum(); window.scrollTo(0, y); }; });
  var mb = $("rkmore"); if (mb) mb.onclick = function () { document.querySelectorAll(".rk tr.more").forEach(function (r) { r.classList.remove("more"); }); mb.remove(); };
}
function scatter(P, mR, mRate) {
  if (!P.length) return '<div class="empty">Chưa có bài.</div>';
  var W = 760, H = 300, pl = 46, pr = 14, pt = 26, pb = 30;
  var maxX = Math.max.apply(null, P.map(reach).concat([1])), maxY = Math.max.apply(null, P.map(rate).concat([0.01])) * 1.08;
  var sx = function (v) { return pl + (W - pl - pr) * Math.sqrt(v / maxX); }, sy = function (v) { return pt + (H - pt - pb) * (1 - v / maxY); };   // trục ngang căn bậc hai: bài ít lượt xem không bị dồn
  var g = "";
  [0.25, 0.5, 1].forEach(function (f) { var v = maxX * f; g += '<line x1="' + sx(v) + '" x2="' + sx(v) + '" y1="' + pt + '" y2="' + (H - pb) + '" stroke="#EEF1F5"/><text x="' + sx(v) + '" y="' + (H - 12) + '" text-anchor="middle" class="ax">' + nk(v) + "</text>"; });
  [0.5, 1].forEach(function (f) { var v = maxY * f; g += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + sy(v) + '" y2="' + sy(v) + '" stroke="#EEF1F5"/><text x="' + (pl - 6) + '" y="' + (sy(v) + 3.5) + '" text-anchor="end" class="ax">' + pct(v * 100, 100) + "</text>"; });
  g += '<line x1="' + sx(mR) + '" x2="' + sx(mR) + '" y1="' + pt + '" y2="' + (H - pb) + '" stroke="#97A4AF" stroke-dasharray="4 4"/><line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + sy(mRate) + '" y2="' + sy(mRate) + '" stroke="#97A4AF" stroke-dasharray="4 4"/>';
  g += '<text x="' + (W - pr - 4) + '" y="' + (pt + 12) + '" text-anchor="end" class="qd">Lan rộng và hấp dẫn</text><text x="' + (pl + 8) + '" y="' + (pt + 12) + '" class="qd">Ít lượt xem, tương tác tốt</text>' +
    '<text x="' + (W - pr - 4) + '" y="' + (H - pb - 6) + '" text-anchor="end" class="qd">Nhiều lượt xem, ít tương tác</text><text x="' + (pl + 6) + '" y="' + (H - pb - 6) + '" class="qd">Cần xem lại</text>';
  g += '<text x="' + (W - pr) + '" y="' + (H - 1) + '" text-anchor="end" class="ax">Lượt xem →</text><text x="' + pl + '" y="12" class="ax">↑ Tỷ lệ tương tác</text>';
  var dots = P.slice().sort(function (a, b) { return reach(b) - reach(a); }).map(function (p) {
    return '<g class="dt" data-open="' + esc(p.id) + '" data-tip="' + esc(String(p.m || "").slice(0, 60) + " · " + n0(reach(p)) + " lượt xem · " + pct(eng(p), reach(p)) + " tương tác") + '"><circle cx="' + sx(reach(p)) + '" cy="' + sy(rate(p)) + '" r="14" fill="transparent"/>' +
      '<circle cx="' + sx(reach(p)) + '" cy="' + sy(rate(p)) + '" r="5.5" fill="' + GC[p.g] + '" stroke="' + (p.ad ? "#1F3442" : "#fff") + '" stroke-width="2"/></g>'; }).join("");
  return '<svg class="chart sc" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Bản đồ bài đăng">' + g + dots + "</svg>";
}
function rankTable(P, mR) {
  var col = { reach: reach, ppl: ppl, eng: eng, rate: rate, sp: function (p) { return p.ad ? num(p.ad.sp) : -1; }, cpr: function (p) { return p.ad && num(p.ad.re) ? -num(p.ad.sp) / num(p.ad.re) : -1e12; } };
  var L = P.slice().sort(function (a, b) { return col[SUMSORT](b) - col[SUMSORT](a); });
  var max = Math.max.apply(null, P.map(reach).concat([1]));
  var th = function (k, t, cls) { return '<th class="' + (cls || "n") + (SUMSORT === k ? " on" : "") + '" data-ss="' + k + '">' + t + (SUMSORT === k ? " ↓" : "") + "</th>"; };
  return '<div class="tscroll"><table class="tb rk"><tr><th>#</th><th>Bài</th>' + th("reach", "Lượt xem", "n w") + th("ppl", "Người tiếp cận") + th("eng", "Tương tác") + th("rate", "Tỷ lệ") + th("sp", "Chi phí QC") + th("cpr", "Chi phí / người tiếp cận") + "</tr>" +
    L.map(function (p, i) { var r = reach(p), x = mR ? r / mR : 0;
      return '<tr data-open="' + esc(p.id) + '"' + (i >= 15 ? ' class="more"' : "") + '><td class="rkn">' + (i + 1) + '</td><td class="pt"><div class="mini0">' + miniImg(p) + '<div><div class="t">' + esc(String(p.m || "(không có chữ)").slice(0, 80)) + '</div><div class="m">' + esc(pageName(p.pg).replace("MANI ", "")) + " · " + ddmm(p.d) + ' · <i class="dot" style="background:' + GC[p.g] + '"></i>' + GN[p.g] + (p.ad ? ' · <span class="tg ad">QC</span>' : "") + "</div></div></div></td>" +
        '<td class="n w"><div class="cbar"><i style="width:' + (r / max * 100) + '%"></i></div><b>' + nk(r) + "</b>" + (x >= 1.5 ? '<span class="up2">×' + x.toFixed(1).replace(".", ",") + "</span>" : "") + "</td>" +
        '<td class="n">' + (ppl(p) ? nk(ppl(p)) : "·") + '</td><td class="n">' + nk(eng(p)) + '</td><td class="n">' + pct(eng(p), r) + '</td><td class="n">' + (p.ad ? money(p.ad.sp) : "·") + '</td><td class="n">' + (p.ad && num(p.ad.re) ? money(num(p.ad.sp) / num(p.ad.re)) : "·") + "</td></tr>"; }).join("") +
    "</table></div>" + (L.length > 15 ? '<button class="btn" id="rkmore">Xem thêm ' + (L.length - 15) + " bài</button>" : "") + '<p class="sm">×n = gấp n lần số lượt xem của bài điển hình trong khoảng.</p>';
}
function interestBlock(L) {
  var A = L.filter(function (c) { return c.ai && c.ai.v2; });
  if (!A.length) return '<div class="card pad"><h3>Khách quan tâm gì</h3><p class="sm">Chưa có cuộc trò chuyện nào nhắc tới sản phẩm hoặc khía cạnh cụ thể.</p></div>';
  var asp = cnt(A, function (c) { return c.ai.asp; }), aspT = top(asp);
  var PA = {}, PK = {}, PN = {};
  A.forEach(function (c) { (c.ai.p.length ? c.ai.p : ["_"]).forEach(function (p) { PN[p] = (PN[p] || 0) + 1; var x = PA[p] || (PA[p] = {}); c.ai.asp.forEach(function (a) { x[a] = (x[a] || 0) + 1; });
    var y = PK[p] || (PK[p] = {}); (c.ai.kw || []).forEach(function (w) { var k = kwKey(w); if (k) { y[k] = y[k] || [w, 0]; y[k][1]++; } }); }); });
  var prodT = top(PN).filter(function (x) { return x[0] !== "_"; }), cols = aspT.map(function (x) { return x[0]; });
  // tóm tắt từng sản phẩm
  var sum = prodT.slice(0, 5).map(function (x) { var a = top(PA[x[0]] || {}, 3), w = Object.keys(PK[x[0]] || {}).map(function (k) { return PK[x[0]][k]; }).sort(function (p, q) { return q[1] - p[1]; }).slice(0, 4);
    var hi = A.filter(function (c) { return c.ai.p.indexOf(x[0]) >= 0 && convStars(c) >= 4; }).length;
    return '<button class="isum" data-mf="p:' + esc(x[0]) + '"><div class="i1"><b>' + esc(PNAME[x[0]] || x[0]) + "</b><span>" + n0(x[1]) + " cuộc" + (hi ? " · " + hi + " khách 4 đến 5 sao" : "") + "</span></div>" +
      '<div class="i2">' + (a.length ? "Quan tâm nhất: " + a.map(function (y) { return '<i style="--c:' + (ASPC[y[0]] || "#5A84A6") + '">' + esc(aspName(y[0]).toLowerCase()) + " " + y[1] + "</i>"; }).join("") : "") + "</div>" +
      (w.length ? '<div class="i3">Khách nhắc: ' + w.map(function (y) { return esc(y[0]); }).join(" · ") + "</div>" : "") + "</button>"; }).join("");
  var h = '<div class="card pad"><div class="chd"><h3>Khách quan tâm gì</h3><span class="sm">' + n0(A.length) + " cuộc trò chuyện" + (A.some(function (c) { return c.ai.rule; }) ? " · " + n0(A.filter(function (c) { return c.ai.rule; }).length) + " phân loại theo từ khoá" : "") + "</span></div>" +
    '<div class="isums">' + (sum || '<p class="sm">Khách chưa nhắc tới sản phẩm cụ thể.</p>') + "</div></div>";
  // khía cạnh + bảng sản phẩm × khía cạnh
  var mx = 1; prodT.forEach(function (x) { cols.forEach(function (a) { mx = Math.max(mx, (PA[x[0]] || {})[a] || 0); }); });
  var tbl = prodT.length && cols.length ? '<div class="hm"><table><thead><tr><th></th>' + cols.map(function (a) { return "<th>" + esc(aspName(a)) + "</th>"; }).join("") + "</tr></thead><tbody>" +
    prodT.slice(0, 10).map(function (x) { return '<tr><th><button class="lk2" data-mf="p:' + esc(x[0]) + '">' + esc(PNAME[x[0]] || x[0]) + "</button></th>" + cols.map(function (a) { var v = (PA[x[0]] || {})[a] || 0;
      return '<td data-k="' + esc(aspName(a)) + '"' + (v ? ' class="on" style="--a:' + (0.12 + 0.7 * v / mx).toFixed(2) + '"' : "") + ">" + (v ? '<button data-k="' + esc(aspName(a)) + '" data-mf="pa:' + esc(x[0] + "|" + a) + '">' + v + "</button>" : "") + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>" : "";
  h += '<div class="two"><div class="card pad"><h3>Khách hỏi về khía cạnh nào</h3>' + hbars(aspT.map(function (x) { return [x[0], x[1], aspName(x[0]), ASPC[x[0]]]; }), "#5A84A6", "asp") +
    '<p class="sm">1 cuộc trò chuyện có thể hỏi nhiều khía cạnh.</p></div>' +
    '<div class="card pad"><h3>Ai đang nhắn</h3>' + hbars(top(cnt(A, function (c) { return c.ai.kh || "khac"; })).map(function (x) { return [x[0], x[1], khName(x[0])]; }), "#2C4A5E", "kh") + "</div></div>";
  if (tbl) h += '<div class="card pad"><div class="chd"><h3>Sản phẩm × khía cạnh khách hỏi</h3><span class="sm">Số cuộc trò chuyện · bấm ô để xem</span></div>' + tbl + "</div>";
  // từ khoá
  var KW = {}; A.forEach(function (c) { var seen = {}; (c.ai.kw || []).forEach(function (w) { var k = kwKey(w); if (!k || seen[k]) return; seen[k] = 1; KW[k] = KW[k] || [w, 0]; KW[k][1]++; }); });
  var kws = Object.keys(KW).map(function (k) { return [k, KW[k][0], KW[k][1]]; }).sort(function (a, b) { return b[2] - a[2]; }).slice(0, 30);
  if (kws.length) h += '<div class="card pad"><h3>Khách nhắc nhiều nhất</h3><div class="kwc">' + kws.map(function (x) { return '<button class="kw' + (x[2] >= 3 ? " k2" : "") + '" data-mf="w:' + esc(x[0]) + '">' + esc(x[1]) + " <b>" + x[2] + "</b></button>"; }).join("") + "</div></div>";
  return h;
}
/** Khách đến từ đâu: quảng cáo (chiến dịch ⇒ bài) · bình luận · nút trang · tự nhắn */
function sourceBlock(L, M) {
  var S = cnt(L, function (c) { return srcK(c); }), tot = L.length || 1;
  var order = ["ad", "ad2", "cmt", "trang", "tu", ""];
  var bar = '<div class="sbar">' + order.filter(function (k) { return S[k]; }).map(function (k) { return '<i style="width:' + (S[k] * 100 / tot) + "%;background:" + SRCC[k] + '" title="' + esc(srcName(k)) + " " + S[k] + '"></i>'; }).join("") + "</div>";
  var leg = '<div class="sleg">' + order.filter(function (k) { return S[k]; }).map(function (k) { return '<button data-mf="s:' + k + '"><span class="dot" style="background:' + SRCC[k] + '"></span>' + esc(srcName(k)) + " <b>" + n0(S[k]) + "</b> · " + pct(S[k], tot) + "</button>"; }).join("") + "</div>";
  // theo chiến dịch
  var C = {}; L.forEach(function (c) { var k = srcK(c); if (k !== "ad" && k !== "ad2") return; var nm = (c.src && c.src.c) || "";
    var x = C[nm] || (C[nm] = { n: 0, hi: 0, call: 0, po: "", asp: {} }); x.n++; if (convStars(c) >= 4) x.hi++; if (c.ai && c.ai.call) x.call++; if (c.src.po) x.po = c.src.po; ((c.ai && c.ai.asp) || []).forEach(function (a) { x.asp[a] = (x.asp[a] || 0) + 1; }); });
  var rows = Object.keys(C).sort(function (a, b) { return (a === "") - (b === "") || C[b].n - C[a].n; }).map(function (nm) {
    var x = C[nm], cs = (M.camps || {})[nm], po = x.po && (M.posts || {})[x.po], dp = x.po && (D.posts || []).filter(function (p) { return p.id === x.po; })[0];
    var img = (dp && dp.md && dp.md.p) || (po && po.p) || "";
    var a = top(x.asp, 2).map(function (y) { return aspName(y[0]).toLowerCase(); }).join(", ");
    return '<div class="srow"><div class="sim' + (img ? "" : " no") + '">' + (img ? '<img src="' + esc(img) + '" alt="" loading="lazy">' : ic("mega", 18)) + '</div><div class="sb">' +
      '<div class="s1"><b>' + esc(nm || "Quảng cáo chưa xác định") + '</b><span class="vd ok">Có chạy QC</span></div>' +
      '<div class="s2">' + n0(x.n) + " cuộc trò chuyện" + (x.hi ? " · " + x.hi + " khách 4 đến 5 sao" : "") + (x.call ? " · " + x.call + " nên gọi lại" : "") + (a ? " · hỏi nhiều: " + esc(a) : "") + "</div>" +
      (cs ? '<div class="s3">Chi phí trong kỳ ' + money(cs.sp) + (cs.n ? " · Meta đếm " + n0(cs.n) + " cuộc trò chuyện mới · " + money(cs.sp / cs.n) + " / cuộc" : "") + "</div>" : "") +
      (po ? '<div class="s3">Bài: ' + ddmm(po.d) + " · " + esc(po.m.slice(0, 90)) + (po.m.length > 90 ? "…" : "") + "</div>" : "") +
      '<div class="s4"><button class="lk2" data-mf="c:' + esc(nm) + '">Xem ' + n0(x.n) + " cuộc trò chuyện</button>" +
      (dp ? '<button class="lk2" data-op="' + esc(x.po) + '">Xem bài</button>' : po && po.u ? '<a class="lk2" target="_blank" rel="noopener" href="' + esc(po.u) + '">Xem bài</a>' : "") + "</div></div></div>";
  }).join("");
  return '<div class="card pad"><div class="chd"><h3>Khách đến từ đâu</h3><span class="sm">' + n0(L.length) + " cuộc trò chuyện</span></div>" + bar + leg +
    (rows ? '<h4 class="h4">Quảng cáo, bài đăng mang khách tới</h4>' + rows : '<p class="sm">Chưa có cuộc trò chuyện nào Meta ghi là từ quảng cáo trong khoảng này.</p>') +
    '<p class="sm">"Quảng cáo": Meta ghi khách bấm quảng cáo. "Có thể từ quảng cáo": mở đầu bằng lời chào và câu hỏi soạn sẵn của quảng cáo tin nhắn. Chiến dịch nào do Claude chọn theo nội dung, trong các chiến dịch chạy hôm đó. Cuộc trò chuyện cũ bị Meta cắt phần đầu nên có thể "Chưa rõ".</p></div>';
}
function renderMsg() {
  var rg = RG(), M = msgLoad(rg); custLoad();
  var h = msgSeg() + '<div class="fbar">' + rangeBtn() + '<div class="seg">' + segBtn("page", "all", "Cả 2 trang") + Object.keys(D.pages || {}).map(function (id) { return segBtn("page", id, pageName(id).replace("MANI ", "")); }).join("") + "</div></div>";
  if (!M) { $("main").innerHTML = h + (MSG.err ? '<div class="empty">' + esc(MSG.err) + "</div>" : '<div class="skel"></div><div class="skel"></div>'); wireFilters(); wireMseg(); return; }
  var L = M.list.filter(function (c) { return U.page === "all" || c.pg === U.page; });
  var act = L.filter(function (c) { return c.ink > 0; });                         // có tin khách trong khoảng
  var newC = act.filter(function (c) { return c.a.slice(0, 10) >= rg.from; });
  var frs = newC.map(function (c) { return c.fr; }).filter(function (x) { return x !== "" && x != null; }).map(num);
  var fast = frs.filter(function (x) { return x <= 15; }).length;
  var wait = L.filter(function (c) { return c.un; }), calls = L.filter(function (c) { return c.ai && c.ai.call; }), hi = L.filter(function (c) { return convStars(c) >= 4; });
  var ink = act.reduce(function (s, c) { return s + c.ink; }, 0), done = L.filter(function (c) { return c.ai; }).length;
  h += '<div class="kpis k8">' +
    km(kpiTile("Cuộc trò chuyện", n0(act.length), act.length, null, "Số cuộc trò chuyện có tin nhắn của khách trong khoảng thời gian chọn.")) +
    kpiTile("Khách mới nhắn", n0(newC.length), newC.length, null, "Cuộc trò chuyện bắt đầu trong khoảng này (lần đầu nhắn tới trang).") +
    kpiTile("Tin nhắn của khách", n0(ink), ink, null, "Số tin khách gửi trong khoảng.") +
    kpiTile("Phản hồi đầu tiên", frs.length ? mins(median(frs)) : "·", 0, null, "Thời gian thường gặp từ tin đầu của khách tới câu trả lời đầu của nhân viên (tính cả trả lời tự động).") +
    km(kpiTile("Trả lời trong 15 phút", frs.length ? pct(fast, frs.length) : "·", 0, null, "Tỷ lệ cuộc trò chuyện mới được nhân viên trả lời trong 15 phút. Meta gắn nhãn \"Phản hồi rất nhanh\" khi đạt 90%.")) +
    km(kpiTile("Đang chờ trả lời", n0(wait.length), 0, null, "Cuộc trò chuyện mà tin cuối cùng là của khách.")) +
    km(kpiTile("Khách 4 đến 5 sao", n0(hi.length), 0, null, "Khách rất quan tâm mua hàng.")) +
    kpiTile("Nên gọi lại", n0(calls.length), 0, null, "Claude đề xuất chuyển cho Sales liên hệ lại.") + "</div>" + moreKpi(4);
  // nhận định nhanh
  var tp = {}, pr = {};
  L.forEach(function (c) { if (!c.ai) return; tp[c.ai.t] = (tp[c.ai.t] || 0) + 1; c.ai.p.forEach(function (x) { pr[x] = (pr[x] || 0) + 1; }); });
  var tps = Object.keys(tp).map(function (k) { return [k, tp[k], topicName(k), TOPC[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
  var prs = Object.keys(pr).map(function (k) { return [k, pr[k], PNAME[k] || k]; }).sort(function (a, b) { return b[1] - a[1]; });
  var hr = new Array(24).fill(0), dy = {};
  act.forEach(function (c) { (c.kt || []).forEach(function (t) { hr[+t.slice(11, 13)]++; var d = t.slice(0, 10); (dy[d] = dy[d] || [0])[0]++; }); });
  var IN = [];
  if (tps.length) IN.push("Khách hỏi nhiều nhất về: " + tps.slice(0, 3).map(function (x) { return x[2].toLowerCase() + " (" + x[1] + ")"; }).join(", ") + ".");
  if (prs.length) IN.push("Sản phẩm được hỏi nhiều nhất: " + prs.slice(0, 3).map(function (x) { return x[2] + " (" + x[1] + ")"; }).join(", ") + ".");
  if (frs.length) IN.push("Nhân viên trả lời " + pct(fast, frs.length) + " khách mới trong 15 phút, thường trả lời sau " + mins(median(frs)) + (fast / frs.length < .9 ? ". Chưa đạt mức 90% để Meta gắn nhãn phản hồi nhanh." : "."));
  var pk = hr.indexOf(Math.max.apply(null, hr)); if (ink) IN.push("Khách nhắn nhiều nhất lúc " + pk + "h - " + (pk + 1) + "h.");
  if (wait.length) IN.push(wait.length + " cuộc trò chuyện tin cuối là của khách, chưa được trả lời.");
  var A2 = L.filter(function (c) { return c.ai && c.ai.v2; });
  if (A2.length) { var at = top(cnt(A2, function (c) { return c.ai.asp; }), 2), sa = cnt(L, function (c) { return srcK(c); }), adn = (sa.ad || 0) + (sa.ad2 || 0);
    if (at.length) IN.push("Khía cạnh khách hỏi nhiều nhất: " + at.map(function (x) { return aspName(x[0]).toLowerCase() + " (" + pct(x[1], A2.length) + " cuộc trò chuyện)"; }).join(", ") + ".");
    if (adn) IN.push(pct(adn, L.length) + " cuộc trò chuyện đến từ quảng cáo" + (sa.cmt ? ", " + pct(sa.cmt, L.length) + " từ bình luận bài đăng" : "") + "."); }
  var nRule = L.filter(function (c) { return c.ai && c.ai.rule; }).length; if (nRule) IN.push(nRule + " / " + L.length + " cuộc trò chuyện được phân loại theo từ khoá trong tin nhắn (chủ đề, sản phẩm, khía cạnh)" + (botOn() ? ", Claude (bot gói đăng ký) phân tích dần, 15 phút một lượt." : aiOn() ? ", Claude phân tích dần mỗi giờ." : ". Bật phân tích bằng Claude để có tóm tắt từng cuộc."));
  h += digestCard(rg, "tin_nhan", IN);
  h += askCard(rg);
  // biểu đồ (v1.9: gom thành khối thu gọn)
  var B = bucket(dy, rg);
  h += fold("msg-int", "Khách quan tâm gì, đến từ đâu", "Theo sản phẩm, khía cạnh, từ khoá, nguồn, chiến dịch", interestBlock(L) + sourceBlock(L, M));
  h += fold("msg-chart", "Biểu đồ và chủ đề", "Theo " + B.unit + " · khung giờ · chủ đề · sản phẩm",
    '<div class="two">' + chartCard("Tin nhắn của khách theo " + B.unit, B, 0, "tin") +
    '<div class="card pad"><div class="chd"><h3>Khung giờ khách nhắn</h3><b>' + n0(ink) + " tin</b></div>" + barChart(hr.map(function (_, i) { return i; }), hr, function (i) { return i + "h - " + (i + 1) + "h"; }, "tin") + "</div></div>" +
    '<div class="two"><div class="card pad"><h3>Chủ đề cuộc trò chuyện</h3>' + hbars(tps, "#5A84A6", "tp") + '</div><div class="card pad"><h3>Sản phẩm MMH được hỏi</h3>' + hbars(prs.slice(0, 10), "#2F6DA8", "pp") + "</div></div>");
  // danh sách
  var F = MSG.f, fv = F.slice(F.indexOf(":") + 1), fk = F.slice(0, F.indexOf(":") + 1);
  var LL = L.filter(function (c) { var a = c.ai || null; return F === "all" ? true : F === "call" ? a && a.call : F === "wait" ? c.un : F === "hi" ? convStars(c) >= 4 :
    fk === "t:" ? a && a.t === fv : fk === "p:" ? a && a.p.indexOf(fv) >= 0 : fk === "a:" ? a && (a.asp || []).indexOf(fv) >= 0 :
    fk === "pa:" ? a && a.p.indexOf(fv.split("|")[0]) >= 0 && (a.asp || []).indexOf(fv.split("|")[1]) >= 0 : fk === "w:" ? a && (a.kw || []).some(function (w) { return kwKey(w) === fv; }) :
    fk === "h:" ? a && (a.kh || "khac") === fv : fk === "s:" ? srcK(c) === fv : fk === "c:" ? (srcK(c) === "ad" || srcK(c) === "ad2") && ((c.src && c.src.c) || "") === fv : true; });
  var fl = [["all", "Tất cả · " + L.length], ["call", "Nên gọi lại · " + calls.length], ["hi", "4 đến 5 sao · " + hi.length], ["wait", "Chờ trả lời · " + wait.length]];
  if (fk) fl.push([F, (fk === "t:" ? topicName(fv) : fk === "p:" ? PNAME[fv] || fv : fk === "a:" ? aspName(fv) : fk === "pa:" ? (PNAME[fv.split("|")[0]] || fv.split("|")[0]) + " · " + aspName(fv.split("|")[1]).toLowerCase() :
    fk === "w:" ? "Nhắc: " + fv : fk === "h:" ? khName(fv) : fk === "s:" ? srcName(fv) : fk === "c:" ? (fv || "Quảng cáo chưa xác định") : fv) + " · " + LL.length]);
  h += '<div class="card pad" id="convs"><div class="chd"><h3>Cuộc trò chuyện</h3>' + (M.can ? "" : '<span class="sm">Bạn xem được tóm tắt. Nội dung tin chỉ Admin, Giám đốc, HOD, nhóm Marketing xem được.</span>') + '</div><div class="chips">' +
    fl.map(function (x) { return '<button class="chip' + (F === x[0] ? " on" : "") + '" data-mf="' + esc(x[0]) + '">' + esc(x[1]) + "</button>"; }).join("") + "</div>" +
    (LL.length ? LL.slice(0, 200).map(convRow).join("") : '<p class="sm">Không có cuộc trò chuyện.</p>') + "</div>";
  h += '<p class="sm">Tên, số điện thoại, email của khách đã được ẩn trước khi lưu và trước khi gửi Claude phân tích. Meta chỉ cho đọc khoảng 20 tin gần nhất mỗi cuộc trò chuyện; app giữ lại tin đã đọc từ ngày bật tính năng.' +
    (botOn() ? " Claude chạy qua bot GitHub bằng gói đăng ký, không tính phí API." : D.admin && M.ai && M.ai.use ? " Chi phí Claude tháng này: " + (M.ai.use.usd || 0).toString().replace(".", ",") + " / " + M.ai.cap + " USD." : "") + "</p>";
  $("main").innerHTML = h; wireFilters(); wireDigest(); wireAsk(); wireMseg();
  document.querySelectorAll("[data-mf]").forEach(function (b) { b.onclick = function () { var inChips = !!b.closest(".chips"); MSG.f = b.getAttribute("data-mf"); var y = window.scrollY; renderMsg();
    if (inChips) window.scrollTo(0, y); else { var c = document.getElementById("convs"); if (c) c.scrollIntoView(); } }; });
  document.querySelectorAll("[data-tp]").forEach(function (b) { b.onclick = function () { MSG.f = "t:" + b.getAttribute("data-tp"); renderMsg(); var c = document.querySelector(".clist"); if (c) c.scrollIntoView(); }; });
  document.querySelectorAll("[data-asp]").forEach(function (b) { b.onclick = function () { MSG.f = "a:" + b.getAttribute("data-asp"); renderMsg(); var c = document.querySelector(".clist"); if (c) c.scrollIntoView(); }; });
  document.querySelectorAll("[data-kh]").forEach(function (b) { b.onclick = function () { MSG.f = "h:" + b.getAttribute("data-kh"); renderMsg(); var c = document.querySelector(".clist"); if (c) c.scrollIntoView(); }; });
  document.querySelectorAll("[data-op]").forEach(function (b) { b.onclick = function () { openPost(b.getAttribute("data-op")); }; });
  document.querySelectorAll("[data-pp]").forEach(function (b) { b.onclick = function () { MSG.f = "p:" + b.getAttribute("data-pp"); renderMsg(); var c = document.querySelector(".clist"); if (c) c.scrollIntoView(); }; });
  document.querySelectorAll("[data-cv]").forEach(function (b) { b.onclick = function () { var id = b.getAttribute("data-cv"), cu = convCust(id); if (cu) openCust(cu.cu); else openConv(id); }; });
}
function convRow(c) {
  var a = c.ai, ns = convStars(c), sk = srcK(c);
  var nmI = c.nm ? c.nm.trim().split(/\s+/).slice(-2).map(function (w) { return w[0]; }).join("").toUpperCase() : initials(pageName(c.pg));
  var sc = sk === "ad" || sk === "ad2" ? (sk === "ad" ? "Từ quảng cáo" : "Có thể từ quảng cáo") + (c.src.c ? ": " + c.src.c : "") : sk ? srcName(sk) : "";
  return '<button class="conv clist" data-cv="' + esc(c.id) + '"><span class="av ' + (c.nm ? "cus" : pageCls(c.pg)) + '">' + esc(nmI) + '</span><div class="cb">' +
    '<div class="cn"><b>' + esc(c.nm || "Khách") + "</b>" + (a && a.kh && a.kh !== "khac" ? '<span class="sm">' + esc(khName(a.kh)) + "</span>" : "") + (sc ? '<span class="src" style="--c:' + SRCC[sk] + '">' + esc(sc) + "</span>" : "") + "</div>" +
    '<div class="ct">' +
    (a ? '<span class="tchip" style="--c:' + (TOPC[a.t] || "#8A8F98") + '">' + esc(topicName(a.t)) + "</span>" + (ns ? starHtml(ns) : "") + (a.call ? '<span class="vd lo">Nên gọi lại</span>' : "") : '<span class="sm">Chờ Claude phân tích</span>') +
    (c.un ? '<span class="vd mid">Chờ trả lời</span>' : "") + '</div><div class="t">' + esc(withName(a && a.s ? a.s : (c.last ? c.last[2] : c.tx && c.tx.length ? c.tx[c.tx.length - 1][2] : ""), c)) + "</div>" +
    (a && (a.dt || (a.asp || []).length) ? '<div class="nd">' + (a.asp || []).map(function (x) { return '<i style="--c:' + (ASPC[x] || "#5A84A6") + '">' + esc(aspName(x)) + "</i>"; }).join("") + (a.dt ? "<span>" + esc(withName(a.dt, c)) + "</span>" : "") + "</div>" : "") +
    '<div class="m">' + esc(pageName(c.pg).replace("MANI ", "")) + " · " + c.n + " tin · tin cuối " + esc(when(c.b) || ddmm(c.b)) +
    (c.fr !== "" && c.fr != null ? " · trả lời đầu sau " + mins(c.fr) : "") + (a && a.p.length ? " · " + esc(a.p.map(function (x) { return PNAME[x] || x; }).join(", ")) : "") + "</div></div></button>";
}
function openConv(id) {
  var c = (MSG.d.list || []).filter(function (x) { return x.id === id; })[0]; if (!c) return;
  var s = $("shade"), live = null;
  if (MSG.d.can && !c.tx && !c._txl) { c._txl = 1;                       // v1.9: nội dung tải khi mở (spMsgs chỉ có tin cuối)
    api("spMsgTx", { id: id }).then(function (r) { c._txl = 0; if (r && r.ok) c.tx = r.tx; else c.tx = []; if (!s.hidden && !live) draw(); }, function () { c._txl = 0; c.tx = []; if (!s.hidden && !live) draw(); }); }
  function draw() {
    var tx = live ? live.tx : (c.tx || []);
    if (!live && MSG.d.can && !c.tx) tx = null;
    s.innerHTML = '<div class="sheet chat" role="dialog" aria-modal="true"><div class="chd"><h3>' + esc(live && live.who.length ? live.who.join(", ") : custName(c)) + '</h3><button class="ibtn" id="cx" aria-label="Đóng">' + ic("close", 18) + "</button></div>" +
      '<p class="sm">' + esc(pageName(c.pg)) + " · " + c.n + " tin · " + dmy(c.a) + " - " + dmy(c.b) + "</p>" +
      (c.ai ? '<div class="win2">' + esc(withName(c.ai.s, c)) + (c.ai.dt ? "<br><b>Khách cần:</b> " + esc(withName(c.ai.dt, c)) : "") +
        ((c.ai.kw || []).length ? "<br><b>Khách nhắc:</b> " + esc(c.ai.kw.join(" · ")) : "") + (srcK(c) ? "<br><b>Nguồn:</b> " + esc(srcName(srcK(c)) + (c.src.c ? " · " + c.src.c : "")) : "") + "</div>" : "") +
      (tx === null ? '<p class="dgw"><i class="ld"></i>Đang tải nội dung tin nhắn…</p>' : tx.length ? '<div class="bub">' + tx.map(function (m) { return '<div class="b ' + (m[0] === "p" ? "me" : "") + '"><p>' + esc(m[2]) + "</p><span>" + esc(m[1].slice(5).replace("-", "/").replace(/^(\d\d)\/(\d\d)/, "$2/$1")) + "</span></div>"; }).join("") + "</div>"
        : '<p class="sm">Bạn xem được tóm tắt của cuộc trò chuyện. Nội dung tin chỉ Admin, Giám đốc, HOD, nhóm Marketing xem được.</p>') +
      '<div class="act">' + (MSG.d.can && !live ? '<button class="btn" id="cv-live">Xem tên khách và nội dung gốc</button>' : "") +
      (live ? '<a class="btn" target="_blank" rel="noopener" href="' + esc(live.inbox) + '">' + ic("ext", 14) + " Mở hộp thư Meta để trả lời</a>" : "") + '<button class="btn pri" id="cx2">Đóng</button></div>' +
      (live ? '<p class="sm">Tên và nội dung gốc đọc trực tiếp từ Facebook, không lưu lại.</p>' : "") + "</div>";
    s.hidden = false; document.body.style.overflow = "hidden";
    s.onclick = function (e) { if (e.target === s) closeViewer(true); };
    $("cx").onclick = $("cx2").onclick = function () { closeViewer(true); };
    var lb = $("cv-live"); if (lb) lb.onclick = function () { lb.disabled = true; lb.textContent = "Đang đọc từ Facebook…";
      api("spMsgOpen", { id: id }).then(function (r) { if (r && r.ok) { live = r; draw(); } else { toast((r && r.error) || "Chưa đọc được."); lb.disabled = false; lb.textContent = "Xem tên khách và nội dung gốc"; } }, function (e) { toast(e.message); }); };
    var b = s.querySelector(".bub"); if (b) b.scrollTop = b.scrollHeight;
  }
  draw();
}
function helpHtml() { return '<div class="card pad help">' + HELP.filter(function (x) { return x[2]; }).map(function (x) { return "<dl><dt>" + esc(x[1]) + "</dt><dd>" + esc(x[2]) + "</dd></dl>"; }).join("") + "</div>"; }

/* ═════════ v2.1 · KHUNG: Tổng quan · Bảng tin · Sản phẩm · Hiệu quả · Quảng cáo · Khách hàng (Phân tích tin nhắn · Danh sách khách hàng) ═════════
   Người dùng (06/12/2026): giữ đủ màn hình, biểu đồ của v1.9; khách hàng chấm SAO, không giải thích dài. */
var VIEWS = { sum: 1, feed: 1, prod: 1, perf: 1, ads: 1, msg: 1 };
function setView(v) {
  if (v === "cust") { v = "msg"; U.mseg = "cu"; }
  if (!VIEWS[v]) v = "sum";
  U.view = v; saveUI(); var nv0 = v === "prod" ? "perf" : v; document.querySelectorAll("[data-v]").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-v") === nv0); }); render(); window.scrollTo(0, 0);
}
function render() {
  setTimeout(paintDock, 0);
  if (!D) { $("main").innerHTML = '<div class="skel"></div><div class="skel"></div>'; return; }
  if (!covered() && !LOADING) load(false);
  setTimeout(freshMedia, 50);
  if (U.view === "sum") return renderSum();
  if (U.view === "prod") return renderProd();
  if (U.view === "perf") return renderPerf();
  if (U.view === "ads") return renderAds();
  if (U.view === "msg") return U.mseg === "cu" ? renderCust() : renderMsg();
  renderFeed();
}
/* v2.3: mục Hiệu quả = Tổng hợp · Nội dung & sản phẩm (không còn nút Sản phẩm riêng) */
function perfSeg() {
  return '<div class="mseg" role="tablist"><button data-ps="perf" class="' + (U.view !== "prod" ? "on" : "") + '">' + ic("chart", 15) + "Tổng hợp</button>" +
    '<button data-ps="prod" class="' + (U.view === "prod" ? "on" : "") + '">' + ic("box", 15) + "Nội dung &amp; sản phẩm</button></div>";
}
function wirePseg() { document.querySelectorAll("#main [data-ps]").forEach(function (b) { b.onclick = function () { var v = b.getAttribute("data-ps"); if (v === "prod") SUBJ = ""; setView(v); }; }); }
/* ═════════ v3.0 · THANH LỌC NỔI + BẢNG LỌC (người dùng: thanh lọc phía trên khó bấm, khó sửa, nhất là điện thoại) ═════════
   #dock nổi ở đáy màn hình: [thời gian] [trang] [bộ lọc · n] ⇒ openFilters(): bảng trượt lên, chọn là áp dụng ngay, "Xong" để đóng. */
var FV = { feed: 1 };
function fCount() { if (!FV[U.view]) return 0; return (U.g !== "all" ? 1 : 0) + (U.ad !== "all" ? 1 : 0) + (U.pp ? 1 : 0) + (U.fm ? 1 : 0) + (U.sort !== "new" ? 1 : 0) + (U.q ? 1 : 0); }
function pageShort() { return U.page === "all" ? "Cả 2 trang" : pageName(U.page).replace("MANI ", ""); }
function paintDock() {
  var d = $("dock"); if (!d) return;
  if (!D || !auth() || document.body.classList.contains("cal-on")) { d.hidden = true; return; }
  var rg = RG(), n = fCount();
  d.innerHTML = '<button class="dk dt" data-fo="t">' + ic("cal", 16) + "<span>" + esc(rg.label) + "</span>" + (covered() ? "" : '<i class="ld"></i>') + "</button>" +
    '<button class="dk dpg ' + (U.page === "all" ? "" : pageCls(U.page)) + '" data-fo="p"><i class="pgd"></i><span>' + esc(pageShort()) + "</span></button>" +
    (FV[U.view] ? '<button class="dk df' + (n ? " on" : "") + '" data-fo="f">' + ic("filter", 16) + "<span>Lọc</span>" + (n ? "<b>" + n + "</b>" : "") + "</button>" : "");
  d.hidden = false;
  d.querySelectorAll("[data-fo]").forEach(function (b) { b.onclick = function () { openFilters(b.getAttribute("data-fo")); }; });
}
function openFilters(focus) {
  var s = $("shade"), t = dayStr(new Date());
  function sel(k, v, lb, col) { return '<button class="fo' + (String(U[k]) === String(v) ? " on" : "") + '" data-fk="' + k + '" data-fv="' + esc(v) + '">' + (col ? '<i class="dot" style="background:' + col + '"></i>' : "") + esc(lb) + "</button>"; }
  function draw() {
    var min = (D && D.min) || addD(t, -89), r = RG(), months = [], x = pd(t); x.setDate(1);
    for (var i = 0; i < 30; i++) { var ym = x.getFullYear() + "-" + p2(x.getMonth() + 1); if (ym < min.slice(0, 7)) break; months.push(ym); x.setMonth(x.getMonth() - 1); }
    var fys = []; for (var y = fyOf(t); y >= fyOf(min); y--) fys.push(y);
    var h = '<div class="fsh" role="dialog" aria-modal="true" aria-label="Bộ lọc"><div class="fgrip"></div><div class="fhd"><b>Bộ lọc</b><span class="sm">' + esc(r.label) + " · " + esc(pageShort()) + "</span>" +
      '<button class="ibtn" id="fx" aria-label="Đóng">' + ic("close", 16) + "</button></div><div class=\"fbd\">" +
      '<section id="fs-p"><h4>Trang Facebook</h4><div class="fg">' + sel("page", "all", "Cả 2 trang") + Object.keys(D.pages || {}).map(function (id) { return sel("page", id, pageName(id), id === DENT ? "#2C4A5E" : "#2F7D6D"); }).join("") + "</div></section>" +
      '<section id="fs-t"><h4>Thời gian</h4><div class="fg">' + QK.map(function (q) { return sel("rk", q[0], q[1]); }).join("") + "</div>" +
      '<h5>Năm tài chính</h5><div class="fg">' + fys.map(function (y) { return sel("rk", "fy:" + y, fyName(y) + " · 09/" + String(y).slice(2) + " - 08/" + String(y + 1).slice(2)); }).join("") + "</div>" +
      '<h5>Theo tháng</h5><div class="fg fm">' + months.map(function (ym) { return sel("rk", "ym:" + ym, "T" + (+ym.slice(5)) + "/" + ym.slice(2, 4)); }).join("") + "</div>" +
      '<h5>Tự chọn</h5><div class="rcus"><label>Từ ngày<input type="date" id="rf" min="' + min + '" max="' + t + '" value="' + r.from + '"></label><label>Đến ngày<input type="date" id="rt" min="' + min + '" max="' + t + '" value="' + r.to + '"></label><button class="btn" id="rok">Áp dụng</button></div>' +
      '<p class="sm">So với kỳ trước: ' + dmy(r.pf) + " - " + dmy(r.pt) + ". Dữ liệu có từ " + dmy(min) + ".</p></section>";
    if (U.view === "feed") h += '<section id="fs-f"><h4>Tìm trong nội dung bài</h4><div class="search">' + ic("search", 15) + '<input id="fq" type="search" placeholder="Ví dụ: JIZAI, hội thảo, composite" value="' + esc(U.q) + '"></div>' +
      "<h4>Chủ đề</h4><div class=\"fg\">" + sel("g", "all", "Mọi chủ đề") + ["sp", "ev", "kh"].map(function (g) { return sel("g", g, GN[g], GC[g]); }).join("") + "</div>" +
      "<h4>Quảng cáo</h4><div class=\"fg\">" + sel("ad", "all", "Mọi bài") + sel("ad", "yes", "Có chạy quảng cáo") + sel("ad", "no", "Tự nhiên") + "</div>" +
      "<h4>Hình thức</h4><div class=\"fg\">" + sel("fm", "", "Mọi hình thức") + ["photo", "album", "video", "link", "text"].map(function (f) { return sel("fm", f, FM[f]); }).join("") + "</div>" +
      "<h4>Nhóm sản phẩm</h4><div class=\"fg\">" + sel("pp", "", "Mọi sản phẩm") + PRODS.map(function (x) { return sel("pp", x[0], x[2]); }).join("") + "</div>" +
      "<h4>Sắp xếp</h4><div class=\"fg\">" + sel("sort", "new", "Mới nhất") + sel("sort", "reach", "Nhiều lượt xem nhất") + sel("sort", "eng", "Nhiều tương tác nhất") + "</div></section>";
    var nn = U.view === "feed" ? postsIn().filter(function (p) { return (!U.pp || prods(p).indexOf(U.pp) >= 0) && (!U.fm || fmt(p) === U.fm); }).length : postsIn({ allG: true, allAd: true, noQ: true }).length;
    h += '</div><div class="fft"><button class="btn" id="frs">Đặt lại</button><button class="btn pri" id="fok">Xem ' + n0(nn) + " bài</button></div></div>";
    s.innerHTML = h; s.hidden = false; s.classList.add("fs"); document.body.style.overflow = "hidden";
    wire();
  }
  function apply() { saveUI(); postBand.k = ""; var y = window.scrollY; render(); window.scrollTo(0, y); var b = s.querySelector(".fbd"), st = b ? b.scrollTop : 0; draw(); var b2 = s.querySelector(".fbd"); if (b2) b2.scrollTop = st; }
  function close() { s.hidden = true; s.innerHTML = ""; s.classList.remove("fs"); document.body.style.overflow = ""; paintDock(); }
  function wire() {
    s.onclick = function (e) { if (e.target === s) close(); };
    $("fx").onclick = close; $("fok").onclick = close;
    $("frs").onclick = function () { U.page = "all"; U.rk = "28"; U.g = "all"; U.ad = "all"; U.pp = ""; U.fm = ""; U.sort = "new"; U.q = ""; apply(); };
    s.querySelectorAll("[data-fk]").forEach(function (b) { b.onclick = function () { U[b.getAttribute("data-fk")] = b.getAttribute("data-fv"); apply(); }; });
    $("rok").onclick = function () { var f = $("rf").value, to = $("rt").value; if (!f || !to) return toast("Chọn đủ 2 ngày."); if (f > to) { var z = f; f = to; to = z; } U.rk = "c"; U.from = f; U.to = to; apply(); };
    var q = $("fq"); if (q) q.oninput = function () { U.q = q.value; clearTimeout(q._t); q._t = setTimeout(function () { var y = window.scrollY; render(); window.scrollTo(0, y); var b = $("fok"); if (b) b.textContent = "Xem " + n0(postsIn().length) + " bài"; }, 300); };
  }
  draw();
  var el = $("fs-" + (focus === "t" ? "t" : focus === "f" ? "f" : "p")); if (el && focus !== "p") setTimeout(function () { el.scrollIntoView({ block: "start" }); }, 30);
}

/* nút chuyển trong mục Khách hàng */
function msgSeg() {
  var n = CU.d ? (CU.d.list || []).length : 0;
  return '<div class="mseg" role="tablist"><button data-ms="an" class="' + (U.mseg !== "cu" ? "on" : "") + '">' + ic("chart", 15) + "Phân tích tin nhắn</button>" +
    '<button data-ms="cu" class="' + (U.mseg === "cu" ? "on" : "") + '">' + ic("chat", 15) + "Danh sách khách hàng" + (n ? " <b>" + n + "</b>" : "") + "</button></div>";
}
function wireMseg() { document.querySelectorAll("#main [data-ms]").forEach(function (b) { b.onclick = function () { U.mseg = b.getAttribute("data-ms"); saveUI(); render(); window.scrollTo(0, 0); }; }); }

/* ═════════ SAO: mức quan tâm mua hàng của khách (1 đến 5 sao) ═════════ */
function stars(c) {
  if (c._st) return c._st;
  var ai = c.ai || {}, I = interest(c), s = I.score, g = I.g || {};
  if (ai.t === "spam" || ai.t === "hop") return (c._st = 1);
  /* v2.4 (người dùng: "đa số khách 4 đến 5 sao, không có khác biệt"): 4 đến 5 sao phải có tín hiệu mua thật, không chỉ cộng điểm
     5 sao = hỏi mua / đặt hàng + để lại liên hệ hoặc quay lại nhắn · 4 sao = hỏi mua, hoặc hỏi giá + để lại liên hệ
     3 sao = hỏi giá hoặc hỏi chi tiết sản phẩm · 2 sao = có hỏi về sản phẩm · 1 sao = còn lại; Claude đánh giá chưa có ý định mua ⇒ tối đa 2 sao */
  var n = g.buy && (g.contact || g.back) && s >= 9 ? 5 : (g.buy || (g.price && g.contact)) && s >= 7 ? 4 : (g.price || g.detail) && s >= 4 ? 3 : s >= 2 ? 2 : 1;
  if (ai.need === "thap" && n > 2) n = 2;
  return (c._st = n);
}
var STAR_SVG = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.6l2.55 5.3 5.85.85-4.25 4.1 1 5.8L10 14.9l-5.15 2.75 1-5.8L1.6 7.75l5.85-.85z"/></svg>';
function starHtml(n, big) {
  var h = ""; for (var i = 1; i <= 5; i++) h += '<i class="' + (i <= n ? "on" : "") + '">' + STAR_SVG + "</i>";
  return '<span class="stars' + (big ? " big" : "") + '" title="Mức quan tâm mua hàng: ' + n + ' / 5 sao" aria-label="' + n + ' trên 5 sao">' + h + "</span>";
}
/* cuộc trò chuyện ⇒ khách (1 khách có thể nhắn ở cả 2 trang) */
var CVMAP = { k: null, m: {} };
function convCust(id) {
  if (!CU.d) return null;
  if (CVMAP.k !== CU.d) { CVMAP.k = CU.d; CVMAP.m = {}; (CU.d.list || []).forEach(function (c) { (c.ids || []).forEach(function (x) { CVMAP.m[x] = c; }); }); }
  return CVMAP.m[id] || null;
}
function convStars(c) {
  var cu = convCust(c.id); if (cu) return stars(cu);
  var nd = c.ai && c.ai.need; return nd === "cao" ? 4 : nd === "vua" ? 3 : nd === "thap" ? 1 : 0;
}
/* khách cần chăm sóc (Tổng quan) */
function custCareCard(rg) {
  var d = custLoad();
  if (!d) return '<div class="card pad"><div class="chd"><h3>Khách hàng cần chăm sóc</h3></div><p class="dgw"><i class="ld"></i>Đang tải danh sách khách hàng…</p></div>';
  var C = custIn(rg).filter(function (c) { return waiting(c) || dueCare(c) || stars(c) >= 4; })
    .sort(function (a, b) { return (waiting(b) ? 1 : 0) - (waiting(a) ? 1 : 0) || stars(b) - stars(a) || (a.b < b.b ? 1 : -1); });
  return '<div class="card pad"><div class="chd"><h3>Khách hàng cần chăm sóc</h3><span class="sm">' + C.length + " khách 4 đến 5 sao, đang chờ trả lời hoặc đến hẹn</span></div>" +
    (C.length ? '<div class="culist">' + C.slice(0, 6).map(crow).join("") + "</div>" + '<button class="lk more2" data-go="cust">Xem tất cả khách hàng ›</button>' : '<div class="empty">Không có khách cần chăm sóc gấp.</div>') + "</div>";
}

/* ═════════ KHÁCH HÀNG — danh sách mọi khách đã nhắn tin, mức độ quan tâm có giải thích, hồ sơ + lịch sử chăm sóc ═════════ */
var CU = { d: null, busy: false, err: "", key: "", t: 0 }, CF = { q: "", lv: "", pp: "", st: "", all: false, n: 50 };
function custLoad(force) {
  var k = (D && D.gen) || "";
  if (!force && CU.d && CU.key === k && Date.now() - CU.t < 600000) return CU.d;
  if (!CU.busy && auth()) {
    CU.busy = true; CU.err = "";
    api("spCust", force ? { fresh: 1 } : {}).then(function (r) { CU.busy = false; if (r && r.ok) { CU.d = r; CU.key = k; CU.t = Date.now(); } else CU.err = (r && r.error) || "Chưa đọc được danh sách khách hàng.";
      if ($("shade").hidden && (U.view === "msg" || U.view === "sum" || U.view === "prod")) paintKeep(); }, function (e) { CU.busy = false; CU.err = e.message; if (U.view === "msg") paintKeep(); });
  }
  return CU.d;
}
/* khách có nhắn tin trong khoảng (theo các đợt tương tác); all = bỏ lọc thời gian */
function custIn(rg, onlyPage) {
  var L = (CU.d && CU.d.list) || [];
  return L.filter(function (c) {
    if (U.page !== "all" && c.pg.indexOf(U.page) < 0) return false;
    if (onlyPage === "all") return true;
    return c.rd.some(function (r) { return r[1] >= rg.from && r[0] <= rg.to; }) || (!c.rd.length && c.b.slice(0, 10) >= rg.from && c.a.slice(0, 10) <= rg.to);
  });
}
var ASPN = { gia: "giá, khuyến mãi", congdung: "công dụng, chỉ định", tinhnang: "tính năng, công nghệ", cachdung: "cách dùng, kỹ thuật", quycach: "màu, cỡ, quy cách", muahang: "mua hàng, giao hàng", daotao: "đào tạo, hội thảo", sosanh: "so sánh với hãng khác", khieunai: "lỗi sản phẩm, đổi trả" };
var KHN = { bs: "Bác sĩ", pk: "Phòng khám, bệnh viện", dl: "Đại lý, cửa hàng", sv: "Sinh viên", bn: "Người bệnh", khac: "Chưa rõ" };
var SRCN = { ad: "Quảng cáo", ad2: "Có thể từ quảng cáo", cmt: "Bình luận bài đăng", trang: "Nút nhắn tin trên trang", tu: "Khách tự nhắn", "": "Chưa rõ" };
/* MỨC ĐỘ QUAN TÂM: cộng điểm theo tín hiệu cụ thể (mỗi tín hiệu 1 lần), luật giống bảng "Cách đánh giá mức độ quan tâm" trong app */
var ILV = { cao: ["up", "Quan tâm cao"], vua: ["mid", "Quan tâm trung bình"], thap: ["na", "Quan tâm thấp"] };
var IRULE = [
  [4, "Hỏi mua, đặt hàng hoặc hỏi nơi mua, đại lý"], [3, "Hỏi giá hoặc chương trình khuyến mãi"], [3, "Để lại số điện thoại"], [2, "Để lại email (khi chưa để lại số điện thoại)"],
  [2, "Hỏi chi tiết sản phẩm: công dụng, tính năng, cách dùng, quy cách, so sánh, đào tạo"], [1, "Nhắc tới sản phẩm cụ thể của MMH"],
  [3, "Nhắn tin từ 3 đợt trở lên (khách quay lại nhiều lần)"], [2, "Nhắn tin 2 đợt"], [1, "Nhắn từ 6 tin trở lên"], [1, "Là phòng khám, bệnh viện hoặc đại lý"],
  [2, "Claude đánh giá có nhu cầu mua rõ ràng"], [-2, "Claude đánh giá chưa có ý định mua"]
];
function interest(c) {
  if (c._in) return c._in;
  var ai = c.ai || {}, asp = ai.asp || [], W = [], add = function (p, t) { W.push([p, t]); };
  if (ai.t === "spam" || ai.t === "hop") { return (c._in = { score: 0, lv: "thap", why: [[0, ai.t === "spam" ? "Tin rác, quảng cáo dịch vụ, không phải khách mua hàng" : "Liên hệ hợp tác hoặc tuyển dụng, không phải khách mua hàng"]] }); }
  var G = {};
  if (asp.indexOf("muahang") >= 0 || ai.t === "mua" || ai.t === "npp") { G.buy = 1; add(4, "Hỏi mua, đặt hàng hoặc hỏi nơi mua, đại lý"); }
  if (asp.indexOf("gia") >= 0 || ai.t === "gia") { G.price = 1; add(3, "Hỏi giá hoặc chương trình khuyến mãi"); }
  if (c.ph) { G.contact = 1; add(3, "Để lại số điện thoại"); } else if (c.ml) { G.contact = 1; add(2, "Để lại email"); }
  if (c.rn >= 2) G.back = 1;
  var det = asp.filter(function (a) { return /congdung|tinhnang|cachdung|quycach|sosanh|daotao/.test(a); });
  if (det.length) G.detail = 1;
  if (det.length) add(2, "Hỏi chi tiết sản phẩm: " + det.map(function (a) { return ASPN[a]; }).join(", "));
  if ((ai.p || []).length) add(1, "Nhắc tới sản phẩm MMH: " + ai.p.map(function (p) { return PNAME[p] || p; }).join(", "));
  if (c.rn >= 3) add(3, "Nhắn tin " + c.rn + " đợt (khách quay lại nhiều lần)"); else if (c.rn === 2) add(2, "Nhắn tin 2 đợt");
  if (c.nk >= 6) add(1, "Nhắn " + c.nk + " tin");
  if (ai.kh === "pk" || ai.kh === "dl") add(1, "Là " + KHN[ai.kh].toLowerCase());
  if (ai.need === "cao") add(2, "Claude đánh giá có nhu cầu mua rõ ràng"); else if (ai.need === "thap") add(-2, "Claude đánh giá chưa có ý định mua");
  var s = W.reduce(function (t, x) { return t + x[0]; }, 0);
  if (!c.ai) W.push([0, "Nội dung tin nhắn chưa được phân tích, điểm có thể còn thiếu"]);
  return (c._in = { score: s, lv: s >= 7 ? "cao" : s >= 4 ? "vua" : "thap", why: W, g: G });
}
function lvChip(c) { return starHtml(stars(c)); }
function cname(c) { return c.nm || "Khách " + String(c.cu).slice(-5); }
function waiting(c) { return c.un && !(c.ai && /^(spam|hop)$/.test(c.ai.t)); }
function dueCare(c) { return c.next && c.next <= dayStr(new Date()) && !/Đã mua|Không có nhu cầu/.test(c.st || ""); }
function crow(c) {
  var ai = c.ai || {};
  return '<button class="crow" data-cu="' + esc(c.cu) + '"><div class="cav">' + esc(initials(cname(c)).replace(/^KH/, "K")) + '</div><div class="cr1"><div class="crh"><b>' + esc(cname(c)) + "</b>" + lvChip(c) +
    (waiting(c) ? '<span class="vd lo">Chờ trả lời</span>' : "") + (dueCare(c) ? '<span class="vd mid">Đến hẹn chăm sóc</span>' : "") + "</div>" +
    '<div class="crt">' + esc(ai.dt || withName(ai.s || "", c) || "Chưa phân tích nội dung") + "</div>" +
    '<div class="crm"><span>' + esc(c.pg.map(function (p) { return pageName(p).replace("MANI ", ""); }).join(", ")) + "</span><span>Tin gần nhất " + esc(when(c.b)) + "</span><span>" + c.rn + " đợt · " + c.nk + " tin</span>" +
    ((ai.p || []).length ? "<span>" + esc(ai.p.map(function (p) { return PNAME[p] || p; }).join(", ")) + "</span>" : "") + (c.st ? '<span class="cst">' + esc(c.st) + "</span>" : CU.d && CU.d.can ? '<span class="cst no">Chưa ghi chăm sóc</span>' : "") + "</div></div></button>";
}
function wireCustRows() { document.querySelectorAll("#main [data-cu]").forEach(function (b) { b.onclick = function () { openCust(b.getAttribute("data-cu")); }; }); }
function custFiltered(rg) {
  var L = custIn(rg, CF.all ? "all" : false), q = nkey(CF.q), today = dayStr(new Date());
  return L.filter(function (c) {
    var i = interest(c);
    if (CF.lv && !(CF.lv === "12" ? stars(c) <= 2 : CF.lv === "5" ? stars(c) === 5 : stars(c) >= +CF.lv)) return false;
    if (CF.pp && !(c.ai && c.ai.p.indexOf(CF.pp) >= 0)) return false;
    if (CF.st === "wait" && !waiting(c)) return false;
    if (CF.st === "due" && !dueCare(c)) return false;
    if (CF.st === "none" && c.cn) return false;
    if (CF.st && !/^(wait|due|none)$/.test(CF.st) && c.st !== CF.st) return false;
    if (q) { var t = nkey([c.nm, c.ai && c.ai.s, c.ai && c.ai.dt, c.ai && (c.ai.kw || []).join(" "), c.cl && c.cl.text].join(" ")); if (t.indexOf(q) < 0) return false; }
    return true;
  }).sort(function (a, b) { return stars(b) - stars(a) || interest(b).score - interest(a).score || (a.b < b.b ? 1 : -1); });
}
function renderCust(keep) {
  var rg = RG(), d = custLoad(), M = msgLoad(rg);
  if (!d) {
    $("main").innerHTML = msgSeg() + head("Danh sách khách hàng", "Khách đã nhắn tin tới hai trang.") + (CU.err ? '<div class="card pad">' + esc(CU.err) + '<br><br><button class="btn" id="cretry">Thử lại</button></div>' : '<div class="skel"></div><div class="skel"></div>');
    wireFilters(); wireMseg(); var r = $("cretry"); if (r) r.onclick = function () { CU.err = ""; custLoad(true); renderCust(); }; return;
  }
  var L = custFiltered(rg);
  var listH = L.length ? L.slice(0, CF.n).map(crow).join("") + (L.length > CF.n ? '<button class="btn wide" id="cmore">Xem thêm ' + Math.min(50, L.length - CF.n) + " khách</button>" : "") : '<div class="card empty">Không có khách nào khớp điều kiện tìm.</div>';
  if (keep && $("clist")) { $("clist").innerHTML = listH; $("ccount").textContent = L.length + " khách"; wireCustRows(); wireCustMore(); return; }
  var all = custIn(rg), nw = all.filter(function (c) { return c.a.slice(0, 10) >= rg.from; }).length, today = dayStr(new Date());
  var fr = [], cs = M ? M.list.filter(function (c) { return (U.page === "all" || c.pg === U.page) && c.fr !== "" && c.fr != null && c.a.slice(0, 10) >= rg.from; }) : [];
  cs.forEach(function (c) { fr.push(num(c.fr)); });
  var T = [
    tile("Khách nhắn tin", n0(all.length), "", "Có nhắn tin trong khoảng đã chọn"),
    tile("Khách mới", n0(nw), "", "Nhắn tin lần đầu trong khoảng đã chọn"),
    tile("Khách 4 đến 5 sao", n0(all.filter(function (c) { return stars(c) >= 4; }).length), "", "Rất quan tâm mua hàng", "cf:lv:4"),
    tile("Chờ nhân viên trả lời", n0(all.filter(waiting).length), "", "Tin cuối cùng là của khách", "cf:st:wait"),
    tile("Đến hẹn chăm sóc lại", d.can ? n0((d.list || []).filter(dueCare).length) : "·", "", "Ngày hẹn đã đến, chưa chốt kết quả", "cf:st:due"),
    tile("Trả lời trong 15 phút", fr.length ? pct(fr.filter(function (x) { return x <= 15; }).length, fr.length) : "·", "", fr.length ? "Thời gian trả lời tin đầu thường là " + mins(median(fr)) : "Chưa có số liệu")
  ];
  var opt = function (v, t, cur) { return '<option value="' + esc(v) + '"' + (String(cur) === String(v) ? " selected" : "") + ">" + esc(t) + "</option>"; };
  var h = msgSeg() + head("Danh sách khách hàng", "Mọi khách đã nhắn tin tới hai trang, chấm sao theo mức quan tâm mua hàng. Bấm vào khách để xem hồ sơ và ghi lại lần chăm sóc.",
    '<button class="btn" id="cxls">' + ic("xls", 14) + " Tải danh sách (Excel)</button>");
  if (!d.can) h += '<div class="note">Tên khách, nội dung tin nhắn và lịch sử chăm sóc chỉ hiển thị với Admin, Giám đốc, HOD và nhóm Marketing. Quý vị đang xem số liệu tổng hợp.</div>';
  h += '<div class="kpis k3">' + T.join("") + "</div>";
  h += '<p class="sm starnote">' + starHtml(5) + esc(starNote()) + "</p>";
  h += '<div class="fbar f2"><div class="search">' + ic("search", 15) + '<input id="cq" type="search" placeholder="Tìm theo tên khách, nhu cầu, từ khoá" value="' + esc(CF.q) + '"></div>' +
    '<select class="sel" id="c-lv" aria-label="Mức quan tâm">' + opt("", "Mọi mức sao", CF.lv) + opt("5", "5 sao", CF.lv) + opt("4", "Từ 4 sao", CF.lv) + opt("3", "Từ 3 sao", CF.lv) + opt("12", "1 đến 2 sao", CF.lv) + "</select>" +
    '<select class="sel" id="c-pp" aria-label="Sản phẩm">' + opt("", "Mọi sản phẩm", CF.pp) + PRODS.map(function (x) { return opt(x[0], x[2], CF.pp); }).join("") + "</select>" +
    '<select class="sel" id="c-st" aria-label="Tình trạng chăm sóc">' + opt("", "Mọi tình trạng", CF.st) + opt("wait", "Đang chờ trả lời", CF.st) + (d.can ? opt("due", "Đến hẹn chăm sóc lại", CF.st) + opt("none", "Chưa ghi chăm sóc", CF.st) + (d.status || []).map(function (s) { return opt(s, s, CF.st); }).join("") : "") + "</select>" +
    '<label class="chk"><input type="checkbox" id="c-all"' + (CF.all ? " checked" : "") + "> Mọi thời gian</label></div>" +
    '<div class="chd"><h3>Danh sách khách hàng</h3><span class="sm" id="ccount">' + L.length + " khách</span></div><div class=\"culist\" id=\"clist\">" + listH + "</div>";
  // phân tích tổng hợp (thu gọn)
  var pr = top(cnt(all, function (c) { return c.ai ? c.ai.p : []; }), 15).map(function (x) { return [x[0], x[1], PNAME[x[0]] || x[0]]; });
  var sr = top(cnt(all, function (c) { return (c.src && c.src.k) || ""; }), 8).map(function (x) { return [x[0], x[1], SRCN[x[0]] || "Chưa rõ", SRCC[x[0]]]; });
  var as = top(cnt(all, function (c) { return c.ai ? c.ai.asp : []; }), 9).map(function (x) { return [x[0], x[1], ASPN[x[0]] ? ASPN[x[0]].charAt(0).toUpperCase() + ASPN[x[0]].slice(1) : x[0], ASPC[x[0]]]; });
  h += fold("cmix", "Khách quan tâm sản phẩm nào, điều gì, đến từ đâu", "Bấm một dòng sản phẩm để lọc danh sách", '<div class="three"><div class="card pad"><h3>Sản phẩm khách nhắc tới</h3>' + hbars(pr, "#2F6DA8", "cpp") + '</div><div class="card pad"><h3>Điều khách quan tâm</h3>' + hbars(as, "#5A84A6", "casp") + '</div><div class="card pad"><h3>Khách đến từ đâu</h3>' + hbars(sr, "#14937A", "csrc") + "</div></div>");
  h += digestCard(rg, "tin_nhan");
  $("main").innerHTML = h; wireFilters(); wireCustRows(); wireCustMore(); wireDigest(); wireMseg();
  var cq = $("cq"); cq.oninput = function () { CF.q = cq.value; CF.n = 50; clearTimeout(cq._t); cq._t = setTimeout(function () { renderCust(true); }, 250); };
  [["c-lv", "lv"], ["c-pp", "pp"], ["c-st", "st"]].forEach(function (x) { $(x[0]).onchange = function () { CF[x[1]] = $(x[0]).value; CF.n = 50; renderCust(true); }; });
  $("c-all").onchange = function () { CF.all = $("c-all").checked; CF.n = 50; renderCust(true); };
  $("cxls").onclick = function () { xlsx("cust"); };
  document.querySelectorAll("#main [data-go^='cf:']").forEach(function (b) { b.onclick = function () { var g = b.getAttribute("data-go").split(":"); CF.lv = ""; CF.st = ""; CF[g[1]] = g[2]; CF.n = 50; renderCust(); setTimeout(function () { var e = $("clist"); if (e) e.scrollIntoView({ behavior: "smooth", block: "start" }); }, 50); }; });
  document.querySelectorAll("#main [data-cpp]").forEach(function (b) { b.onclick = function () { CF.pp = b.getAttribute("data-cpp"); CF.n = 50; renderCust(); }; });
}
function wireCustMore() { var b = $("cmore"); if (b) b.onclick = function () { CF.n += 50; renderCust(true); }; }
var STARN = ["", "Chưa có nhu cầu", "Hỏi qua", "Đang tìm hiểu, hỏi giá", "Có ý định mua", "Sẵn sàng mua"];
var STARC = ["", "Chưa hỏi gì về sản phẩm, hoặc chưa có ý định mua", "Có nhắc tới sản phẩm", "Hỏi giá hoặc hỏi chi tiết sản phẩm", "Hỏi mua, hoặc hỏi giá và để lại số điện thoại", "Hỏi mua và để lại số điện thoại hoặc quay lại nhắn nhiều lần"];
function starNote() { return "Số sao thể hiện mức sẵn sàng mua hàng, chấm theo nội dung khách đã nhắn. Chỉ khách hỏi mua hoặc vừa hỏi giá vừa để lại số điện thoại mới được 4 đến 5 sao."; }
function irule() { return '<div class="rule"><p>' + esc(starNote()) + '</p><div class="lvrow">' + [5, 4, 3, 2, 1].map(function (n) { return '<span title="' + esc(STARC[n]) + '">' + starHtml(n) + "<b>" + esc(STARN[n]) + "</b><small>" + esc(STARC[n]) + "</small></span>"; }).join("") + "</div></div>"; }
function storeNote() {
  return '<div class="rule"><ul class="tips"><li class="ok">Tin nhắn được máy chủ đọc từ Facebook mỗi 15 phút và lưu vào Google Sheet "MMH Social Pulse" (tài khoản công ty mmh.product, không chia sẻ ra ngoài), gồm tên khách, nội dung và thời gian từng tin. Facebook chỉ cho đọc khoảng 20 tin gần nhất của mỗi cuộc trò chuyện, nên hệ thống lưu lại các tin cũ để giữ đủ lịch sử.</li>' +
    '<li class="ok">Số điện thoại và email trong tin nhắn được che khi lưu và khi gửi cho Claude phân tích. Khi cần liên hệ, bấm "Xem nội dung gốc trên Facebook" trong hồ sơ khách, hoặc ghi số liên hệ vào lịch sử chăm sóc.</li>' +
    '<li class="ok">Lịch sử chăm sóc (lần gọi, báo giá, hẹn gặp, tình trạng, ngày hẹn chăm sóc lại) lưu ở bảng CARE trong cùng Google Sheet; mỗi lần ghi là một dòng mới, không ghi đè.</li>' +
    '<li class="ok">Người xem được tên, nội dung và lịch sử chăm sóc: Admin, Giám đốc, HOD và nhóm Marketing.</li></ul></div>';
}

/* hồ sơ khách: thông tin, mức quan tâm (lý do), nhu cầu, chăm sóc, các đợt tương tác */
var CP = { cu: "", d: null, err: "", busy: false };
function openCust(cu) {
  var c = ((CU.d && CU.d.list) || []).filter(function (x) { return x.cu === cu; })[0]; if (!c) return toast("Không tìm thấy khách này.");
  CP = { cu: cu, d: null, err: "", busy: !!(CU.d && CU.d.can) };
  drawCust(c);
  document.body.style.overflow = "hidden";
  if (!(history.state && history.state.sp === "post")) history.pushState({ sp: "post" }, "", "#khach=" + encodeURIComponent(cu));
  if (CU.d && CU.d.can) api("spCustGet", { cu: cu }).then(function (r) { CP.busy = false; if (CP.cu !== cu) return; if (r && r.ok) CP.d = r; else CP.err = (r && r.error) || "Chưa đọc được hồ sơ."; drawCust(c); },
    function (e) { CP.busy = false; CP.err = e.message; drawCust(c); });
}
function drawCust(c) {
  var ai = c.ai || {}, i = interest(c), can = CU.d && CU.d.can, P = CP.d, keep = $("cpbody") ? $("cpbody").scrollTop : 0;
  var info = [["Trang", c.pg.map(pageName).join(", ")], ["Loại khách", KHN[ai.kh || "khac"]], ["Khách đến từ", SRCN[(c.src && c.src.k) || ""] + (c.src && c.src.c ? " · " + c.src.c : "")],
    ["Nhắn tin lần đầu", dmy(c.a) + " " + c.a.slice(11, 16)], ["Nhắn tin gần nhất", dmy(c.b) + " " + c.b.slice(11, 16)], ["Số đợt nhắn tin", c.rn + " đợt · " + c.nk + " tin của khách"]];
  var h = '<div class="sheet cprof" role="dialog" aria-modal="true"><div class="cphd"><div class="cav l">' + esc(initials(cname(c))) + '</div><div><h3>' + esc(cname(c)) + "</h3>" + starHtml(stars(c), true) + '<span class="stl">' + esc(STARN[stars(c)]) + "</span>" + (waiting(c) ? ' <span class="vd lo">Chờ nhân viên trả lời</span>' : "") +
    '</div><button class="ibtn" id="cpx" aria-label="Đóng">' + ic("close", 18) + '</button></div><div class="cpbody" id="cpbody">' +
    '<div class="kv">' + info.map(function (x) { return "<div><span>" + esc(x[0]) + "</span><b>" + esc(x[1]) + "</b></div>"; }).join("") + "</div>" +
    '<div class="cpsec"><h4>Vì sao ' + stars(c) + ' sao</h4><div class="whyt">' + i.why.map(function (w) { return '<span class="' + (w[0] > 0 ? "p" : w[0] < 0 ? "n" : "z") + '">' + esc(w[1]) + "</span>"; }).join("") + "</div></div>" +
    '<div class="cpsec"><h4>Nhu cầu của khách</h4>' + (c.ai ? "<p>" + esc(withName(ai.s, c)) + "</p>" + (ai.dt ? '<p class="need">Cần cụ thể: ' + esc(ai.dt) + "</p>" : "") +
      '<div class="tags">' + (ai.p || []).map(function (p) { return '<span class="tg pp">' + esc(PNAME[p] || p) + "</span>"; }).join("") + (ai.asp || []).map(function (a) { return '<span class="tg fm">' + esc(ASPN[a] || a) + "</span>"; }).join("") + (ai.kw || []).map(function (k) { return '<span class="tg kw">' + esc(k) + "</span>"; }).join("") + "</div>" : '<p class="sm">Nội dung chưa được phân tích.</p>') + "</div>";
  if (!can) h += '<div class="note">Lịch sử chăm sóc và nội dung tin nhắn chỉ hiển thị với Admin, Giám đốc, HOD và nhóm Marketing.</div>';
  else {
    var care = P ? P.care : null;
    h += '<div class="cpsec"><h4>Ghi nhận chăm sóc</h4><form id="cf" class="cform" onsubmit="return false"><div class="cfr">' +
      '<label>Hình thức<select id="cf-k">' + ((CU.d.kinds) || []).map(function (k) { return "<option>" + esc(k) + "</option>"; }).join("") + "</select></label>" +
      '<label>Tình trạng<select id="cf-s"><option value="">Giữ nguyên' + (c.st ? " (" + esc(c.st) + ")" : "") + "</option>" + ((CU.d.status) || []).map(function (s) { return "<option>" + esc(s) + "</option>"; }).join("") + "</select></label>" +
      '<label>Hẹn chăm sóc lại<input type="date" id="cf-n" value=""></label></div>' +
      '<label>Số điện thoại / email liên hệ (nếu có)<input type="text" id="cf-c" maxlength="200" placeholder="Ví dụ: 09xx xxx xxx"></label>' +
      '<label>Nội dung<textarea id="cf-t" rows="3" maxlength="2000" placeholder="Ví dụ: Đã gọi điện, khách cần báo giá 10 vỉ JIZAI, gửi qua email trong hôm nay."></textarea></label>' +
      '<div class="act"><button class="btn pri" id="cf-go" type="submit">Lưu lần chăm sóc</button></div></form></div>' +
      '<div class="cpsec"><h4>Lịch sử chăm sóc' + (care ? " · " + care.length + " lần" : "") + "</h4>" + (!care ? '<p class="dgw"><i class="ld"></i>Đang tải…</p>' : care.length ? '<ol class="care">' + care.slice().reverse().map(function (x) {
        var me = auth() && auth().user;
        return "<li><div class=\"ch\"><b>" + esc(x.kind) + "</b><span>" + esc(dmy(x.at) + " " + String(x.at).slice(11, 16) + " · " + x.by) + "</span>" + (x.st ? '<span class="cst">' + esc(x.st) + "</span>" : "") +
          (me && (me.pic === x.by || me.admin) ? '<button class="lk" data-cdel="' + esc(x.id) + '">Xoá</button>' : "") + "</div>" + (x.text ? "<p>" + esc(x.text) + "</p>" : "") +
          (x.contact ? '<p class="sm">Liên hệ: ' + esc(x.contact) + "</p>" : "") + (x.next ? '<p class="sm">Hẹn chăm sóc lại: ' + esc(dmy(x.next)) + "</p>" : "") + "</li>"; }).join("") + "</ol>" : '<p class="sm">Chưa có lần chăm sóc nào được ghi.</p>') + "</div>";
    h += '<div class="cpsec"><h4>Các đợt nhắn tin</h4>' + (CP.err ? '<p class="sm">' + esc(CP.err) + "</p>" : !P ? '<p class="dgw"><i class="ld"></i>Đang tải nội dung…</p>' : P.convs.map(function (cv) { return convRounds(cv, c); }).join("")) + "</div>";
  }
  h += "</div></div>";
  var s = $("shade"); s.innerHTML = h; s.hidden = false; s.classList.add("cps");
  s.onclick = function (e) { if (e.target === s) closeViewer(); };
  $("cpx").onclick = function () { closeViewer(); };
  if ($("cpbody")) $("cpbody").scrollTop = keep;
  var go = $("cf-go"); if (go) go.onclick = function () { careSave(c); };
  s.querySelectorAll("[data-cdel]").forEach(function (b) { b.onclick = function () { careDel(c, b.getAttribute("data-cdel"), b); }; });
  s.querySelectorAll("[data-orig]").forEach(function (b) { b.onclick = function () { origOpen(b.getAttribute("data-orig"), b); }; });
  wireHelpLinks(s);
}
function convRounds(cv, c) {
  var rounds = [], cur = null, gap = (CU.d && CU.d.gap) || 2;
  cv.tx.forEach(function (m) { var dd = String(m[1]).slice(0, 10);
    if (!cur || (m[0] === "k" && Math.round((pd(dd) - pd(cur.b)) / 864e5) > gap)) { if (!cur && m[0] !== "k") { cur = { a: dd, b: dd, m: [], k: 0 }; rounds.push(cur); } else if (cur || m[0] === "k") { cur = { a: dd, b: dd, m: [], k: 0 }; rounds.push(cur); } }
    if (m[0] === "k") { if (dd > cur.b) cur.b = dd; cur.k++; } cur.m.push(m); });
  return '<div class="cvbox"><div class="cvh"><b>' + esc(pageName(cv.pg)) + "</b>" + (cv.ai ? '<span class="sm">' + esc(withName(cv.ai.s, c)) + "</span>" : "") +
    '<button class="lk" data-orig="' + esc(cv.id) + '">Xem nội dung gốc trên Facebook</button></div>' + rounds.slice().reverse().map(function (r, i) {
      return '<details class="round"' + (i === 0 ? " open" : "") + "><summary>Đợt " + (rounds.length - i) + " · " + esc(ddmm(r.a) + (r.b !== r.a ? " đến " + ddmm(r.b) : "") + "/" + r.a.slice(0, 4)) + " · " + r.k + " tin của khách</summary>" +
        r.m.map(function (m) { return '<div class="msgb ' + (m[0] === "k" ? "k" : "p") + '"><span>' + esc(m[0] === "k" ? cname(c) : "Nhân viên") + " · " + esc(String(m[1]).slice(11, 16) + " " + ddmm(m[1])) + "</span>" + esc(withName(m[2], c)) + "</div>"; }).join("") + "</details>";
    }).join("") + '<div class="orig" id="orig-' + esc(cv.id) + '"></div></div>';
}
function origOpen(id, b) {
  b.disabled = true; b.textContent = "Đang đọc từ Facebook…";
  api("spMsgOpen", { id: id }).then(function (r) {
    var box = $("orig-" + id); b.remove(); if (!box) return;
    if (!r || !r.ok) { box.innerHTML = '<p class="sm">' + esc((r && r.error) || "Chưa đọc được.") + "</p>"; return; }
    box.innerHTML = '<p class="sm">Nội dung gốc (đọc trực tiếp từ Facebook, không lưu lại): ' + esc((r.who || []).join(", ")) + ' · <a href="' + esc(r.inbox) + '" target="_blank" rel="noopener">Mở hộp thư của trang</a></p>' +
      r.tx.map(function (m) { return '<div class="msgb ' + (m[0] === "k" ? "k" : "p") + '"><span>' + esc(String(m[1]).slice(11, 16) + " " + ddmm(m[1])) + "</span>" + esc(m[2]) + "</div>"; }).join("");
  }, function (e) { b.disabled = false; b.textContent = "Thử lại: " + e.message; });
}
function careSave(c) {
  var it = { kind: $("cf-k").value, st: $("cf-s").value, next: $("cf-n").value, contact: $("cf-c").value.trim(), text: $("cf-t").value.trim() };
  if (!it.text && !it.st && !it.next && !it.contact) return toast("Vui lòng nhập nội dung chăm sóc.");
  var rid = "r" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), btn = $("cf-go"); btn.disabled = true; btn.textContent = "Đang lưu…";
  apiPost("spCareAdd", Object.assign({ cu: c.cu, rid: rid }, it)).then(function (r) {
    if (!r || !r.ok) { btn.disabled = false; btn.textContent = "Lưu lần chăm sóc"; return toast((r && r.error) || "Chưa lưu được."); }
    var x = r.item || Object.assign({ id: r.id, at: dayStr(new Date()), by: auth().user.pic }, it);
    if (CP.d && CP.cu === c.cu && !r.dup) CP.d.care.push(x);
    c.cn = (c.cn || 0) + (r.dup ? 0 : 1); c.cl = { at: x.at, by: x.by, kind: x.kind, text: x.text }; if (x.st) c.st = x.st; if (x.next) c.next = x.next; if (x.contact) c.ct = true;
    CU.t = 0; toast("Đã lưu lần chăm sóc."); drawCust(c);
  }, function (e) { btn.disabled = false; btn.textContent = "Lưu lần chăm sóc"; toast("Chưa lưu được: " + e.message); });
}
function careDel(c, id, b) {
  if (b.getAttribute("data-ok") !== "1") { b.setAttribute("data-ok", "1"); b.textContent = "Bấm lần nữa để xoá"; setTimeout(function () { if (b.isConnected) { b.removeAttribute("data-ok"); b.textContent = "Xoá"; } }, 4000); return; }
  b.disabled = true;
  api("spCareDel", { id: id }).then(function (r) {
    if (!r || !r.ok) { b.disabled = false; return toast((r && r.error) || "Chưa xoá được."); }
    if (CP.d) CP.d.care = CP.d.care.filter(function (x) { return x.id !== id; });
    var L = (CP.d && CP.d.care) || []; c.cn = L.length; c.st = (L.filter(function (x) { return x.st; }).pop() || {}).st || ""; c.next = (L.filter(function (x) { return x.next; }).pop() || {}).next || "";
    CU.t = 0; toast("Đã xoá."); drawCust(c);
  }, function (e) { b.disabled = false; toast(e.message); });
}

/* ═════════ CÁCH ĐỌC SỐ LIỆU (nút ? trên thanh trên cùng) ═════════ */
var HELP = [
  ["ix", "Chỉ số lan toả ×n (màn Phân tích)", "Lượt xem của bài chia cho lượt xem của bài điển hình của chính trang đó trong 12 tháng qua (bài đứng giữa khi xếp các bài từ ít đến nhiều lượt xem). ×1 = như bài bình thường của trang, ×2 = gấp đôi, ×0,5 = một nửa. Dùng chỉ số này để so công bằng giữa trang MANI Dental (nhiều người theo dõi) và MANI Ophthalmic (ít người theo dõi). Một nhóm có nhiều bài thì lấy giá trị của bài đứng giữa nhóm, nên 1 bài quá nổi bật không kéo lệch cả nhóm. Mặc định tính lượt xem tự nhiên (trừ lượt hiển thị do quảng cáo của chính bài) để so nội dung, không so tiền quảng cáo."],
  ["post", "Đánh giá bài đăng: thu hút và tương tác", "Mỗi bài được so với các bài của chính trang trong 12 tháng qua theo 2 tiêu chí. Thu hút (theo số lượt xem): xếp tất cả bài từ ít đến nhiều lượt xem rồi chia làm 4 phần bằng nhau: Rất thu hút = thuộc 1/4 số bài nhiều lượt xem nhất; Thu hút = trên mức bài điển hình; Thu hút vừa = dưới mức bài điển hình; Ít thu hút = thuộc 1/4 số bài ít lượt xem nhất. Tương tác (cảm xúc + bình luận + chia sẻ ÷ lượt xem, chỉ xét bài từ 50 lượt xem): Tương tác rất tốt · Tương tác tốt · Tương tác vừa · Ít tương tác, chia 4 phần cùng cách. Bài điển hình là bài đứng ở giữa danh sách (một nửa số bài cao hơn, một nửa thấp hơn)."],
  ["reach", "Lượt xem, người tiếp cận, người xem trang", "Lượt xem của bài = số lần bài hiện trên màn hình (1 người xem 2 lần được tính 2). Người tiếp cận = số người khác nhau đã thấy bài từ lúc đăng, gồm cả người thấy qua quảng cáo (1 người chỉ tính 1 lần); bài đăng trước 05/2025 không hiện vì Meta chưa đếm đủ. Không cộng người tiếp cận của nhiều bài thành tổng số người, vì một người có thể thấy nhiều bài. Lượt xem tự nhiên = lượt xem trừ lượt hiển thị do quảng cáo của bài. Người xem trang TB / ngày = số người thấy nội dung của trang mỗi ngày, lấy trung bình các ngày (không cộng các ngày vì 1 người được tính lại mỗi ngày)."],
  ["eng", "Lượt tương tác, tỷ lệ tương tác", "Tương tác gồm cảm xúc, bình luận, chia sẻ và nhấp vào bài. Tỷ lệ tương tác = tương tác chia cho lượt xem; tỷ lệ cao cho thấy bài chạm đúng người quan tâm."],
  ["cmp", "So với kỳ trước", "Kỳ trước là khoảng thời gian liền trước, có cùng số ngày. Ví dụ đang xem 28 ngày qua thì kỳ trước là 28 ngày trước đó. Thay đổi dưới 3% được ghi là tương đương."],
  ["interest", "Số sao của khách", ""],
  ["base", "Mức thường của trang", "Số liệu của bài điển hình trên chính trang trong 12 tháng qua. Bài điển hình là bài đứng giữa khi xếp các bài từ ít đến nhiều lượt xem."],
  ["x", "×n", "Gấp n lần số lượt xem của bài điển hình trong khoảng đang xem."],
  ["round", "Đợt nhắn tin", "Các ngày khách nhắn tin cách nhau không quá 2 ngày được tính là một đợt. Khách nhắn nhiều đợt là khách quay lại tìm hiểu nhiều lần."],
  ["ads", "Chỉ số quảng cáo", "Chi phí: tiền đã chi cho quảng cáo. Kết quả: số tin nhắn, lượt nhấp hoặc khách để lại thông tin theo mục tiêu của chiến dịch. Chi phí / kết quả càng thấp càng tốt. MIR = kết quả chia cho người tiếp cận (KPI MMH C17-01, C17-02). Tần suất: mỗi người thấy quảng cáo bao nhiêu lần; trên 3 lần nên đổi nội dung."],
  ["sync", "Số liệu cập nhật khi nào", "Máy chủ lấy bài mới và tin nhắn 15 phút một lần (6 giờ đến 22 giờ), số liệu trang mỗi giờ. Facebook cập nhật số lượt xem chậm từ 15 phút đến vài giờ, nên số của ngày hôm nay là số tạm tính. Nút làm mới trên thanh trên cùng lấy bài mới ngay."],
  ["label", "Chủ đề và sản phẩm của bài", "Claude đọc nội dung từng bài để xếp chủ đề (Sản phẩm, Sự kiện và đào tạo, Khác) và nhóm sản phẩm MMH. Bài chưa kịp phân loại được xếp tạm theo từ khoá trong nội dung."],
  ["store", "Dữ liệu khách hàng lưu ở đâu", ""]
];
function openHelp(k) {
  var h = '<div class="sheet help2" role="dialog" aria-modal="true"><div class="chd"><h3>Cách đọc số liệu</h3><button class="ibtn" id="hx" aria-label="Đóng">' + ic("close", 18) + "</button></div>" +
    HELP.map(function (x) { return '<details class="hq" id="h-' + x[0] + '"' + (x[0] === k ? " open" : "") + "><summary>" + esc(x[1]) + "</summary>" + (x[0] === "interest" ? irule() : x[0] === "store" ? storeNote() : "<p>" + esc(x[2]) + "</p>") + "</details>"; }).join("") + "</div>";
  var s = $("shade"); s.innerHTML = h; s.hidden = false; document.body.style.overflow = "hidden";
  s.onclick = function (e) { if (e.target === s) closeViewer(true); }; $("hx").onclick = function () { closeViewer(true); };
  if (k) setTimeout(function () { var e = $("h-" + k); if (e) e.scrollIntoView({ block: "start" }); }, 30);
}
function wireHelpLinks(root) { (root || document).querySelectorAll("[data-help]").forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); openHelp(b.getAttribute("data-help")); }; }); }

/* ═════════ tài khoản ═════════ */
function account() {
  var a = auth(); if (!a) return;
  var s = $("shade"), em = lastMail();
  s.innerHTML = '<div class="sheet" role="dialog" aria-modal="true"><div class="chd"><h3>' + esc(a.user.pic) + '</h3><button class="ibtn" id="cx" aria-label="Đóng">' + ic("close", 18) + "</button></div>" +
    '<p class="sub">' + esc(em) + '</p><p class="sm">Máy này ghi nhớ đăng nhập; phiên tự gia hạn khi quý vị mở app ít nhất một lần mỗi tháng. Chỉ đăng xuất khi dùng máy chung.</p>' +
    '<form id="pwf" onsubmit="return false" class="cform"><input type="email" name="username" autocomplete="username" value="' + esc(em) + '" hidden><h4>' + (hasPw(em) ? "Đổi mật khẩu" : "Tạo mật khẩu") + "</h4>" +
    (hasPw(em) ? '<label>Mật khẩu hiện tại<input type="password" id="pw0" autocomplete="current-password"></label>' : "") +
    '<label>Mật khẩu mới (ít nhất 8 ký tự)<input type="password" id="pw1" autocomplete="new-password"></label><label>Nhập lại mật khẩu mới<input type="password" id="pw2" autocomplete="new-password"></label>' +
    '<div class="act"><button class="btn" id="pwgo" type="submit">Lưu mật khẩu</button></div></form>' +
    '<div class="acx"><button class="btn" id="ac-xls">' + ic("xls", 16) + ' Tải Excel số liệu đang xem</button><button class="btn" id="ac-hlp">' + ic("info", 16) + " Cách đọc số liệu</button>" + (standalone() ? "" : '<button class="btn" id="ac-inst">' + ic("dl", 16) + " Cài app lên máy</button>") + "</div>" +
    '<div class="act" style="margin-top:14px"><button class="btn" id="lo">Đăng xuất khỏi máy này</button></div></div>';
  s.hidden = false; s.onclick = function (e) { if (e.target === s) closeViewer(true); };
  $("cx").onclick = function () { closeViewer(true); };
  $("ac-xls").onclick = function () { closeViewer(true); xlsx(); };
  $("ac-hlp").onclick = function () { closeViewer(true); openHelp(); };
  if ($("ac-inst")) $("ac-inst").onclick = function () { closeViewer(true); install(); };
  $("lo").onclick = function () { if ($("lo").getAttribute("data-ok") !== "1") { $("lo").setAttribute("data-ok", "1"); $("lo").textContent = "Bấm lần nữa để đăng xuất"; return; } logout(); };
  $("pwgo").onclick = function () {
    var p1 = $("pw1").value, p2 = $("pw2").value, p0 = $("pw0") ? $("pw0").value : "";
    if (p1.length < 8) return toast("Mật khẩu cần ít nhất 8 ký tự."); if (p1 !== p2) return toast("Hai lần nhập chưa giống nhau.");
    $("pwgo").disabled = true;
    hubPost("rhAuthPwSet", { tk: tk(), pw: p1, old: p0 }).then(function (d) { $("pwgo").disabled = false; if (d && d.ok) { setHasPw(em, true); credStore(em, p1, a.user); toast("Đã lưu mật khẩu."); closeViewer(true); } else toast((d && d.error) || "Chưa lưu được."); },
      function (e) { $("pwgo").disabled = false; toast(e.message); });
  };
}

/* ═════════ XUẤT EXCEL (SheetJS, tải khi cần) ═════════ */
function needXlsx() {
  if (window.XLSX) return Promise.resolve(window.XLSX);
  return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = "vendor/xlsx.full.min.js"; s.onload = function () { ok(window.XLSX); }; s.onerror = function () { no(new Error("Không tải được thư viện Excel")); }; document.head.appendChild(s); });
}
function xlsx(only) {
  var rg = RG(), btn = only === "cust" ? $("cxls") : $("xls");
  if (btn) btn.disabled = true; toast("Đang tạo file Excel…", 6000);
  var wait = only === "cust" || (CU.d && CU.d.can) || !auth() ? Promise.resolve() : Promise.resolve();
  if (!CU.d) custLoad();
  var t0 = Date.now();
  (function w(res) { if (CU.d || CU.err || Date.now() - t0 > 12000) return res(); setTimeout(function () { w(res); }, 300); })(function () {
    needXlsx().then(function (X) {
      var wb = X.utils.book_new(), pageLb = U.page === "all" ? "Cả 2 trang" : pageName(U.page);
      var add = function (name, rows, widths) { var ws = X.utils.aoa_to_sheet(rows); ws["!cols"] = widths.map(function (w) { return { wch: w }; }); X.utils.book_append_sheet(wb, ws, name); };
      var hd = function (t) { return [["MMH Social Pulse · " + t], ["Trang: " + pageLb + " · Khoảng thời gian: " + dmy(rg.from) + " đến " + dmy(rg.to) + " · Xuất lúc " + dmy(dayStr(new Date())) + " " + p2(new Date().getHours()) + ":" + p2(new Date().getMinutes())], []]; };
      if (only !== "cust") {
        var R = pageRows(), RP = prevPageRows(), P = postsIn({ allG: true, allAd: true, noQ: true }), PP = postsIn({ allG: true, allAd: true, noQ: true, r: { from: rg.pf, to: rg.pt } }), A = adsIn(rg), AP = adsIn({ from: rg.pf, to: rg.pt });
        var r2 = function (lb, a, b) { return [lb, a, b, b ? Math.round((a - b) * 1000 / b) / 10 : ""]; };
        add("Tổng quan", hd("Tổng quan").concat([["Chỉ số", "Kỳ này", "Kỳ trước (" + dmy(rg.pf) + " - " + dmy(rg.pt) + ")", "Thay đổi (%)"],
          r2("Người xem trang trung bình / ngày", Math.round(pvAvg(R)), Math.round(pvAvg(RP))), r2("Lượt xem nội dung trang", sumCol(R, 5), sumCol(RP, 5)), r2("Lượt tương tác", sumCol(R, 7), sumCol(RP, 7)), r2("Người theo dõi mới", sumCol(R, 3), sumCol(RP, 3)),
          r2("Số bài đăng", P.length, PP.length), r2("Lượt xem các bài (cộng)", P.reduce(function (s, p) { return s + reach(p); }, 0), PP.reduce(function (s, p) { return s + reach(p); }, 0)),
          r2("Chi phí quảng cáo (đ)", sumCol(A, 4), sumCol(AP, 4)), r2("Kết quả quảng cáo", sumCol(A, 10), sumCol(AP, 10))]), [42, 16, 30, 14]);
        add("Bài đăng", hd("Bài đăng").concat([["Ngày đăng", "Trang", "Chủ đề", "Nhóm sản phẩm", "Hình thức", "Nội dung", "Lượt xem", "Người tiếp cận", "Tương tác", "Cảm xúc", "Bình luận", "Chia sẻ", "Nhấp", "Lượt xem video", "Đánh giá so với trang", "Chi phí quảng cáo (đ)", "Chiến dịch", "Link"]].concat(
          P.slice().sort(function (a, b) { return String(b.d).localeCompare(String(a.d)); }).map(function (p) { return [String(p.d).slice(0, 16), pageName(p.pg), GN[grp(p)], prods(p).map(function (c) { return PNAME[c]; }).join(", "), FM[fmt(p)] || fmt(p),
            String(p.m || "").replace(/\s+/g, " ").slice(0, 500), reach(p), ppl(p) || "", eng(p), num(p.re), num(p.co), num(p.sh), num(p.cl), num(p.vv), postVerdict(p).t, p.ad ? num(p.ad.sp) : "", p.ad ? p.ad.c || "" : "", p.u || ""]; }))),
          [16, 16, 18, 28, 10, 60, 10, 14, 10, 9, 9, 9, 9, 10, 16, 14, 26, 30]);
        var C0 = CU.d ? custIn(rg) : [];
        add("Theo sản phẩm", hd("Theo nhóm sản phẩm").concat([["Chuyên khoa", "Nhóm sản phẩm", "Số bài", "Lượt xem (cộng)", "Lượt xem bình quân / bài", "Tỷ lệ tương tác (%)", "Khách nhắn hỏi", "Khách 4 đến 5 sao", "Khách 3 sao", "Khách 1 đến 2 sao"]].concat(PRODS.map(function (x) {
          var S = P.filter(function (p) { return prods(p).indexOf(x[0]) >= 0; }), s = statOf(S), cs = C0.filter(function (c) { return c.ai && c.ai.p.indexOf(x[0]) >= 0; });
          var lv = { cao: 0, vua: 0, thap: 0 }; cs.forEach(function (c) { var s = stars(c); lv[s >= 4 ? "cao" : s === 3 ? "vua" : "thap"]++; });
          return [SPEC[x[1]], x[2], S.length, s.reach, Math.round(s.avg), Math.round(s.er * 1000) / 10, cs.length, lv.cao, lv.vua, lv.thap]; }))), [12, 40, 8, 14, 18, 14, 12, 12, 14, 12]);
        var cs = campAgg(A).sort(function (a, b) { return b.sp - a.sp; });
        add("Quảng cáo", hd("Quảng cáo theo chiến dịch").concat([["Chiến dịch", "Chi phí (đ)", "Tiếp cận (cộng từng ngày)", "Hiển thị", "Nhấp", "Kết quả", "Loại kết quả", "Chi phí / kết quả (đ)", "Ngày đầu", "Ngày cuối"]].concat(cs.map(function (c) {
          return [c.name, c.sp, c.re, c.im, c.cl, c.n, resName(c.type), c.n ? Math.round(c.sp / c.n) : "", c.first, c.last]; }))), [40, 14, 16, 12, 10, 10, 24, 18, 12, 12]);
      }
      if (CU.d) {
        var CL = only === "cust" ? custFiltered(rg) : custIn(rg), can = CU.d.can;
        add("Khách hàng", hd("Khách hàng nhắn tin" + (only === "cust" ? " (theo bộ lọc đang chọn)" : "")).concat([["Khách", "Trang", "Mức quan tâm (sao)", "Lý do", "Sản phẩm quan tâm", "Điều khách hỏi", "Nhu cầu cụ thể", "Loại khách", "Khách đến từ", "Chiến dịch", "Lần đầu nhắn", "Lần gần nhất", "Số đợt", "Số tin của khách", "Chờ trả lời"].concat(can ? ["Tình trạng chăm sóc", "Số lần chăm sóc", "Lần chăm sóc gần nhất", "Hẹn chăm sóc lại"] : [])].concat(CL.map(function (c) {
          var i = interest(c), ai = c.ai || {};
          return [cname(c), c.pg.map(pageName).join(", "), stars(c) + " sao", i.why.map(function (w) { return w[1]; }).join("; "), (ai.p || []).map(function (p) { return PNAME[p] || p; }).join(", "),
            (ai.asp || []).map(function (a) { return ASPN[a] || a; }).join(", "), ai.dt || "", KHN[ai.kh || "khac"], SRCN[(c.src && c.src.k) || ""], (c.src && c.src.c) || "", c.a, c.b, c.rn, c.nk, waiting(c) ? "Có" : ""]
            .concat(can ? [c.st || "", c.cn || 0, c.cl ? c.cl.at + " · " + c.cl.by + " · " + c.cl.kind + (c.cl.text ? ": " + c.cl.text : "") : "", c.next || ""] : []); }))),
          [24, 18, 16, 60, 34, 34, 40, 18, 20, 26, 16, 16, 8, 10, 10, 18, 10, 50, 14]);
        add("Cách tính", [["Số sao của khách"], [starNote()]].concat([5, 4, 3, 2, 1].map(function (n) { return [n + " sao: " + STARN[n] + " (" + STARC[n] + ")"]; })).concat([[], ["Đợt nhắn tin: các ngày khách nhắn cách nhau không quá " + (CU.d.gap || 2) + " ngày tính là một đợt."], [],
          ["Đánh giá bài đăng (thu hút): so với các bài của chính trang trong 12 tháng qua theo số lượt xem. Rất thu hút = 1/4 số bài nhiều lượt xem nhất; Thu hút = trên bài điển hình; Thu hút vừa = dưới bài điển hình; Ít thu hút = 1/4 số bài ít lượt xem nhất."]]), [70, 8]);
      }
      X.writeFile(wb, "MMH_Social_Pulse_" + (only === "cust" ? "Khach_hang_" : "") + rg.from + "_" + rg.to + ".xlsx");
      if (btn) btn.disabled = false; toast("Đã tải file Excel.");
    }, function (e) { if (btn) btn.disabled = false; toast(e.message); });
  });
}


/* ═════════ v2.2 · LỊCH BÀI ĐĂNG: xem bài theo tháng / tuần: ảnh nhỏ từng bài, đánh dấu bài hút, top tháng, ngày hiệu quả ═════════
   Dữ liệu: tháng nằm trong khoảng đã tải (D.posts) thì dùng luôn; tháng khác ⇒ spBoot {from,to} của tháng đó (đệm CAL.mo). So tháng trước bằng D.base (12 tháng). */
var CAL = { on: false, v: "m", ym: "", wk: "", sel: "", mo: {}, busy: {}, err: {} };
var WDS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
function ymOf(s) { return String(s).slice(0, 7); }
function ymAdd(ym, n) { var d = new Date(+ym.slice(0, 4), +ym.slice(5, 7) - 1 + n, 1); return d.getFullYear() + "-" + p2(d.getMonth() + 1); }
function ymLabel(ym) { return "Tháng " + (+ym.slice(5, 7)) + "/" + ym.slice(0, 4); }
function monOf(s) { var d = pd(s), w = (d.getDay() + 6) % 7; d.setDate(d.getDate() - w); return dayStr(d); }
function ymEnd(ym) { return addD(dayStr(new Date(+ym.slice(0, 4), +ym.slice(5, 7), 1)), -1); }
/* bài của 1 khoảng ngày (lấy theo từng tháng chạm tới) */
function calPostsRange(f, t) {
  var out = [], ym = ymOf(f), wait = false;
  while (ym <= ymOf(t)) { var L = calMonth(ym); if (L) out = out.concat(L); else wait = true; ym = ymAdd(ym, 1); }
  if (wait) return null;
  var seen = {};
  return out.filter(function (p) { var d = String(p.d).slice(0, 10); if (seen[p.id] || d < f || d > t) return false; seen[p.id] = 1; return U.page === "all" || p.pg === U.page; });
}
function calMonth(ym) {
  var f = ym + "-01", t = ymEnd(ym), today = dayStr(new Date()); if (t > today) t = today;
  if (f > today) return [];
  if (D && D.from <= f && D.to >= t) return (D.posts || []).filter(function (p) { return ymOf(p.d) === ym; });
  if (CAL.mo[ym]) return CAL.mo[ym];
  if (!CAL.busy[ym] && auth()) {
    CAL.busy[ym] = 1; CAL.err[ym] = "";
    api("spBoot", { from: f, to: t }).then(function (d) {
      CAL.busy[ym] = 0;
      if (d && d.ok) { CAL.mo[ym] = (d.posts || []).filter(function (p) { return ymOf(p.d) === ym; }); CAL.mo[ym].forEach(function (p) { p.g = grp(p); if (d.lab && d.lab[p.id] && D) { D.lab = D.lab || {}; D.lab[p.id] = d.lab[p.id]; } }); }
      else CAL.err[ym] = (d && d.error) || "Chưa đọc được bài của tháng này.";
      if (CAL.on) calDraw();
    }, function (e) { CAL.busy[ym] = 0; CAL.err[ym] = e.message; if (CAL.on) calDraw(); });
  }
  return null;
}
function calFind(id) { var L = (D && D.posts || []).filter(function (x) { return x.id === id; }); if (L.length) return L[0]; for (var k in CAL.mo) { L = CAL.mo[k].filter(function (x) { return x.id === id; }); if (L.length) return L[0]; } return null; }
/* ảnh mới cho bài cũ (link ảnh Meta hết hạn sau vài tuần) */
function calMedia(L) {
  var old = addD(dayStr(new Date()), -75);
  var ids = L.filter(function (p) { return String(p.d).slice(0, 10) < old && !MDF[p.id] && p.md && (p.md.p || (p.md.im || []).length); }).map(function (p) { return p.id; }).slice(0, 50);
  if (!ids.length || !auth()) return;
  ids.forEach(function (id) { MDF[id] = 1; });
  api("spMedia", { ids: ids.join(",") }).then(function (r) {
    if (!r || !r.ok || !r.md) return; var ch = 0;
    L.forEach(function (p) { var m = r.md[p.id]; if (m) { p.md = { p: m.p || "", t: m.t || (p.md && p.md.t) || "", v: m.v || "", im: m.im || [] }; ch++; } });
    if (ch && CAL.on) calDraw();
  }, function () {});
}
function thumb(p) { return p.md && (p.md.p || (p.md.im || [])[0]) || ""; }
/* đánh dấu nổi bật trong khoảng đang xem: top 3 lượt xem, hấp dẫn nhất, bài hút (thuộc 1/4 bài nhiều lượt xem nhất của trang 12 tháng) */
function calMarks(L) {
  var M = {}, by = L.slice().sort(function (a, b) { return reach(b) - reach(a); }), mR = median(L.map(reach));
  by.slice(0, 3).forEach(function (p, i) { if (reach(p) > 0) (M[p.id] = M[p.id] || {}).rk = i + 1; });
  var br = L.filter(function (p) { return reach(p) >= mR && reach(p) > 0; }).sort(function (a, b) { return rate(b) - rate(a); })[0];
  if (br && L.length >= 3) (M[br.id] = M[br.id] || {}).er = 1;
  var bd = postBand();
  L.forEach(function (p) { var o = M[p.id] = M[p.id] || {}; if (bd && reach(p) >= bd.p75) o.hot = 1; o.x = bd && bd.p50 ? reach(p) / bd.p50 : 0; });
  return M;
}
function calNotes(p, M) {
  var o = M[p.id] || {}, N = [];
  if (o.rk === 1) N.push(["gold", "Nhiều lượt xem nhất " + (CAL.v === "m" ? "tháng" : "tuần")]); else if (o.rk) N.push(["gold", "Top " + o.rk + " lượt xem " + (CAL.v === "m" ? "tháng" : "tuần")]);
  if (o.er) N.push(["er", "Tỷ lệ tương tác cao nhất (" + pct(eng(p), reach(p)) + ")"]);
  if (o.hot) N.push(["hot", "Bài hút: gấp " + o.x.toFixed(1).replace(".", ",") + " lần bài điển hình của trang"]);
  else if (o.x && o.x < 0.5) N.push(["lo", "Ít lượt xem hơn bài điển hình của trang"]);
  if (p.ad) N.push(["ad", "Có chạy quảng cáo: " + money(p.ad.sp) + (p.ad.re ? " · " + nk(p.ad.re) + " người tiếp cận" : "")]);
  return N;
}
var STAR_S = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.6l2.55 5.3 5.85.85-4.25 4.1 1 5.8L10 14.9l-5.15 2.75 1-5.8L1.6 7.75l5.85-.85z"/></svg>';
function calTile(p, M, big) {
  var o = M[p.id] || {}, im = thumb(p);
  return '<button class="ctile ' + grp(p) + (big ? " big" : "") + '" data-cp="' + esc(p.id) + '" title="' + esc(String(p.m || "").replace(/\s+/g, " ").slice(0, 90) + " · " + nk(reach(p)) + " lượt xem") + '">' +
    (im ? '<img loading="lazy" src="' + esc(im) + '" alt="">' : '<span class="ctx">' + esc(String(p.m || "Bài chữ").slice(0, 60)) + "</span>") +
    (o.rk ? '<b class="crk r' + o.rk + '">' + o.rk + "</b>" : "") + (o.hot ? '<i class="chot" title="Bài hút">' + STAR_S + "</i>" : "") +
    (fmt(p) === "video" ? '<i class="cvid">' + ic("play", 10) + "</i>" : "") + (p.ad ? '<i class="cad">QC</i>' : "") + "</button>";
}
function openCal(ym) {
  CAL.on = true; CAL.ym = ym || CAL.ym || ymOf(dayStr(new Date())); CAL.wk = CAL.wk || monOf(dayStr(new Date()));
  if (!$("calv")) { var e = document.createElement("div"); e.id = "calv"; e.className = "calv"; document.body.appendChild(e); }
  $("calv").hidden = false; document.body.classList.add("cal-on");
  if (!(history.state && history.state.sp === "cal")) history.pushState({ sp: "cal" }, "", "#lich");
  calDraw(); $("calv").scrollTop = 0;
}
function closeCal(fromPop) {
  if (!CAL.on) return; CAL.on = false; $("calv").hidden = true; $("calv").innerHTML = ""; document.body.classList.remove("cal-on");
  if (!fromPop && history.state && history.state.sp === "cal") history.back();
  var y = window.scrollY; render(); window.scrollTo(0, y);
}
window.addEventListener("popstate", function () { if (CAL.on && $("shade").hidden && !(history.state && history.state.sp === "cal")) closeCal(true); });
document.addEventListener("keydown", function (e) { if (!CAL.on || !$("shade").hidden) return; if (e.key === "Escape") closeCal(); if (e.key === "ArrowRight") calStep(1); if (e.key === "ArrowLeft") calStep(-1); }, true);   // chạy trước phím Esc của khung xem bài
function calStep(n) { if (CAL.v === "m") { CAL.ym = ymAdd(CAL.ym, n); CAL.sel = ""; } else { CAL.wk = addD(CAL.wk, 7 * n); CAL.sel = ""; } calDraw(); }
function calRange() { if (CAL.v === "m") { var f = CAL.ym + "-01"; return { f: f, t: ymEnd(CAL.ym), pf: ymAdd(CAL.ym, -1) + "-01", pt: addD(f, -1), lb: ymLabel(CAL.ym) }; }
  return { f: CAL.wk, t: addD(CAL.wk, 6), pf: addD(CAL.wk, -7), pt: addD(CAL.wk, -1), lb: "Tuần " + ddmm(CAL.wk) + " - " + dmy(addD(CAL.wk, 6)) }; }
function calStat(f, t) {   // số bài + lượt xem của khoảng theo bảng 12 tháng (để so kỳ trước)
  var B = baseFor(function (b) { var d = String(b.d).slice(0, 10); return d >= f && d <= t; }); return { n: B.length, r: B.reduce(function (s, b) { return s + b.v; }, 0) }; }
function calDraw() {
  var R = calRange(), today = dayStr(new Date()), L = calPostsRange(R.f, R.t), mob = isMob();
  var pages = Object.keys((D && D.pages) || {});
  var h = '<div class="calw"><div class="chead"><div class="ct1"><span class="cic">' + ic("cal", 20) + '</span><div><h2>Lịch bài đăng</h2><span class="sm">Ảnh từng bài theo ngày, đánh dấu bài hút và bài nổi bật</span></div>' +
    '<button class="ibtn cx" id="cal-x" aria-label="Đóng">' + ic("close", 18) + "</button></div>" +
    '<div class="ct2"><div class="cnav"><button class="ibtn" id="cal-p" aria-label="Trước">' + ic("left", 18) + '</button><b class="clb">' + esc(R.lb) + '</b><button class="ibtn" id="cal-n" aria-label="Sau">' + ic("right", 18) + "</button>" +
    '<button class="btn sm2" id="cal-t">' + (CAL.v === "m" ? "Tháng này" : "Tuần này") + "</button></div>" +
    '<div class="seg"><button data-cv2="m" class="' + (CAL.v === "m" ? "on" : "") + '">Tháng</button><button data-cv2="w" class="' + (CAL.v === "w" ? "on" : "") + '">Tuần</button></div>' +
    '<div class="seg">' + '<button data-cpg="all" class="' + (U.page === "all" ? "on" : "") + '">Cả 2 trang</button>' + pages.map(function (id) { return '<button data-cpg="' + id + '" class="' + (U.page === id ? "on" : "") + '">' + esc(pageName(id).replace("MANI ", "")) + "</button>"; }).join("") + "</div></div></div>";
  if (!L) {
    var ek = Object.keys(CAL.err).filter(function (k) { return CAL.err[k]; })[0];
    h += ek ? '<div class="card pad">' + esc(CAL.err[ek]) + '<br><br><button class="btn" id="cal-re">Thử lại</button></div>' : '<div class="cgrid skelg">' + new Array(14).join('<div class="skel"></div>') + "</div>";
    $("calv").innerHTML = h + "</div>"; calWire(); var re = $("cal-re"); if (re) re.onclick = function () { CAL.err = {}; calDraw(); }; return;
  }
  calMedia(L);
  var M = calMarks(L), byD = {};
  L.forEach(function (p) { var d = String(p.d).slice(0, 10); (byD[d] = byD[d] || []).push(p); });
  Object.keys(byD).forEach(function (d) { byD[d].sort(function (a, b) { return reach(b) - reach(a); }); });
  var dR = {}; Object.keys(byD).forEach(function (d) { dR[d] = byD[d].reduce(function (s, p) { return s + reach(p); }, 0); });
  var mx = Math.max.apply(null, Object.keys(dR).map(function (d) { return dR[d]; }).concat([1]));
  var bestDay = Object.keys(dR).sort(function (a, b) { return dR[b] - dR[a]; })[0];
  // tóm tắt
  var tot = L.reduce(function (s, p) { return s + reach(p); }, 0), en = L.reduce(function (s, p) { return s + eng(p); }, 0), hot = L.filter(function (p) { return M[p.id].hot; }).length;
  var prvT = R.pt; if (today >= R.f && today <= R.t) { prvT = addD(R.pf, Math.round((pd(today) - pd(R.f)) / 864e5)); if (prvT > R.pt) prvT = R.pt; }   // kỳ đang chạy: so cùng số ngày đầu kỳ trước
  var cur = calStat(R.f, R.t), prv = calStat(R.pf, prvT), top1 = L.slice().sort(function (a, b) { return reach(b) - reach(a); })[0];
  var cmp = function (a, b) { if (!b) return ""; var x = Math.round((a - b) * 100 / b); return '<em class="' + (Math.abs(x) < 3 ? "mut" : x > 0 ? "up" : "down") + '">' + (Math.abs(x) < 3 ? "Tương đương" : (x > 0 ? "+" : "") + x + "%") + " so với " + (prvT < R.pt ? "cùng kỳ " : "") + (CAL.v === "m" ? "tháng" : "tuần") + " trước</em>"; };
  h += '<div class="csum"><div class="cs"><span>Bài đăng</span><b>' + L.length + "</b>" + cmp(L.length, prv.n) + '</div><div class="cs"><span>Lượt xem các bài</span><b>' + nk(tot) + "</b>" + cmp(tot, prv.r) + "</div>" +
    '<div class="cs"><span>Bài hút</span><b>' + hot + '<i class="chot in">' + STAR_S + '</i></b><em class="mut">' + (L.length ? "thuộc nhóm 1/4 bài nhiều lượt xem nhất của trang" : "") + "</em></div>" +
    '<div class="cs"><span>Tỷ lệ tương tác</span><b>' + pct(en, tot) + '</b><em class="mut">' + nk(en) + " lượt tương tác</em></div>" +
    (top1 ? '<button class="cs ctop" data-cp="' + esc(top1.id) + '">' + (thumb(top1) ? '<img src="' + esc(thumb(top1)) + '" alt="">' : "") + "<div><span>Bài nổi bật nhất</span><b>" + nk(reach(top1)) + ' lượt xem</b><em class="mut">' + esc(ddmm(top1.d) + " · " + String(top1.m || "").replace(/\s+/g, " ").slice(0, 46)) + "</em></div></button>" : "") + "</div>";
  h += '<div class="cleg"><span><b class="crk r1">1</b>Top lượt xem</span><span><i class="chot in">' + STAR_S + "</i>Bài hút</span><span><i class=\"cad in\">QC</i>Có quảng cáo</span>" +
    ["sp", "ev", "kh"].map(function (g) { return '<span><i class="gdot" style="background:' + GC[g] + '"></i>' + GN[g] + "</span>"; }).join("") + (bestDay ? '<span class="cbd">Ngày hiệu quả nhất: <b>' + esc(WD[pd(bestDay).getDay()] + " " + ddmm(bestDay)) + "</b> · " + nk(dR[bestDay]) + " lượt xem</span>" : "") + "</div>";
  if (!CAL.sel || CAL.sel < R.f || CAL.sel > R.t) CAL.sel = byD[today] && today >= R.f && today <= R.t ? today : bestDay || (today >= R.f && today <= R.t ? today : R.f);
  var body = "";
  if (CAL.v === "m") {
    var g0 = monOf(R.f), g1 = addD(monOf(R.t), 6), cells = "";
    for (var d = g0; d <= g1; d = addD(d, 1)) {
      var ps = byD[d] || [], inM = d >= R.f && d <= R.t, heat = dR[d] ? (0.04 + 0.12 * dR[d] / mx).toFixed(3) : 0;
      var tiles = !ps.length ? "" : mob ? calTile(ps[0], M) + (ps.length > 1 ? '<b class="cmore">+' + (ps.length - 1) + "</b>" : "")
        : '<div class="cmos n' + Math.min(ps.length, 4) + '">' + ps.slice(0, ps.length > 4 ? 3 : 4).map(function (p) { return calTile(p, M); }).join("") + (ps.length > 4 ? '<b class="cmore2">+' + (ps.length - 3) + "</b>" : "") + "</div>";
      cells += '<div class="cday' + (inM ? "" : " out") + (d === today ? " today" : "") + (d === CAL.sel ? " sel" : "") + (d === bestDay ? " best" : "") + (ps.length ? " has" : "") + '" data-cd="' + d + '"' + (heat ? ' style="--h:' + heat + '"' : "") + ">" +
        '<div class="cdh"><span class="cdn">' + (+d.slice(8)) + "</span>" + (ps.length && !mob ? '<span class="cdr">' + nk(dR[d]) + "</span>" : "") + "</div>" + tiles + "</div>";
    }
    body = '<div class="cgrid"><div class="cwh">' + WDS.map(function (w) { return "<span>" + w + "</span>"; }).join("") + "</div>" + cells + "</div>";
  } else {
    var cols = "";
    for (var i = 0; i < 7; i++) { var dd = addD(CAL.wk, i), pw = byD[dd] || [];
      cols += '<div class="cwk' + (dd === today ? " today" : "") + (dd === CAL.sel ? " sel" : "") + '" data-cd="' + dd + '"><div class="cwkh"><b>' + WD[pd(dd).getDay()] + "</b><span>" + ddmm(dd) + "</span>" + (pw.length ? '<em>' + pw.length + " bài · " + nk(dR[dd]) + " lượt xem</em>" : '<em class="mut">Không có bài</em>') + "</div>" +
        pw.map(function (p) { return calCard(p, M, true); }).join("") + "</div>"; }
    body = '<div class="cweek">' + cols + "</div>";
  }
  // bảng chi tiết ngày đang chọn
  var sp = byD[CAL.sel] || [];
  var side = '<aside class="cside" id="cside"><div class="csh"><b>' + esc(WD[pd(CAL.sel).getDay()] + ", " + dmy(CAL.sel)) + "</b>" + (sp.length ? "<span>" + sp.length + " bài · " + nk(dR[CAL.sel]) + " lượt xem" + (CAL.sel === bestDay ? " · ngày hiệu quả nhất" : "") + "</span>" : '<span class="mut">Không có bài đăng</span>') + "</div>" +
    (sp.length ? sp.map(function (p) { return calCard(p, M); }).join("") : '<div class="empty">Chọn một ngày có ảnh bài đăng để xem chi tiết.</div>') + "</aside>";
  h += CAL.v === "m" ? '<div class="cmain">' + body + side + "</div>" : body;
  $("calv").innerHTML = h + "</div>"; calWire();
}
function calCard(p, M, compact) {
  var im = thumb(p), N = calNotes(p, M), L = labOf(p), vd = postVerdict(p);
  return '<article class="ccard' + (compact ? " cpt" : "") + '"><button class="ccimg" data-cp="' + esc(p.id) + '">' + (im ? '<img loading="lazy" src="' + esc(im) + '" alt="">' : '<span class="ctx">' + esc(String(p.m || "").slice(0, 120)) + "</span>") +
    ((M[p.id] || {}).rk ? '<b class="crk r' + M[p.id].rk + '">' + M[p.id].rk + "</b>" : "") + ((M[p.id] || {}).hot ? '<i class="chot">' + STAR_S + "</i>" : "") + (fmt(p) === "video" ? '<i class="cvid">' + ic("play", 12) + "</i>" : "") + "</button>" +
    '<div class="ccb"><div class="ccm"><span class="pg ' + pageCls(p.pg) + '">' + esc(pageName(p.pg).replace("MANI ", "")) + "</span><span>" + esc(String(p.d).slice(11, 16)) + '</span><span class="tg ' + grp(p) + '">' + esc(GN[grp(p)]) + "</span>" + vchips(p, compact) + "</div>" +
    '<p class="cct">' + esc(String(p.m || "(Bài không có chữ)").replace(/\s+/g, " ").slice(0, compact ? 110 : 220)) + "</p>" +
    (N.length ? '<ul class="cnote">' + N.slice(0, compact ? 2 : 4).map(function (n) { return '<li class="' + n[0] + '">' + esc(n[1]) + "</li>"; }).join("") + "</ul>" : "") +
    (!compact && L && L[3] ? '<p class="clab">' + esc(L[3]) + "</p>" : "") +
    '<div class="ccs"><span>' + ic("eye", 13) + "<b>" + nk(reach(p)) + "</b></span><span>" + ic("heart", 13) + "<b>" + nk(p.re) + "</b></span><span>" + ic("cmt", 13) + "<b>" + nk(p.co) + "</b></span><span>" + ic("share", 13) + "<b>" + nk(p.sh) + "</b></span></div>" +
    (compact ? "" : '<div class="cca"><button class="lk" data-cp="' + esc(p.id) + '">Xem chi tiết</button>' + (p.u ? '<a class="lk" href="' + esc(p.u) + '" target="_blank" rel="noopener">Mở trên Facebook</a>' : "") + "</div>") + "</div></article>";
}
function calWire() {
  var W = $("calv");
  $("cal-x").onclick = function () { closeCal(); };
  $("cal-p").onclick = function () { calStep(-1); }; $("cal-n").onclick = function () { calStep(1); };
  $("cal-t").onclick = function () { CAL.ym = ymOf(dayStr(new Date())); CAL.wk = monOf(dayStr(new Date())); CAL.sel = ""; calDraw(); };
  W.querySelectorAll("[data-cv2]").forEach(function (b) { b.onclick = function () { var v = b.getAttribute("data-cv2"); if (v === CAL.v) return;
    if (v === "w") CAL.wk = monOf(CAL.sel && CAL.sel.slice(0, 7) === CAL.ym ? CAL.sel : CAL.ym === ymOf(dayStr(new Date())) ? dayStr(new Date()) : CAL.ym + "-01"); else CAL.ym = ymOf(addD(CAL.wk, 3));
    CAL.v = v; calDraw(); }; });
  W.querySelectorAll("[data-cpg]").forEach(function (b) { b.onclick = function () { U.page = b.getAttribute("data-cpg"); saveUI(); postBand.k = ""; engBand.k = ""; calDraw(); }; });
  W.querySelectorAll("[data-cp]").forEach(function (b) { b.onclick = function (e) { if (isMob() && b.closest(".cday")) return; e.stopPropagation(); openPost(b.getAttribute("data-cp")); }; });   // điện thoại: chạm ô ngày ⇒ danh sách bài của ngày
  W.querySelectorAll(".cday[data-cd]").forEach(function (c) { c.onclick = function () { CAL.sel = c.getAttribute("data-cd");
    if (!c.classList.contains("has")) return calDraw();
    if (isMob()) { calDraw(); var s = $("cside"); if (s) s.scrollIntoView({ behavior: "smooth", block: "start" }); }
    else { var t = $("calv").scrollTop; calDraw(); $("calv").scrollTop = t; } }; });
  // vuốt ngang trên điện thoại ⇒ tháng / tuần trước, sau
  var g = W.querySelector(".cgrid,.cweek"), x0 = null;
  if (g) { g.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    g.addEventListener("touchend", function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 70) calStep(dx < 0 ? 1 : -1); }, { passive: true }); }
}

/* mở đúng chỗ: m = cuộc trò chuyện · c = khách · p = bài · v = màn hình (link từ chuông thông báo Report Hub / CRM và email) */
function go(k, v) {
  if (k === "v") { if (v === "cal") return openCal(); if (v === "msg") U.mseg = "an"; setView(v); return; }
  if (k === "p") { var t0 = Date.now(); (function w() { if (D && (D.posts || []).some(function (x) { return x.id === v; })) return openPost(v); if (Date.now() - t0 < 15000) setTimeout(w, 400); else toast("Bài không nằm trong khoảng thời gian đang xem."); })(); return; }
  if (k === "m" || k === "c") { if (!(U.view === "msg" && U.mseg === "cu")) setView("cust"); var t1 = Date.now();
    (function w() { var L = (CU.d && CU.d.list) || [], c = L.filter(function (x) { return k === "c" ? x.cu === v : x.ids.indexOf(v) >= 0; })[0]; if (c) return openCust(c.cu); if (Date.now() - t1 < 20000) setTimeout(w, 400); else toast("Không tìm thấy khách này."); })(); }
}
function hashGo() { if (location.hash === "#lich") { try { history.replaceState(null, "", location.pathname + location.search); } catch (_) {} setTimeout(openCal, 300); return; } var m = /^#(m|p|v|c)=([\w.-]+)$/.exec(location.hash || ""); if (!m) return; try { history.replaceState(null, "", location.pathname + location.search); } catch (_) {} setTimeout(function () { go(m[1], m[2]); }, 300); }

function start() {
  var a = auth();
  if (!a) { $("main").innerHTML = '<div class="skel"></div>'; silentLogin().then(function (ok) { if (ok) start(); else { lg.step = hasPw(lastMail()) ? "pw" : "email"; gate(); } }); return; }
  chrome(true);
  $("me").innerHTML = '<span class="av dent">' + esc(String(a.user.pic).slice(0, 2).toUpperCase()) + "</span><span>" + esc(a.user.pic) + "</span>";
  $("me").onclick = account;
  var c = ls(LS_BOOT); if (c && c.d && !D) { D = c.d; norm(); if (D.ai) setAI(D.ai); }     // mở ngay bằng bản lưu trên máy
  instBtn();
  setView(U.view || "sum");
  load(false);
  setTimeout(liveCheck, 2500);
  setTimeout(renew, 4000);
  hashGo();
}
window.addEventListener("hashchange", hashGo);
document.querySelectorAll("[data-v]").forEach(function (b) { b.onclick = function () { setView(b.getAttribute("data-v")); }; });
document.querySelectorAll("#bnav [data-ic]").forEach(function (i) { i.outerHTML = ic(i.getAttribute("data-ic"), 20); });
$("reload").innerHTML = ic("ref", 18); $("reload").onclick = freshNow; $("reload").title = "Lấy bài mới từ Facebook ngay";
$("inst").innerHTML = ic("dl", 16) + "<span>Cài app</span>"; $("inst").onclick = install;
$("calb").innerHTML = ic("cal", 16) + "<span>Lịch bài đăng</span>"; $("calb").onclick = function () { openCal(); };
$("xls").innerHTML = ic("xls", 16) + "<span>Tải Excel</span>"; $("xls").onclick = function () { xlsx(); };
$("aib").onclick = openAI;
$("hlp").innerHTML = ic("info", 18); $("hlp").onclick = function () { openHelp(); };
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(function () {});
window.SP = { cal: openCal, state: U, data: function () { return D; }, open: openPost, prodOf: prodOf, live: liveCheck, ask: askGo, go: go, interest: interest, cust: function () { return CU.d; }, xlsx: xlsx, setAI: setAI, askPoll: askPoll, askReset: function () { localStorage.removeItem("sp_ask_v1"); ASK.list = []; } };
start();
})();
