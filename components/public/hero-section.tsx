"use client"

import Link from "next/link"
import { SITE_CONFIG } from "@/lib/constants"
import { generateWhatsAppLink } from "@/lib/utils"

export default function HeroSection() {
  const waLink = generateWhatsAppLink(
    SITE_CONFIG.phone,
    "Halo Admin Aura Premium House, saya ingin bertanya tentang ketersediaan kamar."
  )

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden py-24 bg-surface-black">
      {/* Impossibly crisp layout centered on a hero headline */}
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 relative z-10 text-center flex flex-col items-center">
        
        {/* Editorial Sub-badge */}
        <span className="text-[14px] font-semibold tracking-[-0.22px] text-primary-on-dark uppercase mb-6 animate-fade-in">
          Pilihan Utama Hunian Premium di Yogyakarta
        </span>

        {/* Headline */}
        <h1 className="text-[44px] md:text-[68px] lg:text-[76px] font-semibold tracking-[-0.03em] text-white leading-[1.07] mb-6 max-w-4xl animate-slide-up">
          Hunian Kos Eksklusif dengan Kenyamanan Kelas Satu
        </h1>

        {/* One-line tagline / Sub-headline */}
        <p className="text-[18px] md:text-[21px] text-body-muted max-w-2xl font-normal leading-[1.47] tracking-[-0.374px] mb-10 animate-slide-up">
          Nikmati hidup produktif di kawasan strategis Kaliurang KM 5 dengan fasilitas modern super lengkap, AC, Wi-Fi 100Mbps, serta pengamanan ketat 24 Jam.
        </p>

        {/* Two Blue Pill CTAs / Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up">
          <Link 
            href="/kamar" 
            className="inline-flex items-center justify-center text-[17px] font-normal h-11 px-7 bg-primary hover:bg-primary/95 text-white rounded-pill transition-transform active:scale-95 text-center min-w-[200px]"
          >
            Lihat Pilihan Kamar
          </Link>
          <a 
            href={waLink} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="inline-flex items-center justify-center text-[17px] font-normal h-11 px-7 bg-transparent border border-white hover:bg-white/10 text-white rounded-pill transition-transform active:scale-95 text-center min-w-[200px]"
          >
            Hubungi WhatsApp
          </a>
        </div>

        {/* Trust Indicators / Fine Legal text or mini layout */}
        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 max-w-2xl mt-24 text-[13px] text-body-muted/70 tracking-[-0.12px]">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-primary-on-dark" />
            <span>Keamanan CCTV & Guard 24h</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-primary-on-dark" />
            <span>WiFi Stabil 100Mbps</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-primary-on-dark" />
            <span>Jakal KM 5 (Dekat UGM)</span>
          </div>
        </div>
      </div>
    </section>
  )
}
