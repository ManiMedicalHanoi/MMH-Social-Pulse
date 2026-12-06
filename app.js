/* MMH Social Pulse · v1.9 · 06/12/2026 (v1.0 05/12/2026)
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
  open: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>'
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

/* ═════════ đăng nhập (email + mật khẩu hoặc mã 6 số) ═════════ */
var lg = { step: "pw", email: "", busy: false, err: "" };
function auth() { var o = ls(LS_TK); if (!o || !o.tk || !o.user || !o.user.pic) return null; if (o.exp && Date.now() > o.exp) return null; return o; }
function tk() { var a = auth(); return a ? a.tk : ""; }
function cleanEmail(v) { var e = String(v || "").trim().toLowerCase().replace(/\s+/g, ""); if (e && e.indexOf("@") < 0) e += "@manimedicalhanoi.com"; return e; }
function okEmail(e) { return /^[a-z0-9._%+\-]+@(mani\.inc|manimedicalhanoi\.com)$/.test(e); }
function authFail(msg) {
  if (/hết hạn|không hợp lệ|đăng xuất|bị khoá|RH_Users|danh sách người dùng/i.test(String(msg || ""))) { try { localStorage.removeItem(LS_TK); } catch (_) {} }
  lg.err = msg || ""; if (!auth()) gate();
}
function chrome(on) { $("bnav").hidden = !on; $("me").hidden = !on; $("reload").hidden = !on; $("tabs").style.visibility = on ? "" : "hidden"; }
function gate() {
  chrome(false);
  var em = lg.email; if (!em) { try { em = localStorage.getItem(LS_MAIL) || ""; } catch (_) {} }
  var h = '<div class="gate"><div class="gcard"><img src="icons/icon-192.png" alt=""><h1>Social Pulse</h1><p>Bài đăng, tương tác và quảng cáo của MANI Dental, MANI Ophthalmic. Đăng nhập bằng email công ty.</p>';
  if (lg.step === "pw") {
    h += '<form id="lg-f" autocomplete="on" onsubmit="return false"><label for="lg-email">Email công ty</label><input class="inp" id="lg-email" name="username" type="email" autocomplete="username" placeholder="ten@manimedicalhanoi.com" value="' + esc(em) + '">' +
      '<label for="lg-pw">Mật khẩu</label><input class="inp" id="lg-pw" name="password" type="password" autocomplete="current-password" placeholder="Mật khẩu MMH">' +
      '<div class="act"><button class="btn pri" id="lg-go" type="submit"' + (lg.busy ? " disabled" : "") + ">" + (lg.busy ? "Đang đăng nhập…" : "Đăng nhập") + '</button><button class="btn" id="lg-code" type="button">Nhận mã qua email</button></div></form>';
  } else {
    h += '<p>Mã 6 số đã gửi tới <b>' + esc(lg.email) + '</b>.</p><label for="lg-c">Mã đăng nhập</label><input class="inp" id="lg-c" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="6 số">' +
      '<div class="act"><button class="btn pri" id="lg-go" type="button"' + (lg.busy ? " disabled" : "") + ">" + (lg.busy ? "Đang kiểm tra…" : "Đăng nhập") + '</button><button class="btn" id="lg-back" type="button">Quay lại</button></div>';
  }
  h += '<div class="lgerr">' + esc(lg.err) + "</div></div></div>";
  $("main").innerHTML = h;
  if (lg.step === "pw") {
    $("lg-go").onclick = lgPw; $("lg-code").onclick = lgSend;
    setTimeout(function () { try { ($("lg-email").value ? $("lg-pw") : $("lg-email")).focus(); } catch (_) {} }, 30);
  } else {
    $("lg-go").onclick = lgVerify; $("lg-back").onclick = function () { lg.step = "pw"; lg.err = ""; gate(); };
    $("lg-c").onkeydown = function (e) { if (e.key === "Enter") lgVerify(); };
  }
}
function doneLogin(d) { ls(LS_TK, { tk: d.token, exp: d.exp, user: d.user, at: Date.now() }); try { localStorage.setItem(LS_MAIL, lg.email); } catch (_) {} lg = { step: "pw", email: lg.email, busy: false, err: "" }; start(); }
function lgPw() {
  if (lg.busy) return;
  lg.email = cleanEmail($("lg-email").value); var pw = String($("lg-pw").value || "");
  if (!okEmail(lg.email)) { lg.err = "Nhập email công ty: …@manimedicalhanoi.com hoặc …@mani.inc"; gate(); return; }
  if (!pw) { lg.err = 'Nhập mật khẩu, hoặc bấm "Nhận mã qua email".'; gate(); return; }
  lg.busy = true; lg.err = ""; gate();
  hubPost("rhAuthPw", { email: lg.email, pw: pw }).then(function (d) { lg.busy = false; if (d && d.ok && d.token && d.user) { doneLogin(d); return; } lg.err = (d && d.error) || "Chưa đăng nhập được."; gate(); },
    function (e) { lg.busy = false; lg.err = "Không kết nối được máy chủ đăng nhập (" + e.message + ")."; gate(); });
}
function lgSend() {
  if (lg.busy) return;
  var i = $("lg-email"); if (i) lg.email = cleanEmail(i.value);
  if (!okEmail(lg.email)) { lg.err = "Nhập email công ty rồi bấm Nhận mã."; gate(); return; }
  lg.busy = true; lg.err = ""; gate();
  hub("rhAuthStart", { email: lg.email }).then(function (d) { lg.busy = false; if (d && (d.ok || d.code === "WAIT")) { lg.step = "code"; lg.err = d.ok ? "" : (d.error || ""); } else lg.err = (d && d.error) || "Chưa gửi được mã."; gate(); },
    function (e) { lg.busy = false; lg.err = "Không kết nối được máy chủ đăng nhập (" + e.message + ")."; gate(); });
}
function lgVerify() {
  if (lg.busy) return;
  var code = String(($("lg-c") || {}).value || "").replace(/\D/g, "");
  if (code.length !== 6) { lg.err = "Nhập đủ 6 số trong email."; gate(); return; }
  lg.busy = true; lg.err = ""; gate();
  hub("rhAuthVerify", { email: lg.email, code: code }).then(function (d) { lg.busy = false; if (d && d.ok && d.token && d.user) { doneLogin(d); return; } lg.err = (d && d.error) || "Mã chưa đúng."; gate(); },
    function (e) { lg.busy = false; lg.err = e.message; gate(); });
}

