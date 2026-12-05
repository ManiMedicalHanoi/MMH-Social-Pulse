/* MMH Social Pulse · v1.0 · 05/12/2026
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
var GC = { sp: "#2F6DA8", ev: "#A8641A", kh: "#5F6F7C" };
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
  ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  left: '<path d="M15 6l-6 6 6 6"/>', right: '<path d="M9 6l6 6-6 6"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
  ref: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',
  feed: '<rect x="4" y="4" width="16" height="7" rx="2"/><rect x="4" y="14" width="16" height="6" rx="2"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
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
var U = Object.assign({ view: "feed", page: "all", g: "all", ad: "all", days: 28, sort: "new", q: "" }, ls(LS_UI) || {});
U.q = "";
function saveUI() { ls(LS_UI, { view: U.view, page: U.page, g: U.g, ad: U.ad, days: U.days, sort: U.sort }); }
function pageName(id) { return (D && D.pages && D.pages[id]) || (id === DENT ? "MANI Dental" : "MANI Ophthalmic"); }
function pageCls(id) { return id === DENT ? "dent" : "oph"; }
function since() { var d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - U.days + 1); return dayStr(d); }
function reach(p) { return num(p.v) || num(p.im); }
function eng(p) { return num(p.re) + num(p.co) + num(p.sh); }
function postsIn(opt) {
  opt = opt || {}; var from = since();
  return (D && D.posts || []).filter(function (p) {
    if (String(p.d).slice(0, 10) < from) return false;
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

function load(fresh) {
  if (LOADING) return; LOADING = true; spin(true);
  api("spBoot", fresh ? { fresh: 1 } : {}).then(function (d) {
    LOADING = false; spin(false);
    if (!d || !d.ok) { toast((d && d.error) || "Chưa đọc được dữ liệu."); if (!D) $("main").innerHTML = '<div class="empty">' + esc((d && d.error) || "Chưa đọc được dữ liệu.") + "</div>"; return; }
    D = d; ls(LS_BOOT, { at: Date.now(), d: d }); render();
  }, function (e) { LOADING = false; spin(false); if (auth()) { toast("Không tải được dữ liệu: " + e.message); if (!D) $("main").innerHTML = '<div class="empty">Không tải được dữ liệu (' + esc(e.message) + ').<br><br><button class="btn" id="retry">Thử lại</button></div>'; var r = $("retry"); if (r) r.onclick = function () { load(true); }; } });
}
function spin(on) { var s = $("sync"); s.hidden = false; s.textContent = on ? "Đang cập nhật…" : (D ? "Cập nhật " + String(D.at || "").slice(11, 16) : ""); }

/* ═════════ khung ═════════ */
function setView(v) { U.view = v; saveUI(); document.querySelectorAll("[data-v]").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-v") === v); }); render(); window.scrollTo(0, 0); }
function render() {
  if (!D) { $("main").innerHTML = '<div class="skel"></div><div class="skel"></div>'; return; }
  if (U.view === "perf") return renderPerf();
  if (U.view === "ads") return renderAds();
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
    '<div class="seg">' + [7, 28, 90].map(function (n) { return segBtn("days", n, n + " ngày"); }).join("") + "</div>";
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
    b.onclick = function () { var k = b.getAttribute("data-k"), v = b.getAttribute("data-val"); U[k] = k === "days" ? +v : v; saveUI(); render(); };
  });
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
    '<div class="cols"><section>' + (top.length ? '<h3>Nổi bật ' + U.days + " ngày qua</h3>" + '<div class="hl">' + top.map(function (p, i) {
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
  var h = '<div class="card pad"><h3>' + U.days + " ngày qua</h3>" + '<div class="rows">' +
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
function closeViewer(fromPop) { $("shade").hidden = true; $("shade").innerHTML = ""; document.body.style.overflow = ""; if (!fromPop && history.state && history.state.sp === "post") history.back(); }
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
function pageRows() { var from = since(); return (D.page || []).filter(function (r) { return r[0] >= from && (U.page === "all" || r[1] === U.page); }); }
function prevPageRows() { var a = new Date(since()); var b = new Date(a); b.setDate(b.getDate() - U.days); var f = dayStr(b), t = dayStr(a);
  return (D.page || []).filter(function (r) { return r[0] >= f && r[0] < t && (U.page === "all" || r[1] === U.page); }); }
function sumCol(rows, i) { return rows.reduce(function (s, r) { return s + num(r[i]); }, 0); }
function delta(a, b) { if (!b) return ""; var d = (a - b) * 100 / b; return '<em class="' + (d >= 0 ? "up" : "down") + '">' + (d >= 0 ? "+" : "") + Math.round(d) + "% so với " + U.days + " ngày trước</em>"; }
function renderPerf() {
  var R = pageRows(), P = prevPageRows(), posts = postsIn({ allG: true, allAd: true, noQ: true });
  var fol = 0; Object.keys(D.fol || {}).forEach(function (id) { if (U.page === "all" || id === U.page) fol += num(D.fol[id]); });
  var kp = [
    ["Người theo dõi", n0(fol), ""],
    ["Theo dõi mới", n0(sumCol(R, 3)), delta(sumCol(R, 3), sumCol(P, 3))],
    ["Người xem trang", nk(sumCol(R, 6)), delta(sumCol(R, 6), sumCol(P, 6))],
    ["Lượt xem", nk(sumCol(R, 5)), delta(sumCol(R, 5), sumCol(P, 5))],
    ["Tương tác", nk(sumCol(R, 7)), delta(sumCol(R, 7), sumCol(P, 7))],
    ["Bài đăng", n0(posts.length), ""]
  ];
  var h = warnBox() + filterBar(false) + '<div class="kpis">' + kp.map(function (k) { return '<div class="kpi"><span>' + k[0] + "</span><b>" + k[1] + "</b>" + k[2] + "</div>"; }).join("") + "</div>";
  // biểu đồ theo ngày
  var days = {}; R.forEach(function (r) { var d = days[r[0]] || (days[r[0]] = [0, 0, 0]); d[0] += num(r[6]); d[1] += num(r[7]); d[2] += num(r[3]); });
  var keys = Object.keys(days).sort();
  h += '<div class="card pad" style="margin-bottom:16px"><h3>Người xem và tương tác theo ngày</h3>' + lineChart(keys, [keys.map(function (k) { return days[k][0]; }), keys.map(function (k) { return days[k][1]; })], ["#5A84A6", "#A8641A"]) +
    '<div class="legend"><span><i style="background:#5A84A6"></i>Người xem trang</span><span><i style="background:#A8641A"></i>Tương tác</span></div></div>';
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
function lineChart(keys, series, colors) {
  if (!keys.length) return '<div class="empty">Chưa có số liệu theo ngày.</div>';
  var W = 760, H = 200, pl = 44, pr = 10, pt = 10, pb = 24, n = keys.length;
  var max = Math.max.apply(null, series[0].concat([1])), max2 = Math.max.apply(null, series[1].concat([1]));
  var x = function (i) { return pl + (n === 1 ? (W - pl - pr) / 2 : i * (W - pl - pr) / (n - 1)); };
  var y = function (v, m) { return pt + (H - pt - pb) * (1 - v / m); };
  var bw = Math.max(2, (W - pl - pr) / n * 0.62);
  var bars = series[0].map(function (v, i) { return '<rect x="' + (x(i) - bw / 2) + '" y="' + y(v, max) + '" width="' + bw + '" height="' + (H - pb - y(v, max)) + '" rx="2" fill="' + colors[0] + '" opacity=".55"><title>' + ddmm(keys[i]) + ": " + n0(v) + " người xem</title></rect>"; }).join("");
  var line = series[1].map(function (v, i) { return (i ? "L" : "M") + x(i).toFixed(1) + " " + y(v, max2).toFixed(1); }).join(" ");
  var grid = [0, .5, 1].map(function (f) { var yy = pt + (H - pt - pb) * (1 - f); return '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + yy + '" y2="' + yy + '" stroke="#EEF1F5"/><text x="' + (pl - 6) + '" y="' + (yy + 4) + '" text-anchor="end" font-size="10" fill="#97A4AF">' + nk(max * f) + "</text>"; }).join("");
  var lab = keys.map(function (k, i) { return i % Math.ceil(n / 8) ? "" : '<text x="' + x(i) + '" y="' + (H - 6) + '" text-anchor="middle" font-size="10" fill="#97A4AF">' + ddmm(k) + "</text>"; }).join("");
  return '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Biểu đồ theo ngày">' + grid + bars + '<path d="' + line + '" fill="none" stroke="' + colors[1] + '" stroke-width="2"/>' + lab + "</svg>";
}

/* ═════════ QUẢNG CÁO ═════════ */
function renderAds() {
  var from = since();
  var rows = (D.ads || []).filter(function (r) { return r[0] >= from; });
  var sp = sumCol(rows, 4), reachS = sumCol(rows, 6), im = sumCol(rows, 7), cl = sumCol(rows, 9), res = sumCol(rows, 10);
  var camp = {}; rows.forEach(function (r) { var c = camp[r[2]] || (camp[r[2]] = { name: r[3], sp: 0, re: 0, im: 0, cl: 0, n: 0, type: r[11], warn: "", last: "" });
    c.sp += num(r[4]); c.re += num(r[6]); c.im += num(r[7]); c.cl += num(r[9]); c.n += num(r[10]); if (r[12]) c.warn = r[12]; if (r[0] > c.last) c.last = r[0]; if (r[11]) c.type = r[11]; });
  var cs = Object.keys(camp).map(function (k) { return camp[k]; }).sort(function (a, b) { return b.sp - a.sp; });
  var kp = [["Chi phí", money(sp)], ["Tiếp cận (cộng theo ngày)", nk(reachS)], ["Hiển thị", nk(im)], ["Nhấp", nk(cl)], ["Kết quả", nk(res)], ["Chi phí / kết quả", res ? money(sp / res) : "·"]];
  var h = '<div class="fbar"><div class="seg">' + [7, 28, 90].map(function (n) { return segBtn("days", n, n + " ngày"); }).join("") + '</div><span class="sm">Quảng cáo của 2 tài khoản MANI Dental.</span></div>' +
    '<div class="kpis">' + kp.map(function (k) { return '<div class="kpi"><span>' + k[0] + "</span><b>" + k[1] + "</b></div>"; }).join("") + "</div>";
  var dd = {}; rows.forEach(function (r) { dd[r[0]] = (dd[r[0]] || 0) + num(r[4]); var o = dd["c" + r[0]] = (dd["c" + r[0]] || 0) + num(r[9]); });
  var keys = Object.keys(dd).filter(function (k) { return k[0] !== "c"; }).sort();
  h += '<div class="card pad" style="margin-bottom:16px"><h3>Chi phí và nhấp theo ngày</h3>' + lineChart(keys, [keys.map(function (k) { return dd[k]; }), keys.map(function (k) { return dd["c" + k]; })], ["#2C4A5E", "#2F7D6D"]) +
    '<div class="legend"><span><i style="background:#2C4A5E"></i>Chi phí</span><span><i style="background:#2F7D6D"></i>Nhấp</span></div></div>';
  h += '<div class="card pad" style="margin-bottom:16px"><h3>Chiến dịch</h3><div class="tscroll"><table class="tb"><tr><th>Chiến dịch</th><th class="n">Chi phí</th><th class="n">Hiển thị</th><th class="n">Tần suất TB</th><th class="n">Nhấp</th><th class="n">CTR</th><th class="n">Kết quả</th><th class="n">Chi phí / KQ</th><th>Ngày gần nhất</th></tr>' +
    (cs.length ? cs.map(function (c) { return "<tr><td>" + esc(c.name) + (c.warn ? ' <span class="warn">' + esc(c.warn) + "</span>" : "") + '</td><td class="n">' + money(c.sp) + '</td><td class="n">' + nk(c.im) + '</td><td class="n">' + (c.re ? (c.im / c.re).toFixed(1).replace(".", ",") : "·") + '</td><td class="n">' + nk(c.cl) + '</td><td class="n">' + pct(c.cl, c.im) + '</td><td class="n">' + (c.n ? nk(c.n) : "·") + '</td><td class="n">' + (c.n ? money(c.sp / c.n) : "·") + "</td><td>" + ddmm(c.last) + "</td></tr>"; }).join("")
      : '<tr><td colspan="9" class="empty">Không có quảng cáo trong ' + U.days + " ngày qua.</td></tr>") + "</table></div></div>";
  var br = D.br || [], ag = br.filter(function (b) { return b[0] !== "Tỉnh"; }).sort(function (a, b) { return b[4] - a[4]; }).slice(0, 10), pv = br.filter(function (b) { return b[0] === "Tỉnh"; }).sort(function (a, b) { return b[4] - a[4]; }).slice(0, 10);
  function brBars(list) { var m = Math.max.apply(null, list.map(function (b) { return num(b[4]); }).concat([1]));
    return list.length ? list.map(function (b) { return '<div class="mbar"><span title="' + esc(b[1]) + '">' + esc(b[1].replace(" · female", " · nữ").replace(" · male", " · nam").replace(" · unknown", " · không rõ")) + '</span><div class="bar"><i style="width:' + (num(b[4]) / m * 100) + '%"></i></div><b>' + nk(b[4]) + "</b></div>"; }).join("") : '<p class="sm">Chưa có số liệu.</p>'; }
  h += '<div class="two"><div class="card pad"><h3>Hiển thị theo tuổi · giới (90 ngày)</h3>' + brBars(ag) + '</div><div class="card pad"><h3>Hiển thị theo tỉnh (90 ngày)</h3>' + brBars(pv) + "</div></div>";
  var ap = postsIn({ allG: true, allAd: true, noQ: true }).filter(function (p) { return p.ad; }).sort(function (a, b) { return num(b.ad.sp) - num(a.ad.sp); });
  h += '<div class="card pad"><h3>Bài được chạy quảng cáo</h3>' + (ap.length ? ap.map(function (p) {
    return '<div class="mini" data-open="' + esc(p.id) + '">' + miniImg(p) + '<div style="flex:1;min-width:0"><div class="t">' + esc(String(p.m || "").slice(0, 140)) + '</div><div class="m">' + ddmm(p.d) + ' · <span style="color:' + GC[p.g] + '">' + GN[p.g] + "</span> · " + esc(p.ad.c || "") + '</div></div><div style="text-align:right"><b>' + money(p.ad.sp) + '</b><div class="m">' + nk(p.ad.re) + " tiếp cận</div></div></div>";
  }).join("") : '<p class="sm">Không có bài nào được chạy quảng cáo trong ' + U.days + " ngày qua.</p>") + "</div>";
  $("main").innerHTML = h; wireFilters(); wirePosts();
}

/* ═════════ tài khoản ═════════ */
function account() {
  var a = auth(); if (!a) return;
  var s = $("shade");
  s.innerHTML = '<div class="sheet" role="dialog" aria-modal="true"><h3>' + esc(a.user.pic) + '</h3><p class="sub">Dữ liệu lấy từ Meta mỗi sáng 05:30 và mỗi giờ (07:00 đến 22:00). Lần cập nhật gần nhất: ' + esc(D ? D.at : "") + '.</p><p class="sm">Đăng xuất ở đây thì Report Hub, CRM, Tender Map trên trình duyệt này cũng phải đăng nhập lại.</p><div class="act"><button class="btn" id="cx">Đóng</button><button class="btn pri" id="lo">Đăng xuất</button></div></div>';
  s.hidden = false; s.onclick = function (e) { if (e.target === s) closeViewer(true); };
  $("cx").onclick = function () { closeViewer(true); };
  $("lo").onclick = function () { try { localStorage.removeItem(LS_TK); localStorage.removeItem(LS_BOOT); } catch (_) {} closeViewer(true); D = null; gate(); };
}

/* ═════════ khởi động ═════════ */
function start() {
  var a = auth(); if (!a) { gate(); return; }
  chrome(true);
  $("me").innerHTML = '<span class="av dent">' + esc(String(a.user.pic).slice(0, 2).toUpperCase()) + "</span><span>" + esc(a.user.pic) + "</span>";
  $("me").onclick = account;
  var c = ls(LS_BOOT); if (c && c.d && !D) D = c.d;     // mở ngay bằng bản lưu trên máy
  setView(U.view || "feed");
  load(false);
}
document.querySelectorAll("[data-v]").forEach(function (b) { b.onclick = function () { setView(b.getAttribute("data-v")); }; });
document.querySelectorAll("#bnav [data-ic]").forEach(function (i) { i.outerHTML = ic(i.getAttribute("data-ic"), 20); });
$("reload").innerHTML = ic("ref", 18); $("reload").onclick = function () { load(true); };
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(function () {});
window.SP = { state: U, data: function () { return D; }, open: openPost };
start();
})();
