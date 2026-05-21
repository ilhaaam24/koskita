import type { Metadata } from "next"
import "./globals.css"
import { Toaster } from "@/components/ui/sonner"

export const metadata: Metadata = {
  title: "Aura Premium House — Hunian Kos Premium Nyaman & Strategis",
  description: "Kos premium eksklusif di Kaliurang KM 5, Yogyakarta. Kamar AC, Wi-Fi 100Mbps, parkir luas, keamanan 24 jam dengan CCTV, dan fasilitas terlengkap untuk mahasiswa & profesional.",
  keywords: ["kos premium yogyakarta", "kost eksklusif jakal", "kost dekat ugm", "aura premium house", "kost premium sleman"],
  openGraph: {
    title: "Aura Premium House — Hunian Kos Premium Nyaman & Strategis",
    description: "Kos premium eksklusif di Kaliurang KM 5, Yogyakarta. Kamar AC, Wi-Fi 100Mbps, parkir luas, keamanan 24 jam dengan CCTV.",
    type: "website",
    locale: "id_ID",
  }
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="id" className="h-full antialiased scroll-smooth">
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans">
        {children}
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  )
}
