import Link from "next/link"
import { SITE_CONFIG } from "@/lib/constants"
import { generateWhatsAppLink } from "@/lib/utils"

export default function CtaSection() {
  const waLink = generateWhatsAppLink(
    SITE_CONFIG.phone,
    "Halo Admin Aura Premium House, saya ingin bertanya tentang ketersediaan kamar yang masih kosong."
  )

  return (
    <section className="py-20 bg-surface-tile-1 border-b border-surface-black">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 text-center flex flex-col items-center">
        <h2 className="text-[34px] md:text-[48px] font-semibold tracking-[-0.02em] text-white leading-tight mb-4">
          Siap Menikmati Kenyamanan Tinggal di Aura Premium House?
        </h2>
        <p className="text-[17px] md:text-[21px] text-body-muted font-normal leading-[1.47] tracking-[-0.374px] max-w-2xl mb-10">
          Kamar kami sangat terbatas dan cepat terisi! Hubungi admin kami sekarang untuk menanyakan ketersediaan kamar atau jadwalkan survei lokasi langsung.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <a 
            href={waLink} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="inline-flex items-center justify-center text-[17px] font-normal h-11 px-7 bg-primary hover:bg-primary/95 text-white rounded-pill transition-transform active:scale-95 text-center min-w-[200px]"
          >
            Hubungi Admin Sekarang
          </a>
          <Link 
            href="/kamar" 
            className="inline-flex items-center justify-center text-[17px] font-normal h-11 px-7 bg-transparent border border-white hover:bg-white/10 text-white rounded-pill transition-transform active:scale-95 text-center min-w-[200px]"
          >
            Cari Kamar Kos
          </Link>
        </div>

        <div className="mt-8 text-[12px] tracking-[-0.12px] text-body-muted/60">
          *Hubungi WhatsApp kami di <span className="text-white font-semibold">{SITE_CONFIG.phone}</span> untuk respon cepat.
        </div>
      </div>
    </section>
  )
}
