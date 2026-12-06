/* MMH Social Pulse · v2.0 · 06/12/2026 (v1.0 05/12/2026)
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
function chrome(on) { ["bnav", "me", "reload", "xls", "hlp"].forEach(function (id) { if ($(id)) $(id).hidden = !on; }); $("tabs").style.visibility = on ? "" : "hidden"; }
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
if (U.view === "msg") U.view = "cust"; if (U.view === "perf") U.view = "sum";
U.pp = U.pp || ""; U.fm = U.fm || ""; U.subj = U.subj || ""; U.pq = "";
U.q = "";
function saveUI() { ls(LS_UI, { v13: 1, v20: 1, view: U.view, page: U.page, g: U.g, ad: U.ad, rk: U.rk, from: U.from, to: U.to, sort: U.sort, pp: U.pp, fm: U.fm, subj: U.subj }); }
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
    var had = !!D; D = d; if (d.from >= addD(dayStr(new Date()), -89)) ls(LS_BOOT, { at: Date.now(), d: d }); norm();
    if (had) paintKeep(); else render();                                   // v1.9: tải lại ngầm, giữ nguyên chỗ đang xem
    if (quiet) flash("Vừa có số liệu mới từ Facebook");
  }, function (e) { LOADING = false; spin(false); if (auth()) { toast("Không tải được dữ liệu: " + e.message); if (!D) $("main").innerHTML = '<div class="empty">Không tải được dữ liệu (' + esc(e.message) + ').<br><br><button class="btn" id="retry">Thử lại</button></div>'; var r = $("retry"); if (r) r.onclick = function () { load(true); }; } });
}
function spin(on) { var s = $("sync"); s.hidden = false; s.textContent = on ? "Đang cập nhật…" : syncLabel(); s.classList.toggle("busy", !!on);
  s.title = D && D.sync ? "Lấy số liệu Facebook gần nhất: " + (D.sync.quick || D.sync.at) + ". Máy chủ lấy bài mới 15 phút / lần (6h - 22h), số liệu trang mỗi giờ. Meta cập nhật số người xem chậm 15 phút đến vài giờ." : ""; }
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
  var p = (D.posts || []).filter(function (x) { return x.id === id; })[0]; if (!p) return;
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
    (labOf(p) && labOf(p)[3] ? '<div class="labs">' + ic("info", 13) + "<span>" + esc(labOf(p)[3]) + "</span>" + (prods(p).length ? "<em>" + esc(prods(p).map(function (c) { return PNAME[c]; }).join(", ")) + "</em>" : "") + "</div>" : "") +
    (p.m ? '<div class="msg">' + esc(p.m) + "</div>" : "") +
    '<div class="vgrid">' + vg(nk(r), "Người xem") + vg(n0(p.im), "Lượt xem") + vg(n0(p.re), "Cảm xúc") + vg(n0(p.co), "Bình luận") + vg(n0(p.sh), "Chia sẻ") + vg(n0(p.cl), "Nhấp") +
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
function delta(a, b, lb) { if (!b) return ""; var d = (a - b) * 100 / b; return '<em class="' + (d >= 0 ? "up" : "down") + '">' + (d >= 0 ? "+" : "") + Math.round(d) + "% " + (lb || "so với kỳ trước") + "</em>"; }
function miniImg(p) { var s = p.md && (p.md.p || (p.md.im || [])[0]); return s ? '<img loading="lazy" src="' + esc(s) + '" alt="">' : '<div class="ph0"></div>'; }
/* gom số liệu ngày ⇒ tuần / tháng khi khoảng dài (dễ nhìn) */
function bucket(days, rg) {
  var unit = rg.n > 400 ? "tháng" : rg.n > 120 ? "tuần" : "ngày", v = {};
  Object.keys(days).forEach(function (d) {
    var k = d; if (unit === "tháng") k = d.slice(0, 7); else if (unit === "tuần") { var x = pd(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); k = dayStr(x); }
    var o = v[k] || (v[k] = days[d].map(function () { return 0; })); days[d].forEach(function (n, i) { o[i] += n; });
  });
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
  var h = '<div class="vhead"><div><h2>Quảng cáo</h2><p class="lead">Chi phí và kết quả các chiến dịch quảng cáo trên Facebook trong khoảng thời gian đã chọn. <button class="lk" data-help="ads">Cách đọc chỉ số quảng cáo</button></p></div></div><div class="fbar">' + rangeBtn() + '</div>' +
    '<div class="kpis k3">' + tile("Chi phí", money(sp), chg(sp, sumCol(prv, 4), true), "Tổng tiền đã chi cho quảng cáo") + tile("Kết quả", nk(res), chg(res, sumCol(prv, 10)), "Tin nhắn, lượt nhấp hoặc khách để lại thông tin, theo mục tiêu chiến dịch") +
    tile("Chi phí cho 1 kết quả", res ? money(sp / res) : "·", "", "Càng thấp càng tốt") + tile("Lượt tiếp cận", nk(reachS), "", "Cộng từng ngày; 1 người thấy quảng cáo 2 ngày được tính 2 lần") +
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

/* ═════════ v1.4 · MỨC THƯỜNG CỦA CHÍNH TRANG (dữ liệu 365 ngày) ⇒ Cao / Khá / Trung bình / Thấp ═════════ */
function baseRows() {
  if (D._base) return D._base;
  var B = (D.base || []).map(function (r) { var L = D.lab && D.lab[r[0]]; return { id: r[0], pg: r[1], d: r[2], t: r[3], v: num(r[4]), re: num(r[5]), co: num(r[6]), sh: num(r[7]), cl: num(r[8]), g: L && GN[L[0]] ? L[0] : r[10], sp: num(r[11]), are: num(r[12]), an: num(r[13]), m: r[14] }; });
  if (!B.length) B = (D.posts || []).map(function (p) { return { id: p.id, pg: p.pg, d: p.d, t: fmt(p), v: reach(p), re: num(p.re), co: num(p.co), sh: num(p.sh), cl: num(p.cl), g: p.g, sp: p.ad ? num(p.ad.sp) : 0, are: p.ad ? num(p.ad.re) : 0, an: p.ad ? num(p.ad.n) : 0, m: p.m }; });
  return (D._base = B);
}
function pctl(a, q) { if (!a.length) return 0; var b = a.slice().sort(function (x, y) { return x - y; }), i = (b.length - 1) * q, lo = Math.floor(i); return b[lo] + (b[Math.min(lo + 1, b.length - 1)] - b[lo]) * (i - lo); }
function band(arr) { return arr.length >= 6 ? { p25: pctl(arr, .25), p50: pctl(arr, .5), p75: pctl(arr, .75), n: arr.length } : null; }
/* inv = số càng thấp càng tốt (chi phí) */
function verdict(v, bd, inv) {
  if (!bd || v == null || !isFinite(v)) return { k: "na", t: "Chưa đủ dữ liệu so" };
  var hi = inv ? v <= bd.p25 : v >= bd.p75, mid = inv ? v <= bd.p50 : v >= bd.p50, lo = inv ? v > bd.p75 : v < bd.p25;
  return hi ? { k: "up", t: inv ? "Tốt (rẻ)" : "Cao" } : mid ? { k: "ok", t: "Khá" } : lo ? { k: "lo", t: inv ? "Đắt" : "Thấp" } : { k: "mid", t: "Trung bình" };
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
  if (PP.length) { var d = rcP ? (rc - rcP) / rcP : 0; L.push((d >= 0 ? "Tổng người xem bài tăng " : "Tổng người xem bài giảm ") + Math.abs(Math.round(d * 100)) + "% so với kỳ trước (" + P.length + " bài, kỳ trước " + PP.length + " bài)."); }
  // nhóm
  var G = {}; P.forEach(function (p) { var g = grp(p), o = G[g] || (G[g] = { n: 0, r: 0, e: 0 }); o.n++; o.r += reach(p); o.e += eng(p); });
  var gs = Object.keys(G).filter(function (g) { return G[g].n >= 2; });
  if (gs.length >= 2) { gs.sort(function (a, b) { return G[b].r / G[b].n - G[a].r / G[a].n; }); var a = G[gs[0]], b = G[gs[gs.length - 1]];
    L.push("Bài " + GN[gs[0]] + " có người xem TB " + nk(a.r / a.n) + " / bài, gấp " + (a.r / a.n / Math.max(1, b.r / b.n)).toFixed(1).replace(".", ",") + " lần nhóm " + GN[gs[gs.length - 1]] + " (" + a.n + " và " + b.n + " bài)."); }
  // định dạng
  var F = {}; P.forEach(function (p) { var t = fmt(p), o = F[t] || (F[t] = { n: 0, r: 0, e: 0 }); o.n++; o.r += reach(p); o.e += eng(p); });
  var fs = Object.keys(F).filter(function (t) { return F[t].n >= 2; }).sort(function (a, b) { return F[b].r / F[b].n - F[a].r / F[a].n; });
  if (fs.length >= 2) L.push("Định dạng " + (FM[fs[0]] || fs[0]) + " lan toả tốt nhất: " + nk(F[fs[0]].r / F[fs[0]].n) + " người xem / bài, " + (FM[fs[fs.length - 1]] || fs[fs.length - 1]) + " thấp nhất: " + nk(F[fs[fs.length - 1]].r / F[fs[fs.length - 1]].n) + ".");
  // bài nổi bật so với mức thường
  var bd = band(baseFor(function (b) { return b.v > 0; }).map(function (b) { return b.v; }));
  if (bd) { var hi = P.filter(function (p) { return reach(p) >= bd.p75; }).length; L.push(hi + " / " + P.length + " bài thuộc nhóm 25% nhiều người xem nhất của trang trong 12 tháng (từ " + nk(bd.p75) + " người xem trở lên)."); }
  // sản phẩm
  var PRC = {}; P.forEach(function (p) { prods(p).forEach(function (c) { var o = PRC[c] || (PRC[c] = { n: 0, r: 0 }); o.n++; o.r += reach(p); }); });
  var pk = Object.keys(PRC).sort(function (a, b) { return PRC[b].n - PRC[a].n; });
  if (pk.length) L.push("Sản phẩm được nhắc nhiều nhất: " + pk.slice(0, 3).map(function (c) { return PNAME[c] + " (" + PRC[c].n + " bài)"; }).join(", ") + ".");
  // ngày đăng
  var W = {}; P.forEach(function (p) { var d = pd(p.d).getDay(), o = W[d] || (W[d] = { n: 0, r: 0 }); o.n++; o.r += reach(p); });
  var ws = Object.keys(W).filter(function (d) { return W[d].n >= 2; }).sort(function (a, b) { return W[b].r / W[b].n - W[a].r / W[a].n; });
  if (ws.length >= 2) L.push("Bài đăng " + WD[ws[0]] + " có người xem TB cao nhất (" + nk(W[ws[0]].r / W[ws[0]].n) + ", " + W[ws[0]].n + " bài).");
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
  return '<div class="card pad sjt"><div class="chd"><h3>' + esc(title) + "</h3>" + (note ? '<span class="sm">' + esc(note) + "</span>" : "") + '</div><table class="tb sj"><tr><th>Nhóm</th><th class="n">Bài</th><th class="w">Người xem (bài điển hìnhị)</th><th class="w">Tỷ lệ tương tác</th></tr>' +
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
    T.push(["up", "Ưu tiên " + (FM[bf.k] || bf.k).toLowerCase() + ": mức điển hình " + nk(bf.med) + " người xem / bài" + (wf ? ", gấp " + xTimes(bf.med, wf.med) + " lần " + (FM[wf.k] || wf.k).toLowerCase() : "") + "."]); }
  else { var FA = dimRows(A, fmt), ba = bestRow(FA, 3); if (ba && !F.some(function (r) { return r.k === ba.k; })) T.push(["mid", "Nhóm này chưa có bài dạng " + (FM[ba.k] || ba.k).toLowerCase() + ", trong khi đây là định dạng lan toả tốt nhất của trang (mức điển hình " + nk(ba.med) + " người xem)."]); }
  if (s.indexOf("a:") < 0) {
    var G = dimRows(S, angOf), bg = bestRow(G); if (bg && bg.k !== "khac") T.push(["up", "Góc nội dung hiệu quả nhất: " + ANAME[bg.k].toLowerCase() + " (mức điển hình " + nk(bg.med) + " người xem, " + pctS(bg.er) + " tương tác)."]);
    var GA = dimRows(A, angOf), have = {}; G.forEach(function (r) { have[r.k] = r.n; });
    GA.filter(function (r) { return r.k !== "khac" && r.n >= 3 && r.med >= a.med * 1.15 && (have[r.k] || 0) <= 1; }).slice(0, 2).forEach(function (r) {
      T.push(["mid", "Thử góc " + ANAME[r.k].toLowerCase() + ": trên toàn trang mức điển hình " + nk(r.med) + " người xem (gấp " + xTimes(r.med, a.med) + " lần mức chung), nhóm này mới có " + (have[r.k] || 0) + " bài."]); });
  }
  var W = dimRows(S, function (p) { return WD[pd(p.d).getDay()]; }), bw = bestRow(W);
  var H = dimRows(S, slotOf), bh = bestRow(H);
  if (bw || bh) T.push(["up", "Thời điểm đăng tốt nhất của nhóm này: " + [bw ? bw.k.toLowerCase() + " (mức điển hình " + nk(bw.med) + ")" : "", bh ? "khung " + bh.k.toLowerCase() + " (mức điển hình " + nk(bh.med) + ")" : ""].filter(Boolean).join(", ") + "."]);
  var Ln = dimRows(S, lenOf), bl = bestRow(Ln); if (bl) T.push(["up", "Độ dài nội dung hợp nhất: " + bl.k.toLowerCase() + ", tỷ lệ tương tác " + pctS(bl.er) + "."]);
  var ad = S.filter(function (p) { return p.ad && num(p.ad.re); });
  if (ad.length) { var sp = ad.reduce(function (t, p) { return t + num(p.ad.sp); }, 0), re = ad.reduce(function (t, p) { return t + num(p.ad.re); }, 0), n = ad.reduce(function (t, p) { return t + num(p.ad.n); }, 0);
    T.push(["ok", "Đã chạy quảng cáo " + ad.length + " bài: " + money(sp) + ", " + money(re ? sp / re : 0) + " / người tiếp cận" + (re ? ", MIR " + pctS(n / re) : "") + "."]); }
  else if (S.length && x.med < a.med) { var bb = S.slice().sort(function (p, q) { return rate(q) - rate(p); })[0];
    T.push(["mid", "Nhóm này chưa chạy quảng cáo và người xem thấp hơn mức chung của trang (" + nk(x.med) + " so với " + nk(a.med) + "). Có thể chạy quảng cáo cho bài có tỷ lệ tương tác cao nhất (" + ddmm(bb.d) + ", " + pctS(rate(bb)) + ")."]); }
  if (Q && Q.L && Q.L.length) Q.asp.slice(0, 2).forEach(function (y) { if (ASP_IDEA[y[0]]) T.push(["up", "Khách nhắn hỏi về " + aspName(y[0]).toLowerCase() + " (" + y[1] + " cuộc trò chuyện): nên có " + ASP_IDEA[y[0]] + "."]); });
  var days = Math.round((pd(rg.to) - pd(rg.from)) / 864e5) + 1, last = S.length ? S.slice().sort(function (p, q) { return p.d < q.d ? 1 : -1; })[0].d : "";
  if (S.length && days >= 45) T.push(["ok", "Tần suất: " + String(Math.round(S.length * 300 / days) / 10).replace(".", ",") + " bài / tháng. Bài gần nhất " + ddmm(last) + "."]);
  if (last && (Date.now() - pd(last)) / 864e5 > 30) T.push(["lo", "Đã " + Math.round((Date.now() - pd(last)) / 864e5) + " ngày chưa có bài mới về nhóm này."]);
  return T;
}
function subjData(S, A, s, Q, rg) {
  var nm = function (o, f) { return o.map(function (r) { return { nhom: f(r.k), bai: r.n, nguoi_xem_bai_dien_hinh: Math.round(r.med), ty_le_tuong_tac_pct: r1(r.er * 100) }; }); };
  var lite = function (p) { return { ngay: ddmm(p.d), thu: WD[pd(p.d).getDay()], gio: pd(p.d).getHours(), dinh_dang: FM[fmt(p)] || fmt(p), goc: angOf(p).map(function (k) { return ANAME[k]; }), san_pham: prods(p).map(function (c) { return PNAME[c]; }),
    noi_dung: String(p.m || "").replace(/\s+/g, " ").slice(0, 160), nguoi_xem: reach(p), ty_le_tuong_tac_pct: reach(p) ? r1(eng(p) * 100 / reach(p)) : 0, quang_cao_chi_phi: p.ad ? num(p.ad.sp) : 0 }; };
  var x = statOf(S), a = statOf(A), byR = S.slice().sort(function (p, q) { return reach(q) - reach(p); });
  var o = { nhom_phan_tich: subjName(s), so_bai: S.length, nguoi_xem_bai_dien_hinh: Math.round(x.med), ty_le_tuong_tac_pct: r1(x.er * 100),
    toan_trang: { so_bai: A.length, nguoi_xem_bai_dien_hinh: Math.round(a.med), ty_le_tuong_tac_pct: r1(a.er * 100) },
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
    st.busy = false; if (r && r.ok) st.d = r; else st.err = (r && r.error) || "Chưa viết được gợi ý."; if (U.view === "prod" && SUBJ === s) { var y = window.scrollY; renderProd(); window.scrollTo(0, y); }
  }, function (e) { st.busy = false; st.err = e.message; if (U.view === "prod" && SUBJ === s) renderProd(); });
}
function subjAICard(s, rg) {
  var st = SDG[s + "|" + rg.from + "|" + rg.to + "|" + U.page];
  var head = '<div class="chd"><h3>Claude gợi ý ý tưởng bài</h3>' + (st && st.d ? '<button class="lk" id="sj-re">' + ic("ref", 13) + " Viết lại</button>" : "") + "</div>";
  if (!st || (!st.d && !st.busy && !st.err)) return '<div class="card pad ins dg">' + head + '<p class="sm">Claude đọc bảng số của nhóm này (định dạng, góc nội dung, thời điểm, khách hỏi gì), đánh giá và đề xuất 3 đến 4 ý tưởng bài cụ thể.</p><button class="btn" id="sj-ai">Viết gợi ý</button></div>';
  if (!st.d) return '<div class="card pad ins dg">' + head + (st.err ? '<p class="sm">' + esc(st.err) + '</p><button class="btn" id="sj-ai">Thử lại</button>' : '<p class="dgw"><i class="ld"></i>Claude đang đọc số liệu nhóm này…</p>') + "</div>";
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

/* ═════════ gần thời gian thực: hỏi thế hệ dữ liệu mỗi phút, có bài mới ⇒ tải lại; nút "Lấy bài mới ngay" ═════════ */
var LIVE = { t: 0 };
function liveCheck() {
  if (!D || !auth() || document.hidden) return;
  api("spGen", {}).then(function (g) {
    if (!g || !g.ok) return;
    if (g.al) { AL.list = g.al; paintAlerts(); }
    if (g.gen && D && g.gen !== D.gen && !LOADING) { ADS.key = ""; MSG.key = ""; load(false, true); }   // v1.9: máy chủ chỉ đổi gen khi số liệu thật sự đổi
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
function chartCard(title, B, i, unit, isMoney) {
  var vals = B.keys.map(function (k) { return B.v[k][i]; }), tot = vals.reduce(function (a, b) { return a + b; }, 0);
  return '<div class="card pad"><div class="chd"><h3>' + esc(title) + '</h3><b>' + (isMoney ? money(tot) : nk(tot)) + "</b></div>" + barChart(B.keys, vals, B.fmt, unit, isMoney) + "</div>";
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
      (hh > 0 ? '<path d="M' + x + " " + (H - pb) + "V" + (yy + Math.min(3, hh)) + "q0 -" + Math.min(3, hh) + " " + Math.min(3, bw / 2) + " -" + Math.min(3, hh) + "H" + (x + bw - Math.min(3, bw / 2)) + "q" + Math.min(3, bw / 2) + " 0 " + Math.min(3, bw / 2) + " " + Math.min(3, hh) + "V" + (H - pb) + 'Z" fill="' + (color || "#5A84A6") + '"/>' : "") + "</g>"; }).join("");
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
function kpiTile(lb, val, cur, prev, help, inverse) {
  var d = "";
  if (prev) { var x = (cur - prev) * 100 / prev, good = inverse ? x <= 0 : x >= 0; d = '<em class="' + (good ? "up" : "down") + '">' + (x >= 0 ? "+" : "") + Math.round(x) + "% so với kỳ trước</em>"; }
  else if (prev === 0 && cur) d = '<em class="mut">Kỳ trước chưa có</em>';
  return '<div class="kpi" data-tip="' + esc(help) + '"><span>' + esc(lb) + "</span><b>" + val + "</b>" + d + "</div>";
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
      '<td class="n w"><div class="cbar"><i style="width:' + (c.sp / spMax * 100) + '%"></i></div><b>' + money(c.sp) + '</b></td><td class="n">' + (c.n ? n0(c.n) : "·") + '</td><td class="n"><b>' + (c.n ? money(c.sp / c.n) : "·") + '</b></td><td class="n">' + (c.re && c.n ? pctS(c.n / c.re) + (mb ? " " + vchip(verdict(c.n / c.re, mb)) : "") : "·") + '</td><td class="n">' + nk(c.cl) + '</td><td class="n">' + (c.cl ? money(c.sp / c.cl) : "·") + '</td><td class="n">' + pct(c.cl, c.im) + "</td><td>" + ddmm(c.first) + " - " + ddmm(c.last) + "</td></tr>"; }).join("") + "</table></div>";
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
    api("spMsgs", { from: rg.from, to: rg.to }).then(function (r) { MSG.busy = false; if (r && r.ok) { MSG.key = k; MSG.d = r; } else MSG.err = (r && r.error) || "Chưa đọc được tin nhắn."; if (U.view === "cust" || U.view === "sum") paintKeep(); else if (U.view === "prod" && SUBJ) { var y = window.scrollY; renderProd(); window.scrollTo(0, y); } },
      function (e) { MSG.busy = false; MSG.err = e.message; if (U.view === "cust") paintKeep(); }); }
  return MSG.d && MSG.d.from === rg.from && MSG.d.to === rg.to ? MSG.d : null;
}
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
  var agg = function (L, kf) { var o = {}; L.forEach(function (p) { [].concat(kf(p)).forEach(function (k) { var x = o[k] || (o[k] = { bai: 0, nguoi_xem: 0, tuong_tac: 0 }); x.bai++; x.nguoi_xem += reach(p); x.tuong_tac += eng(p); }); });
    Object.keys(o).forEach(function (k) { var x = o[k]; x.nguoi_xem_tb = Math.round(x.nguoi_xem / x.bai); x.ty_le_tuong_tac_pct = x.nguoi_xem ? r1(x.tuong_tac * 100 / x.nguoi_xem) : null; }); return o; };
  var postLite = function (p) { return { ngay: ddmm(p.d), trang: pageName(p.pg).replace("MANI ", ""), dinh_dang: FM[fmt(p)] || fmt(p), nhom: GN[grp(p)], san_pham: prods(p).map(function (c) { return PNAME[c]; }),
    noi_dung: String(p.m || "").replace(/\s+/g, " ").slice(0, 110), nguoi_xem: reach(p), tuong_tac: eng(p), ty_le_tuong_tac_pct: reach(p) ? r1(eng(p) * 100 / reach(p)) : 0,
    binh_luan: num(p.co), chia_se: num(p.sh), quang_cao_chi_phi: p.ad ? num(p.ad.sp) : 0 }; };
  var byR = P.slice().sort(function (a, b) { return reach(b) - reach(a); });
  var o = {
    so_lieu_chinh: { bai_dang: [P.length, PP.length], nguoi_xem_bai: [sum(P, reach), sum(PP, reach)], tuong_tac: [sum(P, eng), sum(PP, eng)],
      nguoi_xem_trang: [sumCol(R, 6), sumCol(RP, 6)], theo_doi_moi: [sumCol(R, 3), sumCol(RP, 3)],
      chi_phi_quang_cao: [sumCol(A, 4), sumCol(AP, 4)], ket_qua_quang_cao: [sumCol(A, 10), sumCol(AP, 10)], nhap_quang_cao: [sumCol(A, 9), sumCol(AP, 9)],
      ghi_chu: "Mỗi ô = [kỳ này, kỳ trước]. Kỳ trước: " + rg.pf + " đến " + rg.pt },
    muc_thuong_12_thang: { nguoi_xem_bai_dien_hinh: Math.round(median(bv.map(function (b) { return b.v; }))), ty_le_tuong_tac_dien_hinh_pct: r1(median(bv.map(bER)) * 100), so_bai_12_thang: bv.length },
    theo_nhom: agg(P, function (p) { return GN[grp(p)]; }), theo_dinh_dang: agg(P, function (p) { return FM[fmt(p)] || fmt(p); }),
    theo_san_pham: agg(P.filter(function (p) { return prods(p).length; }), function (p) { return prods(p).map(function (c) { return PNAME[c]; }); }),
    bai_nhieu_nguoi_xem_nhat: byR.slice(0, 6).map(postLite), bai_it_nguoi_xem_nhat: byR.length > 8 ? byR.slice(-3).map(postLite) : []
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
  if (DG.busy) return null;
  if (DG.key !== k) { DG.key = k; DG.d = null; DG.err = ""; DG.t0 = Date.now(); }
  var adOk = !!adSum(rg, rerender), msOk = !!msgLoad(rg) || !!MSG.err;
  if (!force && (!adOk || !msOk) && Date.now() - DG.t0 < 9000) { clearTimeout(DG.tm); DG.tm = setTimeout(rerender, 1500); return null; }   // chờ số quảng cáo + tin nhắn (≤ 9 giây)
  DG.busy = true; DG.err = ""; if (force) DG.d = null;
  apiPost("spDigest", { from: rg.from, to: rg.to, page: U.page, label: rg.label, data: JSON.stringify(digestData(rg)), force: force ? 1 : "" }).then(function (r) {
    DG.busy = false; if (DG.key !== k) return;
    if (r && r.ok) { DG.d = r; if (r.note) toast(r.note); } else DG.err = (r && r.error) || "Chưa viết được bản tin."; rerender();
  }, function (e) { DG.busy = false; DG.err = e.message; rerender(); });
  return null;
}
function rerender() { if (U.view === "sum" || U.view === "cust") { if (!$("shade").hidden) return; var y = window.scrollY; render(); window.scrollTo(0, y); } }
var KIND = { tot: ["up", "Tốt"], xau: ["lo", "Chưa tốt"], chu_y: ["mid", "Cần lưu ý"] };
var AREA = { bai: "Bài đăng", quang_cao: "Quảng cáo", tin_nhan: "Tin nhắn", trang: "Trang" };
function digestCard(rg, onlyArea, fallback) {
  var d = digestGet(rg);
  var head = '<div class="chd"><h3>' + (onlyArea ? "Bản tin tin nhắn" : "Bản tin phân tích") + " · " + esc(rg.label) + "</h3>" +
    (d ? '<button class="lk" id="dg-re">' + ic("ref", 13) + " Viết lại</button>" : "") + "</div>";
  if (!d) {
    var body = DG.err ? '<p class="sm">' + esc(DG.err) + "</p>" : '<p class="dgw"><i class="ld"></i>Claude đang đọc số liệu và viết bản tin…</p>';
    return '<div class="card pad ins dg">' + head + body + (fallback && fallback.length ? '<ul>' + fallback.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : "") + "</div>";
  }
  var pts = d.points.filter(function (p) { return !onlyArea || p.area === onlyArea; });
  if (onlyArea && !pts.length) return "";
  return '<div class="card pad ins dg">' + head + (onlyArea ? "" : '<p class="dgh">' + esc(nv(d.headline)) + "</p>") +
    '<div class="dgp">' + pts.map(function (p) { var k = KIND[p.kind] || KIND.chu_y; return '<div class="pt v-' + k[0] + '"><div class="pt1">' + vchip({ k: k[0], t: k[1] }) + '<span class="ar">' + esc(AREA[p.area] || "") + "</span><b>" + esc(nv(p.title)) + "</b></div><p>" + esc(nv(p.text)) + "</p></div>"; }).join("") + "</div>" + (pts.length > 3 ? '<button class="lk kmore dgmore" data-dgmore>' + ic("down", 13) + " Xem thêm " + (pts.length - 3) + " nhận định</button>" : "") +
    (!onlyArea && d.actions.length ? '<div class="dga"><b>Nên làm</b><ol>' + d.actions.map(function (a) { return "<li>" + esc(nv(a)) + "</li>"; }).join("") + "</ol></div>" : "") +
    '<p class="sm">Claude viết lúc ' + esc(d.at.slice(11, 16) + " " + ddmm(d.at)) + ", chỉ dựa trên số liệu trong app. Kiểm tra lại số trước khi dùng trong báo cáo.</p></div>";
}
function wireDigest() { var b = $("dg-re"); if (b) b.onclick = function () { b.disabled = true; digestGet(RG(), true); rerender(); }; }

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
var ASK = { list: [], busy: false, q: "" };
var ASKQ = ["Bài nào hiệu quả nhất và vì sao?", "Vì sao người xem tăng hay giảm so với kỳ trước?", "Chiến dịch quảng cáo nào nên tăng ngân sách?", "Khách nhắn tin hỏi gì nhiều nhất?", "Tuần tới nên đăng bài gì?"];
function askCard(rg) {
  var h = '<div class="card pad ask" id="ask"><div class="chd"><h3>Hỏi Claude về số liệu này</h3><span class="sm">' + esc(rg.label) + " · " + (U.page === "all" ? "cả 2 trang" : esc(pageName(U.page))) + "</span></div>" +
    '<form class="askf" id="askf"><input id="askq" type="text" maxlength="300" autocomplete="off" placeholder="Ví dụ: Bài nào nhiều người xem nhất tháng này?" value="' + esc(ASK.q) + '"' + (ASK.busy ? " disabled" : "") + '><button class="btn pri" type="submit"' + (ASK.busy ? " disabled" : "") + ">Hỏi</button></form>";
  if (ASK.busy) h += '<p class="dgw"><i class="ld"></i>Claude đang đọc số liệu và trả lời…</p>';
  if (!ASK.list.length && !ASK.busy) h += '<div class="chips askc">' + ASKQ.map(function (q) { return '<button class="chip" type="button" data-ask="' + esc(q) + '">' + esc(q) + "</button>"; }).join("") + "</div>";
  h += ASK.list.slice(0, 3).map(function (x) {
    return '<div class="aska"><p class="askq">' + esc(x.q) + (x.lb ? ' <span class="sm">· ' + esc(x.lb) + "</span>" : "") + "</p>" +
      (x.err ? '<p class="sm">' + esc(x.err) + "</p>" : "<p>" + esc(nv(x.a.answer)) + "</p>" + (x.a.points && x.a.points.length ? "<ul>" + x.a.points.map(function (t) { return "<li>" + esc(nv(t)) + "</li>"; }).join("") + "</ul>" : "") +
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
    ASK.list.unshift(r && r.ok ? { q: q, a: r, lb: rg.label } : { q: q, err: (r && r.error) || "Chưa trả lời được, thử lại sau.", lb: rg.label });
    paintAsk();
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

/* ═════════ v2.0 · KHUNG: 5 mục Tổng quan · Bài đăng · Sản phẩm · Khách hàng · Quảng cáo ═════════ */
var VIEWS = { sum: "Tổng quan", feed: "Bài đăng", prod: "Sản phẩm", cust: "Khách hàng", ads: "Quảng cáo" };
function setView(v) {
  if (v === "msg") v = "cust"; if (v === "perf") v = "sum"; if (!VIEWS[v]) v = "sum";
  U.view = v; saveUI(); document.querySelectorAll("[data-v]").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-v") === v); }); render(); window.scrollTo(0, 0);
}
function render() {
  if (!D) { $("main").innerHTML = '<div class="skel"></div><div class="skel"></div>'; return; }
  if (!covered() && !LOADING) load(false);
  setTimeout(freshMedia, 50);
  if (U.view === "prod") return renderProd();
  if (U.view === "cust") return renderCust();
  if (U.view === "ads") return renderAds();
  if (U.view === "feed") return renderFeed();
  renderSum();
}
/* đầu mỗi màn: tiêu đề + 1 câu giải thích + trang + khoảng thời gian */
function head(title, lead, extra) {
  var pages = Object.keys(D.pages || {});
  return warnBox() + '<div class="vhead"><div><h2>' + esc(title) + '</h2><p class="lead">' + esc(lead) + '</p></div></div>' +
    '<div class="fbar"><div class="seg">' + segBtn("page", "all", "Cả 2 trang") + pages.map(function (id) { return segBtn("page", id, pageName(id).replace("MANI ", "")); }).join("") + "</div>" + rangeBtn() + (extra || "") + "</div>";
}
function segBtn(k, v, t) { return '<button data-k="' + k + '" data-val="' + v + '" class="' + (String(U[k]) === String(v) ? "on" : "") + '">' + esc(t) + "</button>"; }
function wireFilters() {
  document.querySelectorAll("#main [data-k]").forEach(function (b) { b.onclick = function () { U[b.getAttribute("data-k")] = b.getAttribute("data-val"); saveUI(); render(); }; });
  var rb = $("rbtn"); if (rb) rb.onclick = openRange;
}
function sec(title, note, inner, cls) { return '<section class="card pad ' + (cls || "") + '"><div class="chd"><h3>' + esc(title) + "</h3>" + (note ? '<span class="sm">' + note + "</span>" : "") + "</div>" + inner + "</section>"; }
/* so với kỳ trước, câu chữ dễ hiểu */
function chg(cur, prev, inverse) {
  if (prev == null) return "";
  if (!prev) return cur ? '<em class="mut">Kỳ trước chưa có số liệu</em>' : "";
  var x = (cur - prev) * 100 / prev, good = inverse ? x <= 0 : x >= 0, r = Math.abs(Math.round(x));
  return '<em class="' + (r < 3 ? "mut" : good ? "up" : "down") + '">' + (r < 3 ? "Tương đương kỳ trước" : (x >= 0 ? "Tăng " : "Giảm ") + r + "% so với kỳ trước") + "</em>";
}
function tile(lb, val, cmp, note, act) { return '<div class="kpi' + (act ? " kgo" : "") + '"' + (act ? ' data-go="' + act + '" role="button" tabindex="0"' : "") + "><span>" + esc(lb) + "</span><b>" + val + "</b>" + (cmp || "") + (note ? '<small>' + esc(note) + "</small>" : "") + "</div>"; }

/* đánh giá 1 bài so với các bài của chính trang trong 12 tháng (dễ hiểu, không dùng thuật ngữ thống kê) */
function postBand() { var k = U.page + "|" + (D.gen || ""); if (postBand.k !== k) { postBand.k = k; postBand.v = band(baseFor(function (b) { return b.v > 0; }).map(function (b) { return b.v; })); } return postBand.v; }
function postVerdict(p) {
  var bd = postBand(), r = reach(p);
  if (!bd || !r) return { k: "na", t: "Chưa đủ dữ liệu" };
  return r >= bd.p75 ? { k: "up", t: "Rất tốt" } : r >= bd.p50 ? { k: "ok", t: "Khá" } : r >= bd.p25 ? { k: "mid", t: "Trung bình" } : { k: "lo", t: "Thấp" };
}
function verdictTip(p) { var bd = postBand(); return bd ? "So với các bài của chính trang trong 12 tháng qua: bài điển hình có " + nk(bd.p50) + " người xem; nhóm 1/4 bài tốt nhất từ " + nk(bd.p75) + " người xem trở lên; nhóm 1/4 bài thấp nhất dưới " + nk(bd.p25) + "." : ""; }

/* 1 dòng bài đăng (danh sách gọn, bấm để xem chi tiết) */
function prow(p) {
  var vd = postVerdict(p), pr = prods(p);
  return '<button class="prow" data-open="' + esc(p.id) + '">' + miniImg(p) + '<div class="pr1"><div class="prm"><span class="dt">' + esc(ddmm(p.d) + "/" + String(pd(p.d).getFullYear()).slice(2)) + "</span>" +
    '<span class="pg ' + pageCls(p.pg) + '">' + esc(pageName(p.pg).replace("MANI ", "")) + '</span><span class="tg ' + grp(p) + '">' + esc(GN[grp(p)]) + "</span>" +
    (pr.length ? '<span class="tg pp">' + esc(pr.map(function (c) { return PNAME[c]; }).join(", ")) + "</span>" : "") + (p.ad ? '<span class="tg ad">Có quảng cáo</span>' : "") + "</div>" +
    '<div class="prt">' + esc(String(p.m || "(Bài không có chữ)").replace(/\s+/g, " ").slice(0, 170)) + "</div>" +
    '<div class="prs"><span><b>' + nk(reach(p)) + "</b> người xem</span><span><b>" + nk(eng(p)) + "</b> tương tác</span><span><b>" + n0(p.co) + "</b> bình luận</span>" +
    (p.ad ? "<span><b>" + money(p.ad.sp) + "</b> chi phí quảng cáo</span>" : "") + "</div></div>" +
    '<span class="vd ' + vd.k + '" data-tip="' + esc(verdictTip(p)) + '">' + esc(vd.t) + "</span></button>";
}

/* ═════════ TỔNG QUAN ═════════ */
function renderSum() {
  var rg = RG(), R = pageRows(), RP0 = prevPageRows(), RP = covers(RP0, rg.pf, rg.pt) ? RP0 : null;
  var P = postsIn({ allG: true, allAd: true, noQ: true }), PP = postsIn({ allG: true, allAd: true, noQ: true, r: { from: rg.pf, to: rg.pt } });
  var A = adsIn(rg), AP = adsIn({ from: rg.pf, to: rg.pt }), cu = custLoad(), M = msgLoad(rg);
  var C = cu ? custIn(rg) : null, CP = cu ? custIn({ from: rg.pf, to: rg.pt }) : null;
  var hi = C ? C.filter(function (c) { return interest(c).lv === "cao"; }).length : null;
  var h = head("Tổng quan", "Tình hình hai trang Facebook trong khoảng thời gian đã chọn, so với khoảng liền trước có cùng số ngày.");
  var T = [
    tile("Người tiếp cận trang", nk(sumCol(R, 6)), chg(sumCol(R, 6), RP && sumCol(RP, 6)), "Số lượt người thấy nội dung của trang, cộng từng ngày"),
    tile("Lượt tương tác", nk(sumCol(R, 7)), chg(sumCol(R, 7), RP && sumCol(RP, 7)), "Cảm xúc, bình luận, chia sẻ, nhấp vào bài"),
    tile("Người theo dõi mới", n0(sumCol(R, 3)), chg(sumCol(R, 3), RP && sumCol(RP, 3)), "Số người bấm theo dõi trang trong kỳ"),
    tile("Khách nhắn tin", C ? n0(C.length) : "…", C ? chg(C.length, CP.length) : "", "Số khách có nhắn tin trong kỳ", "cust"),
    tile("Bài đăng", n0(P.length), chg(P.length, PP.length), "Số bài đã đăng trong kỳ", "feed"),
    tile("Chi phí quảng cáo", money(sumCol(A, 4)), chg(sumCol(A, 4), sumCol(AP, 4), true), "Tổng chi phí các chiến dịch", "ads"),
    tile("Khách quan tâm cao", hi == null ? "…" : n0(hi), "", "Theo cách chấm điểm ở mục Khách hàng", "cust:cao"),
    tile("Khách chờ nhân viên trả lời", C ? n0(C.filter(waiting).length) : "…", "", "Tin cuối cùng là của khách", "cust:wait")
  ];
  h += '<div class="kpis k4">' + T.slice(0, 4).join("") + (isMob() ? "" : T.slice(4).join("")) + "</div>" + (isMob() ? '<div class="kpis k4 more">' + T.slice(4).join("") + "</div>" + moreKpi(4) : "");
  h += digestCard(rg, null, insights(P, PP, rg));
  // bài nổi bật + khách cần chăm sóc
  var top5 = P.slice().sort(function (a, b) { return reach(b) - reach(a); }).slice(0, 5);
  var cc = C ? C.slice().sort(function (a, b) { return (waiting(b) ? 1 : 0) - (waiting(a) ? 1 : 0) || interest(b).score - interest(a).score; }).filter(function (c) { return waiting(c) || interest(c).lv === "cao"; }).slice(0, 6) : null;
  h += '<div class="two">' + sec("Bài đăng nổi bật", "Xếp theo số người xem", top5.length ? '<div class="plist">' + top5.map(prow).join("") + '</div><button class="lk more2" data-go="feed">Xem tất cả bài đăng</button>' : '<div class="empty">Chưa có bài trong khoảng này.</div>') +
    sec("Khách hàng cần chăm sóc", "Đang chờ trả lời hoặc quan tâm cao", !cc ? '<p class="dgw"><i class="ld"></i>Đang tải danh sách khách hàng…</p>' : cc.length ? '<div class="clist">' + cc.map(crow).join("") + '</div><button class="lk more2" data-go="cust">Xem tất cả khách hàng</button>' : '<div class="empty">Không có khách cần chăm sóc gấp.</div>') + "</div>";
  // diễn biến theo ngày
  var days = {}; R.forEach(function (r) { var o = days[r[0]] || (days[r[0]] = [0, 0, 0]); o[0] += num(r[6]); o[1] += num(r[7]); o[2] += num(r[3]); });
  var B = bucket(days, rg);
  h += fold("trend", "Diễn biến theo " + B.unit, "Người tiếp cận, tương tác và người theo dõi mới", '<div class="three">' + chartCard("Người tiếp cận trang", B, 0, "người") + chartCard("Lượt tương tác", B, 1, "lượt") + chartCard("Người theo dõi mới", B, 2, "người") + "</div>");
  // hiệu quả theo chủ đề + hình thức
  h += fold("mix", "Hiệu quả theo chủ đề và hình thức bài", "So sánh số người xem bình quân mỗi bài", '<div class="two">' + mixTable("Theo chủ đề", P, function (p) { return GN[grp(p)]; }) + mixTable("Theo hình thức", P, function (p) { return FM[fmt(p)] || fmt(p); }) + "</div>");
  h += askCard(rg);
  $("main").innerHTML = h; wireFilters(); wirePosts(); wireDigest(); wireAsk(); wireGo(); wireCustRows();
}
function mixTable(title, P, kf) {
  var rows = dimRows(P, kf).sort(function (a, b) { return b.avg - a.avg; });
  if (!rows.length) return '<div class="card pad"><h3>' + esc(title) + '</h3><div class="empty">Chưa có bài.</div></div>';
  var mx = Math.max.apply(null, rows.map(function (r) { return r.avg; }).concat([1]));
  return '<div class="card pad"><h3>' + esc(title) + '</h3><table class="tb"><tr><th>Nhóm</th><th class="n">Số bài</th><th class="w">Người xem bình quân / bài</th><th class="n">Tỷ lệ tương tác</th></tr>' +
    rows.map(function (r) { return "<tr" + (r.n < 2 ? ' class="few"' : "") + "><td><b>" + esc(r.k) + '</b></td><td class="n">' + r.n + '</td><td class="w"><div class="cbar"><i style="width:' + (r.avg / mx * 100) + '%"></i></div><b>' + nk(r.avg) + '</b></td><td class="n">' + pctS(r.er) + "</td></tr>"; }).join("") +
    "</table>" + (rows.some(function (r) { return r.n < 2; }) ? '<p class="sm">Dòng mờ chỉ có 1 bài, chưa đủ để kết luận.</p>' : "") + "</div>";
}
function wireGo() {
  document.querySelectorAll("#main [data-go]").forEach(function (b) { b.onclick = function () { var g = b.getAttribute("data-go").split(":"); if (g[1]) CF.lv = g[1] === "wait" ? "" : g[1], CF.st = g[1] === "wait" ? "wait" : ""; setView(g[0]); }; });
}

/* ═════════ BÀI ĐĂNG (lịch sử, lọc, tra cứu) ═════════ */
var FEEDN = 60;
function feedList() {
  var L = postsIn({ allG: true, allAd: true }).filter(function (p) {
    if (U.g !== "all" && grp(p) !== U.g) return false;
    if (U.ad !== "all" && (U.ad === "yes") !== !!p.ad) return false;
    if (U.pp && prods(p).indexOf(U.pp) < 0) return false;
    if (U.fm && fmt(p) !== U.fm) return false;
    return true;
  });
  if (U.sort === "reach") L.sort(function (a, b) { return reach(b) - reach(a); });
  else if (U.sort === "eng") L.sort(function (a, b) { return eng(b) - eng(a); });
  else L.sort(function (a, b) { return String(b.d).localeCompare(String(a.d)); });
  return L;
}
function renderFeed(keep) {
  var L = feedList(), tot = L.reduce(function (s, p) { return s + reach(p); }, 0);
  var sum = '<p class="fsum"><b>' + n0(L.length) + "</b> bài · tổng <b>" + nk(tot) + "</b> lượt người xem · bình quân <b>" + nk(L.length ? tot / L.length : 0) + "</b> người xem / bài" +
    ' <button class="lk" data-help="post">Cách đánh giá bài</button></p>';
  var list = L.length ? L.slice(0, FEEDN).map(prow).join("") + (L.length > FEEDN ? '<button class="btn wide" id="fmore">Xem thêm ' + Math.min(60, L.length - FEEDN) + " bài</button>" : "") : '<div class="card empty">Không có bài nào khớp điều kiện tìm.</div>';
  if (keep && $("plist")) { $("fsumw").innerHTML = sum; $("plist").innerHTML = list; wirePosts(); wireFeedMore(); wireHelpLinks(); return; }
  var opt = function (v, t, cur) { return '<option value="' + esc(v) + '"' + (String(cur) === String(v) ? " selected" : "") + ">" + esc(t) + "</option>"; };
  var h = head("Bài đăng", "Toàn bộ bài đã đăng trong khoảng thời gian đã chọn. Có thể tìm theo nội dung, lọc theo chủ đề, sản phẩm, hình thức; bấm vào bài để xem chi tiết.") +
    '<div class="fbar f2"><div class="search">' + ic("search", 15) + '<input id="q" type="search" placeholder="Tìm trong nội dung bài" value="' + esc(U.q) + '"></div>' +
    '<select class="sel" id="f-g" aria-label="Chủ đề">' + opt("all", "Mọi chủ đề", U.g) + ["sp", "ev", "kh"].map(function (g) { return opt(g, GN[g], U.g); }).join("") + "</select>" +
    '<select class="sel" id="f-pp" aria-label="Sản phẩm">' + opt("", "Mọi sản phẩm", U.pp || "") + PRODS.map(function (x) { return opt(x[0], x[2], U.pp || ""); }).join("") + "</select>" +
    '<select class="sel" id="f-fm" aria-label="Hình thức">' + opt("", "Mọi hình thức", U.fm || "") + ["photo", "album", "video", "link", "text"].map(function (t) { return opt(t, FM[t], U.fm || ""); }).join("") + "</select>" +
    '<select class="sel" id="f-ad" aria-label="Quảng cáo">' + opt("all", "Có và không quảng cáo", U.ad) + opt("yes", "Chỉ bài có quảng cáo", U.ad) + opt("no", "Chỉ bài không quảng cáo", U.ad) + "</select>" +
    '<select class="sel" id="sort" aria-label="Sắp xếp">' + opt("new", "Mới nhất trước", U.sort) + opt("reach", "Nhiều người xem nhất", U.sort) + opt("eng", "Nhiều tương tác nhất", U.sort) + "</select></div>" +
    '<div id="fsumw">' + sum + '</div><div class="plist" id="plist">' + list + "</div>";
  $("main").innerHTML = h; wireFilters(); wirePosts(); wireFeedMore(); wireHelpLinks();
  var q = $("q"); q.oninput = function () { U.q = q.value; clearTimeout(q._t); q._t = setTimeout(function () { FEEDN = 60; renderFeed(true); }, 250); };
  [["f-g", "g"], ["f-pp", "pp"], ["f-fm", "fm"], ["f-ad", "ad"], ["sort", "sort"]].forEach(function (x) { $(x[0]).onchange = function () { U[x[1]] = $(x[0]).value; saveUI(); FEEDN = 60; renderFeed(true); }; });
}
function wireFeedMore() { var b = $("fmore"); if (b) b.onclick = function () { FEEDN += 60; renderFeed(true); }; }

/* ═════════ SẢN PHẨM (tra cứu theo nhóm sản phẩm MMH) ═════════ */
function renderProd() {
  if (U.subj) return renderProdOne(U.subj);
  var rg = RG(), P = postsIn({ allG: true, allAd: true, noQ: true }), C = custLoad() ? custIn(rg, true) : null;
  var h = head("Sản phẩm", "Bài đăng và khách hàng theo từng nhóm sản phẩm MMH. Bấm vào một nhóm để xem bài đã đăng, hiệu quả, khách hàng quan tâm và gợi ý nội dung.",
    '<div class="search">' + ic("search", 15) + '<input id="pq" type="search" placeholder="Tìm sản phẩm" value="' + esc(U.pq || "") + '"></div>');
  var a = statOf(P), q = nkey(U.pq || "");
  ["nk", "mk", "ng"].forEach(function (sp) {
    var G = PRODS.filter(function (x) { return x[1] === sp && (!q || nkey(x[2]).indexOf(q) >= 0); });
    if (!G.length) return;
    h += '<h3 class="sec">' + SPEC[sp] + '</h3><div class="pgrid">' + G.map(function (x) {
      var S = P.filter(function (p) { return prods(p).indexOf(x[0]) >= 0; }), s = statOf(S);
      var cs = C ? C.filter(function (c) { return c.ai && c.ai.p.indexOf(x[0]) >= 0; }) : null, chi = cs ? cs.filter(function (c) { return interest(c).lv === "cao"; }).length : 0;
      return '<button class="pcard" data-subj="' + x[0] + '"><b>' + esc(x[2]) + '</b><div class="pcs"><span><em>' + S.length + "</em> bài</span><span><em>" + (S.length ? nk(s.avg) : "·") + "</em> người xem / bài</span>" +
        "<span><em>" + (cs ? cs.length : "…") + "</em> khách nhắn hỏi" + (chi ? ' · <i class="vd up">' + chi + " quan tâm cao</i>" : "") + "</span></div>" +
        (S.length && a.avg ? '<div class="cmpb"><i style="width:' + Math.min(100, s.avg / a.avg * 50) + '%"></i></div><span class="sm">' + (s.avg >= a.avg ? "Cao hơn" : "Thấp hơn") + " mức bình quân của trang (" + nk(a.avg) + ")</span>" : '<span class="sm">Chưa có bài trong khoảng này</span>') + "</button>";
    }).join("") + "</div>";
  });
  $("main").innerHTML = h; wireFilters();
  var pq = $("pq"); pq.oninput = function () { U.pq = pq.value; clearTimeout(pq._t); pq._t = setTimeout(function () { var y = window.scrollY; renderProd(); window.scrollTo(0, y); var e = $("pq"); e.focus(); e.setSelectionRange(e.value.length, e.value.length); }, 300); };
  document.querySelectorAll("[data-subj]").forEach(function (b) { b.onclick = function () { U.subj = b.getAttribute("data-subj"); saveUI(); render(); window.scrollTo(0, 0); }; });
}
function renderProdOne(code) {
  var rg = RG(), A = postsIn({ allG: true, allAd: true, noQ: true }), S = A.filter(function (p) { return prods(p).indexOf(code) >= 0; });
  SUBJ = code;
  var x = statOf(S), a = statOf(A), Q = subjMsgs(code, rg), C = custLoad() ? custIn(rg, true).filter(function (c) { return c.ai && c.ai.p.indexOf(code) >= 0; }) : null;
  if (C) C.sort(function (p, q) { return interest(q).score - interest(p).score || (p.b < q.b ? 1 : -1); });
  var lv = { cao: 0, vua: 0, thap: 0 }; (C || []).forEach(function (c) { lv[interest(c).lv]++; });
  var h = '<button class="back" id="pback">' + ic("left", 16) + " Tất cả sản phẩm</button>" + head(PNAME[code] || code, "Mọi bài đăng nhắc tới nhóm sản phẩm này và khách hàng đã nhắn tin hỏi về nhóm này trong khoảng thời gian đã chọn.",
    '<button class="btn" id="pall">Xem toàn bộ lịch sử</button>');
  h += '<div class="kpis k4">' + tile("Số bài", n0(S.length), "", A.length ? "Chiếm " + pct(S.length, A.length) + " số bài của trang" : "") +
    tile("Người xem bình quân / bài", S.length ? nk(x.avg) : "·", S.length && a.avg ? '<em class="' + (x.avg >= a.avg ? "up" : "down") + '">' + (x.avg >= a.avg ? "Cao hơn" : "Thấp hơn") + " mức chung của trang (" + nk(a.avg) + ")</em>" : "", "") +
    tile("Tỷ lệ tương tác", S.length ? pctS(x.er) : "·", S.length ? '<em class="' + (x.er >= a.er ? "up" : "down") + '">Mức chung của trang ' + pctS(a.er) + "</em>" : "", "Tương tác chia cho người xem") +
    tile("Khách nhắn hỏi", C ? n0(C.length) : "…", C ? '<em class="mut">Quan tâm cao ' + lv.cao + " · trung bình " + lv.vua + " · thấp " + lv.thap + "</em>" : "", "Khách có nhắc tới nhóm sản phẩm này") + "</div>";
  var tips = subjTips(S, A, code, Q && Q.L ? Q : null, rg);
  if (tips.length) h += sec("Đánh giá nhanh từ số liệu", "", '<ul class="tips">' + tips.map(function (t) { return '<li class="' + t[0] + '">' + esc(t[1]) + "</li>"; }).join("") + "</ul>");
  h += subjAICard(code, rg);
  h += sec("Khách hàng quan tâm nhóm sản phẩm này", C ? C.length + " khách, xếp theo mức độ quan tâm" : "", !C ? '<p class="dgw"><i class="ld"></i>Đang tải…</p>' : C.length ? '<div class="clist">' + C.slice(0, 30).map(crow).join("") + "</div>" : '<div class="empty">Chưa có khách nhắn hỏi về nhóm này trong khoảng thời gian đã chọn.</div>');
  h += sec("Bài đăng về nhóm sản phẩm này", S.length + " bài, mới nhất trước", S.length ? '<div class="plist">' + S.slice().sort(function (p, q) { return String(q.d).localeCompare(String(p.d)); }).map(prow).join("") + "</div>" : '<div class="empty">Chưa có bài nào trong khoảng thời gian này. Bấm "Xem toàn bộ lịch sử" để tìm trong mọi bài đã lưu.</div>');
  $("main").innerHTML = h; wireFilters(); wirePosts(); wireCustRows();
  $("pback").onclick = function () { U.subj = ""; SUBJ = ""; saveUI(); render(); };
  $("pall").onclick = function () { U.rk = "all"; saveUI(); render(); };
  var ai = $("sj-ai"), re = $("sj-re");
  if (ai) ai.onclick = function () { subjAI(code, rg, S, A, Q && Q.L ? Q : null); renderProd(); };
  if (re) re.onclick = function () { subjAI(code, rg, S, A, Q && Q.L ? Q : null, true); renderProd(); };
}

/* ═════════ KHÁCH HÀNG — danh sách mọi khách đã nhắn tin, mức độ quan tâm có giải thích, hồ sơ + lịch sử chăm sóc ═════════ */
var CU = { d: null, busy: false, err: "", key: "", t: 0 }, CF = { q: "", lv: "", pp: "", st: "", all: false, n: 50 };
function custLoad(force) {
  var k = (D && D.gen) || "";
  if (!force && CU.d && CU.key === k && Date.now() - CU.t < 600000) return CU.d;
  if (!CU.busy && auth()) {
    CU.busy = true; CU.err = "";
    api("spCust", force ? { fresh: 1 } : {}).then(function (r) { CU.busy = false; if (r && r.ok) { CU.d = r; CU.key = k; CU.t = Date.now(); } else CU.err = (r && r.error) || "Chưa đọc được danh sách khách hàng.";
      if ($("shade").hidden && (U.view === "cust" || U.view === "sum" || U.view === "prod")) paintKeep(); }, function (e) { CU.busy = false; CU.err = e.message; if (U.view === "cust") paintKeep(); });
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
  if (asp.indexOf("muahang") >= 0 || ai.t === "mua" || ai.t === "npp") add(4, "Hỏi mua, đặt hàng hoặc hỏi nơi mua, đại lý");
  if (asp.indexOf("gia") >= 0 || ai.t === "gia") add(3, "Hỏi giá hoặc chương trình khuyến mãi");
  if (c.ph) add(3, "Để lại số điện thoại"); else if (c.ml) add(2, "Để lại email");
  var det = asp.filter(function (a) { return /congdung|tinhnang|cachdung|quycach|sosanh|daotao/.test(a); });
  if (det.length) add(2, "Hỏi chi tiết sản phẩm: " + det.map(function (a) { return ASPN[a]; }).join(", "));
  if ((ai.p || []).length) add(1, "Nhắc tới sản phẩm MMH: " + ai.p.map(function (p) { return PNAME[p] || p; }).join(", "));
  if (c.rn >= 3) add(3, "Nhắn tin " + c.rn + " đợt (khách quay lại nhiều lần)"); else if (c.rn === 2) add(2, "Nhắn tin 2 đợt");
  if (c.nk >= 6) add(1, "Nhắn " + c.nk + " tin");
  if (ai.kh === "pk" || ai.kh === "dl") add(1, "Là " + KHN[ai.kh].toLowerCase());
  if (ai.need === "cao") add(2, "Claude đánh giá có nhu cầu mua rõ ràng"); else if (ai.need === "thap") add(-2, "Claude đánh giá chưa có ý định mua");
  var s = W.reduce(function (t, x) { return t + x[0]; }, 0);
  if (!c.ai) W.push([0, "Nội dung tin nhắn chưa được phân tích, điểm có thể còn thiếu"]);
  return (c._in = { score: s, lv: s >= 7 ? "cao" : s >= 4 ? "vua" : "thap", why: W });
}
function lvChip(c) { var i = interest(c), L = ILV[i.lv]; return '<span class="vd ' + L[0] + '">' + L[1] + " · " + i.score + " điểm</span>"; }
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
    if (CF.lv && i.lv !== CF.lv) return false;
    if (CF.pp && !(c.ai && c.ai.p.indexOf(CF.pp) >= 0)) return false;
    if (CF.st === "wait" && !waiting(c)) return false;
    if (CF.st === "due" && !dueCare(c)) return false;
    if (CF.st === "none" && c.cn) return false;
    if (CF.st && !/^(wait|due|none)$/.test(CF.st) && c.st !== CF.st) return false;
    if (q) { var t = nkey([c.nm, c.ai && c.ai.s, c.ai && c.ai.dt, c.ai && (c.ai.kw || []).join(" "), c.cl && c.cl.text].join(" ")); if (t.indexOf(q) < 0) return false; }
    return true;
  }).sort(function (a, b) { return interest(b).score - interest(a).score || (a.b < b.b ? 1 : -1); });
}
function renderCust(keep) {
  var rg = RG(), d = custLoad(), M = msgLoad(rg);
  if (!d) {
    $("main").innerHTML = head("Khách hàng", "Khách đã nhắn tin tới hai trang.") + (CU.err ? '<div class="card pad">' + esc(CU.err) + '<br><br><button class="btn" id="cretry">Thử lại</button></div>' : '<div class="skel"></div><div class="skel"></div>');
    wireFilters(); var r = $("cretry"); if (r) r.onclick = function () { CU.err = ""; custLoad(true); renderCust(); }; return;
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
    tile("Quan tâm cao", n0(all.filter(function (c) { return interest(c).lv === "cao"; }).length), "", "Từ 7 điểm trở lên", "cf:lv:cao"),
    tile("Chờ nhân viên trả lời", n0(all.filter(waiting).length), "", "Tin cuối cùng là của khách", "cf:st:wait"),
    tile("Đến hẹn chăm sóc lại", d.can ? n0((d.list || []).filter(dueCare).length) : "·", "", "Ngày hẹn đã đến, chưa chốt kết quả", "cf:st:due"),
    tile("Trả lời trong 15 phút", fr.length ? pct(fr.filter(function (x) { return x <= 15; }).length, fr.length) : "·", "", fr.length ? "Thời gian trả lời tin đầu thường là " + mins(median(fr)) : "Chưa có số liệu")
  ];
  var opt = function (v, t, cur) { return '<option value="' + esc(v) + '"' + (String(cur) === String(v) ? " selected" : "") + ">" + esc(t) + "</option>"; };
  var h = head("Khách hàng", "Mọi khách đã nhắn tin tới hai trang. Hệ thống lưu lại tên, nội dung và các đợt nhắn tin của từng khách; nhân viên ghi lại từng lần chăm sóc để theo dõi cho các lần sau.",
    '<button class="btn" id="cxls">' + ic("xls", 14) + " Tải danh sách (Excel)</button>");
  if (!d.can) h += '<div class="note">Tên khách, nội dung tin nhắn và lịch sử chăm sóc chỉ hiển thị với Admin, Giám đốc, HOD và nhóm Marketing. Quý vị đang xem số liệu tổng hợp.</div>';
  h += '<div class="kpis k3">' + T.join("") + "</div>";
  h += fold("irule", "Cách đánh giá mức độ quan tâm của khách", "Điểm cộng theo những gì khách đã nhắn, không phụ thuộc cảm tính", irule(), true);
  h += fold("store", "Thông tin khách được lưu ở đâu", "", storeNote(), true);
  h += '<div class="fbar f2"><div class="search">' + ic("search", 15) + '<input id="cq" type="search" placeholder="Tìm theo tên khách, nhu cầu, từ khoá" value="' + esc(CF.q) + '"></div>' +
    '<select class="sel" id="c-lv" aria-label="Mức quan tâm">' + opt("", "Mọi mức quan tâm", CF.lv) + opt("cao", "Quan tâm cao", CF.lv) + opt("vua", "Quan tâm trung bình", CF.lv) + opt("thap", "Quan tâm thấp", CF.lv) + "</select>" +
    '<select class="sel" id="c-pp" aria-label="Sản phẩm">' + opt("", "Mọi sản phẩm", CF.pp) + PRODS.map(function (x) { return opt(x[0], x[2], CF.pp); }).join("") + "</select>" +
    '<select class="sel" id="c-st" aria-label="Tình trạng chăm sóc">' + opt("", "Mọi tình trạng", CF.st) + opt("wait", "Đang chờ trả lời", CF.st) + (d.can ? opt("due", "Đến hẹn chăm sóc lại", CF.st) + opt("none", "Chưa ghi chăm sóc", CF.st) + (d.status || []).map(function (s) { return opt(s, s, CF.st); }).join("") : "") + "</select>" +
    '<label class="chk"><input type="checkbox" id="c-all"' + (CF.all ? " checked" : "") + "> Mọi thời gian</label></div>" +
    '<div class="chd"><h3>Danh sách khách hàng</h3><span class="sm" id="ccount">' + L.length + " khách</span></div><div class=\"clist\" id=\"clist\">" + listH + "</div>";
  // phân tích tổng hợp (thu gọn)
  var pr = top(cnt(all, function (c) { return c.ai ? c.ai.p : []; }), 15).map(function (x) { return [x[0], x[1], PNAME[x[0]] || x[0]]; });
  var sr = top(cnt(all, function (c) { return (c.src && c.src.k) || ""; }), 8).map(function (x) { return [x[0], x[1], SRCN[x[0]] || "Chưa rõ", SRCC[x[0]]]; });
  var as = top(cnt(all, function (c) { return c.ai ? c.ai.asp : []; }), 9).map(function (x) { return [x[0], x[1], ASPN[x[0]] ? ASPN[x[0]].charAt(0).toUpperCase() + ASPN[x[0]].slice(1) : x[0], ASPC[x[0]]]; });
  h += fold("cmix", "Khách quan tâm sản phẩm nào, điều gì, đến từ đâu", "Bấm một dòng sản phẩm để lọc danh sách", '<div class="three"><div class="card pad"><h3>Sản phẩm khách nhắc tới</h3>' + hbars(pr, "#2F6DA8", "cpp") + '</div><div class="card pad"><h3>Điều khách quan tâm</h3>' + hbars(as, "#5A84A6", "casp") + '</div><div class="card pad"><h3>Khách đến từ đâu</h3>' + hbars(sr, "#14937A", "csrc") + "</div></div>");
  h += digestCard(rg, "tin_nhan");
  $("main").innerHTML = h; wireFilters(); wireCustRows(); wireCustMore(); wireDigest();
  var cq = $("cq"); cq.oninput = function () { CF.q = cq.value; CF.n = 50; clearTimeout(cq._t); cq._t = setTimeout(function () { renderCust(true); }, 250); };
  [["c-lv", "lv"], ["c-pp", "pp"], ["c-st", "st"]].forEach(function (x) { $(x[0]).onchange = function () { CF[x[1]] = $(x[0]).value; CF.n = 50; renderCust(true); }; });
  $("c-all").onchange = function () { CF.all = $("c-all").checked; CF.n = 50; renderCust(true); };
  $("cxls").onclick = function () { xlsx("cust"); };
  document.querySelectorAll("#main [data-go^='cf:']").forEach(function (b) { b.onclick = function () { var g = b.getAttribute("data-go").split(":"); CF.lv = ""; CF.st = ""; CF[g[1]] = g[2]; CF.n = 50; renderCust(); setTimeout(function () { var e = $("clist"); if (e) e.scrollIntoView({ behavior: "smooth", block: "start" }); }, 50); }; });
  document.querySelectorAll("#main [data-cpp]").forEach(function (b) { b.onclick = function () { CF.pp = b.getAttribute("data-cpp"); CF.n = 50; renderCust(); }; });
}
function wireCustMore() { var b = $("cmore"); if (b) b.onclick = function () { CF.n += 50; renderCust(true); }; }
function irule() {
  return '<div class="rule"><p>Mỗi khách được cộng điểm theo những gì khách đã thực sự nhắn (mỗi tín hiệu tính 1 lần). Nội dung tin nhắn do Claude đọc và phân loại (chủ đề, sản phẩm, điều khách hỏi); điểm do hệ thống cộng theo bảng dưới đây để mọi người cùng hiểu một cách.</p>' +
    '<table class="tb"><tr><th>Tín hiệu từ tin nhắn của khách</th><th class="n">Điểm</th></tr>' + IRULE.map(function (r) { return "<tr><td>" + esc(r[1]) + '</td><td class="n">' + (r[0] > 0 ? "+" : "") + r[0] + "</td></tr>"; }).join("") + "</table>" +
    '<div class="lvrow"><span class="vd up">Quan tâm cao: từ 7 điểm</span><span class="vd mid">Quan tâm trung bình: 4 đến 6 điểm</span><span class="vd na">Quan tâm thấp: dưới 4 điểm</span></div>' +
    '<p class="sm">Tin rác, quảng cáo dịch vụ hoặc liên hệ hợp tác, tuyển dụng luôn ở mức thấp. Đợt nhắn tin: các ngày khách nhắn cách nhau không quá ' + ((CU.d && CU.d.gap) || 2) + ' ngày được tính là một đợt. Khách quan tâm một sản phẩm khi trong tin nhắn có nhắc tới sản phẩm đó; mức quan tâm theo sản phẩm là mức của chính khách đó. Bấm vào một khách để xem từng lý do được cộng điểm.</p></div>';
}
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
  var h = '<div class="sheet cprof" role="dialog" aria-modal="true"><div class="cphd"><div class="cav l">' + esc(initials(cname(c))) + '</div><div><h3>' + esc(cname(c)) + "</h3>" + lvChip(c) + (waiting(c) ? ' <span class="vd lo">Chờ nhân viên trả lời</span>' : "") +
    '</div><button class="ibtn" id="cpx" aria-label="Đóng">' + ic("close", 18) + '</button></div><div class="cpbody" id="cpbody">' +
    '<div class="kv">' + info.map(function (x) { return "<div><span>" + esc(x[0]) + "</span><b>" + esc(x[1]) + "</b></div>"; }).join("") + "</div>" +
    '<div class="cpsec"><h4>Vì sao khách được đánh giá ' + esc(ILV[i.lv][1].toLowerCase()) + " (" + i.score + ' điểm)</h4><ul class="why">' + i.why.map(function (w) { return '<li><b class="' + (w[0] > 0 ? "up" : w[0] < 0 ? "down" : "") + '">' + (w[0] > 0 ? "+" : "") + w[0] + "</b>" + esc(w[1]) + "</li>"; }).join("") +
    '</ul><p class="sm">Cao từ 7 điểm, trung bình 4 đến 6 điểm, thấp dưới 4 điểm. <button class="lk" data-help="interest">Xem bảng tính điểm</button></p></div>' +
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
  return '<div class="conv"><div class="cvh"><b>' + esc(pageName(cv.pg)) + "</b>" + (cv.ai ? '<span class="sm">' + esc(withName(cv.ai.s, c)) + "</span>" : "") +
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
  ["post", "Đánh giá bài đăng: Rất tốt, Khá, Trung bình, Thấp", "Mỗi bài được so với các bài của chính trang trong 12 tháng qua, theo số người xem. Xếp tất cả bài từ ít đến nhiều người xem rồi chia làm 4 phần bằng nhau: Rất tốt = thuộc 1/4 số bài nhiều người xem nhất; Khá = trên mức của bài điển hình; Trung bình = dưới mức bài điển hình; Thấp = thuộc 1/4 số bài ít người xem nhất. Bài điển hình là bài đứng ở giữa danh sách (một nửa số bài cao hơn, một nửa thấp hơn); cách so này không bị một bài quá nổi hoặc quá kém làm lệch."],
  ["reach", "Người xem, người tiếp cận", "Người xem của một bài là số người đã thấy bài đó. Người tiếp cận trang là số người thấy bất kỳ nội dung nào của trang trong ngày, cộng các ngày trong kỳ (một người thấy trang 3 ngày được tính 3 lần)."],
  ["eng", "Lượt tương tác, tỷ lệ tương tác", "Tương tác gồm cảm xúc, bình luận, chia sẻ và nhấp vào bài. Tỷ lệ tương tác = tương tác chia cho người xem; tỷ lệ cao cho thấy bài chạm đúng người quan tâm."],
  ["cmp", "So với kỳ trước", "Kỳ trước là khoảng thời gian liền trước, có cùng số ngày. Ví dụ đang xem 28 ngày qua thì kỳ trước là 28 ngày trước đó. Thay đổi dưới 3% được ghi là tương đương."],
  ["interest", "Mức độ quan tâm của khách", ""],
  ["round", "Đợt nhắn tin", "Các ngày khách nhắn tin cách nhau không quá 2 ngày được tính là một đợt. Khách nhắn nhiều đợt là khách quay lại tìm hiểu nhiều lần."],
  ["ads", "Chỉ số quảng cáo", "Chi phí: tiền đã chi cho quảng cáo. Kết quả: số tin nhắn, lượt nhấp hoặc khách để lại thông tin theo mục tiêu của chiến dịch. Chi phí / kết quả càng thấp càng tốt. MIR = kết quả chia cho người tiếp cận (KPI MMH C17-01, C17-02). Tần suất: mỗi người thấy quảng cáo bao nhiêu lần; trên 3 lần nên đổi nội dung."],
  ["sync", "Số liệu cập nhật khi nào", "Máy chủ lấy bài mới và tin nhắn 15 phút một lần (6 giờ đến 22 giờ), số liệu trang mỗi giờ. Facebook cập nhật số người xem chậm từ 15 phút đến vài giờ, nên số của ngày hôm nay là số tạm tính. Nút làm mới trên thanh trên cùng lấy bài mới ngay."],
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
    '<div class="act" style="margin-top:14px"><button class="btn" id="lo">Đăng xuất khỏi máy này</button></div></div>';
  s.hidden = false; s.onclick = function (e) { if (e.target === s) closeViewer(true); };
  $("cx").onclick = function () { closeViewer(true); };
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
          r2("Người tiếp cận trang (cộng từng ngày)", sumCol(R, 6), sumCol(RP, 6)), r2("Lượt tương tác", sumCol(R, 7), sumCol(RP, 7)), r2("Người theo dõi mới", sumCol(R, 3), sumCol(RP, 3)),
          r2("Số bài đăng", P.length, PP.length), r2("Người xem các bài (cộng)", P.reduce(function (s, p) { return s + reach(p); }, 0), PP.reduce(function (s, p) { return s + reach(p); }, 0)),
          r2("Chi phí quảng cáo (đ)", sumCol(A, 4), sumCol(AP, 4)), r2("Kết quả quảng cáo", sumCol(A, 10), sumCol(AP, 10))]), [42, 16, 30, 14]);
        add("Bài đăng", hd("Bài đăng").concat([["Ngày đăng", "Trang", "Chủ đề", "Nhóm sản phẩm", "Hình thức", "Nội dung", "Người xem", "Tương tác", "Cảm xúc", "Bình luận", "Chia sẻ", "Nhấp", "Lượt xem video", "Đánh giá so với trang", "Chi phí quảng cáo (đ)", "Chiến dịch", "Link"]].concat(
          P.slice().sort(function (a, b) { return String(b.d).localeCompare(String(a.d)); }).map(function (p) { return [String(p.d).slice(0, 16), pageName(p.pg), GN[grp(p)], prods(p).map(function (c) { return PNAME[c]; }).join(", "), FM[fmt(p)] || fmt(p),
            String(p.m || "").replace(/\s+/g, " ").slice(0, 500), reach(p), eng(p), num(p.re), num(p.co), num(p.sh), num(p.cl), num(p.vv), postVerdict(p).t, p.ad ? num(p.ad.sp) : "", p.ad ? p.ad.c || "" : "", p.u || ""]; }))),
          [16, 16, 18, 28, 10, 60, 10, 10, 9, 9, 9, 9, 10, 16, 14, 26, 30]);
        var C0 = CU.d ? custIn(rg) : [];
        add("Theo sản phẩm", hd("Theo nhóm sản phẩm").concat([["Chuyên khoa", "Nhóm sản phẩm", "Số bài", "Người xem (cộng)", "Người xem bình quân / bài", "Tỷ lệ tương tác (%)", "Khách nhắn hỏi", "Quan tâm cao", "Quan tâm trung bình", "Quan tâm thấp"]].concat(PRODS.map(function (x) {
          var S = P.filter(function (p) { return prods(p).indexOf(x[0]) >= 0; }), s = statOf(S), cs = C0.filter(function (c) { return c.ai && c.ai.p.indexOf(x[0]) >= 0; });
          var lv = { cao: 0, vua: 0, thap: 0 }; cs.forEach(function (c) { lv[interest(c).lv]++; });
          return [SPEC[x[1]], x[2], S.length, s.reach, Math.round(s.avg), Math.round(s.er * 1000) / 10, cs.length, lv.cao, lv.vua, lv.thap]; }))), [12, 40, 8, 14, 18, 14, 12, 12, 14, 12]);
        var cs = campAgg(A).sort(function (a, b) { return b.sp - a.sp; });
        add("Quảng cáo", hd("Quảng cáo theo chiến dịch").concat([["Chiến dịch", "Chi phí (đ)", "Tiếp cận (cộng từng ngày)", "Hiển thị", "Nhấp", "Kết quả", "Loại kết quả", "Chi phí / kết quả (đ)", "Ngày đầu", "Ngày cuối"]].concat(cs.map(function (c) {
          return [c.name, c.sp, c.re, c.im, c.cl, c.n, resName(c.type), c.n ? Math.round(c.sp / c.n) : "", c.first, c.last]; }))), [40, 14, 16, 12, 10, 10, 24, 18, 12, 12]);
      }
      if (CU.d) {
        var CL = only === "cust" ? custFiltered(rg) : custIn(rg), can = CU.d.can;
        add("Khách hàng", hd("Khách hàng nhắn tin" + (only === "cust" ? " (theo bộ lọc đang chọn)" : "")).concat([["Khách", "Trang", "Mức quan tâm", "Điểm", "Lý do", "Sản phẩm quan tâm", "Điều khách hỏi", "Nhu cầu cụ thể", "Loại khách", "Khách đến từ", "Chiến dịch", "Lần đầu nhắn", "Lần gần nhất", "Số đợt", "Số tin của khách", "Chờ trả lời"].concat(can ? ["Tình trạng chăm sóc", "Số lần chăm sóc", "Lần chăm sóc gần nhất", "Hẹn chăm sóc lại"] : [])].concat(CL.map(function (c) {
          var i = interest(c), ai = c.ai || {};
          return [cname(c), c.pg.map(pageName).join(", "), ILV[i.lv][1], i.score, i.why.map(function (w) { return (w[0] > 0 ? "+" : "") + w[0] + " " + w[1]; }).join("; "), (ai.p || []).map(function (p) { return PNAME[p] || p; }).join(", "),
            (ai.asp || []).map(function (a) { return ASPN[a] || a; }).join(", "), ai.dt || "", KHN[ai.kh || "khac"], SRCN[(c.src && c.src.k) || ""], (c.src && c.src.c) || "", c.a, c.b, c.rn, c.nk, waiting(c) ? "Có" : ""]
            .concat(can ? [c.st || "", c.cn || 0, c.cl ? c.cl.at + " · " + c.cl.by + " · " + c.cl.kind + (c.cl.text ? ": " + c.cl.text : "") : "", c.next || ""] : []); }))),
          [24, 18, 18, 7, 60, 34, 34, 40, 18, 20, 26, 16, 16, 8, 10, 10, 18, 10, 50, 14]);
        add("Cách tính", [["Cách đánh giá mức độ quan tâm của khách"], []].concat(IRULE.map(function (r) { return [r[1], r[0]]; })).concat([[], ["Quan tâm cao: từ 7 điểm · trung bình: 4 đến 6 điểm · thấp: dưới 4 điểm"], ["Đợt nhắn tin: các ngày khách nhắn cách nhau không quá " + (CU.d.gap || 2) + " ngày tính là một đợt."], [],
          ["Đánh giá bài đăng: so với các bài của chính trang trong 12 tháng qua. Rất tốt = 1/4 số bài nhiều người xem nhất; Khá = trên bài điển hình; Trung bình = dưới bài điển hình; Thấp = 1/4 số bài ít người xem nhất."]]), [70, 8]);
      }
      X.writeFile(wb, "MMH_Social_Pulse_" + (only === "cust" ? "Khach_hang_" : "") + rg.from + "_" + rg.to + ".xlsx");
      if (btn) btn.disabled = false; toast("Đã tải file Excel.");
    }, function (e) { if (btn) btn.disabled = false; toast(e.message); });
  });
}

