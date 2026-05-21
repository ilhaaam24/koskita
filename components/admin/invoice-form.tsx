"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { X } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import Portal from "@/components/admin/portal"
import { type Invoice, type InvoiceStatus } from "@/types/database"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"

// Type extensions for nested data fetched from rentals relation
interface RentalWithInfo {
  id: string
  tenant_id: string
  room_id: string
  monthly_price: number
  tenants: {
    full_name: string
  }
  rooms: {
    room_number: string
    name: string
  }
}

const invoiceFormSchema = z.object({
  rental_id: z.string().uuid({ message: "Pilih kontrak sewa yang aktif." }),
  invoice_number: z.string().min(3, { message: "Nomor invoice minimal 3 karakter." }),
  amount: z.number().min(1, { message: "Jumlah tagihan minimal Rp 1." }),
  due_date: z.string().min(1, { message: "Tanggal jatuh tempo harus diisi." }),
  billing_period_start: z.string().min(1, { message: "Awal periode billing harus diisi." }),
  billing_period_end: z.string().min(1, { message: "Akhir periode billing harus diisi." }),
  status: z.enum(["unpaid", "paid", "overdue", "cancelled"]),
  payment_method: z.string().optional(),
  notes: z.string().optional()
})

interface InvoiceFormValues {
  rental_id: string
  invoice_number: string
  amount: number
  due_date: string
  billing_period_start: string
  billing_period_end: string
  status: InvoiceStatus
  payment_method?: string
  notes?: string
}

interface InvoiceFormProps {
  invoice?: Invoice
  onClose: () => void
  onSuccess: () => void
}

