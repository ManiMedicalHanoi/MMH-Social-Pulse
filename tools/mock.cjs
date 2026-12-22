/* Máy chủ giả cho test / ảnh chụp (dữ liệu GIẢ, không phải bài thật). Dùng: require('./mock.cjs').boot() */
const DENT = '713970812079942', OPH = '102687952050022';
function d(off, h) { const x = new Date(); x.setDate(x.getDate() - off); x.setHours(h || 9, 30, 0, 0);
  const p = (n) => String(n).padStart(2, '0'); return `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())} ${p(x.getHours())}:${p(x.getMinutes())}`; }
const day = (s) => s.slice(0, 10);
const I = (n) => 'tools/mock/img/' + n + '.jpg';
const P = [
  [DENT, 0, 10, 'ev', 'video', 'wk1', null, 'Workshop hands-on trâm máy JIZAI tại Hà Nội\nThực hành trên răng nhựa, hướng dẫn bởi báo cáo viên giàu kinh nghiệm.\nĐăng ký tham dự trước 15/12 để giữ chỗ.', 4820, 186, 24, 31, 210, 3100, { sp: 1500000, re: 3900, im: 6200, cl: 160, n: 160, c: 'Workshop JIZAI 12/2026' }],
  [OPH, 1, 14, 'sp', 'photo', 'oph1', null, 'Dao phẫu thuật nhãn khoa MANI: cạnh cắt mài ngang, đường rạch sạch, ổn định.', 2310, 98, 7, 12, 64, 0, null],
  [DENT, 2, 9, 'sp', 'album', 'pr1', ['pr1', 'pr2', 'al1', 'al2', 'al3'], 'Mũi khoan kim cương DIA-BURS: 24 hình dạng cho mọi bước sửa soạn.\nXem bảng mã trong phần bình luận.', 3150, 142, 18, 20, 120, 0, { sp: 900000, re: 2600, im: 4100, cl: 88, n: 88, c: 'DIA-BURS Q4' }],
  [DENT, 3, 20, 'kh', 'photo', 'kh1', null, 'Chúc mừng Ngày Thầy thuốc Việt Nam. Cảm ơn các bác sĩ đã đồng hành cùng MANI.', 1680, 211, 33, 9, 12, 0, null],
  [OPH, 4, 10, 'ev', 'photo', 'ev1', null, 'Gian hàng MANI tại Hội nghị nhãn khoa VOS 2026. Hẹn gặp quý bác sĩ tại gian số 12.', 2950, 120, 15, 18, 80, 0, null],
  [DENT, 6, 11, 'sp', 'photo', 'pr2', null, 'Composite thẩm mỹ MANI: màu sắc tự nhiên, dễ đánh bóng.', 1420, 64, 5, 4, 41, 0, null],
  [OPH, 7, 16, 'sp', 'photo', 'oph2', null, 'Kìm vi phẫu MANI: đầu kìm tinh tế, thao tác chắc tay trong phẫu thuật dịch kính.', 1900, 77, 6, 8, 55, 0, { sp: 600000, re: 1800, im: 2500, cl: 40, n: 40, c: 'Kìm vi phẫu ra mắt' }],
  [DENT, 9, 19, 'ev', 'album', 'al1', ['al1', 'al2', 'al3', 'al4', 'al5'], 'Hình ảnh khoá học nội nha cơ bản tháng 11. Cảm ơn 32 học viên đã tham dự.', 2600, 175, 21, 14, 30, 0, null],
  [DENT, 12, 10, 'kh', 'text', null, null, 'Thông báo lịch nghỉ Tết Dương lịch 2027 của MANI Medical Hanoi.', 820, 22, 2, 1, 3, 0, null],
  [OPH, 15, 9, 'ev', 'video', 'wk2', null, 'Webinar: Kỹ thuật khâu giác mạc với chỉ khâu nhãn khoa MANI.', 3420, 133, 19, 26, 150, 2400, null]
];
function boot(q) {
  q = q || {}; const T = day(d(0));
  const posts = P.map((r, i) => ({ id: r[0] + '_' + (1000 + i), pg: r[0], d: d(r[1], r[2]), t: r[4], m: r[7], u: 'https://www.facebook.com/',
    v: r[8], im: Math.round(r[8] * 1.4), re: r[9], co: r[10], sh: r[11], cl: r[12], vv: r[13], cs: [r[10], i % 3, 0, 2], g: r[3],
    md: { p: r[5] ? I(r[5]) : '', t: r[4], v: r[4] === 'video' ? 'V' + i : '', im: (r[6] || []).map(I) }, ad: r[14] }));
  const page = []; const ads = []; const br = [];
  for (let k = 470; k >= 0; k--) { const t = day(d(k));
    page.push([t, DENT, 12450 - k * 3, 6 + (k * 7) % 11, (k * 3) % 4, 2600 + ((k * 37) % 900), 1800 + ((k * 53) % 700), 120 + ((k * 29) % 80)]);
    page.push([t, OPH, 6320 - k, 3 + (k * 5) % 7, (k * 2) % 3, 1300 + ((k * 31) % 500), 900 + ((k * 17) % 400), 60 + ((k * 13) % 40)]);
    if (k < 400 && k % 3 !== 1) { ads.push([t, '815578757969266', 'c1', 'Workshop JIZAI 12/2026', 60000 + (k % 5) * 9000, 'VND', 300, 520, 1.7, 14, 14, 'link_click', '']);
      ads.push([t, '1434513577751743', 'c2', 'DIA-BURS Q4', 40000 + (k % 3) * 5000, 'VND', 260, 900, 3.4, 9, 9, 'link_click', k % 4 ? '' : 'Tần suất > 3']);
      if (k % 2) ads.push([t, '815578757969266', 'c3', 'Tin nhắn tư vấn composite', 70000, 'VND', 400, 700, 1.8, 6, 4, 'onsite_conversion.messaging_conversation_started_7d', '']); } }
  const extra = ['Chương trình ưu đãi trâm máy JIZAI quý 1', 'Hội nghị răng hàm mặt toàn quốc', 'Giới thiệu chỉ khâu nhãn khoa MANI 10-0', 'Khoá học nội nha nâng cao', 'Chúc mừng năm mới', 'Kìm đính da Manipler: đóng vết mổ nhanh', 'Tẩy trắng răng ManiShine tại phòng khám', 'Trâm tay K-Files MANI: độ dẻo cao'];
  for (let k = 0; k < 40; k++) { const off = 95 + k * 9, g = ['sp', 'ev', 'sp', 'ev', 'kh'][k % 5];
    posts.push({ id: (k % 2 ? OPH : DENT) + '_' + (2000 + k), pg: k % 2 ? OPH : DENT, d: d(off, 9 + k % 8), t: ['photo', 'video', 'album', 'photo', 'text'][k % 5], m: extra[k % 8] + ' (bài cũ ' + (k + 1) + ')', u: 'https://www.facebook.com/',
      v: 900 + (k * 137) % 2400, im: 1300 + (k * 173) % 3000, re: 30 + (k * 7) % 120, co: k % 9, sh: k % 6, cl: 20 + k, vv: 0, cs: null, g, md: { p: k % 5 === 4 ? '' : I(['pr1', 'pr2', 'ev1', 'oph1', 'kh1'][k % 5]), t: ['photo', 'video', 'album', 'photo', 'text'][k % 5], v: '', im: [] }, ad: k % 7 ? null : { sp: 400000, re: 1500, im: 2100, cl: 30, n: 30, c: 'Chiến dịch cũ ' + k } }); }
  // v2.2: thêm bài 16 đến 80 ngày trước để lịch bài đăng có đủ ảnh (dữ liệu GIẢ)
  const mid = ['Ca lâm sàng: sửa soạn ống tuỷ cong với JIZAI', 'Hỏi đáp: chọn cỡ dao rạch giác mạc', 'Mẹo đánh bóng composite', 'Lịch hội thảo tháng sau', 'Cảm nhận bác sĩ về chỉ khâu 10-0', 'Kìm đính da Manipler trong phòng mổ', 'Ưu đãi mũi khoan DIA-BURS', 'Video thao tác trâm tay'];
  const IM = ['al1', 'pr1', 'oph1', 'ev1', 'al3', 'oph2', 'pr2', 'wk1', 'al5', 'kh1', 'al2', 'wk2', 'al4'];
  for (let k = 0; k < 34; k++) { const off = 16 + Math.round(k * 1.9), g = ['sp', 'sp', 'ev', 'kh', 'sp', 'ev'][k % 6], t = ['photo', 'album', 'video', 'photo', 'text', 'photo'][k % 6];
    posts.push({ id: (k % 3 ? DENT : OPH) + '_' + (3000 + k), pg: k % 3 ? DENT : OPH, d: d(off, 8 + (k * 5) % 12), t, m: mid[k % 8] + ' · số ' + (k + 1), u: 'https://www.facebook.com/',
      v: 700 + (k * 389) % 4200, im: 1000 + (k * 431) % 5200, re: 20 + (k * 11) % 190, co: k % 11, sh: k % 7, cl: 15 + k * 2, vv: t === 'video' ? 900 : 0, cs: null, g,
      md: { p: t === 'text' ? '' : I(IM[k % IM.length]), t, v: t === 'video' ? 'V' + k : '', im: t === 'album' ? [I(IM[k % 13]), I(IM[(k + 1) % 13])] : [] }, ad: k % 7 === 3 ? { sp: 450000, re: 1500, im: 2100, cl: 30, n: 30, c: 'Ưu đãi quý' } : null });
    if (k % 5 === 1) posts.push({ id: DENT + '_' + (3500 + k), pg: DENT, d: d(off, 19), t: 'photo', m: 'Bài thứ hai trong ngày · ' + mid[(k + 3) % 8], u: 'https://www.facebook.com/', v: 500 + k * 40, im: 800, re: 30, co: 2, sh: 1, cl: 10, vv: 0, cs: null, g: 'sp',
      md: { p: I(IM[(k + 5) % 13]), t: 'photo', v: '', im: [] }, ad: null }); }
  const base = posts.map((p) => [p.id, p.pg, p.d, p.md.t, p.v, p.re, p.co, p.sh, p.cl, p.vv, p.g, p.ad ? p.ad.sp : '', p.ad ? p.ad.re : '', p.ad ? p.ad.n : '', p.m.slice(0, 400)]);
  const ps = posts.filter((p) => (!q.from || p.d.slice(0, 10) >= q.from) && (!q.to || p.d.slice(0, 10) <= q.to));
  [['25-34 · female', 52000], ['25-34 · male', 41000], ['35-44 · female', 30000], ['35-44 · male', 26000], ['18-24 · female', 12000], ['45-54 · male', 8000]].forEach(([v, im]) => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].forEach((mm) => br.push([day(d(mm * 30)).slice(0, 7), 'Tuổi · Giới', v, im * 0.4, im * 0.6, im, im * 0.02, im * 0.02])));
  [['Hanoi', 61000], ['Ho Chi Minh City', 48000], ['Da Nang', 15000], ['Hai Phong', 9000], ['Can Tho', 7000]].forEach(([v, im]) => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].forEach((mm) => br.push([day(d(mm * 30)).slice(0, 7), 'Tỉnh', v, im * 0.4, im * 0.6, im, im * 0.02, im * 0.02])));
  const from = q.from || day(d(89)), to = q.to || T;
  ps.forEach((p, i) => { p.v = p.im || p.v; p.rc = i % 9 === 8 ? 0 : Math.round(p.v * 0.55); });   // máy chủ v1.7: v = lượt xem, rc = người tiếp cận
  return { ok: true, v: '0.4', at: d(0, 10), from, to, base, sync: { at: d(0, 10), kind: 'hourly', quick: d(0, 10) }, gen: GEN.v, min: day(d(470)), pages: { [DENT]: 'MANI Dental', [OPH]: 'MANI Ophthalmic' }, fol: { [DENT]: 12450, [OPH]: 6320 }, page, posts: ps, ads, br, admin: true, warn: [], lab: lab(posts) };
}
const GEN = { v: 'g1' };
function adSum(q) { return { ok: true, from: q.from, to: q.to, acct: [{ acct: '815578757969266', sp: 2900000, re: 5200, im: 13000, fq: 2.5, cl: 470, n: 470 }],
  camps: [{ id: 'c1', name: 'Workshop JIZAI 12/2026', sp: 1500000, re: 2100, im: 5900, fq: 2.8, cl: 266, n: 266, type: 'link_click' },
    { id: 'c2', name: 'DIA-BURS Q4', sp: 850000, re: 1400, im: 4800, fq: 3.4, cl: 171, n: 171, type: 'link_click' },
    { id: 'c3', name: 'Tin nhắn tư vấn composite', sp: 630000, re: 1700, im: 2300, fq: 1.4, cl: 54, n: 36, type: 'onsite_conversion.messaging_conversation_started_7d' }] }; }
