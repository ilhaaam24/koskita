"use client"

import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { X, Upload } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import Portal from "@/components/admin/portal"
import { type Room, type RoomType, type RoomStatus } from "@/types/database"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FACILITIES } from "@/lib/constants"
import { toast } from "sonner"
import { compressImage } from "@/lib/utils"

const roomFormSchema = z.object({
  room_number: z.string().min(1, { message: "Nomor kamar harus diisi." }),
  name: z.string().min(3, { message: "Nama tipe kamar minimal 3 karakter." }),
  type: z.enum(["putra", "putri", "campur"]),
  description: z.string().optional(),
  price: z.number().min(100000, { message: "Harga sewa minimal Rp 100.000." }),
  size_sqm: z.number().min(1, { message: "Ukuran minimal 1 m²." }),
  floor: z.number().min(1, { message: "Lantai minimal 1." }),
  status: z.enum(["available", "occupied", "maintenance"]),
  facilities: z.array(z.string()).default([]),
  is_featured: z.boolean().default(false)
})

interface RoomFormValues {
  room_number: string
  name: string
  type: RoomType
  description?: string
  price: number
  size_sqm: number
  floor: number
  status: RoomStatus
  facilities?: string[]
  is_featured?: boolean
}

interface RoomFormProps {
  room?: Room & { room_images?: { id: string; url: string }[] }
  onClose: () => void
  onSuccess: () => void
}

