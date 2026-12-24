# huperoptik.com.vn trên Cloudflare

Website tĩnh, giao diện theo huperoptikusa.com, nội dung lấy từ web WordPress cũ và giữ nguyên đường dẫn.
Chạy trên Cloudflare Workers (static assets) như autospavietnam.com.

- `data/noi-dung.json`: trang, sản phẩm và bài viết; `data/dai-ly.json`: danh sách đại lý
- `static/`: ảnh, font, `site.css`, `site.js`
- `static/bao-gia.js`, `static/bao-gia.css`: bảng "Tự tạo báo giá" hiện trước trang chủ. Giá (đã gồm VAT), mã phim và danh sách xe nằm ở đầu `bao-gia.js`, chép từ mục Hüper Optik trên autospavietnam.com, bỏ các mã BC. Không lưu thông tin khách.
- `build.mjs`: dựng `dist/`, không cần cài thư viện

```bash
node build.mjs
npx wrangler deploy
```

## Tên miền (từ 24/12/2026)

- `huperoptik.com.vn` gắn vào Worker `huperoptik`; `www` gắn vào Worker `huperoptik-www`, chỉ chuyển hướng 301 về tên miền chính.
- `baohanh` (A 45.252.248.100), `mail` (A 103.28.39.15) và MX để chế độ DNS only, không bật proxy.
- Quay lại web cũ: gỡ hai tên miền khỏi Worker, tạo lại A `@` → 103.90.232.87 và CNAME `www` → `huperoptik.com.vn`, cả hai DNS only.