function media(ids) { const o = {}; String(ids || '').split(',').forEach((id) => { if (id) o[id] = { p: I('al4'), t: 'photo', v: '', im: [] }; }); return { ok: true, md: o }; }
/* tin nhắn GIẢ (đã ẩn tên / SĐT như máy chủ) */
const CV = [
  [DENT, 0, 'gia', ['NK-TRAM-MAY'], 'cao', 'Khách hỏi giá trâm máy JIZAI và chiết khấu khi mua 10 vỉ; trang đã gửi báo giá.', true, [['k', 'Chào shop, cho em hỏi giá trâm JIZAI ạ'], ['p', 'Dạ chào anh/chị, MMH gửi báo giá ạ. Anh/chị cho xin [SĐT] để Sales tư vấn'], ['k', 'Mua 10 vỉ có chiết khấu không ạ']]],
  [DENT, 1, 'npp', ['NK-COMPOSITE'], 'cao', 'Phòng khám ở Đà Nẵng hỏi nơi mua composite ManiFill; nhân viên chưa trả lời.', true, [['k', 'Ở Đà Nẵng mua composite MANI ở đâu ạ?']]],
  [OPH, 1, 'sp', ['MK-DAO'], 'vua', 'Bác sĩ hỏi khác biệt dao rạch MSL 2.2 và 2.4; trang đã giải thích.', false, [['k', 'Dao MSL 2.2 với 2.4 khác nhau thế nào ạ'], ['p', 'Dạ khác độ rộng lưỡi, bác sĩ chọn theo kích thước đường rạch ạ']]],
  [DENT, 2, 'ev', [], 'vua', 'Khách hỏi lịch workshop JIZAI tháng 12 và cách đăng ký; trang gửi link.', false, [['k', 'Workshop JIZAI tháng 12 còn chỗ không ạ'], ['p', 'Dạ còn ạ, anh/chị đăng ký tại link này']]],
  [DENT, 3, 'kn', ['NK-MUI-KHOAN'], 'thap', 'Khách báo mũi khoan bị mòn nhanh; trang xin ảnh và số lô để kiểm tra.', true, [['k', 'Mũi khoan mua tháng trước dùng nhanh mòn quá'], ['p', 'Dạ anh/chị gửi giúp ảnh và số lô ạ']]],
  [OPH, 4, 'gia', ['NG-MANIPLER'], 'cao', 'Bệnh viện hỏi báo giá kìm đính da Manipler cho đợt mua sắm quý 1.', true, [['k', 'Cho xin báo giá Manipler ạ'], ['p', 'Dạ MMH gửi báo giá qua email ạ']]],
  [DENT, 5, 'spam', [], 'thap', 'Tin quảng cáo dịch vụ chạy quảng cáo, không liên quan.', false, [['k', 'Bên em nhận chạy ads giá rẻ']]],
  [DENT, 8, 'sp', ['NK-TAY-TRANG'], 'vua', 'Khách hỏi cách dùng gel tẩy trắng ManiShine tại phòng khám; trang hướng dẫn.', false, [['k', 'Tẩy trắng ManiShine để bao lâu ạ'], ['p', 'Dạ theo hướng dẫn 15 phút mỗi lượt ạ']]]
];
/* tên khách GIẢ + phân tích mở rộng v1.7 */
const NM = ['Nguyễn Văn An', 'Trần Thị Bình', 'Lê Minh Châu', 'Phạm Thu Dung', 'Hoàng Gia Huy', 'Vũ Ngọc Lan', 'Đỗ Quang Minh', 'Bùi Thanh Nga'];
const EX = [
  { ai: { asp: ['gia', 'tinhnang'], dt: 'giá trâm JIZAI mua 10 vỉ và độ dẻo khi qua ống tủy cong', kw: ['JIZAI', '10 vỉ', 'ống tủy cong'], kh: 'bs' }, src: { k: 'ad', d: '', c: 'Workshop JIZAI 12/2026', po: DENT + '_1000' } },
  { ai: { asp: ['muahang'], dt: 'nơi mua composite ở Đà Nẵng', kw: ['Đà Nẵng', 'composite'], kh: 'pk' }, src: { k: 'ad', d: '', c: 'Tin nhắn tư vấn composite', po: DENT + '_1005' } },
  { ai: { asp: ['tinhnang', 'congdung'], dt: 'khác biệt dao MSL 2.2 và 2.4, dùng cho đường rạch nào', kw: ['MSL 2.2', 'MSL 2.4'], kh: 'bs' }, src: { k: 'cmt', d: '', c: '' } },
  { ai: { asp: ['daotao'], dt: 'còn chỗ workshop JIZAI tháng 12 không', kw: ['workshop JIZAI', 'tháng 12'], kh: 'bs' }, src: { k: 'ad', d: '', c: 'Workshop JIZAI 12/2026', po: DENT + '_1000' } },
  { ai: { asp: ['khieunai', 'tinhnang'], dt: 'mũi khoan mòn nhanh sau 1 tháng', kw: ['mũi khoan', 'mòn nhanh'], kh: 'pk' }, src: { k: 'tu', d: '', c: '' } },
  { ai: { asp: ['gia'], dt: 'báo giá Manipler cho đợt mua sắm quý 1', kw: ['Manipler', 'báo giá'], kh: 'pk' }, src: { k: 'trang', d: '', c: '' } },
  { ai: { asp: [], dt: '', kw: [], kh: 'khac' }, src: { k: '', d: '', c: '' } },
  { ai: { asp: ['cachdung', 'quycach'], dt: 'thời gian để gel ManiShine và màu sau tẩy', kw: ['ManiShine', '15 phút'], kh: 'bs' }, src: { k: 'ad2', d: '', c: 'Tin nhắn tư vấn composite', po: DENT + '_1005' } }
];
function msgs(q) {
  const list = CV.map((c, i) => { const b = d(c[1], 9 + i % 8), a = d(c[1] + (i % 3), 8);
    const tx = c[7].map((m, j) => [m[0], d(c[1], 8 + j), m[1]]);
    return { id: 't_' + (100 + i), pg: c[0], a, b, n: tx.length, nk: tx.filter((m) => m[0] === 'k').length, np: tx.filter((m) => m[0] === 'p').length,
      fr: tx.some((m) => m[0] === 'p') ? [6, 45, 12, 3, 130, 9, '', 20][i] : '', av: 10, un: tx[tx.length - 1][0] === 'k', cu: 'K' + (1000 + i),
      ink: tx.filter((m) => m[0] === 'k').length, inp: tx.filter((m) => m[0] === 'p').length, kt: tx.filter((m) => m[0] === 'k').map((m) => m[1]),
      ai: Object.assign({ t: c[2], p: c[3], need: c[4], s: c[5], call: c[6], v2: true }, EX[i % EX.length].ai), tx, nm: NM[i % NM.length], src: EX[i % EX.length].src };
  });
  return { ok: true, v: 2, from: q.from, to: q.to, can: true, list,
    aspects: { gia: 'Giá, khuyến mãi', congdung: 'Công dụng, chỉ định', tinhnang: 'Tính năng, công nghệ', cachdung: 'Cách dùng, kỹ thuật', quycach: 'Màu, cỡ, quy cách', muahang: 'Mua, giao hàng', daotao: 'Đào tạo, hội thảo', sosanh: 'So sánh hãng khác', khieunai: 'Lỗi, đổi trả' },
    kh: { bs: 'Bác sĩ', pk: 'Phòng khám, bệnh viện', dl: 'Đại lý, cửa hàng', sv: 'Sinh viên', bn: 'Người bệnh', khac: 'Chưa rõ' },
    srcs: { ad: 'Quảng cáo', ad2: 'Có thể từ quảng cáo', cmt: 'Bình luận bài đăng', trang: 'Nút nhắn tin trên trang', tu: 'Khách tự nhắn', '': 'Chưa rõ' },
    camps: { 'Workshop JIZAI 12/2026': { sp: 1500000, n: 0 }, 'Tin nhắn tư vấn composite': { sp: 630000, n: 36 } },
    posts: { [DENT + '_1000']: { d: d(0, 10), m: 'Workshop hands-on trâm máy JIZAI tại Hà Nội', u: 'https://www.facebook.com/', p: I('wk1') }, [DENT + '_1005']: { d: d(6, 11), m: 'Composite thẩm mỹ MANI: màu sắc tự nhiên, dễ đánh bóng.', u: 'https://www.facebook.com/', p: I('pr2') } },
    topics: { gia: 'Hỏi giá', mua: 'Muốn mua / đặt hàng', sp: 'Hỏi sản phẩm / cách dùng', ev: 'Sự kiện · đào tạo', npp: 'Tìm nơi mua / đại lý', kn: 'Khiếu nại · lỗi sản phẩm', hop: 'Hợp tác · tuyển dụng', spam: 'Rác · quảng cáo', khac: 'Khác' },
    ai: { use: { usd: 0.12 }, cap: 5, on: true } };
}
function msgOpen(q) { const c = msgs({}).list.find((x) => x.id === q.id); return { ok: true, id: q.id, pg: c.pg, who: ['Khách hàng (tên giả)'], tx: c.tx, inbox: 'https://business.facebook.com/latest/inbox/all' }; }
function digest(q) {
  if (q.subj) { global.SJIN = { subj: q.subj, data: JSON.parse(q.data || '{}') };
    return { ok: true, from: q.from, to: q.to, page: q.page, subj: q.subj, at: d(0, 10), headline: 'Video hướng dẫn kéo người xem gấp 2 lần ảnh; khách nhắn hỏi nhiều về cách dùng.',
      points: [{ kind: 'tot', area: 'bai', title: 'Video hiệu quả nhất', text: 'Video có trung vị 3.900 người xem / bài, gấp 2,1 lần ảnh.' }, { kind: 'chu_y', area: 'bai', title: 'Thiếu ca lâm sàng', text: 'Nhóm này chưa có bài ca lâm sàng.' }],
      actions: ['Ca lâm sàng tạo hình ống tủy cong bằng JIZAI · video 60 giây · ca lâm sàng · thứ Năm 19h', 'Hướng dẫn chọn trình tự trâm JIZAI · album ảnh · hướng dẫn · thứ Ba 11h', 'Giải đáp câu hỏi khách hay nhắn về JIZAI · bài chữ + ảnh · cách dùng · thứ Bảy sáng'] }; }
  global.DGIN = JSON.parse(q.data || '{}');
  return { ok: true, from: q.from, to: q.to, page: q.page, at: d(0, 10), headline: 'Người xem bài tăng 25% so với kỳ trước, chủ yếu nhờ video workshop JIZAI; quảng cáo tin nhắn rẻ nhất trên mỗi kết quả.',
    points: [{ kind: 'tot', area: 'bai', title: 'Video kéo người xem', text: 'Video có 4.120 người xem / bài, gấp 2 lần ảnh (2.052). Bài "Workshop hands-on trâm máy JIZAI" (06/12) dẫn đầu với 4.820 người xem.' },
      { kind: 'chu_y', area: 'bai', title: 'Bài chữ ít người xem', text: 'Bài chỉ có chữ đạt 820 người xem, thấp nhất trong các định dạng.' },
      { kind: 'tot', area: 'quang_cao', title: 'Tin nhắn tư vấn hiệu quả', text: 'Chiến dịch tin nhắn composite có chi phí 17.500 đ / cuộc trò chuyện, MIR 2,1%.' },
      { kind: 'xau', area: 'quang_cao', title: 'DIA-BURS lặp lại nhiều', text: 'Tần suất 3,4: mỗi người thấy quảng cáo hơn 3 lần, nên làm mới nội dung.' },
      { kind: 'chu_y', area: 'tin_nhan', title: 'Trả lời chưa đủ nhanh', text: '67% khách mới được trả lời trong 15 phút, chưa đạt mức 90%. 3 cuộc đang chờ trả lời.' },
      { kind: 'tot', area: 'tin_nhan', title: 'Khách hỏi giá JIZAI', text: '2 cuộc hỏi giá, nhiều nhất về trâm máy JIZAI; 4 khách nên được Sales gọi lại.' }],
    actions: ['Đăng thêm 2 video hướng dẫn trâm máy JIZAI trong 2 tuần tới.', 'Làm mới hình quảng cáo DIA-BURS để giảm tần suất lặp.', 'Bật trả lời tự động ngoài giờ trên Meta Business Suite để giữ mức trả lời dưới 15 phút.'] }; }
