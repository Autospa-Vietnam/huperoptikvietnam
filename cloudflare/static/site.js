const $ = (s) => document.querySelector(s);
const boDau = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
const form = $(".sf"), o = $(".sf input"), kq = $(".sr");
let muc;
$(".sb").addEventListener("click", async () => {
  form.hidden = !form.hidden;
  if (form.hidden) return;
  o.focus();
  muc ??= await (await fetch("/tim-kiem.json")).json();
});
form.addEventListener("submit", (e) => { e.preventDefault(); kq.querySelector("a")?.click(); });
form.addEventListener("keydown", (e) => { if (e.key === "Escape") { form.hidden = true; $(".sb").focus(); } });
o.addEventListener("input", () => {
  const q = boDau(o.value.trim());
  kq.textContent = "";
  if (!q || !muc) return;
  const tim = muc.filter(([t, , d]) => boDau(t + " " + d).includes(q)).sort((a, b) => boDau(b[0]).includes(q) - boDau(a[0]).includes(q)).slice(0, 8);
  for (const [t, u] of tim) { const a = document.createElement("a"); a.href = u; a.textContent = t; kq.append(a); }
  if (!tim.length) kq.textContent = "Không có kết quả.";
});
$("#tinh")?.addEventListener("change", (e) => {
  for (const d of document.querySelectorAll("[data-tinh]")) d.hidden = !!e.target.value && !d.dataset.tinh.split(", ").includes(e.target.value);
});