/* ═════════ dữ liệu + bộ lọc ═════════ */
var D = null, LOADING = false;
var U = Object.assign({ view: "feed", page: "all", g: "all", ad: "all", rk: "", from: "", to: "", sort: "new", q: "" }, ls(LS_UI) || {});
if (!U.rk) U.rk = U.days ? String(U.days) : "28";
if (!U.v13) { U.view = "sum"; U.v13 = 1; }
U.q = "";
function saveUI() { ls(LS_UI, { v13: 1, view: U.view, page: U.page, g: U.g, ad: U.ad, rk: U.rk, from: U.from, to: U.to, sort: U.sort }); }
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
function setView(v) { U.view = v; saveUI(); document.querySelectorAll("[data-v]").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-v") === v); }); render(); window.scrollTo(0, 0); }
function render() {
  if (!D) { $("main").innerHTML = '<div class="skel"></div><div class="skel"></div>'; return; }
  if (!covered() && !LOADING) load(false);
  setTimeout(freshMedia, 50);
  if (U.view === "sum") return renderSum();
  if (U.view === "prod") return renderProd();
  if (U.view === "perf") return renderPerf();
  if (U.view === "ads") return renderAds();
  if (U.view === "msg") return renderMsg();
  renderFeed();
}
function warnBox() {
  var w = (D.warn || []).filter(function (x) { return /quyền trang/i.test(x); });
  if (!w.length) return "";
  var names = Object.keys(D.pages || {}).filter(function (id) { return w.join(" ").indexOf(id) >= 0; }).map(pageName);
  return '<div class="note">Chưa đọc được dữ liệu của <b>' + esc(names.join(", ") || "một trang") + "</b>: khoá Meta chưa được cấp quyền trang này. Admin lấy lại khoá và tích đủ 2 trang.</div>";
}
function filterBar(withSort) {
  var pages = Object.keys(D.pages || {});
  var h = '<div class="fbar"><div class="seg">' + segBtn("page", "all", "Cả 2 trang") + pages.map(function (id) { return segBtn("page", id, pageName(id).replace("MANI ", "")); }).join("") + "</div>" +
    rangeBtn();
  if (withSort) h += '<div class="search">' + ic("search", 15) + '<input id="q" type="search" placeholder="Tìm trong nội dung bài" value="' + esc(U.q) + '"></div>';
  h += "</div>";
  if (withSort) {
    h += '<div class="fbar"><div class="chips">' + chip("g", "all", "Mọi nhóm") + ["sp", "ev", "kh"].map(function (g) { return chip("g", g, GN[g], GC[g]); }).join("") + "</div>" +
      '<div class="chips">' + chip("ad", "all", "Mọi bài") + chip("ad", "yes", "Có quảng cáo") + chip("ad", "no", "Tự nhiên") + "</div>" +
      '<select class="sel" id="sort" aria-label="Sắp xếp"><option value="new">Mới nhất</option><option value="reach">Nhiều người xem nhất</option><option value="eng">Nhiều tương tác nhất</option></select></div>';
  }
  return h;
}
function segBtn(k, v, t) { return '<button data-k="' + k + '" data-val="' + v + '" class="' + (String(U[k]) === String(v) ? "on" : "") + '">' + esc(t) + "</button>"; }
function chip(k, v, t, col) { return '<button class="chip' + (String(U[k]) === String(v) ? " on" : "") + '" data-k="' + k + '" data-val="' + v + '">' + (col ? '<i class="dot" style="background:' + col + '"></i>' : "") + esc(t) + "</button>"; }
function wireFilters() {
  document.querySelectorAll("#main [data-k]").forEach(function (b) {
    b.onclick = function () { var k = b.getAttribute("data-k"), v = b.getAttribute("data-val"); U[k] = v; saveUI(); render(); };
  });
  var rb = $("rbtn"); if (rb) rb.onclick = openRange;
  var q = $("q"); if (q) q.oninput = function () { U.q = q.value; clearTimeout(q._t); q._t = setTimeout(function () { var y = window.scrollY; renderFeed(true); window.scrollTo(0, y); }, 250); };
  var s = $("sort"); if (s) { s.value = U.sort; s.onchange = function () { U.sort = s.value; saveUI(); render(); }; }
}

/* ═════════ BẢNG TIN ═════════ */
function renderFeed(keepInput) {
  var list = postsIn().slice();
  if (U.sort === "reach") list.sort(function (a, b) { return reach(b) - reach(a); });
  else if (U.sort === "eng") list.sort(function (a, b) { return eng(b) - eng(a); });
  else list.sort(function (a, b) { return String(b.d).localeCompare(String(a.d)); });
  var GA = groupAvg();
  if (keepInput && $("feedList")) { $("feedList").innerHTML = feedHTML(list, GA); $("rail").innerHTML = railHTML(GA); wirePosts(); return; }
  var top = postsIn({ allG: true, allAd: true, noQ: true }).slice().sort(function (a, b) { return reach(b) - reach(a); }).slice(0, 8);
  var h = warnBox() + filterBar(true) +
    '<div class="cols"><section>' + (top.length ? "<h3>Nổi bật · " + esc(RG().label) + "</h3>" + '<div class="hl">' + top.map(function (p, i) {
      var img = p.md && (p.md.p || (p.md.im || [])[0]);
      return '<button class="hi" data-open="' + esc(p.id) + '">' + (img ? '<img loading="lazy" src="' + esc(img) + '" alt="">' : '<div class="txt">' + esc(String(p.m).slice(0, 120)) + "</div>") +
        '<span class="rk">#' + (i + 1) + '</span><div class="ov"><b>' + nk(reach(p)) + "</b><span>người xem · " + ddmm(p.d) + "</span></div></button>";
    }).join("") + "</div>" : "") +
    '<div class="feed" id="feedList">' + feedHTML(list, GA) + '</div></section><aside class="rail" id="rail">' + railHTML(GA) + "</aside></div>";
  $("main").innerHTML = h;
  wireFilters(); wirePosts();
}
function feedHTML(list, GA) {
  if (!list.length) return '<div class="card empty">Không có bài nào khớp bộ lọc.</div>';
  return list.slice(0, 80).map(function (p) { return postHTML(p, GA); }).join("") + (list.length > 80 ? '<div class="sm" style="text-align:center">Đang hiện 80 / ' + list.length + " bài. Thu hẹp bộ lọc để xem bài khác.</div>" : "");
}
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
function cmpHTML(p, GA) {
  var a = GA[p.g] && GA[p.g].reach, r = reach(p);
  if (!a || !r) return "";
  var x = r / a, w = Math.min(100, x / 3 * 100);
  var txt = x >= 1.15 ? '<span class="up">gấp ' + x.toFixed(1).replace(".", ",") + " lần</span> trung bình nhóm" : x <= .85 ? '<span class="down">bằng ' + Math.round(x * 100) + "%</span> trung bình nhóm" : "ngang trung bình nhóm";
  return '<div class="cmp">Người xem ' + txt + ' <span class="bar"><i style="width:' + w + "%;background:" + GC[p.g] + '"></i></span></div>';
}
function statsHTML(p) {
  return '<div class="stats">' +
    st(reach(p), "eye", "Người xem") + st(p.re, "heart", "Cảm xúc") + st(p.co, "cmt", "Bình luận") + st(p.sh, "share", "Chia sẻ") + st(p.cl, "click", "Nhấp") + "</div>";
}
function st(v, i, t) { return '<div class="st"><b>' + (v === "" || v == null ? "·" : nk(v)) + "</b><span>" + ic(i, 12) + t + "</span></div>"; }
function adHTML(p, full) {
  var a = p.ad; if (!a) return "";
  return '<div class="adbox"><div><span>Chi phí QC</span><b>' + money(a.sp) + '</b></div><div><span>Tiếp cận trả phí</span><b>' + nk(a.re) + "</b></div>" +
    '<div><span>Nhấp từ QC</span><b>' + nk(a.cl) + '</b></div><div><span>Chi phí / người</span><b>' + (num(a.re) ? money(num(a.sp) / num(a.re)) : "·") + "</b></div>" +
    (a.c ? '<div class="cp">Chiến dịch: ' + esc(a.c) + "</div>" : "") + "</div>";
}
function postHTML(p, GA) {
  var long = String(p.m || "").length > 260 || (String(p.m).match(/\n/g) || []).length > 4;
  var fm = (p.md && p.md.t) || "text";
  return '<article class="post" id="p-' + esc(p.id) + '"><div class="ph"><div class="av ' + pageCls(p.pg) + '">' + esc(initials(pageName(p.pg))) + "</div>" +
    '<div class="who"><b>' + esc(pageName(p.pg)) + "</b><span>" + esc(when(p.d)) + "</span></div>" +
    '<div class="tags"><span class="tg ' + p.g + '">' + GN[p.g] + "</span>" + (p.ad ? '<span class="tg ad">Quảng cáo</span>' : "") + '<span class="tg fm">' + esc(FM[fm] || fm) + "</span></div></div>" +
    (p.m ? '<div class="msg' + (long ? " cl" : "") + '">' + esc(p.m) + "</div>" + (long ? '<button class="more" data-more="1">Xem thêm</button>' : "") : "") +
    mediaHTML(p) + statsHTML(p) + cmpHTML(p, GA) + adHTML(p) +
    '<div class="pf"><button data-open="' + esc(p.id) + '">' + ic("open", 14) + "Xem chi tiết</button>" +
    (p.u ? '<a href="' + esc(p.u) + '" target="_blank" rel="noopener">' + ic("ext", 14) + "Mở trên Facebook</a>" : "") +
    '<span class="sp">Tỷ lệ tương tác ' + pct(eng(p), reach(p)) + "</span></div></article>";
}
function railHTML(GA) {
  var all = postsIn({ allG: true, allAd: true, noQ: true });
  var adP = all.filter(function (p) { return p.ad; });
  var h = '<div class="card pad"><h3>' + esc(RG().label) + "</h3>" + '<div class="rows">' +
    rw("Bài đăng", n0(all.length)) + rw("Người xem (cộng các bài)", nk(all.reduce(function (s, p) { return s + reach(p); }, 0))) +
    rw("Tương tác", nk(all.reduce(function (s, p) { return s + eng(p); }, 0))) + rw("Bài có quảng cáo", adP.length + " / " + all.length) +
    rw("Chi phí quảng cáo theo bài", money(adP.reduce(function (s, p) { return s + num(p.ad.sp); }, 0))) + "</div></div>";
  h += '<div class="card pad"><h3>Hiệu quả theo nhóm bài</h3>' + ["sp", "ev", "kh"].map(function (g) {
    var maxR = Math.max(GA.sp.reach, GA.ev.reach, GA.kh.reach) || 1;
    return '<div style="margin:6px 0 12px"><div class="rw"><b style="color:' + GC[g] + '">' + GN[g] + "</b><span>" + GA[g].n + " bài</span></div>" +
      '<div class="mbar"><span>Người xem TB</span><div class="bar"><i style="width:' + (GA[g].reach / maxR * 100) + "%;background:" + GC[g] + '"></i></div><b>' + nk(GA[g].reach) + "</b></div>" +
      '<div class="mbar"><span>Tương tác TB</span><div class="bar"><i style="width:' + (GA[g].eng / (Math.max(GA.sp.eng, GA.ev.eng, GA.kh.eng) || 1) * 100) + "%;background:" + GC[g] + '"></i></div><b>' + nk(GA[g].eng) + "</b></div></div>";
  }).join("") + '<p class="sm">Nhóm bài đang chia tạm theo từ khoá trong nội dung.</p></div>';
  return h;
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
function closeViewer(fromPop) { $("shade").hidden = true; $("shade").innerHTML = ""; document.body.style.overflow = ""; if (!fromPop && history.state && history.state.sp === "post") history.back();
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
function renderPerf() {
  var rg = RG(), R = pageRows(), P0 = prevPageRows(), Y0 = yearPageRows(), posts = postsIn({ allG: true, allAd: true, noQ: true });
  var P = covers(P0, rg.pf, rg.pt) ? P0 : [], Y = covers(Y0, rg.yf, rg.yt) ? Y0 : [];
  function dd(i) { return delta(sumCol(R, i), sumCol(P, i)) + delta(sumCol(R, i), sumCol(Y, i), "so với cùng kỳ năm trước"); }
  var fol = 0; Object.keys(D.fol || {}).forEach(function (id) { if (U.page === "all" || id === U.page) fol += num(D.fol[id]); });
  var kp = [
    ["Người theo dõi", n0(fol), ""],
    ["Theo dõi mới", n0(sumCol(R, 3)), dd(3)],
    ["Người xem trang", nk(sumCol(R, 6)), dd(6)],
    ["Lượt xem", nk(sumCol(R, 5)), dd(5)],
    ["Tương tác", nk(sumCol(R, 7)), dd(7)],
    ["Bài đăng", n0(posts.length), ""]
  ];
  var h = warnBox() + filterBar(false) + '<div class="kpis">' + kp.map(function (k) { return '<div class="kpi"><span>' + k[0] + "</span><b>" + k[1] + "</b>" + k[2] + "</div>"; }).join("") + "</div>";
  // biểu đồ theo ngày
  var days = {}; R.forEach(function (r) { var d = days[r[0]] || (days[r[0]] = [0, 0, 0]); d[0] += num(r[6]); d[1] += num(r[7]); d[2] += num(r[3]); });
  var B = bucket(days, rg), keys = B.keys;
  h += '<div class="two">' + chartCard("Người xem trang theo " + B.unit, B, 0, "người xem") + chartCard("Tương tác theo " + B.unit, B, 1, "tương tác") + "</div>";
  // so sánh nhóm
  h += "<h3>Sản phẩm · Sự kiện & đào tạo · Khác</h3><div class=\"groups\">" + ["sp", "ev", "kh"].map(function (g) {
    var a = posts.filter(function (p) { return p.g === g; }), r = a.reduce(function (s, p) { return s + reach(p); }, 0), e = a.reduce(function (s, p) { return s + eng(p); }, 0);
    var ad = a.filter(function (p) { return p.ad; }), sp = ad.reduce(function (s, p) { return s + num(p.ad.sp); }, 0);
    var best = a.slice().sort(function (x, y) { return reach(y) - reach(x); })[0];
    return '<div class="grp ' + g + '"><h4 style="color:' + GC[g] + '">' + GN[g] + '</h4><div class="n">' + a.length + " bài · " + pct(a.length, posts.length) + " số bài</div>" +
      '<div class="rows">' + rw("Người xem TB / bài", nk(a.length ? r / a.length : 0)) + rw("Tương tác TB / bài", nk(a.length ? e / a.length : 0)) + rw("Tỷ lệ tương tác", pct(e, r)) +
      rw("Bài có quảng cáo", ad.length + " / " + a.length) + rw("Chi phí quảng cáo", money(sp)) + "</div>" +
      (best ? '<div class="mini" data-open="' + esc(best.id) + '" style="margin-top:10px;border-top:1px solid var(--line2)">' + miniImg(best) + '<div><div class="t">' + esc(String(best.m).slice(0, 90)) + '</div><div class="m">Bài nhiều người xem nhất · ' + nk(reach(best)) + "</div></div></div>" : "") + "</div>";
  }).join("") + "</div>";
  // dạng bài + ngày đăng
  var fm = {}; posts.forEach(function (p) { var t = (p.md && p.md.t) || "text"; var o = fm[t] || (fm[t] = { n: 0, r: 0, e: 0 }); o.n++; o.r += reach(p); o.e += eng(p); });
  var wd = [0, 0, 0, 0, 0, 0, 0].map(function () { return { n: 0, r: 0 }; }); posts.forEach(function (p) { var d = pd(p.d).getDay(); wd[d].n++; wd[d].r += reach(p); });
  var maxW = Math.max.apply(null, wd.map(function (w) { return w.n ? w.r / w.n : 0; })) || 1;
  h += '<div class="two"><div class="card pad"><h3>Theo dạng bài</h3><table class="tb"><tr><th>Dạng</th><th class="n">Bài</th><th class="n">Người xem TB</th><th class="n">Tương tác TB</th></tr>' +
    Object.keys(fm).sort(function (a, b) { return fm[b].n - fm[a].n; }).map(function (t) { var o = fm[t]; return "<tr><td>" + esc(FM[t] || t) + '</td><td class="n">' + o.n + '</td><td class="n">' + nk(o.r / o.n) + '</td><td class="n">' + nk(o.e / o.n) + "</td></tr>"; }).join("") + "</table></div>" +
    '<div class="card pad"><h3>Người xem TB theo ngày đăng</h3>' + [1, 2, 3, 4, 5, 6, 0].map(function (d) { var w = wd[d], v = w.n ? w.r / w.n : 0;
      return '<div class="mbar"><span>' + WD[d] + '</span><div class="bar"><i style="width:' + (v / maxW * 100) + '%"></i></div><b>' + (w.n ? nk(v) : "·") + "</b></div>"; }).join("") + '<p class="sm">Số bài: ' + [1, 2, 3, 4, 5, 6, 0].map(function (d) { return ["CN", "T2", "T3", "T4", "T5", "T6", "T7"][d] + " " + wd[d].n; }).join(" · ") + "</p></div></div>";
  // top bài
  var top = posts.slice().sort(function (a, b) { return reach(b) - reach(a); }).slice(0, 6);
  h += '<div class="card pad"><h3>Bài nhiều người xem nhất</h3>' + top.map(function (p) {
    return '<div class="mini" data-open="' + esc(p.id) + '">' + miniImg(p) + '<div style="flex:1;min-width:0"><div class="t">' + esc(String(p.m || "(không có chữ)").slice(0, 140)) + '</div><div class="m">' + esc(pageName(p.pg)) + " · " + ddmm(p.d) + ' · <span style="color:' + GC[p.g] + '">' + GN[p.g] + "</span>" + (p.ad ? " · Quảng cáo" : "") + '</div></div><div style="text-align:right"><b>' + nk(reach(p)) + '</b><div class="m">người xem</div></div></div>';
  }).join("") + "</div>";
  $("main").innerHTML = h; wireFilters(); wirePosts();
}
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
  var kp = [["Chi phí", money(sp)], ["Tiếp cận (cộng theo ngày)", nk(reachS)], ["Hiển thị", nk(im)], ["Nhấp", nk(cl)], ["Kết quả", nk(res)], ["Chi phí / kết quả", res ? money(sp / res) : "·"]];
  var h = '<div class="fbar">' + rangeBtn() + '<span class="sm">Quảng cáo của 2 tài khoản MANI Dental.</span></div>' +
    '<div class="kpis">' + kp.map(function (k) { return '<div class="kpi"><span>' + k[0] + "</span><b>" + k[1] + "</b></div>"; }).join("") + "</div>";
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
  $("main").innerHTML = h; wireFilters(); wirePosts();
}

/* ═════════ tài khoản ═════════ */
function account() {
  var a = auth(); if (!a) return;
  var s = $("shade");
  s.innerHTML = '<div class="sheet" role="dialog" aria-modal="true"><h3>' + esc(a.user.pic) + '</h3><p class="sub">Bài mới lấy từ Facebook 15 phút / lần (06:00 đến 22:00), số liệu đầy đủ mỗi giờ. Muốn thấy ngay bài vừa đăng: bấm nút tải lại cạnh tên. Lần lấy gần nhất: ' + esc(D && D.sync ? (D.sync.quick || D.sync.at) : "") + '.</p><p class="sm">Đăng xuất ở đây thì Report Hub, CRM, Tender Map trên trình duyệt này cũng phải đăng nhập lại.</p><div class="act"><button class="btn" id="cx">Đóng</button><button class="btn pri" id="lo">Đăng xuất</button></div></div>';
  s.hidden = false; s.onclick = function (e) { if (e.target === s) closeViewer(true); };
  $("cx").onclick = function () { closeViewer(true); };
  $("lo").onclick = function () { try { localStorage.removeItem(LS_TK); localStorage.removeItem(LS_BOOT); } catch (_) {} closeViewer(true); D = null; gate(); };
}

/* ═════════ khởi động ═════════ */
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
var MET = [
  ["er", "Tỷ lệ tương tác", "Tương tác ÷ người xem bài. Bài càng chạm đúng người quan tâm thì tỷ lệ càng cao."],
  ["rpp", "Người xem trung bình / bài", "Mức lan toả của 1 bài."],
  ["ctrp", "Tỷ lệ nhấp của bài", "Nhấp (xem ảnh, mở link, xem thêm) ÷ người xem bài."],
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
    else vd = v == null ? { k: "na", t: "Không có số liệu" } : verdict(v, bd[k], inv[k]);
    var norm = k === "fq" ? "1,5 đến 3" : bd[k] ? fmtv[k](bd[k].p50) : "·";
    return "<tr><td><b>" + esc(m[1]) + '</b><div class="m">' + esc(m[2]) + '</div></td><td class="n"><b>' + (v == null ? "·" : fmtv[k](v)) + '</b></td><td class="n">' + norm + "</td><td>" + vchip(vd) + "</td></tr>";
  }).join("");
  return '<div class="card pad"><div class="chd"><h3>Đọc nhanh chỉ số</h3><span class="sm">So với mức thường của chính trang (trung vị 12 tháng)' + (live ? "" : " · quảng cáo đang dùng số theo ngày, chờ số cả khoảng") + "</span></div>" +
    '<div class="tscroll"><table class="tb met"><tr><th>Chỉ số</th><th class="n">Khoảng này</th><th class="n">Mức thường</th><th>Đánh giá</th></tr>' + rows + "</table></div>" +
    '<p class="sm">Cao = thuộc 25% tốt nhất của trang · Khá = trên mức thường · Trung bình = dưới mức thường · Thấp = thuộc 25% kém nhất.</p></div>';
}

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
var TOPG = "all", TOPM = "reach";
function topBlock(P) {
  var f = { reach: reach, eng: eng, rate: function (p) { return reach(p) >= Math.max(30, median(P.map(reach)) * 0.5) ? rate(p) : -1; }, ad: function (p) { return p.ad && num(p.ad.re) ? -num(p.ad.sp) / num(p.ad.re) : -1e12; } }[TOPM];
  var L = P.filter(function (p) { return TOPG === "all" || grp(p) === TOPG; }).sort(function (a, b) { return f(b) - f(a); }).filter(function (p) { return f(p) > -1e11 && f(p) !== -1; }).slice(0, 5);
  var cnt = function (g) { return P.filter(function (p) { return g === "all" || grp(p) === g; }).length; };
  var tab = function (g, t) { return '<button class="ro' + (TOPG === g ? " on" : "") + '" data-tg="' + g + '">' + esc(t) + " · " + cnt(g) + "</button>"; };
  var mt = function (m, t) { return '<button class="ro' + (TOPM === m ? " on" : "") + '" data-tm="' + m + '">' + esc(t) + "</button>"; };
  return '<div class="card pad" id="topc"><div class="chd"><h3>Top bài theo chủ đề</h3></div><div class="rgrid">' + tab("all", "Tất cả") + tab("sp", "Sản phẩm") + tab("ev", "Sự kiện & đào tạo") + tab("kh", "Khác") +
    '</div><div class="rgrid" style="margin-top:6px"><span class="sm" style="align-self:center">Xếp theo</span>' + mt("reach", "Người xem") + mt("eng", "Tương tác") + mt("rate", "Tỷ lệ tương tác") + mt("ad", "Quảng cáo rẻ nhất / người") + "</div>" +
    (L.length ? '<ol class="top5">' + L.map(function (p, i) {
      var val = TOPM === "reach" ? nk(reach(p)) + " người xem" : TOPM === "eng" ? nk(eng(p)) + " tương tác" : TOPM === "rate" ? pct(eng(p), reach(p)) + " tương tác" : money(num(p.ad.sp) / num(p.ad.re)) + " / người";
      return '<li data-open="' + esc(p.id) + '"><span class="rkn">' + (i + 1) + "</span>" + miniImg(p) + '<div class="tt"><div class="t">' + esc(String(p.m || "(không có chữ)").slice(0, 110)) + '</div><div class="m">' + esc(pageName(p.pg).replace("MANI ", "")) + " · " + ddmm(p.d) + " · " + esc(FM[fmt(p)] || fmt(p)) +
        (prods(p).length ? " · " + esc(prods(p).map(function (c) { return PNAME[c]; }).join(", ")) : "") + '</div></div><b class="vv">' + val + "</b></li>"; }).join("") + "</ol>" : '<div class="empty">Không có bài trong nhóm này.</div>') + "</div>";
}

