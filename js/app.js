/* =========================================================
   Huper Optik Việt Nam – giao diện & điều hướng
   ========================================================= */

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const vnd = n => n ? n.toLocaleString('vi-VN') + ' đ' : '—';
const film = id => FILMS.find(f => f.id === id);
const pos = id => POSITIONS.find(p => p.id === id);
const cls = id => VEHICLE_CLASSES.find(c => c.id === id);
const fmtDate = s => s ? new Date(s).toLocaleDateString('vi-VN') : '';
const today = () => new Date().toISOString().slice(0, 10);

function toast(msg, type = 'ok') {
  $$('.toast').forEach(x => x.remove());
  const t = document.createElement('div');
  t.className = 'toast ' + type; t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3500);
}

/* ---------------- Chọn xe (dùng chung cho báo giá & kích hoạt) ---------------- */
function vehiclePickerHTML(prefix) {
  return `
  <div class="grid3">
    <label>Hãng xe<select id="${prefix}-brand"><option value="">— Chọn hãng —</option>
      ${Object.keys(VEHICLES).map(b => `<option>${esc(b)}</option>`).join('')}</select></label>
    <label>Dòng xe<select id="${prefix}-model" disabled><option value="">— Chọn dòng xe —</option></select></label>
    <label>Đời xe (năm)<select id="${prefix}-year" disabled><option value="">— Chọn đời —</option></select></label>
  </div>
  <p class="muted small" id="${prefix}-cls"></p>`;
}
function bindVehiclePicker(prefix, onChange) {
  const b = $('#' + prefix + '-brand'), m = $('#' + prefix + '-model'), y = $('#' + prefix + '-year');
  const state = () => {
    const v = (VEHICLES[b.value] || []).find(x => x.model === m.value);
    return v && y.value ? { brand: b.value, model: v.model, year: +y.value, cls: v.cls, roof: !!v.roof } : null;
  };
  const showCls = () => {
    const s = state();
    $('#' + prefix + '-cls').textContent = s ? `Phân khúc: ${cls(s.cls).name}${s.roof ? ' · Có tùy chọn cửa sổ trời' : ''}` : '';
    onChange && onChange(s);
  };
  b.onchange = () => {
    m.innerHTML = '<option value="">— Chọn dòng xe —</option>' + (VEHICLES[b.value] || []).map(v => `<option>${esc(v.model)}</option>`).join('');
    m.disabled = !b.value; y.innerHTML = '<option value="">— Chọn đời —</option>'; y.disabled = true; showCls();
  };
  m.onchange = () => {
    const v = (VEHICLES[b.value] || []).find(x => x.model === m.value);
    y.innerHTML = '<option value="">— Chọn đời —</option>';
    if (v) for (let i = v.years[1]; i >= v.years[0]; i--) y.innerHTML += `<option>${i}</option>`;
    y.disabled = !v; showCls();
  };
  y.onchange = showCls;
  return state;
}

/* Bảng chọn mã film cho từng vị trí */
function positionRowsHTML(prefix, allowedSeries) {
  return POSITIONS.map(p => `
    <tr data-pos="${p.id}">
      <td><label class="chk"><input type="checkbox" class="${prefix}-on"> ${esc(p.name)}</label></td>
      <td><select class="${prefix}-film" disabled><option value="">— Mã film —</option>
        ${SERIES.filter(s => !allowedSeries || allowedSeries.includes(s.id)).map(s => `<optgroup label="${esc(s.name)}">
          ${FILMS.filter(f => f.series === s.id && Store.db.prices[f.id][p.id] > 0).map(f => `<option value="${f.id}">${esc(f.name)}${f.vlt != null ? ` (VLT ${f.vlt}%)` : ''}</option>`).join('')}
        </optgroup>`).join('')}
      </select><div class="warn small"></div></td>
      <td class="num price">—</td>
    </tr>`).join('');
}

