# huperoptik.com.vn trên Cloudflare

Website tĩnh, giao diện theo huperoptikusa.com, nội dung lấy từ web WordPress cũ và giữ nguyên đường dẫn.
Chạy trên Cloudflare Workers (static assets) như autospavietnam.com.

- `data/noi-dung.json`: trang, sản phẩm và bài viết; `data/dai-ly.json`: danh sách đại lý
- `static/`: ảnh, font, `site.css`, `site.js`
- `build.mjs`: dựng `dist/`, không cần cài thư viện

```bash
node build.mjs
npx wrangler deploy
```
