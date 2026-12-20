// Dữ liệu ban đầu: dòng film, mã film, vị trí, phân khúc xe, bảng giá MẪU, danh sách xe, cài đặt.
// Chạy: npx prisma db seed   (an toàn khi chạy lại: chỉ thêm cái chưa có, không ghi đè dữ liệu đã sửa)
// Tài khoản quản trị đầu tiên tạo ở trang /setup.
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const rawUrl = process.env.DATABASE_URL ?? process.env.POSTGRES_URL_NON_POOLING ?? process.env.POSTGRES_URL ?? "";
const url = new URL(rawUrl);
const isLocal = ["localhost", "127.0.0.1", "::1"].includes(url.hostname);
url.searchParams.delete("sslmode");
url.searchParams.delete("pgbouncer");
const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: url.toString(), ssl: isLocal ? undefined : { rejectUnauthorized: false } }),
});

const SERIES = [
  { code: "ceramic", name: "Ceramic Series", warrantyYears: 10,
    description: "Dòng cao cấp nhất với công nghệ nano-ceramic hai lớp Titanium Nitride (TiN), từng được cấp bằng sáng chế Mỹ. Cách nhiệt tối đa, không nhiễu sóng, không phai màu." },
  { code: "select", name: "Select Series", warrantyYears: 10,
    description: "Ứng dụng kim loại quý (bạc, vàng) ở cấp nano: cho ánh sáng tự nhiên đi qua nhiều nhất trong khi vẫn loại bỏ nhiệt hiệu quả." },
  { code: "klar", name: "Klar Series", warrantyYears: 10,
    description: "Film gần như trong suốt dành cho kính lái, giữ tầm nhìn rõ ban đêm mà vẫn cản tia UV và giảm nhiệt." },
  { code: "fusion", name: "Fusion Series", warrantyYears: 7,
    description: "Kết hợp hiệu năng và thẩm mỹ, cách nhiệt tốt, tăng riêng tư, mức giá dễ tiếp cận." },
];

// glare / privacy theo thông số công bố trên huperoptikusa.com
const FILMS: { code: string; name: string; series: string; vlt: number | null; glare?: number; privacy?: number }[] = [
  { code: "C20", name: "Ceramic 20", series: "ceramic", vlt: 20, glare: 77, privacy: 80 },
  { code: "C30", name: "Ceramic 30", series: "ceramic", vlt: 30, glare: 66, privacy: 70 },
  { code: "C35", name: "Ceramic 35", series: "ceramic", vlt: 35, glare: 61, privacy: 65 },
  { code: "C40", name: "Ceramic 40", series: "ceramic", vlt: 40, glare: 55, privacy: 60 },
  { code: "C45", name: "Ceramic 45", series: "ceramic", vlt: 45 },
  { code: "C60", name: "Ceramic 60", series: "ceramic", vlt: 60 },
  { code: "C70", name: "Ceramic 70", series: "ceramic", vlt: 70 },
  { code: "SD", name: "Select Drei", series: "select", vlt: null, glare: 61, privacy: 65 },
  { code: "SS", name: "Select Sech", series: "select", vlt: null, glare: 32, privacy: 39 },
  { code: "K70", name: "Klar 70", series: "klar", vlt: 70 },
  { code: "K85", name: "Klar 85", series: "klar", vlt: 85 },
  { code: "F10", name: "Fusion 10", series: "fusion", vlt: 10, glare: 88, privacy: 89 },
  { code: "F20", name: "Fusion 20", series: "fusion", vlt: 20, glare: 78, privacy: 80 },
  { code: "F28", name: "Fusion 28", series: "fusion", vlt: 28, glare: 70, privacy: 73 },
];

const POSITIONS = [
  { code: "kinh_lai", name: "Kính lái (kính chắn gió)", shortName: "Kính lái" },
  { code: "suon_truoc", name: "2 kính sườn trước", shortName: "Sườn trước" },
  { code: "suon_sau", name: "Kính sườn sau + tam giác", shortName: "Sườn sau" },
  { code: "kinh_hau", name: "Kính hậu", shortName: "Kính hậu" },
  { code: "noc", name: "Cửa sổ trời / nóc panorama", shortName: "Nóc kính" },
];

const CLASSES = [
  { code: "A", name: "Hatchback / Sedan hạng A–B", factor: 85 },
  { code: "B", name: "Sedan hạng C / Crossover cỡ nhỏ", factor: 100 },
  { code: "C", name: "Sedan hạng D / SUV 5 chỗ", factor: 115 },
  { code: "D", name: "SUV 7 chỗ / MPV / Bán tải", factor: 130 },
  { code: "E", name: "Xe sang cỡ lớn / Limousine", factor: 155 },
];

// GIÁ MẪU đã gồm VAT cho phân khúc chuẩn (B). Thứ tự: kính lái, sườn trước, sườn sau, kính hậu, nóc. 0 = không áp dụng
const CER = [0, 1_600_000, 2_200_000, 1_900_000, 2_600_000];
const PRICES: Record<string, number[]> = {
  C20: CER, C30: CER, C35: CER, C40: CER, C45: CER,
  C60: [0, 1_650_000, 2_250_000, 1_950_000, 2_700_000],
  C70: [3_800_000, 1_700_000, 2_300_000, 2_000_000, 2_800_000],
  SD: [0, 2_000_000, 2_750_000, 2_400_000, 3_300_000],
  SS: [4_500_000, 2_000_000, 2_750_000, 2_400_000, 3_300_000],
  K70: [4_200_000, 1_900_000, 0, 0, 0],
  K85: [4_600_000, 2_100_000, 0, 0, 0],
  F10: [0, 1_100_000, 1_500_000, 1_300_000, 1_800_000],
  F20: [0, 1_100_000, 1_500_000, 1_300_000, 1_800_000],
  F28: [0, 1_100_000, 1_500_000, 1_300_000, 1_800_000],
};

