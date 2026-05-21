"use client"

import { useEffect, useState } from "react"
import { Bed, Search, X } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { type Room } from "@/types/database"
import RoomCard from "@/components/public/room-card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"

interface RoomWithImages extends Room {
  room_images?: {
    id: string
    url: string
    is_primary: boolean
  }[]
}

const MOCK_ROOMS: RoomWithImages[] = [
  {
    id: "mock-room-1",
    room_number: "101",
    name: "Kamar Deluxe Executive (Putra)",
    type: "putra",
    description: "Kamar tipe Deluxe dengan rancangan interior minimalis modern. Dilengkapi dengan meja belajar ergonomis, lemari wardrobe, lemari pendingin portable, kamar mandi dalam dengan water heater, dan ranjang springbed berkualitas tinggi.",
    price: 1850000,
    size_sqm: 16,
    floor: 1,
    status: "available",
    facilities: ["wifi", "ac", "km-dalam", "parkir", "security"],
    is_featured: true,
    is_deleted: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    room_images: [{ id: "img-1", url: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=600&q=80", is_primary: true }]
  },
  {
    id: "mock-room-2",
    room_number: "203",
    name: "Kamar Emerald Suite (Putri)",
    type: "putri",
    description: "Kamar premium tipe Suite eksklusif dengan area yang lebih luas dan pencahayaan alami yang melimpah. Dilengkapi dengan meja rias, smart TV, AC 1 PK, kamar mandi dalam dengan shower pancuran hangat, dan spring bed queen-size.",
    price: 2200000,
    size_sqm: 20,
    floor: 2,
    status: "available",
    facilities: ["wifi", "ac", "km-dalam", "parkir", "security", "dapur"],
    is_featured: true,
    is_deleted: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    room_images: [{ id: "img-2", url: "https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=600&q=80", is_primary: true }]
  },
  {
    id: "mock-room-3",
    room_number: "305",
    name: "Kamar Aura Grand Executive (Campur)",
    type: "campur",
    description: "Tipe kamar terbaik di Aura Premium House dengan pemandangan langsung ke luar. Kamar ekstra luas, dilengkapi sofa santai, meja kerja besar, kulkas pribadi, kamar mandi dalam dengan bath-tub & water heater, dan ranjang king-size.",
    price: 2600000,
    size_sqm: 24,
    floor: 3,
    status: "available",
    facilities: ["wifi", "ac", "km-dalam", "parkir", "security", "dapur", "laundry", "cleaning"],
    is_featured: true,
    is_deleted: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    room_images: [{ id: "img-3", url: "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=600&q=80", is_primary: true }]
  }
]

export default function KamarPage() {
  const [rooms, setRooms] = useState<RoomWithImages[]>([])
  const [isLoading, setIsLoading] = useState(true)
  
  // Filter States
  const [search, setSearch] = useState("")
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [maxPrice, setMaxPrice] = useState<number>(3000000)
  
  const supabase = createClient()

  useEffect(() => {
    const fetchRooms = async () => {
      setIsLoading(true)
      try {
        const { data, error } = await supabase
          .from("rooms")
          .select("*, room_images(id, url, is_primary)")
          .eq("is_deleted", false)
          .order("room_number", { ascending: true })

        if (data && data.length > 0 && !error) {
          setRooms(data as RoomWithImages[])
        } else {
          setRooms(MOCK_ROOMS)
        }
      } catch {
        setRooms(MOCK_ROOMS)
      } finally {
        setIsLoading(false)
      }
    }
    fetchRooms()
  }, [supabase])

  // Compute filtered rooms inline
  const filteredRooms = rooms.filter(r => {
    if (search.trim() !== "") {
      const matchSearch = r.name.toLowerCase().includes(search.toLowerCase()) || 
                          r.room_number.toLowerCase().includes(search.toLowerCase())
      if (!matchSearch) return false
    }

    if (typeFilter !== "all" && r.type !== typeFilter) {
      return false
    }

    if (statusFilter !== "all" && r.status !== statusFilter) {
      return false
    }

    if (r.price > maxPrice) {
      return false
    }

    return true
  })

  const clearFilters = () => {
    setSearch("")
    setTypeFilter("all")
    setStatusFilter("all")
    setMaxPrice(3000000)
  }

  return (
    <div className="pt-28 pb-20 bg-canvas min-h-screen">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 text-left">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-[13px] font-semibold uppercase tracking-[-0.12px] text-primary mb-4 block">
            Daftar Hunian
          </span>
          <h1 className="text-[34px] md:text-[56px] font-semibold tracking-[-0.03em] text-ink mb-4 leading-[1.07]">
            Pilihan Kamar Kos Kita
          </h1>
          <p className="text-[17px] md:text-[21px] text-ink-muted-80 font-normal leading-[1.47] tracking-[-0.374px]">
            Temukan kamar yang sesuai dengan preferensi Anda. Gunakan filter untuk menyortir tipe kamar putra/putri/campur serta menyesuaikan budget bulanan Anda.
          </p>
        </div>

        {/* Filters Controls Panel */}
        <div className="bg-canvas-parchment border border-hairline rounded-[18px] p-6 md:p-8 mb-12 max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
            {/* Search Input */}
            <div className="space-y-2 md:col-span-2">
              <label className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[-0.12px] pl-1">Cari Kamar</label>
              <div className="relative">
                <Search className="w-4 h-4 text-ink-muted-48 absolute left-4 top-1/2 -translate-y-1/2" />
                <Input
                  placeholder="Cari nama kamar atau nomor kamar..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-11 h-11 rounded-pill bg-canvas border-hairline text-[17px] focus-visible:ring-primary-focus focus-visible:border-primary-focus shadow-none"
                />
              </div>
            </div>

            {/* Type Filter */}
            <div className="space-y-2">
              <label className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[-0.12px] pl-1">Tipe Kos</label>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="h-11 rounded-[11px] bg-canvas border-hairline text-[14px] shadow-none">
                  <SelectValue placeholder="Pilih Tipe Kos" />
                </SelectTrigger>
                <SelectContent className="rounded-[11px] border-hairline">
                  <SelectItem value="all">Semua Tipe</SelectItem>
                  <SelectItem value="putra">Putra</SelectItem>
                  <SelectItem value="putri">Putri</SelectItem>
                  <SelectItem value="campur">Campur</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Status Filter */}
            <div className="space-y-2">
              <label className="text-[12px] font-semibold text-ink-muted-80 uppercase tracking-[-0.12px] pl-1">Ketersediaan</label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="h-11 rounded-[11px] bg-canvas border-hairline text-[14px] shadow-none">
                  <SelectValue placeholder="Pilih Status" />
                </SelectTrigger>
                <SelectContent className="rounded-[11px] border-hairline">
                  <SelectItem value="all">Semua Status</SelectItem>
                  <SelectItem value="available">Tersedia</SelectItem>
                  <SelectItem value="occupied">Terisi</SelectItem>
                  <SelectItem value="maintenance">Perawatan</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-hairline/60 flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Price Filter slider */}
            <div className="w-full sm:max-w-md space-y-2">
              <div className="flex justify-between items-center text-[12px]">
                <span className="font-semibold text-ink-muted-80 uppercase tracking-[-0.12px]">Budget Maksimal</span>
                <span className="font-semibold text-primary text-[14px]">Rp {maxPrice.toLocaleString("id-ID")}</span>
              </div>
              <input
                type="range"
                min="1000000"
                max="3000000"
                step="100000"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full h-1.5 bg-canvas rounded-lg appearance-none cursor-pointer accent-primary border border-hairline"
              />
            </div>

            {/* Reset Button */}
            {(search || typeFilter !== "all" || statusFilter !== "all" || maxPrice < 3000000) && (
              <button 
                onClick={clearFilters} 
                className="inline-flex items-center gap-1.5 text-[14px] font-normal text-ink-muted-80 hover:text-ink transition-colors active:scale-95 py-1 px-3 bg-canvas border border-hairline rounded-[11px]"
              >
                <X className="w-4 h-4" /> Reset Filter
              </button>
            )}
          </div>
        </div>

        {/* Rooms Listing Grid */}
        <div className="max-w-6xl mx-auto">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, idx) => (
                <div key={idx} className="p-4 rounded-[18px] bg-canvas border border-hairline min-h-[440px] flex flex-col justify-between">
                  <div>
                    <Skeleton className="aspect-video w-full rounded-[8px]" />
                    <div className="pt-4 pb-2 space-y-3">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-6 w-48" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-2/3" />
                    </div>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <Skeleton className="h-8 flex-1 rounded-[11px]" />
                    <Skeleton className="h-8 flex-1 rounded-pill" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredRooms.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredRooms.map((room) => {
                const primaryImage = room.room_images?.find(img => img.is_primary)?.url || room.room_images?.[0]?.url
                return (
                  <RoomCard
                    key={room.id}
                    room={room}
                    image={primaryImage}
                  />
                )
              })}
            </div>
          ) : (
            <div className="text-center py-20 bg-canvas-parchment border border-dashed border-hairline rounded-[18px] max-w-xl mx-auto">
              <Bed className="w-12 h-12 text-ink-muted-48 mx-auto mb-4" />
              <h3 className="text-[17px] font-semibold tracking-[-0.374px] text-ink mb-1">Kamar Tidak Ditemukan</h3>
              <p className="text-[14px] leading-[1.43] tracking-[-0.224px] text-ink-muted-80 max-w-sm mx-auto">
                Tidak ada pilihan kamar yang sesuai dengan kriteria pencarian atau filter Anda saat ini.
              </p>
              <button 
                onClick={clearFilters} 
                className="mt-5 inline-flex items-center justify-center text-[13px] font-normal h-8 px-4 bg-primary hover:bg-primary/95 text-white rounded-pill transition-transform active:scale-95"
              >
                Lihat Semua Kamar
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