/* v1.9: nhãn Claude giả cho vài bài, cảnh báo giả, hỏi đáp giả, nội dung tin nhắn tải khi mở */
function lab(posts) { const o = {}; posts.forEach((p, i) => { if (i % 3 === 0) o[p.id] = [i % 2 ? 'ev' : 'sp', i % 2 ? 'ev,dk' : 'hd,cn', /JIZAI|trâm/i.test(p.m) ? 'NK-TRAM-MAY' : '', 'Tóm tắt giả của bài ' + i]; }); return o; }
const AL = [{ k: 'm|t_101|x', kind: 'msg', pg: DENT, at: d(0, 8), title: 'Khách quan tâm mua hàng chờ trả lời 3 giờ', text: 'Phòng khám hỏi nơi mua composite, nhân viên chưa trả lời.', ref: 't_101' },
  { k: 'p|' + DENT + '_1000', kind: 'post', pg: DENT, at: d(0, 10), title: 'Bài lan toả gấp 3,2 lần mức thường, chưa chạy quảng cáo', text: '"Workshop hands-on trâm máy JIZAI" · 4.820 người xem.', ref: DENT + '_1000' },
  { k: 'a|c2|w', kind: 'ad', pg: '', at: d(0), title: 'Chiến dịch tần suất 3,4 lần / ngày', text: 'DIA-BURS Q4: mỗi người thấy quảng cáo hơn 3 lần.', ref: 'c2' }];
