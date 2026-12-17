// Konfigurasi keempat chart (Chart.js)
import type { ChartConfiguration } from "chart.js";
import { KELAS, SEMUA, angka, perBulan, perWilayah, saring, type Filter, type Gempa } from "@/lib/gempa";

export const TEMA = {
  terang: {
    teks: "#666666", garis: "#e7e7e7", kartu: "#ffffff", utama: "#257de0", redup: "#c2c2c2",
    kelas: ["#84b9f3", "#257de0", "#0f4a96"],
  },
  gelap: {
    teks: "#9c9c9c", garis: "#303030", kartu: "#171717", utama: "#338ced", redup: "#474747",
    kelas: ["#1b64be", "#338ced", "#9dc8f7"],
  },
};

export type Tema = (typeof TEMA)["terang"];

const sumbuAngka = { beginAtZero: true, ticks: { precision: 0 } };

export function chartBulan(data: Gempa[], filter: Filter, tema: Tema): ChartConfiguration<"line"> {
  const { labels, nilai } = perBulan(data, filter.tahun);
  return {
    type: "line",
    data: {
      labels,
      datasets: [{
        label: "Jumlah gempa", data: nilai, borderColor: tema.utama, backgroundColor: tema.utama,
        borderWidth: 2, pointRadius: 2, pointHoverRadius: 6,
      }],
    },
    options: {
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: { legend: { display: false } },
      scales: { x: { grid: { display: false }, ticks: { maxTicksLimit: 12, maxRotation: 0 } }, y: sumbuAngka },
    },
  };
}

export function chartWilayah(filter: Filter, tema: Tema): ChartConfiguration<"bar"> {
  // Semua wilayah tetap ditampilkan; wilayah yang dipilih disorot.
  const hasil = perWilayah(saring(filter, false));
  return {
    type: "bar",
    data: {
      labels: hasil.map((h) => h.nama),
      datasets: [{
        label: "Jumlah gempa",
        data: hasil.map((h) => h.jumlah),
        backgroundColor: hasil.map((h) =>
          filter.wilayah === SEMUA || h.nama === filter.wilayah ? tema.utama : tema.redup),
        borderRadius: 4,
        maxBarThickness: 22,
      }],
    },
    options: {
      maintainAspectRatio: false,
      indexAxis: "y",
      plugins: { legend: { display: false } },
      scales: { x: sumbuAngka, y: { grid: { display: false } } },
    },
  };
}

export function chartKelas(data: Gempa[], tema: Tema): ChartConfiguration<"doughnut"> {
  return {
    type: "doughnut",
    data: {
      labels: KELAS.map((k) => k.nama),
      datasets: [{
        data: KELAS.map((k) => data.filter((g) => k.cocok(g.mag)).length),
        backgroundColor: tema.kelas,
        borderColor: tema.kartu,
        borderWidth: 2,
      }],
    },
    options: {
      maintainAspectRatio: false,
      cutout: "60%",
      plugins: {
        // Klik legenda untuk menyembunyikan/menampilkan kelas magnitudo
        legend: { position: "bottom" },
        tooltip: {
          callbacks: {
            label: (ctx) => {
              const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
              return ` ${angka(ctx.parsed)} gempa (${angka((ctx.parsed / total) * 100, 1)}%)`;
            },
          },
        },
      },
    },
  };
}

type Titik = { x: number; y: number; gempa: Gempa };

export function chartSebar(data: Gempa[], tema: Tema): ChartConfiguration<"scatter", Titik[]> {
  return {
    type: "scatter",
    data: {
      datasets: [{
        label: "Gempa",
        data: data.map((g) => ({ x: g.kedalaman, y: g.mag, gempa: g })),
        backgroundColor: tema.utama + "99",
        borderColor: tema.utama,
        pointRadius: 4,
        pointHoverRadius: 7,
      }],
    },
    options: {
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => {
              const g = (ctx.raw as Titik).gempa;
              return [g.tempat, g.waktu.slice(0, 10), `M ${angka(g.mag, 1)}, kedalaman ${angka(g.kedalaman)} km`];
            },
          },
        },
      },
      scales: {
        x: { title: { display: true, text: "Kedalaman (km)" }, beginAtZero: true },
        y: { title: { display: true, text: "Magnitudo" }, suggestedMin: 5, suggestedMax: 7.8 },
      },
    },
  };
}
