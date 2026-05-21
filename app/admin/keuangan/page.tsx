"use client"

import { useState, useEffect, startTransition } from "react"
import { 
  Plus, 
  Search, 
  TrendingUp, 
  TrendingDown, 
  Building, 
  FileEdit, 
  Trash2, 
  Receipt,
  Printer
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { type Rental, type Invoice, type Expense } from "@/types/database"
import RentalForm from "@/components/admin/rental-form"
import InvoiceForm from "@/components/admin/invoice-form"
import ExpenseForm from "@/components/admin/expense-form"
import { toast } from "sonner"
import { showConfirm } from "@/lib/swal"
import { formatRupiah } from "@/lib/utils"
import Swal from "sweetalert2"

// Type extensions for UI relations
interface ExtendedRental extends Rental {
  tenants?: { full_name: string }
  rooms?: { room_number: string }
}

interface ExtendedInvoice extends Invoice {
  tenants?: { full_name: string }
  rooms?: { room_number: string }
}

export default function AdminKeuanganPage() {
  const [activeTab, setActiveTab] = useState<"summary" | "rentals" | "invoices" | "expenses">("summary")
  const [rentals, setRentals] = useState<ExtendedRental[]>([])
  const [invoices, setInvoices] = useState<ExtendedInvoice[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [roomsCount, setRoomsCount] = useState({ total: 0, occupied: 0 })
  const [loading, setLoading] = useState(true)

  // Filters
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  // Modals
  const [isRentalFormOpen, setIsRentalFormOpen] = useState(false)
  const [isInvoiceFormOpen, setIsInvoiceFormOpen] = useState(false)
  const [isExpenseFormOpen, setIsExpenseFormOpen] = useState(false)

  // Selected for edits
  const [selectedRental, setSelectedRental] = useState<ExtendedRental | undefined>(undefined)
  const [selectedInvoice, setSelectedInvoice] = useState<ExtendedInvoice | undefined>(undefined)
  const [selectedExpense, setSelectedExpense] = useState<Expense | undefined>(undefined)

  const supabase = createClient()

  const fetchData = async () => {
    setLoading(true)
    try {
      // 1. Fetch rentals
      const { data: rentalsData } = await supabase
        .from("rentals")
        .select("*, tenants(full_name), rooms(room_number)")
        .order("start_date", { ascending: false })
      
      // 2. Fetch invoices
      const { data: invoicesData } = await supabase
        .from("invoices")
        .select("*, tenants(full_name), rooms(room_number)")
        .order("due_date", { ascending: false })

      // 3. Fetch expenses
      const { data: expensesData } = await supabase
        .from("expenses")
        .select("*")
        .order("expense_date", { ascending: false })

      // 4. Fetch occupancy status from rooms
      const { data: roomsData } = await supabase
        .from("rooms")
        .select("id, status")
        .eq("is_deleted", false)

      setRentals(rentalsData ? (rentalsData as ExtendedRental[]) : [])
      setInvoices(invoicesData ? (invoicesData as ExtendedInvoice[]) : [])
      setExpenses(expensesData ? expensesData : [])

      if (roomsData) {
        const total = roomsData.length
        const occupied = roomsData.filter((r) => r.status === "occupied").length
        setRoomsCount({ total, occupied })
      } else {
        setRoomsCount({ total: 0, occupied: 0 })
      }

    } catch (err) {
      console.error("Failed to load financials:", err)
      setRentals([])
      setInvoices([])
      setExpenses([])
      setRoomsCount({ total: 0, occupied: 0 })
    } finally {
      setLoading(false)
    }
  }

  // Get last 4 months labels and data
  const getLast4MonthsData = () => {
    const months: { label: string; year: number; month: number; income: number; expense: number }[] = []
    const now = new Date()
    for (let i = 3; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const label = d.toLocaleDateString("id-ID", { month: "short", year: "2-digit" })
      const year = d.getFullYear()
      const month = d.getMonth()
      months.push({ label, year, month, income: 0, expense: 0 })
    }

    invoices.forEach(inv => {
      if (inv.status === "paid" && inv.paid_at) {
        const d = new Date(inv.paid_at)
        const item = months.find(m => m.year === d.getFullYear() && m.month === d.getMonth())
        if (item) {
          item.income += Number(inv.amount)
        }
      }
    })

    expenses.forEach(exp => {
      if (exp.expense_date) {
        const d = new Date(exp.expense_date)
        const item = months.find(m => m.year === d.getFullYear() && m.month === d.getMonth())
        if (item) {
          item.expense += Number(exp.amount)
        }
      }
    })

    return months
  }

  useEffect(() => {
    let active = true
    const timer = setTimeout(() => {
      if (active) {
        fetchData()
      }
    }, 0)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [])

  // Quick Action: Mark Invoice Paid
  const handleMarkPaid = async (invoiceId: string) => {
    const { value: method } = await Swal.fire({
      title: "Metode Pembayaran",
      input: "select",
      inputOptions: {
        "Transfer Bank": "Transfer Bank",
        "Cash": "Cash",
        "QRIS": "QRIS"
      },
      inputValue: "Transfer Bank",
      inputPlaceholder: "Pilih metode pembayaran",
      showCancelButton: true,
      confirmButtonText: "Simpan",
      cancelButtonText: "Batal",
      confirmButtonColor: "#0066cc",
      cancelButtonColor: "#7a7a7a",
      background: "#ffffff",
      color: "#1d1d1f",
      customClass: {
        popup: "rounded-[18px] border border-[#e0e0e0] font-sans shadow-lg p-6 w-[360px]",
        title: "text-[16px] font-semibold text-[#1d1d1f] tracking-tight",
        input: "h-9 rounded-[11px] bg-canvas-parchment border border-[#e0e0e0] text-[13px] px-3 my-3 w-full focus:outline-none focus:ring-1 focus:ring-[#0066cc] focus:border-[#0066cc]",
        confirmButton: "inline-flex items-center justify-center text-[12px] font-normal h-8 px-4 bg-[#0066cc] text-white rounded-full transition-transform active:scale-95 cursor-pointer mx-1",
        cancelButton: "inline-flex items-center justify-center text-[12px] font-normal h-8 px-4 bg-transparent border border-[#e0e0e0] text-[#7a7a7a] rounded-full transition-transform active:scale-95 cursor-pointer hover:bg-[#f5f5f7] hover:text-[#1d1d1f] mx-1"
      },
      buttonsStyling: false
    })
    if (!method) return // cancelled
    
    try {
      const { error } = await supabase
        .from("invoices")
        .update({
          status: "paid",
          payment_method: method || "Transfer Bank",
          paid_at: new Date().toISOString()
        })
        .eq("id", invoiceId)

      if (error) throw error
      toast.success("Tagihan berhasil ditandai Lunas.")
      fetchData()
    } catch (err: unknown) {
      console.error("Failed to pay invoice:", err)
      const errorMsg = err as Error
      toast.error(errorMsg.message || "Gagal mengupdate status.")
    }
  }

  // Quick Action: Terminate lease
  const handleTerminateRental = async (rentalId: string, roomId: string) => {
    const result = await showConfirm(
      "Hentikan Kontrak Sewa",
      "Apakah Anda yakin ingin memberhentikan kontrak sewa ini secara dini? Kamar akan diset menjadi kosong.",
      "Ya, Hentikan",
      "Batal"
    )
    if (!result.isConfirmed) return
    
    try {
      // Update rental status
      const { error: rentalError } = await supabase
        .from("rentals")
        .update({ status: "terminated", updated_at: new Date().toISOString() })
        .eq("id", rentalId)

      if (rentalError) throw rentalError

      // Update room status back to available
      const { error: roomError } = await supabase
        .from("rooms")
        .update({ status: "available" })
        .eq("id", roomId)

      if (roomError) throw roomError

      toast.success("Kontrak sewa dihentikan. Kamar kembali kosong.")
      fetchData()
    } catch (err: unknown) {
      console.error("Failed to terminate lease:", err)
      const errorMsg = err as Error
      toast.error(errorMsg.message || "Gagal memperbarui data.")
    }
  }

  // Delete handlers
  const handleDeleteExpense = async (id: string) => {
    const result = await showConfirm(
      "Hapus Pengeluaran",
      "Apakah Anda yakin ingin menghapus catatan pengeluaran ini secara permanen?",
      "Ya, Hapus",
      "Batal"
    )
    if (!result.isConfirmed) return
    try {
      const { error } = await supabase.from("expenses").delete().eq("id", id)
      if (error) throw error
      toast.success("Pengeluaran dihapus.")
      fetchData()
    } catch (err: unknown) {
      const errorMsg = err as Error
      toast.error(errorMsg.message || "Gagal menghapus.")
    }
  }

  // Calculations for Ringkasan Tab
  const totalIncome = invoices
    .filter((inv) => inv.status === "paid")
    .reduce((sum, inv) => sum + inv.amount, 0)

  const totalOutstanding = invoices
    .filter((inv) => inv.status === "unpaid" || inv.status === "overdue")
    .reduce((sum, inv) => sum + inv.amount, 0)

  const totalExp = expenses.reduce((sum, exp) => sum + exp.amount, 0)
  const netCashFlow = totalIncome - totalExp
  const occupancyPercentage = roomsCount.total > 0 ? Math.round((roomsCount.occupied / roomsCount.total) * 100) : 0

  const monthsData = getLast4MonthsData()
  const maxVal = Math.max(...monthsData.map(m => Math.max(m.income, m.expense)), 1000000)
  const getBarHeight = (value: number) => {
    return (value / maxVal) * 160
  }

  // Filters application
  const filteredRentals = rentals.filter((r) => {
    const name = r.tenants?.full_name || ""
    const room = r.rooms?.room_number || ""
    const matchesSearch = name.toLowerCase().includes(searchQuery.toLowerCase()) || room.includes(searchQuery)
    const matchesStatus = statusFilter === "all" || r.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const filteredInvoices = invoices.filter((inv) => {
    const name = inv.tenants?.full_name || ""
    const room = inv.rooms?.room_number || ""
    const num = inv.invoice_number || ""
    const matchesSearch = name.toLowerCase().includes(searchQuery.toLowerCase()) || room.includes(searchQuery) || num.includes(searchQuery)
    const matchesStatus = statusFilter === "all" || inv.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const filteredExpenses = expenses.filter((exp) => {
    const matchesSearch = exp.description?.toLowerCase().includes(searchQuery.toLowerCase()) || exp.category.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === "all" || exp.category === statusFilter
    return matchesSearch && matchesStatus
  })

  return (
    <div className="space-y-6 text-left font-sans text-ink">
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold tracking-[-0.6px] text-ink leading-tight">
            Keuangan & Transaksi
          </h1>
          <p className="text-[14px] text-ink-muted-48 mt-1">
            Pantau arus kas, tagih penghuni kos, kelola kontrak, dan catat pengeluaran operasional.
          </p>
        </div>
        
        {/* Context-aware CTA button */}
        <div className="flex gap-2">
          {activeTab === "rentals" && (
            <button
              onClick={() => { setSelectedRental(undefined); setIsRentalFormOpen(true) }}
              className="inline-flex items-center justify-center gap-1.5 h-10 px-5 text-[13px] font-medium bg-primary hover:bg-primary/95 text-white rounded-pill shadow-sm transition-all active:scale-95 duration-200"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Kontrak</span>
            </button>
          )}
          {activeTab === "invoices" && (
            <button
              onClick={() => { setSelectedInvoice(undefined); setIsInvoiceFormOpen(true) }}
              className="inline-flex items-center justify-center gap-1.5 h-10 px-5 text-[13px] font-medium bg-primary hover:bg-primary/95 text-white rounded-pill shadow-sm transition-all active:scale-95 duration-200"
            >
              <Plus className="w-4 h-4" />
              <span>Buat Invoice</span>
            </button>
          )}
          {activeTab === "expenses" && (
            <button
              onClick={() => { setSelectedExpense(undefined); setIsExpenseFormOpen(true) }}
              className="inline-flex items-center justify-center gap-1.5 h-10 px-5 text-[13px] font-medium bg-primary hover:bg-primary/95 text-white rounded-pill shadow-sm transition-all active:scale-95 duration-200"
            >
              <Plus className="w-4 h-4" />
              <span>Catat Pengeluaran</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs Switcher - Aura system navigation pills */}
      <div className="flex border-b border-divider-soft gap-6">
        <button
          onClick={() => { setActiveTab("summary"); setStatusFilter("all"); setSearchQuery("") }}
          className={`pb-3 text-[14px] font-semibold transition-all relative ${
            activeTab === "summary" ? "text-primary border-b-2 border-primary" : "text-ink-muted-48 hover:text-ink"
          }`}
        >
          Ringkasan Laporan
        </button>
        <button
          onClick={() => { setActiveTab("rentals"); setStatusFilter("all"); setSearchQuery("") }}
          className={`pb-3 text-[14px] font-semibold transition-all relative ${
            activeTab === "rentals" ? "text-primary border-b-2 border-primary" : "text-ink-muted-48 hover:text-ink"
          }`}
        >
          Kontrak Sewa ({rentals.length})
        </button>
        <button
          onClick={() => { setActiveTab("invoices"); setStatusFilter("all"); setSearchQuery("") }}
          className={`pb-3 text-[14px] font-semibold transition-all relative ${
            activeTab === "invoices" ? "text-primary border-b-2 border-primary" : "text-ink-muted-48 hover:text-ink"
          }`}
        >
          Tagihan / Invoice ({invoices.length})
        </button>
        <button
          onClick={() => { setActiveTab("expenses"); setStatusFilter("all"); setSearchQuery("") }}
          className={`pb-3 text-[14px] font-semibold transition-all relative ${
            activeTab === "expenses" ? "text-primary border-b-2 border-primary" : "text-ink-muted-48 hover:text-ink"
          }`}
        >
          Pengeluaran ({expenses.length})
        </button>
      </div>

      {/* TAB 1: SUMMARY / REPORTS */}
      {activeTab === "summary" && (
        <div className="space-y-6">
          {/* Key Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-canvas border border-hairline p-5 rounded-[18px]">
              <div className="text-[12px] font-bold text-ink-muted-48 uppercase tracking-[0.05em] pl-0.5">Pendapatan Lunas</div>
              <div className="text-[22px] font-extrabold tracking-[-0.5px] mt-2 text-ink flex items-center gap-1.5">
                <TrendingUp className="w-5 h-5 text-emerald-500" />
                Rp {totalIncome.toLocaleString("id-ID")}
              </div>
            </div>
            
            <div className="bg-canvas border border-hairline p-5 rounded-[18px]">
              <div className="text-[12px] font-bold text-ink-muted-48 uppercase tracking-[0.05em] pl-0.5">Belum Terbayar</div>
              <div className="text-[22px] font-extrabold tracking-[-0.5px] mt-2 text-primary flex items-center gap-1.5">
                <Receipt className="w-5 h-5" />
                Rp {totalOutstanding.toLocaleString("id-ID")}
              </div>
            </div>

            <div className="bg-canvas border border-hairline p-5 rounded-[18px]">
              <div className="text-[12px] font-bold text-ink-muted-48 uppercase tracking-[0.05em] pl-0.5">Total Pengeluaran</div>
              <div className="text-[22px] font-extrabold tracking-[-0.5px] mt-2 text-ink flex items-center gap-1.5">
                <TrendingDown className="w-5 h-5 text-rose-500" />
                Rp {totalExp.toLocaleString("id-ID")}
              </div>
            </div>

            <div className="bg-canvas border border-hairline p-5 rounded-[18px]">
              <div className="text-[12px] font-bold text-ink-muted-48 uppercase tracking-[0.05em] pl-0.5">Arus Kas Bersih</div>
              <div className="text-[22px] font-extrabold tracking-[-0.5px] mt-2 text-ink">
                Rp {netCashFlow.toLocaleString("id-ID")}
              </div>
            </div>

            <div className="bg-canvas border border-hairline p-5 rounded-[18px]">
              <div className="text-[12px] font-bold text-ink-muted-48 uppercase tracking-[0.05em] pl-0.5">Tingkat Okupansi</div>
              <div className="text-[22px] font-extrabold tracking-[-0.5px] mt-2 text-ink flex items-center gap-1.5">
                <Building className="w-5 h-5 text-indigo-500" />
                {occupancyPercentage}%
              </div>
            </div>
          </div>

          {/* SVG Graph Section */}
          <div className="bg-canvas border border-hairline p-6 rounded-[18px]">
            <h3 className="font-semibold text-[16px] text-ink mb-6">Grafik Arus Kas (Pendapatan vs Pengeluaran)</h3>
            <div className="h-64 flex items-end justify-between px-4 border-b border-hairline pb-4 pt-10 relative">
              
              {/* Custom Inline SVG Chart */}
              <svg className="w-full h-full" viewBox="0 0 500 200" preserveAspectRatio="none">
                {/* Visual grid lines */}
                <line x1="0" y1="50" x2="500" y2="50" stroke="#f0f0f2" strokeWidth="1" />
                <line x1="0" y1="100" x2="500" y2="100" stroke="#f0f0f2" strokeWidth="1" />
                <line x1="0" y1="150" x2="500" y2="150" stroke="#f0f0f2" strokeWidth="1" />

                {monthsData.map((data, i) => {
                  const xCenter = 62.5 + i * 125
                  const incomeHeight = getBarHeight(data.income)
                  const expenseHeight = getBarHeight(data.expense)
                  
                  return (
                    <g key={i}>
                      {/* Bars - Income */}
                      <rect 
                        x={xCenter - 25} 
                        y={190 - incomeHeight} 
                        width="20" 
                        height={incomeHeight} 
                        rx="3" 
                        fill="#0066cc" 
                        opacity="0.85" 
                      />
                      {/* Bars - Expenses */}
                      <rect 
                        x={xCenter + 5} 
                        y={190 - expenseHeight} 
                        width="20" 
                        height={expenseHeight} 
                        rx="3" 
                        fill="#e11d48" 
                        opacity="0.8" 
                      />
                    </g>
                  )
                })}
              </svg>
            </div>
            
            {/* Month labels under the bars */}
            <div className="flex justify-around mt-2 text-[11px] font-semibold text-ink-muted-48 border-b border-hairline pb-4">
              {monthsData.map((data, i) => (
                <div key={i} className="text-center w-1/4">
                  <div>{data.label}</div>
                  <div className="text-[9px] text-ink-muted-30 font-normal">
                    M: {formatRupiah(data.income)} | K: {formatRupiah(data.expense)}
                  </div>
                </div>
              ))}
            </div>
            
            {/* Legend Labels */}
            <div className="flex justify-center gap-6 mt-4 text-[12px] font-medium text-ink-muted-80">
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded bg-primary opacity-85" />
                <span>Pendapatan Lunas</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded bg-rose-500 opacity-80" />
                <span>Pengeluaran</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FILTER & SEARCH PANEL (for Rentals, Invoices, Expenses) */}
      {activeTab !== "summary" && (
        <div className="p-4 bg-canvas border border-hairline rounded-[18px] flex flex-col md:flex-row gap-4 items-center justify-between shadow-sm">
          {/* Search */}
          <div className="relative w-full md:max-w-md">
            <span className="absolute inset-y-0 left-3.5 flex items-center text-ink-muted-48 pointer-events-none">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder={
                activeTab === "rentals" ? "Cari nama penghuni atau nomor kamar..." :
                activeTab === "invoices" ? "Cari nomor invoice, penghuni atau kamar..." :
                "Cari pengeluaran..."
              }
              value={searchQuery}
              onChange={(e) => startTransition(() => setSearchQuery(e.target.value))}
              className="w-full h-10 pl-10 pr-4 text-[13px] bg-canvas-parchment border border-hairline rounded-[11px] placeholder:text-ink-muted-48 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-colors"
            />
          </div>

          {/* Filter Status */}
          <div className="flex items-center gap-2 self-start md:self-auto overflow-x-auto w-full md:w-auto">
            <span className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[0.05em] mr-2">Filter:</span>
            
            <button
              onClick={() => setStatusFilter("all")}
              className={`px-4 h-8 rounded-pill text-[12px] font-medium transition-all ${
                statusFilter === "all" ? "bg-primary text-white" : "bg-canvas-parchment text-ink-muted-80 hover:bg-hairline"
              }`}
            >
              Semua
            </button>

            {activeTab === "rentals" && (
              <>
                <button
                  onClick={() => setStatusFilter("active")}
                  className={`px-4 h-8 rounded-pill text-[12px] font-medium transition-all ${
                    statusFilter === "active" ? "bg-primary text-white" : "bg-canvas-parchment text-ink-muted-80 hover:bg-hairline"
                  }`}
                >
                  Aktif
                </button>
                <button
                  onClick={() => setStatusFilter("completed")}
                  className={`px-4 h-8 rounded-pill text-[12px] font-medium transition-all ${
                    statusFilter === "completed" ? "bg-primary text-white" : "bg-canvas-parchment text-ink-muted-80 hover:bg-hairline"
                  }`}
                >
                  Selesai
                </button>
              </>
            )}

            {activeTab === "invoices" && (
              <>
                <button
                  onClick={() => setStatusFilter("unpaid")}
                  className={`px-4 h-8 rounded-pill text-[12px] font-medium transition-all ${
                    statusFilter === "unpaid" ? "bg-primary text-white" : "bg-canvas-parchment text-ink-muted-80 hover:bg-hairline"
                  }`}
                >
                  Belum Lunas
                </button>
                <button
                  onClick={() => setStatusFilter("paid")}
                  className={`px-4 h-8 rounded-pill text-[12px] font-medium transition-all ${
                    statusFilter === "paid" ? "bg-primary text-white" : "bg-canvas-parchment text-ink-muted-80 hover:bg-hairline"
                  }`}
                >
                  Lunas
                </button>
              </>
            )}

            {activeTab === "expenses" && (
              <>
                <button
                  onClick={() => setStatusFilter("electricity")}
                  className={`px-4 h-8 rounded-pill text-[12px] font-medium transition-all ${
                    statusFilter === "electricity" ? "bg-primary text-white" : "bg-canvas-parchment text-ink-muted-80 hover:bg-hairline"
                  }`}
                >
                  Listrik
                </button>
                <button
                  onClick={() => setStatusFilter("repair")}
                  className={`px-4 h-8 rounded-pill text-[12px] font-medium transition-all ${
                    statusFilter === "repair" ? "bg-primary text-white" : "bg-canvas-parchment text-ink-muted-80 hover:bg-hairline"
                  }`}
                >
                  Perbaikan
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* TABLE VIEWS */}
      {activeTab !== "summary" && (
        <div className="bg-canvas border border-hairline rounded-[18px] overflow-hidden shadow-sm">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center text-ink-muted-48">
              <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mb-3" />
              <span className="text-[13px]">Memuat data transaksi...</span>
            </div>
          ) : (
            <div className="overflow-x-auto">
              
              {/* TAB 2: RENTALS TABLE */}
              {activeTab === "rentals" && (
                <table className="w-full text-left border-collapse text-[13px]">
                  <thead>
                    <tr className="bg-canvas-parchment/60 border-b border-divider-soft font-semibold text-ink-muted-80 text-[11px] uppercase tracking-[0.05em]">
                      <th className="py-4 px-6">Penghuni & Kamar</th>
                      <th className="py-4 px-6">Awal Sewa</th>
                      <th className="py-4 px-6">Akhir Sewa</th>
                      <th className="py-4 px-6">Harga Bulanan</th>
                      <th className="py-4 px-6">Deposit</th>
                      <th className="py-4 px-6 text-center">Status</th>
                      <th className="py-4 px-6 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-divider-soft">
                    {filteredRentals.map((r) => (
                      <tr key={r.id} className="hover:bg-canvas-parchment/30 transition-colors">
                        <td className="py-4 px-6">
                          <div className="font-semibold text-ink">{r.tenants?.full_name || "Tanpa Nama"}</div>
                          <div className="text-[11px] text-ink-muted-48 mt-0.5 font-medium">Kamar {r.rooms?.room_number || "-"}</div>
                        </td>
                        <td className="py-4 px-6">{new Date(r.start_date).toLocaleDateString("id-ID", { dateStyle: "medium" })}</td>
                        <td className="py-4 px-6">{new Date(r.end_date).toLocaleDateString("id-ID", { dateStyle: "medium" })}</td>
                        <td className="py-4 px-6 font-medium">Rp {r.monthly_price.toLocaleString("id-ID")}</td>
                        <td className="py-4 px-6">Rp {r.deposit_amount.toLocaleString("id-ID")}</td>
                        <td className="py-4 px-6 text-center">
                          <span className={`inline-flex items-center text-[11px] font-semibold px-2.5 py-0.5 rounded-pill border ${
                            r.status === "active" ? "bg-emerald-50 text-emerald-600 border-emerald-100" : "bg-slate-50 text-slate-500 border-slate-100"
                          }`}>
                            {r.status === "active" ? "Aktif" : r.status === "completed" ? "Selesai" : "Terminasi"}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {r.status === "active" && (
                              <button
                                onClick={() => handleTerminateRental(r.id, r.room_id)}
                                className="inline-flex items-center gap-1 px-2.5 h-7 text-[11px] font-medium border border-rose-100 text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-pill transition-all"
                              >
                                Selesaikan Sewa
                              </button>
                            )}
                            <button
                              onClick={() => { setSelectedRental(r); setIsRentalFormOpen(true) }}
                              className="p-1.5 text-ink-muted-48 hover:text-primary hover:bg-canvas-parchment rounded-[8px]"
                            >
                              <FileEdit className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredRentals.length === 0 && (
                      <tr>
                        <td colSpan={7} className="py-10 text-center text-ink-muted-48">Tidak ada data kontrak sewa ditemukan.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}

              {/* TAB 3: INVOICES TABLE */}
              {activeTab === "invoices" && (
                <table className="w-full text-left border-collapse text-[13px]">
                  <thead>
                    <tr className="bg-canvas-parchment/60 border-b border-divider-soft font-semibold text-ink-muted-80 text-[11px] uppercase tracking-[0.05em]">
                      <th className="py-4 px-6">No. Invoice & Kamar</th>
                      <th className="py-4 px-6">Penghuni</th>
                      <th className="py-4 px-6">Periode Tagihan</th>
                      <th className="py-4 px-6">Jumlah</th>
                      <th className="py-4 px-6">Jatuh Tempo</th>
                      <th className="py-4 px-6 text-center">Status</th>
                      <th className="py-4 px-6 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-divider-soft">
                    {filteredInvoices.map((inv) => (
                      <tr key={inv.id} className="hover:bg-canvas-parchment/30 transition-colors">
                        <td className="py-4 px-6">
                          <div className="font-semibold text-ink">{inv.invoice_number}</div>
                          <div className="text-[11px] text-ink-muted-48 mt-0.5">Kamar {inv.rooms?.room_number || "-"}</div>
                        </td>
                        <td className="py-4 px-6 font-medium text-ink">{inv.tenants?.full_name || "Tanpa Nama"}</td>
                        <td className="py-4 px-6 text-[12px] text-ink-muted-80">
                          {new Date(inv.billing_period_start).toLocaleDateString("id-ID", { dateStyle: "short" })} - {new Date(inv.billing_period_end).toLocaleDateString("id-ID", { dateStyle: "short" })}
                        </td>
                        <td className="py-4 px-6 font-semibold">Rp {inv.amount.toLocaleString("id-ID")}</td>
                        <td className="py-4 px-6">{new Date(inv.due_date).toLocaleDateString("id-ID", { dateStyle: "medium" })}</td>
                        <td className="py-4 px-6 text-center">
                          <span className={`inline-flex items-center text-[11px] font-semibold px-2.5 py-0.5 rounded-pill border ${
                            inv.status === "paid" ? "bg-emerald-50 text-emerald-600 border-emerald-100" :
                            inv.status === "unpaid" ? "bg-amber-50 text-amber-600 border-amber-100" :
                            "bg-rose-50 text-rose-600 border-rose-100"
                          }`}>
                            {inv.status === "paid" ? "Lunas" : inv.status === "unpaid" ? "Belum Lunas" : inv.status === "overdue" ? "Terlambat" : "Batal"}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {inv.status === "unpaid" && (
                              <button
                                onClick={() => handleMarkPaid(inv.id)}
                                className="inline-flex items-center gap-1 px-2.5 h-7 text-[11px] font-semibold border border-emerald-100 text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded-pill transition-all"
                              >
                                Tandai Lunas
                              </button>
                            )}
                            <a
                              href={`/admin/keuangan/invoice/${inv.id}/print`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 text-ink-muted-48 hover:text-primary hover:bg-canvas-parchment rounded-[8px]"
                              title="Cetak Invoice"
                            >
                              <Printer className="w-4 h-4" />
                            </a>
                            <button
                              onClick={() => { setSelectedInvoice(inv); setIsInvoiceFormOpen(true) }}
                              className="p-1.5 text-ink-muted-48 hover:text-primary hover:bg-canvas-parchment rounded-[8px]"
                            >
                              <FileEdit className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredInvoices.length === 0 && (
                      <tr>
                        <td colSpan={7} className="py-10 text-center text-ink-muted-48">Tidak ada data invoice ditemukan.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}

              {/* TAB 4: EXPENSES TABLE */}
              {activeTab === "expenses" && (
                <table className="w-full text-left border-collapse text-[13px]">
                  <thead>
                    <tr className="bg-canvas-parchment/60 border-b border-divider-soft font-semibold text-ink-muted-80 text-[11px] uppercase tracking-[0.05em]">
                      <th className="py-4 px-6">Kategori</th>
                      <th className="py-4 px-6">Deskripsi</th>
                      <th className="py-4 px-6">Tanggal</th>
                      <th className="py-4 px-6">Jumlah</th>
                      <th className="py-4 px-6 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-divider-soft">
                    {filteredExpenses.map((exp) => (
                      <tr key={exp.id} className="hover:bg-canvas-parchment/30 transition-colors">
                        <td className="py-4 px-6">
                          <span className="font-semibold text-ink uppercase text-[11px] bg-canvas-parchment border border-hairline px-2 py-0.5 rounded-[4px]">
                            {exp.category === "electricity" ? "Listrik" :
                             exp.category === "water" ? "Air" :
                             exp.category === "salary" ? "Gaji" :
                             exp.category === "repair" ? "Perbaikan" : "Lainnya"}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-ink-muted-80">{exp.description || "-"}</td>
                        <td className="py-4 px-6">{new Date(exp.expense_date).toLocaleDateString("id-ID", { dateStyle: "medium" })}</td>
                        <td className="py-4 px-6 font-semibold text-rose-600">Rp {exp.amount.toLocaleString("id-ID")}</td>
                        <td className="py-4 px-6 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => { setSelectedExpense(exp); setIsExpenseFormOpen(true) }}
                              className="p-1.5 text-ink-muted-48 hover:text-primary hover:bg-canvas-parchment rounded-[8px]"
                            >
                              <FileEdit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteExpense(exp.id)}
                              className="p-1.5 text-ink-muted-48 hover:text-rose-600 hover:bg-canvas-parchment rounded-[8px]"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredExpenses.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-10 text-center text-ink-muted-48">Tidak ada data pengeluaran ditemukan.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}

            </div>
          )}
        </div>
      )}

      {/* RENTAL AGREEMENT FORM MODAL */}
      {isRentalFormOpen && (
        <RentalForm
          rental={selectedRental}
          onClose={() => setIsRentalFormOpen(false)}
          onSuccess={() => { setIsRentalFormOpen(false); fetchData() }}
        />
      )}

      {/* INVOICE BILLING FORM MODAL */}
      {isInvoiceFormOpen && (
        <InvoiceForm
          invoice={selectedInvoice}
          onClose={() => setIsInvoiceFormOpen(false)}
          onSuccess={() => { setIsInvoiceFormOpen(false); fetchData() }}
        />
      )}

      {/* OPERATIONAL EXPENSE FORM MODAL */}
      {isExpenseFormOpen && (
        <ExpenseForm
          expense={selectedExpense}
          onClose={() => setIsExpenseFormOpen(false)}
          onSuccess={() => { setIsExpenseFormOpen(false); fetchData() }}
        />
      )}

    </div>
  )
}
