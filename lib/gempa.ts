// Data gempa dan fungsi pengolahannya
import data from "@/data/gempa.json";

export type Gempa = {
  waktu: string;
  lat: number;
  lon: number;
  kedalaman: number;
  mag: number;
  wilayah: string;
  tempat: string;
};

export type Filter = { tahun: string; wilayah: string; magMin: string };

export const SEMUA = "semua";
export const DATA_GEMPA: Gempa[] = data;
export const WILAYAH = ["Sumatra", "Jawa", "Bali & Nusa Tenggara", "Kalimantan", "Sulawesi", "Maluku", "Papua"];
export const TAHUN = [...new Set(DATA_GEMPA.map((g) => g.waktu.slice(0, 4)))];

const BULAN = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

export const KELAS = [
  { nama: "5,0 – 5,4", cocok: (m: number) => m < 5.5 },
  { nama: "5,5 – 5,9", cocok: (m: number) => m >= 5.5 && m < 6 },
  { nama: "6,0 ke atas", cocok: (m: number) => m >= 6 },
];

export const angka = (n: number, desimal = 0) =>
  n.toLocaleString("id-ID", { minimumFractionDigits: desimal, maximumFractionDigits: desimal });

export function saring(filter: Filter, pakaiWilayah = true) {
  return DATA_GEMPA.filter(
    (g) =>
      (filter.tahun === SEMUA || g.waktu.startsWith(filter.tahun)) &&
      (!pakaiWilayah || filter.wilayah === SEMUA || g.wilayah === filter.wilayah) &&
      g.mag >= Number(filter.magMin),
  );
}

export function ringkasan(data: Gempa[]) {
  if (data.length === 0) return null;
  const perWilayah = WILAYAH.map((w) => data.filter((g) => g.wilayah === w).length);
  return {
    jumlah: data.length,
    magTerbesar: Math.max(...data.map((g) => g.mag)),
    rataKedalaman: data.reduce((total, g) => total + g.kedalaman, 0) / data.length,
    wilayahTersering: WILAYAH[perWilayah.indexOf(Math.max(...perWilayah))],
  };
}

export function perBulan(data: Gempa[], tahunDipilih: string) {
  const tahun = tahunDipilih === SEMUA ? TAHUN : [tahunDipilih];
  const kunci = tahun.flatMap((t) => BULAN.map((_, i) => `${t}-${String(i + 1).padStart(2, "0")}`));
  return {
    labels: kunci.map((k) => `${BULAN[Number(k.slice(5)) - 1]} ${k.slice(0, 4)}`),
    nilai: kunci.map((k) => data.filter((g) => g.waktu.startsWith(k)).length),
  };
}

export function perWilayah(data: Gempa[]) {
  return WILAYAH.map((nama) => ({ nama, jumlah: data.filter((g) => g.wilayah === nama).length })).sort(
    (a, b) => b.jumlah - a.jumlah,
  );
}

export function terkuat(data: Gempa[], banyak = 10) {
  return [...data].sort((a, b) => b.mag - a.mag || b.waktu.localeCompare(a.waktu)).slice(0, banyak);
}
