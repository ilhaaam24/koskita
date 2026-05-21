"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { X } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import Portal from "@/components/admin/portal"
import { type Rental, type RentalStatus, type Tenant, type Room } from "@/types/database"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"

const rentalFormSchema = z.object({
  tenant_id: z.string().uuid({ message: "Pilih penghuni yang valid." }),
  room_id: z.string().uuid({ message: "Pilih kamar yang valid." }),
  start_date: z.string().min(1, { message: "Tanggal mulai harus diisi." }),
  end_date: z.string().min(1, { message: "Tanggal selesai harus diisi." }),
  duration_months: z.number().min(1, { message: "Durasi minimal 1 bulan." }),
  monthly_price: z.number().min(1, { message: "Harga sewa minimal Rp 1." }),
  deposit_amount: z.number().min(0, { message: "Deposit minimal Rp 0." }),
  status: z.enum(["active", "completed", "terminated"]),
  notes: z.string().optional()
})

interface RentalFormValues {
  tenant_id: string
  room_id: string
  start_date: string
  end_date: string
  duration_months: number
  monthly_price: number
  deposit_amount: number
  status: RentalStatus
  notes?: string
}

interface RentalFormProps {
  rental?: Rental
  onClose: () => void
  onSuccess: () => void
}

export default function RentalForm({ rental, onClose, onSuccess }: RentalFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [tenants, setTenants] = useState<Tenant[]>([])
  const [rooms, setRooms] = useState<Room[]>([])
  const supabase = createClient()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors }
  } = useForm<RentalFormValues>({
    resolver: zodResolver(rentalFormSchema),
    defaultValues: {
      tenant_id: rental?.tenant_id || "",
      room_id: rental?.room_id || "",
      start_date: rental?.start_date ? rental.start_date.substring(0, 10) : "",
      end_date: rental?.end_date ? rental.end_date.substring(0, 10) : "",
      duration_months: rental?.duration_months || 1,
      monthly_price: rental?.monthly_price || 0,
      deposit_amount: rental?.deposit_amount || 0,
      status: rental?.status || "active",
      notes: rental?.notes || ""
    }
  })

  const selectedRoomId = watch("room_id")
  const startDate = watch("start_date")
  const durationMonths = watch("duration_months")

  // Load lists of tenants and rooms
  useEffect(() => {
    const loadData = async () => {
      try {
        // Load active/all tenants
        const { data: tenantData } = await supabase
          .from("tenants")
          .select("*")
          .eq("status", "active")
          .order("full_name")
        if (tenantData) setTenants(tenantData)

        // Load available rooms (plus the current rented room if editing)
        const query = supabase.from("rooms").select("*").eq("is_deleted", false)
        
        if (rental) {
          // If editing, load both available rooms and the currently assigned room
          const { data: roomData } = await query
          if (roomData) setRooms(roomData)
        } else {
          // If creating new, only load available rooms (unless we want to allow overriding)
          const { data: roomData } = await query.eq("status", "available")
          if (roomData) setRooms(roomData)
        }
      } catch (err) {
        console.error("Failed to load rental form dependencies:", err)
      }
    }
    loadData()
  }, [supabase, rental])

  // Prefill price when room is selected
  useEffect(() => {
    if (selectedRoomId && !rental) {
      const room = rooms.find((r) => r.id === selectedRoomId)
      if (room) {
        setValue("monthly_price", room.price)
      }
    }
  }, [selectedRoomId, rooms, setValue, rental])

  // Auto calculate end date from start date and duration
  useEffect(() => {
    if (startDate && durationMonths > 0) {
      const start = new Date(startDate)
      start.setMonth(start.getMonth() + durationMonths)
      setValue("end_date", start.toISOString().substring(0, 10))
    }
  }, [startDate, durationMonths, setValue])

  const onSubmit = async (values: RentalFormValues) => {
    setIsSubmitting(true)
    try {
      if (rental) {
        // Edit Rental Agreement
        const { error } = await supabase
          .from("rentals")
          .update({
            tenant_id: values.tenant_id,
            room_id: values.room_id,
            start_date: values.start_date,
            end_date: values.end_date,
            duration_months: values.duration_months,
            monthly_price: values.monthly_price,
            deposit_amount: values.deposit_amount,
            status: values.status,
            notes: values.notes || null,
            updated_at: new Date().toISOString()
          })
          .eq("id", rental.id)

        if (error) throw error

        // Sync room status in database
        const targetRoomStatus = values.status === "active" ? "occupied" : "available"
        await supabase
          .from("rooms")
          .update({ status: targetRoomStatus })
          .eq("id", values.room_id)

        // If room changed, make the old room available
        if (rental.room_id !== values.room_id) {
          await supabase
            .from("rooms")
            .update({ status: "available" })
            .eq("id", rental.room_id)
        }

        toast.success("Kontrak sewa berhasil diperbarui.")
      } else {
        // Create new rental
        const { error } = await supabase
          .from("rentals")
          .insert([
            {
              tenant_id: values.tenant_id,
              room_id: values.room_id,
              start_date: values.start_date,
              end_date: values.end_date,
              duration_months: values.duration_months,
              monthly_price: values.monthly_price,
              deposit_amount: values.deposit_amount,
              status: values.status,
              notes: values.notes || null
            }
          ])

        if (error) throw error

        // Automatically set room to occupied
        if (values.status === "active") {
          await supabase
            .from("rooms")
            .update({ status: "occupied" })
            .eq("id", values.room_id)
        }

        toast.success("Kontrak sewa baru berhasil dibuat.")
      }
      onSuccess()
    } catch (error: unknown) {
      console.error("Error saving rental:", error)
      const err = error as Error
      toast.error(err.message || "Gagal menyimpan data sewa.")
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
              {rental ? "Edit Kontrak Sewa" : "Mulai Kontrak Sewa Baru"}
            </h3>
            <button onClick={onClose} className="p-1 text-ink-muted-48 hover:text-ink transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5 text-[14px]">
            {/* Tenant Select */}
            <div className="space-y-1.5">
              <Label htmlFor="tenant_id" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[0.05em] pl-1">Penghuni Kos *</Label>
              <Select defaultValue={watch("tenant_id")} onValueChange={(val) => setValue("tenant_id", val)}>
                <SelectTrigger className="h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none text-left">
                  <SelectValue placeholder="Pilih Penghuni" />
                </SelectTrigger>
                <SelectContent className="rounded-[11px] border-hairline bg-canvas">
                  {tenants.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.full_name} ({t.phone})
                    </SelectItem>
                  ))}
                  {tenants.length === 0 && (
                    <div className="p-2 text-center text-xs text-ink-muted-48">Tidak ada penghuni aktif</div>
                  )}
                </SelectContent>
              </Select>
              {errors.tenant_id && <p className="text-xs text-primary">{errors.tenant_id.message}</p>}
            </div>

            {/* Room Select */}
            <div className="space-y-1.5">
              <Label htmlFor="room_id" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[0.05em] pl-1">Kamar Yang Dipilih *</Label>
              <Select defaultValue={watch("room_id")} onValueChange={(val) => setValue("room_id", val)}>
                <SelectTrigger className="h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none text-left">
                  <SelectValue placeholder="Pilih Kamar" />
                </SelectTrigger>
                <SelectContent className="rounded-[11px] border-hairline bg-canvas">
                  {rooms.map((r) => (
                    <SelectItem key={r.id} value={r.id}>
                      Nomor {r.room_number} - {r.name} (Rp {r.price.toLocaleString("id-ID")}/bln)
                    </SelectItem>
                  ))}
                  {rooms.length === 0 && (
                    <div className="p-2 text-center text-xs text-ink-muted-48">Tidak ada kamar kosong yang tersedia</div>
                  )}
                </SelectContent>
              </Select>
              {errors.room_id && <p className="text-xs text-primary">{errors.room_id.message}</p>}
            </div>

            {/* Row 1: Start Date & Duration */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="start_date" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[0.05em] pl-1">Mulai Sewa *</Label>
                <Input
                  id="start_date"
                  type="date"
                  {...register("start_date")}
                  className="h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none"
                />
                {errors.start_date && <p className="text-xs text-primary">{errors.start_date.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="duration_months" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[0.05em] pl-1">Durasi (Bulan) *</Label>
                <Input
                  id="duration_months"
                  type="number"
                  {...register("duration_months", { valueAsNumber: true })}
                  className="h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none"
                />
                {errors.duration_months && <p className="text-xs text-primary">{errors.duration_months.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="end_date" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[0.05em] pl-1">Selesai Sewa *</Label>
                <Input
                  id="end_date"
                  type="date"
                  {...register("end_date")}
                  className="h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none"
                />
                {errors.end_date && <p className="text-xs text-primary">{errors.end_date.message}</p>}
              </div>
            </div>

            {/* Row 2: Monthly Price & Deposit */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="monthly_price" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[0.05em] pl-1">Sewa Per Bulan (Rp) *</Label>
                <Input
                  id="monthly_price"
                  type="number"
                  {...register("monthly_price", { valueAsNumber: true })}
                  className="h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none"
                />
                {errors.monthly_price && <p className="text-xs text-primary">{errors.monthly_price.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="deposit_amount" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[0.05em] pl-1">Uang Deposit (Rp) *</Label>
                <Input
                  id="deposit_amount"
                  type="number"
                  {...register("deposit_amount", { valueAsNumber: true })}
                  className="h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none"
                />
                {errors.deposit_amount && <p className="text-xs text-primary">{errors.deposit_amount.message}</p>}
              </div>
            </div>

            {/* Status Select */}
            <div className="space-y-1.5">
              <Label htmlFor="status" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[0.05em] pl-1">Status Kontrak</Label>
              <Select defaultValue={watch("status")} onValueChange={(val) => setValue("status", val as RentalStatus)}>
                <SelectTrigger className="h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none text-left">
                  <SelectValue placeholder="Pilih Status" />
                </SelectTrigger>
                <SelectContent className="rounded-[11px] border-hairline bg-canvas">
                  <SelectItem value="active">Aktif (Berjalan)</SelectItem>
                  <SelectItem value="completed">Selesai (Lunas/Habis)</SelectItem>
                  <SelectItem value="terminated">Dibatalkan/Diputus</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Notes */}
            <div className="space-y-1.5">
              <Label htmlFor="notes" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[0.05em] pl-1">Catatan Tambahan</Label>
              <Textarea
                id="notes"
                rows={2}
                placeholder="Tuliskan catatan tambahan mengenai kontrak ini..."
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
                {isSubmitting ? "Menyimpan..." : "Simpan Kontrak"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Portal>
  )
}
