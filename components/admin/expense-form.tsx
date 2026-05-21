"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import Portal from "@/components/admin/portal";
import { type Expense, type ExpenseCategory } from "@/types/database";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

const expenseFormSchema = z.object({
  category: z.enum(["electricity", "water", "salary", "repair", "other"]),
  amount: z.number().min(1, { message: "Jumlah pengeluaran harus lebih besar dari Rp 0." }),
  expense_date: z.string().min(1, { message: "Pilih tanggal pengeluaran." }),
  description: z.string().optional(),
});

interface ExpenseFormValues {
  category: ExpenseCategory;
  amount: number;
  expense_date: string;
  description?: string;
}

interface ExpenseFormProps {
  expense?: Expense;
  onClose: () => void;
  onSuccess: () => void;
}

export default function ExpenseForm({ expense, onClose, onSuccess }: ExpenseFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const supabase = createClient();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseFormSchema),
    defaultValues: {
      category: expense?.category || "other",
      amount: expense?.amount || 0,
      expense_date: expense?.expense_date ? expense.expense_date.substring(0, 10) : new Date().toISOString().substring(0, 10),
      description: expense?.description || "",
    },
  });

  const onSubmit = async (values: ExpenseFormValues) => {
    setIsSubmitting(true);
    try {
      if (expense) {
        // Edit Expense
        const { error } = await supabase
          .from("expenses")
          .update({
            category: values.category,
            amount: values.amount,
            expense_date: values.expense_date,
            description: values.description || null,
          })
          .eq("id", expense.id);

        if (error) throw error;
        toast.success("Catatan pengeluaran berhasil diperbarui.");
      } else {
        // Create Expense
        const { error } = await supabase.from("expenses").insert([
          {
            category: values.category,
            amount: values.amount,
            expense_date: values.expense_date,
            description: values.description || null,
          },
        ]);

        if (error) throw error;
        toast.success("Pengeluaran baru berhasil dicatat.");
      }
      onSuccess();
    } catch (error: unknown) {
      console.error("Error saving expense:", error);
      const err = error as Error;
      toast.error(err.message || "Gagal mencatat pengeluaran.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Portal>
      <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
        <div className="bg-canvas border border-hairline rounded-[18px] w-full max-w-3/6 max-h-[90vh] overflow-y-auto flex flex-col text-left">
          {/* Header */}
          <div className="p-6 border-b border-divider-soft flex items-center justify-between">
            <h3 className="font-semibold text-[17px] tracking-[-0.374px] text-ink">{expense ? "Edit Pengeluaran" : "Catat Pengeluaran Baru"}</h3>
            <button onClick={onClose} className="p-1 text-ink-muted-48 hover:text-ink transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5 text-[14px]">
            {/* Category Select */}
            <div className="space-y-1.5">
              <Label htmlFor="category" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[0.05em] pl-1">
                Kategori Pengeluaran *
              </Label>
              <Select defaultValue={watch("category")} onValueChange={(val) => setValue("category", val as ExpenseCategory)}>
                <SelectTrigger className="h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none text-left">
                  <SelectValue placeholder="Pilih Kategori" />
                </SelectTrigger>
                <SelectContent className="rounded-[11px] border-hairline bg-canvas">
                  <SelectItem value="electricity">Listrik</SelectItem>
                  <SelectItem value="water">Air</SelectItem>
                  <SelectItem value="salary">Gaji Staf / Karyawan</SelectItem>
                  <SelectItem value="repair">Perbaikan / Perawatan</SelectItem>
                  <SelectItem value="other">Lainnya</SelectItem>
                </SelectContent>
              </Select>
              {errors.category && <p className="text-xs text-primary">{errors.category.message}</p>}
            </div>

            {/* Amount Expense */}
            <div className="space-y-1.5">
              <Label htmlFor="amount" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[0.05em] pl-1">
                Jumlah Pengeluaran (Rp) *
              </Label>
              <Input id="amount" type="number" placeholder="Jumlah nominal..." {...register("amount", { valueAsNumber: true })} className="h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none" />
              {errors.amount && <p className="text-xs text-primary">{errors.amount.message}</p>}
            </div>

            {/* Expense Date */}
            <div className="space-y-1.5">
              <Label htmlFor="expense_date" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[0.05em] pl-1">
                Tanggal Pengeluaran *
              </Label>
              <Input id="expense_date" type="date" {...register("expense_date")} className="h-10 rounded-[11px] bg-canvas-parchment border border-hairline shadow-none" />
              {errors.expense_date && <p className="text-xs text-primary">{errors.expense_date.message}</p>}
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <Label htmlFor="description" className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[0.05em] pl-1">
                Keterangan / Deskripsi
              </Label>
              <Textarea
                id="description"
                rows={3}
                placeholder="Detail pengeluaran (misal: Beli token listrik area umum, Perbaikan keran toilet)..."
                {...register("description")}
                className="rounded-[11px] bg-canvas-parchment border border-hairline shadow-none"
              />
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
                {isSubmitting ? "Menyimpan..." : "Simpan Pengeluaran"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Portal>
  );
}
