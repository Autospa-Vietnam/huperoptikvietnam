# Website Huperoptik.com.vn (bản dựng mẫu)

Mở `index.html` bằng trình duyệt là chạy (không cần cài đặt).

## Các mục
- Trang chủ, Sản phẩm (Ceramic / Select / Klar / Fusion)
- Bảng giá dịch vụ theo phân khúc xe, đơn giá đã gồm VAT
- Xây dựng báo giá: chọn hãng → dòng → đời xe → mã film từng vị trí → tổng tiền gồm VAT, gửi tới đại lý, in/lưu PDF
- Hệ thống đại lý (lọc theo tỉnh)
- Kiểm tra bảo hành (mã BH, biển số, VIN, SĐT)
- Cổng đại lý `#/dai-ly-portal`: kích hoạt bảo hành điện tử (chỉ các dòng film được cấp quyền, trong hạn mức), xem yêu cầu báo giá
- Quản trị `#/admin`: thêm/sửa/khóa đại lý, cấp quyền bảo hành theo dòng film + hạn mức, sửa bảng giá, hệ số phân khúc, thời hạn BH, hủy bảo hành, nhật ký

## Tài khoản demo (đổi ngay khi dùng thật)
- Quản trị: admin / admin123
- Đại lý: hanoi, saigon, danang / dealer123

## Sửa dữ liệu
- `js/data.js`: danh sách xe, mã film, giá mẫu, thuế VAT, đại lý mẫu
- Giá, đại lý, quyền: sửa trực tiếp trong trang Quản trị

## Lưu ý trước khi chạy thật
Bản này lưu dữ liệu trong trình duyệt (localStorage) để demo. Để đại lý ở nhiều nơi dùng chung,
cần thay `js/store.js` bằng lời gọi tới máy chủ (Node.js/PHP + MySQL, hoặc Firebase/Supabase).
Giao diện `js/app.js` giữ nguyên.
