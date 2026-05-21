"use client"

import { useEffect, useState } from "react"
import { Tag, Plus, Search, Edit2, Trash2 } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { type Promo } from "@/types/database"
import PromoForm from "@/components/admin/promo-form"
import { formatRupiah } from "@/lib/utils"
import { toast } from "sonner"
import { showConfirm } from "@/lib/swal"

export default function AdminPromoPage() {
  const [promos, setPromos] = useState<Promo[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState("")
  
  // Modal Control states
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [selectedPromo, setSelectedPromo] = useState<Promo | undefined>(undefined)

  const supabase = createClient()

  const fetchPromos = async () => {
    setIsLoading(true)
    try {
      const { data, error } = await supabase
        .from("promos")
        .select("*")
        .order("created_at", { ascending: false })

      if (data && !error) {
        setPromos(data as Promo[])
      } else {
        setPromos([])
      }
    } catch {
      setPromos([])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    const timer = setTimeout(() => {
      if (active) {
        fetchPromos()
      }
    }, 0)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [])

  const handleAddClick = () => {
    setSelectedPromo(undefined)
    setIsFormOpen(true)
  }

  const handleEditClick = (promo: Promo) => {
    setSelectedPromo(promo)
    setIsFormOpen(true)
  }

  const handleDeleteClick = async (promoId: string) => {
    const result = await showConfirm(
      "Hapus Promo",
      "Apakah Anda yakin ingin menghapus promo ini secara permanen?",
      "Ya, Hapus",
      "Batal"
    )
    if (!result.isConfirmed) return

    try {
      const { error } = await supabase
        .from("promos")
        .delete()
        .eq("id", promoId)

      if (error) throw error

      toast.success("Promo berhasil dihapus.")
      fetchPromos()
    } catch (error: unknown) {
      console.error("Error deleting promo:", error)
      const err = error as Error
      toast.error(err.message || "Gagal menghapus promo.")
    }
  }

  const filteredPromos = promos.filter(p => {
    if (search.trim() !== "") {
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                          (p.description && p.description.toLowerCase().includes(search.toLowerCase()))
      if (!matchSearch) return false
    }

    return true
  })

  return (
    <div className="space-y-8 max-w-7xl mx-auto text-left">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-semibold tracking-[-0.02em] text-ink leading-tight">Kelola Promo & Diskon</h1>
          <p className="text-[13px] text-ink-muted-80 mt-1">Buat diskon sewa bulanan dan potongan harga untuk menarik minat calon penyewa kos baru.</p>
        </div>
        <button 
          onClick={handleAddClick}
          className="inline-flex items-center justify-center gap-1.5 text-[13px] font-normal h-9 px-4 bg-primary hover:bg-primary/95 text-white rounded-pill transition-transform active:scale-95 shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Promo Baru
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-canvas border border-hairline rounded-[18px] p-5 flex items-center gap-4 text-[14px]">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-ink-muted-48 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input 
            type="text" 
            placeholder="Cari promo..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 h-9 rounded-[11px] bg-canvas-parchment border border-hairline focus:outline-none focus:border-primary text-[14px]"
          />
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-canvas border border-hairline rounded-[18px] overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-ink-muted-48">Memuat data promo...</div>
        ) : filteredPromos.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[14px]">
              <thead>
                <tr className="bg-canvas-parchment border-b border-hairline text-[11px] font-semibold text-ink-muted-80 uppercase tracking-[-0.12px]">
                  <th className="py-3.5 px-6">Nama Promo</th>
                  <th className="py-3.5 px-6">Diskon</th>
                  <th className="py-3.5 px-6">Mulai</th>
                  <th className="py-3.5 px-6">Selesai</th>
                  <th className="py-3.5 px-6">Terapkan</th>
                  <th className="py-3.5 px-6">Status</th>
                  <th className="py-3.5 px-6 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-divider-soft">
                {filteredPromos.map((promo) => (
                  <tr key={promo.id} className="hover:bg-canvas-parchment/50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="font-semibold text-ink">{promo.name}</div>
                      {promo.description && <div className="text-[12px] text-ink-muted-80 mt-0.5 line-clamp-1">{promo.description}</div>}
                    </td>
                    <td className="py-4 px-6 font-semibold text-ink">
                      {promo.discount_type === "percent" ? `${promo.discount_value}%` : formatRupiah(promo.discount_value)}
                    </td>
                    <td className="py-4 px-6 text-ink-muted-80">{new Date(promo.start_date).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}</td>
                    <td className="py-4 px-6 text-ink-muted-80">{new Date(promo.end_date).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}</td>
                    <td className="py-4 px-6 text-ink-muted-80">
                      {promo.is_all_rooms ? "Semua Kamar" : "Kamar Pilihan"}
                    </td>
                    <td className="py-4 px-6">
                      {promo.status === "active" ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-[5px] text-[11px] font-semibold bg-primary/10 text-primary">
                          Aktif
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-[5px] text-[11px] font-semibold bg-ink-muted-48/10 text-ink-muted-80">
                          Nonaktif
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-right space-x-1.5">
                      <button 
                        onClick={() => handleEditClick(promo)}
                        className="p-1.5 hover:bg-canvas-parchment rounded-[8px] text-ink-muted-80 hover:text-ink transition-colors inline-flex items-center justify-center active:scale-90"
                        title="Edit Promo"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => handleDeleteClick(promo.id)}
                        className="p-1.5 hover:bg-canvas-parchment rounded-[8px] text-primary transition-colors inline-flex items-center justify-center active:scale-90"
                        title="Hapus Promo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-ink-muted-80">
            <Tag className="w-10 h-10 mx-auto mb-3 text-ink-muted-48" />
            <p className="font-semibold">Promo Tidak Ditemukan</p>
            <p className="text-xs text-ink-muted-48 mt-1">Belum ada promo terdaftar yang sesuai pencarian.</p>
          </div>
        )}
      </div>

      {/* Modal Form */}
      {isFormOpen && (
        <PromoForm
          promo={selectedPromo}
          onClose={() => setIsFormOpen(false)}
          onSuccess={() => {
            setIsFormOpen(false)
            fetchPromos()
          }}
        />
      )}
    </div>
  )
}
