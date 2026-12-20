/* =========================================================
   DỮ LIỆU MẪU – Huper Optik Việt Nam
   Tất cả giá, thời hạn bảo hành, đại lý dưới đây là SỐ LIỆU MẪU.
   Quản trị viên chỉnh lại trong trang Quản trị (#/admin).
   ========================================================= */

const VAT_RATE = 0.10; // 10% – đổi nếu cần

/* Vị trí dán film trên xe */
const POSITIONS = [
  { id: 'kinh_lai',   name: 'Kính lái (kính chắn gió)',      short: 'Kính lái' },
  { id: 'suon_truoc', name: '2 kính sườn trước',             short: 'Sườn trước' },
  { id: 'suon_sau',   name: 'Kính sườn sau + tam giác',      short: 'Sườn sau' },
  { id: 'kinh_hau',   name: 'Kính hậu',                      short: 'Kính hậu' },
  { id: 'noc',        name: 'Cửa sổ trời / nóc panorama',    short: 'Nóc kính' }
];

/* Phân khúc xe – hệ số nhân giá so với khúc B */
const VEHICLE_CLASSES = [
  { id: 'A', name: 'Hatchback / Sedan hạng A–B',       factor: 0.85 },
  { id: 'B', name: 'Sedan hạng C / Crossover cỡ nhỏ',  factor: 1.00 },
  { id: 'C', name: 'Sedan hạng D / SUV 5 chỗ',          factor: 1.15 },
  { id: 'D', name: 'SUV 7 chỗ / MPV / Bán tải',         factor: 1.30 },
  { id: 'E', name: 'Xe sang cỡ lớn / Limousine',        factor: 1.55 }
];

/* Dòng film – nội dung lấy theo dòng sản phẩm Hüper Optik (huperoptikusa.com) */
const SERIES = [
  { id: 'ceramic', name: 'Ceramic Series', warrantyYears: 10,
    desc: 'Dòng cao cấp nhất với công nghệ nano-ceramic hai lớp Titanium Nitride (TiN), từng được cấp bằng sáng chế Mỹ. Cách nhiệt tối đa, không nhiễu sóng, không phai màu.' },
  { id: 'select', name: 'Select Series', warrantyYears: 10,
    desc: 'Ứng dụng kim loại quý (bạc, vàng) ở cấp nano: cho ánh sáng tự nhiên đi qua nhiều nhất trong khi vẫn loại bỏ nhiệt hiệu quả.' },
  { id: 'klar', name: 'Klar Series', warrantyYears: 10,
    desc: 'Film gần như trong suốt dành cho kính lái, giữ tầm nhìn rõ ban đêm mà vẫn cản tia UV và giảm nhiệt.' },
  { id: 'fusion', name: 'Fusion Series', warrantyYears: 7,
    desc: 'Kết hợp hiệu năng và thẩm mỹ, cách nhiệt tốt, tăng riêng tư, mức giá dễ tiếp cận.' }
];

/* Mã film. vlt = độ truyền sáng tham khảo (%), null = xem catalogue.
   glare / privacy theo thông số công bố trên huperoptikusa.com */
const FILMS = [
  { id: 'C20', name: 'Ceramic 20', series: 'ceramic', vlt: 20, uv: 99, glare: 77, privacy: 80 },
  { id: 'C30', name: 'Ceramic 30', series: 'ceramic', vlt: 30, uv: 99, glare: 66, privacy: 70 },
  { id: 'C35', name: 'Ceramic 35', series: 'ceramic', vlt: 35, uv: 99, glare: 61, privacy: 65 },
  { id: 'C40', name: 'Ceramic 40', series: 'ceramic', vlt: 40, uv: 99, glare: 55, privacy: 60 },
  { id: 'C45', name: 'Ceramic 45', series: 'ceramic', vlt: 45, uv: 99, glare: null, privacy: null },
  { id: 'C60', name: 'Ceramic 60', series: 'ceramic', vlt: 60, uv: 99, glare: null, privacy: null },
  { id: 'C70', name: 'Ceramic 70', series: 'ceramic', vlt: 70, uv: 99, glare: null, privacy: null },
  { id: 'SD',  name: 'Select Drei', series: 'select', vlt: null, uv: 99, glare: 61, privacy: 65 },
  { id: 'SS',  name: 'Select Sech', series: 'select', vlt: null, uv: 99, glare: 32, privacy: 39 },
  { id: 'K70', name: 'Klar 70',    series: 'klar',   vlt: 70, uv: 99, glare: null, privacy: null },
  { id: 'K85', name: 'Klar 85',    series: 'klar',   vlt: 85, uv: 99, glare: null, privacy: null },
  { id: 'F10', name: 'Fusion 10',  series: 'fusion', vlt: 10, uv: 99, glare: 88, privacy: 89 },
  { id: 'F20', name: 'Fusion 20',  series: 'fusion', vlt: 20, uv: 99, glare: 78, privacy: 80 },
  { id: 'F28', name: 'Fusion 28',  series: 'fusion', vlt: 28, uv: 99, glare: 70, privacy: 73 }
];

