"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { SITE_CONFIG, NAV_ITEMS } from "@/lib/constants"
import { useUIStore } from "@/stores/ui-store"

export default function Navbar() {
  const pathname = usePathname()
  const { isMobileMenuOpen, toggleMobileMenu, setMobileMenuOpen } = useUIStore()
  const [isScrolled, setIsScrolled] = useState(false)

  // Detect scroll to apply sticky header styles
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true)
      } else {
        setIsScrolled(false)
      }
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  // Close mobile menu on page transition
  useEffect(() => {
    setMobileMenuOpen(false)
  }, [pathname, setMobileMenuOpen])

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
          isScrolled
            ? "bg-canvas/85 backdrop-blur-lg border-b border-hairline/80 py-2.5"
            : "bg-transparent py-4"
        )}
      >
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-sm bg-ink flex items-center justify-center transition-transform duration-200 active:scale-95">
              <span className="text-white font-heading font-semibold text-base leading-none">
                A
              </span>
            </div>
            <span className="font-heading font-semibold text-lg tracking-[-0.3px] text-ink">
              {SITE_CONFIG.name}
            </span>
          </Link>

          {/* Desktop Nav Items */}
          <nav className="hidden md:flex items-center gap-7">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.path
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  className={cn(
                    "text-[13px] tracking-[-0.12px] font-normal transition-colors relative py-1 hover:text-primary",
                    isActive ? "text-primary" : "text-ink/70"
                  )}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden md:block">
            <Link href="/kontak" className="inline-flex items-center justify-center text-[13px] font-normal h-7 px-3 bg-primary hover:bg-primary/95 text-white rounded-pill transition-all active:scale-95">
              Hubungi Kami
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={toggleMobileMenu}
            className="md:hidden p-1.5 rounded-lg border border-border/40 text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer Overlay */}
      <div
        className={cn(
          "fixed inset-0 z-40 bg-canvas-parchment/98 backdrop-blur-xl md:hidden transition-all duration-300 flex flex-col justify-between pt-24 pb-12 px-8",
          isMobileMenuOpen ? "opacity-100 translate-x-0" : "opacity-0 translate-x-full pointer-events-none"
        )}
      >
        <div className="flex flex-col gap-6">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.path
            return (
              <Link
                key={item.path}
                href={item.path}
                className={cn(
                  "text-[24px] font-semibold tracking-[-0.5px] transition-colors py-1.5",
                  isActive ? "text-primary" : "text-ink/80"
                )}
              >
                {item.label}
              </Link>
            )
          })}
        </div>

        <div className="flex flex-col gap-5">
          <div className="text-[13px] text-ink-muted-80 leading-relaxed">
            <p className="font-semibold text-ink mb-0.5">Butuh Bantuan?</p>
            <p>{SITE_CONFIG.operatingHours}</p>
            <p>{SITE_CONFIG.phone}</p>
          </div>
          <Link href="/kontak" className="inline-flex items-center justify-center text-[15px] font-normal h-11 px-6 bg-primary hover:bg-primary/95 text-white rounded-pill transition-all active:scale-95 text-center">
            Hubungi Kami
          </Link>
        </div>
      </div>
    </>
  )
}
