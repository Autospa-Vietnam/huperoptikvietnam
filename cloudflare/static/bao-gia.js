// Bảng "Tự tạo báo giá" hiện trước trang chủ, cách tính theo mục Hüper Optik trên autospavietnam.com.
// Chạy hoàn toàn trên máy khách: không lưu và không gửi thông tin khách đi đâu.

// Giá 1 tấm, đã gồm phim, công lắp đặt và VAT: [kính lái, sườn trước, sườn sau, kính hậu, kính nóc đơn]
const GIA = {
  DREI: [8900000, 3000000, 3000000, 5000000, 2500000],
  C70: [6000000, 2500000, 2500000, 3500000, 2000000],
  C40: [5500000, 1800000, 1800000, 3000000, 1500000],
  C30: [5500000, 1800000, 1800000, 3000000, 1500000],
  C20: [null, 2000000, 2000000, 3000000, 2000000],
  C15: [null, 2000000, 2000000, 3000000, 2000000],
  C05: [null, 2500000, 2500000, 4000000, 2500000],
};
const TAT_CA = Object.keys(GIA);
// Mã phim chọn được ở từng vị trí, cùng thứ tự cột với GIA
const VI_TRI = [
  ["lai", "Kính lái", ["DREI", "C40", "C30"]],
  ["st", "Sườn trước", ["C20", "C15", "DREI"]],
  ["ss", "Sườn sau", TAT_CA],
  ["hau", "Kính hậu", TAT_CA],
  ["noc", "Kính nóc", TAT_CA],
];
const NOC = [["none", "Không có kính nóc", 0], ["single", "Kính nóc đơn", 1], ["pano", "Kính nóc panorama", 2], ["three", "3 kính nóc", 3], ["full", "Full kính nóc", 3]];
const BON = "4 kính sườn gồm 2 kính cửa trước và 2 kính cửa sau.";
const SAU = "6 kính sườn gồm 2 kính cửa trước, 2 kính cửa sau và 2 kính hông ở hàng ghế thứ 3. Kính hông trên nhóm xe này lớn nên mỗi bên tính 1 tấm.";
// Kiểu thân xe: mã, tên, số tấm sườn sau, lưu ý
const THAN = [
  ["sedan", "Sedan", 2],
  ["suvs", "SUV nhỏ", 2, BON],
  ["suvm", "SUV vừa", 2, BON],
  ["suvl", "SUV to", 3, "5 kính sườn gồm 2 kính cửa trước, 2 kính cửa sau và kính hông ở hàng ghế thứ 3. Hai kính hông hai bên nhỏ nên tính chung là 1 tấm."],
  ["suvx", "SUV full size", 4, SAU],
  ["mpv", "MPV", 4, SAU],
  ["pk", "Pick up", 2, BON],
  ["sc", "Super car", 0, "chỉ tính 2 kính sườn vì xe có 2 cửa, không có kính cửa sau."],
];
// Hãng xe và dòng xe kèm nhóm xe
const XE = {
 "Toyota": "Wigo:mini|Vios:mini|Yaris:mini|Yaris Cross:med|Raize:med|Corolla Altis:med|Corolla Cross:med|Camry:med|Veloz Cross:sm|Avanza Premio:sm|Rush:sm|Innova / Innova Cross:sl|Fortuner:sl|Hilux:pk|Land Cruiser Prado:sx|Land Cruiser:sx|Alphard:mpv|Granvia:mpv",
 "Hyundai": "Grand i10:mini|Accent:mini|Elantra:med|Venue:med|Creta:med|Kona:med|Tucson:sm|Santa Fe:sl|Palisade:sx|Stargazer:sm|Custin:sl|Ioniq 5:sm",
 "Kia": "Morning:mini|Soluto:mini|K3 / Cerato:med|K5 / Optima:med|Sonet:med|Seltos:med|Sportage:sm|Sorento:sl|Carens:sm|Carnival / Sedona:mpv|EV5:sm",
 "Mazda": "Mazda2:mini|Mazda3:med|Mazda6:med|CX-3:med|CX-30:med|CX-5:sm|CX-8:sl|BT-50:pk",
 "Honda": "Brio:mini|City:mini|Civic:med|Accord:med|HR-V:med|CR-V:sm|BR-V:sm",
 "Mitsubishi": "Attrage:mini|Mirage:mini|Xforce:med|Outlander:sm|Xpander:sm|Xpander Cross:sm|Destinator:sl|Pajero Sport:sl|Triton:pk",
 "Ford": "Territory:sm|Everest:sl|Explorer:sx|Ranger:pk|Ranger Raptor:pk|Mustang Mach-E:sm|EcoSport:med",
 "VinFast": "VF 3:mini|VF 5:med|VF e34:med|VF 6:med|VF 7:sm|VF 8:sm|VF 9:sx|Fadil:mini|Lux A2.0:med|Lux SA2.0:sl|Minio Green:mini|Herio Green:med|Nerio Green:sm|Limo Green:sm",
 "Suzuki": "Swift:mini|Ciaz:mini|Fronx:med|Jimny:med|Ertiga:sm|XL7:sm",
 "Nissan": "Almera:mini|Sunny:mini|Kicks:med|X-Trail:sm|Teana:med|Terra:sl|Patrol:sx|Navara:pk",
 "Isuzu": "mu-X:sl|D-Max:pk",
 "MG": "MG3:mini|MG4:med|MG5:med|MG7:med|ZS:med|HS:sm|RX5:sm",
 "BYD": "Dolphin:mini|Atto 2:med|Atto 3:med|Seal:med|Han:med|Sealion 6:sm|Sealion 7:sm|M6:sl",
 "Peugeot": "408:med|2008:med|3008:sm|5008:sl",
 "Volkswagen": "Virtus:mini|T-Cross:med|Tiguan:sm|Touareg:sl|Teramont:sx|Viloran:mpv|Polo:mini",
 "Skoda": "Slavia:mini|Kushaq:med|Karoq:sm|Kodiaq:sl",
 "Subaru": "BRZ:med|Forester:sm|Outback:sm|Crosstrek:med",
 "Chery, Omoda, Jaecoo": "Omoda C5:med|Omoda E5:med|Jaecoo J7:sm|Chery Tiggo 7:sm|Chery Tiggo 8:sl",
 "Geely": "Coolray:med|EX5:sm|Monjaro:sm",
 "Haval": "Jolion:med|H6:sm",
 "Wuling": "Mini EV:mini|Bingo:mini",
 "Lexus": "IS:med|ES:med|LS:sx|UX:med|NX:sm|RX:sm|GX:sx|LX:sx|LM 350:mpv|LM 500h:mpv",
 "Mercedes-Benz": "C-Class:med|E-Class:med|S-Class:sx|Maybach S-Class:sx|EQS:sx|GLA:med|GLB:sm|GLC:sm|GLE:sl|GLS:sx|Maybach GLS:slx|G-Class:sx|A-Class:med|V-Class:mpv|AMG GT:sc",
 "BMW": "3 Series:med|4 Series:med|5 Series:med|7 Series:sx|i4:med|i7:sx|X1:med|X3:sm|X4:sm|iX3:sm|X5:sl|X6:sl|X7:sx",
 "Audi": "A4:med|A5:med|A6:med|A7:med|A8:sx|e-tron GT:sl|Q2:med|Q3:med|Q5:sm|Q7:sl|Q8:sl",
 "Volvo": "S90:med|XC40:med|XC60:sm|XC90:sl",
 "Porsche": "911:sc|718 Boxster / Cayman:sc|Panamera:sx|Taycan:sl|Macan:sm|Cayenne:sl",
 "Land Rover": "Range Rover Evoque:med|Range Rover Velar:sm|Range Rover Sport:sl|Defender:sl|Discovery:sl|Discovery Sport:sm|Range Rover:sx",
 "Bentley": "Bentayga:slx|Flying Spur:sx|Continental GT:sc",
 "Rolls-Royce": "Cullinan:slx|Ghost:sx|Phantom:sx|Spectre:sc",
 "Lamborghini": "Urus:slx|Huracán:sc|Revuelto:sc|Temerario:sc|Aventador:sc",
 "Ferrari": "Purosangue:slx|Roma:sc|296 GTB:sc|SF90 Stradale:sc|12Cilindri:sc|F8:sc",
 "McLaren": "Artura:sc|750S:sc|GT:sc|720S:sc",
 "Maserati": "Grecale:sm|Levante:sl|Ghibli:sl|Quattroporte:sx|MC20:sc",
 "Chevrolet": "Spark:mini|Cruze:med|Captiva:sm|Trailblazer:sl|Colorado:pk"
};
const SEDAN = ["Corolla Altis", "Camry", "Elantra", "K3 / Cerato", "K5 / Optima", "Mazda3", "Mazda6", "Civic", "Accord", "Teana", "Lux A2.0", "MG5", "MG7", "Seal", "Han", "408", "IS", "ES", "LS", "A-Class", "C-Class", "E-Class", "S-Class", "Maybach S-Class", "EQS", "3 Series", "4 Series", "5 Series", "7 Series", "i4", "i7", "A4", "A5", "A6", "A7", "A8", "e-tron GT", "S90", "Panamera", "Taycan", "Flying Spur", "Ghost", "Phantom", "Ghibli", "Quattroporte", "Cruze"];
const NHOM = { mini: "sedan", med: "suvs", sm: "suvm", sl: "suvl", sx: "suvx", slx: "suvx", mpv: "mpv", pk: "pk", sc: "sc" };