/* Đơn giá MẪU đã gồm VAT (VNĐ) cho xe khúc B, theo vị trí.
   Giá khúc khác = giá khúc B × hệ số khúc (làm tròn 50.000đ). */
const BASE_PRICES = {
  C20: { kinh_lai: 0,       suon_truoc: 1600000, suon_sau: 2200000, kinh_hau: 1900000, noc: 2600000 },
  C30: { kinh_lai: 0,       suon_truoc: 1600000, suon_sau: 2200000, kinh_hau: 1900000, noc: 2600000 },
  C35: { kinh_lai: 0,       suon_truoc: 1600000, suon_sau: 2200000, kinh_hau: 1900000, noc: 2600000 },
  C40: { kinh_lai: 0,       suon_truoc: 1600000, suon_sau: 2200000, kinh_hau: 1900000, noc: 2600000 },
  C45: { kinh_lai: 0,       suon_truoc: 1600000, suon_sau: 2200000, kinh_hau: 1900000, noc: 2600000 },
  C60: { kinh_lai: 0,       suon_truoc: 1650000, suon_sau: 2250000, kinh_hau: 1950000, noc: 2700000 },
  C70: { kinh_lai: 3800000, suon_truoc: 1700000, suon_sau: 2300000, kinh_hau: 2000000, noc: 2800000 },
  SD:  { kinh_lai: 0,       suon_truoc: 2000000, suon_sau: 2750000, kinh_hau: 2400000, noc: 3300000 },
  SS:  { kinh_lai: 4500000, suon_truoc: 2000000, suon_sau: 2750000, kinh_hau: 2400000, noc: 3300000 },
  K70: { kinh_lai: 4200000, suon_truoc: 1900000, suon_sau: 0,       kinh_hau: 0,       noc: 0 },
  K85: { kinh_lai: 4600000, suon_truoc: 2100000, suon_sau: 0,       kinh_hau: 0,       noc: 0 },
  F10: { kinh_lai: 0,       suon_truoc: 1100000, suon_sau: 1500000, kinh_hau: 1300000, noc: 1800000 },
  F20: { kinh_lai: 0,       suon_truoc: 1100000, suon_sau: 1500000, kinh_hau: 1300000, noc: 1800000 },
  F28: { kinh_lai: 0,       suon_truoc: 1100000, suon_sau: 1500000, kinh_hau: 1300000, noc: 1800000 }
};
/* 0 = không áp dụng cho vị trí đó */