/* ---------------- Khung trang ---------------- */
const NAV = [
  ['#/', 'Trang chủ'], ['#/san-pham', 'Sản phẩm'], ['#/bang-gia', 'Bảng giá'], ['#/bao-gia', 'Báo giá'],
  ['#/dai-ly', 'Đại lý'], ['#/bao-hanh', 'Kiểm tra bảo hành']
];
function renderShell() {
  const s = Store.session();
  $('#nav').innerHTML = NAV.map(([h, t]) => `<a href="${h}">${t}</a>`).join('') +
    (s ? `<a href="${s.role === 'admin' ? '#/admin' : '#/dai-ly-portal'}" class="btn-sm">${s.role === 'admin' ? 'Quản trị' : 'Cổng đại lý'}</a>`
       : `<a href="#/dang-nhap" class="btn-sm">Đại lý đăng nhập</a>`);
  const cur = location.hash.split('?')[0] || '#/';
  $$('#nav a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === cur));
}

/* ---------------- TRANG CHỦ ---------------- */
function viewHome() {
  return `
  <section class="hero">
    <div class="wrap">
      <p class="eyebrow">Hüper Optik™ · Touch of Life</p>
      <h1>The Ceramic Difference</h1>
      <p class="lead">Dòng Ceramic Series cao cấp nhất của Hüper Optik được tạo nên từ hai lớp Titanium Nitride (TiN), từng được cấp bằng sáng chế Mỹ cho cấu trúc film đa lớp tiên tiến.</p>
      <div class="cta"><a class="btn" href="#/bao-gia">Xây dựng báo giá cho xe của bạn</a><a class="btn ghost" href="#/bao-hanh">Kiểm tra bảo hành</a></div>
    </div>
  </section>
  <section class="wrap stats">
    <div><b>99%</b><span>Cản tia UV</span></div>
    <div><b>1998</b><span>Bằng sáng chế film nano-ceramic đầu tiên</span></div>
    <div><b>0</b><span>Nhiễu sóng GPS, điện thoại, ETC</span></div>
    <div><b>${Store.db.seriesWarranty.ceramic} năm</b><span>Bảo hành điện tử Ceramic*</span></div>
  </section>
  <section class="wrap">
    <h2>Các dòng film</h2>
    <div class="cards">
      ${SERIES.map(s => `<a class="card" href="#/san-pham?s=${s.id}"><h3>${esc(s.name)}</h3><p>${esc(s.desc)}</p><span class="link">Xem mã film →</span></a>`).join('')}
    </div>
  </section>
  <section class="band">
    <div class="wrap split">
      <div>
        <h2>Về Hüper Optik</h2>
        <p>Hüper Optik tự hào là người tiên phong. Năm 1998, thương hiệu trở thành công ty đầu tiên được cấp bằng sáng chế công nghệ film cách nhiệt nano-ceramic. Hành trình của Hüper Optik được ví như câu chuyện của Joseph von Fraunhofer (1787–1826), cậu bé mồ côi vượt nghịch cảnh để trở thành một trong những nhà khoa học – doanh nhân quang học lừng danh nhất nước Đức.</p>
        <p>Hơn hai thập kỷ sau, Hüper Optik vẫn dẫn đầu đổi mới, mang đến các giải pháp chuẩn mực cho ô tô và công trình.</p>
      </div>
      <div class="steps">
        <h3>Quy trình 4 bước</h3>
        <ol>
          <li><b>Chọn xe & mã film</b> từng vị trí ngay trên website, xem giá đã gồm VAT.</li>
          <li><b>Gửi báo giá</b> tới đại lý ủy quyền gần bạn.</li>
          <li><b>Thi công</b> tại đại lý được nhà phân phối cấp quyền.</li>
          <li><b>Nhận mã bảo hành điện tử</b>, tra cứu bằng biển số hoặc số điện thoại.</li>
        </ol>
      </div>
    </div>
  </section>
  <p class="wrap muted small">* Thời hạn bảo hành theo từng dòng film, áp dụng khi thi công tại đại lý ủy quyền.</p>`;
}

/* ---------------- SẢN PHẨM ---------------- */
function viewProducts(params) {
  const sel = params.get('s');
  return `<section class="wrap page">
    <h1>Sản phẩm film cách nhiệt ô tô</h1>
    <div class="tabs">${SERIES.map(s => `<a href="#/san-pham?s=${s.id}" class="${(sel || 'ceramic') === s.id ? 'on' : ''}">${esc(s.name)}</a>`).join('')}</div>
    ${SERIES.filter(s => s.id === (sel || 'ceramic')).map(s => `
      <p class="lead">${esc(s.desc)}</p>
      <p><span class="tag">Bảo hành ${Store.db.seriesWarranty[s.id]} năm</span></p>
      <div class="cards">${FILMS.filter(f => f.series === s.id).map(f => `
        <div class="card film">
          <div class="swatch" style="--vlt:${f.vlt ?? 50}"></div>
          <h3>${esc(f.name)} <small>${f.id}</small></h3>
          <ul class="spec">
            <li><span>Truyền sáng (VLT)</span><b>${f.vlt != null ? f.vlt + '%' : 'Xem catalogue'}</b></li>
            <li><span>Cản UV</span><b>${f.uv}%</b></li>
            ${f.glare != null ? `<li><span>Giảm chói</span><b>${f.glare}%</b></li>` : ''}
            ${f.privacy != null ? `<li><span>Riêng tư ban ngày</span><b>${f.privacy}%</b></li>` : ''}
          </ul>
          <a class="btn sm" href="#/bao-gia">Báo giá</a>
        </div>`).join('')}</div>`).join('')}
    <p class="muted small">Thông số tham khảo theo tài liệu Hüper Optik; giá trị thực tế phụ thuộc loại kính xe.</p>
  </section>`;
}

/* ---------------- BẢNG GIÁ ---------------- */
function viewPriceList(params) {
  const c = params.get('c') || 'B';
  return `<section class="wrap page">
    <h1>Bảng giá dịch vụ</h1>
    <p>Đơn giá trọn gói vật tư + thi công, <b>đã gồm VAT ${VAT_RATE * 100}%</b>. Chọn phân khúc xe:</p>
    <div class="tabs">${VEHICLE_CLASSES.map(v => `<a href="#/bang-gia?c=${v.id}" class="${c === v.id ? 'on' : ''}">${esc(v.name)}</a>`).join('')}</div>
    <div class="table-wrap"><table class="price">
      <thead><tr><th>Mã film</th>${POSITIONS.map(p => `<th>${esc(p.short)}</th>`).join('')}</tr></thead>
      <tbody>${SERIES.map(s => `<tr class="grp"><td colspan="${POSITIONS.length + 1}">${esc(s.name)} · bảo hành ${Store.db.seriesWarranty[s.id]} năm</td></tr>` +
        FILMS.filter(f => f.series === s.id).map(f => `<tr><td><b>${esc(f.name)}</b></td>${POSITIONS.map(p => `<td class="num">${vnd(Store.unitPrice(f.id, p.id, c))}</td>`).join('')}</tr>`).join('')).join('')}
      </tbody></table></div>
    <p class="muted small">"—" là mã film không áp dụng cho vị trí đó. Kính lái theo quy định phải đảm bảo độ truyền sáng tối thiểu 70%. Giá có thể thay đổi theo kích thước kính thực tế.</p>
    <a class="btn" href="#/bao-gia">Lên báo giá theo xe của bạn</a>
  </section>`;
}

/* ---------------- XÂY DỰNG BÁO GIÁ ---------------- */
function viewQuote() {
  return `<section class="wrap page">
    <h1>Xây dựng báo giá</h1>
    <p>Chọn xe, đời xe và mã film cho từng vị trí. Đơn giá hiển thị <b>đã gồm VAT</b>.</p>
    <div class="panel">${vehiclePickerHTML('q')}</div>
    <div class="panel" id="q-pos-panel">
      <table class="form-table"><thead><tr><th>Vị trí</th><th>Mã film</th><th class="num">Đơn giá (gồm VAT)</th></tr></thead>
      <tbody id="q-rows">${positionRowsHTML('q')}</tbody>
      <tfoot>
        <tr><td colspan="2" class="right">Tạm tính chưa VAT</td><td class="num" id="q-net">—</td></tr>
        <tr><td colspan="2" class="right">VAT ${VAT_RATE * 100}%</td><td class="num" id="q-vat">—</td></tr>
        <tr class="total"><td colspan="2" class="right">TỔNG CỘNG (đã gồm VAT)</td><td class="num" id="q-total">—</td></tr>
      </tfoot></table>
      <div class="presets"><span class="muted small">Gói nhanh:</span>
        <button class="chip" data-preset="ceramic">Full Ceramic (C70 kính lái + C30 xung quanh)</button>
        <button class="chip" data-preset="select">Select (Sech kính lái + Drei xung quanh)</button>
        <button class="chip" data-preset="fusion">Tiết kiệm (Klar 70 + Fusion 20)</button>
      </div>
    </div>
    <div class="panel">
      <h3>Gửi báo giá tới đại lý</h3>
      <div class="grid3">
        <label>Họ tên<input id="q-name" maxlength="80"></label>
        <label>Số điện thoại<input id="q-phone" inputmode="tel" maxlength="15"></label>
        <label>Đại lý<select id="q-dealer">${Store.activeDealers().map(d => `<option value="${d.id}">${esc(d.province)} – ${esc(d.name)}</option>`).join('')}</select></label>
      </div>
      <div class="cta"><button class="btn" id="q-send">Gửi yêu cầu</button><button class="btn ghost" id="q-print">In / Lưu PDF báo giá</button></div>
    </div>
    <div id="q-print-area" class="print-only"></div>
  </section>`;
}
function bindPositionRows(prefix, getVehicle, onTotal) {
  const rows = $$(`#${prefix}-rows tr`);
  const recalc = () => {
    const v = getVehicle(); let total = 0; const items = [];
    rows.forEach(tr => {
      const on = $('.' + prefix + '-on', tr), sel = $('.' + prefix + '-film', tr), p = tr.dataset.pos;
      sel.disabled = !on.checked;
      const warn = $('.warn', tr); warn.textContent = '';
      let price = 0;
      if (on.checked && sel.value) {
        const f = film(sel.value);
        if (p === 'kinh_lai' && f.vlt != null && f.vlt < 70) warn.textContent = 'Lưu ý: kính lái cần VLT ≥ 70%.';
        if (v) price = Store.unitPrice(sel.value, p, v.cls);
        items.push({ pos: p, filmId: sel.value, price });
      }
      if (p === 'noc' && v && !v.roof && on.checked) warn.textContent = 'Dòng xe này thường không có cửa sổ trời.';
      total += price;
      $('.price', tr).textContent = on.checked && sel.value ? (v ? vnd(price) : 'Chọn xe') : '—';
    });
    onTotal && onTotal(total, items, v);
    return { total, items };
  };
  rows.forEach(tr => { $('.' + prefix + '-on', tr).onchange = recalc; $('.' + prefix + '-film', tr).onchange = recalc; });
  return recalc;
}
function bindQuote() {
  let recalc;
  const getV = bindVehiclePicker('q', () => recalc && recalc());
  recalc = bindPositionRows('q', getV, (total) => {
    const net = Math.round(total / (1 + VAT_RATE));
    $('#q-net').textContent = total ? vnd(net) : '—';
    $('#q-vat').textContent = total ? vnd(total - net) : '—';
    $('#q-total').textContent = total ? vnd(total) : '—';
  });
  const presets = {
    ceramic: { kinh_lai: 'C70', suon_truoc: 'C30', suon_sau: 'C30', kinh_hau: 'C30', noc: 'C30' },
    select:  { kinh_lai: 'SS',  suon_truoc: 'SD',  suon_sau: 'SD',  kinh_hau: 'SD',  noc: 'SD' },
    fusion:  { kinh_lai: 'K70', suon_truoc: 'F20', suon_sau: 'F20', kinh_hau: 'F20', noc: 'F20' }
  };
  $$('[data-preset]').forEach(b => b.onclick = () => {
    const pr = presets[b.dataset.preset], v = getV();
    $$('#q-rows tr').forEach(tr => {
      const p = tr.dataset.pos, on = p !== 'noc' || (v && v.roof);
      $('.q-on', tr).checked = on; $('.q-film', tr).value = on ? pr[p] : '';
    });
    recalc();
  });
  const build = () => {
    const v = getV(), { total, items } = recalc();
    if (!v) throw new Error('Vui lòng chọn hãng, dòng và đời xe.');
    if (!items.length) throw new Error('Vui lòng chọn ít nhất một vị trí và mã film.');
    return { vehicle: v, items, total };
  };
  $('#q-send').onclick = () => {
    try {
      const q = build();
      const name = $('#q-name').value.trim(), phone = $('#q-phone').value.trim();
      if (!name || phone.replace(/\D/g, '').length < 9) throw new Error('Vui lòng nhập họ tên và số điện thoại hợp lệ.');
      const saved = Store.saveQuote({ ...q, name, phone, dealerId: $('#q-dealer').value });
      toast(`Đã gửi yêu cầu ${saved.id}. Đại lý sẽ liên hệ bạn sớm.`);
    } catch (e) { toast(e.message, 'err'); }
  };
  $('#q-print').onclick = () => {
    try {
      const q = build();
      $('#q-print-area').innerHTML = quoteDocHTML(q, $('#q-name').value, $('#q-phone').value, Store.dealer($('#q-dealer').value));
      window.print();
    } catch (e) { toast(e.message, 'err'); }
  };
}
function quoteDocHTML(q, name, phone, dealer) {
  const net = Math.round(q.total / (1 + VAT_RATE));
  return `<div class="doc">
    <h2>BÁO GIÁ DÁN FILM CÁCH NHIỆT HÜPER OPTIK</h2>
    <p>Ngày: ${new Date().toLocaleDateString('vi-VN')}${dealer ? ` · Đại lý: ${esc(dealer.name)} – ${esc(dealer.phone)}` : ''}</p>
    <p>Khách hàng: ${esc(name) || '................'} · ĐT: ${esc(phone) || '................'}</p>
    <p>Xe: <b>${esc(q.vehicle.brand)} ${esc(q.vehicle.model)} ${q.vehicle.year}</b> (${esc(cls(q.vehicle.cls).name)})</p>
    <table><thead><tr><th>Vị trí</th><th>Mã film</th><th>Bảo hành</th><th>Đơn giá (gồm VAT)</th></tr></thead><tbody>
    ${q.items.map(i => `<tr><td>${esc(pos(i.pos).name)}</td><td>${esc(film(i.filmId).name)}</td><td>${Store.db.seriesWarranty[film(i.filmId).series]} năm</td><td class="num">${vnd(i.price)}</td></tr>`).join('')}
    </tbody><tfoot>
      <tr><td colspan="3">Chưa VAT</td><td class="num">${vnd(net)}</td></tr>
      <tr><td colspan="3">VAT ${VAT_RATE * 100}%</td><td class="num">${vnd(q.total - net)}</td></tr>
      <tr><td colspan="3"><b>TỔNG CỘNG</b></td><td class="num"><b>${vnd(q.total)}</b></td></tr></tfoot></table>
    <p class="small">Báo giá có hiệu lực 30 ngày. Bảo hành điện tử kích hoạt bởi đại lý ủy quyền sau khi thi công.</p></div>`;
}

/* ---------------- HỆ THỐNG ĐẠI LÝ ---------------- */
function viewDealers(params) {
  const p = params.get('p') || '';
  const list = Store.activeDealers().filter(d => !p || d.province === p);
  const provs = [...new Set(Store.activeDealers().map(d => d.province))];
  return `<section class="wrap page">
    <h1>Hệ thống đại lý ủy quyền</h1>
    <div class="tabs"><a href="#/dai-ly" class="${!p ? 'on' : ''}">Tất cả</a>${provs.map(x => `<a href="#/dai-ly?p=${encodeURIComponent(x)}" class="${p === x ? 'on' : ''}">${esc(x)}</a>`).join('')}</div>
    <div class="cards">${list.map(d => `
      <div class="card dealer">
        <h3>${esc(d.name)}</h3>
        <p>${esc(d.address)}, ${esc(d.province)}</p>
        <p>☎ <a href="tel:${esc(d.phone.replace(/\s/g, ''))}">${esc(d.phone)}</a></p>
        ${d.perm.canWarranty ? `<span class="tag ok">✓ Được ủy quyền bảo hành: ${d.perm.series.map(seriesName).map(esc).join(', ')}</span>` : `<span class="tag">Điểm bán – bảo hành qua nhà phân phối</span>`}
        <p><a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(d.address + ', ' + d.province)}">Xem bản đồ →</a></p>
      </div>`).join('') || '<p>Chưa có đại lý tại khu vực này.</p>'}</div>
    <div class="panel"><h3>Trở thành đại lý Hüper Optik</h3><p>Liên hệ nhà phân phối để được đào tạo thi công và cấp tài khoản kích hoạt bảo hành điện tử.</p></div>
  </section>`;
}

