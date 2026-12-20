/* =========================================================
   LỚP DỮ LIỆU (bản demo lưu trong localStorage của trình duyệt)
   Khi đưa lên chạy thật: thay các hàm trong Store bằng lời gọi API
   tới máy chủ (Node/PHP/Firebase...). Giao diện (app.js) không cần đổi.
   ========================================================= */

const DB_KEY = 'hovn_db_v1';

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

const Store = {
  db: null,

  async init() {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) { this.db = JSON.parse(raw); return; }
    const dealers = [];
    for (const d of SEED_DEALERS) {
      const { password, ...rest } = d;
      dealers.push({ ...rest, passHash: await sha256(password), createdAt: new Date().toISOString() });
    }
    this.db = {
      admin: { username: SEED_ADMIN.username, passHash: await sha256(SEED_ADMIN.password) },
      dealers,
      prices: JSON.parse(JSON.stringify(BASE_PRICES)),
      classFactors: Object.fromEntries(VEHICLE_CLASSES.map(c => [c.id, c.factor])),
      seriesWarranty: Object.fromEntries(SERIES.map(s => [s.id, s.warrantyYears])),
      warranties: [],
      quotes: [],
      log: []
    };
    this.save();
  },

  save() { localStorage.setItem(DB_KEY, JSON.stringify(this.db)); },
  reset() { localStorage.removeItem(DB_KEY); location.reload(); },
  log(actor, action) {
    this.db.log.unshift({ at: new Date().toISOString(), actor, action });
    this.db.log = this.db.log.slice(0, 300);
    this.save();
  },

  /* ---------- Phiên đăng nhập ---------- */
  session() { try { return JSON.parse(sessionStorage.getItem('hovn_session')) || null; } catch { return null; } },
  async login(username, password) {
    const h = await sha256(password);
    if (username === this.db.admin.username && h === this.db.admin.passHash) {
      const s = { role: 'admin', username };
      sessionStorage.setItem('hovn_session', JSON.stringify(s)); return s;
    }
    const d = this.db.dealers.find(x => x.username === username);
    if (d && d.passHash === h) {
      if (!d.active) throw new Error('Tài khoản đại lý đang bị khóa. Liên hệ nhà phân phối.');
      const s = { role: 'dealer', username, dealerId: d.id };
      sessionStorage.setItem('hovn_session', JSON.stringify(s)); return s;
    }
    throw new Error('Sai tên đăng nhập hoặc mật khẩu.');
  },
  logout() { sessionStorage.removeItem('hovn_session'); },

  /* ---------- Giá ---------- */
  unitPrice(filmId, posId, clsId) {
    const base = (this.db.prices[filmId] || {})[posId] || 0;
    if (!base) return 0;
    const f = this.db.classFactors[clsId] ?? 1;
    return Math.round(base * f / 50000) * 50000;
  },

  /* ---------- Đại lý ---------- */
  dealer(id) { return this.db.dealers.find(d => d.id === id); },
  activeDealers() { return this.db.dealers.filter(d => d.active); },
  async saveDealer(data, password) {
    let d = data.id && this.dealer(data.id);
    if (this.db.dealers.some(x => x.username === data.username && x.id !== data.id) || data.username === this.db.admin.username)
      throw new Error('Tên đăng nhập đã tồn tại.');
    if (!d) {
      const n = this.db.dealers.reduce((m, x) => Math.max(m, +x.id.slice(2) || 0), 0) + 1;
      d = { id: 'DL' + String(n).padStart(3, '0'), createdAt: new Date().toISOString(),
            perm: { canWarranty: false, series: [], quota: null }, active: true };
      if (!password) throw new Error('Cần đặt mật khẩu cho đại lý mới.');
      this.db.dealers.push(d);
    }
    Object.assign(d, { name: data.name, province: data.province, address: data.address, phone: data.phone, username: data.username });
    if (password) d.passHash = await sha256(password);
    this.save();
    return d;
  },
  setPermission(dealerId, perm) {
    const d = this.dealer(dealerId);
    d.perm = perm; this.save();
    this.log('admin', `Cập nhật quyền bảo hành ${d.id}: ${perm.canWarranty ? 'BẬT' : 'TẮT'} [${perm.series.join(', ')}] hạn mức ${perm.quota ?? 'không giới hạn'}`);
  },
  setActive(dealerId, active) {
    const d = this.dealer(dealerId); d.active = active; this.save();
    this.log('admin', `${active ? 'Mở khóa' : 'Khóa'} đại lý ${d.id}`);
  },
  usedQuota(dealerId) { return this.db.warranties.filter(w => w.dealerId === dealerId && w.status !== 'revoked').length; },

  /* ---------- Bảo hành ---------- */
  newWarrantyCode() {
    const y = new Date().getFullYear().toString().slice(2);
    let code;
    do { code = 'HO' + y + '-' + Math.random().toString(36).slice(2, 8).toUpperCase(); }
    while (this.db.warranties.some(w => w.code === code));
    return code;
  },
  activateWarranty(dealerId, data) {
    const d = this.dealer(dealerId);
    if (!d || !d.active) throw new Error('Đại lý không hợp lệ hoặc đã bị khóa.');
    if (!d.perm.canWarranty) throw new Error('Đại lý chưa được cấp quyền kích hoạt bảo hành.');
    if (d.perm.quota != null && this.usedQuota(dealerId) >= d.perm.quota) throw new Error('Đã hết hạn mức kích hoạt bảo hành. Liên hệ nhà phân phối để nâng hạn mức.');
    for (const it of data.items) {
      const film = FILMS.find(f => f.id === it.filmId);
      if (!d.perm.series.includes(film.series)) throw new Error(`Đại lý chưa được cấp quyền bảo hành dòng ${seriesName(film.series)} (${film.name}).`);
    }
    if (this.db.warranties.some(w => w.status !== 'revoked' && data.vin && w.vin === data.vin && w.items.some(a => data.items.some(b => a.pos === b.pos))))
      throw new Error('Số khung (VIN) này đã có bảo hành còn hiệu lực cho cùng vị trí.');
    const install = new Date(data.installDate);
    const items = data.items.map(it => {
      const film = FILMS.find(f => f.id === it.filmId);
      const yrs = this.db.seriesWarranty[film.series];
      const exp = new Date(install); exp.setFullYear(exp.getFullYear() + yrs);
      return { pos: it.pos, filmId: it.filmId, years: yrs, expiry: exp.toISOString().slice(0, 10) };
    });
    const w = { code: this.newWarrantyCode(), dealerId, ...data, items,
                plate: normPlate(data.plate), status: 'active', createdAt: new Date().toISOString() };
    this.db.warranties.unshift(w);
    this.log(d.id, `Kích hoạt bảo hành ${w.code} – ${w.plate}`);
    this.save();
    return w;
  },
  findWarranties(q) {
    q = (q || '').trim(); if (!q) return [];
    const qp = normPlate(q), qd = q.replace(/\D/g, ''), qu = q.toUpperCase();
    return this.db.warranties.filter(w =>
      w.code === qu || (qp && w.plate === qp) || (qd.length >= 9 && w.phone.replace(/\D/g, '') === qd) || (w.vin && w.vin.toUpperCase() === qu));
  },
  revokeWarranty(code, actor, reason) {
    const w = this.db.warranties.find(x => x.code === code);
    w.status = 'revoked'; w.revokeReason = reason; this.save();
    this.log(actor, `Hủy bảo hành ${code}: ${reason}`);
  },

  /* ---------- Báo giá ---------- */
  saveQuote(q) {
    q.id = 'BG' + Date.now().toString(36).toUpperCase();
    q.createdAt = new Date().toISOString(); q.status = 'new';
    this.db.quotes.unshift(q); this.save();
    return q;
  }
};

function normPlate(p) { return (p || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
function seriesName(id) { return (SERIES.find(s => s.id === id) || {}).name || id; }
