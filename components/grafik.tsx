"use client";

// Kanvas Chart.js. Chart.js sendiri dimuat dari CDN (lihat dashboard.tsx).
import { useEffect, useRef } from "react";
import type { Chart, ChartConfiguration, ChartType } from "chart.js";
import type { Tema } from "@/lib/chart";

declare global {
  interface Window {
    Chart: typeof Chart;
  }
}

type Props<T extends ChartType, D> = {
  siap: boolean;
  tema: Tema;
  config: ChartConfiguration<T, D>;
  label: string;
};

export function Grafik<T extends ChartType, D>({ siap, tema, config, label }: Props<T, D>) {
  const kanvas = useRef<HTMLCanvasElement>(null);
  const chart = useRef<Chart | null>(null);

  useEffect(() => {
    if (!siap || !kanvas.current) return;
    const baru = config as unknown as ChartConfiguration;

    if (!chart.current) {
      window.Chart.defaults.color = tema.teks;
      window.Chart.defaults.borderColor = tema.garis;
      chart.current = new window.Chart(kanvas.current, baru);
      return;
    }

    // Perbarui isi chart yang sudah ada supaya perubahannya teranimasi
    chart.current.data.labels = baru.data.labels;
    chart.current.data.datasets.forEach((dataset, i) => Object.assign(dataset, baru.data.datasets[i]));
    chart.current.update();
  }, [siap, tema, config]);

  useEffect(
    () => () => {
      chart.current?.destroy();
      chart.current = null;
    },
    [],
  );

  return <canvas ref={kanvas} role="img" aria-label={label} />;
}