/* mở đúng chỗ: m = cuộc trò chuyện · c = khách · p = bài · v = màn hình (link từ chuông thông báo Report Hub / CRM và email) */
function go(k, v) {
  if (k === "v") { setView(v === "msg" ? "cust" : v); return; }
  if (k === "p") { var t0 = Date.now(); (function w() { if (D && (D.posts || []).some(function (x) { return x.id === v; })) return openPost(v); if (Date.now() - t0 < 15000) setTimeout(w, 400); else toast("Bài không nằm trong khoảng thời gian đang xem."); })(); return; }
  if (k === "m" || k === "c") { if (U.view !== "cust") setView("cust"); var t1 = Date.now();
    (function w() { var L = (CU.d && CU.d.list) || [], c = L.filter(function (x) { return k === "c" ? x.cu === v : x.ids.indexOf(v) >= 0; })[0]; if (c) return openCust(c.cu); if (Date.now() - t1 < 20000) setTimeout(w, 400); else toast("Không tìm thấy khách này."); })(); }
}
function hashGo() { var m = /^#(m|p|v|c)=([\w.-]+)$/.exec(location.hash || ""); if (!m) return; try { history.replaceState(null, "", location.pathname + location.search); } catch (_) {} setTimeout(function () { go(m[1], m[2]); }, 300); }

function start() {
  var a = auth();
  if (!a) { $("main").innerHTML = '<div class="skel"></div>'; silentLogin().then(function (ok) { if (ok) start(); else { lg.step = hasPw(lastMail()) ? "pw" : "email"; gate(); } }); return; }
  chrome(true);
  $("me").innerHTML = '<span class="av dent">' + esc(String(a.user.pic).slice(0, 2).toUpperCase()) + "</span><span>" + esc(a.user.pic) + "</span>";
  $("me").onclick = account;
  var c = ls(LS_BOOT); if (c && c.d && !D) { D = c.d; norm(); }     // mở ngay bằng bản lưu trên máy
  instBtn();
  setView(U.view || "sum");
  load(false);
  setTimeout(liveCheck, 2500);
  setTimeout(renew, 4000);
  hashGo();
}
window.addEventListener("hashchange", hashGo);
document.querySelectorAll("[data-v]").forEach(function (b) { b.onclick = function () { if (b.getAttribute("data-v") === "prod") U.subj = ""; setView(b.getAttribute("data-v")); }; });
document.querySelectorAll("#bnav [data-ic]").forEach(function (i) { i.outerHTML = ic(i.getAttribute("data-ic"), 20); });
$("reload").innerHTML = ic("ref", 18); $("reload").onclick = freshNow; $("reload").title = "Lấy bài mới từ Facebook ngay";
$("inst").innerHTML = ic("dl", 16) + "<span>Cài app</span>"; $("inst").onclick = install;
$("xls").innerHTML = ic("xls", 16) + "<span>Tải Excel</span>"; $("xls").onclick = function () { xlsx(); };
$("hlp").innerHTML = ic("info", 18); $("hlp").onclick = function () { openHelp(); };
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(function () {});
window.SP = { state: U, data: function () { return D; }, open: openPost, prodOf: prodOf, live: liveCheck, ask: askGo, go: go, interest: interest, cust: function () { return CU.d; }, xlsx: xlsx };
start();
})();
