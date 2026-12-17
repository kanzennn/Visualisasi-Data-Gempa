"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Script from "next/script";
import { AngkaNaik } from "@/components/angka-naik";
import { Grafik } from "@/components/grafik";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { TEMA, chartBulan, chartKelas, chartSebar, chartWilayah } from "@/lib/chart";
import { SEMUA, TAHUN, WILAYAH, angka, ringkasan, saring, terkuat, type Filter } from "@/lib/gempa";

const OPSI_TAHUN = [{ value: SEMUA, label: "Semua tahun" }, ...TAHUN.map((t) => ({ value: t, label: t }))];
const OPSI_WILAYAH = [{ value: SEMUA, label: "Semua wilayah" }, ...WILAYAH.map((w) => ({ value: w, label: w }))];
const OPSI_MAG = [
  { value: "5", label: "5,0" },
  { value: "5.5", label: "5,5" },
  { value: "6", label: "6,0" },
];

// Mengikuti tema terang/gelap perangkat
const kueriGelap = "(prefers-color-scheme: dark)";
function useGelap() {
  return useSyncExternalStore(
    (beriTahu) => {
      const media = window.matchMedia(kueriGelap);
      media.addEventListener("change", beriTahu);
      return () => media.removeEventListener("change", beriTahu);
    },
    () => window.matchMedia(kueriGelap).matches,
    () => false,
  );
}