export default function InvoiceForm({ invoice, onClose, onSuccess }: InvoiceFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [rentals, setRentals] = useState<RentalWithInfo[]>([])
  const supabase = createClient()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors }
  } = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceFormSchema),
    defaultValues: {
      rental_id: invoice?.rental_id || "",
      invoice_number: invoice?.invoice_number || `INV-${Date.now().toString().slice(-6)}`,
      amount: invoice?.amount || 0,
      due_date: invoice?.due_date ? invoice.due_date.substring(0, 10) : "",
      billing_period_start: invoice?.billing_period_start ? invoice.billing_period_start.substring(0, 10) : "",
      billing_period_end: invoice?.billing_period_end ? invoice.billing_period_end.substring(0, 10) : "",
      status: invoice?.status || "unpaid",
      payment_method: invoice?.payment_method || "",
      notes: invoice?.notes || ""
    }
  })

  const selectedRentalId = watch("rental_id")

  // Load active rentals for select dropdown
  useEffect(() => {
    const loadRentals = async () => {
      try {
        const { data, error } = await supabase
          .from("rentals")
          .select("id, tenant_id, room_id, monthly_price, tenants(full_name), rooms(room_number, name)")
          .eq("status", "active")
        
        if (error) throw error
        if (data) setRentals(data as unknown as RentalWithInfo[])
      } catch (err) {
        console.error("Failed to load active rentals:", err)
      }
    }
    loadRentals()
  }, [supabase])

  // Prefill invoice details when rental is selected
  useEffect(() => {
    if (selectedRentalId && !invoice) {
      const rental = rentals.find((r) => r.id === selectedRentalId)
      if (rental) {
        setValue("amount", rental.monthly_price)
        
        // Auto fill billing period (default current month)
        const today = new Date()
        const firstDay = new Date(today.getFullYear(), today.getMonth(), 1)
        const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0)
        const due = new Date(today.getFullYear(), today.getMonth(), 10) // 10th of the month

        setValue("billing_period_start", firstDay.toISOString().substring(0, 10))
        setValue("billing_period_end", lastDay.toISOString().substring(0, 10))
        setValue("due_date", due.toISOString().substring(0, 10))
      }
    }
  }, [selectedRentalId, rentals, setValue, invoice])

  const onSubmit = async (values: InvoiceFormValues) => {
    setIsSubmitting(true)
    try {
      const rental = rentals.find((r) => r.id === values.rental_id)
      
      // We must get tenant_id and room_id from rental context to complete DB insert
      let tenantId = invoice?.tenant_id
      let roomId = invoice?.room_id

      if (!invoice) {
        if (!rental) {
          throw new Error("Pilih kontrak sewa yang valid.")
        }
        tenantId = rental.tenant_id
        roomId = rental.room_id
      }

      if (invoice) {
        // Edit Invoice
        const { error } = await supabase
          .from("invoices")
          .update({
            rental_id: values.rental_id,
            amount: values.amount,
            due_date: values.due_date,
            billing_period_start: values.billing_period_start,
            billing_period_end: values.billing_period_end,
            status: values.status,
            payment_method: values.payment_method || null,
            notes: values.notes || null,
            paid_at: values.status === "paid" ? new Date().toISOString() : null
          })
          .eq("id", invoice.id)

        if (error) throw error
        toast.success("Invoice tagihan berhasil diperbarui.")
      } else {
        // Create new invoice
        const { error } = await supabase
          .from("invoices")
          .insert([
            {
              rental_id: values.rental_id,
              tenant_id: tenantId,
              room_id: roomId,
              invoice_number: values.invoice_number,
              amount: values.amount,
              due_date: values.due_date,
              billing_period_start: values.billing_period_start,
              billing_period_end: values.billing_period_end,
              status: values.status,
              payment_method: values.payment_method || null,
              notes: values.notes || null,
              paid_at: values.status === "paid" ? new Date().toISOString() : null
            }
          ])

        if (error) throw error
        toast.success("Invoice tagihan baru berhasil dibuat.")
      }
      onSuccess()
    } catch (error: unknown) {
      console.error("Error saving invoice:", error)
      const err = error as Error
      toast.error(err.message || "Gagal menyimpan tagihan.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Portal>
      <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
        <div className="bg-canvas border border-hairline rounded-[18px] w-full max-w-3/6 max-h-[90vh] overflow-y-auto flex flex-col text-left">
          {/* Header */}
          <div className="p-6 border-b border-divider-soft flex items-center justify-between">
            <h3 className="font-semibold text-[17px] tracking-[-0.374px] text-ink">
              {invoice ? "Edit Tagihan" : "Buat Tagihan (Invoice) Baru"}
            </h3>
            <button onClick={onClose} className="p-1 text-ink-muted-48 hover:text-ink transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5 text-[14px]">
            {/* Rental Selection */}
            <div className="space-y-1.5">
              <Label htmlFor="rental_id" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[0.05em] pl-1">Kontrak Sewa Aktif *</Label>
              <Select defaultValue={watch("rental_id")} onValueChange={(val) => setValue("rental_id", val)}>
                <SelectTrigger className="h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none text-left">
                  <SelectValue placeholder="Pilih Kontrak" />
                </SelectTrigger>
                <SelectContent className="rounded-[11px] border-hairline bg-canvas">
                  {rentals.map((r) => (
                    <SelectItem key={r.id} value={r.id}>
                      Kamar {r.rooms?.room_number} - {r.tenants?.full_name} (Rp {r.monthly_price.toLocaleString("id-ID")}/bln)
                    </SelectItem>
                  ))}
                  {rentals.length === 0 && (
                    <div className="p-2 text-center text-xs text-ink-muted-48">Tidak ada sewa aktif untuk ditagih</div>
                  )}
                </SelectContent>
              </Select>
              {errors.rental_id && <p className="text-xs text-primary">{errors.rental_id.message}</p>}
            </div>

            {/* Invoice Number & Amount */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="invoice_number" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[0.05em] pl-1">Nomor Invoice *</Label>
                <Input
                  id="invoice_number"
                  placeholder="INV-XXXXXX"
                  {...register("invoice_number")}
                  className="h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none"
                />
                {errors.invoice_number && <p className="text-xs text-primary">{errors.invoice_number.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="amount" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[0.05em] pl-1">Jumlah Tagihan (Rp) *</Label>
                <Input
                  id="amount"
                  type="number"
                  {...register("amount", { valueAsNumber: true })}
                  className="h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none"
                />
                {errors.amount && <p className="text-xs text-primary">{errors.amount.message}</p>}
              </div>
            </div>

            {/* Billing Period Start & End */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="billing_period_start" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[0.05em] pl-1">Periode Mulai *</Label>
                <Input
                  id="billing_period_start"
                  type="date"
                  {...register("billing_period_start")}
                  className="h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none"
                />
                {errors.billing_period_start && <p className="text-xs text-primary">{errors.billing_period_start.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="billing_period_end" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[0.05em] pl-1">Periode Selesai *</Label>
                <Input
                  id="billing_period_end"
                  type="date"
                  {...register("billing_period_end")}
                  className="h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none"
                />
                {errors.billing_period_end && <p className="text-xs text-primary">{errors.billing_period_end.message}</p>}
              </div>
            </div>

            {/* Due Date & Status */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="due_date" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[0.05em] pl-1">Jatuh Tempo *</Label>
                <Input
                  id="due_date"
                  type="date"
                  {...register("due_date")}
                  className="h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none"
                />
                {errors.due_date && <p className="text-xs text-primary">{errors.due_date.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="status" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[0.05em] pl-1">Status Pembayaran</Label>
                <Select defaultValue={watch("status")} onValueChange={(val) => setValue("status", val as InvoiceStatus)}>
                  <SelectTrigger className="h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none text-left">
                    <SelectValue placeholder="Pilih Status" />
                  </SelectTrigger>
                  <SelectContent className="rounded-[11px] border-hairline bg-canvas">
                    <SelectItem value="unpaid">Belum Lunas</SelectItem>
                    <SelectItem value="paid">Lunas</SelectItem>
                    <SelectItem value="overdue">Terlambat</SelectItem>
                    <SelectItem value="cancelled">Dibatalkan</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Payment Method */}
            <div className="space-y-1.5">
              <Label htmlFor="payment_method" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[0.05em] pl-1">Metode Pembayaran (Bila Lunas)</Label>
              <Select defaultValue={watch("payment_method")} onValueChange={(val) => setValue("payment_method", val)}>
                <SelectTrigger className="h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none text-left">
                  <SelectValue placeholder="Pilih Metode" />
                </SelectTrigger>
                <SelectContent className="rounded-[11px] border-hairline bg-canvas">
                  <SelectItem value="Transfer Bank">Transfer Bank (BCA / Mandiri)</SelectItem>
                  <SelectItem value="Cash">Tunai / Cash</SelectItem>
                  <SelectItem value="QRIS">QRIS / E-Wallet</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Notes */}
            <div className="space-y-1.5">
              <Label htmlFor="notes" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[0.05em] pl-1">Keterangan / Catatan</Label>
              <Textarea
                id="notes"
                rows={2}
                placeholder="Tuliskan catatan pembayaran..."
                {...register("notes")}
                className="rounded-[11px] bg-canvas-parchment border border-hairline shadow-none"
              />
            </div>

            {/* Footer Actions */}
            <div className="flex items-center justify-end gap-2 border-t border-divider-soft pt-4">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center text-[13px] font-normal h-9 px-4 bg-canvas border border-hairline text-ink-muted-80 rounded-[11px] transition-colors hover:bg-canvas-parchment hover:text-ink active:scale-95"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center justify-center text-[13px] font-normal h-9 px-5 bg-primary hover:bg-primary/95 text-white rounded-pill transition-transform active:scale-95"
              >
                {isSubmitting ? "Memproses..." : "Buat Tagihan"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Portal>
  )
}