/* ---------------- KIỂM TRA BẢO HÀNH ---------------- */
function warrantyCardHTML(w, full) {
  const d = Store.dealer(w.dealerId) || {};
  const now = today();
  return `<div class="wcard ${w.status}">
    <div class="whead"><div><small>Mã bảo hành</small><b>${esc(w.code)}</b></div>
      <span class="tag ${w.status === 'active' ? 'ok' : 'bad'}">${w.status === 'active' ? 'Đang hiệu lực' : 'Đã hủy'}</span></div>
    <div class="grid3 small">
      <div><small>Chủ xe</small><br>${esc(full ? w.customer : maskName(w.customer))}</div>
      <div><small>Biển số</small><br>${esc(w.plate)}</div>
      <div><small>Xe</small><br>${esc(w.brand)} ${esc(w.model)} ${esc(w.year)}</div>
      <div><small>Ngày thi công</small><br>${fmtDate(w.installDate)}</div>
      <div><small>Đại lý thi công</small><br>${esc(d.name)}</div>
      ${full ? `<div><small>SĐT / VIN</small><br>${esc(w.phone)} / ${esc(w.vin || '—')}</div>` : ''}
    </div>
    <table class="mini"><thead><tr><th>Vị trí</th><th>Mã film</th><th>Hạn bảo hành</th></tr></thead><tbody>
      ${w.items.map(i => `<tr><td>${esc(pos(i.pos).name)}</td><td>${esc(film(i.filmId).name)}</td><td>${fmtDate(i.expiry)} ${w.status === 'active' ? (i.expiry >= now ? '<span class="tag ok">Còn hạn</span>' : '<span class="tag bad">Hết hạn</span>') : ''}</td></tr>`).join('')}
    </tbody></table>
    ${w.status === 'revoked' ? `<p class="warn small">Lý do hủy: ${esc(w.revokeReason)}</p>` : ''}
  </div>`;
}
function maskName(n) { const p = (n || '').trim().split(/\s+/); return p.length > 1 ? p.slice(0, -1).map(x => x[0] + '.').join(' ') + ' ' + p[p.length - 1] : n; }
function viewWarranty(params) {
  const q = params.get('q') || '';
  const res = q ? Store.findWarranties(q) : null;
  return `<section class="wrap page narrow">
    <h1>Kiểm tra bảo hành</h1>
    <p>Nhập <b>mã bảo hành</b>, <b>biển số xe</b>, <b>số khung</b> hoặc <b>số điện thoại</b> đã đăng ký.</p>
    <form id="w-form" class="search"><input id="w-q" value="${esc(q)}" placeholder="VD: HO26-AB12CD hoặc 30A12345" maxlength="40"><button class="btn">Tra cứu</button></form>
    ${res == null ? '' : res.length ? res.map(w => warrantyCardHTML(w, false)).join('') : '<div class="panel warn">Không tìm thấy thông tin bảo hành. Nếu bạn vừa thi công, vui lòng liên hệ đại lý để được kích hoạt.</div>'}
  </section>`;
}
function bindWarranty() {
  $('#w-form').onsubmit = e => { e.preventDefault(); location.hash = '#/bao-hanh?q=' + encodeURIComponent($('#w-q').value.trim()); };
}