function Pilihan(props: {
  label: string;
  nilai: string;
  opsi: { value: string; label: string }[];
  ubah: (nilai: string) => void;
}) {
  return (
    <div className="flex w-full flex-col gap-1 sm:w-56">
      <span className="text-xs text-muted-foreground">{props.label}</span>
      <Select items={props.opsi} value={props.nilai} onValueChange={(v) => v && props.ubah(v)}>
        <SelectTrigger className="w-full bg-card" aria-label={props.label}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          {props.opsi.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function Kpi({ judul, children }: { judul: string; children: React.ReactNode }) {
  return (
    <Card size="sm">
      <CardHeader>
        <CardDescription>{judul}</CardDescription>
        <CardTitle className="text-2xl font-semibold group-data-[size=sm]/card:text-2xl">{children}</CardTitle>
      </CardHeader>
    </Card>
  );
}

function KartuChart(props: {
  judul: string;
  keterangan?: string;
  className?: string;
  tinggi?: string;
  children: React.ReactNode;
}) {
  return (
    <Card className={`min-w-0 ${props.className ?? ""}`}>
      <CardHeader>
        <CardTitle>
          <h2>{props.judul}</h2>
        </CardTitle>
        {props.keterangan && <CardDescription>{props.keterangan}</CardDescription>}
      </CardHeader>
      <CardContent>
        <div className={`relative ${props.tinggi ?? "h-72"}`}>{props.children}</div>
      </CardContent>
    </Card>
  );
}

export function Dashboard() {
  const [filter, setFilter] = useState<Filter>({ tahun: SEMUA, wilayah: SEMUA, magMin: "5" });
  const [siap, setSiap] = useState(false); // true setelah Chart.js selesai dimuat
  const gelap = useGelap();
  const tema = gelap ? TEMA.gelap : TEMA.terang;

  const data = useMemo(() => saring(filter), [filter]);
  const kpi = useMemo(() => ringkasan(data), [data]);
  const bulan = useMemo(() => chartBulan(data, filter, tema), [data, filter, tema]);
  const wilayah = useMemo(() => chartWilayah(filter, tema), [filter, tema]);
  const kelas = useMemo(() => chartKelas(data, tema), [data, tema]);
  const sebar = useMemo(() => chartSebar(data, tema), [data, tema]);

  const ubah = (kunci: keyof Filter) => (nilai: string) => setFilter((f) => ({ ...f, [kunci]: nilai }));
  // key berubah saat tema berganti, sehingga chart digambar ulang dengan warna baru
  const kunci = gelap ? "gelap" : "terang";

  return (
    <main className="mx-auto max-w-6xl space-y-3 px-4 py-6">
      <Script
        src="https://cdn.jsdelivr.net/npm/chart.js@4.4.7/dist/chart.umd.min.js"
        onReady={() => setSiap(true)}
      />

      <header className="muncul">
        <h1 className="text-2xl font-semibold text-balance sm:text-3xl">Gempa Bumi Indonesia 2021–2025</h1>
        <p className="text-muted-foreground">
          Gempa bermagnitudo 5,0 ke atas: kapan, di mana, seberapa kuat, dan seberapa dalam.
        </p>
      </header>

      <section className="muncul flex flex-wrap gap-3" aria-label="Filter data">
        <Pilihan label="Tahun" nilai={filter.tahun} opsi={OPSI_TAHUN} ubah={ubah("tahun")} />
        <Pilihan label="Wilayah" nilai={filter.wilayah} opsi={OPSI_WILAYAH} ubah={ubah("wilayah")} />
        <Pilihan label="Magnitudo minimum" nilai={filter.magMin} opsi={OPSI_MAG} ubah={ubah("magMin")} />
      </section>

      <section className="muncul grid grid-cols-2 gap-3 md:grid-cols-4" aria-label="Ringkasan">
        <Kpi judul="Jumlah gempa">{kpi ? <AngkaNaik tujuan={kpi.jumlah} /> : "–"}</Kpi>
        <Kpi judul="Magnitudo terbesar">{kpi ? <AngkaNaik tujuan={kpi.magTerbesar} desimal={1} /> : "–"}</Kpi>
        <Kpi judul="Rata-rata kedalaman (km)">{kpi ? <AngkaNaik tujuan={kpi.rataKedalaman} /> : "–"}</Kpi>
        <Kpi judul="Wilayah paling sering">{kpi?.wilayahTersering ?? "–"}</Kpi>
      </section>

      <section className="muncul grid gap-3 md:grid-cols-2">
        <KartuChart judul="Jumlah gempa per bulan" className="md:col-span-2">
          <Grafik key={kunci} siap={siap} tema={tema} config={bulan} label="Grafik garis jumlah gempa per bulan" />
        </KartuChart>
        <KartuChart judul="Jumlah gempa per wilayah">
          <Grafik key={kunci} siap={siap} tema={tema} config={wilayah} label="Grafik batang jumlah gempa per wilayah" />
        </KartuChart>
        <KartuChart judul="Proporsi kelas magnitudo">
          <Grafik key={kunci} siap={siap} tema={tema} config={kelas} label="Grafik donat proporsi kelas magnitudo" />
        </KartuChart>
        <KartuChart
          judul="Kedalaman dan magnitudo"
          keterangan="Satu titik mewakili satu gempa."
          className="md:col-span-2"
          tinggi="h-90"
        >
          <Grafik key={kunci} siap={siap} tema={tema} config={sebar} label="Diagram pencar kedalaman terhadap magnitudo" />
        </KartuChart>
      </section>

      <Card className="muncul">
        <CardHeader>
          <CardTitle>
            <h2>10 gempa terkuat</h2>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table className="tabular-nums">
            <TableHeader>
              <TableRow>
                <TableHead>Tanggal (UTC)</TableHead>
                <TableHead>Magnitudo</TableHead>
                <TableHead>Kedalaman (km)</TableHead>
                <TableHead>Wilayah</TableHead>
                <TableHead>Lokasi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {terkuat(data).map((g) => (
                <TableRow key={`${g.waktu}-${g.lat}-${g.lon}`}>
                  <TableCell>{g.waktu.slice(0, 10)}</TableCell>
                  <TableCell>{angka(g.mag, 1)}</TableCell>
                  <TableCell>{angka(g.kedalaman)}</TableCell>
                  <TableCell>{g.wilayah}</TableCell>
                  <TableCell>{g.tempat}</TableCell>
                </TableRow>
              ))}
              {data.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5}>Tidak ada gempa yang cocok dengan filter ini.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <footer className="pt-2 text-xs text-muted-foreground">
        <p>
          Sumber data:{" "}
          <a className="underline" href="https://earthquake.usgs.gov/fdsnws/event/1/" target="_blank" rel="noopener">
            USGS Earthquake Catalog (FDSN Event API)
          </a>
          , periode 1 Januari 2021 – 31 Desember 2025.
        </p>
        <p>
          Hanya gempa berlabel Indonesia atau berada di laut pedalaman Indonesia. Pembagian wilayah adalah perkiraan
          berdasarkan koordinat episentrum, bukan batas administrasi.
        </p>
      </footer>
    </main>
  );
}
