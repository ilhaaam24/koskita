"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { X, Upload } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import Portal from "@/components/admin/portal"
import { type Tenant, type TenantStatus, type IdType } from "@/types/database"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"
import { compressImage } from "@/lib/utils"

const tenantFormSchema = z.object({
  full_name: z.string().min(3, { message: "Nama lengkap minimal 3 karakter." }),
  phone: z.string().min(8, { message: "Nomor telepon minimal 8 karakter." }),
  email: z.string().email({ message: "Format email tidak valid." }).optional().or(z.literal("")),
  origin_address: z.string().optional(),
  id_type: z.enum(["ktp", "ktm", "other"]).default("ktp"),
  id_number: z.string().optional(),
  emergency_contact_name: z.string().optional(),
  emergency_contact_phone: z.string().optional(),
  status: z.enum(["active", "inactive"])
})

interface TenantFormValues {
  full_name: string
  phone: string
  email?: string
  origin_address?: string
  id_type?: IdType
  id_number?: string
  emergency_contact_name?: string
  emergency_contact_phone?: string
  status: TenantStatus
}

interface TenantFormProps {
  tenant?: Tenant
  onClose: () => void
  onSuccess: () => void
}

export default function TenantForm({ tenant, onClose, onSuccess }: TenantFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [idPhotoFile, setIdPhotoFile] = useState<File | null>(null)
  const [idPhotoPreview, setIdPhotoPreview] = useState<string | null>(tenant?.id_photo_url || null)
  const supabase = createClient()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors }
  } = useForm<TenantFormValues>({
    resolver: zodResolver(tenantFormSchema),
    defaultValues: {
      full_name: tenant?.full_name || "",
      phone: tenant?.phone || "",
      email: tenant?.email || "",
      origin_address: tenant?.origin_address || "",
      id_type: tenant?.id_type || "ktp",
      id_number: tenant?.id_number || "",
      emergency_contact_name: tenant?.emergency_contact_name || "",
      emergency_contact_phone: tenant?.emergency_contact_phone || "",
      status: tenant?.status || "active"
    }
  })

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (!file.type.startsWith("image/") && file.size > 1024 * 1024) {
        toast.error("Ukuran berkas PDF/non-gambar melebihi batas maksimum 1MB.")
        e.target.value = ""
        return
      }
      setIdPhotoFile(file)
      setIdPhotoPreview(URL.createObjectURL(file))
    }
  }

  const onSubmit = async (values: TenantFormValues) => {
    setIsSubmitting(true)
    try {
      let tenantId = tenant?.id
      let finalPhotoUrl = tenant?.id_photo_url || null

      // Save user record first to get/use the ID
      if (tenant) {
        // Edit Tenant
        const { error } = await supabase
          .from("tenants")
          .update({
            full_name: values.full_name,
            phone: values.phone,
            email: values.email || null,
            origin_address: values.origin_address || null,
            id_type: values.id_type || "ktp",
            id_number: values.id_number || null,
            emergency_contact_name: values.emergency_contact_name || null,
            emergency_contact_phone: values.emergency_contact_phone || null,
            status: values.status
          })
          .eq("id", tenant.id)

        if (error) throw error
      } else {
        // Create Tenant
        const { data, error } = await supabase
          .from("tenants")
          .insert([
            {
              full_name: values.full_name,
              phone: values.phone,
              email: values.email || null,
              origin_address: values.origin_address || null,
              id_type: values.id_type || "ktp",
              id_number: values.id_number || null,
              emergency_contact_name: values.emergency_contact_name || null,
              emergency_contact_phone: values.emergency_contact_phone || null,
              status: values.status
            }
          ])
          .select()
          .single()

        if (error) throw error
        tenantId = data.id
      }

      // Handle ID Photo upload if file selected
      if (idPhotoFile && tenantId) {
        let fileToUpload = idPhotoFile
        try {
          fileToUpload = await compressImage(idPhotoFile, 0.6, 1000, 1000)
        } catch (compressErr) {
          console.warn("Gagal melakukan kompresi gambar identitas, menggunakan file asli:", compressErr)
        }

        // Validate final file size is under 1MB
        if (fileToUpload.size > 1024 * 1024) {
          throw new Error("Ukuran file identitas melebihi batas maksimum 1MB.")
        }

        const fileExt = fileToUpload.name.split(".").pop()
        const fileName = `identities/${tenantId}-${Date.now()}.${fileExt}`

        // Upload to Storage
        const { error: uploadError } = await supabase.storage
          .from("aura")
          .upload(fileName, fileToUpload, {
            upsert: true
          })

        if (uploadError) {
          throw new Error(`Gagal mengunggah foto identitas ke storage: ${uploadError.message}`)
        }

        const { data: { publicUrl } } = supabase.storage
          .from("aura")
          .getPublicUrl(fileName)
        
        finalPhotoUrl = publicUrl

        // Update tenant profile with photo URL
        const { error: updateError } = await supabase
          .from("tenants")
          .update({ id_photo_url: finalPhotoUrl })
          .eq("id", tenantId)

        if (updateError) throw updateError
      }

      toast.success(tenant ? "Data penghuni berhasil diperbarui." : "Penghuni baru berhasil ditambahkan.")
      onSuccess()
    } catch (error: unknown) {
      console.error("Error submitting tenant form:", error)
      const err = error as Error
      toast.error(err.message || "Terjadi kesalahan saat menyimpan data.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Portal>
      <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
        <div className="bg-canvas border border-hairline rounded-[18px] w-full max-w-2xl max-h-[90vh] overflow-y-auto flex flex-col text-left">
          {/* Header */}
          <div className="p-6 border-b border-divider-soft flex items-center justify-between">
            <h3 className="font-semibold text-[17px] tracking-[-0.374px] text-ink">
              {tenant ? "Edit Detail Penghuni" : "Tambah Penghuni Baru"}
            </h3>
            <button 
              type="button"
              onClick={onClose} 
              className="p-1 text-ink-muted-48 hover:text-ink transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5 flex-1 overflow-y-auto text-[14px]">
            
            {/* Row 1: Full Name & Phone */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="full_name" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[-0.12px] pl-1">Nama Lengkap *</Label>
                <Input 
                  id="full_name" 
                  placeholder="Contoh: Budi Santoso" 
                  {...register("full_name")} 
                  className={`h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none ${errors.full_name ? "border-primary" : ""}`}
                />
                {errors.full_name && <p className="text-xs text-primary">{errors.full_name.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="phone" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[-0.12px] pl-1">Nomor Telepon/WA *</Label>
                <Input 
                  id="phone" 
                  placeholder="Contoh: 08123456789" 
                  {...register("phone")} 
                  className={`h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none ${errors.phone ? "border-primary" : ""}`}
                />
                {errors.phone && <p className="text-xs text-primary">{errors.phone.message}</p>}
              </div>
            </div>

            {/* Row 2: Email & Origin Address */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[-0.12px] pl-1">Alamat Email (Opsional)</Label>
                <Input 
                  id="email" 
                  type="email"
                  placeholder="budi@example.com" 
                  {...register("email")} 
                  className={`h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none ${errors.email ? "border-primary" : ""}`}
                />
                {errors.email && <p className="text-xs text-primary">{errors.email.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="status" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[-0.12px] pl-1">Status Keaktifan *</Label>
                <Select defaultValue={watch("status")} onValueChange={(val) => setValue("status", val as TenantStatus)}>
                  <SelectTrigger className="h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none text-left">
                    <SelectValue placeholder="Pilih Status" />
                  </SelectTrigger>
                  <SelectContent className="rounded-[11px] border-hairline bg-canvas">
                    <SelectItem value="active">Aktif (Masih Sewa)</SelectItem>
                    <SelectItem value="inactive">Non-Aktif (Keluar)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Origin Address */}
            <div className="space-y-1.5 text-left">
              <Label htmlFor="origin_address" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[-0.12px] pl-1">Alamat Asal / KTP</Label>
              <Textarea 
                id="origin_address" 
                rows={2}
                placeholder="Tuliskan alamat lengkap asal penghuni..." 
                {...register("origin_address")} 
                className="rounded-[11px] bg-canvas-parchment border border-hairline shadow-none"
              />
            </div>

            {/* Row 3: ID Type & ID Number */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-divider-soft">
              <div className="space-y-1.5">
                <Label htmlFor="id_type" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[-0.12px] pl-1">Jenis Identitas *</Label>
                <Select defaultValue={watch("id_type")} onValueChange={(val) => setValue("id_type", val as IdType)}>
                  <SelectTrigger className="h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none text-left">
                    <SelectValue placeholder="Pilih Identitas" />
                  </SelectTrigger>
                  <SelectContent className="rounded-[11px] border-hairline bg-canvas">
                    <SelectItem value="ktp">KTP (Kartu Tanda Penduduk)</SelectItem>
                    <SelectItem value="ktm">KTM (Kartu Tanda Mahasiswa)</SelectItem>
                    <SelectItem value="other">Lainnya / Paspor</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="id_number" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[-0.12px] pl-1">Nomor Identitas</Label>
                <Input 
                  id="id_number" 
                  placeholder="Contoh: 3171XXXXXXXX" 
                  {...register("id_number")} 
                  className="h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none"
                />
              </div>
            </div>

            {/* ID Document Preview / Upload */}
            <div className="space-y-1.5 text-left pt-2 border-t border-divider-soft">
              <Label className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[-0.12px] pl-1">Foto / Scan Identitas (KTP/KTM)</Label>
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="w-full sm:w-40 aspect-video rounded-[8px] bg-canvas-parchment border border-hairline relative overflow-hidden flex items-center justify-center shrink-0">
                  {idPhotoPreview ? (
                    <img src={idPhotoPreview} alt="Scan Identitas" className="object-cover w-full h-full" />
                  ) : (
                    <span className="text-xs text-ink-muted-48">Tidak ada dokumen</span>
                  )}
                </div>

                <div className="w-full text-left">
                  <label className="inline-flex items-center justify-center gap-2 text-[13px] font-normal h-9 px-4 bg-canvas border border-hairline text-ink-muted-80 rounded-[11px] transition-colors hover:bg-canvas-parchment hover:text-ink active:scale-95 cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>Pilih Berkas</span>
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleFileChange} 
                      className="hidden" 
                    />
                  </label>
                  <p className="text-[11px] text-ink-muted-48 mt-1.5">Mendukung format JPG, PNG, PDF. Maksimal ukuran file 1MB.</p>
                </div>
              </div>
            </div>

            {/* Emergency Contact */}
            <div className="pt-4 border-t border-divider-soft text-left">
              <h4 className="text-[13px] font-semibold text-ink pl-1 mb-3">Kontak Darurat (Emergency Contact)</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="emergency_contact_name" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[-0.12px] pl-1">Nama Hubungan</Label>
                  <Input 
                    id="emergency_contact_name" 
                    placeholder="Contoh: Ayah / Ibu / Kakak" 
                    {...register("emergency_contact_name")} 
                    className="h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="emergency_contact_phone" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[-0.12px] pl-1">Nomor Telepon Darurat</Label>
                  <Input 
                    id="emergency_contact_phone" 
                    placeholder="Contoh: 0812XXXXXXXX" 
                    {...register("emergency_contact_phone")} 
                    className="h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none"
                  />
                </div>
              </div>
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
                {isSubmitting ? "Menyimpan..." : "Simpan Data"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Portal>
  )
}
