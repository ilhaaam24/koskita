"use client"

import { useEffect, useState, use } from "react"
import { useRouter } from "next/navigation"
import { Printer, ArrowLeft, Check, AlertCircle } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { formatRupiah } from "@/lib/utils"
import { SITE_CONFIG } from "@/lib/constants"
import { Skeleton } from "@/components/ui/skeleton"

interface InvoicePrintData {
  id: string
  invoice_number: string
  amount: number
  due_date: string
  billing_period_start: string
  billing_period_end: string
  status: "unpaid" | "paid" | "overdue" | "cancelled"
  paid_at: string | null
  payment_method: string | null
  notes: string | null
  tenants: {
    full_name: string
    phone: string
    email: string | null
    origin_address: string | null
  } | null
  rooms: {
    room_number: string
    name: string
    price: number
    floor: number | null
  } | null
  rentals: {
    deposit_amount: number
    start_date: string
    end_date: string
  } | null
}

interface PageProps {
  params: Promise<{ id: string }>
}

export default function InvoicePrintPage({ params }: PageProps) {
  const resolvedParams = use(params)
  const id = resolvedParams.id
  const router = useRouter()
  const [invoice, setInvoice] = useState<InvoicePrintData | null>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    const fetchInvoiceDetails = async () => {
      setLoading(true)
      try {
        const { data, error } = await supabase
          .from("invoices")
          .select(`
            id,
            invoice_number,
            amount,
            due_date,
            billing_period_start,
            billing_period_end,
            status,
            paid_at,
            payment_method,
            notes,
            tenants (full_name, phone, email, origin_address),
            rooms (room_number, name, price, floor),
            rentals (deposit_amount, start_date, end_date)
          `)
          .eq("id", id)
          .single()

        if (error) throw error
        setInvoice(data as any)
      } catch (err) {
        console.error("Failed to fetch invoice for printing:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchInvoiceDetails()
  }, [id, supabase])

  // Automatically trigger print when data is loaded
  useEffect(() => {
    if (!loading && invoice) {
      const timer = setTimeout(() => {
        window.print()
      }, 1000) // 1s delay to ensure rendering is fully completed
      return () => clearTimeout(timer)
    }
  }, [loading, invoice])

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="w-full max-w-[800px] bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm space-y-6">
          <div className="flex justify-between items-center pb-6 border-b border-slate-100">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-6 w-32" />
          </div>
          <div className="grid grid-cols-2 gap-8 py-4">
            <div className="space-y-3">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-32" />
            </div>
            <div className="space-y-3">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
          <Skeleton className="h-32 w-full rounded-xl" />
          <div className="flex justify-end pt-4">
            <Skeleton className="h-6 w-32" />
          </div>
        </div>
      </div>
    )
  }

  if (!invoice) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mb-4" />
        <h2 className="text-xl font-bold text-slate-800">Invoice Tidak Ditemukan</h2>
        <p className="text-slate-500 text-sm mt-1 mb-6">Data tagihan tidak dapat dimuat atau telah dihapus.</p>
        <button
          onClick={() => router.push("/admin/keuangan")}
          className="inline-flex items-center gap-2 px-5 h-10 text-[13px] font-medium bg-primary text-white rounded-full hover:bg-primary/95 transition-transform active:scale-95 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Laporan Keuangan
        </button>
      </div>
    )
  }

  const invoiceDate = new Date(invoice.billing_period_start).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric"
  })

  const dueDate = new Date(invoice.due_date).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric"
  })

  const billingPeriod = `${new Date(invoice.billing_period_start).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })} - ${new Date(invoice.billing_period_end).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}`

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 relative text-left">
      
      {/* Stylesheet injector for print styles */}
      <style jsx global>{`
        @media print {
          /* Force white background and hide layout frame */
          body, .min-h-screen, .bg-slate-50, main {
            background-color: white !important;
            background: white !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          aside, header, nav, footer, .no-print {
            display: none !important;
          }
          .print-content {
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
          }
          /* Ensure colors print correctly */
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>

      {/* Top Floating Control Bar (No Print) */}
      <div className="max-w-[800px] mx-auto mb-6 flex items-center justify-between no-print bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
        <button
          onClick={() => window.close()}
          className="inline-flex items-center justify-center gap-1.5 h-9 px-4 text-[12px] font-medium border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl transition-all cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Tutup Halaman</span>
        </button>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center justify-center gap-1.5 h-9 px-4 text-[12px] font-medium bg-primary hover:bg-primary/95 text-white rounded-xl shadow-sm transition-all active:scale-95 cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>Cetak PDF</span>
        </button>
      </div>

      {/* Printable Invoice Container */}
      <div className="print-content max-w-[800px] mx-auto bg-white rounded-3xl p-8 md:p-12 border border-slate-200/80 shadow-sm relative font-sans text-slate-800 leading-normal">
        
        {/* Decorative branding stripe (No Print) */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-primary rounded-t-3xl no-print" />

        {/* Invoice Header */}
        <div className="flex flex-col sm:flex-row justify-between gap-6 pb-8 border-b border-slate-100">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 font-heading">
              AURA PREMIUM HOUSE
            </h1>
            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
              {SITE_CONFIG.address}<br />
              WhatsApp: {SITE_CONFIG.phone} &bull; Email: {SITE_CONFIG.email}
            </p>
          </div>
          <div className="sm:text-right shrink-0">
            <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3 shadow-sm border border-transparent">
              {invoice.status === "paid" ? (
                <span className="bg-emerald-50 text-emerald-600 border-emerald-100 px-3 py-0.5 rounded-full inline-flex items-center gap-1">
                  <Check className="w-3 h-3" /> Lunas
                </span>
              ) : invoice.status === "overdue" ? (
                <span className="bg-rose-50 text-rose-600 border-rose-100 px-3 py-0.5 rounded-full inline-flex items-center gap-1">
                  Terlambat
                </span>
              ) : (
                <span className="bg-amber-50 text-amber-600 border-amber-100 px-3 py-0.5 rounded-full inline-flex items-center gap-1">
                  Belum Lunas
                </span>
              )}
            </div>
            <p className="text-xl font-bold text-slate-800 tracking-tight">{invoice.invoice_number}</p>
            <p className="text-[11px] text-slate-400 mt-1">Tanggal Tagihan: {invoiceDate}</p>
          </div>
        </div>

        {/* Client & Billing Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-8 text-xs border-b border-slate-100">
          <div>
            <h3 className="font-bold text-[10px] text-slate-400 uppercase tracking-wider mb-3">Tagihan Kepada:</h3>
            <p className="font-bold text-sm text-slate-800 leading-tight mb-1.5">{invoice.tenants?.full_name}</p>
            <p className="text-slate-500 space-y-1">
              Kamar {invoice.rooms?.room_number || "-"} &bull; {invoice.rooms?.name || "Kamar Kos"}<br />
              Telepon: {invoice.tenants?.phone}<br />
              Email: {invoice.tenants?.email || "-"}
            </p>
          </div>
          <div>
            <h3 className="font-bold text-[10px] text-slate-400 uppercase tracking-wider mb-3">Detail Tagihan:</h3>
            <table className="w-full text-left">
              <tbody className="divide-y divide-slate-100/50">
                <tr>
                  <td className="py-1.5 pr-4 text-slate-400">Periode Sewa</td>
                  <td className="py-1.5 font-medium text-slate-800 text-right">{billingPeriod}</td>
                </tr>
                <tr>
                  <td className="py-1.5 pr-4 text-slate-400">Jatuh Tempo</td>
                  <td className="py-1.5 font-medium text-slate-800 text-right">{dueDate}</td>
                </tr>
                {invoice.status === "paid" && (
                  <>
                    <tr>
                      <td className="py-1.5 pr-4 text-slate-400">Metode Bayar</td>
                      <td className="py-1.5 font-medium text-slate-800 text-right">{invoice.payment_method || "-"}</td>
                    </tr>
                    {invoice.paid_at && (
                      <tr>
                        <td className="py-1.5 pr-4 text-slate-400">Tanggal Lunas</td>
                        <td className="py-1.5 font-medium text-slate-800 text-right">
                          {new Date(invoice.paid_at).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}
                        </td>
                      </tr>
                    )}
                  </>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Invoice Itemized Table */}
        <div className="py-8">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                <th className="pb-3 w-[60%]">Deskripsi Layanan</th>
                <th className="pb-3 text-center">Durasi</th>
                <th className="pb-3 text-right">Harga Satuan</th>
                <th className="pb-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-600">
              <tr>
                <td className="py-4">
                  <div className="font-semibold text-slate-800">Biaya Sewa Kamar</div>
                  <div className="text-[11px] text-slate-400 mt-1">
                    Sewa bulanan Kamar {invoice.rooms?.room_number || "-"} ({invoice.rooms?.name || "Kamar Kos"})
                  </div>
                </td>
                <td className="py-4 text-center">1 Bulan</td>
                <td className="py-4 text-right">{formatRupiah(invoice.amount)}</td>
                <td className="py-4 text-right font-semibold text-slate-800">{formatRupiah(invoice.amount)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Totals Section */}
        <div className="py-6 border-t border-slate-200 flex justify-end">
          <div className="w-[300px] text-xs space-y-3">
            <div className="flex justify-between text-slate-500">
              <span>Subtotal</span>
              <span>{formatRupiah(invoice.amount)}</span>
            </div>
            <div className="flex justify-between text-slate-500 border-b border-slate-100 pb-3">
              <span>Pajak (0%) & Biaya Admin</span>
              <span>Rp 0</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-slate-900 pt-1">
              <span>Total Tagihan</span>
              <span className="text-primary text-base font-extrabold">{formatRupiah(invoice.amount)}</span>
            </div>
          </div>
        </div>

        {/* Bottom Notes & Bank Details */}
        <div className="pt-8 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-6 text-[11px] text-slate-400">
          <div>
            <h4 className="font-bold text-slate-500 uppercase tracking-wider mb-2 text-[9px]">Instruksi Pembayaran:</h4>
            <p className="leading-relaxed">
              Pembayaran sewa dapat ditransfer langsung ke Rekening Resmi Pengelola Kos:<br />
              <strong className="text-slate-600">Bank Central Asia (BCA)</strong> &bull; Rek: <strong className="text-slate-600">8040-123-456</strong><br />
              <strong className="text-slate-600">Bank Mandiri</strong> &bull; Rek: <strong className="text-slate-600">137-00-1234567-8</strong><br />
              a.n. <strong className="text-slate-600">AURA PREMIUM HOUSE</strong>
            </p>
          </div>
          <div>
            <h4 className="font-bold text-slate-500 uppercase tracking-wider mb-2 text-[9px]">Catatan Penting:</h4>
            <p className="leading-relaxed">
              Setelah melakukan transfer, mohon unggah bukti pembayaran melalui sistem atau kirimkan konfirmasi melalui WhatsApp Admin di {SITE_CONFIG.phone} untuk validasi pelunasan invoice. Terima kasih.
            </p>
          </div>
        </div>

        {/* Footer Signature */}
        <div className="flex justify-between items-end mt-16 pt-8 border-t border-slate-100 text-[10px] text-slate-400">
          <div>
            <p>Halaman ini merupakan tanda bukti invoice resmi yang diterbitkan secara elektronik.</p>
            <p className="mt-1">Aura Premium House &copy; {new Date().getFullYear()}. All Rights Reserved.</p>
          </div>
          <div className="text-center w-[160px] border-t border-slate-200 pt-2 shrink-0">
            <p className="font-semibold text-slate-500">Pengelola Aura</p>
          </div>
        </div>

      </div>
    </div>
  )
}