/* ---------------- ĐĂNG NHẬP ---------------- */
function viewLogin() {
  return `<section class="wrap page narrow">
    <h1>Đăng nhập đại lý / quản trị</h1>
    <form id="l-form" class="panel">
      <label>Tên đăng nhập<input id="l-u" autocomplete="username" required></label>
      <label>Mật khẩu<input id="l-p" type="password" autocomplete="current-password" required></label>
      <button class="btn">Đăng nhập</button>
    </form>
  </section>`;
}
function bindLogin() {
  $('#l-form').onsubmit = async e => {
    e.preventDefault();
    try { const s = await Store.login($('#l-u').value.trim(), $('#l-p').value); location.hash = s.role === 'admin' ? '#/admin' : '#/dai-ly-portal'; }
    catch (err) { toast(err.message, 'err'); }
  };
}

/* ---------------- CỔNG ĐẠI LÝ ---------------- */
function viewPortal(params) {
  const s = Store.session(); if (!s || s.role !== 'dealer') { location.hash = '#/dang-nhap'; return ''; }
  const d = Store.dealer(s.dealerId); const tab = params.get('t') || 'kich-hoat';
  const used = Store.usedQuota(d.id);
  const mine = Store.db.warranties.filter(w => w.dealerId === d.id);
  const quotes = Store.db.quotes.filter(q => q.dealerId === d.id);
  return `<section class="wrap page">
    <div class="row-between"><h1>Cổng đại lý · ${esc(d.name)}</h1><button class="btn ghost sm" id="logout">Đăng xuất</button></div>
    <div class="perm-box ${d.perm.canWarranty ? 'ok' : 'bad'}">
      ${d.perm.canWarranty
        ? `Được cấp quyền kích hoạt bảo hành: <b>${d.perm.series.map(seriesName).map(esc).join(', ')}</b> · Đã dùng <b>${used}</b>${d.perm.quota != null ? ` / ${d.perm.quota}` : ''} lượt`
        : 'Đại lý <b>chưa được cấp quyền</b> kích hoạt bảo hành. Liên hệ nhà phân phối.'}
    </div>
    <div class="tabs">
      <a href="#/dai-ly-portal?t=kich-hoat" class="${tab === 'kich-hoat' ? 'on' : ''}">Kích hoạt bảo hành</a>
      <a href="#/dai-ly-portal?t=da-kich-hoat" class="${tab === 'da-kich-hoat' ? 'on' : ''}">Bảo hành đã kích hoạt (${mine.length})</a>
      <a href="#/dai-ly-portal?t=bao-gia" class="${tab === 'bao-gia' ? 'on' : ''}">Yêu cầu báo giá (${quotes.length})</a>
    </div>
    ${tab === 'kich-hoat' ? (d.perm.canWarranty ? activationFormHTML(d) : '<p>Chức năng bị khóa.</p>') : ''}
    ${tab === 'da-kich-hoat' ? (mine.map(w => warrantyCardHTML(w, true)).join('') || '<p>Chưa có bảo hành nào.</p>') : ''}
    ${tab === 'bao-gia' ? quotesTableHTML(quotes) : ''}
  </section>`;
}
function activationFormHTML(d) {
  return `<form id="a-form" class="panel">
    <h3>Thông tin khách hàng</h3>
    <div class="grid3">
      <label>Họ tên chủ xe *<input id="a-name" required maxlength="80"></label>
      <label>Số điện thoại *<input id="a-phone" required inputmode="tel" maxlength="15"></label>
      <label>Ngày thi công *<input id="a-date" type="date" value="${today()}" max="${today()}" required></label>
    </div>
    <h3>Thông tin xe</h3>
    ${vehiclePickerHTML('a')}
    <div class="grid3">
      <label>Biển số *<input id="a-plate" required maxlength="15" placeholder="30A-123.45"></label>
      <label>Số khung (VIN)<input id="a-vin" maxlength="20"></label>
      <label>Màu xe<input id="a-color" maxlength="30"></label>
    </div>
    <h3>Film đã thi công</h3>
    <table class="form-table"><thead><tr><th>Vị trí</th><th>Mã film (theo quyền được cấp)</th><th class="num">Đơn giá</th></tr></thead>
      <tbody id="a-rows">${positionRowsHTML('a', d.perm.series)}</tbody></table>
    <button class="btn">Kích hoạt bảo hành</button>
  </form><div id="a-result"></div>`;
}
function bindPortal() {
  $('#logout') && ($('#logout').onclick = () => { Store.logout(); location.hash = '#/'; });
  if (!$('#a-form')) return;
  const s = Store.session();
  let recalc; const getV = bindVehiclePicker('a', () => recalc && recalc());
  recalc = bindPositionRows('a', getV);
  $('#a-form').onsubmit = e => {
    e.preventDefault();
    try {
      const v = getV(); if (!v) throw new Error('Chọn hãng, dòng và đời xe.');
      const { items } = recalc(); if (!items.length) throw new Error('Chọn ít nhất một vị trí đã dán film.');
      if ($('#a-phone').value.replace(/\D/g, '').length < 9) throw new Error('Số điện thoại không hợp lệ.');
      if (normPlate($('#a-plate').value).length < 6) throw new Error('Biển số không hợp lệ.');
      const w = Store.activateWarranty(s.dealerId, {
        customer: $('#a-name').value.trim(), phone: $('#a-phone').value.trim(), installDate: $('#a-date').value,
        brand: v.brand, model: v.model, year: v.year, plate: $('#a-plate').value, vin: $('#a-vin').value.trim().toUpperCase(),
        color: $('#a-color').value.trim(), items: items.map(i => ({ pos: i.pos, filmId: i.filmId }))
      });
      $('#a-form').reset(); recalc();
      $('#a-result').innerHTML = `<div class="panel ok"><h3>Kích hoạt thành công</h3><p>Gửi mã <b>${esc(w.code)}</b> cho khách. Khách tra cứu tại mục Kiểm tra bảo hành.</p></div>` + warrantyCardHTML(w, true);
      toast('Đã kích hoạt bảo hành ' + w.code);
    } catch (err) { toast(err.message, 'err'); }
  };
}
function quotesTableHTML(quotes, showDealer) {
  if (!quotes.length) return '<p>Chưa có yêu cầu báo giá.</p>';
  return `<div class="table-wrap"><table class="list"><thead><tr><th>Mã</th><th>Ngày</th><th>Khách</th><th>Xe</th><th>Hạng mục</th><th class="num">Tổng (gồm VAT)</th>${showDealer ? '<th>Đại lý</th>' : ''}</tr></thead><tbody>
    ${quotes.map(q => `<tr><td>${esc(q.id)}</td><td>${fmtDate(q.createdAt)}</td><td>${esc(q.name)}<br><a href="tel:${esc(q.phone)}">${esc(q.phone)}</a></td>
      <td>${esc(q.vehicle.brand)} ${esc(q.vehicle.model)} ${q.vehicle.year}</td>
      <td class="small">${q.items.map(i => `${esc(pos(i.pos).short)}: ${esc(film(i.filmId).name)}`).join('<br>')}</td>
      <td class="num">${vnd(q.total)}</td>${showDealer ? `<td>${esc((Store.dealer(q.dealerId) || {}).name)}</td>` : ''}</tr>`).join('')}
  </tbody></table></div>`;
}

