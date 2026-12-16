# MMH FB Pulse — tiện ích Chrome / Edge

Đọc bài đăng công khai của các trang Facebook bệnh viện, chuỗi, khoa và hội chuyên ngành nhãn khoa / nha khoa
bằng chính Facebook đã đăng nhập trên máy bạn, rồi ghi vào Google Sheet **MMH FB Pulse**.

## Cài đặt (1 lần)
1. Tải `MMH_FB_Pulse.zip`, giải nén ra 1 thư mục.
2. Chrome: mở `chrome://extensions` (Edge: `edge://extensions`) ▸ bật **Developer mode** ▸ **Load unpacked** ▸ chọn thư mục vừa giải nén.
3. Đăng nhập Facebook trên trình duyệt này (nên dùng tài khoản riêng cho việc nghiên cứu, không dùng tài khoản quản trị trang MANI).
4. Mở 1 app MMH (Report Hub, CRM hoặc Social Pulse) bằng email công ty ⇒ tiện ích tự nhận phiên đăng nhập.

## Cập nhật lên bản mới
Tải `MMH_FB_Pulse.zip` mới ▸ giải nén ĐÈ vào đúng thư mục cũ ▸ `chrome://extensions` ▸ bấm nút tải lại (↻) ở thẻ MMH FB Pulse.
Popup hiện số phiên bản (v0.2.0 trở lên).

## Dùng
- Tự đọc mỗi 2 giờ (8:00–21:00): ≤ 8 trang / lượt, ≤ 40 trang / ngày, nghỉ 25–60 giây giữa các trang, chỉ bài 30 ngày gần nhất.
- Thứ tự: trang lâu chưa đọc nhất trước, rồi theo cột Ưu tiên (1 cao). Mỗi trang cuộn chậm (1,5–3,5 giây / lần), dừng khi gặp 3 bài cũ hơn 30 ngày,
  4 lần cuộn không có bài mới, hoặc quá 5 phút.
- Để **Hiện cửa sổ đọc nhỏ** (mặc định bật): cửa sổ thu nhỏ thì Facebook không vẽ trang ⇒ không tải thêm bài.
- Trang Facebook báo "Bạn hiện không xem được nội dung này" (link sai, trang đã xoá / hạn chế) ⇒ Sheet ▸ TRANG cột Theo dõi = "Không xem được" + ghi chú;
  sửa Link page đúng rồi đặt lại Theo dõi = Có.

## Thêm trang để theo dõi
- Cách nhanh: mở trang Facebook đó trên Chrome ▸ bấm biểu tượng tiện ích ▸ **Đọc trang đang mở** ⇒ trang được thêm vào Sheet (TRANG, Theo dõi = Có) và đọc ngay.
- Hoặc thêm 1 dòng vào tab TRANG của Sheet: Link page (https://www.facebook.com/…), Tên page, Theo dõi = Có, Ưu tiên 1–3.
- **Đọc ngay**: chạy 1 lượt. **Đọc trang đang mở**: đọc trang Facebook bạn đang xem. **Mở Google Sheet**: xem dữ liệu.
- Facebook hỏi đăng nhập / xác minh hoặc báo tạm chặn ⇒ tiện ích tự dừng và báo đỏ.
- Chỉ đọc nội dung bài của trang và số cảm xúc / bình luận / chia sẻ / lượt xem; không đọc tên hay nội dung bình luận của người khác.
