"use client"

import { useEffect, useState } from "react"
import { Bed, Plus, Search, Edit2, Trash2, SlidersHorizontal } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { type Room } from "@/types/database"
import RoomForm from "@/components/admin/room-form"
import { formatRupiah } from "@/lib/utils"
import { toast } from "sonner"
import { showConfirm } from "@/lib/swal"

interface RoomWithImages extends Room {
  room_images?: {
    id: string
    url: string
  }[]
}

export default function AdminKamarPage() {
  const [rooms, setRooms] = useState<RoomWithImages[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [typeFilter, setTypeFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  
  // Modal Control states
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [selectedRoom, setSelectedRoom] = useState<RoomWithImages | undefined>(undefined)

  const supabase = createClient()

  const fetchRooms = async () => {
    setIsLoading(true)
    try {
      const { data, error } = await supabase
        .from("rooms")
        .select("*, room_images(id, url)")
        .eq("is_deleted", false)
        .order("room_number", { ascending: true })

      if (error) throw error
      setRooms(data as RoomWithImages[] || [])
    } catch (error) {
      console.error("Error fetching rooms:", error)
      setRooms([])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    const timer = setTimeout(() => {
      if (active) {
        fetchRooms()
      }
    }, 0)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [])

  const handleAddClick = () => {
    setSelectedRoom(undefined)
    setIsFormOpen(true)
  }

  const handleEditClick = (room: RoomWithImages) => {
    setSelectedRoom(room)
    setIsFormOpen(true)
  }

  const handleDeleteClick = async (roomId: string) => {
    const result = await showConfirm(
      "Hapus Kamar",
      "Apakah Anda yakin ingin menghapus kamar ini?",
      "Ya, Hapus",
      "Batal"
    )
    if (!result.isConfirmed) return

    try {
      const { error } = await supabase
        .from("rooms")
        .update({ is_deleted: true })
        .eq("id", roomId)

      if (error) throw error

      toast.success("Kamar berhasil dihapus.")
      fetchRooms()
    } catch (error: unknown) {
      console.error("Error deleting room:", error)
      const err = error as Error
      toast.error(err.message || "Gagal menghapus kamar.")
    }
  }

  const filteredRooms = rooms.filter(r => {
    if (search.trim() !== "") {
      const matchSearch = r.name.toLowerCase().includes(search.toLowerCase()) || 
                          r.room_number.toLowerCase().includes(search.toLowerCase())
      if (!matchSearch) return false
    }

    if (typeFilter !== "all" && r.type !== typeFilter) return false
    if (statusFilter !== "all" && r.status !== statusFilter) return false

    return true
  })

  return (
    <div className="space-y-8 max-w-7xl mx-auto text-left">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-semibold tracking-[-0.02em] text-ink leading-tight">Kelola Kamar Kos</h1>
          <p className="text-[13px] text-ink-muted-80 mt-1">Tambahkan edit, hapus, dan verifikasi ketersediaan kamar secara berkala.</p>
        </div>
        <button 
          onClick={handleAddClick}
          className="inline-flex items-center justify-center gap-1.5 text-[13px] font-normal h-9 px-4 bg-primary hover:bg-primary/95 text-white rounded-pill transition-transform active:scale-95 shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Kamar Baru
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-canvas border border-hairline rounded-[18px] p-5 flex flex-col md:flex-row items-center gap-4 text-[14px]">
        {/* Search */}
        <div className="relative w-full md:flex-1">
          <Search className="w-4 h-4 text-ink-muted-48 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input 
            type="text" 
            placeholder="Cari kamar..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 h-9 rounded-[11px] bg-canvas-parchment border border-hairline focus:outline-none focus:border-primary text-[14px]"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-ink-muted-48" />
            <span className="text-[12px] text-ink-muted-80 font-medium">Filter:</span>
          </div>

          <select 
            value={typeFilter} 
            onChange={(e) => setTypeFilter(e.target.value)}
            className="h-9 px-3 rounded-[11px] bg-canvas border border-hairline focus:outline-none text-[13px]"
          >
            <option value="all">Semua Tipe</option>
            <option value="putra">Putra</option>
            <option value="putri">Putri</option>
            <option value="campur">Campur</option>
          </select>

          <select 
            value={statusFilter} 
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 px-3 rounded-[11px] bg-canvas border border-hairline focus:outline-none text-[13px]"
          >
            <option value="all">Semua Status</option>
            <option value="available">Tersedia</option>
            <option value="occupied">Terisi</option>
            <option value="maintenance">Perawatan</option>
          </select>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-canvas border border-hairline rounded-[18px] overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center text-ink-muted-48">Memuat data kamar...</div>
        ) : filteredRooms.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[14px]">
              <thead>
                <tr className="bg-canvas-parchment border-b border-hairline text-[11px] font-semibold text-ink-muted-80 uppercase tracking-[-0.12px]">
                  <th className="py-3.5 px-6">No. Kamar</th>
                  <th className="py-3.5 px-6">Nama / Tipe Kamar</th>
                  <th className="py-3.5 px-6">Kategori</th>
                  <th className="py-3.5 px-6">Lantai</th>
                  <th className="py-3.5 px-6">Harga Sewa</th>
                  <th className="py-3.5 px-6">Status</th>
                  <th className="py-3.5 px-6 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-divider-soft">
                {filteredRooms.map((room) => (
                  <tr key={room.id} className="hover:bg-canvas-parchment/50 transition-colors">
                    <td className="py-4 px-6 font-semibold text-ink">{room.room_number}</td>
                    <td className="py-4 px-6 font-normal text-ink">{room.name}</td>
                    <td className="py-4 px-6 capitalize text-ink-muted-80">{room.type}</td>
                    <td className="py-4 px-6 text-ink-muted-80">Lantai {room.floor || 1}</td>
                    <td className="py-4 px-6 font-semibold text-ink">{formatRupiah(room.price)}</td>
                    <td className="py-4 px-6">
                      {room.status === "available" && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-[5px] text-[11px] font-semibold bg-primary/10 text-primary">
                          Tersedia
                        </span>
                      )}
                      {room.status === "occupied" && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-[5px] text-[11px] font-semibold bg-emerald-500/10 text-emerald-600">
                          Terisi
                        </span>
                      )}
                      {room.status === "maintenance" && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-[5px] text-[11px] font-semibold bg-amber-500/10 text-amber-600">
                          Perawatan
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-right space-x-1.5">
                      <button 
                        onClick={() => handleEditClick(room)}
                        className="p-1.5 hover:bg-canvas-parchment rounded-[8px] text-ink-muted-80 hover:text-ink transition-colors inline-flex items-center justify-center active:scale-90"
                        title="Edit Kamar"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => handleDeleteClick(room.id)}
                        className="p-1.5 hover:bg-canvas-parchment rounded-[8px] text-primary transition-colors inline-flex items-center justify-center active:scale-90"
                        title="Hapus Kamar"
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
            <Bed className="w-10 h-10 mx-auto mb-3 text-ink-muted-48" />
            <p className="font-semibold">Kamar Tidak Ditemukan</p>
            <p className="text-xs text-ink-muted-48 mt-1">Belum ada kamar terdaftar yang sesuai dengan filter.</p>
          </div>
        )}
      </div>

      {/* Modal Form */}
      {isFormOpen && (
        <RoomForm
          room={selectedRoom}
          onClose={() => setIsFormOpen(false)}
          onSuccess={() => {
            setIsFormOpen(false)
            fetchRooms()
          }}
        />
      )}
    </div>
  )
}
