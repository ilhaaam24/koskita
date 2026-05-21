"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import Portal from "@/components/admin/portal";
import { type Promo, type DiscountType, type PromoStatus } from "@/types/database";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

const promoFormSchema = z.object({
  name: z.string().min(3, { message: "Nama promo minimal 3 karakter." }),
  description: z.string().optional(),
  discount_type: z.enum(["percent", "fixed"]),
  discount_value: z.number().min(1, { message: "Nilai diskon minimal 1." }),
  start_date: z.string().min(10, { message: "Tanggal mulai harus valid (YYYY-MM-DD)." }),
  end_date: z.string().min(10, { message: "Tanggal berakhir harus valid (YYYY-MM-DD)." }),
  is_all_rooms: z.boolean().default(false),
  status: z.enum(["active", "inactive"]),
});

interface PromoFormValues {
  name: string;
  description?: string;
  discount_type: DiscountType;
  discount_value: number;
  start_date: string;
  end_date: string;
  is_all_rooms?: boolean;
  status: PromoStatus;
}

interface PromoFormProps {
  promo?: Promo;
  onClose: () => void;
  onSuccess: () => void;
}

export default function PromoForm({ promo, onClose, onSuccess }: PromoFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const supabase = createClient();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<PromoFormValues>({
    resolver: zodResolver(promoFormSchema),
    defaultValues: {
      name: promo?.name || "",
      description: promo?.description || "",
      discount_type: promo?.discount_type || "percent",
      discount_value: promo?.discount_value || 10,
      start_date: promo?.start_date ? promo.start_date.substring(0, 10) : new Date().toISOString().substring(0, 10),
      end_date: promo?.end_date ? promo.end_date.substring(0, 10) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().substring(0, 10),
      is_all_rooms: promo?.is_all_rooms || false,
      status: promo?.status || "active",
    },
  });

  const onSubmit = async (values: PromoFormValues) => {
    setIsSubmitting(true);
    try {
      if (promo) {
        // Edit Promo
        const { error } = await supabase
          .from("promos")
          .update({
            name: values.name,
            description: values.description || null,
            discount_type: values.discount_type,
            discount_value: values.discount_value,
            start_date: values.start_date,
            end_date: values.end_date,
            is_all_rooms: !!values.is_all_rooms,
            status: values.status,
          })
          .eq("id", promo.id);

        if (error) throw error;
      } else {
        // Create Promo
        const { error } = await supabase.from("promos").insert([
          {
            name: values.name,
            description: values.description || null,
            discount_type: values.discount_type,
            discount_value: values.discount_value,
            start_date: values.start_date,
            end_date: values.end_date,
            is_all_rooms: !!values.is_all_rooms,
            status: values.status,
          },
        ]);

        if (error) throw error;
      }

      toast.success(promo ? "Promo berhasil diperbarui." : "Promo baru berhasil ditambahkan.");
      onSuccess();
    } catch (error: unknown) {
      console.error("Error submitting promo form:", error);
      const err = error as Error;
      toast.error(err.message || "Terjadi kesalahan saat menyimpan data.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Portal>
      <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
        <div className="bg-canvas border border-hairline rounded-[18px] w-full max-w-2xl max-h-[90vh] overflow-y-auto flex flex-col text-left">
          {/* Header */}
          <div className="p-6 border-b border-divider-soft flex items-center justify-between">
            <h3 className="font-semibold text-[17px] tracking-[-0.374px] text-ink">{promo ? "Edit Detail Promo" : "Tambah Promo Baru"}</h3>
            <button type="button" onClick={onClose} className="p-1 text-ink-muted-48 hover:text-ink transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5 flex-1 overflow-y-auto text-[14px]">
            {/* Promo Name */}
            <div className="space-y-1.5">
              <Label htmlFor="name" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[-0.12px] pl-1">
                Nama Promo *
              </Label>
              <Input id="name" placeholder="Contoh: Diskon Awal Tahun, Promo Ramadhan" {...register("name")} className={`h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none ${errors.name ? "border-primary" : ""}`} />
              {errors.name && <p className="text-xs text-primary">{errors.name.message}</p>}
            </div>

            {/* Row 1: Discount Type & Value */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="discount_type" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[-0.12px] pl-1">
                  Tipe Diskon *
                </Label>
                <Select defaultValue={watch("discount_type")} onValueChange={(val) => setValue("discount_type", val as DiscountType)}>
                  <SelectTrigger className="h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none text-left">
                    <SelectValue placeholder="Pilih Tipe" />
                  </SelectTrigger>
                  <SelectContent className="rounded-[11px] border-hairline bg-canvas">
                    <SelectItem value="percent">Persentase (%)</SelectItem>
                    <SelectItem value="fixed">Nominal Tetap (Rp)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="discount_value" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[-0.12px] pl-1">
                  Nilai Diskon *
                </Label>
                <Input
                  id="discount_value"
                  type="number"
                  placeholder="Contoh: 10 atau 100000"
                  {...register("discount_value", { valueAsNumber: true })}
                  className={`h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none ${errors.discount_value ? "border-primary" : ""}`}
                />
                {errors.discount_value && <p className="text-xs text-primary">{errors.discount_value.message}</p>}
              </div>
            </div>

            {/* Row 2: Start Date & End Date */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="start_date" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[-0.12px] pl-1">
                  Tanggal Mulai *
                </Label>
                <Input id="start_date" type="date" {...register("start_date")} className={`h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none ${errors.start_date ? "border-primary" : ""}`} />
                {errors.start_date && <p className="text-xs text-primary">{errors.start_date.message}</p>}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="end_date" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[-0.12px] pl-1">
                  Tanggal Berakhir *
                </Label>
                <Input id="end_date" type="date" {...register("end_date")} className={`h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none ${errors.end_date ? "border-primary" : ""}`} />
                {errors.end_date && <p className="text-xs text-primary">{errors.end_date.message}</p>}
              </div>
            </div>

            {/* Description */}
            <div className="space-y-1.5 text-left">
              <Label htmlFor="description" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[-0.12px] pl-1">
                Keterangan Promo
              </Label>
              <Textarea id="description" rows={2} placeholder="Tuliskan syarat dan ketentuan promo..." {...register("description")} className="rounded-[11px] bg-canvas-parchment border border-hairline shadow-none" />
            </div>

            {/* Row 3: Status & Room Scope */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-divider-soft pt-4">
              <div className="space-y-1.5">
                <Label htmlFor="status" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[-0.12px] pl-1">
                  Status Promo *
                </Label>
                <Select defaultValue={watch("status")} onValueChange={(val) => setValue("status", val as PromoStatus)}>
                  <SelectTrigger className="h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none text-left">
                    <SelectValue placeholder="Pilih Status" />
                  </SelectTrigger>
                  <SelectContent className="rounded-[11px] border-hairline bg-canvas">
                    <SelectItem value="active">Aktif</SelectItem>
                    <SelectItem value="inactive">Nonaktif</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-2 select-none self-end pb-3 text-left">
                <input id="is_all_rooms" type="checkbox" {...register("is_all_rooms")} className="w-4 h-4 rounded-sm border-hairline accent-primary" />
                <Label htmlFor="is_all_rooms" className="text-[13px] text-ink font-normal cursor-pointer">
                  Terapkan ke semua kamar
                </Label>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex items-center justify-end gap-2 border-t border-divider-soft pt-4">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center text-[13px] font-normal h-9 px-4 bg-canvas border border-hairline text-ink-muted-80 rounded-[11px] transition-colors hover:bg-canvas-parchment hover:text-ink active:scale-95">
                Batal
              </button>
              <button type="submit" disabled={isSubmitting} className="inline-flex items-center justify-center text-[13px] font-normal h-9 px-5 bg-primary hover:bg-primary/95 text-white rounded-pill transition-transform active:scale-95">
                {isSubmitting ? "Menyimpan..." : "Simpan Data"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Portal>
  );
}