/* ═════════ so sánh định dạng ═════════ */
function formatBlock(P) {
  var F = {}; P.forEach(function (p) { var t = fmt(p), o = F[t] || (F[t] = { t: t, L: [] }); o.L.push(p); });
  var rows = Object.keys(F).map(function (t) { var L = F[t].L, r = L.map(reach); return { t: t, n: L.length, avg: r.reduce(function (a, b) { return a + b; }, 0) / L.length, med: median(r), er: L.reduce(function (s, p) { return s + eng(p); }, 0) / Math.max(1, r.reduce(function (a, b) { return a + b; }, 0)), best: L.slice().sort(function (a, b) { return reach(b) - reach(a); })[0] }; })
    .sort(function (a, b) { return b.avg - a.avg; });
  if (!rows.length) return "";
  var mx = Math.max.apply(null, rows.map(function (r) { return r.avg; }).concat([1])), mxe = Math.max.apply(null, rows.map(function (r) { return r.er; }).concat([0.0001]));
  var ok = rows.filter(function (r) { return r.n >= 2; });
  var win = ok.length >= 2 ? '<p class="win2">' + esc(FM[ok[0].t] || ok[0].t) + " đang hiệu quả nhất về lan toả: TB " + nk(ok[0].avg) + " người xem / bài" + (ok[ok.length - 1] ? ", gấp " + (ok[0].avg / Math.max(1, ok[ok.length - 1].avg)).toFixed(1).replace(".", ",") + " lần " + esc(FM[ok[ok.length - 1].t] || ok[ok.length - 1].t) : "") + ".</p>" : "";
  return '<div class="card pad"><div class="chd"><h3>So sánh định dạng bài</h3><span class="sm">Trung vị ít bị 1 bài đột biến kéo lệch</span></div>' + win +
    '<div class="tscroll"><table class="tb fmt"><tr><th>Định dạng</th><th class="n">Bài</th><th class="w">Người xem TB / bài</th><th class="n">Trung vị</th><th class="w">Tỷ lệ tương tác</th><th>Bài tốt nhất</th></tr>' +
    rows.map(function (r) { return "<tr><td><b>" + esc(FM[r.t] || r.t) + '</b></td><td class="n">' + r.n + '</td><td class="w"><div class="cbar"><i style="width:' + (r.avg / mx * 100) + '%"></i></div><b>' + nk(r.avg) + '</b></td><td class="n">' + nk(r.med) +
      '</td><td class="w"><div class="cbar"><i style="width:' + (r.er / mxe * 100) + '%;background:#B8651A"></i></div><b>' + pctS(r.er) + '</b></td><td><div class="mini0" data-open="' + esc(r.best.id) + '" style="cursor:pointer">' + miniImg(r.best) + '<div class="m">' + nk(reach(r.best)) + " người xem · " + ddmm(r.best.d) + "</div></div></td></tr>"; }).join("") +
    "</table></div>" + (rows.some(function (r) { return r.n < 2; }) ? '<p class="sm">Định dạng chỉ có 1 bài chưa đủ để kết luận.</p>' : "") + "</div>";
}

