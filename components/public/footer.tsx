import Link from "next/link";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { SITE_CONFIG, NAV_ITEMS } from "@/lib/constants";
import { generateWhatsAppLink } from "@/lib/utils";

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const waLink = generateWhatsAppLink(SITE_CONFIG.phone, "Halo Admin Aura Premium House, saya ingin bertanya tentang ketersediaan kamar.");

  return (
    <footer className="bg-canvas-parchment border-t border-hairline/80 py-16">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12 text-left">
          {/* Col 1: Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-sm bg-ink flex items-center justify-center">
                <span className="text-white font-heading font-semibold text-base leading-none">A</span>
              </div>
              <span className="font-heading font-semibold text-lg tracking-[-0.3px] text-ink">{SITE_CONFIG.name}</span>
            </div>
            <p className="text-[14px] leading-[1.5] text-ink-muted-80 font-normal ">{SITE_CONFIG.tagline}. Solusi hunian nyaman, modern, dan strategis bagi mahasiswa dan pekerja di Yogyakarta.</p>
          </div>

          {/* Col 2: Quick Links */}
          <div className="space-y-4">
            <h4 className="text-[14px] font-semibold tracking-[-0.22px] text-ink uppercase">Tautan Cepat</h4>
            <ul className="flex flex-col text-[17px] leading-[2.41] font-normal text-ink-muted-80">
              {NAV_ITEMS.map((item) => (
                <li key={item.path}>
                  <Link href={item.path} className="hover:text-primary transition-colors inline-block">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/admin/login" className="hover:text-primary transition-colors inline-block">
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Contact Info */}
          <div className="space-y-4">
            <h4 className="text-[14px] font-semibold tracking-[-0.22px] text-ink uppercase">Kontak Kami</h4>
            <ul className="flex flex-col text-[17px] leading-[2.41] font-normal text-ink-muted-80">
              <li className="flex items-start gap-2 text-[14px] leading-[1.5] py-1 max-w-xs">
                <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <span>{SITE_CONFIG.address}</span>
              </li>
              <li className="flex items-center gap-2 text-[14px] leading-[1.5] py-1">
                <Phone className="w-4 h-4 text-primary shrink-0" />
                <a href={waLink} target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">
                  {SITE_CONFIG.phone}
                </a>
              </li>
              <li className="flex items-center gap-2 text-[14px] leading-[1.5] py-1">
                <Mail className="w-4 h-4 text-primary shrink-0" />
                <a href={`mailto:${SITE_CONFIG.email}`} className="hover:text-primary transition-colors">
                  {SITE_CONFIG.email}
                </a>
              </li>
            </ul>
          </div>

          {/* Col 4: Operational & Social */}
          <div className="space-y-4">
            <h4 className="text-[14px] font-semibold tracking-[-0.22px] text-ink uppercase">Jam Operasional</h4>
            <div className="flex items-start gap-2 text-[14px] leading-[1.5] text-ink-muted-80 mb-6">
              <Clock className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <span>{SITE_CONFIG.operatingHours}</span>
            </div>

            <h4 className="text-[14px] font-semibold tracking-[-0.22px] text-ink uppercase pt-2">Ikuti Kami</h4>
            <div className="flex items-center gap-3">
              <a
                href={`https://instagram.com/${SITE_CONFIG.socials.instagram}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-full border border-hairline flex items-center justify-center text-ink-muted-80 hover:text-primary hover:border-primary transition-all duration-200 active:scale-90"
                aria-label="Instagram">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                </svg>
              </a>
              <a
                href={`https://facebook.com/${SITE_CONFIG.socials.facebook}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-full border border-hairline flex items-center justify-center text-ink-muted-80 hover:text-primary hover:border-primary transition-all duration-200 active:scale-90"
                aria-label="Facebook">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* Legal Row */}
        <div className="pt-8 mt-8 border-t border-hairline/85 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left text-[12px] font-normal tracking-[-0.12px] text-ink-muted-48">
          <p>
            &copy; {currentYear} {SITE_CONFIG.name}. Hak Cipta Dilindungi Undang-Undang.
          </p>
          <p>Hunian kos eksklusif dengan kenyamanan premium dan manajemen modern.</p>
        </div>
      </div>
    </footer>
  );
}
