import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ variable: "--font-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Dashboard Gempa Bumi Indonesia 2021–2025",
  description: "Visualisasi gempa bermagnitudo 5,0 ke atas di Indonesia berdasarkan data USGS.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${geist.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
