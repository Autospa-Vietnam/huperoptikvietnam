// Trang mở đầu hiện trước trang chủ, gồm ô hỏi tư vấn và bảng "Xây dựng báo giá". Trang báo giá chỉ có bảng này.
// Cách tính giá theo mục Hüper Optik trên autospavietnam.com.
// Bảng giá chạy hoàn toàn trên máy khách: không lưu và không gửi họ tên, số điện thoại, email đi đâu.

import { GIA as GIA_HO, GIA_BC, VI_TRI, NOC, THAN, XE, kieuThan } from "./gia.mjs";

const GIA = { ...GIA_HO, ...GIA_BC }, laBC = (ma) => ma in GIA_BC;

(() => {
  const h = document.getElementById("tu-van"), $ = (q) => h.querySelector(q);
  const el = (t, a = {}, ...c) => { const e = document.createElement(t); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); e.append(...c); return e; };
  const tien = (n) => n.toLocaleString("vi-VN") + "đ";
  const o = { hang: $("#tv-hang"), xe: $("#tv-xe"), than: $("#tv-than"), noc: $("#tv-noc") };
  const chon = { lai: "DREI", st: "C20", ss: "C15", hau: "C15", noc: "C15" }, sl = {};
  let xe = null;

  // ---------- Tính giá ----------
  const than = () => THAN.find((t) => t[0] === o.than.value);
  const noc = () => NOC.find((n) => n[0] === o.noc.value);
  const soTam = (k) => ({ lai: 1, st: sl.st ?? 2, ss: than()[2] && (sl.ss ?? than()[2]), hau: 1, noc: noc()[2] })[k];
  const tinh = () => {
    const dong = VI_TRI.map(([k, ten], i) => ({ ten: k === "noc" ? noc()[1] : ten, tam: soTam(k), ma: chon[k], gia: GIA[chon[k]]?.[i] })).filter((d) => d.tam && d.ma);
    return { dong, tong: dong.reduce((a, d) => a + d.gia * d.tam, 0) };
  };
  const tenMa = (ma) => (laBC(ma) ? `${ma} (Black Ceramic)` : ma);
  const tenXe = () => xe && (o.hang.value.includes(",") ? xe[0] : `${o.hang.value} ${xe[0]}`);
  const luuY = () => { const t = than(); return t[3] && soTam("st") === 2 && soTam("ss") === t[2] ? t[3] : ""; };

  // ---------- Bảng chọn ----------
  o.hang.append(...Object.keys(XE).map((b) => el("option", { value: b }, b.split(",")[0])));
  o.noc.append(...NOC.map(([m, t, n]) => el("option", { value: m }, t + (n ? ` (tính bằng ${n} kính nóc đơn)` : ""))));
  o.than.append(...THAN.map(([m]) => el("option", { value: m })));
  const hang = {};
  for (const [k, ten, ma] of VI_TRI) {
    const s = el("select", { "aria-label": `Mã phim ${ten.toLowerCase()}` }, el("option", { value: "" }, "Không dán"), ...ma.filter((m) => !laBC(m)).map((m) => el("option", { value: m }, m)),
      el("optgroup", { label: "Black Ceramic (Ceramic truyền thống)" }, ...ma.filter(laBC).map((m) => el("option", { value: m }, m))));
    s.value = chon[k];
    s.addEventListener("change", () => { chon[k] = s.value; ve(); });
    const gia = el("span", { class: "dg" }), tam = el("span", { class: "sl" }), r = el("div", { class: "kinh" }, el("span", { class: "vi" }, ten), s, gia, tam);
    let n;
    if (k === "st" || k === "ss") {
      n = el("select", { "aria-label": `Số lượng ${ten.toLowerCase()}` }, ...(k === "st" ? [1, 2] : [1, 2, 3, 4]).map((x) => el("option", { value: x }, `${x} tấm`)));
      n.addEventListener("change", () => { sl[k] = +n.value; ve(); });
      r.append(n);
    }
    hang[k] = { r, gia, tam, n };
    $(".cac-hang").append(r);
  }

  const ve = () => {
    const t = than(), { dong, tong } = tinh();
    [...o.than.options].forEach((x, i) => { x.textContent = `${THAN[i][1]}: 1 kính lái, ${2 + THAN[i][2]} kính sườn, 1 kính hậu${xe && x.value === kieuThan(xe) ? " (theo xe của bạn)" : ""}`; });
    $(".luu-y").hidden = !t[3];
    $(".luu-y").replaceChildren(el("b", {}, `Lưu ý số kính sườn, xe ${t[1]}: `), `${t[3]} Nếu xe của anh/chị khác, hãy chỉnh ở ô Số lượng hoặc nhắn Hüper Optik kiểm tra trước khi dán.`);
    VI_TRI.forEach(([k], i) => {
      const x = hang[k], n = soTam(k);
      x.r.hidden = !n;
      x.gia.textContent = tien(GIA[chon[k]]?.[i] ?? 0);
      x.tam.textContent = `${chon[k] ? n : 0} tấm`;
      if (x.n) { x.n.value = n; x.n.hidden = !chon[k]; x.tam.hidden = !!chon[k]; }
    });
    $(".tom").textContent = [tenXe(), t[1], noc()[1]].filter(Boolean).join(" · ");
    $(".bang tbody").replaceChildren(...(dong.length ? dong.map((d) => el("tr", {}, el("td", {}, d.ten, el("small", {}, `${tenMa(d.ma)} · ${d.tam} tấm`)), el("td", {}, tien(d.gia * d.tam)))) : [el("tr", {}, el("td", { colspan: 2 }, "Chưa chọn vị trí nào để dán."))]));
    $(".tong").textContent = tien(tong);
    $(".tao").disabled = !dong.length;
    $(".nhac").hidden = !!xe;
  };
  const doiXe = () => { xe = XE[o.hang.value]?.split("|").map((x) => x.split(":")).find((x) => x[0] === o.xe.value) ?? null; o.than.value = xe ? kieuThan(xe) : "sedan"; delete sl.st; delete sl.ss; ve(); };
  o.hang.addEventListener("change", () => {
    o.xe.replaceChildren(el("option", { value: "" }, "Chọn dòng xe"), ...(XE[o.hang.value]?.split("|") ?? []).map((x) => el("option", { value: x.split(":")[0] }, x.split(":")[0])));
    doiXe();
  });
  o.xe.addEventListener("change", doiXe);
  o.than.addEventListener("change", () => { delete sl.st; delete sl.ss; ve(); });
  o.noc.addEventListener("change", ve);

  // ---------- Tờ báo giá ----------
  const to = document.getElementById("to-bao-gia"), T = (q) => to.querySelector(q), bao = T(".tin");
  const oKhach = (n) => $(`[name=${n}]`).value.trim();
  let chu = "", so = "", ten = "";
  $(".tao").addEventListener("click", () => {
    const d = new Date(), hai = (n) => String(n).padStart(2, "0"), ngay = `${hai(d.getDate())}/${hai(d.getMonth() + 1)}/${d.getFullYear()}`;
    so = `HO-${d.getFullYear()}${hai(d.getMonth() + 1)}${hai(d.getDate())}-${1000 + Math.floor(Math.random() * 9000)}`;
    const { dong, tong } = tinh();
    // Báo giá có mã BC thì không ghi là phim Hüper Optik
    ten = dong.some((x) => laBC(x.ma)) ? "Báo giá phim cách nhiệt ô tô" : "Báo giá phim cách nhiệt Hüper Optik";
    T("h2").textContent = ten;
    const xeGhi = `${tenXe() ?? "Chưa chọn"} (${than()[1]})`;
    const khach = [["Khách hàng", oKhach("ten")], ["Điện thoại", oKhach("sdt")], ["Xe", xeGhi], ["Email", oKhach("email")]].filter((x) => x[1]);
    const ghi = ["Giá đã gồm phim, công lắp đặt và VAT. Bảo hành điện tử 10 năm.", luuY() && `Lưu ý, xe ${than()[1]}: ${luuY()}`, "Giá cuối cùng được xác nhận khi kiểm tra xe thực tế."].filter(Boolean);
    T(".so").replaceChildren("Số: ", el("b", {}, so), el("br"), `Ngày: ${ngay}`, el("br"), "Hiệu lực 7 ngày");
    T(".khach").replaceChildren(...khach.map(([a, b]) => el("span", {}, `${a}: `, el("b", {}, b))));
    T("tbody").replaceChildren(...dong.map((x) => el("tr", {}, el("td", {}, `${x.ten} · ${tenMa(x.ma)}`), el("td", {}, String(x.tam)), el("td", {}, tien(x.gia)), el("td", {}, tien(x.gia * x.tam)))));
    T(".tong").textContent = tien(tong);
    T(".ghi").replaceChildren(...ghi.map((g) => el("p", {}, g)));
    chu = [ten.toUpperCase(), `Số: ${so} · Ngày: ${ngay} · Hiệu lực 7 ngày`, ...khach.map((x) => x.join(": ")), "", ...dong.map((x) => `- ${x.ten} ${tenMa(x.ma)}, ${x.tam} tấm: ${tien(x.gia * x.tam)}`), `Tổng cộng: ${tien(tong)}`, "", ...ghi, "huperoptik.com.vn · 0929 292 999"].join("\n");
    bao.textContent = ""; T("textarea").hidden = true;
    to.showModal();
  });
  const chep = async (tin) => {
    try { await navigator.clipboard.writeText(chu); bao.textContent = tin; }
    catch { const t = T("textarea"); t.value = chu; t.hidden = false; t.select(); bao.textContent = "Trình duyệt không tự chép được, anh/chị chép nội dung bên dưới."; }
  };
  T(".chep").addEventListener("click", () => chep("Đã chép báo giá."));
  T(".zalo").addEventListener("click", () => chep("Đã chép báo giá. Trong Zalo, anh/chị dán vào ô chat với Hüper Optik rồi gửi."));
  T(".thu").addEventListener("click", () => {
    const e = oKhach("email");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) { bao.textContent = "Anh/chị đóng báo giá, nhập email ở ô Email rồi bấm tạo lại nhé."; return; }
    bao.textContent = "Đang mở ứng dụng email, báo giá đã soạn sẵn, anh/chị bấm gửi.";
    location.href = `mailto:${encodeURIComponent(e)}?subject=${encodeURIComponent(`${ten} ${so}`)}&body=${encodeURIComponent(chu)}`;
  });
  T(".dong").addEventListener("click", () => to.close());
  to.addEventListener("click", (e) => { if (e.target === to) to.close(); });

  ve();
  if (!$(".hoi")) return;

  // ---------- Ô hỏi tư vấn: câu trả lời do /api/hoi trả về, luôn hiển thị dạng chữ thuần ----------
  const nhap = $("textarea"), gui = $(".gui"), lich = [];
  let ban = false;
  const viet = (e, t) => {
    let i = 0;
    for (const m of t.matchAll(/(?:https?:\/\/)?(?:www\.)?huperoptik\.com\.vn(\/[\w\-/]*)?|(?<!\d)0\d(?:[ .-]?\d){8}(?!\d)/g)) {
      e.append(t.slice(i, m.index), el("a", { href: m[0][0] === "0" ? "tel:" + m[0].replace(/\D/g, "") : m[1] || "/" }, m[0]));
      i = m.index + m[0].length;
    }
    e.append(t.slice(i));
  };
  const cao = () => { nhap.style.height = "auto"; nhap.style.height = Math.min(150, nhap.scrollHeight) + "px"; };
  const hoi = async (cau) => {
    cau = cau.trim(); if (!cau || ban) return;
    ban = true; gui.disabled = true; $(".chao")?.remove();
    const t = el("p", { class: "loi" }, el("span", { class: "cho", role: "img", "aria-label": "Đang trả lời" }, el("i"), el("i"), el("i")));
    const luot = el("div", { class: "luot" }, el("p", { class: "cau" }, cau), el("div", { class: "dap" }, el("span", { class: "te" }), t));
    $(".cac-luot").prepend(luot);
    nhap.value = ""; cao(); lich.push({ v: "k", t: cau });
    if (innerWidth < 900) { nhap.blur(); luot.scrollIntoView({ behavior: "smooth", block: "nearest" }); }
    let tl;
    try {
      const r = await fetch("/api/hoi", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ hoi: lich.slice(-9) }) });
      const j = await r.json();
      if (r.ok) lich.push({ v: "a", t: j.tl }); else lich.pop();
      tl = j.tl ?? j.message;
    } catch {
      lich.pop(); tl = "Mạng đang chập chờn, anh/chị gửi lại giúp em hoặc gọi 0929 292 999 nhé.";
    }
    t.replaceChildren(); viet(t, tl);
    if (innerWidth < 900) luot.scrollIntoView({ behavior: "smooth", block: "nearest" });
    ban = false; gui.disabled = false;
  };
  $("form").addEventListener("submit", (e) => { e.preventDefault(); hoi(nhap.value); });
  nhap.addEventListener("input", cao);
  nhap.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); hoi(nhap.value); } });
  for (const b of h.querySelectorAll(".goi-y [type=button]")) b.addEventListener("click", () => hoi(b.textContent));
  $(".xuong").addEventListener("click", () => { $(".tinh-gia").scrollIntoView({ behavior: "smooth" }); o.hang.focus({ preventScroll: true }); });

  // ---------- Hiện trước trang chủ, bấm nút thì vào ----------
  const sau = [...document.body.children].filter((e) => e !== h && e !== to && !["SCRIPT", "STYLE"].includes(e.tagName));
  const mo = (hien) => { h.hidden = !hien; for (const e of sau) e.inert = hien; document.documentElement.classList.toggle("dang-tv", hien); };
  const vao = () => {
    mo(false);
    try { sessionStorage.setItem("ho_vao", "1"); } catch { /* trình duyệt chặn lưu thì lần sau hiện lại */ }
    scrollTo(0, 0);
    const m = document.getElementById("main"); m.tabIndex = -1; m.style.outline = "none"; m.focus({ preventScroll: true });
  };
  for (const b of h.querySelectorAll(".vao")) b.addEventListener("click", vao);
  const lai = document.querySelector(".tv-lai");
  lai.hidden = false;
  lai.addEventListener("click", () => { mo(true); h.scrollTop = 0; nhap.focus({ preventScroll: true }); });
  if (!h.hidden) { mo(true); if (innerWidth >= 1000) nhap.focus({ preventScroll: true }); }
})();