/* ---------------- QUẢN TRỊ ---------------- */
function viewAdmin(params) {
  const s = Store.session(); if (!s || s.role !== 'admin') { location.hash = '#/dang-nhap'; return ''; }
  const tab = params.get('t') || 'dai-ly';
  const tabs = [['dai-ly', 'Đại lý & phân quyền bảo hành'], ['bang-gia', 'Bảng giá'], ['bao-hanh', 'Bảo hành'], ['bao-gia', 'Báo giá'], ['nhat-ky', 'Nhật ký']];
  let body = '';
  if (tab === 'dai-ly') body = adminDealersHTML(params.get('id'));
  if (tab === 'bang-gia') body = adminPricesHTML();
  if (tab === 'bao-hanh') body = adminWarrantiesHTML(params.get('q') || '');
  if (tab === 'bao-gia') body = quotesTableHTML(Store.db.quotes, true);
  if (tab === 'nhat-ky') body = `<div class="table-wrap"><table class="list"><thead><tr><th>Thời gian</th><th>Người thực hiện</th><th>Hành động</th></tr></thead><tbody>
    ${Store.db.log.map(l => `<tr><td>${new Date(l.at).toLocaleString('vi-VN')}</td><td>${esc(l.actor)}</td><td>${esc(l.action)}</td></tr>`).join('') || '<tr><td colspan="3">Chưa có.</td></tr>'}</tbody></table></div>
    <p><button class="btn ghost sm" id="reset-db">Xóa toàn bộ dữ liệu demo</button></p>`;
  return `<section class="wrap page">
    <div class="row-between"><h1>Quản trị nhà phân phối</h1><button class="btn ghost sm" id="logout">Đăng xuất</button></div>
    <div class="tabs">${tabs.map(([k, t]) => `<a href="#/admin?t=${k}" class="${tab === k ? 'on' : ''}">${t}</a>`).join('')}</div>
    ${body}</section>`;
}
function adminDealersHTML(editId) {
  const ed = editId === 'new' ? { perm: { series: [] } } : (editId && Store.dealer(editId));
  return `
  <div class="table-wrap"><table class="list"><thead><tr><th>Mã</th><th>Đại lý</th><th>Tỉnh/TP</th><th>Tài khoản</th><th>Quyền bảo hành</th><th>Đã kích hoạt</th><th>Trạng thái</th><th></th></tr></thead><tbody>
  ${Store.db.dealers.map(d => `<tr>
    <td>${esc(d.id)}</td><td><b>${esc(d.name)}</b><br><span class="small muted">${esc(d.phone)}</span></td><td>${esc(d.province)}</td><td>${esc(d.username)}</td>
    <td>${d.perm.canWarranty ? `<span class="tag ok">BẬT</span> <span class="small">${d.perm.series.map(seriesName).map(esc).join(', ')}</span>` : '<span class="tag bad">TẮT</span>'}</td>
    <td>${Store.usedQuota(d.id)}${d.perm.quota != null ? ' / ' + d.perm.quota : ''}</td>
    <td>${d.active ? 'Hoạt động' : '<span class="tag bad">Đã khóa</span>'}</td>
    <td class="nowrap"><a class="btn sm" href="#/admin?t=dai-ly&id=${d.id}">Sửa / phân quyền</a> <button class="btn ghost sm" data-toggle="${d.id}">${d.active ? 'Khóa' : 'Mở khóa'}</button></td>
  </tr>`).join('')}</tbody></table></div>
  <p><a class="btn" href="#/admin?t=dai-ly&id=new">+ Thêm đại lý</a></p>
  ${ed ? `<form id="d-form" class="panel">
    <h3>${ed.id ? 'Sửa đại lý ' + esc(ed.id) : 'Thêm đại lý mới'}</h3>
    <input type="hidden" id="d-id" value="${esc(ed.id || '')}">
    <div class="grid3">
      <label>Tên đại lý *<input id="d-name" required value="${esc(ed.name)}"></label>
      <label>Tỉnh/TP *<select id="d-prov">${PROVINCES.map(p => `<option ${p === ed.province ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select></label>
      <label>Điện thoại *<input id="d-phone" required value="${esc(ed.phone)}"></label>
      <label class="span2">Địa chỉ *<input id="d-addr" required value="${esc(ed.address)}"></label>
      <label>Tên đăng nhập *<input id="d-user" required value="${esc(ed.username)}" pattern="[a-z0-9_.]{3,30}" title="3–30 ký tự a-z, 0-9, _ ."></label>
      <label>${ed.id ? 'Đặt lại mật khẩu (bỏ trống nếu giữ nguyên)' : 'Mật khẩu *'}<input id="d-pass" type="password" autocomplete="new-password" minlength="6"></label>
    </div>
    <h3>Cấp quyền bảo hành</h3>
    <label class="chk"><input type="checkbox" id="p-on" ${ed.perm.canWarranty ? 'checked' : ''}> Cho phép đại lý kích hoạt bảo hành điện tử</label>
    <div class="chk-row">Dòng film được bảo hành:
      ${SERIES.map(s => `<label class="chk"><input type="checkbox" class="p-series" value="${s.id}" ${ed.perm.series.includes(s.id) ? 'checked' : ''}> ${esc(s.name)}</label>`).join('')}</div>
    <label style="max-width:280px">Hạn mức lượt kích hoạt (bỏ trống = không giới hạn)<input id="p-quota" type="number" min="0" value="${ed.perm.quota ?? ''}"></label>
    <div class="cta"><button class="btn">Lưu</button><a class="btn ghost" href="#/admin?t=dai-ly">Đóng</a></div>
  </form>` : ''}`;
}
function adminPricesHTML() {
  return `<form id="pr-form">
    <p>Nhập <b>đơn giá đã gồm VAT cho xe khúc B</b>. Giá các khúc khác tự tính theo hệ số. Nhập 0 nếu mã film không áp dụng cho vị trí.</p>
    <div class="table-wrap"><table class="price edit"><thead><tr><th>Mã film</th>${POSITIONS.map(p => `<th>${esc(p.short)}</th>`).join('')}</tr></thead><tbody>
    ${FILMS.map(f => `<tr><td><b>${esc(f.name)}</b></td>${POSITIONS.map(p => `<td><input type="number" min="0" step="50000" data-f="${f.id}" data-p="${p.id}" value="${Store.db.prices[f.id][p.id]}"></td>`).join('')}</tr>`).join('')}
    </tbody></table></div>
    <div class="grid2">
      <div class="panel"><h3>Hệ số phân khúc xe</h3>${VEHICLE_CLASSES.map(c => `<label class="inline">${esc(c.name)}<input type="number" step="0.05" min="0.1" data-cls="${c.id}" value="${Store.db.classFactors[c.id]}"></label>`).join('')}</div>
      <div class="panel"><h3>Thời hạn bảo hành (năm)</h3>${SERIES.map(s => `<label class="inline">${esc(s.name)}<input type="number" min="1" max="20" data-ser="${s.id}" value="${Store.db.seriesWarranty[s.id]}"></label>`).join('')}</div>
    </div>
    <button class="btn">Lưu bảng giá</button></form>`;
}
function adminWarrantiesHTML(q) {
  const list = q ? Store.findWarranties(q) : Store.db.warranties;
  return `<form id="aw-form" class="search"><input id="aw-q" value="${esc(q)}" placeholder="Mã / biển số / SĐT / VIN"><button class="btn">Lọc</button></form>
    <p class="muted small">Tổng: ${list.length} bảo hành</p>
    ${list.map(w => warrantyCardHTML(w, true) + (w.status === 'active' ? `<p class="right"><button class="btn ghost sm" data-revoke="${esc(w.code)}">Hủy bảo hành này</button></p>` : '')).join('')}`;
}
function bindAdmin() {
  $('#logout').onclick = () => { Store.logout(); location.hash = '#/'; };
  $$('[data-toggle]').forEach(b => b.onclick = () => { const d = Store.dealer(b.dataset.toggle); Store.setActive(d.id, !d.active); route(); });
  const df = $('#d-form');
  if (df) df.onsubmit = async e => {
    e.preventDefault();
    try {
      const d = await Store.saveDealer({ id: $('#d-id').value || null, name: $('#d-name').value.trim(), province: $('#d-prov').value,
        phone: $('#d-phone').value.trim(), address: $('#d-addr').value.trim(), username: $('#d-user').value.trim() }, $('#d-pass').value);
      const q = $('#p-quota').value;
      Store.setPermission(d.id, { canWarranty: $('#p-on').checked, series: $$('.p-series:checked').map(x => x.value), quota: q === '' ? null : +q });
      toast('Đã lưu đại lý ' + d.id); location.hash = '#/admin?t=dai-ly';
    } catch (err) { toast(err.message, 'err'); }
  };
  const pf = $('#pr-form');
  if (pf) pf.onsubmit = e => {
    e.preventDefault();
    $$('[data-f]', pf).forEach(i => Store.db.prices[i.dataset.f][i.dataset.p] = Math.max(0, +i.value || 0));
    $$('[data-cls]', pf).forEach(i => Store.db.classFactors[i.dataset.cls] = +i.value || 1);
    $$('[data-ser]', pf).forEach(i => Store.db.seriesWarranty[i.dataset.ser] = Math.max(1, +i.value || 1));
    Store.save(); Store.log('admin', 'Cập nhật bảng giá / thời hạn bảo hành'); toast('Đã lưu bảng giá');
  };
  const aw = $('#aw-form');
  if (aw) aw.onsubmit = e => { e.preventDefault(); location.hash = '#/admin?t=bao-hanh&q=' + encodeURIComponent($('#aw-q').value.trim()); };
  $$('[data-revoke]').forEach(b => b.onclick = () => {
    const box = b.parentElement;
    box.innerHTML = `<input placeholder="Lý do hủy" class="reason" maxlength="120"> <button class="btn sm">Xác nhận hủy</button>`;
    $('button', box).onclick = () => { const r = $('.reason', box).value.trim(); if (!r) return toast('Nhập lý do hủy', 'err'); Store.revokeWarranty(b.dataset.revoke, 'admin', r); route(); };
  });
  const rs = $('#reset-db');
  if (rs) rs.onclick = () => { rs.outerHTML = '<button class="btn sm" id="reset-yes">Bấm lần nữa để xóa hết</button>'; $('#reset-yes').onclick = () => Store.reset(); };
}

/* ---------------- Router ---------------- */
const ROUTES = {
  '#/': [viewHome], '#/san-pham': [viewProducts], '#/bang-gia': [viewPriceList], '#/bao-gia': [viewQuote, bindQuote],
  '#/dai-ly': [viewDealers], '#/bao-hanh': [viewWarranty, bindWarranty], '#/dang-nhap': [viewLogin, bindLogin],
  '#/dai-ly-portal': [viewPortal, bindPortal], '#/admin': [viewAdmin, bindAdmin]
};
function route() {
  const [path, qs] = (location.hash || '#/').split('?');
  const r = ROUTES[path] || ROUTES['#/'];
  const html = r[0](new URLSearchParams(qs || ''));
  if (!html) return;
  $('#app').innerHTML = html;
  r[1] && r[1]();
  renderShell();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
Store.init().then(route);
