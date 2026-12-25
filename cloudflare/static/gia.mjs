// Giá phim, mã phim và danh sách xe, dùng chung cho bảng xây dựng báo giá (bao-gia.js) và ô hỏi tư vấn (build.mjs).
// Sửa giá ở đây thì sửa cả bảng giá trong bài 854 của data/noi-dung.json; build.mjs báo lỗi nếu hai nơi lệch nhau.
// Giá 1 tấm, đã gồm phim, công lắp đặt và VAT: [kính lái, sườn trước, sườn sau, kính hậu, kính nóc đơn]
export const GIA = {
  DREI: [8900000, 3000000, 3000000, 5000000, 2500000],
  C70: [6000000, 2500000, 2500000, 3500000, 2000000],
  C40: [5500000, 1800000, 1800000, 3000000, 1500000],
  C30: [5500000, 1800000, 1800000, 3000000, 1500000],
  C20: [null, 2000000, 2000000, 3000000, 2000000],
  C15: [null, 2000000, 2000000, 3000000, 2000000],
  C05: [null, 2500000, 2500000, 4000000, 2500000],
};
// Black Ceramic (BC), dòng Phim Ceramic truyền thống, giá theo autospavietnam.com. Để riêng vì bài 854 không có dòng này.
// Chỉ dùng trong bảng xây dựng báo giá, không ghi BC là phim Hüper Optik.
export const GIA_BC = {
  BC50: [5000000, 1200000, 1200000, 2000000, 1200000],
  BC25: [null, 1200000, 1200000, 2000000, 1200000],
  BC15: [null, 1200000, 1200000, 2000000, 1200000],
  BC05: [null, 1200000, 1200000, 2000000, 1200000],
};
const TAT_CA = [...Object.keys(GIA), ...Object.keys(GIA_BC)];
// Mã phim chọn được ở từng vị trí, cùng thứ tự cột với GIA
export const VI_TRI = [
  ["lai", "Kính lái", ["DREI", "C40", "C30", "BC50"]],
  ["st", "Sườn trước", ["C20", "C15", "DREI", "BC25", "BC15"]],
  ["ss", "Sườn sau", TAT_CA],
  ["hau", "Kính hậu", TAT_CA],
  ["noc", "Kính nóc", TAT_CA],
];
export const NOC = [["none", "Không có kính nóc", 0], ["single", "Kính nóc đơn", 1], ["pano", "Kính nóc panorama", 2], ["three", "3 kính nóc", 3], ["full", "Full kính nóc", 3]];
const BON = "4 kính sườn gồm 2 kính cửa trước và 2 kính cửa sau.";
const SAU = "6 kính sườn gồm 2 kính cửa trước, 2 kính cửa sau và 2 kính hông ở hàng ghế thứ 3. Kính hông trên nhóm xe này lớn nên mỗi bên tính 1 tấm.";
// Kiểu thân xe: mã, tên, số tấm sườn sau, lưu ý
export const THAN = [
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
export const XE = {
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
 "Mercedes-Benz": "C-Class:med|E-Class:med|S-Class:sx|Maybach S-Class:sx|EQS:sx|GLA:med|GLB:sm|GLC:sm|GLC Coupe:sm|GLE:sl|GLS:sx|Maybach GLS:slx|G-Class:sx|A-Class:med|V-Class:mpv|AMG GT:sc",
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
// Kiểu thân xe của một dòng xe trong XE
export const kieuThan = ([ten, nhom]) => (SEDAN.includes(ten) && nhom !== "sc" ? "sedan" : NHOM[nhom]);
