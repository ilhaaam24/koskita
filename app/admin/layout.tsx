"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { 
  LayoutDashboard, 
  Bed, 
  Percent, 
  Users, 
  Wallet, 
  Mail, 
  LogOut, 
  Menu, 
  ChevronLeft, 
  ChevronRight,
  Bell,
  User
} from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { SITE_CONFIG, ADMIN_NAV_ITEMS } from "@/lib/constants"
import { useUIStore } from "@/stores/ui-store"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Separator } from "@/components/ui/separator"

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard: LayoutDashboard,
  Bed: Bed,
  Percent: Percent,
  Users: Users,
  Wallet: Wallet,
  Mail: Mail
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const [adminEmail, setAdminEmail] = useState<string>("admin@koskita.com")
  const [isMounted, setIsMounted] = useState(false)
  const [unreadMessages, setUnreadMessages] = useState<number>(0)
  
  const { 
    isSidebarOpen, 
    toggleSidebar, 
    isMobileMenuOpen, 
    toggleMobileMenu, 
    setMobileMenuOpen 
  } = useUIStore()

  // Prevent hydration mismatch
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsMounted(true)
    }, 0)
    
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user?.email) {
        setAdminEmail(user.email)
      }
    }
    fetchUser()
    
    return () => clearTimeout(timer)
  }, [supabase])

  // Close mobile drawer on route changes
  useEffect(() => {
    setMobileMenuOpen(false)
  }, [pathname, setMobileMenuOpen])

  // Fetch count of unread contact messages
  const fetchUnreadCount = async () => {
    try {
      const { count, error } = await supabase
        .from("contact_messages")
        .select("*", { count: "exact", head: true })
        .eq("is_read", false)
      
      if (!error && count !== null) {
        setUnreadMessages(count)
      } else {
        setUnreadMessages(1)
      }
    } catch {
      setUnreadMessages(1)
    }
  }

  useEffect(() => {
    fetchUnreadCount()

    const handleUpdate = () => {
      fetchUnreadCount()
    }

    window.addEventListener("messages-updated", handleUpdate)
    return () => {
      window.removeEventListener("messages-updated", handleUpdate)
    }
  }, [supabase])

  useEffect(() => {
    fetchUnreadCount()
  }, [pathname])

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      toast.success("Anda berhasil keluar.")
      router.push("/admin/login")
      router.refresh()
    } catch (error: unknown) {
      const err = error as Error
      toast.error(err.message || "Gagal melakukan keluar.")
    }
  }

  if (pathname === "/admin/login") {
    return <>{children}</>
  }

  if (!isMounted) return null

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar - Desktop */}
      <aside
        className={cn(
          "hidden md:flex flex-col border-r border-slate-200 bg-white h-screen sticky top-0 transition-all duration-300 z-30",
          isSidebarOpen ? "w-64" : "w-20"
        )}
      >
        {/* Sidebar Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-100">
          <Link href="/admin/dashboard" className="flex items-center gap-2 overflow-hidden shrink-0">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center p-1 shrink-0 shadow-sm shadow-primary/20">
              <span className="text-primary-foreground font-heading font-extrabold text-sm leading-none m-auto">
                A
              </span>
            </div>
            {isSidebarOpen && (
              <span className="font-heading font-bold text-sm tracking-tight text-slate-800 animate-fade-in">
                {SITE_CONFIG.name}
              </span>
            )}
          </Link>
          {isSidebarOpen && (
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleSidebar}
              className="h-8 w-8 text-slate-400 hover:text-slate-600 rounded-md"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
          )}
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 py-4 px-3 space-y-1">
          {ADMIN_NAV_ITEMS.map((item) => {
            const Icon = iconMap[item.icon] || LayoutDashboard
            const isActive = pathname === item.path
            const isPesan = item.path === "/admin/pesan"
            return (
              <Link
                key={item.path}
                href={item.path}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group relative",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-sm shadow-primary/10"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                <Icon className={cn("w-5 h-5 shrink-0", isActive ? "text-white" : "text-slate-400 group-hover:text-slate-600")} />
                {isSidebarOpen ? (
                  <div className="flex items-center justify-between w-full min-w-0">
                    <span className="animate-fade-in truncate">{item.label}</span>
                    {isPesan && unreadMessages > 0 && (
                      <span className="ml-2 px-2 py-0.5 text-[10px] font-bold bg-amber-500 text-white rounded-full shrink-0">
                        {unreadMessages}
                      </span>
                    )}
                  </div>
                ) : (
                  <>
                    <span className="absolute left-16 bg-slate-900 text-white text-xs rounded py-1.5 px-3 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50 shadow-md">
                      {item.label}
                    </span>
                    {isPesan && unreadMessages > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-white shrink-0 animate-pulse" />
                    )}
                  </>
                )}
              </Link>
            )
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-slate-100">
          {!isSidebarOpen && (
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleSidebar}
              className="w-full h-10 text-slate-400 hover:text-slate-600 mb-2 rounded-xl"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          )}
          <Button
            variant="ghost"
            onClick={handleLogout}
            className={cn(
              "w-full rounded-xl text-rose-600 hover:bg-rose-50 hover:text-rose-700 flex items-center justify-start gap-3 px-3",
              isSidebarOpen ? "py-2.5" : "justify-center py-2 h-10"
            )}
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {isSidebarOpen && <span>Keluar</span>}
          </Button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay (Drawer) */}
      <div
        className={cn(
          "fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 md:hidden transition-all duration-300",
          isMobileMenuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
        onClick={toggleMobileMenu}
      />
      <aside
        className={cn(
          "fixed top-0 bottom-0 left-0 w-64 bg-white border-r border-slate-200 z-50 flex flex-col justify-between md:hidden transition-transform duration-300",
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div>
          <div className="h-16 flex items-center justify-between px-4 border-b border-slate-100">
            <Link href="/admin/dashboard" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center p-1 shadow-sm">
                <span className="text-primary-foreground font-heading font-extrabold text-sm leading-none m-auto">
                  A
                </span>
              </div>
              <span className="font-heading font-bold text-sm tracking-tight text-slate-800">
                {SITE_CONFIG.name}
              </span>
            </Link>
          </div>
          <nav className="py-4 px-3 space-y-1">
            {ADMIN_NAV_ITEMS.map((item) => {
              const Icon = iconMap[item.icon] || LayoutDashboard
              const isActive = pathname === item.path
              const isPesan = item.path === "/admin/pesan"
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors justify-between",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </div>
                  {isPesan && unreadMessages > 0 && (
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-500 text-white rounded-full">
                      {unreadMessages}
                    </span>
                  )}
                </Link>
              )
            })}
          </nav>
        </div>
        <div className="p-3 border-t border-slate-100">
          <Button
            variant="ghost"
            onClick={handleLogout}
            className="w-full rounded-xl text-rose-600 hover:bg-rose-50 hover:text-rose-700 flex items-center justify-start gap-3 px-3 py-2.5"
          >
            <LogOut className="w-5 h-5" />
            <span>Keluar</span>
          </Button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        {/* Header */}
        <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-4 md:px-8 shrink-0 sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <button
              onClick={toggleMobileMenu}
              className="md:hidden p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-semibold text-lg text-slate-800 capitalize hidden sm:block">
              {pathname.split("/").pop()?.replace("-", " ") || "Dashboard"}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            {/* Notification Bell */}
            <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-400 hover:text-slate-600 rounded-full relative">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
            </Button>
            
            <Separator orientation="vertical" className="h-6" />

            {/* Profile Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2.5 p-1 rounded-full hover:bg-slate-50 transition-colors focus:outline-none">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-xs border border-primary/20">
                    <User className="w-4 h-4" />
                  </div>
                  <div className="text-left hidden md:block">
                    <p className="text-xs font-semibold text-slate-800 leading-tight">Pengelola Kos</p>
                    <p className="text-[10px] text-slate-400 leading-none truncate max-w-[120px]">{adminEmail}</p>
                  </div>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-xl p-1.5 border-slate-200">
                <DropdownMenuLabel className="text-slate-700 text-xs px-2.5 py-2">
                  Akun Admin
                  <p className="font-normal text-[10px] text-slate-400 truncate mt-0.5">{adminEmail}</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild className="rounded-lg text-xs py-2">
                  <Link href="/admin/dashboard" className="flex items-center gap-2">
                    <LayoutDashboard className="w-3.5 h-3.5" /> Dashboard
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleLogout} className="rounded-lg text-xs py-2 text-rose-600 focus:bg-rose-50 focus:text-rose-700 cursor-pointer">
                  <LogOut className="w-3.5 h-3.5" /> Keluar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Children Render Area */}
        <main className="flex-1 p-4 md:p-8 bg-slate-50">
          {children}
        </main>
      </div>
    </div>
  )
}
