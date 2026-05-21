"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { 
  Users, 
  Wallet, 
  Plus, 
  Clock, 
  AlertCircle,
  FileText,
  Bed,
  CheckCircle2
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { formatRupiah } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"

interface DashboardStats {
  totalRooms: number
  availableRooms: number
  occupiedRooms: number
  maintenanceRooms: number
  activeTenants: number
  unpaidInvoices: number
  monthlyRevenue: number
}

interface UnpaidInvoice {
  id: string
  invoice_number: string
  amount: number
  due_date: string
  status: string
  tenants: { full_name: string } | null
  rooms: { room_number: string } | null
}

interface RecentMessage {
  id: string
  name: string
  message: string
  created_at: string
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalRooms: 0,
    availableRooms: 0,
    occupiedRooms: 0,
    maintenanceRooms: 0,
    activeTenants: 0,
    unpaidInvoices: 0,
    monthlyRevenue: 0
  })
  const [unpaidInvoices, setUnpaidInvoices] = useState<UnpaidInvoice[]>([])
  const [recentMessages, setRecentMessages] = useState<RecentMessage[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const supabase = createClient()

  // Helper to extract initials
  const getInitials = (name: string) => {
    if (!name) return "U"
    return name.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase()
  }

  // Time ago helper for messages
  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime()
    const mins = Math.floor(diff / 60000)
    if (mins < 1) return "Baru Saja"
    if (mins < 60) return `${mins} Menit Lalu`
    const hours = Math.floor(mins / 60)
    if (hours < 24) return `${hours} Jam Lalu`
    const days = Math.floor(hours / 24)
    return `${days} Hari Lalu`
  }

  useEffect(() => {
    const fetchDashboardData = async () => {
      setIsLoading(true)
      try {
        // Fetch Room Counts
        const { data: rooms, error: roomsError } = await supabase
          .from("rooms")
          .select("status")
          .eq("is_deleted", false)

        // Fetch Tenant Counts
        const { count: tenantsCount, error: tenantsError } = await supabase
          .from("tenants")
          .select("*", { count: "exact", head: true })
          .eq("status", "active")

        // Fetch Unpaid Invoices Count
        const { count: unpaidCount, error: unpaidError } = await supabase
          .from("invoices")
          .select("*", { count: "exact", head: true })
          .eq("status", "unpaid")

        // Fetch Payments for current month
        const startOfMonth = new Date()
        startOfMonth.setDate(1)
        startOfMonth.setHours(0,0,0,0)
        
        const { data: invoicesPaid, error: revenueError } = await supabase
          .from("invoices")
          .select("amount")
          .eq("status", "paid")
          .gte("paid_at", startOfMonth.toISOString())

        // Fetch Unpaid Invoices List
        const { data: unpaidList, error: unpaidListError } = await supabase
          .from("invoices")
          .select(`
            id,
            invoice_number,
            amount,
            due_date,
            status,
            tenants (full_name),
            rooms (room_number)
          `)
          .eq("status", "unpaid")
          .order("due_date", { ascending: true })
          .limit(5)

        // Fetch Recent Messages
        const { data: messagesList, error: messagesError } = await supabase
          .from("contact_messages")
          .select("id, name, message, created_at")
          .order("created_at", { ascending: false })
          .limit(3)

        if (roomsError || tenantsError || unpaidError || revenueError || unpaidListError || messagesError) {
          throw new Error("Supabase query error")
        }

        if (rooms) {
          const total = rooms.length
          const available = rooms.filter(r => r.status === "available").length
          const occupied = rooms.filter(r => r.status === "occupied").length
          const maint = rooms.filter(r => r.status === "maintenance").length
          
          const revenue = invoicesPaid?.reduce((sum, inv) => sum + Number(inv.amount), 0) || 0

          setStats({
            totalRooms: total,
            availableRooms: available,
            occupiedRooms: occupied,
            maintenanceRooms: maint,
            activeTenants: tenantsCount !== null ? tenantsCount : 0,
            unpaidInvoices: unpaidCount !== null ? unpaidCount : 0,
            monthlyRevenue: revenue
          })
        }

        if (unpaidList) {
          setUnpaidInvoices(unpaidList as any[])
        }

        if (messagesList) {
          setRecentMessages(messagesList as RecentMessage[])
        }
      } catch (error) {
        console.error("Error loading dashboard data:", error)
        setStats({
          totalRooms: 0,
          availableRooms: 0,
          occupiedRooms: 0,
          maintenanceRooms: 0,
          activeTenants: 0,
          unpaidInvoices: 0,
          monthlyRevenue: 0
        })
        setUnpaidInvoices([])
        setRecentMessages([])
      } finally {
        setIsLoading(false)
      }
    }

    fetchDashboardData()
  }, [supabase])

  const statCards = [
    {
      title: "Total Kamar",
      value: stats.totalRooms,
      desc: `${stats.availableRooms} Tersedia • ${stats.occupiedRooms} Terisi • ${stats.maintenanceRooms} Servis`,
      icon: Bed,
      color: "text-blue-600 bg-blue-50 border-blue-100"
    },
    {
      title: "Penghuni Aktif",
      value: stats.activeTenants,
      desc: "Menyewa kamar di Aura House",
      icon: Users,
      color: "text-emerald-600 bg-emerald-50 border-emerald-100"
    },
    {
      title: "Tagihan Belum Bayar",
      value: stats.unpaidInvoices,
      desc: `${stats.unpaidInvoices} penghuni tertunggak`,
      icon: AlertCircle,
      color: "text-amber-600 bg-amber-50 border-amber-100"
    },
    {
      title: "Pendapatan Bulan Ini",
      value: formatRupiah(stats.monthlyRevenue),
      desc: "Total transfer terkonfirmasi",
      icon: Wallet,
      color: "text-indigo-600 bg-indigo-50 border-indigo-100"
    }
  ]

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Top Banner Welcomer */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-3xl p-6 md:p-8 shadow-md">
        <div>
          <h2 className="text-2xl font-bold font-heading mb-1">Selamat Datang Pengelola Aura!</h2>
          <p className="text-slate-300 text-xs md:text-sm">Pantau ketersediaan kamar, tagihan sewa bulanan, dan keluhan penghuni secara real-time.</p>
        </div>
        <div className="flex gap-2.5 shrink-0">
          <Button asChild size="sm" className="rounded-full bg-white text-slate-900 hover:bg-slate-100 font-semibold gap-1.5 shadow-sm">
            <Link href="/admin/kamar">
              <Plus className="w-4 h-4" /> Kamar Baru
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm" className="rounded-full bg-transparent text-white border-slate-700 hover:bg-slate-800 font-semibold gap-1.5">
            <Link href="/admin/penghuni">
              <Users className="w-4 h-4" /> Tambah Penghuni
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {isLoading ? (
          [...Array(4)].map((_, idx) => (
            <Card key={idx} className="border-slate-200">
              <CardContent className="p-6 space-y-4">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-3 w-40" />
              </CardContent>
            </Card>
          ))
        ) : (
          statCards.map((card, idx) => {
            const Icon = card.icon
            return (
              <Card key={idx} className="border-slate-200/80 bg-white shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{card.title}</span>
                    <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${card.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="text-2xl md:text-3xl font-bold text-slate-800 tracking-tight mb-1">
                    {card.value}
                  </div>
                  <p className="text-xs text-slate-400 leading-none">{card.desc}</p>
                </CardContent>
              </Card>
            )
          })
        )}
      </div>

      {/* Main Grid: Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column (2/3 size): Invoices & Tasks */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Actions Panel */}
          <Card className="border-slate-200/80 bg-white">
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-base font-bold text-slate-800">Aktivitas & Tindakan Cepat</CardTitle>
              <CardDescription className="text-xs text-slate-400">Pekerjaan rutin administrasi kos harian</CardDescription>
            </CardHeader>
            <CardContent className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:border-primary/30 transition-all flex flex-col justify-between h-36">
                <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600 mb-2">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-semibold text-xs text-slate-700 mb-1">Catat Tagihan Baru</h4>
                  <p className="text-[10px] text-slate-400 leading-tight">Buat invoice sewa bulanan penghuni</p>
                </div>
                <Link href="/admin/keuangan" className="text-[10px] text-primary font-bold hover:underline mt-2 inline-block">
                  Kelola Tagihan &rarr;
                </Link>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:border-primary/30 transition-all flex flex-col justify-between h-36">
                <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-600 mb-2">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-semibold text-xs text-slate-700 mb-1">Verifikasi Transfer</h4>
                  <p className="text-[10px] text-slate-400 leading-tight">Cek bukti bayar sewa dari WhatsApp</p>
                </div>
                <Link href="/admin/keuangan" className="text-[10px] text-primary font-bold hover:underline mt-2 inline-block">
                  Cek Bukti Bayar &rarr;
                </Link>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:border-primary/30 transition-all flex flex-col justify-between h-36">
                <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center text-amber-600 mb-2">
                  <AlertCircle className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-semibold text-xs text-slate-700 mb-1">Tinjau Komplain</h4>
                  <p className="text-[10px] text-slate-400 leading-tight">Cek tiket laporan kerusakan kamar</p>
                </div>
                <Link href="/admin/dashboard" className="text-[10px] text-primary font-bold hover:underline mt-2 inline-block">
                  Lihat Tiket &rarr;
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Pending Bills Card */}
          <Card className="border-slate-200/80 bg-white">
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-base font-bold text-slate-800">Tunggakan Tagihan Aktif</CardTitle>
              <CardDescription className="text-xs text-slate-400">Daftar invoice sewa yang belum terlunasi melewati jatuh tempo</CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              {isLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-16 w-full rounded-xl" />
                  <Skeleton className="h-16 w-full rounded-xl" />
                </div>
              ) : unpaidInvoices.length > 0 ? (
                <div className="space-y-4">
                  {unpaidInvoices.map((inv) => (
                    <div key={inv.id} className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-100 text-xs">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-semibold uppercase">
                          {getInitials(inv.tenants?.full_name || "Tanpa Nama")}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-700">
                            {inv.tenants?.full_name || "Tanpa Nama"} (Kamar {inv.rooms?.room_number || "-"})
                          </p>
                          <p className="text-[10px] text-slate-400">
                            Jatuh Tempo: {new Date(inv.due_date).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-slate-700">{formatRupiah(inv.amount)}</p>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-50 text-rose-500 font-semibold border border-rose-100">Jatuh Tempo</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 flex flex-col items-center justify-center text-slate-400 text-xs">
                  <CheckCircle2 className="w-8 h-8 text-emerald-500 mb-2" />
                  <span>Tidak ada tunggakan tagihan aktif</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column (1/3 size): Recent messages / logs */}
        <div className="space-y-6">
          <Card className="border-slate-200/80 bg-white h-full">
            <CardHeader className="pb-3 border-b border-slate-100">
              <CardTitle className="text-base font-bold text-slate-800">Pesan Masuk Terkini</CardTitle>
              <CardDescription className="text-xs text-slate-400">Form kontak dari website profil</CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              {isLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-16 w-full rounded-xl" />
                  <Skeleton className="h-16 w-full rounded-xl" />
                </div>
              ) : recentMessages.length > 0 ? (
                <div className="space-y-5">
                  {recentMessages.map((msg, idx) => (
                    <div key={msg.id}>
                      {idx > 0 && <Separator className="my-4" />}
                      <div className="space-y-1.5 text-xs">
                        <div className="flex justify-between items-center">
                          <span className="font-semibold text-slate-700">{msg.name}</span>
                          <span className="text-[10px] text-slate-400 flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {timeAgo(msg.created_at)}
                          </span>
                        </div>
                        <p className="text-slate-500 leading-relaxed text-[11px] bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                          &ldquo;{msg.message}&rdquo;
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 flex flex-col items-center justify-center text-slate-400 text-xs">
                  <Clock className="w-8 h-8 text-slate-300 mb-2" />
                  <span>Belum ada pesan masuk</span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  )
}