function ask(q) { global.ASKIN = { q: q.q, data: JSON.parse(q.data || '{}') }; return { ok: true, q: q.q, answer: 'Bài "Workshop hands-on trâm máy JIZAI" (06/12) nhiều người xem nhất, 4.820 người, gấp 2 lần bài trung vị.', points: ['Video hút người xem gấp 2 lần ảnh.'], next: ['Bài nào ít người xem nhất?', 'Nên chạy quảng cáo cho bài nào?'], left: 29 }; }
function msgTx(q) { const c = msgs({}).list.find((x) => x.id === q.id); return { ok: true, id: q.id, tx: c ? c.tx : [] }; }
/* v2.0: khách hàng (gộp theo Mã khách) + lịch sử chăm sóc — dữ liệu GIẢ */
const CARE = [];
const STATUS = ['Mới', 'Đang tư vấn', 'Đã gửi báo giá', 'Hẹn gặp / dùng thử', 'Đã mua', 'Đã chuyển Sales / NPP', 'Không có nhu cầu'];
const KINDS = ['Nhắn tin', 'Gọi điện', 'Gửi báo giá', 'Gặp trực tiếp', 'Chuyển Sales / NPP', 'Ghi chú'];
function custTx(c, i) { const tx = c.tx.slice(); if (i % 3 === 0) tx.unshift(['k', d(14 + i, 10), 'Cho em hỏi thông tin sản phẩm ạ'], ['p', d(14 + i, 11), 'Dạ MMH gửi anh/chị tài liệu ạ']); if (i === 0 || i === 5) tx.push(['k', tx[tx.length - 1][1], 'Số của em là [SĐT]']); return tx; }
function rounds(tx) { const out = []; let cur = null; tx.forEach((m) => { const dd = m[1].slice(0, 10); if (!cur || (m[0] === 'k' && (new Date(dd) - new Date(cur[1])) / 864e5 > 2)) { cur = [dd, dd, 0]; out.push(cur); } if (m[0] === 'k') { if (dd > cur[1]) cur[1] = dd; cur[2]++; } }); return out; }
function cust() {
  const L = msgs({}).list.map((c, i) => { const tx = custTx(c, i), rd = rounds(tx), care = CARE.filter((x) => x.cu === c.cu && !x.del);
    const o = { cu: c.cu, pg: [c.pg], ids: [c.id], a: tx[0][1], b: c.b, nk: tx.filter((m) => m[0] === 'k').length, np: tx.filter((m) => m[0] === 'p').length, ph: i === 0 || i === 5, ml: false, un: c.un, rn: rd.length, rd,
      src: c.src, ai: { t: c.ai.t, p: c.ai.p, need: c.ai.need, s: c.ai.s, call: c.ai.call, asp: c.ai.asp, dt: c.ai.dt, kw: c.ai.kw, kh: c.ai.kh }, nm: c.nm, cn: care.length };
    if (care.length) { const l = care[care.length - 1]; o.cl = { at: l.at, by: l.by, kind: l.kind, text: l.text }; o.st = (care.filter((x) => x.st).pop() || {}).st || ''; o.next = (care.filter((x) => x.next).pop() || {}).next || ''; }
    if (i === 2 && !care.length) { o.cn = 1; o.cl = { at: d(1, 15), by: 'Thuong', kind: 'Gọi điện', text: 'Đã tư vấn' }; o.st = 'Đang tư vấn'; o.next = day(d(1)); }
    return o; });
  return { ok: true, v: 1, can: true, list: L, status: STATUS, kinds: KINDS, gap: 2, at: d(0, 10) };
}
function custGet(q) {
  const i = msgs({}).list.findIndex((c) => c.cu === q.cu); if (i < 0) return { ok: false, error: 'Không có khách này' };
  const c = msgs({}).list[i], tx = custTx(c, i);
  return { ok: true, cu: c.cu, nm: c.nm, convs: [{ id: c.id, pg: c.pg, a: tx[0][1], b: c.b, tx, rd: rounds(tx), ai: c.ai }], care: CARE.filter((x) => x.cu === c.cu && !x.del), status: STATUS, kinds: KINDS };
}
function careAdd(q) { global.CAREIN = q; const dup = CARE.find((x) => x.rid === q.rid); if (dup) return { ok: true, dup: true, id: dup.id };
  const it = { id: 'C' + (CARE.length + 1), cu: q.cu, conv: '', pg: '', at: d(0, 11), by: 'Giang', kind: q.kind, text: q.text || '', st: q.st || '', next: q.next || '', contact: q.contact || '', rid: q.rid };
  CARE.push(it); return { ok: true, item: it }; }
function careDel(q) { const x = CARE.find((y) => y.id === q.id); if (x) x.del = true; return { ok: true }; }
module.exports = { boot, media, adSum, GEN, msgs, msgOpen, digest, lab, AL, ask, msgTx, cust, custGet, careAdd, careDel, CARE };