/* Cơ sở dữ liệu xe: hãng → dòng xe → đời xe, phân khúc, có cửa sổ trời hay không */
const VEHICLES = {
  'Toyota': [
    { model: 'Vios', years: [2014, 2026], cls: 'A' },
    { model: 'Yaris Cross', years: [2023, 2026], cls: 'B', roof: true },
    { model: 'Corolla Altis', years: [2014, 2026], cls: 'B' },
    { model: 'Corolla Cross', years: [2020, 2026], cls: 'B', roof: true },
    { model: 'Camry', years: [2012, 2026], cls: 'C', roof: true },
    { model: 'Fortuner', years: [2017, 2026], cls: 'D' },
    { model: 'Innova Cross', years: [2023, 2026], cls: 'D', roof: true },
    { model: 'Land Cruiser', years: [2016, 2026], cls: 'E', roof: true }
  ],
  'Honda': [
    { model: 'City', years: [2014, 2026], cls: 'A' },
    { model: 'Civic', years: [2016, 2026], cls: 'B', roof: true },
    { model: 'HR-V', years: [2018, 2026], cls: 'B', roof: true },
    { model: 'CR-V', years: [2013, 2026], cls: 'C', roof: true }
  ],
  'Hyundai': [
    { model: 'Grand i10', years: [2014, 2026], cls: 'A' },
    { model: 'Accent', years: [2018, 2026], cls: 'A' },
    { model: 'Creta', years: [2022, 2026], cls: 'B', roof: true },
    { model: 'Tucson', years: [2015, 2026], cls: 'C', roof: true },
    { model: 'Santa Fe', years: [2013, 2026], cls: 'D', roof: true },
    { model: 'Palisade', years: [2023, 2026], cls: 'D', roof: true }
  ],
  'Kia': [
    { model: 'Morning', years: [2012, 2026], cls: 'A' },
    { model: 'K3', years: [2016, 2026], cls: 'B', roof: true },
    { model: 'Seltos', years: [2020, 2026], cls: 'B', roof: true },
    { model: 'Sportage', years: [2022, 2026], cls: 'C', roof: true },
    { model: 'Sorento', years: [2014, 2026], cls: 'D', roof: true },
    { model: 'Carnival', years: [2021, 2026], cls: 'D', roof: true }
  ],
  'Mazda': [
    { model: 'Mazda2', years: [2015, 2026], cls: 'A' },
    { model: 'Mazda3', years: [2015, 2026], cls: 'B', roof: true },
    { model: 'CX-5', years: [2013, 2026], cls: 'C', roof: true },
    { model: 'CX-8', years: [2019, 2026], cls: 'D', roof: true }
  ],
  'Ford': [
    { model: 'Territory', years: [2022, 2026], cls: 'C', roof: true },
    { model: 'Ranger', years: [2012, 2026], cls: 'D' },
    { model: 'Everest', years: [2015, 2026], cls: 'D', roof: true },
    { model: 'Explorer', years: [2017, 2026], cls: 'E', roof: true }
  ],
  'Mitsubishi': [
    { model: 'Attrage', years: [2014, 2026], cls: 'A' },
    { model: 'Xforce', years: [2024, 2026], cls: 'B' },
    { model: 'Xpander', years: [2018, 2026], cls: 'D' },
    { model: 'Outlander', years: [2016, 2026], cls: 'C' },
    { model: 'Pajero Sport', years: [2017, 2026], cls: 'D' }
  ],
  'VinFast': [
    { model: 'VF 3', years: [2024, 2026], cls: 'A' },
    { model: 'VF 5', years: [2023, 2026], cls: 'A' },
    { model: 'VF 6', years: [2024, 2026], cls: 'B', roof: true },
    { model: 'VF 7', years: [2024, 2026], cls: 'C', roof: true },
    { model: 'VF 8', years: [2022, 2026], cls: 'C', roof: true },
    { model: 'VF 9', years: [2023, 2026], cls: 'E', roof: true }
  ],
  'Mercedes-Benz': [
    { model: 'C-Class', years: [2015, 2026], cls: 'C', roof: true },
    { model: 'E-Class', years: [2016, 2026], cls: 'E', roof: true },
    { model: 'GLC', years: [2016, 2026], cls: 'C', roof: true },
    { model: 'GLE / GLS', years: [2016, 2026], cls: 'E', roof: true },
    { model: 'S-Class / Maybach', years: [2014, 2026], cls: 'E', roof: true }
  ],
  'BMW': [
    { model: '3 Series', years: [2015, 2026], cls: 'C', roof: true },
    { model: '5 Series', years: [2017, 2026], cls: 'E', roof: true },
    { model: 'X3', years: [2018, 2026], cls: 'C', roof: true },
    { model: 'X5 / X7', years: [2019, 2026], cls: 'E', roof: true }
  ],
  'Lexus': [
    { model: 'ES', years: [2013, 2026], cls: 'C', roof: true },
    { model: 'NX', years: [2015, 2026], cls: 'C', roof: true },
    { model: 'RX', years: [2016, 2026], cls: 'E', roof: true },
    { model: 'LX', years: [2016, 2026], cls: 'E', roof: true }
  ],
  'Porsche': [
    { model: 'Macan', years: [2014, 2026], cls: 'C', roof: true },
    { model: 'Cayenne', years: [2011, 2026], cls: 'E', roof: true },
    { model: 'Panamera', years: [2010, 2026], cls: 'E', roof: true }
  ]
};

const PROVINCES = ['Hà Nội', 'TP. Hồ Chí Minh', 'Đà Nẵng', 'Hải Phòng', 'Cần Thơ', 'Bình Dương', 'Đồng Nai', 'Khánh Hòa', 'Quảng Ninh', 'Nghệ An', 'Thừa Thiên Huế', 'Lâm Đồng', 'Bà Rịa – Vũng Tàu', 'Thanh Hóa', 'Bắc Ninh'];

/* Đại lý mẫu + tài khoản mẫu (mật khẩu demo, đổi ngay khi dùng thật) */
const SEED_DEALERS = [
  { id: 'DL001', name: 'Huper Optik Showroom Hà Nội', province: 'Hà Nội', address: 'Số 1 Phạm Văn Đồng, Cầu Giấy', phone: '0900 000 001',
    username: 'hanoi', password: 'dealer123', active: true,
    perm: { canWarranty: true, series: ['ceramic', 'select', 'klar', 'fusion'], quota: null } },
  { id: 'DL002', name: 'Huper Optik Sài Gòn', province: 'TP. Hồ Chí Minh', address: '100 Nguyễn Văn Linh, Quận 7', phone: '0900 000 002',
    username: 'saigon', password: 'dealer123', active: true,
    perm: { canWarranty: true, series: ['ceramic', 'klar', 'fusion'], quota: 200 } },
  { id: 'DL003', name: 'Đại lý Đà Nẵng', province: 'Đà Nẵng', address: '25 Nguyễn Hữu Thọ, Hải Châu', phone: '0900 000 003',
    username: 'danang', password: 'dealer123', active: true,
    perm: { canWarranty: false, series: [], quota: null } }
];
const SEED_ADMIN = { username: 'admin', password: 'admin123' };
