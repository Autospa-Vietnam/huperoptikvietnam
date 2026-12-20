# Hüper Optik Việt Nam – huperoptik.com.vn

Website giới thiệu film cách nhiệt Hüper Optik, kèm bảng giá, báo giá theo xe, hệ thống đại lý
và bảo hành điện tử có phân quyền cho từng đại lý. Cùng công nghệ với dự án Autospa.

## Tính năng

**Website công khai**
- Trang chủ, Sản phẩm (Ceramic / Select / Klar / Fusion và thông số từng mã film)
- **Bảng giá dịch vụ** theo phân khúc xe × vị trí kính, đơn giá đã gồm VAT
- **Xây dựng báo giá**: khách chọn hãng → dòng xe → đời xe → mã film từng vị trí, xem tổng tiền gồm VAT,
  gửi yêu cầu tới đại lý, in / lưu PDF báo giá
- **Hệ thống đại lý** lọc theo tỉnh/thành
- **Kiểm tra bảo hành** bằng mã bảo hành, biển số, số khung hoặc số điện thoại (che bớt thông tin cá nhân)

**Quản trị (`/quan-tri`)**
- **Đại lý & phân quyền**: thêm/sửa/khoá đại lý; bật/tắt quyền kích hoạt bảo hành, chọn dòng film được bảo hành,
  đặt hạn mức số lượt; tạo tài khoản đăng nhập cho đại lý
- **Kích hoạt bảo hành điện tử**: đại lý chỉ thấy và kích hoạt được mã film thuộc dòng được cấp quyền, trong hạn mức;
  chặn trùng bảo hành cùng xe cùng vị trí; in phiếu bảo hành
- Nhà phân phối xem toàn bộ bảo hành, huỷ bảo hành (có lý do)
- **Yêu cầu báo giá** từ website (đại lý chỉ thấy yêu cầu gửi về mình)
- **Bảng giá & VAT**, **Sản phẩm film** (thời hạn bảo hành theo dòng), **Danh mục xe**, thông tin công ty
- Nhật ký thao tác; vai trò Quản trị / Nhân viên / Đại lý

## Công nghệ

Next.js 16 (App Router, Server Actions), PostgreSQL, Prisma 7, Tailwind CSS 4.

## Chạy trên máy

```bash
npm install
cp .env.example .env          # điền DATABASE_URL
npx prisma migrate deploy
npx prisma db seed            # dòng film, mã film, giá MẪU, danh sách xe
npm run dev
```

Lần đầu mở `/login` sẽ chuyển sang `/setup` để tạo tài khoản quản trị.

## Đưa lên mạng

1. Tạo cơ sở dữ liệu PostgreSQL trên Supabase (gói miễn phí), hoặc dùng tích hợp Supabase ngay trong Vercel.
2. Import kho này vào Vercel, đặt biến `DATABASE_URL` (hoặc để tích hợp Supabase tự tạo `POSTGRES_URL_NON_POOLING`).
3. `vercel.json` đã khai báo build tự chạy migrate + seed. Deploy xong mở `/setup` tạo tài khoản quản trị.
4. Gắn tên miền huperoptik.com.vn trong Vercel → Settings → Domains.

Giá trong seed là **giá mẫu**; sửa trong Quản trị → Bảng giá & VAT. Seed chạy lại không ghi đè dữ liệu đã sửa.
