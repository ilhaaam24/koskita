"use client"

import { useEffect, useState, startTransition } from "react"
import { Plus, Search, UserCheck, UserMinus, Edit2, Trash2, Phone, Mail, FileText } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { type Tenant } from "@/types/database"
import TenantForm from "@/components/admin/tenant-form"
import { toast } from "sonner"
import { showConfirm } from "@/lib/swal"

export default function AdminPenghuniPage() {
  const [tenants, setTenants] = useState<Tenant[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  
  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [selectedTenant, setSelectedTenant] = useState<Tenant | undefined>(undefined)

  const supabase = createClient()

  const fetchTenants = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from("tenants")
        .select("*")
        .order("full_name", { ascending: true })

      if (error) throw error

      setTenants(data || [])
    } catch (error) {
      console.error("Failed to load tenants:", error)
      setTenants([]) // Fallback to empty array on error/empty database
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    const timer = setTimeout(() => {
      if (active) {
        fetchTenants()
      }
    }, 0)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [])

  const handleDelete = async (id: string) => {
    const result = await showConfirm(
      "Hapus Penghuni",
      "Apakah Anda yakin ingin menghapus data penghuni ini secara permanen?",
      "Ya, Hapus",
      "Batal"
    )
    if (!result.isConfirmed) return

    try {
      const { error } = await supabase
        .from("tenants")
        .delete()
        .eq("id", id)

      if (error) throw error

      toast.success("Data penghuni berhasil dihapus.")
      fetchTenants()
    } catch (error: unknown) {
      console.error("Error deleting tenant:", error)
      const err = error as Error
      toast.error(err.message || "Gagal menghapus data.")
    }
  }

  const handleOpenAddModal = () => {
    setSelectedTenant(undefined)
    setIsFormOpen(true)
  }

  const handleOpenEditModal = (tenant: Tenant) => {
    setSelectedTenant(tenant)
    setIsFormOpen(true)
  }

  const handleFormSuccess = () => {
    setIsFormOpen(false)
    fetchTenants()
  }

  // Filtering Logic
  const filteredTenants = tenants.filter((tenant) => {
    const matchesSearch = 
      tenant.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tenant.phone.includes(searchQuery) ||
      (tenant.email && tenant.email.toLowerCase().includes(searchQuery.toLowerCase()))

    const matchesStatus = 
      statusFilter === "all" || tenant.status === statusFilter

    return matchesSearch && matchesStatus
  })

  return (
    <div className="space-y-6 text-left font-sans text-ink">
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold tracking-[-0.6px] text-ink leading-tight">
            Data Penghuni Kos
          </h1>
          <p className="text-[14px] text-ink-muted-48 mt-1">
            Kelola data profil, kontak, alamat, dan foto identitas penyewa KosKita.
          </p>
        </div>
        
        <button
          onClick={handleOpenAddModal}
          className="inline-flex items-center justify-center gap-1.5 h-10 px-5 text-[13px] font-medium bg-primary hover:bg-primary/95 text-white rounded-pill shadow-[0_4px_12px_rgba(0,102,204,0.15)] transition-all active:scale-95 duration-200 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Penghuni</span>
        </button>
      </div>

      {/* Filter and Search Bar Panel */}
      <div className="p-4 bg-canvas border border-hairline rounded-[18px] flex flex-col md:flex-row gap-4 items-center justify-between shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
        
        {/* Search */}
        <div className="relative w-full md:max-w-3xl">
          <span className="absolute inset-y-0 left-3.5 flex items-center text-ink-muted-48 pointer-events-none">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Cari nama, email, atau telepon..."
            value={searchQuery}
            onChange={(e) => startTransition(() => setSearchQuery(e.target.value))}
            className="w-full h-10 pl-10 pr-4 text-[13px] bg-canvas-parchment border border-hairline rounded-[11px] placeholder:text-ink-muted-48 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-colors"
          />
        </div>

        {/* Filter Badges */}
        <div className="flex items-center gap-2 self-start md:self-auto overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          <span className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[0.05em] mr-2 hidden sm:inline">
            Status:
          </span>
          
          <button
            onClick={() => setStatusFilter("all")}
            className={`px-4 h-8 rounded-pill text-[12px] font-medium transition-all ${
              statusFilter === "all"
                ? "bg-primary text-white"
                : "bg-canvas-parchment text-ink-muted-80 hover:bg-hairline"
            }`}
          >
            Semua ({tenants.length})
          </button>
          
          <button
            onClick={() => setStatusFilter("active")}
            className={`px-4 h-8 rounded-pill text-[12px] font-medium transition-all ${
              statusFilter === "active"
                ? "bg-primary text-white"
                : "bg-canvas-parchment text-ink-muted-80 hover:bg-hairline"
            }`}
          >
            Aktif ({tenants.filter(t => t.status === "active").length})
          </button>
          
          <button
            onClick={() => setStatusFilter("inactive")}
            className={`px-4 h-8 rounded-pill text-[12px] font-medium transition-all ${
              statusFilter === "inactive"
                ? "bg-primary text-white"
                : "bg-canvas-parchment text-ink-muted-80 hover:bg-hairline"
            }`}
          >
            Alumni ({tenants.filter(t => t.status === "inactive").length})
          </button>
        </div>
      </div>

      {/* Main Table Grid */}
      <div className="bg-canvas border border-hairline rounded-[18px] overflow-hidden shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center text-ink-muted-48">
            <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mb-3" />
            <span className="text-[13px]">Memuat data penghuni...</span>
          </div>
        ) : filteredTenants.length === 0 ? (
          <div className="py-20 text-center text-ink-muted-48 flex flex-col items-center justify-center">
            <span className="text-[14px] font-medium mb-1">Data tidak ditemukan</span>
            <span className="text-xs">Coba sesuaikan kata kunci pencarian atau filter Anda.</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-canvas-parchment/60 border-b border-divider-soft font-semibold text-ink-muted-80 text-[11px] uppercase tracking-[0.05em] select-none">
                  <th className="py-4 px-6">Nama & Info Identitas</th>
                  <th className="py-4 px-6">Kontak</th>
                  <th className="py-4 px-6">Alamat Asal</th>
                  <th className="py-4 px-6">Kontak Darurat</th>
                  <th className="py-4 px-6 text-center">Status</th>
                  <th className="py-4 px-6 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-divider-soft">
                {filteredTenants.map((tenant) => (
                  <tr 
                    key={tenant.id} 
                    className="hover:bg-canvas-parchment/30 transition-colors duration-150"
                  >
                    {/* Name & Identity */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        {/* Monogram placeholder */}
                        <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-[13px] shrink-0">
                          {tenant.full_name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-semibold text-ink text-[14px]">
                            {tenant.full_name}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5 text-[11px] text-ink-muted-48 font-medium">
                            <span className="uppercase font-bold bg-canvas-parchment border border-hairline px-1.5 py-0.5 rounded-[4px] scale-95 origin-left">
                              {tenant.id_type || "KTP"}
                            </span>
                            <span>{tenant.id_number || "-"}</span>
                            {tenant.id_photo_url && (
                              <a 
                                href={tenant.id_photo_url} 
                                target="_blank" 
                                rel="noreferrer" 
                                className="inline-flex items-center gap-0.5 text-primary hover:underline"
                              >
                                <FileText className="w-3 h-3" />
                                <span>Lihat KTP</span>
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Contacts */}
                    <td className="py-4 px-6 space-y-1">
                      <div className="flex items-center gap-1.5 text-ink">
                        <Phone className="w-3.5 h-3.5 text-ink-muted-48" />
                        <span>{tenant.phone}</span>
                      </div>
                      {tenant.email && (
                        <div className="flex items-center gap-1.5 text-ink-muted-48 text-[12px]">
                          <Mail className="w-3.5 h-3.5 text-ink-muted-48" />
                          <span className="truncate max-w-[150px]">{tenant.email}</span>
                        </div>
                      )}
                    </td>

                    {/* Origin Address */}
                    <td className="py-4 px-6 text-ink-muted-80 max-w-[180px] truncate">
                      {tenant.origin_address || "-"}
                    </td>

                    {/* Emergency Contact */}
                    <td className="py-4 px-6 text-[12px] space-y-0.5">
                      <div className="font-semibold text-ink-muted-80">
                        {tenant.emergency_contact_name || "-"}
                      </div>
                      {tenant.emergency_contact_phone && (
                        <div className="text-ink-muted-48">
                          {tenant.emergency_contact_phone}
                        </div>
                      )}
                    </td>

                    {/* Status Badge */}
                    <td className="py-4 px-6 text-center select-none">
                      {tenant.status === "active" ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-pill px-2.5 py-0.5">
                          <UserCheck className="w-3.5 h-3.5" />
                          Aktif
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-slate-50 text-slate-500 border border-slate-100 rounded-pill px-2.5 py-0.5">
                          <UserMinus className="w-3.5 h-3.5" />
                          Alumni
                        </span>
                      )}
                    </td>

                    {/* Actions buttons */}
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          title="Edit Penghuni"
                          onClick={() => handleOpenEditModal(tenant)}
                          className="p-2 text-ink-muted-48 hover:text-primary hover:bg-canvas-parchment rounded-[8px] transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          title="Hapus Penghuni"
                          onClick={() => handleDelete(tenant.id)}
                          className="p-2 text-ink-muted-48 hover:text-primary hover:bg-canvas-parchment rounded-[8px] transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Form */}
      {isFormOpen && (
        <TenantForm 
          tenant={selectedTenant}
          onClose={() => setIsFormOpen(false)}
          onSuccess={handleFormSuccess}
        />
      )}
    </div>
  )
}
