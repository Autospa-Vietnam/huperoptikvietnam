# huperoptik.com.vn trên Cloudflare

Website tĩnh và một Worker nhỏ cho ô hỏi tư vấn, giao diện theo huperoptikusa.com, nội dung lấy từ web WordPress cũ và giữ nguyên đường dẫn.
Chạy trên Cloudflare Workers (static assets) như autospavietnam.com.

- `data/noi-dung.json`: trang, sản phẩm và bài viết; `data/dai-ly.json`: danh sách đại lý
- `static/`: ảnh, font, `site.css`, `site.js`
- `static/bao-gia.js`, `static/bao-gia.css`: trang mở đầu hiện trước trang chủ, gồm ô hỏi tư vấn và bảng "Xây dựng báo giá" (bảng này có cả ở trang báo giá)
- `static/img/porsche-918.jpg`: ảnh của EH L trên Unsplash (unsplash.com/photos/09o4rMqEIUE), Unsplash License, dùng thương mại được
- `static/img/sp-phim-ceramic.jpg`: ảnh của Mathias Reding trên Unsplash (unsplash.com/photos/u-czF52u8S8), Unsplash License, đã cắt và chuyển đen trắng
- `static/gia.mjs`: giá (đã gồm VAT), mã phim và danh sách xe, chép từ mục Hüper Optik trên autospavietnam.com, các mã BC (Black Ceramic) để riêng ở `GIA_BC`. `build.mjs` báo lỗi nếu giá ở đây khác bảng giá trong bài 854.
- `src/worker.js`: trả lời ô hỏi tư vấn (`POST /api/hoi`, Workers AI). Dữ liệu là `/tu-van.json` do `build.mjs` tạo. Câu trả lời có số không nằm trong dữ liệu sẽ bị loại. Không lưu thông tin khách.
- `build.mjs`: dựng `dist/`, không cần cài thư viện

```bash
node build.mjs
npx wrangler deploy
```

## Tên miền (từ 24/12/2026)

- `huperoptik.com.vn` gắn vào Worker `huperoptik`; `www` gắn vào Worker `huperoptik-www`, chỉ chuyển hướng 301 về tên miền chính.
- `baohanh` (A 45.252.248.100), `mail` (A 103.28.39.15) và MX để chế độ DNS only, không bật proxy.
- Quay lại web cũ: gỡ hai tên miền khỏi Worker, tạo lại A `@` → 103.90.232.87 và CNAME `www` → `huperoptik.com.vn`, cả hai DNS only.