export default function RoomForm({ room, onClose, onSuccess }: RoomFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const supabase = createClient()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors }
  } = useForm<RoomFormValues>({
    resolver: zodResolver(roomFormSchema),
    defaultValues: {
      room_number: room?.room_number || "",
      name: room?.name || "",
      type: room?.type || "putra",
      description: room?.description || "",
      price: room?.price || 1500000,
      size_sqm: room?.size_sqm || 16,
      floor: room?.floor || 1,
      status: room?.status || "available",
      facilities: room?.facilities || [],
      is_featured: room?.is_featured || false
    }
  })

  const watchedFacilities = watch("facilities")

  useEffect(() => {
    if (room?.room_images && room.room_images.length > 0) {
      setImagePreview(room.room_images[0].url)
    }
  }, [room])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      setImagePreview(URL.createObjectURL(file))
    }
  }

  const handleFacilityCheckboxChange = (facilityId: string) => {
    const current = watchedFacilities || []
    if (current.includes(facilityId)) {
      setValue("facilities", current.filter(id => id !== facilityId))
    } else {
      setValue("facilities", [...current, facilityId])
    }
  }

  const onSubmit = async (values: RoomFormValues) => {
    setIsSubmitting(true)
    try {
      let roomId = room?.id

      if (room) {
        // Edit Room
        const { error } = await supabase
          .from("rooms")
          .update({
            room_number: values.room_number,
            name: values.name,
            type: values.type,
            description: values.description || null,
            price: values.price,
            size_sqm: values.size_sqm,
            floor: values.floor,
            status: values.status,
            facilities: values.facilities || [],
            is_featured: !!values.is_featured,
            updated_at: new Date().toISOString()
          })
          .eq("id", room.id)

        if (error) throw error
      } else {
        // Create Room
        const { data, error } = await supabase
          .from("rooms")
          .insert([
            {
              room_number: values.room_number,
              name: values.name,
              type: values.type,
              description: values.description || null,
              price: values.price,
              size_sqm: values.size_sqm,
              floor: values.floor,
              status: values.status,
              facilities: values.facilities || [],
              is_featured: !!values.is_featured
            }
          ])
          .select()
          .single()

        if (error) throw error
        roomId = data.id
      }

      // Handle Image Upload if file selected
      if (imageFile && roomId) {
        let fileToUpload = imageFile
        try {
          fileToUpload = await compressImage(imageFile, 0.6, 1000, 1000)
        } catch (compressErr) {
          console.warn("Gagal melakukan kompresi gambar, menggunakan file asli:", compressErr)
        }

        // Validate final file size is under 1MB
        if (fileToUpload.size > 1024 * 1024) {
          throw new Error("Ukuran file gambar melebihi batas maksimum 1MB.")
        }

        const fileExt = fileToUpload.name.split(".").pop()
        const fileName = `rooms/${roomId}-${Date.now()}.${fileExt}`

        // Upload to Storage
        const { error: uploadError } = await supabase.storage
          .from("aura")
          .upload(fileName, fileToUpload, {
            upsert: true
          })

        if (uploadError) {
          throw new Error(`Gagal mengunggah foto ke storage: ${uploadError.message}`)
        }

        // Get Public URL
        const { data: { publicUrl } } = supabase.storage
          .from("aura")
          .getPublicUrl(fileName)

        // Insert / Update room_images table
        // Delete old ones first for simplicity
        if (room) {
          await supabase.from("room_images").delete().eq("room_id", roomId)
        }

        const { error: imgError } = await supabase
          .from("room_images")
          .insert([
            {
              room_id: roomId,
              storage_path: fileName,
              url: publicUrl,
              is_primary: true
            }
          ])

        if (imgError) throw imgError
      }

      toast.success(room ? "Kamar berhasil diperbarui." : "Kamar baru berhasil ditambahkan.")
      onSuccess()
    } catch (error: unknown) {
      console.error("Error submitting room form:", error)
      const err = error as Error
      toast.error(err.message || "Terjadi kesalahan saat menyimpan data.")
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
              {room ? "Edit Detail Kamar" : "Tambah Kamar Baru"}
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
            {/* Row 1: Room Number & Type */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="room_number" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[-0.12px] pl-1">Nomor Kamar *</Label>
                <Input 
                  id="room_number" 
                  placeholder="Contoh: A101, B203" 
                  {...register("room_number")} 
                  className={`h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none ${errors.room_number ? "border-primary" : ""}`}
                />
                {errors.room_number && <p className="text-xs text-primary">{errors.room_number.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="type" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[-0.12px] pl-1">Kategori Kos *</Label>
                <Select defaultValue={watch("type")} onValueChange={(val) => setValue("type", val as RoomType)}>
                  <SelectTrigger className="h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none text-left">
                    <SelectValue placeholder="Pilih Tipe" />
                  </SelectTrigger>
                  <SelectContent className="rounded-[11px] border-hairline bg-canvas">
                    <SelectItem value="putra">Putra</SelectItem>
                    <SelectItem value="putri">Putri</SelectItem>
                    <SelectItem value="campur">Campur</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Row 2: Name & Price */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="name" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[-0.12px] pl-1">Nama Tipe Kamar *</Label>
                <Input 
                  id="name" 
                  placeholder="Contoh: Kamar Deluxe Executive" 
                  {...register("name")} 
                  className={`h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none ${errors.name ? "border-primary" : ""}`}
                />
                {errors.name && <p className="text-xs text-primary">{errors.name.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="price" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[-0.12px] pl-1">Biaya Sewa Bulanan (Rp) *</Label>
                <Input 
                  id="price" 
                  type="number"
                  placeholder="Contoh: 1850000" 
                  {...register("price", { valueAsNumber: true })} 
                  className={`h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none ${errors.price ? "border-primary" : ""}`}
                />
                {errors.price && <p className="text-xs text-primary">{errors.price.message}</p>}
              </div>
            </div>

            {/* Row 3: Size, Floor & Status */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="size_sqm" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[-0.12px] pl-1">Luas Kamar (m²)</Label>
                <Input 
                  id="size_sqm" 
                  type="number"
                  placeholder="16" 
                  {...register("size_sqm", { valueAsNumber: true })} 
                  className={`h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none`}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="floor" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[-0.12px] pl-1">Lantai</Label>
                <Input 
                  id="floor" 
                  type="number"
                  placeholder="1" 
                  {...register("floor", { valueAsNumber: true })} 
                  className={`h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none`}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="status" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[-0.12px] pl-1">Status Hunian *</Label>
                <Select defaultValue={watch("status")} onValueChange={(val) => setValue("status", val as RoomStatus)}>
                  <SelectTrigger className="h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none text-left">
                    <SelectValue placeholder="Pilih Status" />
                  </SelectTrigger>
                  <SelectContent className="rounded-[11px] border-hairline bg-canvas">
                    <SelectItem value="available">Kosong (Available)</SelectItem>
                    <SelectItem value="occupied">Terisi (Occupied)</SelectItem>
                    <SelectItem value="maintenance">Perbaikan (Maintenance)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-1.5 text-left">
              <Label htmlFor="description" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[-0.12px] pl-1">Keterangan / Deskripsi</Label>
              <Textarea 
                id="description" 
                rows={3}
                placeholder="Tuliskan detail deskripsi kamar (opsional)..." 
                {...register("description")} 
                className="rounded-[11px] bg-canvas-parchment border border-hairline shadow-none"
              />
            </div>

            {/* Facilities Select Checkboxes */}
            <div className="space-y-2 text-left pt-2 border-t border-divider-soft">
              <Label className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[-0.12px] pl-1">Fasilitas Kamar</Label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-1">
                {FACILITIES.map((facility) => {
                  const isChecked = (watchedFacilities || []).includes(facility.id)
                  return (
                    <button
                      key={facility.id}
                      type="button"
                      onClick={() => handleFacilityCheckboxChange(facility.id)}
                      className={`flex items-center gap-2 p-2.5 rounded-[11px] border text-xs font-normal transition-colors text-left ${
                        isChecked
                          ? "bg-primary/5 border-primary text-primary font-medium"
                          : "bg-canvas border-hairline text-ink-muted-80 hover:bg-canvas-parchment"
                      }`}
                    >
                      <span className="text-[14px] shrink-0">{facility.icon}</span>
                      <span className="truncate">{facility.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Room Image Upload */}
            <div className="space-y-1.5 text-left pt-2 border-t border-divider-soft">
              <Label className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[-0.12px] pl-1">Foto Kamar (Utama)</Label>
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="w-full sm:w-40 aspect-video rounded-[8px] bg-canvas-parchment border border-hairline relative overflow-hidden flex items-center justify-center shrink-0">
                  {imagePreview ? (
                    <img src={imagePreview} alt="Preview Kamar" className="object-cover w-full h-full" />
                  ) : (
                    <span className="text-xs text-ink-muted-48">Tidak ada foto</span>
                  )}
                </div>

                <div className="w-full text-left">
                  <label className="inline-flex items-center justify-center gap-2 text-[13px] font-normal h-9 px-4 bg-canvas border border-hairline text-ink-muted-80 rounded-[11px] transition-colors hover:bg-canvas-parchment hover:text-ink active:scale-95 cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>Pilih Foto Kamar</span>
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleFileChange} 
                      className="hidden" 
                    />
                  </label>
                  <p className="text-[11px] text-ink-muted-48 mt-1.5">Mendukung format JPG, PNG, WEBP. Maksimal ukuran file 1MB.</p>
                </div>
              </div>
            </div>

            {/* Featured Room Toggle */}
            <div className="flex items-center gap-2 select-none border-t border-divider-soft pt-4 text-left">
              <input
                id="is_featured"
                type="checkbox"
                {...register("is_featured")}
                className="w-4 h-4 rounded-sm border-hairline accent-primary"
              />
              <Label htmlFor="is_featured" className="text-[13px] text-ink font-normal cursor-pointer">Tampilkan sebagai kamar rekomendasi utama di Halaman Beranda</Label>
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
