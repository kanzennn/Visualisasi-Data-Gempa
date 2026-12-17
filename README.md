# Dashboard Gempa Bumi Indonesia 2021–2025

> Visualisasi gempa bermagnitudo 5,0 ke atas di Indonesia (2021–2025) berdasarkan data USGS Earthquake Catalog.

🌐 Demo: https://visualisasi-data-gempa.vercel.app/

## Isi Dashboard

- Chart 1: Jumlah gempa per bulan (line) — tren kejadian dari waktu ke waktu
- Chart 2: Jumlah gempa per wilayah (bar) — perbandingan antarwilayah kepulauan
- Chart 3: Proporsi kelas magnitudo (doughnut) — sebaran kelas 5,0–5,4, 5,5–5,9, dan 6,0 ke atas
- Chart 4: Kedalaman dan magnitudo (scatter) — hubungan dua variabel numerik
- Tambahan: kartu ringkasan dan tabel 10 gempa terkuat
- Fitur interaktif: tooltip saat hover, filter tahun/wilayah/magnitudo, klik legenda pada doughnut
- Animasi: entrance Chart.js, count-up angka KPI, CSS fade-in

## Sumber Data

- Nama dataset: USGS Earthquake Catalog (FDSN Event Web Service)
- URL sumber: https://earthquake.usgs.gov/fdsnws/event/1/
- Jumlah baris: 813 gempa
- Variabel: waktu (UTC), lintang, bujur, kedalaman (km), magnitudo, wilayah, lokasi

### Pengolahan data (`ambil_data.py`)

1. Mengambil gempa M ≥ 5,0 dalam kotak koordinat 11,5° LS – 6,5° LU dan 94,5° – 141,5° BT, 1 Januari 2021 – 31 Desember 2025.
2. Menyisakan gempa yang berlabel Indonesia atau berada di Laut Banda, Maluku, Flores, Sawu, dan Arafura (813 gempa).
3. Menentukan wilayah dari koordinat episentrum. Pembagian ini perkiraan, bukan batas administrasi.

## Cara Jalankan di Lokal

Butuh Node.js 20.9 atau lebih baru.

```bash
npm install
npm run dev
# Buka http://localhost:3000
```

Untuk mengambil ulang data:

```bash
python ambil_data.py
```

## Struktur

| File | Isi |
|---|---|
| `app/` | Halaman, layout, dan style global |
| `components/dashboard.tsx` | Filter, kartu ringkasan, chart, dan tabel |
| `components/grafik.tsx` | Kanvas Chart.js |
| `components/ui/` | Komponen shadcn/ui |
| `lib/gempa.ts` | Filter dan pengolahan data |
| `lib/chart.ts` | Konfigurasi tiap chart |
| `data/gempa.json` | Data gempa |

## Teknologi

- Next.js + React + TypeScript
- shadcn/ui + Tailwind CSS (tampilan)
- Chart.js 4 dari CDN (visualisasi)
- Python (pengambilan data)
- Vercel (deployment)

## Anggota

- Nama 1 (NIM)
- Nama 2 (NIM)
- Nama 3 (NIM)
- Nama 4 (NIM)
