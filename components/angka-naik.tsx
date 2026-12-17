"use client";

// Animasi count-up: angka naik dari 0 ke nilai akhir
import { useEffect, useState } from "react";
import { angka } from "@/lib/gempa";

const DURASI = 800;

export function AngkaNaik({ tujuan, desimal = 0 }: { tujuan: number; desimal?: number }) {
  const [nilai, setNilai] = useState(0);

  useEffect(() => {
    let mulai: number | undefined;
    let frame = requestAnimationFrame(function langkah(waktu) {
      mulai ??= waktu;
      const p = Math.min((waktu - mulai) / DURASI, 1);
      setNilai(tujuan * p);
      if (p < 1) frame = requestAnimationFrame(langkah);
    });
    // Cadangan: tab yang tidak terlihat tidak menjalankan requestAnimationFrame
    const selesai = setTimeout(() => setNilai(tujuan), DURASI + 100);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(selesai);
    };
  }, [tujuan]);

  return <>{angka(nilai, desimal)}</>;
}
