// Dựng website tĩnh huperoptik.com.vn từ nội dung trong data/ ra dist/.
// Chạy: node build.mjs
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { GIA, THAN, XE, kieuThan } from "./static/gia.mjs";

const root = dirname(fileURLToPath(import.meta.url));
const read = (f) => readFileSync(join(root, "data", f), "utf8");
const DOMAIN = "https://huperoptik.com.vn";
const all = JSON.parse(read("noi-dung.json"));
const dealers = JSON.parse(read("dai-ly.json"));
const wordmark = read("wordmark.svg").replace(/^[\s\S]*?<svg/, "<svg");
const rhino = read("rhino.svg").replace(/^[\s\S]*?<svg/, "<svg");

const HOTLINE = "0929 292 999";
const TEL = "tel:0929292999";
const ZALO = "https://zalo.me/0929292999";
const MESSENGER = "https://m.me/huperoptikvn";
const FACEBOOK = "https://www.facebook.com/huperoptikvn";
const EMAIL = "huperoptikvietnam@gmail.com";
const BAO_GIA = "/bao-gia-phim-cach-nhiet-huper-optik/";
const XAY_DUNG = BAO_GIA + "#xay-dung";
const BAO_HANH = "/bao-hanh"; // Worker riêng huperoptik-bao-hanh, gắn bằng route huperoptik.com.vn/bao-hanh*. Không tạo trang hay chuyển hướng nào bắt đầu bằng /bao-hanh.

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const text = (h) => h.replace(/<(style|script)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/&#8211;/g, "–").replace(/&#822[01];/g, '"').replace(/&#8230;/g, "…").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const cut = (s, n) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(" ", n)) + "…");
const post = (id) => all.find((p) => p.id === id);
// Bài mẫu "Sản phẩm #1" chỉ có một dòng giữ chỗ nên không đưa sang, đường dẫn cũ chuyển về danh mục.
const PLACEHOLDER = all.filter((p) => p.type === "post" && p.title === "Sản phẩm #1");
const posts = all.filter((p) => p.type === "post" && !PLACEHOLDER.includes(p));

// ---------- Danh mục sản phẩm ----------
const OTO = "/chuyen-muc/phim-cach-nhiet-o-to/";
const NHA = "/chuyen-muc/phim-cach-nhiet-nha-kinh/";
const CATS = [
  { id: 77, path: OTO + "x3-ceramics/", name: "X3 Ceramics", intro: 618, img: "sp-ceramic", color: "#7fd321", group: "oto" },
  { id: 78, path: OTO + "phim-cach-nhiet-dong-phim-kim-loai/", name: "Dòng phim kim loại", sub: "Select Film Series", intro: 617, img: "sp-kim-loai", color: "#ff8a00", group: "oto" },
  { id: 80, path: NHA + "phim-toa-nha-thuong-mai/", name: "Phim cho Tòa nhà thương mại", short: "Tòa nhà thương mại", intro: 615, img: "sp-toa-nha", color: "#12a5a8", group: "nha" },
  { id: 81, path: NHA + "phim-cho-can-ho/", name: "Phim cho Nhà kính", intro: 614, img: "sp-nha-kinh", color: "#ffc400", group: "nha" },
  { id: 82, path: NHA + "phim-an-toan/", name: "Phim An toàn", intro: 613, img: "sp-an-toan", color: "#e8503a", group: "nha" },
];
// Trang chỉ giới thiệu, không có giá. Không gắn tên Hüper Optik vào dòng phim này.
const CERAMIC = {
  path: OTO + "phim-ceramic-truyen-thong/", name: "Phim Ceramic truyền thống", img: "sp-phim-ceramic", color: "#3a3f42",
  teaser: "Black Ceramic (BC), dòng phim truyền thống với công nghệ Ceramic Nhôm Nitride, tông đen, cản nhiệt hồng ngoại và hơn 99% tia UV, không cản sóng điện thoại hay định vị.",
};
const FILM_IDS = [961, 963, 962, 960, 964, 945, 946]; // C05, C15, C20, C30, C40, Drei, Sech
const FILM_CODE = { 961: "C05", 963: "C15", 962: "C20", 960: "C30", 964: "C40", 945: "Drei", 946: "Sech" };

// Thông số lấy thẳng từ bảng trong bài giới thiệu của từng dòng
function specs(id) {
  const rows = [...post(id).content.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map((r) => [...r[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map((c) => text(c[1])));
  const head = rows.shift() ?? [];
  const at = (n) => head.findIndex((h) => h.startsWith(n));
  return rows.map((r) => ({ name: r[0], vlt: r[at("VLT")], uv: r[at("UVR")], tser: r[at("TSER")], vlr: r[at("VLR % (EXT)")] }));
}
const SPEC = {};
for (const s of specs(618)) SPEC["C" + s.name.match(/\d+$/)[0]] = s;
for (const s of specs(617)) SPEC[s.name] = s;

// ---------- Nội dung bài viết ----------
function clean(html) {
  return html
    .replace(/<style[\s\S]*?<\/style>/g, "")
    .replace(/ (srcset|sizes|decoding|style|class|data-[\w-]+)="[^"]*"/g, "")
    .replaceAll(DOMAIN + "/", "/")
    .replace(/(<img[^>]*src=")([^"]+)-\d+x\d+(\.\w+")/g, (m, a, b, c) => (existsSync(join(root, "static", decodeURI(b + c.slice(0, -1)))) ? a + b + c : m))
    .replace(/<img([^>]*?) width="\d+" height="\d+"/g, "<img$1")
    .replace(/<img(?![^>]*loading=)/g, '<img loading="lazy"')
    .replace(/<table/g, '<div class="bang"><table').replace(/<\/table>/g, "</table></div>")
    .replace(/<iframe/g, '<iframe loading="lazy" title="Nội dung nhúng"')
    .replace(/<tr[^>]*>(\s*<td[^>]*>(\s|&nbsp;|\u00a0)*<\/td>)+\s*<\/tr>/g, "")
    .replace(/<p>(&nbsp;|\u00a0|\s)*<\/p>/g, "")
    .replace(/<(\/?)h1/g, "<$1h2");
}

// ---------- Khung trang ----------
const ic = {
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 5h20v14H2z" fill="currentColor"/><path d="m2 6 10 8L22 6" stroke="#82bc00" stroke-width="2" fill="none"/></svg>',
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02z"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="m15.5 15.5 5.5 5.5" stroke="currentColor" stroke-width="2"/></svg>',
  fb: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.25-1.5 1.54-1.5h1.65V3.6A22 22 0 0 0 14.3 3.5c-2.4 0-4 1.46-4 4.14V9.9H7.6V13h2.7v8z"/></svg>',
  mess: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3C6.9 3 3 6.7 3 11.5c0 2.6 1.1 4.8 3 6.3V21l2.9-1.6c1 .3 2 .4 3.1.4 5.1 0 9-3.6 9-8.4S17.100 3 12 3m.9 11.200-2.300-2.400-4.400 2.400 4.800-5.100 2.300 2.400 4.400-2.400z"/></svg>',
};
const menu = [
  ["/", "Trang chủ"],
  ["/phim-cach-nhiet-o-to/", "Phim ô tô", [...CATS.filter((c) => c.group === "oto"), CERAMIC].map((c) => [c.path, c.name])],
  ["/phim-cach-nhiet-nha-kinh/", "Phim nhà kính", CATS.filter((c) => c.group === "nha").map((c) => [c.path, c.name])],
  ["/chuyen-muc/tin-tuc/", "Blog"],
  ["/store/", "Đại lý"],
  ["/chuyen-muc/trai-nghiem-thuc-te/", "Trải nghiệm thực tế"],
  [BAO_HANH, "Bảo hành"],
  ["/lien-he/", "Liên hệ"],
  [XAY_DUNG, "Báo giá", null, "nut-gia"],
];

const pages = []; // { path, lastmod }
function page({ path, title, desc = "", image = "/wp-content/uploads/2021/11/HO-visual-6.png", body, active = path, lastmod, index = true, type = "website", head = "", truoc = "", js = "" }) {
  const isActive = (href) => (href === active ? ' class="on" aria-current="page"' : "");
  const html = `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
${desc ? `<meta name="description" content="${esc(desc)}">\n` : ""}${index ? `<link rel="canonical" href="${DOMAIN}${path}">` : '<meta name="robots" content="noindex">'}
<meta property="og:locale" content="vi_VN"><meta property="og:type" content="${type}"><meta property="og:site_name" content="Huper Optik Việt Nam">
<meta property="og:title" content="${esc(title)}">${desc ? `<meta property="og:description" content="${esc(desc)}">` : ""}<meta property="og:url" content="${DOMAIN}${path}"><meta property="og:image" content="${DOMAIN}${image}">
<meta name="theme-color" content="#82bc00">
<link rel="icon" href="/img/icon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/b-vietnamese-300.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/site.css">${head}
<script>if(location.hostname==="huperoptik.com.vn"){var g=document.createElement("script");g.async=1;g.src="https://www.googletagmanager.com/gtag/js?id=G-RHNFFWRFSS";document.head.append(g);window.dataLayer=[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config","G-RHNFFWRFSS")}</script>
</head>
<body>
${truoc}<a class="skip" href="#main">Tới nội dung</a>
<div class="top"><div class="w"><a href="mailto:${EMAIL}">${ic.mail}${EMAIL}</a><a href="${TEL}">${ic.phone}${HOTLINE}</a></div></div>
<header class="head"><div class="hw">
<a class="logo" href="/" aria-label="Hüper Optik Việt Nam">${wordmark}</a>
<input type="checkbox" id="mo" class="mo" aria-label="Mở menu"><label for="mo" class="burger" aria-hidden="true"><i></i><i></i><i></i></label>
<nav><ul>${menu.map(([h, t, sub, lop]) => `<li${sub || lop ? ` class="${lop ?? "has"}"` : ""}><a href="${h}"${isActive(h)}>${t}</a>${sub ? `<ul>${sub.map(([a, b]) => `<li><a href="${a}"${isActive(a)}>${b}</a></li>`).join("")}</ul>` : ""}</li>`).join("")}</ul></nav>
<button class="sb" type="button" aria-label="Tìm kiếm">${ic.search}</button>
</div><form class="sf" hidden><input type="search" placeholder="Tìm mã phim, bài viết…" aria-label="Tìm kiếm"><div class="sr" aria-live="polite"></div></form></header>
<main id="main">
${body}
</main>
<footer><div class="f1"><div class="w"><a href="/phim-cach-nhiet-o-to/">Phim cách nhiệt ô tô</a><a href="/phim-cach-nhiet-nha-kinh/">Phim cách nhiệt nhà kính</a><a href="/chuyen-muc/tin-tuc/">Blog</a><a href="/store/">Đại lý</a><a href="${BAO_HANH}">Bảo hành</a><a href="/lien-he/">Liên hệ</a></div></div>
<div class="f2"><div class="w"><b>Công ty TNHH Green View Việt Nam</b><br>Địa chỉ: Lô B9,11,13/D7 Khu ĐTM Cầu Giấy - Dịch Vọng - Cầu Giấy – Hà Nội<br>Mã số thuế: 0106010664</div></div></footer>
<div class="float"><a href="${MESSENGER}" aria-label="Nhắn Messenger" style="background:#1877f2">${ic.mess}</a><a href="${ZALO}" aria-label="Nhắn Zalo" style="background:#0068ff"><b>Zalo</b></a><a href="${TEL}" aria-label="Gọi ${HOTLINE}" style="background:#5fa800">${ic.phone}</a></div>
<script src="/site.js" defer></script>${js}
</body>
</html>
`;
  const out = join(root, "dist", path === "/404" ? "404.html" : join(path, "index.html"));
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
  if (index) pages.push({ path, lastmod });
}

// ---------- Khối dùng chung ----------
const btn = (href, label, cls = "") => `<a class="btn ${cls}" href="${href}">${label}</a>`;
// Phim nhà kính chưa có giá trên web nên không dẫn vào bảng chọn xe.
const nutGia = (nhom) => (nhom === "oto" ? btn(XAY_DUNG, "Xây dựng báo giá", "to") : btn(BAO_GIA, "Nhận báo giá", "to"));
const mosaic = (c) => `<span class="mos" style="--c:${c.color};background-image:url(/img/${c.img}.jpg)">${"<i></i>".repeat(9)}</span>`;
const firstPara = (id) => {
  const ps = [...post(id).content.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) => text(m[1]));
  return ps.find((p) => p.length > 90) ?? text(post(id).content);
};
const teaser = (id) => cut(firstPara(id).replace(/[^.]*:$/, "").trim(), 190);
const strengths = (id) => clean(post(id).content.match(/<ul[\s\S]*?<\/ul>/)?.[0] ?? "");
const catCard = (c) => `<article class="sp"><a href="${c.path}" aria-label="${c.name}">${mosaic(c)}</a><h3><a href="${c.path}">${c.short ?? c.name}</a></h3><p>${esc(c.teaser ?? teaser(c.intro))}</p>${btn(c.path, "Xem thêm")}</article>`;
const newsCard = (p) => `<article class="bai"><a class="anh" href="${p.path}"${p.image ? ` style="background-image:url('${p.image}')"` : ""} aria-label="${esc(p.title)}">${p.image ? "" : '<img src="/img/te-giac.svg" alt="" loading="lazy">'}</a><time datetime="${p.date}">${p.date.split("-").reverse().join("/")}</time><h3><a href="${p.path}">${esc(p.title)}</a></h3><p>${esc(cut(text(p.content), 150))}</p></article>`;
const cta = `<section class="toi cta"><div class="w"><h2>Bảo vệ xe và ngôi nhà của bạn ngay hôm nay!</h2><p>Hotline <a href="${TEL}">${HOTLINE}</a> · Email <a href="mailto:${EMAIL}">${EMAIL}</a></p><div class="hang">${btn(TEL, "Gọi tư vấn")}${btn(ZALO, "Nhắn Zalo")}${btn("/store/", "Tìm đại lý")}</div><div class="mxh"><a href="${FACEBOOK}" aria-label="Facebook">${ic.fb}</a><a href="${MESSENGER}" aria-label="Messenger">${ic.mess}</a></div></div></section>`;
const split = (kicker, title, img, desc, buttons) => `<section class="doi"><div class="trai" style="background-image:url(${img})"><div><small>${kicker}</small><h1>${title}</h1>${buttons}</div></div><div class="phai"><div>${desc}</div></div></section>`;

function filmBlock(p) {
  const code = FILM_CODE[p.id];
  const s = SPEC[code];
  const n = (v) => parseInt(String(v).replace(/\D/g, ""), 10);
  const bar = (label, v, shown) => `<div class="tt"><span>${label}</span><div><i style="width:${v}%">${v > 22 ? shown : ""}</i>${v > 22 ? "" : `<b>${shown}</b>`}</div></div>`;
  return `<article class="phim" id="${code.toLowerCase()}"><div class="mota"><h2><a href="${p.path}">${/^C\d/.test(code) ? "Ceramic " + code.slice(1) : "Select " + code}</a></h2><h3>${esc(p.title)}</h3>${clean(p.content).replace(/<(p|div)>\s*<img[^>]*>\s*<\/\1>/g, "")}${nutGia("oto")}</div>
<div class="so"><div class="vong" style="--p:${n(s.tser)}"><b>${n(s.tser)}%</b></div><p class="vt">Tổng năng lượng mặt trời loại bỏ (TSER)</p>${bar("Cản tia UV", 99, s.uv.replace(/\s/g, "") + "%")}${bar("Truyền sáng (VLT)", n(s.vlt), n(s.vlt) + "%")}${bar("Phản xạ ngoài (VLR)", n(s.vlr), n(s.vlr) + "%")}</div></article>`;
}

// ---------- Dựng trang ----------
rmSync(join(root, "dist"), { recursive: true, force: true });
cpSync(join(root, "static"), join(root, "dist"), { recursive: true });
writeFileSync(join(root, "dist/img/icon.svg"), rhino.replace("<svg", '<svg color="#5fa800"'));
writeFileSync(join(root, "dist/img/te-giac.svg"), rhino.replace("<svg", '<svg color="#cfd2d0"'));

// Trang chủ
const hex = (inner) => `<svg class="hex" viewBox="0 0 60 68" aria-hidden="true"><path d="M30 3 57 18.500v31L30 65 3 49.500v-31z" fill="none" stroke="currentColor" stroke-width="4.500"/><g fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${inner}</g></svg>`;
const FEAT = [
  ["Giữ mát cho xe và nhà", "Giảm hẳn bức xạ nhiệt từ bên ngoài vào, giúp bạn để xe dưới nắng mà ít bị hấp thụ nhiệt vào trong xe.", '<circle cx="30" cy="34" r="7"/><path d="M30 19v4M30 45v4M15 34h4M41 34h4M19.500 23.500l3 3M37.500 41.500l3 3M40.500 23.500l-3 3M22.500 41.500l-3 3"/>'],
  ["Tiết kiệm nhiên liệu", "Dán phim cách nhiệt Hüper Optik giúp giữ mát, nhờ đó giảm tiêu thụ nhiên liệu.", '<path d="M33 18 21 36h8l-2 14 12-18h-8z"/>'],
  ["Chống tia UV", "Loại bỏ hơn 99% tia cực tím (tia UV), bảo vệ sức khỏe và ngăn quá trình lão hóa, phai màu của đồ đạc.", '<path d="M17 27v8a5 5 0 0 0 10 0v-8M32 27l5 14 5-14M16 47l28-26"/>'],
  ["Chống chói, tầm nhìn rõ", "Phản xạ gương thấp, tầm nhìn được mở rộng với độ trong suốt cao, giúp bạn quan sát thật ảnh nhất.", '<path d="M14 34s6-10 16-10 16 10 16 10-6 10-16 10-16-10-16-10z"/><circle cx="30" cy="34" r="4"/>'],
  ["Riêng tư, thẩm mỹ", "Bảo vệ sự riêng tư và tăng tính thẩm mỹ cho ô tô, kín đáo từ bên ngoài nhưng rõ ràng từ bên trong.", '<path d="M15 24h30M15 31h30M15 38h30M15 45h30"/>'],
  ["An toàn", "Phim An toàn Hüper Optik được thiết kế để giữ cố định các mảnh kính vỡ, tăng cường khả năng chống chịu va đập.", '<path d="M20 32h20v15H20zM24 32v-5a6 6 0 0 1 12 0v5M30 38v4"/>'],
];
const home = post(310);
const news = posts.filter((p) => p.cats.includes(1)).sort((a, b) => b.date.localeCompare(a.date));
// Trang mở đầu (ô hỏi tư vấn và bảng xây dựng báo giá) hiện trước trang chủ, mỗi lượt ghé web một lần (static/bao-gia.js).
// Mặc định ẩn, nên không có JavaScript vẫn xem được trang chủ.
// Bảng "Xây dựng báo giá" dùng ở trang mở đầu và trang báo giá.
const tinhGia = (nut = "") => `<section class="tinh-gia" id="xay-dung"><div class="khung"><h2>Xây dựng báo giá</h2>
<p class="dan-tv">Chọn xe, kính nóc và mã phim cho từng vị trí kính. Web tự tính giá đã gồm VAT, tạo báo giá để anh/chị gửi về email hoặc Zalo lưu lại.</p>
<div class="luoi"><div class="hop">
<h3><em>1</em>Xe của bạn</h3>
<div class="xe"><label><span>Hãng xe</span><select id="tv-hang"><option value="">Chọn hãng</option></select></label><label><span>Dòng xe</span><select id="tv-xe"><option value="">Chọn dòng xe</option></select></label></div>
<label><span>Kiểu thân xe (tính số kính sườn)</span><select id="tv-than"></select></label>
<p class="luu-y" hidden></p>
<h3><em>2</em>Kính nóc</h3><select id="tv-noc" aria-label="Kính nóc"></select>
<h3><em>3</em>Mã phim cho từng vị trí</h3>
<div class="cac-hang"><div class="kinh ten"><span class="vi">Vị trí</span><span>Mã phim</span><span class="dg">Đơn giá</span><span class="sl">Số lượng</span></div></div>
</div><div class="hop ket">
<h3>Bảng tính báo giá</h3><p class="tom"></p>
<table class="bang"><tbody></tbody><tfoot><tr><td>Tổng cộng</td><td class="tong" aria-live="polite"></td></tr></tfoot></table>
<p class="nho">Giá đã gồm phim, công lắp đặt và VAT. Bảo hành điện tử 10 năm.</p>
<div class="khach-tv"><input name="ten" placeholder="Họ tên" aria-label="Họ tên" autocomplete="name" maxlength="120"><input name="sdt" placeholder="Số điện thoại" aria-label="Số điện thoại" type="tel" autocomplete="tel" maxlength="20"><input name="email" placeholder="Email (không bắt buộc)" aria-label="Email, không bắt buộc" type="email" autocomplete="email" maxlength="150"></div>
<button class="tao" type="button">Tạo báo giá, gửi email hoặc Zalo</button>${nut}
<p class="nho nhac">Chọn hãng và dòng xe để web tính đúng số kính sườn. Nếu không có xe trong danh sách, hãy chọn kiểu thân xe.</p>
<div class="lien"><a href="${TEL}">Gọi ${HOTLINE}</a><a href="${ZALO}" target="_blank" rel="noopener">Nhắn Zalo</a></div>
</div></div></div></section>`;
const toBaoGia = `<dialog id="to-bao-gia" aria-labelledby="to-ten"><button class="dong" type="button" aria-label="Đóng">✕</button>
<div class="dau-to"><div><h2 id="to-ten">Báo giá phim cách nhiệt</h2><p>huperoptik.com.vn · ${HOTLINE}</p></div><p class="so"></p></div>
<div class="khach"></div>
<table><thead><tr><th>Hạng mục</th><th>Tấm</th><th>Đơn giá</th><th>Thành tiền</th></tr></thead><tbody></tbody></table>
<div class="hang-tong"><span>Tổng cộng</span><span class="tong"></span></div><div class="ghi"></div>
<div class="nut"><button class="thu" type="button">Gửi về email</button><a class="zalo" href="${ZALO}" target="_blank" rel="noopener">Gửi qua Zalo</a><button class="chep" type="button">Sao chép</button></div>
<p class="tin" role="status"></p><textarea readonly hidden aria-label="Nội dung báo giá"></textarea></dialog>`;
const tuVan = `<div id="tu-van" role="dialog" aria-modal="true" aria-labelledby="hoi-ten" hidden>
<div class="dau-tv"><div>${wordmark}<button class="vao" type="button">Vào trang chủ</button></div></div>
<section class="hoi"><div class="khung"><div class="cot"><h1 id="hoi-ten">Bạn muốn tư vấn phim cách nhiệt</h1>
<p class="dan-hoi">Cứ hỏi tự nhiên như đang nhắn tin, Hüper Optik trả lời bạn ngay.</p>
<form><textarea rows="1" maxlength="500" placeholder="Nhập câu hỏi của bạn…" aria-label="Câu hỏi của bạn" enterkeyhint="send"></textarea><button class="gui" aria-label="Gửi câu hỏi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button></form>
<div class="goi-y">${["Dán xe sedan giá bao nhiêu?", "Kính lái nên dán mã nào?", "C20 và C05 khác gì nhau?", "Đại lý ở Hà Nội"].map((q) => `<button type="button">${q}</button>`).join("")}<button class="xuong">Xây dựng báo giá ↓</button></div>
<div class="cac-luot" aria-live="polite"><div class="dap chao"><span class="te"></span><p class="loi">Chào anh/chị! Em là trợ lý của Hüper Optik. Anh/chị đang đi xe gì, và muốn xe mát hơn hay kín đáo hơn ạ?</p></div></div>
<p class="mien">Trợ lý AI trả lời theo thông tin và bảng giá trên web. Giá cuối cùng được xác nhận khi xem xe.</p></div></div></section>
${tinhGia('<button class="vao" type="button">Vào trang chủ →</button>')}</div>
<script>try{if(!sessionStorage.ho_vao&&location.hash.length<2)document.getElementById("tu-van").hidden=false}catch(e){}</script>
${toBaoGia}
`;
page({
  head: '<link rel="stylesheet" href="/bao-gia.css">', truoc: tuVan, js: '<script src="/bao-gia.js" type="module"></script>',
  path: "/", title: home.seoTitle, desc: home.seoDesc, lastmod: home.modified,
  body: `<section class="hero"><div class="w"><h1 aria-label="Hüper Optik – Phim cách nhiệt">${wordmark}<span>Phim cách nhiệt</span></h1><div class="hang">${btn(XAY_DUNG, "Xây dựng báo giá", "to")}${btn("/store/", "Hệ thống đại lý", "to")}</div><button class="tv-lai" type="button" hidden>← Quay lại hỏi tư vấn, tính giá</button></div></section>
<section class="w gt"><h2>Hüper Optik™ Touch of Life</h2><p class="dan">Phim cách nhiệt Hüper Optik Ceramic Series được sản xuất bởi công nghệ men gốm đa lớp, với vật liệu siêu cứng Titanium Nitride (TiN), không sử dụng kim loại và không nhuộm màu. Mang đến cho người tiêu dùng một sản phẩm siêu bền trong điều kiện thời tiết khắc nghiệt nhất.</p>
<div class="luoi3">${FEAT.map(([t, d, i]) => `<div>${hex(i)}<h3>${t}</h3><p>${d}</p></div>`).join("")}</div></section>
<section class="toi"><div class="w hai"><div><h2>Những điểm đột phá của Ceramic</h2><img src="/img/lon.jpg" alt="Kỹ thuật viên Hüper Optik dán phim cách nhiệt cho xe" loading="lazy" width="900" height="900"></div><div><p>Hüper Optik Ceramic Series là dòng phim cách nhiệt hàng đầu của chúng tôi. Đây là thương hiệu được người tiêu dùng ưa chuộng nhất bởi công nghệ cách nhiệt, chống nắng đến từ Đức. Các dòng phim Ceramic được sản xuất bằng Titanium Nitride (TiN) đa lớp. Dòng phim này đã được cấp bằng sáng chế của Hoa Kỳ * cho cấu trúc phim đa lớp sáng tạo.</p>${btn(CATS[0].path, "Xem thêm")}<img src="/img/nho.jpg" alt="Xe đã dán phim cách nhiệt Hüper Optik" loading="lazy" width="700" height="700"><p class="rhino"><b>Black Rhino</b>Kín đáo sang trọng – Cản nhiệt hiệu quả – Tầm nhìn khác biệt</p></div></div></section>
<section class="w"><h2>Sản phẩm</h2><div class="luoi2">${CATS.map(catCard).join("")}</div></section>
<section class="ds"><div class="w hep"><h2>Hüper Optik™ tự hào là người tiên phong</h2><p>Chúng tôi luôn giữ một tinh thần thép để thúc đẩy giá trị của bản thân và giá trị thương hiệu. Có thể nói, hành trình của Hüper Optik như chiếc gương phản ánh sự nỗ lực chứng minh bản thân của Joseph von Fraunhofer (1787 – 1826), một cậu bé nghèo mồ côi đã vượt qua mọi khó khăn để trở thành một trong những nhà khoa học chuyên về quang học – kiêm doanh nhân lừng lẫy nhất nước Đức.</p>${btn("/huper-optik-cong-nghe-phim-quang-hoc-moi-den-tu-my/", "Xem thêm")}</div></section>
<section class="w"><h2>Bài viết mới</h2><div class="luoi3 ke">${news.slice(0, 3).map(newsCard).join("")}</div></section>
${cta}`,
});

// Hai trang nhóm sản phẩm
const groups = [
  [385, "oto", "Phim cách nhiệt ô tô", "/img/lon.jpg"],
  [971, "nha", "Phim cách nhiệt nhà kính", "/img/sp-toa-nha.jpg"],
];
for (const [id, g, name, img] of groups) {
  const p = post(id);
  const ps = [...p.content.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => text(m[1])).filter((t) => t.length > 60);
  const body = `${split("Hüper Optik", name, img, `<h2>Hiệu suất Bền bỉ và Phi thường</h2>${[...new Set(ps)].map((t) => `<p>${esc(t)}</p>`).join("")}`, nutGia(g))}
<section class="w"><h2>Các dòng phim</h2><div class="luoi3">${[...CATS.filter((c) => c.group === g), ...(g === "oto" ? [CERAMIC] : [])].map(catCard).join("")}</div></section>${cta}`;
  page({ path: p.path, title: p.seoTitle, desc: p.seoDesc || cut(ps[0], 155), body, lastmod: p.modified });
  // trang danh mục cha của WordPress có cùng nội dung
  const catPath = g === "oto" ? OTO : NHA;
  const list = posts.filter((x) => x.cats.includes(g === "oto" ? 75 : 76) || x.cats.some((c) => CATS.some((k) => k.id === c && k.group === g)));
  page({ path: catPath, active: p.path, title: `${name} - Huper Optik Việt Nam`, desc: cut(ps[0], 155), lastmod: p.modified, body: `<section class="w dau"><h1>${name}</h1><div class="luoi3 ke">${list.map(newsCard).join("")}</div></section>${cta}` });
}
{
  const p = post(405);
  page({ path: p.path, active: "/phim-cach-nhiet-nha-kinh/", title: p.seoTitle, desc: p.seoDesc, lastmod: p.modified, body: `${split("Hüper Optik", "Phim cách nhiệt nhà kính", "/img/sp-nha-kinh.jpg", "<p>Phim cách nhiệt Nhà kính là giải pháp thông minh cho tòa nhà hay căn hộ của bạn.</p><h2>Giải pháp vượt trội cho Kiến trúc tòa nhà</h2><p>Hüper Optik ™ không chỉ là sự lựa chọn của những tay lái sành điệu. Các dòng phim Hüper Optik Ceramic Series cho nhà kính với các tông màu khác nhau mang lại trải nghiệm hấp dẫn cho chủ sở hữu tòa nhà và căn hộ.</p>", btn(BAO_GIA, "Nhận báo giá", "to"))}<section class="w"><div class="luoi3">${CATS.filter((c) => c.group === "nha").map(catCard).join("")}</div></section>${cta}` });
}

// Từng dòng phim
for (const c of CATS) {
  const intro = post(c.intro);
  const films = FILM_IDS.map(post).filter((p) => p.cats.includes(c.id));
  const others = posts.filter((p) => p.cats.includes(c.id) && !films.includes(p) && p.id !== c.intro);
  page({
    path: c.path, title: `${c.name} - Huper Optik Việt Nam`, desc: intro.seoDesc || cut(firstPara(c.intro), 155), lastmod: intro.modified,
    body: `${split(c.sub ?? "Hüper Optik", c.short ?? c.name, `/img/${c.img}.jpg`, `<p>${esc(firstPara(c.intro))}</p>${films.length ? strengths(c.intro) : ""}${btn(intro.path, "Đọc bài giới thiệu")}`, nutGia(c.group))}
${films.length ? `<section class="w phims">${films.map(filmBlock).join("")}<p class="chu">Thông số theo bảng kỹ thuật của Hüper Optik, tính cho kính một lớp, trong suốt 1/8" (3mm) theo hướng dẫn của NFRC.</p></section>` : `<section class="w bv hep2">${clean(intro.content)}</section>`}
${others.length ? `<section class="w"><h2>Tìm hiểu thêm</h2><div class="luoi3 ke">${others.map(newsCard).join("")}</div></section>` : ""}${cta}`,
  });
}

// Phim Ceramic truyền thống (Black Ceramic)
page({
  path: CERAMIC.path, title: "Phim Ceramic truyền thống - Black Ceramic", desc: CERAMIC.teaser, image: `/img/${CERAMIC.img}.jpg`, lastmod: "2026-12-24",
  body: `${split("Phim ô tô", CERAMIC.name, `/img/${CERAMIC.img}.jpg`, `<h2>Black Ceramic (BC)</h2><p>Black Ceramic (BC) là dòng sản phẩm truyền thống dành cho ô tô với công nghệ Ceramic Nhôm Nitride, tông đen sang trọng, giúp xe mát và kín đáo hơn mà không gây nhiễu sóng.</p><ul><li>Cản nhiệt hồng ngoại, giảm nóng trong xe khi đi và đỗ dưới nắng</li><li>Chặn hơn 99% tia UV, bảo vệ da, mắt và nội thất</li><li>Không cản sóng điện thoại hay định vị GPS</li><li>Có nhiều mức sáng tối: loại sáng cho kính lái, loại tối cho kính sườn, kính hậu và kính nóc</li></ul>`, btn(TEL, "Gọi tư vấn", "to"))}${cta}`,
});

// Bài viết
for (const p of posts) {
  const cat = CATS.find((c) => p.cats.includes(c.id));
  const back = cat && !p.cats.includes(1) ? [cat.path, cat.name] : ["/chuyen-muc/tin-tuc/", "Blog"];
  const same = news.filter((x) => x.id !== p.id).slice(0, 3);
  const film = FILM_CODE[p.id];
  page({
    path: decodeURI(p.path), active: back[0], title: p.seoTitle, desc: p.seoDesc || cut(text(p.content), 155), image: p.image || undefined, lastmod: p.modified, type: "article",
    ...(p.path === BAO_GIA && { head: '<link rel="stylesheet" href="/bao-gia.css">', js: '<script src="/bao-gia.js" type="module"></script>' }),
    body: film
      ? `<section class="w dau"><nav class="vt2"><a href="${back[0]}">${back[1]}</a></nav><h1>${esc(p.title)}</h1><div class="phims">${filmBlock(p)}</div>${p.image ? `<img class="anhphim" src="${p.image}" alt="${esc(p.title)}" loading="lazy">` : ""}</section>${cta}`
      : `<article class="w dau hep2${p.path === BAO_GIA ? " dau-gia" : ""}"><nav class="vt2"><a href="${back[0]}">${back[1]}</a></nav><h1>${esc(p.title)}</h1>${p.path === BAO_GIA ? `</article><div id="tu-van" class="nhung">${tinhGia()}</div>${toBaoGia}<article class="w hep2">` : `<time datetime="${p.date}">${p.date.split("-").reverse().join("/")}</time>`}<div class="bv${p.path === BAO_GIA ? " tien" : ""}">${p.path === BAO_GIA ? clean(p.content.replace(/-280x280/g, "")) : clean(p.content)}</div></article><section class="w"><h2>Bài viết khác</h2><div class="luoi3 ke">${same.map(newsCard).join("")}</div></section>${cta}`,
  });
}

page({ path: "/chuyen-muc/tin-tuc/", title: "Tin tức - Huper Optik Việt Nam", desc: "Tin tức, kinh nghiệm chọn và dán phim cách nhiệt Hüper Optik.", lastmod: news[0].modified, body: `<section class="w dau"><h1>Blog</h1><div class="luoi3 ke">${news.map(newsCard).join("")}</div></section>${cta}` });
page({ path: "/chuyen-muc/trai-nghiem-thuc-te/", title: "Trải nghiệm thực tế - Huper Optik Việt Nam", desc: "Trải nghiệm thực tế phim cách nhiệt Hüper Optik.", body: `<section class="w dau"><h1>Trải nghiệm thực tế</h1><div class="luoi3 ke">${[post(840), post(866)].map(newsCard).join("")}</div></section>${cta}` });

// Đại lý
// Một đại lý phục vụ nhiều tỉnh thì ghi "tinh" cách nhau bằng dấu phẩy
const tinh = [...new Set(dealers.flatMap((d) => d.tinh.split(", ")))].sort((a, b) => a.localeCompare(b, "vi"));
page({
  path: "/store/", title: post(834).seoTitle, desc: "Hệ thống đại lý phim cách nhiệt Hüper Optik trên toàn quốc.", lastmod: post(834).modified,
  body: `<section class="w dau"><h1>Hệ thống đại lý</h1><p class="loc"><label for="tinh">Tỉnh, thành phố</label><select id="tinh"><option value="">Tất cả (${dealers.length} đại lý)</option>${tinh.map((t) => `<option>${esc(t)}</option>`).join("")}</select></p><div class="luoi3 dl">${dealers.map((d) => `<div data-tinh="${esc(d.tinh)}"><small>${esc(d.tinh)}</small><h3>${esc(d.ten)}</h3><p>${esc(d.diaChi)}</p><p>${d.dt.flatMap((x) => x.split("/")).map((x) => `<a href="tel:${x.replace(/\D/g, "")}">${esc(x)}</a>`).join("<br>")}</p><a class="cd" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(d.ten + " " + d.diaChi)}" target="_blank" rel="noopener">Chỉ đường</a></div>`).join("")}</div></section>${cta}`,
});

// Liên hệ
const map = post(497).content.match(/https:\/\/www\.google\.com\/maps\/embed[^"]+/)[0];
page({
  path: "/lien-he/", title: post(497).seoTitle, desc: `Liên hệ Hüper Optik Việt Nam. Hotline ${HOTLINE}.`, lastmod: post(497).modified,
  body: `${split("Hüper Optik", "Liên hệ", "/img/nho.jpg", `<p><b>Địa chỉ:</b> Lô B9,11,13/D7 Khu ĐTM Cầu Giấy, Ngõ 25 Phố Thọ Tháp – Dịch Vọng – Cầu Giấy – Hà Nội</p><p><b>Hotline:</b> <a href="${TEL}">${HOTLINE}</a></p><p><b>Email:</b> <a href="mailto:${EMAIL}">${EMAIL}</a></p>`, `<div class="hang doc">${btn(TEL, "Gọi ngay", "to")}${btn(ZALO, "Nhắn Zalo", "to")}</div>`)}<iframe class="bd" src="${map}" title="Bản đồ Hüper Optik Việt Nam" loading="lazy" allowfullscreen></iframe>`,
});
page({ path: "/404", title: "Không tìm thấy trang - Huper Optik Việt Nam", index: false, body: `<section class="w dau giua"><h1>Không tìm thấy trang</h1><p>Trang bạn tìm không còn hoặc đã đổi địa chỉ.</p>${btn("/", "Về trang chủ")}</section>` });

// Tìm kiếm, sitemap, chuyển hướng
const idx = [[`${CERAMIC.name} – Black Ceramic`, CERAMIC.path, CERAMIC.teaser], ...CATS.map((c) => [c.name + (c.sub ? " – " + c.sub : ""), c.path, ""]), ...posts.map((p) => [p.title, p.path, cut(text(p.content), 400)])];
writeFileSync(join(root, "dist/tim-kiem.json"), JSON.stringify(idx));
writeFileSync(join(root, "dist/sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `<url><loc>${DOMAIN}${encodeURI(p.path)}</loc>${p.lastmod ? `<lastmod>${p.lastmod}</lastmod>` : ""}</url>`).join("\n")}\n</urlset>\n`);
writeFileSync(join(root, "dist/robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${DOMAIN}/sitemap.xml\n`);
const redirects = [
  ["/trang-chu/", "/"], ["/shop/", "/phim-cach-nhiet-o-to/"], ["/cart/", "/"], ["/checkout/", "/"], ["/my-account/", "/"],
  ["/blog/", "/chuyen-muc/tin-tuc/"], ["/sitemap_index.xml", "/sitemap.xml"],
  [OTO + "nano-ceramic/", CATS[0].path], [NHA + "phim-cho-nha-kinh/", CATS[4].path],
  // Phim CSD hãng đã ngừng sản xuất
  [OTO + "phimtruyenthong/", "/phim-cach-nhiet-o-to/"], ["/phim-cach-nhiet-truyen-thong/", "/phim-cach-nhiet-o-to/"],
  [OTO + "black-ceramic/", CERAMIC.path],
  ...PLACEHOLDER.map((p) => [p.path, CATS.find((c) => p.cats.includes(c.id)).path]),
];
writeFileSync(join(root, "dist/_redirects"), redirects.map(([a, b]) => `${a} ${b} 301`).join("\n") + "\n");
writeFileSync(join(root, "dist/_headers"), `/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
/fonts/*
  Cache-Control: public, max-age=31536000, immutable
/wp-content/uploads/*
  Cache-Control: public, max-age=2592000
/img/*
  Cache-Control: public, max-age=86400
/tu-van.json
  X-Robots-Tag: noindex
https://huperoptik.autospavietnam.workers.dev/*
  X-Robots-Tag: noindex
`);
// Bảng giá ở bài 854 phải khớp với static/gia.mjs
const o854 = [...post(854).content.matchAll(/<tr>(.*?)<\/tr>/g)].map((r) => [...r[1].matchAll(/<td>(.*?)<\/td>/g)].map((c) => c[1]));
const so = (x) => (/^\d/.test(x) ? +x.replace(/\./g, "") : null);
const tien = (n) => n.toLocaleString("de-DE");
for (const [ma, g] of Object.entries(GIA)) {
  const r = o854.find((x) => x[1]?.split("/").includes(ma));
  if (!r || [g[0], g[1], g[3], g[4]].some((v, i) => v !== so(r[i + 2]))) throw new Error(`Giá ${ma} ở bài 854 khác static/gia.mjs`);
}

// Dữ liệu cho ô hỏi tư vấn (src/worker.js đọc /tu-van.json), lấy từ chính nội dung, thông số, giá và đại lý của web
const GOI = [["Black Rhino", "DREI", "C20", "C05", "C05"], ["Black Rhino", "DREI", "C20", "C15", "C15"], ["X3 Ceramics", "C40", "C20", "C15", "C15"]];
const goiGia = (n) => GOI.map(([ten, a, b, c, d]) => `${ten} (kính lái ${a}, sườn trước ${b}, ${n ? `sườn sau ${c}, ` : ""}kính hậu ${d}): ${tien(GIA[a][0] + 2 * GIA[b][1] + n * GIA[c][2] + GIA[d][3])}đ`).join("; ");
for (const [ten, ...ma] of GOI) {
  const r = o854.find((x) => x[0] === ten && x.length === 6 && x.slice(1, 5).every((v, i) => v.split("/").includes(ma[i])));
  if (!r || !goiGia(2).includes(`${tien(so(r[5]))}đ`)) throw new Error(`Giá gói ${ten} ở bài 854 khác static/gia.mjs`);
}
const xeTheoThan = {};
for (const [hang, ds] of Object.entries(XE)) for (const x of ds.split("|").map((y) => y.split(":"))) (xeTheoThan[kieuThan(x)] ??= []).push(hang.includes(",") ? x[0] : `${hang} ${x[0]}`);
const bai = (id) => text(post(id).content).replace(/\s+/g, " ").trim();
const tuVanAI = `HÃNG: Hüper Optik, thương hiệu phim cách nhiệt nguồn gốc Đức, hiện thuộc tập đoàn Eastman, phim sản xuất tại Mỹ. Hotline và Zalo ${HOTLINE}, email ${EMAIL}.
BẢO HÀNH: bảo hành điện tử 10 năm với lỗi bong tróc, rạn nứt, bay màu của tự thân sản phẩm. Tra cứu ở mục Bảo hành trên web.
THÔNG SỐ (VLT là phần trăm ánh sáng truyền qua, càng thấp càng tối và kín đáo; TSER là tổng năng lượng mặt trời bị loại bỏ, càng cao càng mát):
${Object.entries(SPEC).filter(([k]) => k).map(([k, s]) => `- ${k}: VLT ${s.vlt}%, TSER ${s.tser}%, cản hơn 99% tia UV`).join("\n")}
- C70: phim nano ceramic gần như trong suốt, web chưa có thông số.
DÒNG PHIM: dòng C gồm C05, C15, C20, C30, C40 là X3 Ceramics, dòng Ceramic đa lớp với Titanium Nitride (TiN), không dùng kim loại, không nhuộm màu. Drei và Sech là phim kim loại Select Series, tráng nhiều lớp vàng và bạc.
LỜI KHUYÊN CHỌN MÃ:
- Kính lái chỉ dán Drei, Sech, C70, C40 hoặc C30. Không dán C20, C15, C05 cho kính lái.
- Drei: ${bai(780).replace(/Mọi chi tiết.*$/, "")}
${[946, 964, 960, 962, 963, 961].map((id) => `- ${FILM_CODE[id]}: ${bai(id)}`).join("\n")}
- ${bai(798)}
- Phim nên dán mặt trong của kính, dán mặt ngoài dễ bong tróc và xước.
GIÁ 1 TẤM KÍNH Ô TÔ (đồng, đã gồm phim, công lắp đặt và VAT):
${Object.entries(GIA).map(([k, g]) => `- ${k}: kính lái ${g[0] ? tien(g[0]) + "đ" : "không dán"}; kính sườn ${tien(g[1])}đ; kính hậu ${tien(g[3])}đ; kính nóc đơn ${tien(g[4])}đ`).join("\n")}
- Sech: chưa có giá trên web, mời liên hệ.
GIÁ KÍNH NÓC TRỌN BỘ (đồng, đã gồm phim, công lắp đặt và VAT). Panorama là 2 tấm, full kính nóc là 3 tấm:
${Object.entries(GIA).map(([k, g]) => `- ${k}: nóc đơn ${tien(g[4])}đ; panorama ${tien(g[4] * 2)}đ; full kính nóc ${tien(g[4] * 3)}đ`).join("\n")}
GIÁ TRỌN XE THEO KIỂU THÂN XE (đã gồm phim, công lắp đặt và VAT, chưa tính kính nóc):
${THAN.map(([ma, ten, n]) => `- ${ten} (1 kính lái, ${2 + n} kính sườn, 1 kính hậu): ${goiGia(n)}. Xe: ${(xeTheoThan[ma] ?? []).join(", ")}`).join("\n")}
Muốn chọn mã khác cho từng vị trí, khách dùng bảng "Xây dựng báo giá" ngay bên dưới ô chat hoặc ở trang Báo giá, chọn hãng xe và dòng xe là ra giá.
NHÀ KÍNH: có phim cách nhiệt cho căn hộ, nhà kính, tòa nhà thương mại và phim an toàn giữ cố định mảnh kính vỡ. Web chưa có giá, cần liên hệ để khảo sát và báo giá.
ĐẠI LÝ (chỉ có ở các tỉnh này, xem tại huperoptik.com.vn/store/):
${tinh.flatMap((t) => dealers.filter((d) => d.tinh.split(", ").includes(t)).map((d) => `- ${t}: ${d.ten}, ${d.diaChi}, ĐT ${d.dt.join(" hoặc ")}`)).join("\n")}`;
writeFileSync(join(root, "dist/tu-van.json"), JSON.stringify({ duLieu: tuVanAI }));

// Bỏ ảnh không trang nào dùng tới
const used = pages.map((p) => readFileSync(join(root, "dist", p.path, "index.html"), "utf8")).join("");
for (const f of readdirSync(join(root, "dist/wp-content/uploads"), { recursive: true, withFileTypes: true })) {
  if (f.isFile() && !used.includes(f.name)) rmSync(join(f.parentPath, f.name));
}
console.log(`${pages.length} trang, ${redirects.length} chuyển hướng`);
