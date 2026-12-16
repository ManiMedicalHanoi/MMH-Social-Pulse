const $ = id => document.getElementById(id);
const send = (m, cb) => chrome.runtime.sendMessage(m, r => { void chrome.runtime.lastError; cb && cb(r); });
async function paint() {
  const { st = {}, off, show } = await chrome.storage.local.get(['st', 'off', 'show']);
  $('who').textContent = (st.me ? 'Phiên: ' + st.me : 'Chưa có phiên — mở 1 app MMH bằng email công ty') + ' · v' + (st.v || '') + ' · hôm nay ' + (st.done || 0) + ' trang';
  $('msg').textContent = st.msg || '—'; $('msg').className = 'msg' + (st.err ? ' bad' : '');
  $('log').innerHTML = (st.log || []).map(l => '<li>' + l.replace(/</g, '&lt;') + '</li>').join('');
  $('off').checked = !!off; $('show').checked = show !== false; $('go').disabled = !!st.busy; $('sheet').disabled = !st.sheet;
  $('sheet').onclick = () => st.sheet && chrome.tabs.create({ url: st.sheet });
}
$('go').onclick = () => send({ t: 'run' }, paint);
$('cur').onclick = () => send({ t: 'cur' }, paint);
$('stop').onclick = () => send({ t: 'stop' }, paint);
$('off').onchange = e => send({ t: 'set', v: { off: e.target.checked } }, paint);
$('show').onchange = e => send({ t: 'set', v: { show: e.target.checked } }, paint);
paint(); setInterval(paint, 1500);
