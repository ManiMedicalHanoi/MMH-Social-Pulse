/* MMH FB Pulse — chạy trên các app MMH (manimedicalhanoi.github.io): lấy phiên đăng nhập email công ty (localStorage mmh_tk, dùng chung mọi app MMH)
   gửi cho tiện ích ⇒ không cần khoá, không cần đăng nhập riêng. */
(() => {
  const raw = () => { try { return localStorage.getItem('mmh_tk') || ''; } catch (e) { return ''; } };
  const tok = () => { const r = raw(); if (!r) return ''; try { const o = JSON.parse(r); if (o && typeof o === 'object') return (o.exp && Date.now() > o.exp) ? '' : String(o.tk || o.token || ''); } catch (e) {} return r; };
  const pic = () => { try { const o = JSON.parse(raw() || 'null'); if (o && o.user) return o.user.pic || ''; } catch (e) {} try { return localStorage.getItem('mmh_pic') || ''; } catch (e) { return ''; } };
  let last = '';
  const push = () => { const t = tok(); if (t && t !== last) { last = t; try { chrome.runtime.sendMessage({ t: 'tk', tk: t, pic: pic() }, () => void chrome.runtime.lastError); } catch (e) {} } };
  push(); setInterval(push, 15000);
  window.addEventListener('storage', e => { if (e.key === 'mmh_tk') push(); });
})();