(() => {
  const h = document.getElementById("tu-van"), $ = (q) => h.querySelector(q);
  const el = (t, a = {}, ...c) => { const e = document.createElement(t); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); e.append(...c); return e; };
  const tien = (n) => n.toLocaleString("vi-VN") + "đ";
  const o = { hang: $("#tv-hang"), xe: $("#tv-xe"), than: $("#tv-than"), noc: $("#tv-noc") };
  const chon = { lai: "DREI", st: "C20", ss: "C15", hau: "C15", noc: "C15" }, sl = {};
  let xe = null;

  // ---------- Tính giá ----------
  const theoXe = () => { const [ten, nhom] = xe; return SEDAN.includes(ten) && nhom !== "sc" ? "sedan" : NHOM[nhom]; };
  const than = () => THAN.find((t) => t[0] === o.than.value);
  const noc = () => NOC.find((n) => n[0] === o.noc.value);
  const soTam = (k) => ({ lai: 1, st: sl.st ?? 2, ss: than()[2] && (sl.ss ?? than()[2]), hau: 1, noc: noc()[2] })[k];
  const tinh = () => {
    const dong = VI_TRI.map(([k, ten], i) => ({ ten: k === "noc" ? noc()[1] : ten, tam: soTam(k), ma: chon[k], gia: GIA[chon[k]]?.[i] })).filter((d) => d.tam && d.ma);
    return { dong, tong: dong.reduce((a, d) => a + d.gia * d.tam, 0) };
  };
  const tenXe = () => xe && (o.hang.value.includes(",") ? xe[0] : `${o.hang.value} ${xe[0]}`);
  const luuY = () => { const t = than(); return t[3] && soTam("st") === 2 && soTam("ss") === t[2] ? t[3] : ""; };

  // ---------- Bảng chọn ----------
  o.hang.append(...Object.keys(XE).map((b) => el("option", { value: b }, b.split(",")[0])));
  o.noc.append(...NOC.map(([m, t, n]) => el("option", { value: m }, t + (n ? ` (tính bằng ${n} kính nóc đơn)` : ""))));
  o.than.append(...THAN.map(([m]) => el("option", { value: m })));
  const hang = {};
  for (const [k, ten, ma] of VI_TRI) {
    const s = el("select", { "aria-label": `Mã phim ${ten.toLowerCase()}` }, el("option", { value: "" }, "Không dán"), ...ma.map((m) => el("option", { value: m }, m)));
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
    [...o.than.options].forEach((x, i) => { x.textContent = `${THAN[i][1]}: 1 kính lái, ${2 + THAN[i][2]} kính sườn, 1 kính hậu${xe && x.value === theoXe() ? " (theo xe của bạn)" : ""}`; });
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
    $(".bang tbody").replaceChildren(...(dong.length ? dong.map((d) => el("tr", {}, el("td", {}, d.ten, el("small", {}, `${d.ma} · ${d.tam} tấm`)), el("td", {}, tien(d.gia * d.tam)))) : [el("tr", {}, el("td", { colspan: 2 }, "Chưa chọn vị trí nào để dán."))]));
    $(".tong").textContent = tien(tong);
    $(".tao").disabled = !dong.length;
    $(".nhac").hidden = !!xe;
  };
  const doiXe = () => { xe = XE[o.hang.value]?.split("|").map((x) => x.split(":")).find((x) => x[0] === o.xe.value) ?? null; o.than.value = xe ? theoXe() : "sedan"; delete sl.st; delete sl.ss; ve(); };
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
  let chu = "", so = "";
  $(".tao").addEventListener("click", () => {
    const d = new Date(), hai = (n) => String(n).padStart(2, "0"), ngay = `${hai(d.getDate())}/${hai(d.getMonth() + 1)}/${d.getFullYear()}`;
    so = `HO-${d.getFullYear()}${hai(d.getMonth() + 1)}${hai(d.getDate())}-${1000 + Math.floor(Math.random() * 9000)}`;
    const { dong, tong } = tinh(), xeGhi = `${tenXe() ?? "Chưa chọn"} (${than()[1]})`;
    const khach = [["Khách hàng", oKhach("ten")], ["Điện thoại", oKhach("sdt")], ["Xe", xeGhi], ["Email", oKhach("email")]].filter((x) => x[1]);
    const ghi = ["Giá đã gồm phim, công lắp đặt và VAT. Bảo hành điện tử 10 năm.", luuY() && `Lưu ý, xe ${than()[1]}: ${luuY()}`, "Giá cuối cùng được xác nhận khi kiểm tra xe thực tế."].filter(Boolean);
    T(".so").replaceChildren("Số: ", el("b", {}, so), el("br"), `Ngày: ${ngay}`, el("br"), "Hiệu lực 7 ngày");
    T(".khach").replaceChildren(...khach.map(([a, b]) => el("span", {}, `${a}: `, el("b", {}, b))));
    T("tbody").replaceChildren(...dong.map((x) => el("tr", {}, el("td", {}, `${x.ten} · ${x.ma}`), el("td", {}, String(x.tam)), el("td", {}, tien(x.gia)), el("td", {}, tien(x.gia * x.tam)))));
    T(".tong").textContent = tien(tong);
    T(".ghi").replaceChildren(...ghi.map((g) => el("p", {}, g)));
    chu = [`BÁO GIÁ PHIM CÁCH NHIỆT HÜPER OPTIK`, `Số: ${so} · Ngày: ${ngay} · Hiệu lực 7 ngày`, ...khach.map((x) => x.join(": ")), "", ...dong.map((x) => `- ${x.ten} ${x.ma}, ${x.tam} tấm: ${tien(x.gia * x.tam)}`), `Tổng cộng: ${tien(tong)}`, "", ...ghi, "huperoptik.com.vn · 0929 292 999"].join("\n");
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
    location.href = `mailto:${encodeURIComponent(e)}?subject=${encodeURIComponent(`Báo giá Hüper Optik ${so}`)}&body=${encodeURIComponent(chu)}`;
  });
  T(".dong").addEventListener("click", () => to.close());
  to.addEventListener("click", (e) => { if (e.target === to) to.close(); });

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
  lai.addEventListener("click", () => { mo(true); h.scrollTop = 0; o.hang.focus({ preventScroll: true }); });
  ve();
  if (!h.hidden) mo(true);
})();