// [tên, phân khúc, năm từ, có cửa sổ trời]
const CARS: Record<string, [string, string, number, boolean?][]> = {
  Toyota: [["Vios", "A", 2014], ["Yaris Cross", "B", 2023, true], ["Corolla Altis", "B", 2014], ["Corolla Cross", "B", 2020, true], ["Camry", "C", 2012, true], ["Fortuner", "D", 2017], ["Innova Cross", "D", 2023, true], ["Land Cruiser", "E", 2016, true]],
  Honda: [["City", "A", 2014], ["Civic", "B", 2016, true], ["HR-V", "B", 2018, true], ["CR-V", "C", 2013, true]],
  Hyundai: [["Grand i10", "A", 2014], ["Accent", "A", 2018], ["Creta", "B", 2022, true], ["Tucson", "C", 2015, true], ["Santa Fe", "D", 2013, true], ["Palisade", "D", 2023, true]],
  Kia: [["Morning", "A", 2012], ["K3", "B", 2016, true], ["Seltos", "B", 2020, true], ["Sportage", "C", 2022, true], ["Sorento", "D", 2014, true], ["Carnival", "D", 2021, true]],
  Mazda: [["Mazda2", "A", 2015], ["Mazda3", "B", 2015, true], ["CX-5", "C", 2013, true], ["CX-8", "D", 2019, true]],
  Ford: [["Territory", "C", 2022, true], ["Ranger", "D", 2012], ["Everest", "D", 2015, true], ["Explorer", "E", 2017, true]],
  Mitsubishi: [["Attrage", "A", 2014], ["Xforce", "B", 2024], ["Outlander", "C", 2016], ["Xpander", "D", 2018], ["Pajero Sport", "D", 2017]],
  VinFast: [["VF 3", "A", 2024], ["VF 5", "A", 2023], ["VF 6", "B", 2024, true], ["VF 7", "C", 2024, true], ["VF 8", "C", 2022, true], ["VF 9", "E", 2023, true]],
  "Mercedes-Benz": [["C-Class", "C", 2015, true], ["GLC", "C", 2016, true], ["E-Class", "E", 2016, true], ["GLE / GLS", "E", 2016, true], ["S-Class / Maybach", "E", 2014, true]],
  BMW: [["3 Series", "C", 2015, true], ["X3", "C", 2018, true], ["5 Series", "E", 2017, true], ["X5 / X7", "E", 2019, true]],
  Lexus: [["ES", "C", 2013, true], ["NX", "C", 2015, true], ["RX", "E", 2016, true], ["LX", "E", 2016, true]],
  Porsche: [["Macan", "C", 2014, true], ["Cayenne", "E", 2011, true], ["Panamera", "E", 2010, true]],
};

const SETTINGS: Record<string, string> = {
  vatRate: "10",
  companyName: "[Tên công ty nhà phân phối]",
  companyAddress: "[Địa chỉ trụ sở]",
  hotline: "[Số hotline]",
  email: "",
  quoteValidDays: "30",
};

async function main() {
  for (const [i, s] of SERIES.entries()) {
    await db.filmSeries.upsert({ where: { code: s.code }, update: {}, create: { ...s, sortOrder: i } });
  }
  const series = Object.fromEntries((await db.filmSeries.findMany()).map((s) => [s.code, s.id]));
  for (const [i, f] of FILMS.entries()) {
    await db.film.upsert({
      where: { code: f.code }, update: {},
      create: { code: f.code, name: f.name, seriesId: series[f.series], vlt: f.vlt, glare: f.glare, privacy: f.privacy, sortOrder: i },
    });
  }
  for (const [i, p] of POSITIONS.entries()) {
    await db.position.upsert({ where: { code: p.code }, update: {}, create: { ...p, sortOrder: i } });
  }
  for (const [i, c] of CLASSES.entries()) {
    await db.vehicleClass.upsert({ where: { code: c.code }, update: {}, create: { ...c, sortOrder: i } });
  }
  const films = await db.film.findMany();
  const positions = await db.position.findMany({ orderBy: { sortOrder: "asc" } });
  for (const f of films) {
    const row = PRICES[f.code];
    for (const [i, p] of positions.entries()) {
      await db.filmPrice.upsert({
        where: { filmId_positionId: { filmId: f.id, positionId: p.id } }, update: {},
        create: { filmId: f.id, positionId: p.id, price: row?.[i] ?? 0 },
      });
    }
  }
  const classes = Object.fromEntries((await db.vehicleClass.findMany()).map((c) => [c.code, c.id]));
  for (const [bi, [brand, models]] of Object.entries(CARS).entries()) {
    const b = await db.carBrand.upsert({ where: { name: brand }, update: {}, create: { name: brand, sortOrder: bi } });
    for (const [name, cls, from, roof] of models) {
      await db.carModel.upsert({
        where: { brandId_name: { brandId: b.id, name } }, update: {},
        create: { brandId: b.id, name, classId: classes[cls], yearFrom: from, hasSunroof: !!roof },
      });
    }
  }
  for (const [key, value] of Object.entries(SETTINGS)) {
    await db.appSetting.upsert({ where: { key }, update: {}, create: { key, value } });
  }
  console.log("Seed xong.");
}

main().finally(() => db.$disconnect());
