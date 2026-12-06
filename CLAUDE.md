# MMH Social Pulse — quy tắc cho Claude

Kho CÔNG KHAI (GitHub Pages từ `main`). Người dùng là nhân sự MANI Medical Hanoi — **trả lời bằng tiếng Việt**.
App: `index.html` + `app.js` + `app.css` + PWA (`manifest.webmanifest`, `sw.js`, `icons/`). Máy chủ: `mmh-backend ▸ backends/social/` (hồ sơ `docs/social-pulse/`), URL ở `window.SP_API`.

- Đăng nhập = phiên Training Hub `localStorage.mmh_tk` (dùng chung Report Hub / CRM). Dữ liệu: `spBoot` (đệm `localStorage.sp_boot_v1`, mở là hiện ngay).
- Khoảng thời gian (v1.2): `U.rk` (7 · 28 · 90 · m0 · m1 · q0 · fy0 · fy1 · 365 · all · `ym:yyyy-MM` · `fy:yyyy` · `c` + `U.from/to`), `rangeOf()` = from · to · kỳ trước · cùng kỳ năm trước; khoảng ngoài bài đã tải ⇒ `spBoot {from,to}`; biểu đồ tự gom tuần (> 120 ngày) / tháng (> 400 ngày); bài cũ > 75 ngày ⇒ `spMedia` lấy ảnh mới.
- Tổng quan (v1.3, mặc định khi mở): 10 con số so kỳ trước (rê chuột xem cách tính), "Hiệu quả cao nhất" (nhiều người xem · tỷ lệ tương tác cao nhất trong các bài ≥ trung vị người xem · lan toả tự nhiên · QC theo bài rẻ nhất / người tiếp cận · chiến dịch rẻ nhất / kết quả CHỈ so cùng mục tiêu), 3 biểu đồ nhỏ, bản đồ bài (người xem × tỷ lệ tương tác), xếp hạng bài + chiến dịch. Biểu đồ: 1 trục / biểu đồ (không 2 trục), màu nhóm GC đã kiểm bằng skill dataviz.
- v1.4 (06/12/2026): Tổng quan thêm Nhận định nhanh (`insights`), Đọc nhanh chỉ số (`metricsCard`: so mức thường của chính trang = trung vị 12 tháng `base`, đánh giá Cao / Khá / Trung bình / Thấp theo P25 · P50 · P75, nhãn `.vd up|ok|mid|lo` — KHÔNG dùng lớp `hi`, đã dùng cho ảnh nổi bật), Top bài theo chủ đề (`topBlock`), So sánh định dạng (`formatBlock`); MIR / chiến dịch đọc `spAdSum` (cả khoảng, không cộng trùng tiếp cận). Màn **Sản phẩm** (`renderProd`): 15 nhóm SP MMH (`PRODS` = bảng nhóm dùng chung với hệ thống thầu WTQ_GROUPS, nhận ra qua tên sản phẩm trong bài). Thời gian thực: hỏi `spGen` mỗi phút + khi mở lại app, nút ⟳ = `spFresh` (lấy bài mới ngay). Nút **Cài app** `#inst` (`install()`: Chrome / Edge / Android hộp cài, iPhone / Mac hướng dẫn).
- 3 màn: Bảng tin (thẻ bài kiểu Facebook, xem ảnh / album / video trong khung `openPost`), Hiệu quả (KPI, biểu đồ, 3 nhóm bài), Quảng cáo.
- KHÔNG đưa khoá, số liệu thật, ảnh bài thật, tên người bình luận vào kho này. Ảnh thử ở `tools/mock/img/` là ảnh giả.
- Giao diện Style M (Aptos, navy `#2C4A5E` / `#1F3442`), không emoji, không dấu gạch ngang dài.
- Đổi file ⇒ tăng `?v=` trong `index.html`; đổi quy tắc lưu đệm ⇒ tăng `V` trong `sw.js`.
- Thử: `python3 -m http.server 8791` ở gốc kho rồi `NODE_PATH=$(npm root -g) node tools/test.cjs [thư mục ảnh]` (máy chủ giả `tools/mock.cjs`, máy tính 1440 + iPhone 13).