/* ═════════ màn SẢN PHẨM ═════════ */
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
    h += '<h3 class="sec">' + SPEC[sp] + '</h3><div class="pgrid">' + G.map(function (x) {
      var L = by[x[0]] || [], r = L.reduce(function (s, p) { return s + reach(p); }, 0), e = L.reduce(function (s, p) { return s + eng(p); }, 0);
      var ad = L.filter(function (p) { return p.ad; }), asp = ad.reduce(function (s, p) { return s + num(p.ad.sp); }, 0), are = ad.reduce(function (s, p) { return s + num(p.ad.re); }, 0), an = ad.reduce(function (s, p) { return s + num(p.ad.n); }, 0);
      var best = L.slice().sort(function (a, b) { return reach(b) - reach(a); })[0];
      if (!L.length) return '<div class="pcard empty0"><b>' + esc(x[2]) + '</b><span class="sm">Chưa có bài trong khoảng này</span></div>';
      return '<button class="pcard' + (PROD_OPEN === x[0] ? " on" : "") + '" data-pc="' + x[0] + '"><b>' + esc(x[2]) + '</b><div class="pk"><div><span>Bài</span><b>' + L.length + '</b></div><div><span>Người xem TB</span><b>' + nk(r / L.length) + "</b>" + vchip(verdict(r / L.length, bdr)) + '</div><div><span>Tỷ lệ tương tác</span><b>' + pct(e, r) + "</b>" + vchip(verdict(r ? e / r : null, bd)) + "</div>" +
        (ad.length ? '<div><span>Chi phí QC · MIR</span><b>' + money(asp) + "</b><em>MIR " + (are ? pctS(an / are) : "·") + "</em></div>" : '<div><span>Quảng cáo</span><b>·</b><em>Chưa chạy</em></div>') + "</div>" +
        (best ? '<div class="pbest">' + miniImg(best) + '<span class="m">Tốt nhất: ' + nk(reach(best)) + " người xem · " + ddmm(best.d) + "</span></div>" : "") + "</button>";
    }).join("") + "</div>";
    if (PRODS.some(function (x) { return x[1] === sp && x[0] === PROD_OPEN; })) h += prodList(by[PROD_OPEN] || [], PNAME[PROD_OPEN]);
  });
  if (unk.length) h += '<h3 class="sec">Bài sản phẩm chưa nhận ra nhóm · ' + unk.length + "</h3>" + '<div class="card pad">' + unk.slice(0, 12).map(function (p) { return '<div class="mini" data-open="' + esc(p.id) + '">' + miniImg(p) + '<div style="flex:1;min-width:0"><div class="t">' + esc(String(p.m || "").slice(0, 140)) + '</div><div class="m">' + ddmm(p.d) + " · " + nk(reach(p)) + " người xem</div></div></div>"; }).join("") + '<p class="sm">Bài không ghi tên sản phẩm cụ thể. Ghi rõ tên (JIZAI, DIA-BURS, Manipler…) trong nội dung để app tự xếp đúng nhóm.</p></div>';
  h += '<p class="sm">Nhóm sản phẩm theo bảng 15 nhóm sản phẩm MMH dùng chung với hệ thống theo dõi thầu. App nhận ra nhóm qua tên sản phẩm trong nội dung bài.</p>';
  $("main").innerHTML = h; wireFilters(); wirePosts();
  document.querySelectorAll("[data-pc]").forEach(function (b) { b.onclick = function () { SUBJ = b.getAttribute("data-pc"); renderProd(); window.scrollTo(0, 0); }; });
  document.querySelectorAll("[data-sj]").forEach(function (b) { b.onclick = function () { SUBJ = b.getAttribute("data-sj"); renderProd(); window.scrollTo(0, 0); }; });
}
function prodList(L, name) {
  L = L.slice().sort(function (a, b) { return reach(b) - reach(a); });
  return '<div class="card pad plist"><div class="chd"><h3>' + esc(name) + " · " + L.length + ' bài</h3><span class="sm">Xếp theo người xem</span></div>' + L.map(function (p) {
    return '<div class="mini" data-open="' + esc(p.id) + '">' + miniImg(p) + '<div style="flex:1;min-width:0"><div class="t">' + esc(String(p.m || "").slice(0, 140)) + '</div><div class="m">' + esc(pageName(p.pg).replace("MANI ", "")) + " · " + ddmm(p.d) + " · " + esc(FM[fmt(p)] || fmt(p)) + (p.ad ? " · QC " + money(p.ad.sp) : "") + '</div></div><div style="text-align:right"><b>' + nk(reach(p)) + '</b><div class="m">' + pct(eng(p), reach(p)) + " tương tác</div></div></div>"; }).join("") + "</div>";
}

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
  return '<div class="card pad sjt"><div class="chd"><h3>' + esc(title) + "</h3>" + (note ? '<span class="sm">' + esc(note) + "</span>" : "") + '</div><table class="tb sj"><tr><th>Nhóm</th><th class="n">Bài</th><th class="w">Người xem (trung vị)</th><th class="w">Tỷ lệ tương tác</th></tr>' +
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
    T.push(["up", "Ưu tiên " + (FM[bf.k] || bf.k).toLowerCase() + ": trung vị " + nk(bf.med) + " người xem / bài" + (wf ? ", gấp " + xTimes(bf.med, wf.med) + " lần " + (FM[wf.k] || wf.k).toLowerCase() : "") + "."]); }
  else { var FA = dimRows(A, fmt), ba = bestRow(FA, 3); if (ba && !F.some(function (r) { return r.k === ba.k; })) T.push(["mid", "Nhóm này chưa có bài dạng " + (FM[ba.k] || ba.k).toLowerCase() + ", trong khi đây là định dạng lan toả tốt nhất của trang (trung vị " + nk(ba.med) + " người xem)."]); }
  if (s.indexOf("a:") < 0) {
    var G = dimRows(S, angOf), bg = bestRow(G); if (bg && bg.k !== "khac") T.push(["up", "Góc nội dung hiệu quả nhất: " + ANAME[bg.k].toLowerCase() + " (trung vị " + nk(bg.med) + " người xem, " + pctS(bg.er) + " tương tác)."]);
    var GA = dimRows(A, angOf), have = {}; G.forEach(function (r) { have[r.k] = r.n; });
    GA.filter(function (r) { return r.k !== "khac" && r.n >= 3 && r.med >= a.med * 1.15 && (have[r.k] || 0) <= 1; }).slice(0, 2).forEach(function (r) {
      T.push(["mid", "Thử góc " + ANAME[r.k].toLowerCase() + ": trên toàn trang trung vị " + nk(r.med) + " người xem (gấp " + xTimes(r.med, a.med) + " lần mức chung), nhóm này mới có " + (have[r.k] || 0) + " bài."]); });
  }
  var W = dimRows(S, function (p) { return WD[pd(p.d).getDay()]; }), bw = bestRow(W);
  var H = dimRows(S, slotOf), bh = bestRow(H);
  if (bw || bh) T.push(["up", "Thời điểm đăng tốt nhất của nhóm này: " + [bw ? bw.k.toLowerCase() + " (trung vị " + nk(bw.med) + ")" : "", bh ? "khung " + bh.k.toLowerCase() + " (trung vị " + nk(bh.med) + ")" : ""].filter(Boolean).join(", ") + "."]);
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
  var nm = function (o, f) { return o.map(function (r) { return { nhom: f(r.k), bai: r.n, nguoi_xem_trung_vi: Math.round(r.med), ty_le_tuong_tac_pct: r1(r.er * 100) }; }); };
  var lite = function (p) { return { ngay: ddmm(p.d), thu: WD[pd(p.d).getDay()], gio: pd(p.d).getHours(), dinh_dang: FM[fmt(p)] || fmt(p), goc: angOf(p).map(function (k) { return ANAME[k]; }), san_pham: prods(p).map(function (c) { return PNAME[c]; }),
    noi_dung: String(p.m || "").replace(/\s+/g, " ").slice(0, 160), nguoi_xem: reach(p), ty_le_tuong_tac_pct: reach(p) ? r1(eng(p) * 100 / reach(p)) : 0, quang_cao_chi_phi: p.ad ? num(p.ad.sp) : 0 }; };
  var x = statOf(S), a = statOf(A), byR = S.slice().sort(function (p, q) { return reach(q) - reach(p); });
  var o = { nhom_phan_tich: subjName(s), so_bai: S.length, nguoi_xem_trung_vi: Math.round(x.med), ty_le_tuong_tac_pct: r1(x.er * 100),
    toan_trang: { so_bai: A.length, nguoi_xem_trung_vi: Math.round(a.med), ty_le_tuong_tac_pct: r1(a.er * 100) },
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
function renderSubj() {
  var s = SUBJ, rg = RG(), A = postsIn({ allG: true, allAd: true, noQ: true }).filter(function (p) { return p.m != null; }), S = A.filter(function (p) { return inSubj(p, s); });
  var x = statOf(S), a = statOf(A), Q = subjMsgs(s, rg);
  var bdr = band(baseFor(function (b) { return b.v > 0; }).map(function (b) { return b.v; })), bd = band(baseFor(function (b) { return b.v > 0; }).map(bER));
  var ad = S.filter(function (p) { return p.ad; }), asp = ad.reduce(function (t, p) { return t + num(p.ad.sp); }, 0), are = ad.reduce(function (t, p) { return t + num(p.ad.re); }, 0), an = ad.reduce(function (t, p) { return t + num(p.ad.n); }, 0);
  var h = warnBox() + '<div class="sjhd"><button class="lk" id="sj-back">‹ Tất cả chủ đề và sản phẩm</button><h2>' + esc(subjName(s)) + '</h2><div class="fbar">' + rangeBtn() + '<div class="seg">' + segBtn("page", "all", "Cả 2 trang") + Object.keys(D.pages || {}).map(function (id) { return segBtn("page", id, pageName(id).replace("MANI ", "")); }).join("") + "</div>" +
    (U.rk !== "all" ? '<button class="btn" id="sj-all">Xem toàn bộ lịch sử</button>' : "") + "</div></div>";
  if (!S.length) { $("main").innerHTML = h + '<div class="empty">Chưa có bài thuộc nhóm này trong ' + esc(rg.label.toLowerCase()) + ". Chọn khoảng dài hơn.</div>"; wireFilters(); wireSubj(s, rg, S, A, Q); return; }
  var tm = x.med / Math.max(1, a.med);
  h += '<div class="kpis k6">' +
    '<div class="kpi"><span>Bài đăng</span><b>' + S.length + '</b><em class="mut">' + pct(S.length, A.length) + " số bài của trang</em></div>" +
    '<div class="kpi"><span>Người xem trung vị / bài</span><b>' + nk(x.med) + "</b>" + vchip(verdict(x.med, bdr)) + (tm >= 0.95 && tm <= 1.05 ? '<em class="mut">Ngang mức chung của trang</em>' : '<em class="' + (tm >= 1 ? "up" : "down") + '">' + (tm >= 1 ? "gấp " + xTimes(x.med, a.med) + " lần" : "bằng " + Math.round(tm * 100) + "%") + " mức chung của trang</em>") + "</div>" +
    '<div class="kpi"><span>Tỷ lệ tương tác</span><b>' + pctS(x.er) + "</b>" + vchip(verdict(x.er, bd)) + '<em class="mut">Trang: ' + pctS(a.er) + "</em></div>" +
    '<div class="kpi"><span>Tổng người xem · tương tác</span><b>' + nk(x.reach) + '</b><em class="mut">' + nk(x.eng) + " tương tác</em></div>" +
    '<div class="kpi"><span>Quảng cáo theo bài</span><b>' + (ad.length ? money(asp) : "·") + '</b><em class="mut">' + (ad.length ? ad.length + " bài · MIR " + (are ? pctS(an / are) : "·") : "Chưa chạy") + "</em></div>" +
    '<div class="kpi"><span>Khách nhắn hỏi</span><b>' + (Q && Q.L ? Q.L.length : "·") + '</b><em class="mut">' + (Q && Q.L ? Q.hi + " nhu cầu cao" : Q && Q.wait ? "Đang đọc…" : "Không áp dụng") + "</em></div></div>";
  var T = subjTips(S, A, s, Q, rg);
  h += '<div class="card pad ins sjtip"><div class="chd"><h3>Đánh giá và gợi ý từ số liệu</h3></div><ul>' + T.map(function (t) { return '<li class="v-' + t[0] + '">' + esc(t[1]) + "</li>"; }).join("") + "</ul></div>";
  h += subjAICard(s, rg);
  var mo = {}; S.forEach(function (p) { var m = String(p.d).slice(0, 7); (mo[m] = mo[m] || []).push(p); });
  var mk = Object.keys(mo).sort(); if (mk.length) { var m0 = mk[0], m1 = mk[mk.length - 1]; mk = []; for (var yy = +m0.slice(0, 4), mm = +m0.slice(5, 7); yy * 100 + mm <= +m1.replace("-", ""); mm = mm === 12 ? (yy++, 1) : mm + 1) { var kk = yy + "-" + p2(mm); mk.push(kk); mo[kk] = mo[kk] || []; } }
  var mfmt = function (k) { return k.slice(5, 7) + "/" + k.slice(2, 4); };
  if (mk.length >= 2) h += '<div class="two"><div class="card pad"><div class="chd"><h3>Số bài theo tháng</h3><b>' + S.length + "</b></div>" + barChart(mk, mk.map(function (k) { return mo[k].length; }), mfmt, "bài", false, "#5A84A6") + '</div><div class="card pad"><div class="chd"><h3>Người xem trung vị theo tháng</h3></div>' + barChart(mk, mk.map(function (k) { return median(mo[k].map(reach)); }), mfmt, "người xem", false, "#2F6DA8") + "</div></div>";
  var tabs = [dimTable("Theo định dạng", dimRows(S, fmt), function (k) { return FM[k] || k; })];
  if (s.indexOf("a:") === 0) tabs.push(dimTable("Theo nhóm sản phẩm", dimRows(S.filter(function (p) { return prods(p).length; }), function (p) { return prods(p); }), function (k) { return PNAME[k] || k; }));
  else tabs.push(dimTable("Theo góc nội dung", dimRows(S, angOf), function (k) { return ANAME[k]; }, "1 bài có thể thuộc nhiều góc"));
  if (s.indexOf("g:") === 0 && s !== "g:sp") tabs.push(dimTable("Theo nhóm sản phẩm", dimRows(S.filter(function (p) { return prods(p).length; }), function (p) { return prods(p); }), function (k) { return PNAME[k] || k; }));
  tabs.push(dimTable("Theo ngày trong tuần", dimRows(S, function (p) { return WD[pd(p.d).getDay()]; }, WD.slice(1).concat([WD[0]])), String));
  tabs.push(dimTable("Theo khung giờ đăng", dimRows(S, slotOf, ["Sáng (6–11h)", "Trưa (11–14h)", "Chiều (14–18h)", "Tối (18–22h)", "Đêm (22–24h)", "Đêm (0–6h)"]), String));
  tabs.push(dimTable("Theo độ dài nội dung", dimRows(S, lenOf, ["Ngắn (< 300 ký tự)", "Vừa (300–800 ký tự)", "Dài (> 800 ký tự)"]), String));
  tabs.push(dimTable("Quảng cáo và tự nhiên", dimRows(S, function (p) { return p.ad ? "Có chạy quảng cáo" : "Tự nhiên"; }), String, "Người xem gồm cả lượt từ quảng cáo"));
  h += '<div class="sjg">' + tabs.join("") + "</div>";
  var byR = S.slice().sort(function (p, q) { return reach(q) - reach(p); }), li = function (p, i) { return '<li data-open="' + esc(p.id) + '"><span class="rkn">' + (i + 1) + "</span>" + miniImg(p) + '<div class="tt"><div class="t">' + esc(String(p.m || "(không có chữ)").slice(0, 120)) + '</div><div class="m">' + esc(pageName(p.pg).replace("MANI ", "")) + " · " + ddmm(p.d) + " · " + esc(FM[fmt(p)] || fmt(p)) + " · " + esc(angOf(p).map(function (k) { return ANAME[k]; }).join(", ")) + '</div></div><b class="vv">' + nk(reach(p)) + '<span class="m"> người xem · ' + pctS(rate(p)) + "</span></b></li>"; };
  h += '<div class="two"><div class="card pad"><h3>Bài hiệu quả nhất</h3><ol class="top5">' + byR.slice(0, 5).map(li).join("") + "</ol></div>" +
    (byR.length > 6 ? '<div class="card pad"><h3>Bài ít người xem nhất</h3><ol class="top5">' + byR.slice(-3).reverse().map(li).join("") + "</ol></div>" : "") + "</div>";
  if (Q && Q.L && Q.L.length) h += '<div class="card pad"><div class="chd"><h3>Khách nhắn hỏi gì về nhóm này · ' + Q.L.length + ' cuộc trò chuyện</h3><button class="lk" id="sj-msg">Mở Tin nhắn ›</button></div>' +
    hbars(Q.asp.map(function (y) { return [y[0], y[1], aspName(y[0]), ASPC[y[0]]]; }), "#5A84A6", "sja") +
    (Q.kw.length ? '<div class="kwc">' + Q.kw.map(function (w) { return '<span class="kw">' + esc(w[0]) + " <b>" + w[1] + "</b></span>"; }).join("") + "</div>" : "") +
    (Q.dt.length ? '<ul class="sjdt">' + Q.dt.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>" : "") + "</div>";
  h += '<details class="card pad sjall"><summary>Tất cả ' + S.length + " bài của nhóm</summary>" + prodList(S, subjName(s)).replace('<div class="card pad plist">', '<div class="plist">') + "</details>";
  $("main").innerHTML = h; wireFilters(); wirePosts(); wireSubj(s, rg, S, A, Q);
}
function wireSubj(s, rg, S, A, Q) {
  var b = $("sj-back"); if (b) b.onclick = function () { SUBJ = ""; renderProd(); window.scrollTo(0, 0); };
  b = $("sj-all"); if (b) b.onclick = function () { U.rk = "all"; saveUI(); render(); };
  b = $("sj-ai"); if (b) b.onclick = function () { subjAI(s, rg, S, A, Q, false); renderProd(); };
  b = $("sj-re"); if (b) b.onclick = function () { subjAI(s, rg, S, A, Q, true); renderProd(); };
  b = $("sj-msg"); if (b) b.onclick = function () { MSG.f = s.indexOf(":") < 0 ? "p:" + s : "all"; setView("msg"); };
}
function subjCards(P) {
  var A = P, a = statOf(A);
  var card = function (s, title, sub) { var L = A.filter(function (p) { return inSubj(p, s); }), x = statOf(L);
    if (!L.length) return '<div class="pcard empty0 sjc"><b>' + esc(title) + '</b><span class="sm">Chưa có bài</span></div>';
    return '<button class="pcard sjc" data-sj="' + s + '"><b>' + esc(title) + '</b><div class="pk"><div><span>Bài</span><b>' + L.length + '</b></div><div><span>Người xem trung vị</span><b>' + nk(x.med) + '</b><em>' + (x.med >= a.med ? "gấp " + xTimes(x.med, a.med) : Math.round(x.med * 100 / Math.max(1, a.med)) + "%") + ' mức chung</em></div><div><span>Tương tác</span><b>' + pctS(x.er) + "</b></div></div>" + (sub ? '<span class="sm">' + esc(sub) + "</span>" : "") + "</button>"; };
  return '<h3 class="sec">Phân tích theo chủ đề</h3><div class="pgrid">' + ["sp", "ev", "kh"].map(function (g) { return card("g:" + g, GN[g]); }).join("") + "</div>" +
    '<h3 class="sec">Phân tích theo góc nội dung</h3><div class="pgrid">' + ANG.map(function (x) { return card("a:" + x[0], x[1]); }).join("") + card("a:khac", ANAME.khac, "Bài không thuộc góc nào ở trên") + "</div>" +
    '<p class="sm">Bấm 1 thẻ để xem thống kê đầy đủ, đánh giá hiệu quả và gợi ý chủ đề, định dạng, thời điểm đăng. Góc nội dung app tự nhận qua chữ trong bài.</p>';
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
var SUMSORT = "reach";
function renderSum() {
  var rg = RG(), pr = { from: rg.pf, to: rg.pt };
  var P = postsIn({ allG: true, allAd: true, noQ: true }), PP = postsIn({ allG: true, allAd: true, noQ: true, r: pr });
  var A = adsIn(rg), AP = adsIn(pr), R = pageRows(), RP = prevPageRows(), okP = covers(RP, rg.pf, rg.pt);
  var sum = function (a, f) { return a.reduce(function (s, x) { return s + f(x); }, 0); };
  var sp = sumCol(A, 4), spP = sumCol(AP, 4), im = sumCol(A, 7), imP = sumCol(AP, 7), cl = sumCol(A, 9), clP = sumCol(AP, 9), res = sumCol(A, 10), resP = sumCol(AP, 10);
  var rc = sum(P, reach), rcP = sum(PP, reach), en = sum(P, eng), enP = sum(PP, eng);
  var pv = sumCol(R, 6), pvP = okP ? sumCol(RP, 6) : null, fl = sumCol(R, 3), flP = okP ? sumCol(RP, 3) : null;
  var hasPrevPosts = D.from <= rg.pf;
  var h = warnBox() + '<div class="fbar">' + rangeBtn() + '<div class="seg">' + segBtn("page", "all", "Cả 2 trang") + Object.keys(D.pages || {}).map(function (id) { return segBtn("page", id, pageName(id).replace("MANI ", "")); }).join("") + "</div>" +
    '<span class="sm">So với kỳ trước: ' + dmy(rg.pf) + " - " + dmy(rg.pt) + "</span></div>";
  // ① các con số chính
  h += '<div class="kpis k8">' +
    kpiTile("Bài đăng", n0(P.length), P.length, hasPrevPosts ? PP.length : null, "Số bài đã đăng trong khoảng thời gian chọn.") +
    km(kpiTile("Người xem bài", nk(rc), rc, hasPrevPosts ? rcP : null, "Cộng số người xem của từng bài (1 người xem 2 bài được tính 2 lần).")) +
    kpiTile("Tương tác", nk(en), en, hasPrevPosts ? enP : null, "Cảm xúc + bình luận + chia sẻ của các bài.") +
    km(kpiTile("Tỷ lệ tương tác", pct(en, rc), rc ? en / rc : 0, hasPrevPosts && rcP ? enP / rcP : null, "Tương tác ÷ người xem bài. Trên 5% là tốt với trang chuyên ngành.")) +
    kpiTile("Người xem trang", nk(pv), pv, pvP, "Số người xem nội dung của trang mỗi ngày, cộng các ngày.") +
    km(kpiTile("Theo dõi mới", n0(fl), fl, flP, "Số người mới theo dõi trang.")) +
    km(kpiTile("Chi phí quảng cáo", money(sp), sp, AP.length || D.from <= rg.pf ? spP : null, "Tổng chi phí 2 tài khoản quảng cáo trong khoảng.")) +
    (function () { var S = adSum(rg, function () { if (U.view === "sum") renderSum(); }), n0x = 0, rex = 0;
      if (S) { S.camps.forEach(function (c) { n0x += num(c.n); }); (S.acct.length ? S.acct : S.camps).forEach(function (c) { rex += num(c.re); }); }
      return kpiTile("MIR quảng cáo", S ? (rex ? pctS(n0x / rex) : "·") : "…", 0, null, "Kết quả ÷ người tiếp cận của quảng cáo trong khoảng (KPI MMH C17-01 / C17-02). Tiếp cận lấy thẳng từ Meta, không đếm trùng."); })() +
    kpiTile("Chi phí / nhấp", cl ? money(sp / cl) : "·", cl ? sp / cl : 0, clP ? spP / clP : null, "Giá trung bình cho 1 lượt nhấp. Càng thấp càng tốt.", 1) +
    kpiTile("Kết quả quảng cáo", n0(res), res, resP || null, "Số kết quả theo mục tiêu từng chiến dịch (tin nhắn, khách để lại thông tin, nhấp…).") + "</div>" + moreKpi(6);
  var IN = insights(P, PP, rg);
  if (P.length) h += digestCard(rg, "", IN);
  h += askCard(rg);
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
  function xTimes(v, base) { if (!base || !v) return ""; var x = v / base; return x >= 1.05 ? "×" + x.toFixed(1).replace(".", ",") + " so với bài trung vị" : ""; }
  function hiPost(lab, p, big, sub) { if (!p) return "";
    var img = p.md && (p.md.p || (p.md.im || [])[0]);
    return '<button class="best" data-open="' + esc(p.id) + '"><div class="bimg">' + (img ? '<img loading="lazy" src="' + esc(img) + '" alt="">' : '<div class="ph0"></div>') + "</div>" +
      '<div class="bbody"><span class="blab">' + ic("trophy", 13) + esc(lab) + "</span><b>" + big + '</b><span class="bsub">' + esc(sub) + '</span><span class="bmsg">' + esc(String(p.m || "(không có chữ)").slice(0, 90)) + "</span>" +
      '<span class="bmeta">' + esc(pageName(p.pg).replace("MANI ", "")) + " · " + ddmm(p.d) + ' · <i class="dot" style="background:' + GC[p.g] + '"></i>' + GN[p.g] + "</span></div></button>"; }
  var hi = hiPost("Nhiều người xem nhất", byReach, byReach ? nk(reach(byReach)) + " người xem" : "", byReach ? xTimes(reach(byReach), mR) : "") +
    hiPost("Hấp dẫn nhất", byRate, byRate ? pct(eng(byRate), reach(byRate)) + " tương tác" : "", byRate ? (mRate ? "Trung vị các bài: " + pct(mRate * 100, 100) : "") + " · " + nk(reach(byRate)) + " người xem" : "") +
    (org && org !== byReach ? hiPost("Lan toả tự nhiên tốt nhất", org, nk(reach(org)) + " người xem", "Không chạy quảng cáo") : "") +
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
  var B = bucket(days, rg);
  h += fold("sum-trend", "Diễn biến và bản đồ bài", "Theo " + B.unit + " · mỗi chấm là 1 bài",
    '<div class="three">' + chartCard("Người xem trang", B, 0, "người xem") + chartCard("Tương tác trên trang", B, 1, "tương tác") + chartCard("Chi phí quảng cáo", B, 2, "đ", 1) + "</div>" +
    '<div class="card pad mapc"><div class="chd"><h3>Bản đồ bài đăng</h3><span class="sm">Mỗi chấm là 1 bài. Phải = nhiều người xem, trên = tương tác tốt. Bấm chấm để xem bài.</span></div>' + scatter(P, mR, mRate) +
    '<div class="legend">' + ["sp", "ev", "kh"].map(function (g) { return '<span><i style="background:' + GC[g] + '"></i>' + GN[g] + "</span>"; }).join("") + '<span><i class="ring"></i>Có quảng cáo</span></div></div>');
  h += fold("sum-rank", "Xếp hạng bài và chiến dịch", "Bấm tiêu đề cột để xếp",
    '<div class="card pad"><div class="chd"><h3>Xếp hạng bài đăng</h3><span class="sm">Bấm tiêu đề cột để xếp</span></div>' + rankTable(P, mR) + "</div>" +
    '<div class="card pad"><div class="chd"><h3>Xếp hạng chiến dịch quảng cáo</h3><span class="sm">Nhóm theo mục tiêu, trong nhóm xếp chi phí / kết quả rẻ nhất trước</span></div>' + campTable(cs, bestBy) + "</div>");
  h += fold("sum-help", "Cách đọc chỉ số", "Trung vị, mức thường, MIR, tần suất… nghĩa là gì", helpHtml(), true);
  $("main").innerHTML = h; wireFilters(); wirePosts(); wireDigest(); wireAsk();
  document.querySelectorAll("[data-tg]").forEach(function (b) { b.onclick = function () { TOPG = b.getAttribute("data-tg"); var y = window.scrollY; renderSum(); window.scrollTo(0, y); }; });
  document.querySelectorAll("[data-tm]").forEach(function (b) { b.onclick = function () { TOPM = b.getAttribute("data-tm"); var y = window.scrollY; renderSum(); window.scrollTo(0, y); }; });
  document.querySelectorAll("[data-ss]").forEach(function (t) { t.onclick = function () { SUMSORT = t.getAttribute("data-ss"); var y = window.scrollY; renderSum(); window.scrollTo(0, y); }; });
  var mb = $("rkmore"); if (mb) mb.onclick = function () { document.querySelectorAll(".rk tr.more").forEach(function (r) { r.classList.remove("more"); }); mb.remove(); };
}
function scatter(P, mR, mRate) {
  if (!P.length) return '<div class="empty">Chưa có bài.</div>';
  var W = 760, H = 300, pl = 46, pr = 14, pt = 26, pb = 30;
  var maxX = Math.max.apply(null, P.map(reach).concat([1])), maxY = Math.max.apply(null, P.map(rate).concat([0.01])) * 1.08;
  var sx = function (v) { return pl + (W - pl - pr) * Math.sqrt(v / maxX); }, sy = function (v) { return pt + (H - pt - pb) * (1 - v / maxY); };   // trục ngang căn bậc hai: bài ít người xem không bị dồn
  var g = "";
  [0.25, 0.5, 1].forEach(function (f) { var v = maxX * f; g += '<line x1="' + sx(v) + '" x2="' + sx(v) + '" y1="' + pt + '" y2="' + (H - pb) + '" stroke="#EEF1F5"/><text x="' + sx(v) + '" y="' + (H - 12) + '" text-anchor="middle" class="ax">' + nk(v) + "</text>"; });
  [0.5, 1].forEach(function (f) { var v = maxY * f; g += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + sy(v) + '" y2="' + sy(v) + '" stroke="#EEF1F5"/><text x="' + (pl - 6) + '" y="' + (sy(v) + 3.5) + '" text-anchor="end" class="ax">' + pct(v * 100, 100) + "</text>"; });
  g += '<line x1="' + sx(mR) + '" x2="' + sx(mR) + '" y1="' + pt + '" y2="' + (H - pb) + '" stroke="#97A4AF" stroke-dasharray="4 4"/><line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + sy(mRate) + '" y2="' + sy(mRate) + '" stroke="#97A4AF" stroke-dasharray="4 4"/>';
  g += '<text x="' + (W - pr - 4) + '" y="' + (pt + 12) + '" text-anchor="end" class="qd">Lan rộng và hấp dẫn</text><text x="' + (pl + 8) + '" y="' + (pt + 12) + '" class="qd">Ít người xem, tương tác tốt</text>' +
    '<text x="' + (W - pr - 4) + '" y="' + (H - pb - 6) + '" text-anchor="end" class="qd">Nhiều người xem, ít tương tác</text><text x="' + (pl + 6) + '" y="' + (H - pb - 6) + '" class="qd">Cần xem lại</text>';
  g += '<text x="' + (W - pr) + '" y="' + (H - 1) + '" text-anchor="end" class="ax">Người xem →</text><text x="' + pl + '" y="12" class="ax">↑ Tỷ lệ tương tác</text>';
  var dots = P.slice().sort(function (a, b) { return reach(b) - reach(a); }).map(function (p) {
    return '<g class="dt" data-open="' + esc(p.id) + '" data-tip="' + esc(String(p.m || "").slice(0, 60) + " · " + n0(reach(p)) + " người xem · " + pct(eng(p), reach(p)) + " tương tác") + '"><circle cx="' + sx(reach(p)) + '" cy="' + sy(rate(p)) + '" r="14" fill="transparent"/>' +
      '<circle cx="' + sx(reach(p)) + '" cy="' + sy(rate(p)) + '" r="5.5" fill="' + GC[p.g] + '" stroke="' + (p.ad ? "#1F3442" : "#fff") + '" stroke-width="2"/></g>'; }).join("");
  return '<svg class="chart sc" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Bản đồ bài đăng">' + g + dots + "</svg>";
}
function rankTable(P, mR) {
  var col = { reach: reach, eng: eng, rate: rate, sp: function (p) { return p.ad ? num(p.ad.sp) : -1; }, cpr: function (p) { return p.ad && num(p.ad.re) ? -num(p.ad.sp) / num(p.ad.re) : -1e12; } };
  var L = P.slice().sort(function (a, b) { return col[SUMSORT](b) - col[SUMSORT](a); });
  var max = Math.max.apply(null, P.map(reach).concat([1]));
  var th = function (k, t, cls) { return '<th class="' + (cls || "n") + (SUMSORT === k ? " on" : "") + '" data-ss="' + k + '">' + t + (SUMSORT === k ? " ↓" : "") + "</th>"; };
  return '<div class="tscroll"><table class="tb rk"><tr><th>#</th><th>Bài</th>' + th("reach", "Người xem", "n w") + th("eng", "Tương tác") + th("rate", "Tỷ lệ") + th("sp", "Chi phí QC") + th("cpr", "Chi phí / người tiếp cận") + "</tr>" +
    L.map(function (p, i) { var r = reach(p), x = mR ? r / mR : 0;
      return '<tr data-open="' + esc(p.id) + '"' + (i >= 15 ? ' class="more"' : "") + '><td class="rkn">' + (i + 1) + '</td><td class="pt"><div class="mini0">' + miniImg(p) + '<div><div class="t">' + esc(String(p.m || "(không có chữ)").slice(0, 80)) + '</div><div class="m">' + esc(pageName(p.pg).replace("MANI ", "")) + " · " + ddmm(p.d) + ' · <i class="dot" style="background:' + GC[p.g] + '"></i>' + GN[p.g] + (p.ad ? ' · <span class="tg ad">QC</span>' : "") + "</div></div></div></td>" +
        '<td class="n w"><div class="cbar"><i style="width:' + (r / max * 100) + '%"></i></div><b>' + nk(r) + "</b>" + (x >= 1.5 ? '<span class="up2">×' + x.toFixed(1).replace(".", ",") + "</span>" : "") + "</td>" +
        '<td class="n">' + nk(eng(p)) + '</td><td class="n">' + pct(eng(p), r) + '</td><td class="n">' + (p.ad ? money(p.ad.sp) : "·") + '</td><td class="n">' + (p.ad && num(p.ad.re) ? money(num(p.ad.sp) / num(p.ad.re)) : "·") + "</td></tr>"; }).join("") +
    "</table></div>" + (L.length > 15 ? '<button class="btn" id="rkmore">Xem thêm ' + (L.length - 15) + " bài</button>" : "") + '<p class="sm">×n = gấp n lần số người xem của bài trung vị trong khoảng.</p>';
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
    api("spMsgs", { from: rg.from, to: rg.to }).then(function (r) { MSG.busy = false; if (r && r.ok) { MSG.key = k; MSG.d = r; } else MSG.err = (r && r.error) || "Chưa đọc được tin nhắn."; if (U.view === "msg") paintKeep(); else if (U.view === "prod" && SUBJ) { var y = window.scrollY; renderProd(); window.scrollTo(0, y); } },
      function (e) { MSG.busy = false; MSG.err = e.message; if (U.view === "msg") renderMsg(); }); }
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
function nv(t) { return String(t || "").replace(/(^|[\s;,.(])(T|t)rang( đã| chưa| vẫn| cũng| có| không)?( trả lời| phản hồi| hướng dẫn| gửi| xác nhận| giải thích| chỉ| báo| tư vấn| hỏi| cung cấp| mời| đề nghị| hẹn| nhắc| chuyển| ghi nhận| hứa)/g,
  function (_, a, T, b, v) { return a + (T === "T" ? "Nhân viên" : "nhân viên") + (b || "") + v; }); }
function withName(t, c) { t = nv(t); return c.nm ? t.replace(/\[khách\]/g, c.nm.split(" ").slice(-1)[0]) : t; }
function srcK(c) { return (c.src && c.src.k) || ""; }
function cnt(L, f) { var o = {}; L.forEach(function (c) { [].concat(f(c) || []).forEach(function (k) { if (k == null) return; o[k] = (o[k] || 0) + 1; }); }); return o; }
function top(o, n) { return Object.keys(o).map(function (k) { return [k, o[k]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, n || 99); }
function kwKey(w) { return nkey(w).replace(/\s+/g, " ").trim(); }
/** Khách quan tâm gì: tóm tắt theo sản phẩm + bảng sản phẩm × khía cạnh + từ khoá + loại khách */
function interestBlock(L) {
  var A = L.filter(function (c) { return c.ai && c.ai.v2; });
  if (!A.length) return '<div class="card pad"><h3>Khách quan tâm gì</h3><p class="sm">Claude đang phân tích lại các cuộc trò chuyện theo cách mới (khía cạnh, từ khoá, nguồn). Xong trong vài lượt cập nhật.</p></div>';
  var asp = cnt(A, function (c) { return c.ai.asp; }), aspT = top(asp);
  var PA = {}, PK = {}, PN = {};
  A.forEach(function (c) { (c.ai.p.length ? c.ai.p : ["_"]).forEach(function (p) { PN[p] = (PN[p] || 0) + 1; var x = PA[p] || (PA[p] = {}); c.ai.asp.forEach(function (a) { x[a] = (x[a] || 0) + 1; });
    var y = PK[p] || (PK[p] = {}); (c.ai.kw || []).forEach(function (w) { var k = kwKey(w); if (k) { y[k] = y[k] || [w, 0]; y[k][1]++; } }); }); });
  var prodT = top(PN).filter(function (x) { return x[0] !== "_"; }), cols = aspT.map(function (x) { return x[0]; });
  // tóm tắt từng sản phẩm
  var sum = prodT.slice(0, 5).map(function (x) { var a = top(PA[x[0]] || {}, 3), w = Object.keys(PK[x[0]] || {}).map(function (k) { return PK[x[0]][k]; }).sort(function (p, q) { return q[1] - p[1]; }).slice(0, 4);
    var hi = A.filter(function (c) { return c.ai.p.indexOf(x[0]) >= 0 && c.ai.need === "cao"; }).length;
    return '<button class="isum" data-mf="p:' + esc(x[0]) + '"><div class="i1"><b>' + esc(PNAME[x[0]] || x[0]) + "</b><span>" + n0(x[1]) + " cuộc" + (hi ? " · " + hi + " nhu cầu cao" : "") + "</span></div>" +
      '<div class="i2">' + (a.length ? "Quan tâm nhất: " + a.map(function (y) { return '<i style="--c:' + (ASPC[y[0]] || "#5A84A6") + '">' + esc(aspName(y[0]).toLowerCase()) + " " + y[1] + "</i>"; }).join("") : "") + "</div>" +
      (w.length ? '<div class="i3">Khách nhắc: ' + w.map(function (y) { return esc(y[0]); }).join(" · ") + "</div>" : "") + "</button>"; }).join("");
  var h = '<div class="card pad"><div class="chd"><h3>Khách quan tâm gì</h3><span class="sm">' + n0(A.length) + " cuộc trò chuyện Claude đã phân tích</span></div>" +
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
    var x = C[nm] || (C[nm] = { n: 0, hi: 0, call: 0, po: "", asp: {} }); x.n++; if (c.ai && c.ai.need === "cao") x.hi++; if (c.ai && c.ai.call) x.call++; if (c.src.po) x.po = c.src.po; ((c.ai && c.ai.asp) || []).forEach(function (a) { x.asp[a] = (x.asp[a] || 0) + 1; }); });
  var rows = Object.keys(C).sort(function (a, b) { return (a === "") - (b === "") || C[b].n - C[a].n; }).map(function (nm) {
    var x = C[nm], cs = (M.camps || {})[nm], po = x.po && (M.posts || {})[x.po], dp = x.po && (D.posts || []).filter(function (p) { return p.id === x.po; })[0];
    var img = (dp && dp.md && dp.md.p) || (po && po.p) || "";
    var a = top(x.asp, 2).map(function (y) { return aspName(y[0]).toLowerCase(); }).join(", ");
    return '<div class="srow"><div class="sim' + (img ? "" : " no") + '">' + (img ? '<img src="' + esc(img) + '" alt="" loading="lazy">' : ic("mega", 18)) + '</div><div class="sb">' +
      '<div class="s1"><b>' + esc(nm || "Quảng cáo chưa xác định") + '</b><span class="vd ok">Có chạy QC</span></div>' +
      '<div class="s2">' + n0(x.n) + " cuộc trò chuyện" + (x.hi ? " · " + x.hi + " nhu cầu cao" : "") + (x.call ? " · " + x.call + " nên gọi lại" : "") + (a ? " · hỏi nhiều: " + esc(a) : "") + "</div>" +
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
  var rg = RG(), M = msgLoad(rg);
  var h = '<div class="fbar">' + rangeBtn() + '<div class="seg">' + segBtn("page", "all", "Cả 2 trang") + Object.keys(D.pages || {}).map(function (id) { return segBtn("page", id, pageName(id).replace("MANI ", "")); }).join("") + "</div></div>";
  if (!M) { $("main").innerHTML = h + (MSG.err ? '<div class="empty">' + esc(MSG.err) + "</div>" : '<div class="skel"></div><div class="skel"></div>'); wireFilters(); return; }
  var L = M.list.filter(function (c) { return U.page === "all" || c.pg === U.page; });
  var act = L.filter(function (c) { return c.ink > 0; });                         // có tin khách trong khoảng
  var newC = act.filter(function (c) { return c.a.slice(0, 10) >= rg.from; });
  var frs = newC.map(function (c) { return c.fr; }).filter(function (x) { return x !== "" && x != null; }).map(num);
  var fast = frs.filter(function (x) { return x <= 15; }).length;
  var wait = L.filter(function (c) { return c.un; }), calls = L.filter(function (c) { return c.ai && c.ai.call; }), hi = L.filter(function (c) { return c.ai && c.ai.need === "cao"; });
  var ink = act.reduce(function (s, c) { return s + c.ink; }, 0), done = L.filter(function (c) { return c.ai; }).length;
  h += '<div class="kpis k8">' +
    km(kpiTile("Cuộc trò chuyện", n0(act.length), act.length, null, "Số cuộc trò chuyện có tin nhắn của khách trong khoảng thời gian chọn.")) +
    kpiTile("Khách mới nhắn", n0(newC.length), newC.length, null, "Cuộc trò chuyện bắt đầu trong khoảng này (lần đầu nhắn tới trang).") +
    kpiTile("Tin nhắn của khách", n0(ink), ink, null, "Số tin khách gửi trong khoảng.") +
    kpiTile("Phản hồi đầu tiên", frs.length ? mins(median(frs)) : "·", 0, null, "Trung vị thời gian từ tin đầu của khách tới câu trả lời đầu của nhân viên (tính cả trả lời tự động).") +
    km(kpiTile("Trả lời trong 15 phút", frs.length ? pct(fast, frs.length) : "·", 0, null, "Tỷ lệ cuộc trò chuyện mới được nhân viên trả lời trong 15 phút. Meta gắn nhãn \"Phản hồi rất nhanh\" khi đạt 90%.")) +
    km(kpiTile("Đang chờ trả lời", n0(wait.length), 0, null, "Cuộc trò chuyện mà tin cuối cùng là của khách.")) +
    km(kpiTile("Nhu cầu mua cao", n0(hi.length), 0, null, "Claude đánh giá khách muốn mua, hỏi giá cụ thể hoặc hỏi nơi mua.")) +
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
  if (frs.length) IN.push("Nhân viên trả lời " + pct(fast, frs.length) + " khách mới trong 15 phút, trung vị " + mins(median(frs)) + (fast / frs.length < .9 ? ". Chưa đạt mức 90% để Meta gắn nhãn phản hồi nhanh." : "."));
  var pk = hr.indexOf(Math.max.apply(null, hr)); if (ink) IN.push("Khách nhắn nhiều nhất lúc " + pk + "h - " + (pk + 1) + "h.");
  if (wait.length) IN.push(wait.length + " cuộc trò chuyện tin cuối là của khách, chưa được trả lời.");
  var A2 = L.filter(function (c) { return c.ai && c.ai.v2; });
  if (A2.length) { var at = top(cnt(A2, function (c) { return c.ai.asp; }), 2), sa = cnt(L, function (c) { return srcK(c); }), adn = (sa.ad || 0) + (sa.ad2 || 0);
    if (at.length) IN.push("Khía cạnh khách hỏi nhiều nhất: " + at.map(function (x) { return aspName(x[0]).toLowerCase() + " (" + pct(x[1], A2.length) + " cuộc trò chuyện)"; }).join(", ") + ".");
    if (adn) IN.push(pct(adn, L.length) + " cuộc trò chuyện đến từ quảng cáo" + (sa.cmt ? ", " + pct(sa.cmt, L.length) + " từ bình luận bài đăng" : "") + "."); }
  if (L.length && done < L.length) IN.push("Claude đã phân tích " + done + " / " + L.length + " cuộc trò chuyện" + (M.ai && M.ai.on ? ", phần còn lại xong trong lượt kế tiếp (mỗi giờ)." : ". Chưa có khoá Claude trên máy chủ."));
  h += digestCard(rg, "tin_nhan") || (IN.length ? '<div class="card pad ins"><h3>Nhận định nhanh · ' + esc(rg.label) + "</h3><ul>" + IN.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>" : "");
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
  var LL = L.filter(function (c) { var a = c.ai || null; return F === "all" ? true : F === "call" ? a && a.call : F === "wait" ? c.un : F === "hi" ? a && a.need === "cao" :
    fk === "t:" ? a && a.t === fv : fk === "p:" ? a && a.p.indexOf(fv) >= 0 : fk === "a:" ? a && (a.asp || []).indexOf(fv) >= 0 :
    fk === "pa:" ? a && a.p.indexOf(fv.split("|")[0]) >= 0 && (a.asp || []).indexOf(fv.split("|")[1]) >= 0 : fk === "w:" ? a && (a.kw || []).some(function (w) { return kwKey(w) === fv; }) :
    fk === "h:" ? a && (a.kh || "khac") === fv : fk === "s:" ? srcK(c) === fv : fk === "c:" ? (srcK(c) === "ad" || srcK(c) === "ad2") && ((c.src && c.src.c) || "") === fv : true; });
  var fl = [["all", "Tất cả · " + L.length], ["call", "Nên gọi lại · " + calls.length], ["hi", "Nhu cầu cao · " + hi.length], ["wait", "Chờ trả lời · " + wait.length]];
  if (fk) fl.push([F, (fk === "t:" ? topicName(fv) : fk === "p:" ? PNAME[fv] || fv : fk === "a:" ? aspName(fv) : fk === "pa:" ? (PNAME[fv.split("|")[0]] || fv.split("|")[0]) + " · " + aspName(fv.split("|")[1]).toLowerCase() :
    fk === "w:" ? "Nhắc: " + fv : fk === "h:" ? khName(fv) : fk === "s:" ? srcName(fv) : fk === "c:" ? (fv || "Quảng cáo chưa xác định") : fv) + " · " + LL.length]);
  h += '<div class="card pad" id="convs"><div class="chd"><h3>Cuộc trò chuyện</h3>' + (M.can ? "" : '<span class="sm">Bạn xem được tóm tắt. Nội dung tin chỉ Admin, Giám đốc, HOD, nhóm Marketing xem được.</span>') + '</div><div class="chips">' +
    fl.map(function (x) { return '<button class="chip' + (F === x[0] ? " on" : "") + '" data-mf="' + esc(x[0]) + '">' + esc(x[1]) + "</button>"; }).join("") + "</div>" +
    (LL.length ? LL.slice(0, 200).map(convRow).join("") : '<p class="sm">Không có cuộc trò chuyện.</p>') + "</div>";
  h += '<p class="sm">Tên, số điện thoại, email của khách đã được ẩn trước khi lưu và trước khi gửi Claude phân tích. Meta chỉ cho đọc khoảng 20 tin gần nhất mỗi cuộc trò chuyện; app giữ lại tin đã đọc từ ngày bật tính năng.' +
    (D.admin && M.ai ? " Chi phí Claude tháng này: " + (M.ai.use.usd || 0).toString().replace(".", ",") + " / " + M.ai.cap + " USD." : "") + "</p>";
  $("main").innerHTML = h; wireFilters(); wireDigest(); wireAsk();
  document.querySelectorAll("[data-mf]").forEach(function (b) { b.onclick = function () { var inChips = !!b.closest(".chips"); MSG.f = b.getAttribute("data-mf"); var y = window.scrollY; renderMsg();
    if (inChips) window.scrollTo(0, y); else { var c = document.getElementById("convs"); if (c) c.scrollIntoView(); } }; });
  document.querySelectorAll("[data-tp]").forEach(function (b) { b.onclick = function () { MSG.f = "t:" + b.getAttribute("data-tp"); renderMsg(); var c = document.querySelector(".clist"); if (c) c.scrollIntoView(); }; });
  document.querySelectorAll("[data-asp]").forEach(function (b) { b.onclick = function () { MSG.f = "a:" + b.getAttribute("data-asp"); renderMsg(); var c = document.querySelector(".clist"); if (c) c.scrollIntoView(); }; });
  document.querySelectorAll("[data-kh]").forEach(function (b) { b.onclick = function () { MSG.f = "h:" + b.getAttribute("data-kh"); renderMsg(); var c = document.querySelector(".clist"); if (c) c.scrollIntoView(); }; });
  document.querySelectorAll("[data-op]").forEach(function (b) { b.onclick = function () { openPost(b.getAttribute("data-op")); }; });
  document.querySelectorAll("[data-pp]").forEach(function (b) { b.onclick = function () { MSG.f = "p:" + b.getAttribute("data-pp"); renderMsg(); var c = document.querySelector(".clist"); if (c) c.scrollIntoView(); }; });
  document.querySelectorAll("[data-cv]").forEach(function (b) { b.onclick = function () { openConv(b.getAttribute("data-cv")); }; });
}
function convRow(c) {
  var a = c.ai, nd = a && NEED[a.need], sk = srcK(c);
  var nmI = c.nm ? c.nm.trim().split(/\s+/).slice(-2).map(function (w) { return w[0]; }).join("").toUpperCase() : initials(pageName(c.pg));
  var sc = sk === "ad" || sk === "ad2" ? (sk === "ad" ? "Từ quảng cáo" : "Có thể từ quảng cáo") + (c.src.c ? ": " + c.src.c : "") : sk ? srcName(sk) : "";
  return '<button class="conv clist" data-cv="' + esc(c.id) + '"><span class="av ' + (c.nm ? "cus" : pageCls(c.pg)) + '">' + esc(nmI) + '</span><div class="cb">' +
    '<div class="cn"><b>' + esc(c.nm || "Khách") + "</b>" + (a && a.kh && a.kh !== "khac" ? '<span class="sm">' + esc(khName(a.kh)) + "</span>" : "") + (sc ? '<span class="src" style="--c:' + SRCC[sk] + '">' + esc(sc) + "</span>" : "") + "</div>" +
    '<div class="ct">' +
    (a ? '<span class="tchip" style="--c:' + (TOPC[a.t] || "#8A8F98") + '">' + esc(topicName(a.t)) + "</span>" + (nd ? vchip({ k: nd[0], t: nd[1] }) : "") + (a.call ? '<span class="vd lo">Nên gọi lại</span>' : "") : '<span class="sm">Chờ Claude phân tích</span>') +
    (c.un ? '<span class="vd mid">Chờ trả lời</span>' : "") + '</div><div class="t">' + esc(withName(a ? a.s : (c.last ? c.last[2] : c.tx && c.tx.length ? c.tx[c.tx.length - 1][2] : ""), c)) + "</div>" +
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
    muc_thuong_12_thang: { nguoi_xem_bai_trung_vi: Math.round(median(bv.map(function (b) { return b.v; }))), ty_le_tuong_tac_trung_vi_pct: r1(median(bv.map(bER)) * 100), so_bai_12_thang: bv.length },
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
      phan_hoi_dau_trung_vi_phut: frs.length ? Math.round(median(frs)) : null, tra_loi_trong_15_phut_pct: frs.length ? Math.round(frs.filter(function (x) { return x <= 15; }).length * 100 / frs.length) : null,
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
function rerender() { if (U.view === "sum" || U.view === "msg") { if (!$("shade").hidden) return; var y = window.scrollY; render(); window.scrollTo(0, y); } }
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
function helpHtml() {
  var L = [
    ["Trung vị", "Xếp các bài từ ít đến nhiều người xem, trung vị là số ở chính giữa: một nửa số bài cao hơn, một nửa thấp hơn. Dùng trung vị thay cho trung bình để 1 bài quá nổi (hay quá kém) không kéo lệch con số."],
    ["Mức thường của trang", "Trung vị của chính trang trong 12 tháng gần nhất. Đánh giá Cao = nằm trong 25% bài tốt nhất, Khá = trên mức giữa, Trung bình = dưới mức giữa, Thấp = nằm trong 25% bài kém nhất."],
    ["×n so với bài trung vị", "Bài có số người xem gấp n lần bài ở giữa trong khoảng đang xem. Ví dụ ×2,5 = gấp 2,5 lần một bài bình thường."],
    ["Người xem bài và người xem trang", "Người xem bài cộng số người xem của từng bài (1 người xem 2 bài được tính 2 lần). Người xem trang là số người thấy bất kỳ nội dung nào của trang mỗi ngày, cộng các ngày."],
    ["Tỷ lệ tương tác", "(Cảm xúc + bình luận + chia sẻ) ÷ người xem bài. Bài chạm đúng người quan tâm thì tỷ lệ cao. Trang chuyên ngành trên 5% là tốt."],
    ["MIR quảng cáo", "Kết quả (tin nhắn, khách để lại thông tin…) ÷ người tiếp cận của quảng cáo, theo KPI MMH C17-01 / C17-02. Người tiếp cận lấy thẳng từ Meta cho cả khoảng nên không đếm trùng."],
    ["Tần suất", "Mỗi người thấy quảng cáo bao nhiêu lần. Trên 3 dễ gây nhàm, nên đổi nội dung hoặc mở rộng tệp khách."],
    ["Số liệu cập nhật khi nào", "Máy chủ lấy bài mới 15 phút / lần (6h - 22h), số liệu trang mỗi giờ, quảng cáo hôm nay 15 phút / lần. Meta tự cập nhật số người xem chậm 15 phút đến vài giờ, số hôm nay là số tạm. Nút làm mới cạnh giờ cập nhật lấy bài mới ngay."],
    ["Nhãn chủ đề, sản phẩm của bài", "Claude đọc nội dung từng bài để gắn chủ đề, góc nội dung và nhóm sản phẩm MMH. Bài chưa kịp gắn nhãn thì app tạm đoán theo từ khoá."]
  ];
  return '<div class="card pad help">' + L.map(function (x) { return "<dl><dt>" + esc(x[0]) + "</dt><dd>" + esc(x[1]) + "</dd></dl>"; }).join("") + "</div>";
}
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
function go(k, v) {
  if (k === "v") { if (/^(sum|feed|prod|perf|ads|msg)$/.test(v)) setView(v); return; }
  if (k === "p") { var t0 = Date.now(); (function w() { if (D && (D.posts || []).some(function (x) { return x.id === v; })) return openPost(v); if (Date.now() - t0 < 15000) setTimeout(w, 400); else toast("Bài không nằm trong khoảng thời gian đang xem."); })(); return; }
  if (k === "m") { if (U.view !== "msg") setView("msg"); var t1 = Date.now();
    (function w() { var M = MSG.d; if (M && (M.list || []).some(function (x) { return x.id === v; })) return openConv(v); if (Date.now() - t1 < 20000) setTimeout(w, 400); else toast("Cuộc trò chuyện không nằm trong khoảng thời gian đang xem."); })(); }
}
function hashGo() { var m = /^#(m|p|v)=([\w.-]+)$/.exec(location.hash || ""); if (!m) return; try { history.replaceState(null, "", location.pathname + location.search); } catch (_) {} setTimeout(function () { go(m[1], m[2]); }, 300); }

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

function start() {
  var a = auth(); if (!a) { gate(); return; }
  chrome(true);
  $("me").innerHTML = '<span class="av dent">' + esc(String(a.user.pic).slice(0, 2).toUpperCase()) + "</span><span>" + esc(a.user.pic) + "</span>";
  $("me").onclick = account;
  var c = ls(LS_BOOT); if (c && c.d && !D) { D = c.d; norm(); }     // mở ngay bằng bản lưu trên máy
  instBtn();
  setView(U.view || "sum");
  load(false);
  setTimeout(liveCheck, 2500);                                         // v1.9: lấy cảnh báo + thế hệ dữ liệu ngay sau khi mở
  hashGo();
}
window.addEventListener("hashchange", hashGo);
document.querySelectorAll("[data-v]").forEach(function (b) { b.onclick = function () { setView(b.getAttribute("data-v")); }; });
document.querySelectorAll("#bnav [data-ic]").forEach(function (i) { i.outerHTML = ic(i.getAttribute("data-ic"), 20); });
$("reload").innerHTML = ic("ref", 18); $("reload").onclick = freshNow; $("reload").title = "Lấy bài mới từ Facebook ngay";
$("inst").innerHTML = ic("dl", 16) + "<span>Cài app</span>"; $("inst").onclick = install;
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(function () {});
window.SP = { state: U, data: function () { return D; }, open: openPost, prodOf: prodOf, live: liveCheck, ask: askGo, go: go };
start();
})();
